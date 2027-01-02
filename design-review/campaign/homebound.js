// Rules for the two new stops. This module only installs methods on engines
// that actually carry post. Forking copies own methods, never a bound board.
var Homebound=(function(){
  var base=Engine.prototype;
  function adjacent(i,j){return Math.abs(i%7-j%7)+Math.abs(Math.floor(i/7)-Math.floor(j/7))===1;}
  function blocked(t){return !!(t&&t.post);}
  function install(e){
    var post=e.config.post;if(!post)return;
    function add(i,tag,n){
      var t=e.board[i];if(!t||t.special||t.post||!Number.isInteger(n)||n<1||n>2)throw Error('Invalid mail dock');
      // The original matching engine already treats negative types as a line break.
      e.board[i]={id:t.id,type:-1,special:null,post:tag,layers:n};
    }
    post.boxes.forEach(function(p){add(p.index,'box',p.layers);});
    var lanes=post.routes||(post.route.length?[post.route]:[]),marked=new Set();
    lanes.forEach(function(route){
      if(route.length<2||route.some(function(i,k){
        if(!Number.isInteger(i)||i<0||i>48||blocked(e.board[i])||marked.has(i)||(k&&!adjacent(route[k-1],i)))return true;
        marked.add(i);return false;
      }))throw Error('Invalid transport lane');
      add(route[0],'cart',1);
    });
    if((e.config.goals?.deliveries||0)!==lanes.length)throw Error('Transport goal mismatch');
    e.planSwap=planSwap;e.possibleMoves=possible;e._buildPlan=plan;e.clearWave=clear;
    e.fall=fall;e.shuffle=shuffle;
    if(!e.possibleMoves(true).length){e.shuffle();e.lastShuffle=null;}
  }
  function planSwap(a,b){
    if(blocked(this.board[a])||blocked(this.board[b]))return {valid:false,a:a,b:b,wave:null};
    return base.planSwap.call(this,a,b);
  }
  function possible(first){
    var board=this.board,saved=[];
    // Empty cells are excluded even next to an activatable special.
    for(var i=0;i<49;i++)if(blocked(board[i])){saved.push([i,board[i]]);board[i]=null;}
    try{return base.possibleMoves.call(this,first);}
    finally{saved.forEach(function(pair){board[pair[0]]=pair[1];});}
  }
  function plan(){
    var e=this,p=base._buildPlan.apply(e,arguments);
    p.postHits=[];
    if(!p.indexes.size)return p;
    // A cross which passes through a package can hit its cord. It never
    // removes the trolley or counts it as one of the six collectable pieces.
    p.removed=p.removed.filter(function(t){
      if(!blocked(e.board[t.index]))return true;
      p.scoreDelta-=10;return false;
    });
    e.board.forEach(function(t,i){
      if(!blocked(t)||!(p.indexes.has(i)||p.removed.some(function(x){return adjacent(i,x.index);})))return;
      if(t.post==='cart'){
        var post=e.config.post,route=post.routes?post.routes.find(function(l){return l.includes(i);}):post.route;
        var u=route.indexOf(i),next=route[u+1];
        if(u<0||next==null)throw Error('Mail cart left its track');
        p.postHits.push({kind:'cart',index:i,to:next,final:u+2===route.length});
      }else{
        p.postHits.push({kind:'box',index:i,before:t.layers,after:t.layers-1});
        if(t.layers===1){
          p.goalsAfter.parcels=Math.max(0,p.goalsAfter.parcels-1);
          p.goalsDelta.parcels=e.goals.parcels-p.goalsAfter.parcels;
        }
      }
      p.scoreDelta+=20;
    });
    return p;
  }
  function clear(wave){
    var result=base.clearWave.call(this,wave);
    if(!result)return result;
    var board=this.board;
    (wave.postHits||[]).forEach(function(h){
      if(h.kind==='box'){
        if(h.after)board[h.index].layers=h.after;else board[h.index]=null;
      }
    });
    return result;
  }
  // Every parcel splits its column into independent gravity runs. Each
  // upper edge supplies fresh tokens. Never send one through a parcel.
  function fall(){
    var e=this;
    if(!e.board.some(blocked))return base.fall.call(e);
    var changes={moved:[],spawned:[]};
    if(e.status!=='playing'||e._pendingPlan)return changes;
    for(var c=0;c<7;c++){
      var bottom=c+42;
      for(var i=bottom;i>=c-7;i-=7){
        if(i>=c&&!blocked(e.board[i]))continue;
        var dest=bottom;
        for(var from=bottom;from>i;from-=7){
          var t=e.board[from];if(!t)continue;
          if(dest!==from){
            e.board[dest]=t;e.board[from]=null;
            changes.moved.push({id:t.id,type:t.type,special:t.special,from:from,to:dest});
          }
          dest-=7;
        }
        for(var k=0;dest>i;dest-=7,k++){
          var b=e.board[dest]=e._tile();
          changes.spawned.push({id:b.id,type:b.type,special:null,from:i<0?i-7*k:i,to:dest,belowPost:i>=0});
        }
        bottom=i-7;
      }
    }
    if(changes.moved.length||changes.spawned.length)e._version++;
    return changes;
  }
  function shift(session,wave,frames){
    if(!wave.postHits)return;
    // Two separate canals can move in the same wave. Keep one ordered
    // animation per crossing, with the exact board after the previous one.
    var e=session.engine;
    for(var h of wave.postHits)if(h.kind==='cart')move(e,h,frames);
  }
  function move(e,h,frames){
    var before=copy(e.board);
    if(e.board[h.index]?.post!=='cart'||blocked(e.board[h.to]))throw Error('Postal collision');
    // After gravity, one bell per wave moves the cart one link. A displaced
    // tile slides back into the freed socket. At the flag the mail leaves,
    // so replace just its former socket; keep the recipient's tile.
    if(h.final){e.board[h.index]=e._tile();e.goals.deliveries=Math.max(0,e.goals.deliveries-1);e.score+=80;}
    else e._exchange(h.index,h.to);
    e._version++;e._hintCache=null;
    frames.push({kind:'post',from:h.index,to:h.to,delivered:h.final,before:before,after:copy(e.board),
      goalsAfter:copy(e.goals),scoreAfter:e.score,events:[{kind:h.final?'mail-delivered':'mail-slide',index:h.to}]});
  }
  function shuffle(){
    if(!this.board.some(blocked))return base.shuffle.call(this);
    var e=this,cells=[],old=new Map(),report={regenerated:false,attempts:0,moved:[],recolored:[]};
    if(e.status!=='playing')return report;
    e.board.forEach(function(t,i){if(!blocked(t)){cells.push(i);old.set(t.id,[i,t.type]);}});
    for(var k=0;k<96;k++){
      for(var n=cells.length-1;n>0;n--)e._exchange(cells[n],cells[e._rand(n+1)]);
      report.attempts++;
      if(!e.matches().size&&e.possibleMoves(true).length)break;
    }
    if(e.matches().size||!e.possibleMoves(true).length){
      // The authored top row stays free on all four routes. 0 1 0 above
      // 2 0 4 guarantees a swap without an automatic opening match.
      report.regenerated=true;
      cells.forEach(function(i){e.board[i].type=(Math.floor(i/7)*2+i%7)%6;});
      e.board[2].type=0;e.board[8].type=0;
      if(e.matches().size||!e.possibleMoves(true).length)throw Error('Mail layout has no opening');
    }
    cells.forEach(function(i){
      var tile=e.board[i],b=old.get(tile.id);
      if(b[0]!==i)report.moved.push({id:tile.id,from:b[0],to:i,type:tile.type,special:tile.special});
      if(b[1]!==tile.type)report.recolored.push({id:tile.id,index:i,fromType:b[1],type:tile.type});
    });
    e._pendingPlan=null;e._turnActive=false;e._hintCache=null;e._version++;e.lastShuffle=report;
    return report;
  }
  function effects(session,wave,out){
    var e=session.engine;
    // Cumulative real clears. A fork owns this primitive, and resuming
    // rebuilds it from accepted actions. No persisted timer or second
    // reward path. Preview, invalid drags and animation never touch it.
    var site=session.stage.region;
    if(site==='flowerclock'||site==='firclock')e.petals=(e.petals||0)+1;
    (wave.postHits||[]).forEach(function(h){
      if(h.kind==='box')out.events.push({kind:h.after?'parcel-loosened':'parcel-opened',index:h.index,remaining:h.after});
    });
    var route=e.config.runnel;
    // A beacon is consumed once per committed wave. Water cannot
    // run twice, even if the current clear also sweeps the exit.
    if(route&&wave.beaconHit===route[0]){
      out.events.push({kind:'catch-full',index:route[0]});
      out.effects.push({kind:'rain-run',index:route[0],cells:route.slice()});
    }
    var springs=e.config.springWind;
    if(!springs)return;
    var hits=wave.obstacleHits.filter(function(h){return h.kind==='roots'&&springs.includes(h.index);});
    hits.forEach(function(h){out.events.push({kind:'season-turn',index:h.index,remaining:h.after});});
    if(hits.some(function(h){return !h.after;})&&springs.every(function(i){return !e.roots.has(i);})){
      out.events.push({kind:'spring-open',index:24});
      out.effects.push({kind:'season-wind',index:24,cells:Array.from({length:49},function(_,i){return i;})});
    }
  }
  function resonates(p,removed,events,neighbors){
    function touches(i){
      var cells=neighbors(i);
      return removed.some(function(t){return cells.indexOf(t.index)>=0;});
    }
    if(touches(p.index))return true;
    // Never look at events emitted by the partner. Both ends in a single
    // clear ring once each; an echoed hit cannot start a feedback loop.
    if(p.mate===undefined||!touches(p.mate))return false;
    events.push({kind:'wind-echo',index:p.index,from:p.mate});
    return true;
  }
  return {install:install,shift:shift,effects:effects,resonates:resonates};
})();

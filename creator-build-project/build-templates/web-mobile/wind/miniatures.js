/* The last few seconds of each stage are part of the diorama. The
 * camera travels back to the place the player visited, while earned
 * stars and the memento are placed in the very same Creator render pass.
 * HTML owns hit targets, labels, keyboard access and its no-GL fallback.
 */
(function(W){
'use strict';
const {PI,cos,sin,min,max,hypot}=Math,{Shape,clip,smooth,tint,mix}=W,T=PI*2;
function triangle(g,a,b,c,l,m=l,h=l){g.indices.push(g.v(...a,l),g.v(...b,m),g.v(...c,h))}
function roundBlock(g,x,y,z,w,h,d,col,r=.053){
 const ring=(k,depth,pad)=>{
   const slot=k%24,i=Math.floor(slot/6),t=(i+slot%6/5)*PI*.5;
   return [x+([1,0,0,1][i]?1:-1)*(w*.5-r)+(r-pad)*cos(t),
    y+(i<2?1:-1)*(h*.5-r)+(r-pad)*sin(t),z+depth*d]
 };
 g.patch(24,5,(u,v,i,j)=>{
  const s=[-.5,-.29,.23,.43,.5,.5][j],p=r*[.54,.04,.01,.14,.51,.51][j];
  const q=j===5?[x,y,z+.5*d]:ring(i,s,p);
  return [...q,tint(col,j>=4?1.06-.107*(q[0]-x)+.04*(q[1]-y):.62+.08*j+.18*sin(u*T))]
 })
}
function parcel(){
 const g=new Shape(),cream=0xfff1ad,gold=0xffbf33,red=0xe13927,low=0xb43024;
 roundBlock(g,0,-.193,0,1.297,.898,.899,0xffb533,.089);
 roundBlock(g,0,-.091,.026,1.28,.132,.91,0xca6624);
 roundBlock(g,0,-.248,.028,.238,.789,.934,red,.036);
 roundBlock(g,0,.105,.023,1.407,.32,.983,0xffda69,.061);
 roundBlock(g,0,.11,.024,.255,.327,1.018,red,.043);
 for(let d of [-1,1]){
   // Split ribs in each loop retain volume at a three-quarter angle.
   g.patch(26,4,(u,v)=>{
    const h=sin(PI*u),a=cos(T*u),b=sin(T*u);
    return [d*(.405*(1-a)*.603+.049),.294+.2*h+.158*b-.053*(v-.5)**2,
      (.5-v)*.379+.15+.16*u,mix(low,0xff6940,.18+.74*(1-v)+.079*b)]
   });
   g.patch(11,1,(u,v)=>[d*(.295*u+.12*v+.097),.288-.32*u**4,.176+.411*u-.076*v, mix(low,0xfd5634,1-u*.595)]);
   g.ball(d*.483,-.451,.469,.042,.042,.021,cream,7,5)
 }
 g.ball(0,.318,.264,.158,.143,.165,0xff5231,12,8);
 g.ball(-.06,.374,.382,.035,.028,.023,0xffbe7c,7,4);
 return g
}
function star(lit){
 const g=new Shape(),bright=lit?0xfff596:0x88b6ad,honey=lit?0xffbd23:0x457c80,edge=lit?0xb75a10:0x245669;
 const points=Array.from({length:10},(_,j)=>{let a=j*T/10+PI*.5,r=j%2?.433:.829;return [cos(a)*r,sin(a)*r]});
 const ring=[];
 for(let k=0;k<10;k++){
   const p=points[k],q=points[(k+9)%10],v=points[(k+1)%10];
   for(let s of [0,.5,1]){
    const translate=a=>p[a]+(k%2?.1:.18)*((q[a]-p[a])*(1-s)**2+(v[a]-p[a])*s*s);
    ring.push([translate(0),translate(1)])
   }
 }
 for(let k=0;k<ring.length;k++){
   const a=ring[k],b=ring[(k+1)%ring.length],A=[a[0]*.935,a[1]*.935,.114],B=[b[0]*.935,b[1]*.935,.114];
   let c=mix(honey,bright,clip(.49-.5*a[0]+a[1]*.6));
   g.panel([...a,-.103],[...b,-.103],[...b,.067],[...a,.067],edge,tint(honey,.91));
   g.panel([...a,.067],[...b,.067],B,A,c,tint(c,1.09));
   triangle(g,A,B,[0,0,.23],c,c,bright)
 }
 return g
}
function map(){
 const g=new Shape();
 const p=(i,j)=>[(i-1.5)*.518,(j-.5)*1.112+(i%2?.101:-.101),i%2?0:.166];
 for(let i=0;i<3;i++){
   const near=i===1?0xffd887:0xffefb7;
   const at=(u,v,e=.018)=>p(i,0).map((a,k)=>a+(p(i+1,0)[k]-a)*u+(p(i,1)[k]-a)*v+(k===2?e:0));
   g.panel(p(i,0),p(i+1,0),p(i+1,1),p(i,1),tint(near,.87),near);
   g.patch(11,1,(u,v)=>[...at(u,v*(.38+.083*cos((u+i)*4)),.005),mix(0x379388,0x8bd6b4,v)]);
   g.patch(8,1,(u,v)=>[...at(u,.178+.096*sin((i+u)*4)+v*.068,.015),0x46baca]);
   for(let j=0;j<4;j++){
     const u=.125+j*.25;
     g.ball(...at(u,.58+.153*cos((i+u)*3.65),.024),.033,.036,.031,0xc48654,7,4)
   }
 }
 const a=p(2,.599),x=a[0]+.047,y=a[1]+.052,z=.301;
 triangle(g,[x-.217,y+.27,z],[x+.208,y+.27,z],[x,y-.106,z+.029],0xe42421);
 g.ball(x,y+.377,z,.236,.231,.098,0xff5237,14,7);
 g.ball(x,y+.396,z+.082,.089,.089,.044,0xffeca0,10,6);
 return g
}
function letter(stamp){
 const g=new Shape();
 roundBlock(g,0,0,-.034,1.737,1.159,.075,0xffda9f,.075);
 triangle(g,[-.781,.573,.018],[.781,.573,.018],[0,-.282,.039],0xb97643);
 triangle(g,[-.827,.567,.039],[.827,.567,.039],[0,-.169,.072],0xfff8d3,0xfff6d7,0xffe4af);
 triangle(g,[-.801,-.562,.012],[.801,-.562,.012],[0,-.003,.039],0xf9c680,0xffdf9f,0xffefbe);
 if(!stamp)g.ball(0,-.133,.072,.172,.168,.093,0xda3b2a,13,7);
 return g
}
function seal(key,k){
 const g=W.gem(k,null,key),p=g.positions;
 // Rotate the actual 3D piece toward the player. Centre the relief by its
 // two visible bounds, allowing the back to sit flush with the envelope.
 let x0=100,y0=100,z0=100,x1=-100,y1=-100,z1=-100;
 for(let i=0;i<p.length;i+=3){
   let x=p[i],y=.224*p[i+1]-.9746*p[i+2],z=.9746*p[i+1]+.224*p[i+2];
   p[i+1]=y;p[i+2]=z;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);z0=min(z0,z);z1=max(z1,z)
 }
 const scale=.648/max(x1-x0,y1-y0);
 for(let i=0;i<p.length;i+=3){
   p[i]=scale*(p[i]-(x0+x1)*.5);p[i+1]=scale*(p[i+1]-(y0+y1)*.5)-.072;p[i+2]=.063+(p[i+2]-z0)*min(scale,.333/(z1-z0));
 }
 return g
}
// A tinted atmospheric layer has a soft vertical falloff at the horizon.
// It sits behind the figures. Nothing is framed with an outline.
function mist(win,chart=false,daybreak=false){
 const g=new Shape();
 g.patch(14,24,(u,v)=>{
   const distance=hypot((u-.5)*1.06,(v-(win?.374:.524))*1.67);
   const a=win?.037+.73*smooth((.774-v)*2.28):.31+.54*smooth((.93-distance)*1.66);
   // Let the daylight fall on the basket or paddle above the prize.
   // The lower falloff starts underneath it, behind stars and digits.
   if(win&&daybreak&&!chart){
    const pool=smooth((.576-v)*4.265);
    const spot=1-smooth(hypot((u-.5)*1.136,(v-.364)*2.573)*2.14);
    const dusk=clip(.009+.584*pool+.142*spot);
    return [u-.5,v-.5,0,tint(mix(0x0d2936,0x24464e,v),1,dusk)]
   }
   const c=mix(0x092933,0x206469,clip(.79*v+.143*u));
   return [u-.5,v-.5,0,tint(c,1,chart?.622+.304*smooth((.934-distance)*1.882):a)]
 });
 return g
}
function gleam(c){
 const g=new Shape();
 g.patch(25,5,(u,v)=>[cos(u*T)*v,sin(u*T)*.684*v,.002,tint(c,1,.412*(1-v)**2)]);
 return g
}
// A free-standing model demonstration in the active Creator camera. The
// pointer is only a timing cue. Press a goal to see the rule for that goal.
// Disposes with the same miniature shelf as the pause or result figures.
class Lesson {
 // A demonstration has no controller, no random draws and no write port.
 // Use the untravelled part of each real route. Every three-in-a-row below
 // touches a cart orthogonally. Never swap a cart, or move one twice a wave.
 static route(state){
  const routes=state.postRoutes?.length?state.postRoutes:[state.postRoute];
  const lanes=routes.map((p,id)=>{
   const start=p?.findIndex(i=>state.board?.[i]?.post==='cart')??-1;
   return {id,path:p?.slice(max(0,start))||[],active:start>=0}
  }).filter(l=>l.path.length>1);
  const active=lanes.filter(l=>l.active);
  const rows=active.length?active:lanes;
  const done=rows.map(()=>0),steps=[];
  const x=i=>i%7,y=i=>Math.floor(i/7);
  const near=(i,j)=>Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j))===1;
  const finish=rows.map(l=>l.path[l.path.length-1]);
  const stops=rows.flatMap(l=>l.path);
  const bounds=list=>[min(...list.map(x)),max(...list.map(x)),min(...list.map(y)),max(...list.map(y))];
  while(rows.some((l,i)=>done[i]+1<l.path.length)){
   const here=rows.map((l,i)=>done[i]+1<l.path.length?l.path[done[i]]:-1);
   let best=null,score=-Infinity;
   // Only a few hundred integer combinations, evaluated once on opening.
   for(const axis of [1,7])for(let c=8;c<=40;c++){
    if(x(c)<1||x(c)>5)continue;
    const run=[c-axis,c,c+axis];
    if(run.some(t=>here.includes(t)||finish.includes(t)||state.board?.[t]?.post==='box'))continue;
    const hits=here.map(i=>i>=0&&run.some(t=>near(t,i)));
    if(!hits.some(Boolean))continue;
    for(const sign of [1,-1]){
     const from=c+sign*(axis===1?7:1);
     if(here.includes(from)||finish.includes(from)||state.board?.[from]?.post==='box')continue;
     const [l,r,u,b]=bounds([...stops,...run,from]);
     const value=hits.filter(Boolean).length*100-(b-u)*6-(r-l)*4-
       Math.abs(x(c)-3)-Math.abs(y(c)-3)-(axis===1?0:1)+
       hits.reduce((n,h,i)=>n+(h?rows[i].path.length-done[i]:0)*.2,0);
     if(value>score){score=value;best={run,from,hits}}
    }
   }
   if(!best)break;
   const travel=rows.map((l,i)=>{
    if(here[i]<0)return null;
    if(best.hits[i])done[i]++;
    return {from:here[i],to:l.path[done[i]],arrives:done[i]+1===l.path.length}
   });
   steps.push({...best,travel});stops.push(...best.run,best.from);
  }
  if(!steps.length)return null;
  const [l,r,u,b]=bounds(stops),hop=min(64,289/(r-l+1),216/(b-u+1));
  return {steps,rows,hop,point:i=>[(x(i)-(l+r)/2)*hop,((b+u)/2-y(i))*hop]};
 }
 static remaining(state,key){
  if(key==='roots')return max(1,...state.roots.map(a=>a[1]));
  if(key==='chimes')return max(1,...state.regionPieces.filter(p=>!p.done).map(p=>p.hits-p.progress));
  if(key==='parcels')return max(1,...state.board.map(t=>t?.post==='box'?t.layers:0));
  if(key==='beacons')return max(1,state.targets.find(t=>t.key===key)?.remaining||1);
  if(key==='sunSeed')return 2;
  return 1
 }
 constructor(owner,stage,state){
  const site=state.region,key=stage.dataset.lesson,who=+stage.dataset.type;
  this.owner=owner;this.stage=stage;this.hand=stage.querySelector('.w-imitate');
  this.key=key;this.tools=key==='sunSeed'||key==='rainVeil';
  this.route=key==='deliveries'?Lesson.route(state):null;
  this.count=this.route?.steps.length||Lesson.remaining(state,key);
  if(this.route&&site==='kitehouse'){
    this.creases=this.route.rows.map(row=>row.path);
    this.steer=new owner.cc.Quat();this.bank=new owner.cc.Quat()
  }
  this.pieces=[];this.actions=[];this.index=0;this.playback=owner.clock;
  this.lastWind=site==='windcourt'&&key==='roots'&&state.roots.length===1;
  const add=(role,label,make,x,y,size=64,el=stage,depth=1.043,mat)=>{
    const mesh=owner.put(owner.root,'Lesson-'+label,make,0,0,0,1,mat);
    const token={role,mesh,x,y,size,el,depth,beat:-1};
    this.pieces.push(token);return token
  };
  const gem=(role,n,x,y,special=null,size=64,depth)=>add(role,'kind'+n+special,()=>W.gem(n,special,site),x,y,size,stage,depth);
  const plaque=(role,k,x,y,size,el=stage)=>add(role,'goal'+k,()=>W.goalFigure(k,site),x,y,size,el);
  const glow=(x,y,k=1,el=stage,role='halo')=>add(role,'light',()=>gleam(0xffd666),x,y,58*k,el,1.31,owner.soft);
  for(const el of owner.sheet.querySelectorAll('[data-lesson-goal]')){
    const goal=el.dataset.lessonGoal,on=el.parentNode.getAttribute('aria-pressed')==='true';
    const paired=goal==='deliveries'&&(site==='canal'||site==='cliffmarket')&&W.boatGoal;
    const sign=paired?W.boatGoal(state):(W.dispatchFigure?.(goal,state)??goal);
    const figure=plaque(on?'chosen':'choice',sign,0,0,on?55:43,el);
    // At the last landing show the pair with a tick, just like the live counter.
    if(on&&sign==='deliveriesPair'){
     this.ferries={mesh:figure.mesh,sign,site};
    }
    if(on){
     glow(0,0,1,el,'backlight');
     const label=el.parentNode.querySelector?.('b');
     const count=Number(label?.textContent);
     if(label&&count>0&&!this.tools)this.badge={label,count,last:count};
    }
  }
  const linked=key==='chimes'&&state.regionPieces.some(p=>p.mate!=null);
  const H=linked?60:64,road=this.route,n=this.count;
  if(road){
   const {point,hop,rows,steps}=road;
   for(const [j,lane] of rows.entries()){
    const blue=(site==='canal'||site==='cliffmarket')&&lane.id===1,col=blue?0x418bff:0xfe5d39;
    add('track','lane'+j,()=>{
     const g=new Shape();
     for(let i=1;i<lane.path.length;i++){
      const loc=k=>{const [x,y]=point(lane.path[k]);return [x/hop,.03,-y/hop]};
      const shade=site==='bakehouse'?(lane.id?0xa8462a:0x366e63):(site==='flowercart'||site==='cloudrail'||site==='steamer'||site==='darkroom'||site==='playhouse'||site==='boatlift'||site==='springsteps')?(lane.id?0x316c77:0xb13c36):site==='kilnyard'?(lane.id?0xa46146:0x468879):site==='starcape'?(lane.id?0xd69353:0x83c1c4):site==='glowwood'?(lane.id?0xf2ae58:0x9dddc0):site==='reedbank'?(lane.id?0xc56238:0x267e6d):site==='glasshouse'?(lane.id?0x246fb1:0x13887a):site==='whitesail'?0xc47833:site==='millrace'?0x379e97:site==='airfield'?(lane.id?0x17679a:0xe45225):site==='kitehouse'?(lane.id?0x128787:0xe45225):blue?0x62cfff:0xffba55;
      g.tube(loc(i-1),loc(i),.047,.047,shade,8);
      g.ball(...loc(i),.092,.056,.092,0xffedac,7,4)
     }
     return g
    },0,0,hop,stage,1.32).lane=j;
    add('flag','flag'+j,()=>{
      if(site==='boatlift'||site==='springsteps')return W.nursery.landing(site);
      if(W.atDesk?.(site))return W.deskBox(site);
      if(site==='glowwood')return W.treeLantern();
      if(site==='reedbank')return W.reedLanding();
      if(site==='glasshouse'||site==='whitesail')return W.rainDock(site==='whitesail');
      if(site==='millrace')return W.millLanding();
      if(site==='airfield')return W.fieldPennant(lane.id);
      if(site==='kitehouse')return W.landingMark();
      if(site==='bluegrotto')return W.starLantern(true);
      if(site==='riverlight')return W.lotusLamp();
      const g=new Shape();
      g.tube([-.17,.082,.27],[-.17,.082,-.35],.03,.03,0xffe49d,9);
      triangle(g,[-.17,.08,-.34],[.37,.08,-.196],[-.17,.08,-.061],col,col,0xffce52);
      g.ball(-.17,.07,-.35,.05,.05,.05,0xffe983);return g
    },...point(lane.path.at(-1)),hop,stage,1.151).lane=j;
    add('cart','transit'+j,()=>W.servicePiece?.({post:'cart',blue,scope:(site==='starcape'||site==='bakehouse'||site==='cloudrail'||site==='steamer'||site==='springsteps'||site==='boatlift')&&rows.length===1&&(state.initialGoals?.deliveries??1)===1},site)??W.goalFigure(key,site),0,0,hop*1.09).lane=j;
   }
   for(const [j,step] of steps.entries()){
    this.actions.push({a:point(step.from),b:point(step.run[1])});
    for(const t of step.run)glow(...point(t),hop/64).beat=j;
    const kind=(who+j)%6;
    gem('lift',kind,...point(step.from),null,hop).beat=j;
    gem('displaced',(kind+2)%6,...point(step.run[1]),null,hop).beat=j;
    for(const t of [step.run[0],step.run[2]])gem('match',kind,...point(t),null,hop).beat=j;
   }
  }else{
   const wide=key==='lines'||key==='specials',count=wide?4:3,c=wide||linked?-H/2:0;
   if(linked){
    // Match three beneath one end. The bell above the far corner
    // is diagonal to the last match and only hears the travelling bead.
    add('thread','chimeLine',()=>W.chimeLine(u=>[(u-.5)*3,.112,.161*sin(u*PI)]),0,H,H,stage,1.155);
    add('echo','chimePearl',()=>{
     const g=new Shape();g.ball(0,0,0,.125,.125,.125,0xffaf18,10,6);
     g.ball(-.019,.037,-.027,.089,.13,.088,0xfffee0,10,6);return g
    },0,H,H,stage,.935);
    for(const side of [-1,1]){
     gem('carrier',(who+(side===1?5:3))%6,side*H*1.5,H,null,H*.92).far=side===1;
    }
   }
   for(let i=0;i<n;i++){
    // A fresh example match replaces the previous wave. The marked
    // surface or parcel above remains in place until its final impact.
    const kind=n>1&&!this.tools&&key!=='beacons'?(who+i)%6:who;
    const action={a:[c,-H],b:[c,0]};
    if(this.tools){action.a=i?[0,0]:[-H,0];action.b=[0,0]}
    this.actions.push(action);
    if(key==='sunSeed'){
     gem(i?'activate':'seed',who,0,0,i?'column':null).beat=i;
     for(const side of [-1,1])gem(i?'activate':'fixed',(who+3+side)%6,0,H*side).beat=i;
     if(!i)gem('magic',who,0,0,'column').beat=i;
     else for(const y of [-H,0,H])glow(0,y).beat=i;
     continue
    }
    for(let j=0;j<count;j++){
     const x=(j-(count-1)/2)*H+(linked?c:0);
     if(j!==1)gem('match',kind,x,0).beat=i;
     else{
      gem('lift',kind,x,-H).beat=i;
      gem('displaced',(kind+2)%6,x,0).beat=i;
     }
     glow(x,0,1,stage,key==='rainVeil'?'foresight':'halo').beat=i;
    }
    if(key==='parcels'){
     const layers=n-i;
     add('layer','box'+layers,()=>{
      const real=W.servicePiece?.({post:'box',layers},site);
      if(real)return real;
      const g=W.goalFigure(key,site);
      if(layers===2){
       // The original mail box exposes its single knot through localGoal.
       // Two separate straps make the double tie visible in this close-up.
       for(const u of [-.164,.164]){
        g.box(u,.453,0,.077,.027,.694,0xe83124);
        g.ball(u,.492,0,.066,.037,.066,0xffdb55,9,5)
       }
      }
      return g
     },0,H,72).step=i;
    }
    if(['roots','chimes','moss','beacons'].includes(key)){
     const t=n-i,mark=key==='roots'?(site==='windcourt'?'seal':'root')+min(3,t):
       key==='chimes'?'bell'+t:key==='beacons'?'beacon'+(state.beaconTarget?.type??6):
       ['falls','paddy','lagoon','windcourt','canal','citrus','glassbay','saltmirror','bluegrotto','atoll','airfield','glasshouse','whitesail','reedbank','glowwood','kilnyard','starcape','bakehouse','flowercart','cloudrail','steamer','darkroom','playhouse','boatlift','springsteps'].includes(site)?'mist':site==='mirrorice'?'rime':'moss';
     const x=key==='beacons'?(i%2?H:-H):0;
     for(const side of linked?[-1,1]:[0]){
      const m=add('layer','mark'+mark,()=>W.cellMark(mark,site),linked?side*1.5*H:x,linked?H:0,linked?62:68,stage,1.052);
      m.step=i;m.far=side===1;
     }
     if(key==='beacons')plaque('earn',key,x,0,49).beat=i
    }
   }
   if(wide)gem('magic',who,c,0,'row',64);
   if(this.tools)plaque('tool',key,-H,key==='sunSeed'?0:H,67);
   if(key==='rainVeil')this.actions[0].a=[-H,H];
   if(!this.tools&&key!=='beacons'){
    const chips=linked?2:/^type/.test(key)?min(3,state.targets.find(t=>t.key===key)?.remaining||1):1;
    for(let i=0;i<chips;i++){
     const p=plaque('earn',key,linked?(i-.5)*3*H:chips>1?(i-(chips-1)*.5)*H:c,linked||key==='parcels'?H:0,49);
     p.beat=n-1;p.delay=i*.055;
    }
   }
  }
  // Independent hit pips. No award until the last layer has gone.
  if(n>1&&!road&&!this.tools&&key!=='beacons'&&!linked){
   for(let j=0;j<n;j++)add('pip','amber',()=>{
    const g=new Shape();g.ball(0,0,0,.36,.29,.36,0xffbc4b,9,5);
    g.ball(-.087,.206,.035,.165,.103,.164,0xfff4c4,7,4);return g
   },(j-(n-1)*.5)*17,key==='parcels'?109:70,15).step=j;
  }
  for(let i=0;i<7;i++){
   const spark=add('spark','spark',()=>{
    const g=new Shape();g.ball(0,0,0,.172,.169,.309,0xffec92,7,4);return g
   },0,0,17,stage,.881);spark.angle=i*T/7
  }
  this.restart=()=>{
    this.index=owner.still?(this.index+1)%(n*3):0;
    this.playback=performance.now();owner.animate()
  };
  stage.addEventListener('pointerdown',this.restart);
  this.onKey=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();this.restart()}};
  stage.addEventListener('keydown',this.onKey);
 }
 dispose(){
  this.stage.removeEventListener('pointerdown',this.restart);
  this.stage.removeEventListener('keydown',this.onKey);
  if(this.badge)this.badge.label.textContent=String(this.badge.count)
 }
 measure(b){
  const s=b.width/390;
  for(const p of this.pieces){
    const r=p.el.getBoundingClientRect();
    p.cx=(r.x+r.width*.5-b.left-b.width*.5)/s;
    p.cy=(b.height*.5+b.top-r.y-r.height*.5)/s;
    if(p.role==='chosen'){this.tx=p.cx;this.ty=p.cy}
  }
 }
 draw(t,f,s){
  const still=this.owner.still,road=this.route,key=this.key,n=this.count;
  const age=max(0,(t-this.playback)/1000),first=n===1?3.25:2.34;
  const span=n<=3?1.91:n===4?1.67:1.4,run=first+span*(n-1)+.526;
  const done=age>=run&&!still;
  // Reduced motion starts on the proposed swipe. A tap advances a still
  // pose. Normal motion stops at rest, with a tap to replay immediately.
  const b=still?Math.floor(this.index/3):done?0:age<first?0:min(n-1,1+Math.floor((age-first)/span));
  const u=still?[.119,.431,.733][this.index%3]:done?.119:clip(n===1||age<first?age/first:(age-first-(b-1)*span)/span);
  const gate=(l,r)=>smooth(clip((u-l)/(r-l)));
  const ready=done||still?1:gate(0,.092),swipe=gate(.168,.421),hit=gate(.468,.578);
  const depart=gate(.521,.708),spark=gate(.459,.714);
  const bump=sin(PI*hit),arc=sin(PI*swipe),arrive=sin(PI*gate(.792,.997));
  const final=b===n-1,preview=key==='rainVeil',make=key==='sunSeed';
  const action=this.actions[b],step=road?.steps[b];
  const mix=(x,y,a)=>x+(y-x)*a;
  const hasCredit=road?step.travel.some(e=>e?.arrives):!this.tools&&(final||key==='beacons');
  // Only the demonstration label counts down. It is restored on replay,
  // dismissal and tab change. No write passes through the board adapter.
  if(this.badge){
   let credit=0,arrivals=0;
   const reached=(i,cut)=>i<b||i===b&&(still?this.index%3===2:u>=cut);
   if(!done){
    if(road){
     for(let i=0;i<=b;i++)road.steps[i].travel.forEach((e,lane)=>{
      if(e?.arrives&&reached(i,.884+lane*.047)){
         credit++;arrivals|=1<<road.rows[lane].id
       }
     });
    }else{
     for(const item of this.pieces)if(item.role==='earn'&&reached(item.beat,.811+(item.delay||0)))credit++
    }
   }
   if(this.ferries){
    const ferry=this.ferries,sign=W.boatSign(!(arrivals&1),!(arrivals&2));
    if(ferry.sign!==sign){
     const o=this.owner,mesh=ferry.mesh;
     const name='Lesson-goal'+sign;
     mesh.getComponent(o.cc.MeshRenderer).mesh=o.mesh(name,()=>W.goalFigure(sign,ferry.site));
     mesh.name=name;ferry.sign=sign;
    }
   }
   const {count,label}=this.badge,left=max(0,count-credit);
   if(left!==this.badge.last){label.textContent=left?String(left):'✓';this.badge.last=left}
  }
  const hand=this.hand;
  const tap=this.tools;
  let hx=mix(action.a[0],action.b[0],swipe),hy=mix(action.a[1],action.b[1],swipe);
  if(tap){const second=make&&u>.299;hx=second?action.b[0]:action.a[0];hy=second?action.b[1]:action.a[1]}
  const opacity=done||still?(u<.2?1:0):gate(.025,.113)*(1-gate(.414,.542));
  hand.style.opacity=String(opacity);
  hand.style.transform='translate('+hx+'px,'+(-hy)+'px) scale('+(1-.16*arc)+')';
  for(const p of this.pieces){
    if(p.beat>=0&&p.beat!==b){p.mesh.active=false;continue}
    let x=p.x,y=p.y,k=1,roll=0,tilt=79,z=p.depth;
    const transit=step?.travel[p.lane];
    let send=false,delay=p.delay||0;
    switch(p.role){
     case 'chosen':if(hasCredit)k+=.16*arrive;break;
     case 'backlight':tilt=0;if(hasCredit)k+=.21*arrive;break;
     case 'lift':
      if(!preview){x=hx+arc*5;y=hy;z-=.061*arc;roll=-8*arc;k=1-hit}
      break;
     case 'match':k=preview?1:(1+.142*arc)*(1-hit);break;
     case 'displaced':
      if(!preview){x=mix(action.b[0],action.a[0],swipe)-arc*7;y=mix(action.b[1],action.a[1],swipe);roll=9*arc}
      break;
     case 'thread':tilt=90;k=final?1-gate(.662,.751):1;break;
     case 'echo':{
      const q=gate(.49,.655);
      k=sin(q*PI);x=(q-.5)*p.size*3;y-=k*7;break
     }
     case 'carrier':roll=11*sin(PI*(p.far?gate(.623,.733):hit));break;
     case 'layer':{
      const ring=p.far?gate(.621,.725):hit,swing=sin(PI*ring);
      if(p.step===b){k=1-ring;roll=12*swing}
      else if(p.step===b+1)k=ring*(1+.17*swing);
      else k=0;
      break
     }
     case 'pip':k=p.step<b?.36:p.step>b?1:1-.64*hit+.38*bump;break;
     case 'halo':tilt=0;k=gate(.32,.459)*(1-hit);break;
     case 'foresight':tilt=0;k=gate(.41,.536)*(1+.19*sin(u*21));break;
     case 'magic':k=hit+.23*bump;roll=-9*bump;break;
     case 'activate':case 'seed':k=(1+.16*arc)*(1-hit);break;
     case 'track':case 'flag':
      k=!transit?0:transit.arrives?1-gate(.682,.836):1;
      if(p.role==='track')tilt=90;
      break;
     case 'cart':{
      if(!transit){k=0;break}
      const a=road.point(transit.from),v=road.point(transit.to);
      x=mix(a[0],v[0],depart);y=mix(a[1],v[1],depart);
      if(transit.to!==transit.from){roll=-9*sin(PI*depart);k+=.11*bump}
      send=transit.arrives;delay=p.lane*.047;
      break
     }
     case 'tool':roll=11*arc;k=make&&b?0:1+.14*arc;break;
     case 'earn':k=gate(.514,.656);z=.839;send=true;break;
     case 'spark':{
      if(preview||make&&!b){k=0;break}
      const gust=this.lastWind&&final;
      x=action.b[0]+cos(p.angle)*spark*(gust?145:68);
      y=action.b[1]+sin(p.angle)*spark*(gust?105:62);
      k=sin(PI*spark);roll=p.angle*180/PI-90;break
     }
    }
    if(send){
      const q=gate((road?.678:.584)+delay,(road?.916:.827)+delay),lift=sin(q*PI);
      x=mix(x,this.tx-p.cx,q)+lift*(p.lane?-21:19);
      y=mix(y,this.ty-p.cy,q)+lift*8;
      k*=1-gate((road?.869:.803)+delay,(road?.949:.883)+delay);
      z-=.15*lift;roll+=13*lift;
    }
    if(p.beat>=0||p.el===this.stage&&age<.31)k*=ready;
    if(p.beat>=0&&!still&&!done)k*=1-gate(.956,1);
    p.mesh.active=k>.001;
    if(!p.mesh.active)continue;
    const a=z*s/f,r=a*k*p.size;
    p.mesh.setPosition((p.cx+x)*a,(p.cy+y)*a,-z);
    p.mesh.setScale(r,r,r);
    if(p.role==='cart'&&this.creases&&transit){
      const Q=this.owner.cc.Quat;
      const from=W.creaseAngle(this.creases,transit.from);
      const turn=((W.creaseAngle(this.creases,transit.to)-from+540)%360)-180;
      Q.fromEuler(this.steer,0,from+turn*depart,0);
      Q.fromEuler(this.bank,tilt,0,roll);
      Q.multiply(this.bank,this.bank,this.steer);p.mesh.setRotation(this.bank)
    }else p.mesh.setRotationFromEuler(tilt,0,roll)
  }
  return !still&&!done
 }
}
const shelfArt={backToResult:'return',retryRun:'restart',claim:'parcel',continue:'next',restart:'restart',map:'map',cabin:'home',cancel:'play',journal:'book'};
class Miniatures extends W.Instruments{
 constructor(space,outer,dialog,state){
  super(space.cc,space.cam,space.key,space.eye.layer);
  this.space=space;this.clock=performance.now();this.figures=[];
  this.parent=outer;this.sheet=dialog;this.view=dialog.querySelector('.w-dialog');
  this.still=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??space.reduced;
  try{
    // Local transforms under the active lens keep miniatures pinned during
    // the return pan and avoid world-origin precision loss.
    this.root.setParent(space.eye);
    this.view.classList.add('sculpting');
    this.chart=dialog.querySelector('.w-islets');
    const win=state.status==='won',plate=this.put(this.root,'Twilight',()=>mist(win,!!this.chart,space.art?.summer?.bouquet||space.art?.summer?.pastry),0,0,-1.785,1,this.soft);
    this.shade=plate;this.win=win;
    const page=dialog.querySelector('[data-diary]');
    if(page&&W.Diary)this.diary=new W.Diary(this,page);
    if(this.chart){
     let k=0;
     for(const el of this.chart.querySelectorAll('[data-place]')){
      const key='port-'+el.dataset.place;
      const item=this.seat(el,key,138,k%3*.043+(Math.floor(k/3)%3)*.019);
      item.here=el.closest('button').classList.contains('here');
      k++;
     }
    }
    const stars=page?[]:dialog.querySelectorAll('.w-stars i');
    let i=0;
    for(const el of stars)this.seat(el,el.classList.contains('lit')?'gold':'stone',i===1?50:42,i++*.084);
    for(const el of dialog.querySelectorAll('button[data-go]')){
      if(this.chart||page&&el.dataset.go!=='memento')continue;
      const key=el.dataset.go==='memento'?'parcel':shelfArt[el.dataset.go];
      if(!key)continue;
      const big=el.classList.contains('w-emblem');
      this.seat(el,key,page?54:el.closest('.w-confirm')?50:big?(key==='parcel'?76:55):36,stars.length?.236:.088)
    }
    const total=dialog.querySelector('[data-score]');
    if(total&&W.reliefNumber){
      const v=total.dataset.score;
      this.seat(total,'digits-'+v,v.length>5?103:v.length>2?116:94,.154)
    }
    for(const el of dialog.querySelectorAll('[data-wish]')){
      const k=el.dataset.wish;
      const sign=k==='deliveries'&&state.region==='canal'&&W.boatGoal?W.boatGoal(state):(W.dispatchFigure?.(k,state)??k);
      this.seat(el,'wish-'+sign,75,.034+i*.093);
      const digits=el.nextElementSibling;
      if(digits&&W.reliefNumber)this.seat(digits,'digits-'+digits.dataset.wishNumber,68,.088+i*.093);
      i++
    }
    const stamp=dialog.querySelector('.w-postage.folded');
    if(stamp){
      let k=Number(stamp.dataset.token||0);
      const item=this.seat(stamp,'letter',151,.02);
      this.put(item.mesh,'Seal'+k,()=>seal(state.region,k),0,0,.02)
    }
    const scrapbook=dialog.querySelector('[data-scrapbook]');
    if(scrapbook&&W.TravelAlbum)this.album=new W.TravelAlbum(this,scrapbook);
    const demo=dialog.querySelector('[data-lesson]');
    if(demo)this.lesson=new Lesson(this,demo,state);
    if(!this.diary&&!this.figures.length)throw Error('No figures');
    this.view.classList.remove('sculpting');
    this.sheet.classList.add('live-props');
    this.view.addEventListener('scroll',this.position,{passive:true});
    this.chart?.addEventListener('scroll',this.position,{passive:true});
    this.sheet.addEventListener('pointerdown',this.press);
    this.sheet.addEventListener('pointerup',this.up);
    this.sheet.addEventListener('pointercancel',this.up);
    this.sheet.addEventListener('pointerleave',this.up);
    window.addEventListener('wind-reserve',this.position);
    window.addEventListener('resize',this.position);
    this.position();this.animate()
  }catch(e){this.dispose();throw e}
 }
 seat(el,key,width,delay){
   const make=()=>{
     if(key.startsWith('port-'))return W.albumGeometry.routeIsland(el.dataset.place,+el.dataset.figure);
     if(key.startsWith('wish-'))return W.goalFigure(key.slice(5),this.site);
     if(key.startsWith('digits-'))return W.reliefNumber(Number(key.slice(7)),false);
     if(key==='gold'||key==='stone')return star(key==='gold');
     if(key==='map')return map();
     if(key==='album')return W.albumGeometry.folio();
     if(key==='letter')return letter(true);
     if(key==='parcel')return parcel();
     if(key==='book')return W.albumGeometry?.pocketBook?.()||W.charm('guide',this.site);
     return window.__windHost?.storyObject?.(key)
   };
   const loc=this.node(this.root,'Place-'+key),scenery=key.startsWith('port-');
   const makeObject=()=>this.put(loc,'Memories-'+key,make,0,0,0);
   const mesh=scenery?null:makeObject();
   const item={el,key,mesh,loc,width,delay,down:false};
   if(scenery)item.ensure=makeObject;
   const isStar=key==='gold'||key==='stone',isLight=key==='gold'||key==='parcel';
   const source=this.put(loc,isLight?'Sunlight':'Cloud shade',()=>gleam(isLight?0xffdb67:0x04212c),0,isLight?-.21:-.392,-.677,isStar?1.11:1.654,this.soft);
   item.shine=source;
   if(key.startsWith('digits-'))source.active=false;
   this.figures.push(item);
   el.classList.add('takes-model');
   return item
 }
 position=()=>{
   const b=this.parent.getBoundingClientRect(),w=b.width,h=b.height;if(!w||!h)return;
   const f=h*.5/Math.tan(this.cam.fov*PI/360),s=w/390;
   this.shade.setScale(w*1.81/f,h*1.81/f,1);
   this.data={w,h,s};
   this.lesson?.measure(b);
   this.diary?.measure(b);
   const box=this.chart?.getBoundingClientRect();
   for(const a of this.figures){
     const q=a.el.getBoundingClientRect(),x=q.x-b.left+q.width*.5,y=q.y-b.top+q.height*.5;
     a.x=x-w*.5;a.y=h*.5-y;a.widthDevice=a.width*s;
      if(a.key==='album'){
        a.widthDevice=min(267,q.width*.814,q.height*1.152);
        a.y-=a.widthDevice*.147;
      }
     a.loc.active=q.width>1&&q.height>1&&y>0&&y<h;
     if(box){
       const cy=q.top+q.height*.5;
       a.crop=smooth(clip((min(cy-box.top,box.bottom-cy)+.09*q.height)/(.6*q.height)));
       a.loc.active=a.loc.active&&a.crop>.013;
       if(a.loc.active&&!a.mesh)a.mesh=a.ensure();
     }
   }
   this.drawFrame(performance.now())
 }
 press=e=>{
   const el=e.target.closest('button');
   this.diary?.input(el,true);
   for(let a of this.figures)a.down=!!el&&el===a.el.closest('button');
   this.animate()
 }
 up=()=>{
   if(!this.diary?.input(null,false)&&!this.figures.some(a=>a.down))return;
   for(let a of this.figures){if(a.down)a.released=performance.now();a.down=false}
   this.animate()
 }
 drawFrame(t){
   if(!this.data)return;
   const {w,h}=this.data,f=h*.5/Math.tan(this.cam.fov*PI/360);
   let reprise=this.lesson?.draw(t,f,this.data.s)??false;
   if(this.diary?.draw(t,f,this.data.s))reprise=true;
   for(const a of this.figures){
     if(!a.loc.active)continue;
     const p=this.still?1:clip(((t-this.clock)/1000-a.delay)/.431);
     const q=this.still?1:clip((t-(a.released||-600))/251);
     const bounce=1+.104*sin(q*PI);
     const pop=max(.014,1-((1-p)**3-1.76*p*(1-p)**2)),z=1.072;
     const gain=(a.down?.824:bounce)*pop;
     const scale=z*a.widthDevice/(1.61*f);
     a.loc.setPosition(a.x*z/f,(a.y-((1-p)**2)*a.widthDevice*.47)*z/f,-z);
     a.loc.setScale(scale,scale,scale);
     if(this.chart){
       // Fold the visible edge into the scroll, without showing a model
       // through the title, or shrinking the button's hit rectangle.
       const show=gain*a.crop;
       const turn=7*sin(a.x*.1+.2)+1.5;
       a.mesh.setScale(show,show,show);
       a.mesh.setRotationFromEuler(34-(1-p)*13,turn+(1-p)*23+(a.down?15:0),0);
       a.shine.setScale(a.crop*1.12,a.crop*.466,1);
       a.shine.setPosition(0,-.254*show,-.478);
       a.shine.active=p>.172&&a.crop>.17;
       if(p<1||q<1)reprise=true;
       continue
     }
     if(a.key==='album'){
       if(this.album.draw(t,pop,a.down)||p<1)reprise=true;
       a.shine.active=p>.23;
       continue
      }
      a.mesh.setScale(gain,gain,gain);
     const card=a.key==='letter',box=a.key==='parcel',roll=card?6:box?-4:a.key==='gold'?-a.x*.115:0;
     const digits=a.key.startsWith('digits-');
     a.mesh.setRotationFromEuler(digits?90:a.key.startsWith('wish-')?79:a.key==='book'?62:(box?13:0)-(1-p)*19,
       (box?-19:card?-9:0)+(1-p)*32+(a.down?13:0),roll+(p-1)*11);
     a.shine.active=!digits&&p>.28;
     if(p<1||q<1)reprise=true
   }
   return reprise
 }
 animate=()=>{
  cancelAnimationFrame(this.frame);
  if(this.drawFrame(performance.now()))this.frame=requestAnimationFrame(this.animate)
 }
 dispose(){
   if(this.dead)return;this.dead=true;
   this.lesson?.dispose();
   cancelAnimationFrame(this.frame);
   this.sheet.classList.remove('live-props');this.view.classList.remove('sculpting');
   this.view.removeEventListener('scroll',this.position);
   this.chart?.removeEventListener('scroll',this.position);
   for(const a of this.figures)a.el.classList.remove('takes-model');
   this.sheet.removeEventListener('pointerdown',this.press);
   this.sheet.removeEventListener('pointerup',this.up);
   this.sheet.removeEventListener('pointercancel',this.up);
   this.sheet.removeEventListener('pointerleave',this.up);
   window.removeEventListener('wind-reserve',this.position);
   window.removeEventListener('resize',this.position);
   super.dispose()
 }
}
W.Miniatures=Miniatures;
})(window.WindSpace);

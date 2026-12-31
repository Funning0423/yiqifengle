/* A house of glass and its lake. Only the world beyond the panes enters
 * the refraction texture, so neither fingerprints nor counters can ghost
 * into the weather. At the bay the same small pass faces down the mast. */
(function(W){
'use strict';
const {Shape,clip,smooth,mix,tint,random}=W,{space,line,arc,tri,drop,halo}=W.riverside;
const {sin,cos,max,min,abs,pow,sqrt,exp,hypot,floor,atan2,PI}=Math,T=2*PI,D=180/PI;
const ease=(l,r,x)=>smooth((x-l)/(r-l)),gauss=x=>exp(-x*x);
const lakeY=-1.31;

// A short damped bubble, excited at actual contact with the water.
// One decoded voice per greenhouse, no looping tracks or audio context.
function cupSound(){
 const rate=24000,N=floor(.263*rate),a=new ArrayBuffer(44+N*2),head=new DataView(a);
 const bytes=new Uint8Array(a),rng=random(729);
 const tag=(n,value)=>{for(let j=0;j<value.length;j++)bytes[n+j]=value.charCodeAt(j)};
 const u32=(n,x)=>head.setUint32(n,x,true),u16=(n,x)=>head.setUint16(n,x,true);
 tag(0,'RIFF');u32(4,36+N*2);tag(8,'WAVEfmt ');u32(16,16);u16(20,1);
 u16(22,1);u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);tag(36,'data');u32(40,N*2);
 let hiss=0;
 for(let i=0;i<N;i++){
   const t=i/rate,d=max(0,t-.0158);
   hiss=.37*hiss+.63*(2*rng()-1);
   const bubble=(1-exp(-1661*t))*exp(-48*t)*sin(T*(716*t+6.1*(exp(-89*t)+89*t-1)));
   const ripple=(1-exp(-1420*d))*exp(-103*d)*sin(T*(1423*d+6001*d*d));
   const ring=(1-exp(-291*t))*exp(-24.7*t)*(sin(T*1839*t)+.47*sin(T*2972*t));
   const wet= .523*bubble+.18*ripple+.089*ring+.141*hiss*exp(-111*t);
   head.setInt16(44+i*2,32763*clip(wet,-.995,.995)*(1-ease(.217,.26,t)),true)
 }
 return bytes
}
function rainvoice(){
 if(typeof Audio!=='function'||typeof window.URL?.createObjectURL!=='function')return null;
 const path=URL.createObjectURL(new Blob([cupSound()],{type:'audio/wav'})),tone=new Audio();
 let alive=true,seq=0;
 const allowed=()=>alive&&!document.hidden&&window.__windHost?.canPlayTravelFx?.();
 tone.preload='auto';tone.volume=.329;tone.src=path;
 const stop=()=>{seq++;if(!tone.paused)tone.pause()};
 const hidden=()=>{if(document.hidden)stop()};
 document.addEventListener('visibilitychange',hidden);
 return {
   play(){
    if(!allowed())return;
    const n=++seq;
    tone.currentTime=0;
    tone.play()?.catch(()=>{if(n===seq&&allowed())window.__windHost?.fx?.('sfx_ui_click',.286)})
   },
   frame(){if(!tone.paused&&!allowed())stop()},
   close(){alive=false;stop();document.removeEventListener('visibilitychange',hidden);
    tone.removeAttribute('src');tone.load();URL.revokeObjectURL(path)}
 }
}
function weather(view){
 const {art,cc}=view,s=art.summer,reed=!!s.reed,j=s.sail||reed,own=v=>view.own(v);
 const levelY=reed?s.waterline:lakeY;
 if(!cc.EffectAsset||!cc.Texture2D||!cc.RenderTexture)return null;
 let fx=cc.EffectAsset.get('qf-rainlight');
 if(!fx){
  const def=W.rainlightEffect();
  fx=new cc.EffectAsset(def.name);Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});fx.onLoaded()
 }
 const noise=own(new cc.Texture2D()),n=128,r=random(846),a=new Uint8Array(n*n*4);
 for(let i=0;i<a.length;i++)a[i]=floor(r()*256);
 noise.reset({width:n,height:n,format:cc.Texture2D.PixelFormat.RGBA8888});
 noise.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 noise.setMipFilter(cc.Texture2D.Filter.NONE);
 noise.setWrapMode(cc.Texture2D.WrapMode.REPEAT,cc.Texture2D.WrapMode.REPEAT);
 noise.uploadData(a);
 const tex=own(new cc.RenderTexture());
 tex.reset({width:288,height:624});tex.setFilters?.(2,2);
 const layer=1<<11,node=W.createNode(cc,view.root,reed?'苇荡 · 湖光':j?'白帆 · 湖光':'温室 · 窗外');
 const lens=node.addComponent(cc.Camera);
 lens.enabled=false;lens.targetTexture=tex;lens.priority=view.cam.priority-1;
 lens.projection=cc.Camera.ProjectionType.PERSPECTIVE;lens.fovAxis=cc.Camera.FOVAxis.VERTICAL;
 lens.near=.08;lens.far=146;lens.visibility=layer;
 lens.clearFlags=cc.Camera.ClearFlag.SOLID_COLOR;lens.clearColor=new cc.Color(192,224,231,255);
 view.cam.visibility|=layer;view.sky.layer=layer;
 const dyes={},B=cc.gfx.BlendFactor;
 const transparent={depthStencilState:{depthWrite:false,depthTest:true},
  blendState:{targets:[{blend:true,blendSrc:B.SRC_ALPHA,blendDst:B.ONE_MINUS_SRC_ALPHA,
   blendSrcAlpha:B.ONE,blendDstAlpha:B.ONE_MINUS_SRC_ALPHA}]}};
 const kinds={wood:{WORKTOP:true},lake:{LACUSTRINE:true,REFLECTING:!!j},
              leaf:{LEAFTIP:true},sail:{HEADSAIL:true},patina:{}};
 if(reed){kinds.wood.WICKER=true;kinds.lake.DELTA=true;kinds.bed={PEBBLE:true};kinds.bank={MARGINAL:true};delete kinds.sail}
 else if(!j)kinds.glass={WINDOW:true};
 else {kinds.main={HEADSAIL:true,MAINSAIL:true};kinds.jib={HEADSAIL:true,JIB:true}}
 for(const k in kinds){
  const m=dyes[k]=own(new cc.Material());
  m.initialize({effectAsset:fx,defines:kinds[k],...(k==='glass'||reed&&k==='lake'?{states:transparent}:{})});
  m.setProperty('mainTexture',noise);
  if(k==='glass'||j&&k==='lake')m.setProperty('outerView',tex)
 }
 const reedContact=reed?new cc.Vec4():null;
 const axis=new cc.Vec3(),time=new cc.Vec4(),path=new cc.Vec4(),dew=new cc.Vec4(),motion=new cc.Vec4();
 let visible=false,dirty=true,capture=-4,factor=-1,level=-1,lastT=-1,lastSun=-1,lastSail=-1,release=-2,down=false;
 const cups=s.cups=j?null:rainvoice();
 const record=s.pass={frames:0,angle:0,bound:false,visible:false,alive:true};
 const prints=s.damp={pressure:0,marks:0,ends:0,
  press(x,z,t){
   if(!down){path.set(x,z,x,z);this.marks++;this.begin=t}
   path.z=x;path.w=z;down=true;this.x=x;this.z=z
  },
  lift(t){
   if(down){this.ends++;down=false;release=t}
  }
 };
 function show(x,y,z,fov,at,pitch){
   factor=1-ease(j?36:43,j?51:62,pitch);
   record.angle=pitch;
   record.visible=visible=factor>.001;
   if(!visible){lens.enabled=false;return}
   node.setPosition(x,j?2*levelY-y:y,z);
   axis.set(at.x,j?2*levelY-at.y:at.y,at.z);node.lookAt(axis);
   lens.fov=fov;dirty=true;lens.enabled=true
 }
 function frame(_,t,v){
   const reduced=view.reduced;
   const strength=down?1:reduced?0:1-ease(.064,.91,t-release);
   prints.pressure=strength;cups?.frame();
   const cur=reduced?0:t,clear=s.sun,reach=s.fill??0;
   lens.enabled=visible&&(dirty||(!reduced&&t-capture>.111));
   if(lens.enabled){capture=t;dirty=false;record.frames++}
   if(lastT===cur&&lastSun===clear&&lastSail===reach&&level===strength&&!down&&time.w===factor)return;
   lastT=cur;lastSun=clear;lastSail=reach;level=strength;
   time.set(cur,j?0:s.wet,clear,max(0,factor));
   motion.set(s.way||0,j?1:0,reach,s.rise??1);
   const age=reduced?-1:min(1,max(0,t-(prints.begin??t)));
   dew.set(strength,down||reduced?0:t-release,j&&!reed?1:0,age);
   if(reed){
    motion.set(s.moor.x,s.moor.z,cos(s.moor.a),sin(s.moor.a));
    const bird=Math.max(0,1-(t-s.touchedAt)/1.337);
    const barge=Math.max(0,1-(t-s.tiedAt)/1.642);
    reedContact.set(strength,down?0:Math.max(0,t-release),reduced?0:bird,reduced?0:barge);
   }
   for(const k in dyes){
    const m=dyes[k];m.setProperty('skyTime',time);
    if(k==='wood'){m.setProperty('dew',dew);if(strength>0)m.setProperty('finger',path)}
    if(reed&&k==='lake'){m.setProperty('dew',reedContact);m.setProperty('finger',path)}
    if(k==='sail'||k==='lake'||k==='main'||k==='jib'||(j&&k==='wood'))m.setProperty('course',motion)
   }
   record.bound=true
 }
 function close(){cups?.close();s.cups=null;lens.enabled=false;lens.targetTexture=null;record.alive=record.visible=false}
 return {layer,dyes,prints,show,frame,close}
}
W.rainPass=weather;
function grove(stage,sail=false){
 const k=clip((stage?.ordinal|0)-1,0,4);
 const parts=[];
 function part(name,transparent=false,animate=null){
  const g=new Shape();g.name=name;if(transparent)g.transparent=true;
  if(animate)g.animate=animate;
  parts.push(g);return g
 }
 const s={rainlight:true,sail,k,sun:sail?.81:[.291,.209,.362,.481,.582][k],wet:sail?0:[.87,1,.872,.705,.54][k],touches:0};
 const layer=(name,paint,outer=false,run=null)=>{
  const g=part(name,paint==='glass',run);g.wash=paint;g.outside=outer;return g
 };
 const ao=part('育苗台 · 物影',true),shine=part('高光与倒影',true);
 const block=layer(sail?'柚木与帆布':'旧木架','patina'),leaves=layer('风吹到的叶尖','leaf');
 const sea=layer('雨后的湖面','lake',!sail),soil=layer(sail?'被风吹平的帆布':'雨水打湿的木案','wood');
 function finish(camera){
  return {parts:parts.filter(g=>g.indices.length),cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
   summer:s,skySlope:2.426,sky:sky[k],fog:fog[k],sunTint:0xffecb8,playPitch:76.391,...camera}
 }
 function aboard(build){
   const offset=parts.length;
   build();
   if(k===4)for(const g of [block,soil,ao,...parts.slice(offset)])g.onDeck=true
 }
 return {k,s,part,layer,ao,shine,block,leaves,sea,soil,finish,aboard}
}
W.reedFlat=stage=>{
 const o=grove(stage,true);
 Object.assign(o.s,{sail:false,reed:true,waterline:-.318,sun:.734,work:progress});
 o.sea.name='苇间浅水';o.sea.outside=false;
 o.block.name='栈柱';o.block.outside=true;o.ao.name='苇排 · 物影';
 return o
};
const sky=[0x277dab,0x4887a3,0x3187b7,0x1977b6,0x046fbb],fog=[0xebf8ed,0xdef0f5,0xf7f7ea,0xfff4db,0xffefbd];
const moss=0x4d895d,cedar=0x995638,rust=0x944833,copper=0xae7544,brass=0xe6ae56,teal=0x265953,
 dark=0x3b382c,chalk=0xfff6de,sprig=0xa3c953,bottle=0x1d5145,olive=0x68a246,azure=0x296b81,white=0xfff9ef;
const light=(a,b,c)=>(x,y,z,l)=>mix(mix(a,b,smooth(l*1.36)),c,.94*smooth((l-.48)*1.92));

function peaks(o){
 const {s,k,sea,layer,part}=o;
 const rng=random(1127);
 const massif=layer('隔湖看青山',null,true),grove=layer('岸边的柏树和房子','patina',true);
 const rear=s.sail;
 // A rippled surface reaches the bottom of every ridge.
 sea.patch(104,98,(u,v)=>{
  const a=T*u,r=75*v**1.54;
  return [r*sin(a),lakeY,-r*cos(a),0x4eb5ba]
 });
 const violet=rear?0x809eb5:0x7da9b2,deep=rear?0x315e69:0x38726f;
 const greens=[0x387565,0x588353,0x609354,0x83a95d,0x266951];
 for(let j=0;j<3;j++){
   const R=[67,45,36.5][j],tone=[0xa4c9d9,violet,deep][j];
   const shape=a=>{
    const bend=sin(3.47*cos(a)+3.36*sin(a));
    const w=pow(.5+.5*cos(5*a+j*2.39+.62*bend),.735);
    const tide=sin(13*a+2.75*cos(3*a+j))+cos(23*a+5.31*j);
    const pass=1-(.295+.269*j)*gauss((sin(a)-.093+.091*j)/(.149+.156*j))*smooth(1.66*cos(a));
    return [[1.76,1.212,.109][j]+max(.015,pass)*(.494+.506*w+.049*tide)*[18.2,11.22,6.372][j],
     max(33.04,R+3.85*sin(5*a+2.554*j)+2.08*sin(9*a+2*j)+1.21*sin(17*a+3.4*j))]
   };
   massif.patch(328,15,(u,v)=>{
    const a=T*u+.027*v,[h,r]=shape(a+.013*v),tilt=sin(PI*v);
    const q=r-2.416+.45*h*v+tilt*(.91*cos(26*a+j)-2.12);
    const y=lakeY-.51+(h+.529)*v**.76+.149*sin(21*a+v*7)*tilt;
    const ridge=cos(a*26+j)*.14+cos(a*13+2.34)*.29+.16*cos(a*39+j)+.26*sin(a*5+v);
    let c=mix(tone,fog[k],(.22+.055*ridge)*(1-v)+.037*j+.12*(1-j*.5));
    c=mix(c,j===2?0xa9c36b:0xcee7cc,clip(.152*ridge+.108*v+.102*v*v));
    if(j===2)c=mix(c,0x679566,.326*ease(.76,.16,v));
    return [q*sin(a),y,-q*cos(a),c]
   });
   if(j!==2)continue;
   for(let i=0;i<117;i++){
    const a=T*(i+.6*rng())/117,[h,r]=shape(a),x=(r-3.714)*sin(a),z=-(r-3.714)*cos(a);
    if(h<1.1||abs(x)<6.4&&z<0)continue;
    const q=.49+rng()*1.61;
    grove.ball(x,lakeY-.12,z,1.89*q,.392*q,1.411*q,0x537d69,9,4);
    const shift=(l,b)=>[x+cos(a)*l-sin(a)*b,lakeY,z+sin(a)*l+cos(a)*b];
    for(let n=0;n<3;n++){
     const [X,Y,Z]=shift((rng()-.5)*2.4,.58*rng());
     const w=.49+.43*rng(),height=w*(.71+1.38*rng());
     grove.ball(X,Y+.157*q,Z,w,height,.82*w,mix(greens[floor(rng()*5)],fog[k],.27),7,5)
    }
   }
 }
 // Break the far reflection at the waterline with a far shore that
 // actually passes *below* water. Open ridges alone can reveal lake
 // surface on the far side of the hill from a high viewpoint.
 massif.patch(284,5,(u,v)=>{
  const a=T*u,r=36.91+1.3*sin(7*a)+.71*sin(11*a+.34)+v*1.8;
  return [r*sin(a),lakeY-.48+v*(2.782+.26*cos(11*a)+.391*sin(5*a)),-r*cos(a),
     mix(0x729d92,0xa0c3bd,.145+.264*v+.16*sin(8*a))]
 });
 // A few small shores advance into the mist. Strokes run parallel to
 // the actual banks and are only just visible through the shower.
 const edge=part('澄明 · 岸线',true);edge.outside=true;
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const length=6.54+rng()*3.71,back=-28.65+i*4.22,inner=6.399+i*4.105+(side>0?1.516:0);
  const x=side*(inner+length*.82),h=1.42+.747*rng();
  grove.ball(x,lakeY-.41,back,length,h,4.123,light(0x32545a,0x729763,0xb2bf6a),21,8);
  for(let j=0;j<14;j++){
   const a=(rng()-.5)*1.568,X=x+length*a,Z=back+.223+.75*rng();
   const Y=lakeY-.5+h*sqrt(1-a*a),w=.314+rng()*.51,l=(j%3?.9:.39)*w;
   const c=mix(greens[floor(5*rng())],0xdaf4ed,.188);
   grove.ball(X,Y+.34,Z,l,w*(j%3?.841:2),l,c,7,6);
  }
  for(let d=0;d<13;d++)drop(edge,x+length*(rng()-.5)*2,lakeY+.062,back+3.56+.67*rng(),.63+1.69*rng(),.044,0xcbf6ef,.67,7)
 }
 // Overlapping cloud heads with a common blue-grey underside and a warm rim.
 const cloud=layer('天光 · 积云',null,true,(n,t,v)=>n.setPosition(v.reduced?0:1.48*sin(t*.062),0,0));
 for(let i=0;i<22;i++){
  let a=(i+.64*rng())*T/22,x=60*sin(a),z=-60*cos(a),y=10.72+8.94*rng(),b=2.58+2.98*rng();
  const cotton=(x,y,z)=>mix(mix(0x8caec6,0xd0e4e7,smooth((y+.84)*1.25)),rear||k>2?0xfff6e9:0xf7f9f2,smooth(.25+.96*y-.21*x));
  for(let j=-2;j<=2;j++){
   const size=b*(1-.27*abs(j))*(.813+.32*rng());
   cloud.ball(x+j*b*.89*cos(a),y+.596*size,z+j*b*.89*sin(a),size*1.57,size,size*.976,cotton,13,9)
  }
 }
 const haze=part('云隙 · 日光',true);haze.outside=true;
 const X=-14.55,Y=14.456+k*1.47;
 halo(haze,X,Y,-62,17,15,0xfff0b1,.37);
 halo(haze,X,Y,-61,9,9,0xfff2c7,.45);
 cloud.ball(X,Y,-63,2.393,2.473,2.39,()=>0xffffef,28,17);
}
// A cabin cutter. Its sail has a luff, a broad foot and a softly
// curved leech. Wind only displaces the belly between stitched hems.
function canvas(g,p,l,r,col,warp=1){
 g.patch(18,14,(u,t)=>{
  const q=u*(1-t),n=(1-u)*(1-t);
  const billow=sin(PI*u)*sin(PI*t**.64)*warp;
  const fold=.03*sin(PI*u*7)*billow;
  const dye=tint(col,.972+.063*sin(u*6.07)-.061*t+fold,.896*billow);
  return [0,1,2].map(i=>p[i]*t+l[i]*n+r[i]*q).concat([dye])
 })
}
function skiff(o,x,z,w,rot,i){
 const body=o.layer('远帆 · '+i,'sail',true,(n,t,v)=>{
  const q=v.reduced?0:t;
  n.setPosition(x+w*.73*sin(q*.129+i),lakeY+.037*sin(1.41*q+i),z+.14*sin(.31*q));
  n.setRotationFromEuler(.91*sin(1.24*q),rot+2.47*sin(.29*q),2.41*sin(1.027*q+i));
  n.setScale(w,w,w)
 });
 const c=[0x995337,0x316079,0x863e34][i%3];
 body.patch(32,6,(u,t)=>{
  const a=u*T,d=.59+.41*t;
  return [d*1.38*cos(a),-.172+.483*t+.168*abs(cos(a))**3,.391*d*sin(a),tint(t<.9?c:chalk,.789+.213*t,0)]
 });
 const tip=[-.19,3.07,0];
 line(body,[-.19,.082,0],tip,.038,tint(dark,1,0),7);
 canvas(body,tip,[-.151,.664,0],[1.19,.484,0],white,.467);
 canvas(body,[-.264,2.56,0],[-1.29,.51,0],[-.249,.669,0],0xffe4ac,.483);
 canvas(body,[-.17,2.94,0],[-.17,3.186,0],[.456,3.14,0],0xd45939,.185)
}

// Barrel-vaulted lake house. The glazing stops at the open work bay.
// Nothing overhead has to disappear to reveal a finger or a corner cell.
function greenhouse(o){
 const {part,layer,block:g,s,shine}=o;
 const trim=layer('拱肋 · 薄铜压条','patina');
 const panes=layer('拱顶 · 外侧挂雨','glass');
 const w=6.06,y=3.112,h=5.159,start=-5.846,stop=-16.562;
 const iron=0x1a4947,patina=0x467b6a,lip=0x91aa83;
 // Second and third components are unwrapped metres, not screen space.
 const film=(U,V,k)=>[(U+10)/20,(V+11)/22,k,1];
 const crown=(a,z,r=0)=>[(w+r)*sin(a),y+(h+r)*cos(a),z];
 const back=(x,Y)=>[x,Y,stop+.061];
 const timber=(x,y,z,a,b,c)=>{
  g.box(x,y,z,a,b,c,iron);
  g.box(x-a*.11,y,z+c*.48,a*.76,b,c*.136,patina);
  trim.box(x-a*.5,y,z+c*.574,a*.084,b,.027,lip)
 };
 // Three-dimensional curved ribs with an inner brass highlight.
 for(let i=0;i<5;i++){
   const z=start+(stop-start)*i/4;
   const radius=i===0||i===4?.119:.071;
   arc(g,t=>crown(PI*(t-.5),z),42,radius,iron,8);
   arc(trim,t=>crown(PI*(t-.5),z+.038,-radius),42,.034,i===4?brass:patina,6);
   for(const side of [-1,1]){
    timber(side*w,(y-1.09)*.5,z,.185,y+1.09,.183);
    g.box(side*w,y-.136,z,.386,.43,.368,iron);
    trim.box(side*w,y+.025,z,.424,.081,.408,copper);
    trim.box(side*w,y-.271,z,.399,.047,.394,brass);
    trim.box(side*w,.081,z,.352,.81,.358,patina);
    arc(trim,t=>[side*(w-.84+.84*sin(t*PI*.5)),y+.318-.986*(1-cos((1-t)*PI*.5)),z+.021],14,.038,copper);
   }
 }
 for(let i=-5;i<=5;i++){
  const p=crown(i*PI/10,start),q=crown(i*PI/10,stop);
  line(g,p,q,i===0?.106:i%5?.059:.146,iron,7);
  line(trim,[p[0],p[1]-.048,p[2]],[q[0],q[1]-.048,q[2]],.024,i%5?patina:brass,6)
 }
 // Every pane has real depth behind the plant beds and its own orientation.
 for(let side of [-1,1]){
  panes.patch(34,4,(u,v)=>{
    const a=PI*.5*(1-u)*side,z=start+v*(stop-start);
    return [...crown(a,z,.027),film(z+10,7.9*u+1.3,.08)]
  });
  panes.patch(6,3,(u,v)=>{
    const z=start+u*(stop-start);
    return [side*(w+.024),-.2+v*(y+.2),z,film(z+10,v*(y+.2)-2.01,.465)]
  });
  g.box(side*w,-.491,(stop+start)/2,.318,1.141,start-stop,patina);
  g.box(side*w,.074,(stop+start)/2,.415,.141,start-stop,cedar);
  for(let i=0;i<4;i++)g.box(side*w,1.207,start+(stop-start)*.25*(i+.5),.097,.097,2.688,iron);
 }
 panes.patch(66,6,(u,v)=>{
   const a=(u-.5)*PI,X=w*sin(a),Y=-.657+(y+.657+h*cos(a))*v;
   return [X,Y,stop-.03,film(X,Y-1.12,1)]
 });
 // A broad, clear central pane frames the one small sail in the cove.
 for(const x of [-5.02,-3.28,3.28,5.02]){
   const H=y+h*sqrt(1-x*x/(w*w));
   timber(x,H/2,stop,.105,H,.103);
   trim.box(x-.044,H/2,stop+.067,.017,H,.037,brass)
 }
 for(const Y of [-.557,4.549]){
   const L=Y<y?w:w*sqrt(1-((Y-y)/h)**2);
   g.box(0,Y,stop,2*L,.161,.19,iron);
   trim.box(0,Y+.054,stop+.107,2*L,.037,.046,lip)
 }
 // A fanlight, with no text, no dial and no ornament in front of the lake.
 const H=4.571;
 for(let j=-3;j<=3;j++){
  const a=j*.329,p=crown(a,stop+.055);
  line(trim,[.19*sin(a),H+.173,stop+.052],p,.047,patina,7)
 }
 for(const r of [.641,2.031]){
  arc(g,t=>back(r*cos(PI*t),H+r*sin(PI*t)),39,.062,iron);
  arc(trim,t=>[r*cos(PI*t),H+r*sin(PI*t),stop+.12],39,.021,brass,6)
 }
 g.box(0,-.792,stop,12.43,.469,.391,patina);
 trim.box(0,-.638,stop,12.66,.116,.436,cedar);
 for(const b of [-1,1]){
  g.box(4.635*b,-.312,stop,2.41,.65,.77,0x785445);
  for(const t of [.403,1.581])g.box(4.693*b,t,stop,2.55,.073,.147,iron);
  for(const d of [0,1]){
   const X=(d?5.042:4.177)*b;
   trim.box(X,.069,-10.805,.763,.143,7.67,cedar);
   g.box(X,-.518,-10.805,.715,1.019,7.27,0x5c4736)
  }
 }
 // Warm hanging droplets pick up daylight at the front of the arch.
 function pendant(x,z,bottom,scale){
  const top=y+h*sqrt(1-x*x/(w*w))-.081;
  line(trim,[x,top,z],[x,bottom+.391*scale,z],.021,iron,6);
  const globe=part('雨线 · 黄铜小灯',false,(n,t,v)=>{
    const a=v.reduced?0:2.1*sin(1.26*t+x)+.62*sin(2.87*t);
    n.setPosition(x,bottom+.47*scale,z);
    n.setRotationFromEuler(0,0,a);n.setScale(scale,scale,scale)
  });
  globe.turned(0,0,0,[[.024,.12,brass],[.106,.062,brass],[.134,-.093,copper],[.331,-.27,teal],[.373,-.313,copper],[.398,-.341,brass],[.377,-.376,0xffe48e],[.098,-.339,brass]],22);
  globe.ball(0,-.496,0,.218,.236,.218,()=>0xffefaa,18,10);
  halo(shine,x,bottom,z+.27,.799*scale,.81*scale,0xffcf63,.36)
 }
 pendant(-2.925,start-2.674,4.821,.94);
 pendant(3.011,start-5.36,5.789,.826);
 pendant(3.924,start-5.36,4.679,.59)
}
// Vary the footprint of a broad leaf by species. Two cambered halves
// share the central stem. Only the leaf tips carry a wind coefficient.
function blade(g,x,y,z,a,span,height,w,c,v=0){
 const i=cos(a),j=sin(a);
 g.patch(4,7,(u,t)=>{
  const f=u*2-1,r=sin(t*PI)**.727;
  const b=span*(.41*t+.59*t*t),d=f*w*r*(1+.145*sin(12*t+v));
  const h=height*(1-(1-t)**1.8)-span*t**3*.36+abs(f)*w*.217*r;
  const sun=.22+.414*t+.261*max(0,-i*f+.43*j)+.105*cos(t*7+v);
  const paint=mix(c,0xd2e575,clip(sun*.423+.047*(1-abs(f))-.104));
  return [x+b*i-j*d,y+h,z+b*j+i*d,tint(paint,.625+.49*t+.105*f, .037+.946*t)]
 })
}
function herb(g,x,y,z,S,a,c,qty=9){
 for(let i=0;i<qty;i++){
   const t=(i+.12)/qty;
   blade(g,x,y,z,i*2.398+a,S*(.676-.497*t+.081*sin(a+i*2)),S*(.398+.638*t),S*(.125+.05*cos(i+a)),c,i+.48*a)
 }
}
function pot(g,x,y,z,w,h,dye=0xb06545){
 g.turned(x,y,z,[[.43*w,0,0x573d2c],[.81*w,.046*h,rust],[.941*w,.77*h,dye],[w,.783*h,copper],[1.039*w,.814*h,dye],[1.037*w,.972*h,dye],[w,h,0xe59462],[.831*w,h,0xda8657],[.814*w,.943*h,0x533423],[.012*w,.946*h,0x412d25]],18)
}
function flower(g,x,y,z,w,c,num=5){
 for(let i=0;i<num;i++){
  const a=T*i/num;
  g.ball(x+.536*w*cos(a),y+.349*w*sin(a),z+.312*w*sin(a),w*.41,w*.383,w*.34,light(0x936548,c,chalk),7,5);
 }
 g.ball(x,y,z+.367*w,.383*w,.391*w,.29*w,light(copper,0xffb344,0xffdf77),9,5)
}


// A carpenter's potting bench. The playable ground is exactly the same
// eleven long planks all the way to the two exposed ends under the pots.
function workbench(o){
 const {block:g,soil,ao,shine,leaves,k,s}=o;
 const rng=random(638);
 const w=5.163,span=8.54,N=11,step=span/N;
 // Small shoulders on the planks catch the overhead light. Do not add
 // cell edges or a rail. The plank interval is unrelated to token pitch.
 const base=[0xc58b61,0xc7895b,0xcf9464,0xd59868,0xd69764][k],sand=0xefcb91;
 for(let i=0;i<N;i++){
  const z=-span*.5+step*(i+.5),d=step*.5-.003,c=mix(base,sand,.25+rng()*.163);
  const end=w-.023-.029*rng();
  const profile=[[-d,-.136,.51],[-d,-.022,.71],[-d+.012,-.005,.915],[-d+.029,0,1],[d-.031,0,1],[d-.011,-.004,1.09],[d,-.023,.915],[d,-.132,.61]];
  soil.patch(24,profile.length-1,(u,v,j,p)=>{
   const [z0,Y,b]=profile[p];
   const edge=.143*abs(2*u-1)**6+.091*abs(z*.237)**7;
   return [(2*u-1)*end,Y,z+z0,tint(c,b*(1-edge+.026*sin(.6*j+.19*i)+.022*cos(i*.82+j*.37)))];
  });
  for(const t of [-1,1]){
   g.box(t*(end-.003),-.077,z,.011,.116,step-.038,cedar);
   g.turned(t*4.655,-.006,z,[[.035,0,dark],[.034,.007,copper],[.027,.012,brass],[0,.012,copper]],7)
  }
 }
 g.box(0,-.166,0,2*w-.12,.124,span-.075,0x744629);
 for(const t of [-1,1]){
  g.box(0,-.316,t*3.623,9.28,.44,.197,0x764026);
  g.box(0,-.386,t*3.742,9.23,.038,.044,0xb07443);
  g.box(t*4.37,-.382,0,.31,.383,7.36,cedar);
  for(const b of [-1,1]){
   const z=3.639*b,X=4.417*t;
   g.turned(X,-1.141,z,[[.24,0,dark],[.245,.055,copper],[.20,.132,rust],[.132,.48,cedar],[.193,.69,cedar],[.224,.74,copper],[.225,.96,cedar]],10);
   g.box(X,-.347,z,.439,.406,.441,cedar);
   drop(ao,X,-1.014,z,.729,.57,0x382231,.53)
  }
 }
 // The flagstones continue under the table to the next arch.
 const slates=[0x917658,0x9a8062,0xa88869,0xa18b73];
 g.box(0,-1.211,-4.923,12.27,.28,22.941,0x5a503c);
 for(let j=0;j<15;j++)for(let i=-4;i<=4;i++){
  let x=(i+.414*(j%2))*1.43;
  if(abs(x)>6.07)continue;
  g.box(x,-1.082,-15.62+1.516*j,1.424,.149,1.511,slates[floor(rng()*4)]);
 }
 drop(ao,.213,-.993,.016,6.055,5.76,0x411e16,.63,40);
 // Outside the reach of a hand. Do not put a prop in the dolly's
 // sightline between the near edge of the table and the viewer.
 for(const b of [-1,1]){
  for(let i=0;i<6;i++){
   const z=-3.614+i*1.371+.171*rng(),x=b*(4.743+.046*sin(i*3.7));
   const a=.807+.089*rng(),col=(b>0?i:5-i)%3===2?0x5e9684:0xb36b41;
   if(i===1||i===3||i===5){
    const h=.367*a;
    drop(ao,x,.01,z,.674,.514,0x402429,.67);
    pot(g,x,.004,z,.364*a,h,col);
    herb(leaves,x,h,z,a*.798,5*col+i,0x38875f,11);
    for(let j=0;j<3;j++)flower(leaves,x+.184*sin(j*2.35),h+.503+.113*sin(i+j),z+.169*cos(j*2.35),.116,j?0xffdf89:white)
   }else{
    const v=.632+.158*rng();
    herb(leaves,x,-.035,z,v,4*i,0x2d7863,9);
    drop(ao,x,.016,z,.691,.611,0x342d2e,.57);
    blade(leaves,x,.043,z,b===1?PI:.021,v,.233,.229,0x609146,i)
   }
  }
 }
}


// Cool leaf shadows at the back of the work bay, cream and warm single
// blossoms by the door. Leave a clear gap down the middle for the lake.
function nurseries(o){
 const {s,k,ao,block:g,leaves,layer,part}=o;
 const rng=random(2916),ferns=[0x0d6558,0x246e51,0x498d49,0x31794f,0x427f57];
 for(const side of [-1,1]){
  const roof=layer('花架 · 垂叶','leaf'),bloom=layer('一盆雏菊','patina');
  for(let j=0;j<11;j++){
   const z=-15.41+j*.854;
   const w=.624+rng()*.485,h=.69+rng()*.574,x=side*(4.39+.186*sin(j*4));
   const v=j*4.1+side;
   for(let e=0;e<3;e++){
    const d=.717+e*.249,sz=.813+.479*rng(),X=x+(e-1)*.57*side;
    const H=h*sz*d;
    herb(roof,X,.07,z,1.32*H,v,ferns[(j+e)%5],8);
    if(e!==0||j%3===1)continue;
    const tip=[X-.41*side,1.114*H,z];
    line(g,[X,.144,z],tip,.023,moss);
    flower(bloom,...tip,.171*w,j%3===2?0xef8848:white);
   }
   if(j%2===0){
    const a=3.763*side,b=.375+.22*rng(),Y=-.966;
    drop(ao,a,-.994,z,.81,.667,0x332321,.57);
    pot(g,a,Y,z,b,.9*b,0xb9724c);
    herb(roof,a,Y+.88*b,z,1.816*b,v,ferns[4-j%4],8)
   }
  }
  // Ivy follows the arches in a catenary. Each runner has a real
  // suspension point and folds towards the glass as it falls.
  for(let i=0;i<5;i++){
   const z=-7.05-i*1.963,X=side*(3.673+.597*rng());
   const y=3.11+5.159*sqrt(1-X*X/(6.06*6.06));
   const bottom=3.416+1.459*rng(),point=[X,bottom,z];
   line(g,[X,y,z],[X,bottom+1.218,z],.018,0x825735,6);
   for(let l=0;l<3;l++){
    const a=l*2*PI/3;
    line(g,[X,bottom+1.218,z],[X+.483*cos(a),bottom+.171,z+.483*sin(a)],.018,copper)
   }
   pot(g,...point,.471,.389,i%2===0?0x8b5c38:0xae644d);
   herb(roof,X,bottom+.273,z,1.063,i*.483,ferns[i],10);
   for(let j=0;j<4;j++){
    const L=.958+1.407*rng(),q=j*1.514+.16,p=b=>[X+cos(q)*(.379+sin(b*2.38)*.379)+.121*b*cos(6*b+i),
                          bottom+.328-L*b+.207*sin(b*T),z+sin(q)*(.357+sin(PI*b)*.312)];
    arc(g,p,9,.013,0x44642d,4);
    for(let n=0;n<9;n++){
     const t=.077+n*.112,r=.366*(.43+.53*sin(PI*t));
     blade(roof,...p(t),q+(n%2?1.4:-1.21),r,-r*.36,.307*r,n%2?olive:0x448152,q)
    }
   }
  }
  // Edges of the flower bed run away from the player and vanish into
  // the table. No branches jut out of the near cells.
  const x=side*3.08,z=-6.57;
  g.box(x,-.642,z,2.149,.742,1.577,cedar);
  g.box(x,-.254,z,2.24,.102,1.65,0xba7448);
  g.box(x,-.184,z,2.103,.053,1.537,0x472e25);
  drop(ao,x,-.986,z,1.83,1.27,0x371e18,.46);
  for(let j=0;j<13;j++){
   const X=x+.876*sin(2.37*j),Z=z+.58*cos(2.37*j);
   herb(leaves,X,-.192,Z,.724+.61*rng(),j*2.221+1.382,ferns[j%5],7);
   if(j%2)continue;
   let H=.56+.53*rng();
   line(g,[X,-.147,Z],[X+.091,H,Z-.17],.018,moss);
   flower(bloom,X+.091,H,Z-.17,.138+.061*rng(),j%4===2?0xf97944:0xfff2c5,6);
  }
 }
}


// The greenhouse stands on a small spit of stone. Its path emerges
// between two groups of rushes and descends right into the cove.
function foreshore(o){
 const {part,layer,ao,shine,s,block:g}=o;
 const rocks=layer('水榭 · 苔岸','patina'),rush=layer('岸边 · 菖蒲','leaf');
 const bloom=part('水榭 · 岸花');
 const plants=layer('湖边 · 蕨叶','leaf');
 const rng=random(12786);
 const dune=a=>{
   const h=sin(a),k=cos(a);
   const f=1/pow(abs(h)**6+abs(k)**6,1/6);
   const x=h*f,z=k*f;
   const r=.53+.176*sin(7*a)+.224*sin(15*a-.091)+.197*sin(3*a);
   const u=x*(6.894+r)+.184*sin(2*a),v=z*(12.428+1.17*r)-5.016-1.014*max(0,z)*(1-ease(1.217,3.361,abs(u)));
   return [u,v]
 };
 rocks.patch(212,8,(t,v)=>{
  const a=T*t,[x,z]=dune(a);
  const w=.827+.267*v;
  const stair=z>0?1-ease(1.139,2.138,abs(x)):0;
  const yy=-.979+.077*sin(14*a+.47*cos(a))+.073*cos(a*8+v*2.73)-.97*v**4-.469*stair;
  const damp=ease(-1.32,-1.036,yy);
  const c=mix(0x344854,0x96a35e,.916*damp);
  return [x*w,yy,(z+5.016)*w-5.016,mix(c,0x537647,.28+.162*cos(a*12))]
 });
 const rock=(x,y,z,r,d,h,t)=>{
   const grey=mix(0x4e6057,0x968569,rng()*.83);
   rocks.patch(13,6,(u,v)=>{
    const a=T*u,swell=.93+.178*cos(3*a+t)+.087*sin(5*a-t*.71);
    const w=(.618+.499*sin(v*2.82+.39))*(1-v**6);
    const Y=y+h*(1.27*v-.36)+.106*swell+.1*cos(a+v+t)*w;
    const c=mix(0x32454a,grey,.76*ease(-1.46,-1.21,Y)+.24*v);
    const paint=mix(c,0x99b35d,.829*ease(.61,.86,v+.147*sin(a*3+t)));
    return [x+w*r*swell*sin(a),Y,z+w*d*swell*cos(a),tint(paint,.866+.24*v-.147*w*cos(a+.73))];
   });
   drop(shine,x,lakeY+.042,z,r*1.71,d*1.624,0x103c4a,.61,9)
 };
 for(let i=0;i<93;i++){
   const a=T*(i+rng()*.52)/93,[x,z]=dune(a);
   if(abs(x)<1.751)continue;
   const r=.49+.557*rng(),h=.369+.507*rng(),side=x>0?1:-1;
   rock(x,-1.479,z,r,.65*r+.315,h,a);
   if(i%5!==0)rock(x*1.068,-1.562,z*1.054,.367,.518,.416,a+.37);
   if(z<-17.23||i%3===1)continue;
   const X=x-.212*side,Z=z-.136,Y=z>5?-.99:-.968;
   const green=i%2?0x55954a:0x277154;
   herb(plants,X,Y,Z,.882+.732*rng(),a,green,8);
   herb(rush,X+.41*side,-1.216,Z+.112,.518+1.063*rng(),a*1.85,0x79a146,6);
   if(i%3===0){
    const lo=z<5?1.414:.49;
    const tip=[X+side*.182,Y+.384+lo*rng(),Z+.23];
    line(rocks,[X,Y,Z],tip,.022,0x52753a);
    flower(bloom,...tip,.093+.094*rng(),i%4?chalk:0xffbc4f);
   }
 }
 // Contact shade from the bench and from the two ribs either side of the pool.
 for(const e of [-1,1]){
   drop(ao,4.337*e,-.989,-8.616,1.932,8.304,0x271b21,.653,28);
   drop(ao,3.777*e,-.978,-5.165,3.656,2.371,0x321d18,.485,24);
   drop(ao,4.737*e,-.968,-12.227,2.916,5.076,0x272931,.721,20);
   for(let p=0;p<8;p++){
     const x=e*(.689+.683*p);
     drop(ao,x,-.98,3.48+sin(p*1.22),1.441,2.192,0x542d22,.46)
   }
 }
 // Continuous capping course under the terrace, then steps and a stake
 // on each side. Low leaves keep the nearest row visible even at 10°.
 for(const side of [-1,1]){
   const x=side*5.016;
   for(let k=0;k<8;k++){
    const X=side*(2.092+k*.512),z=4.967+rng()*.889;
    drop(ao,X,-.995,z,.897,.58,0x403125,.64);
    herb(plants,X,-1.042,z,.512+.581*rng(),k*3.31,0x367b54,7);
    herb(rush,X-.271*side,-1.019,z+1.39,.612+.357*rng(),k*2.13,0x869b45,6);
   }
   for(let j=0;j<3;j++){
     const H=.456+.146*rng();
     g.turned(side*(1.596+1.989*j),-1.512,7.086-.568*j,[[.137,0,cedar],[.123,.45+H,cedar],
      [.147,.463+H,copper],[.14,.523+H,brass],[0,.542+H,sprig]],9)
   }
   for(let j=0;j<2;j++){
     const c=side*(1.596+1.989*j);
     arc(g,t=>[c+side*1.989*t,-.693-.218*sin(PI*t),7.086-.568*(j+t)],12,.027,0x977352,5)
   }
 }
 g.box(0,-1.296,6.732,3.68,.338,2.15,0x6e6d45);
 for(let j=0;j<6;j++){
   const z=6.079+j*.464;
   g.box(0,-1.118-j*.072,z,2.85,.241,.471,j%2?0xba966f:0xc6a67c);
   g.box(0,-1.078-j*.072,z+.225,2.833,.055,.037,0x9d6f4c);
   for(const d of [-1,1]){
     rock(d*(1.846+rng()*.27),-1.341-j*.017,z,.498,.504,.471,j);
     herb(rush,d*(1.866+rng()*.328),-1.024-j*.025,z,.651-.047*j,j,0x639f44,6)
   }
 }
 for(const side of [-1,1])for(let j=0;j<23;j++){
   const t=4.076+j*2.39996;
   const x=side*(7.652+1.507*cos(t)+3.941*rng()),z=7.67+2.256*sin(t)-13.782*rng();
   pad(rocks,bloom,x,lakeY+.083,z,.186+.38*rng(),t,j%7===2)
 }
}
function pad(h,b,x,y,z,r,a,petals){
 h.patch(24,5,(u,v)=>{
   const q=a+.161+u*(T-.316);
   const d=(1+.037*sin(5*q))*v;
   const c=mix(0x26705d,0x729f53,v*.514+.164+.093*cos(q+.47));
   return [x+cos(q)*r*d,y+.039*v*v+.013*d*sin(4*q),z+.946*sin(q)*r*d,tint(c,u*10%1<.221?1.18:1)]
 });
 if(!petals)return;
 for(let j=0;j<8;j++){
   const q=j*2.399,d=r*(.42-.021*j);
   b.ball(x+d*.636*cos(q),y+.136*r,z+d*.636*sin(q),.188*r,r*(.232+.314*j/7),r*.188,
    light(0xab535c,j%2?0xffccbd:0xfff7de,0xfffaec),8,5);
 }
 b.ball(x,y+.459*r,z,r*.148,r*.12,r*.151,0xffb541,10,6)
}
function pool(o){
 const {part,layer,ao,block:g}=o;
 // A small oval collection basin is set into the flagstones.
 const h=layer('檐下 · 旧石水缸','patina'),water=layer('水缸 · 檐雨','lake');
 const b=part('小睡莲'),X=.011,Z=-10.739,Y=-.55;
 h.turned(X,-1.044,Z,[[2.862,0,0x55584a,3.2],[2.936,.403,0x8f775a,3.251],[3.041,.44,0x926b50,3.336],
  [3.098,.578,0xb19872,3.39],[3.023,.627,0xe1c998,3.341],[2.778,.615,0xcdbc92,3.043],
  [2.72,.541,0x635d4b,2.988],[2.641,.183,0x385955,2.921]],64);
 drop(ao,X,-.991,Z,4.223,4.405,0x492c28,.598,48);
 water.patch(51,12,(u,v)=>[X+v*2.783*sin(T*u),Y,Z+v*3.074*cos(T*u),0x2b8479]);
 const r=random(908);
 for(let i=0;i<21;i++){
  const a=.64+i*2.399,bend=(.427+.473*r());
  const x=X+2.453*sin(a)*bend,z=Z+2.757*cos(a)*bend;
  pad(h,b,x,Y+.062+.011*(i%3),z,.247+.258*r(),a,i===2||i===12||i===16);
  drop(ao,x+.115,Y+.04,z+.119,.628,.612,0x113f48,.49,16)
 }
}

// Weather, plants and sails follow solved work. Reading current goals
// avoids replaying every earlier droplet when loading an unfinished game.
function progress(v){
 const targets=v.initialGoals||{};
 let sum=0,n=0;
 for(const key in targets)if(targets[key]>0){
   sum+=1-clip((v.goals?.[key]??targets[key])/targets[key]);n++
 }
 return n?sum/n:0
}
function pick(ray,x,y,z,r){
 const d=ray.d,q=ray.o,a=x-q.x,b=y-q.y,c=z-q.z;
 const t=(a*d.x+b*d.y+c*d.z)/max(.000001,d.x*d.x+d.y*d.y+d.z*d.z);
 return t>0&&hypot(a-t*d.x,b-t*d.y,c-t*d.z)<r
}
function glassgarden(o){
 const {s,k,block:g,part,layer,ao,leaves}=o,initial=s.sun,wet=s.wet;
 const marks=[],cups=[],jerk=[-21,-21],bud=[0,0],hit=[-1,-1],stored=[false,false];
 let final=-40;
 s.touch=(ray,t,apply)=>{
   const at=marks.findIndex((m,i)=>pick(ray,...m,.746)||pick(ray,...cups[i],.443));
   if(at<0)return false;
   if(apply){s.touches++;jerk[at]=t}
   return true
 };
 s.begin=t=>{final=t;return s.reduced?0:k===4?3660:k===3?2890:1550};
 s.reset=v=>{
   final=-40;
   for(let j=0;j<2;j++){
     jerk[j]=-21;hit[j]=-1;
     const lane=v.postRoutes?.[j]??(!j&&v.postRoute);
     stored[j]=!!lane&&!lane.some(i=>v.board?.[i]?.post==='cart')
   }
 };
 s.blossoms=bud;
 // The two cups fasten to the raised bed. A small downpipe draws the
 // runoff along its lip. The last, falling segment accelerates freely.
 const lead=layer('檐下 · 两只集水盏','patina',false,(node,t,v)=>{
   const work=s.progress=progress(v),dt=t-final;
   const finale=final<0?0:v.reduced?1:ease(.382,k===4?2.54:1.27,dt);
   const light=clip(.461*work+.539*finale);
   s.sun=initial+(.997-initial)*light;
   s.wet=wet*(1-(.411+.107*k)*light);
   for(let j=0;j<2;j++){
    const start=j?.426:0;
    // Delivery, player tap and the last drip all share the cup.
    // Restoring a previously delivered lane must not replay the impact.
    if(v.docked?.[j]&&!stored[j])jerk[j]=t;
    if(v.docked)stored[j]=!!v.docked[j];
    const pace=k>=3?1:.522;
    const a=final<0?0:v.reduced?1:ease((1.116+start)*pace,(2.258+start)*pace,dt);
    const base=(.201+.012*k)+(.156+.014*k)*ease(0,1,work);
    const f=t-jerk[j];
    const pulse=v.reduced?0:.48*ease(.03,.63,f)*(1-ease(.67,2.645,f));
    bud[j]=clip(base+(1-base)*a+pulse*(1-a))
   }
 });
 for(const j of [0,1]){
   const dir=2*j-1,x=1.692*dir,z=-5.854,y=j?1.789:1.431;
   // A real plank spans each pair of frame legs. Pots sit on the upper
   // board. The rain cup goes through the shelf into a fixed socket.
   const rack=dir*1.428;
   g.box(rack,-.337,z,1.654,.142,1.436,0xb67645);
   g.box(rack,-.484,z+.577,1.619,.161,.114,0x865332);
   g.box(rack,-.302,z+.714,1.653,.047,.034,0xd4985e);
   for(const h of [-1,1])for(const r of [-1,1]){
     const X=rack+h*.709;
     g.box(X,-.712,z+.559*r,.141,.686,.158,0x815036);
     if(r>0)g.ball(X,-.475,z+.647,.039,.039,.021,brass,8,4)
   }
   drop(ao,x,-.262,z,.716,.649,0x321b10,.668);
   const base=[x,-.267,z],tip=[x+.127*dir,y,z+.187];
   marks.push(tip);
   pot(g,...base,.626,.56,j?0x4d877c:0xa25331);
   drop(ao,x,-.997,z,.96,.63,0x33232b,.42);
   herb(leaves,x,.213,z,1.047,j*.51,0x438452,11);
   arc(lead,u=>[x+.127*dir*u-.103*sin(PI*u),.204+u*(y-.204),z+.187*u],13,.031,0x49813a,7);
   blade(leaves,x,.734,z+.078,2.62,.568,.624,.187,0x39804a);
   blade(leaves,x,.88,z+.078,.48,.614,.473,.172,0x52a257);
   const heart=part('金色花蕊 '+j,false,(n,t,v)=>{
     const size=.38+.62*bud[j];n.setPosition(...tip);n.setScale(size,size,size)
   });
   heart.ball(0,.061,0,.154,.162,.153,light(0xb24719,0xffb32e,0xffed8a),16,9);
   for(let p=0;p<7;p++){
     const a=T*p/7;
     heart.ball(.129*cos(a),.126,.129*sin(a),.044,.046,.044,0xffde5b,7,5)
   }
   // Outer petals first. Rigid pivots at the calyx keep the seven
   // curved petals touching as they unfold, without scaling a sprite.
   for(let q=0;q<7;q++){
    const a=q*T/7+j*.15;
    const p=part((j?'珊瑚花':'白山茶')+' · '+q,false,(n,t,v)=>{
      const turn=ease(.07*(q%3),1,bud[j]),drift=v.reduced?0:2.36*sin(t*1.482+a);
      n.setPosition(...tip);
      n.setRotationFromEuler(6.38+turn*(66.9+3.47*cos(a)+drift),a*D,0)
    });
    p.patch(9,11,(u,v)=>{
     const d=u*2-1,f=sin(PI*pow(v,1.36))**.582;
     const r=f*(1+.092*sin(11*v+q));
     const col=mix(j?0xc22623:0xe8985a,j?0xff7f52:0xfff6db,ease(.016,.81,v));
     return [d*.211*r,v*(.496+.03*sin(q*4.87)),.175*f+.07*v+.12-.104*d*d*f-.035*v**6,
       tint(mix(col,0xffefd0,.197*v*v),.84+.212*v+.056*cos(u*PI)-.04*cos(7*d))]
    })
   }
   const X=.819*dir,Y=1.629,Z=z+.389;
   cups.push([X,.589,Z]);
   lead.turned(X,-.963,Z,[[.24,0,dark],[.114,.08,copper],[.069,1.259,teal],[.157,1.29,brass],
     [.345,1.583,teal],[.36,1.611,copper],[.333,1.638,brass],[.301,1.614,teal],[.217,1.461,dark],[0,1.423,azure]],21);
   lead.ball(X,.59,Z,.296,.033,.296,light(0x246c81,0x64c1c7,white),23,8);
   // Run behind the leaves, turning out just before the lip.
   const Q=u=>[X+dir*((1-u)*3.097+.091),Y+.351*(1-u)+.971*ease(1,.664,u),Z-1.378*ease(1,.54,u)];
   for(const b of [-1,1])arc(lead,u=>{const a=Q(u);a[2]+=b*.062;return a},13,.064,copper,7);
   const fix=Q(0);
   line(lead,[fix[0],3.18,fix[2]],fix,.122,teal,8);
   line(lead,[fix[0],3.18,fix[2]],[dir*5.983,3.073,-5.91],.112,teal,8);
   arc(lead,u=>[X+(.295+.331*u)*dir,.639-.293*u+.054*sin(PI*u),Z+(z-Z)*u],7,.052,copper,8);
   // The small expanding ring stays on the liquid, inside the rim.
   const ring=part('集水盏 · 水环 '+j,false,(n,t,v)=>{
     const tempo=k>=3?1:.522;
     const m=final>=0?(t-final)/tempo-.426*j-1.141:t-jerk[j]-1.257;
     const q=clip(m/.327);
     n.active=!v.reduced&&q>0&&q<1;n.setPosition(X,.624-.012*q,Z);
     const r=.037+.221*(1-(1-q)**2);n.setScale(r,.73*(1-q**3)+.01,r)
   });
   arc(ring,u=>[cos(T*u),0,sin(T*u)],24,.036,0xf6ffef,5);
   const bead=part('檐下 · 雨珠 '+j,false,(n,t,v)=>{
    let h=(t*.307+.116+j*.397)%1;
    const tap=t-jerk[j];
    if(tap<1.41)h=tap/1.41;
    if(final>=0){
     const elapsed=(t-final)/(k>=3?1:.522)-.426*j;
     h=elapsed<0||elapsed>1.28?0:elapsed/1.28
    }
    if(v.reduced)h=.258;
    const fired=final>=0?final+.426*j:jerk[j];
    const u=min(1,h/.535),a=Q(u);
    if(h>.535){const v=(h-.535)/.376;a[1]-=1.104*v*v;a[0]-=.094*dir*v}
    const size=.121*ease(0,.108,h)*(1-ease(.861,.918,h));
    n.setPosition(a[0],max(.599,a[1]+.098),a[2]);
    n.setScale(max(.001,size),max(.001,size*(1+ease(.521,.91,h)*.421)),max(.001,size));
    if(fired>=0&&(final>=0||tap<1.41)&&!v.reduced&&hit[j]!==fired&&h>=.891){
      hit[j]=fired;s.cups?.play()
    }
   });
   bead.ball(0,0,0,1,1,1,light(0x1e82a4,0x65dfe1,white),16,9);
   bead.ball(-.18,.317,.81,.249,.257,.218,()=>white,8,5)
 }
}

// A shallow sailing cutter, seen over the transom. Each plank ends
// on the sheer line of the hull, even below the spread of spare canvas.
const bow=-10.712,stern=7.432,transom=8.626;
const taper=3.916;
const span=z=>4.813*sqrt(max(0,1-(z<0?(-z/-bow)**2.67:(z/transom)**taper)));
const rake=z=>.314*ease(.312,1,abs(z)/(z<0?-bow:stern))+.181*ease(.781,1,z/bow);
const navy=0x163e55,seafoam=0x417973,sunwood=0xca864f,salt=0xffefd3;
function cutter(o){
 const {part,block:g,layer,ao,soil,shine,s}=o;
 const hull=layer('白帆 · 船壳','patina',true),deck=layer('白帆 · 柚木铺板','patina');
 const rng=random(613);
 const profile=[
  [.32,-2.011,0x143741],[.68,-1.716,0x145360],[.812,-1.397,0x285967],
  [.914,-1.135,0x984731],[.923,-1.101,0xbf532a],[.94,-1.033,navy],
  [.953,-.923,0x165668],[.965,-.854,0x277384],[.966,-.842,0xdda558],
  [.971,-.807,0xe2ae58],[.972,-.803,0xf1dac0],[.986,-.512,0xffecd4],
  [.989,-.501,0xe3ccb6],[.994,-.489,0xffe9cb],[1,-.163,0xffefdc],
  [1,-.145,0xae5031],[1,-.061,sunwood],[.997,-.042,navy],
  [.993,.158,0x255968],[1,.196,0x173d4a],[1.021,.206,cedar],
  [1.02,.296,0xc0793f],[1,.327,0xf9bb6c],[.956,.327,0xd58843],[.937,.299,0x683823],
  [.937,.246,0x9e5931],[.942,.182,0xdda76e],[.933,-.125,0x754734]
 ];
 const lip=(i,z,t,side)=>{
  const [r,y,c]=profile[i],a=t*r*span(z),b=rake(z)*ease(-1.148,.196,y);
  const sideLight=side*t*ease(bow,bow+1.71,z);
  return [side*a,y+b,z,tint(c,.782+.16*cos(z*.17+sideLight*.43)+.05*sin(i*3.257)+.096*sideLight)]
 };
 for(const side of [-1,1]){
   hull.patch(96,profile.length-1,(u,v,i,j)=>lip(j,bow+u*(stern-bow),1,side));
   const point=(u,d,h)=>{const z=bow+(stern-bow)*u;return [side*(.98*span(z)+d),rake(z)+h,z]};
   arc(hull,u=>point(u,0,.271),91,.042,0xfbbd65,7);
   for(let j=0;j<4;j++){
    const z=-7.638+j*1.213,x=side*span(z);
    // Three rings, slightly inset so the fittings follow the taper.
    const p=(a,r,t)=>{const Z=z+r*sin(a);return [side*(span(Z)*.979+t),-.504+r*cos(a)+rake(Z)*.65,Z]};
    hull.patch(18,5,(u,v,i,l)=>{
     const [r,t,c]=[[.195,-.046,navy],[.189,.061,cedar],[.159,.081,0xf4b863],[.129,.061,copper],[.126,.028,0x17343b],[0,.029,0x1c4451]][l];
     return [...p(u*T,r,t),tint(c,.866+.189*cos(u*T))]
    })
   }
   for(let j=0;j<=12;j++){
    const u=.045+j*.078;
    const lift=.237+.671*ease(.322,.109,u);
    const st=point(u,0,.311);
    hull.tube(st,point(u,0,lift+.327),.047,.044,cedar,8);
    hull.tube(st,point(u,0,.413),.078,.076,copper,8);
    hull.ball(...point(u,0,lift+.319),.068,.062,.068,brass,9,5);
    if(j===12)continue;
    arc(hull,t=>{
      const q=u+t*.078;
      return point(q,0,.538+.671*ease(.322,.109,q)-.111*sin(t*PI))
    },9,.019,0xb98c5a,6)
   }
 }
 // Sweep the same section around the stern. A flat end cap made the
 // inboard planks fight the painted planks at the very same depth.
 hull.patch(38,profile.length-1,(u,v,i,j)=>{
   // Invert the same power curve as the side planks. Each profile has
   // the same tangent on either side of the join, including the trim.
   const a=cos(PI*u),[x,y,z,c]=lip(j,stern,a,1);
   const aft=transom*(1-(a*span(stern)/4.813)**2)**(1/taper);
   return [x,y,aft+(profile[j][0]-1)*.858*(1-a*a),tint(c,1-.176*(1-a*a))]
 });
 // A darker underboard fills the small gaps between the planks.
 deck.patch(38,4,(u,v)=>{
   const a=cos(PI*u),end=transom*(1-(a*span(stern)/4.813)**2)**(1/taper);
   return [.956*span(stern)*a,-.094,stern+(end-stern)*v,0x5d3e2b]
 });
 // A continuous cap rail follows the real moulding at the stern.
 for(const thick of [false,true]){
   const h=thick?.329:.244;
   arc(hull,u=>{
     const v=cos(PI*u),end=transom*(1-(v*span(stern)/4.813)**2)**(1/taper);
     return [v*span(stern)*.98,rake(stern)+h,end-.017*(1-v*v)]
   },39,thick?.04:.019,thick?0xfbbd65:0x9a5229,7)
 }
 // Narrow plank seams converge towards the bow. Keep them clear of
 // the independently stitched panel and let them continue below it.
 const planks=19;
 for(let p=0;p<planks;p++){
  const base=mix(0xb3714e,0xe49e60,.28+.53*rng());
  deck.patch(66,5,(u,v,i,j)=>{
   // The last nine rows continue the grain and grooves around the
   // stern with the same width and light at their common seam.
   const k=[0,.021,.086,.914,.979,1][j],side=(2*(p+k)/planks-1);
   const end=transom*(1-(side*span(stern)/4.813)**2)**(1/taper);
   const z=i<=57?bow+(stern-bow)*i/57:stern+(end-stern-.025)*(i-57)/9;
   const x=span(min(z,stern))*.948*side,shade=1-.26*abs(side)**6-.22*abs(z/(z<0?-bow:stern))**4;
   const light=.078*cos(z*.936+.065*p)+.028*sin(i*.638-.35*j+p*.397);
   return [x,-.057+.108*rake(z)*side*side- .009*(j===0||j===5),z,
    tint(base,[.74,.812,1,1,1.035,.74][j]*(shade+light))]
  });
 }
 deck.patch(46,1,(u,v)=>{
   const z=bow+u*(stern-bow);
   return [span(z)*.964*(2*v-1),-.096,z,0x5d3e2b]
 });
 const patch=(u,v)=>{
   const x=2*u-1,z=2*v-1;
   const L=ease(.869,.995,abs(x)),H=ease(.854,.994,abs(z));
   const ripple=.018*sin(23*x-7*z)+.011*sin(54*z+4*x);
   const h=(.5*L+.468*H)*ripple;
   const warp=-.031*x*z+.022*cos(9.76*z)+.017*sin(7*x+z);
   return [3.811*x+L*warp,h,4.084*z+H*(.035*cos(9.71*x)-.028*x+.044*z)]
 };
 soil.patch(72,80,(u,v)=>{
   const [x,y,z]=patch(u,v);
   const cloth=.029*sin(x*.45+z*.65)+.015*cos(z*7.21)+.017*sin(x*12.83+sin(z*.93));
   return [x,y,z,tint(0xf3e3bd,.971+y*3+cloth-.147*ease(3.129,4.217,abs(z)))]
 });
 for(let j=0;j<4;j++){
   const edge=(t,d=0)=>{
    const h=j%2?1-d:d,[x,y,z]=j<2?patch(h,t):patch(t,h);
    return [x,y,z]
   };
   const seam=.013;
   arc(g,t=>edge(t),64,.044,0xca9958,7);
   arc(g,t=>edge(t,.003),64,.028,0xffefce,6);
   arc(g,t=>edge(t,seam),61,.015,0x957747,6);
   for(let i=0;i<22;i++)line(g,edge(.012+i/22,.017),edge(.029+i/22,.017),.012,chalk,5);
   for(let i=0;i<5;i++){
    const [x,y,z]=edge(.036+i*.232,.017);
    const X=j<2?Math.sign(x)*(span(z)-.215):x;
    const Z=j<2?z:z+.446*Math.sign(z);
    g.turned(x,y,z,[[.085,0,cedar],[.09,.019,brass],[.062,.039,sunwood],[.045,.036,0x47311d],[0,.036,0x59351b]],9);
    line(g,[x,y+.052,z],[X,.04,Z],.028,0xe3c288,6);
    g.turned(X,-.067,Z,[[.114,0,cedar],[.067,.143,copper],[.086,.161,brass],[.081,.181,copper],[0,.188,brass]],10)
   }
 }
 // Four small coiled lines on the actual deck. They terminate at the
 // bow moorings and the stern rail, rather than the fabric.
 for(const e of [-1,1])for(const d of [-1,1]){
   const z=d>0?4.943:-5.47,X=e*(span(z)*.764);
   drop(ao,X,-.033,z,.719,.581,0x451d16,.61);
   arc(g,u=>{
      const a=T*u*4.73,r=.145+.371*u;
      return [X+cos(a)*r,-.011+.049*u,z+sin(a)*r*.844]
   },103,.044,0xf0c581,6)
 }
}

// Two luffs ride on different stays. The foot is tied to a fixed boom,
// the halyard lifts the head and the shader moves only the cloth belly.
const MX=-.617,MZ=-5.532,tipY=8.134;
function sailplan(o){
 const {s,k,layer,part,ao,shine}=o;
 const m=layer('白帆 · 桅杆与滑轮','patina',true);
 const linework=layer('白帆 · 前支索','patina',true);
 const bolt=0x503d2c,wood=0xb16f42,rope=0xae854e;
 const mp=[MX,tipY,MZ];
 // Socket, grab rail and two bands at the mast foot.
 m.turned(MX,-.067,MZ,[[.521,.01,0x55301a],[.52,.089,copper],[.433,.11,sunwood],[.418,.209,navy],
  [.33,.249,brass],[.325,.456,seafoam],[.352,.489,copper],[.343,.532,brass],[.24,.551,teal],[.218,.789,0x904a24],
  [.189,1.12,wood],[.094,8.186,0xcd8244],[.117,8.208,brass],[0,8.214,brass]],18);
 drop(ao,MX,-.031,MZ,.875,.667,0x361d1d,.69);
 m.ball(...mp,.151,.158,.151,brass,13,8);
 for(const t of [.67,1.126,1.225,4.983,7.407,7.891]){
  const w=t<2?.224:t<6?.164:.122;
  m.turned(MX,t,MZ,[[w,0,bolt],[w+.023,.019,copper],[w+.025,.096,brass],[w,.102,bolt]],12)
 }
 const clew=[3.682,.763,-6.943],tack=[MX+.195,1.129,MZ];
 m.tube(tack,clew,.09,.071,wood,9);
 m.ball(...clew,.093,.107,.096,brass,10,6);
 const forward=[0,.544,-10.69];
 line(m,[0,.247,-8.17],[0,.751,-11.666],.119,wood,10);
 for(const e of [-1,1]){
   const p=[e*3.793,.441,-6.186];
   const a=[MX+.151*e,7.546,MZ],b=[e*1.13,.25,-9.87];
   line(linework,a,p,.022,rope,6);
   line(linework,[MX+e*.106,4.988,MZ],[e*4.019,.445,-5.082],.019,rope,5);
   line(linework,p,[p[0],-.027,p[2]],.087,bolt,7);
   m.ball(...p,.118,.134,.139,wood,9,6);
   if(e===1)line(linework,mp,forward,.019,rope,6)
 }
 const smallTack=[MX-.167,1.452,MZ-.065],left=[-3.574,1.069,-6.874];
 line(linework,[MX-.103,6.512,MZ],left,.026,rope,6);
 line(linework,left,smallTack,.047,wood,6);
 line(linework,left,[-3.248,.197,-7.669],.029,rope,6);
 let final=-50,hand=-20,twirl=-10;
 s.reset=()=>{final=-50;hand=-20;twirl=-10;s.way=0};
 s.begin=t=>{final=t;return s.reduced?0:k===4?4220:1880};
 s.touch=(ray,t,apply)=>{
   const hit=pick(ray,MX,1.521,MZ,.627)||pick(ray,MX,3.914,MZ,.891)||
     pick(ray,1.168,2.465,MZ-.54,1.563)||pick(ray,-1.806,2.524,MZ-.66,1.23);
   if(hit&&apply){hand=t;s.touches++}
   if(hit)return true;
   if(!pick(ray,.964,.491,4.923,.731))return false;
   if(apply){twirl=t;s.touches++}return true
 };
 const high=[.857,.751,.807,.77,.593][k];
 const halyard=layer('白帆 · 升帆索','patina',true,(n,t,v)=>{
   const work=s.progress=progress(v),dt=t-final;
   const leave=final<0?0:v.reduced?1:ease(.08,k===4?2.12:1.34,dt);
   const puff=v.reduced?0:ease(0,.367,t-hand)*(1-ease(.398,2.21,t-hand));
   s.fill=clip(.36+.327*work+.371*leave+.436*puff);
   const mid=k===4?.385:.716;
   s.rise=high+(1-high)*(mid*work+(1-mid)*leave);
   // The immersed hull gathers way under the filling sails. No movement
   // until the board clears, no displacement at all with reduced motion.
   const reach=clip((dt-.31)/3.91);
   s.way=k===4&&final>=0&&!v.reduced?8.27*reach*reach*(1.482-.482*reach):0;
   s.sun=.658+.342*min(1,.61*work+.39*leave);
   n.setPosition(MX,1.128+6.461*s.rise,MZ)
 });
 halyard.ball(0,0,0,.176,.111,.167,light(bolt,copper,brass),12,8);
 halyard.box(.122,0,.011,.168,.124,.161,wood);
 for(const side of [-1,1]){
   const base=side===1?tack:smallTack,other=side===1?clew:left;
   const dx=other[0]-base[0],dy=other[1]-base[1],dz=other[2]-base[2];
   const large=side===1;
   const h=large?6.46:4.992;
   const sail=layer(large?'三角主帆':'三角前帆',large?'main':'jib',true,(n,t,v)=>{
     // Keep the two tied corners fixed while shortening the luff.
     const rise=large?s.rise:.7+.3*s.rise;
     n.setPosition(...base);
     n.setScale(1,rise,1)
   });
   function cloth(u,v){
    const q=u*(1-v),w=sin(PI*u)*sin(PI*v**.699);
    const fold=(.096*sin(23.1*u+2.147*v)+.059*cos(13.971*u-2.33*v))*w;
    const x=dx*q+side*.0176*v,y=dy*q+h*v;
    const z=dz*q-w*(large?.349:.24)+fold;
    return [x,y,z,w,fold]
   }
   // Small-boat cotton, bone-coloured cloths, a double-turned seam and
   // one unfussy stitched stripe. No lettering on either sail.
   sail.patch(42,56,(u,v,i,j)=>{
     const [x,y,z,w,f]=cloth(u,v),light=.879+.123*cos(PI*(u-.3))+.066*v+f*.416;
     const isHem=i===0||i===42||j===0;
     const stripe=j===5||j===6;
     let c=isHem?0xe2c48e:stripe?(large?0x388684:0xd98846):j%13===0?0xf4e1ba:large?0xfff7df:0xffdf9e;
     return [x,y,z,tint(c,light,.938*w)]
   });
   for(let i=1;i<=9;i++){
     const q=i/9;
     line(sail,[side*.019,h*q,0],[-side*(.18-.056*q),h*q,.018],.017,tint(copper,1,0),5)
   }
 }
 const pennant=layer('白帆 · 一面小绿旗','sail',true,(n,t,v)=>{
    n.setPosition(MX,7.604,MZ);
    n.setRotationFromEuler(v.reduced?0:4.1*sin(t*3.2),v.reduced?0:4.25*sin(t*2.37),0)
 });
 pennant.patch(17,7,(u,v)=>{
   const y=.361*(1-u*.793)*v+.144*u+.054*u*sin(5*u);
   return [-u*1.363,y,.104*u*sin(6.84*u),tint(k===3?0x4b9851:0xd85026,1.07+.148*sin(7*u),u*.881)]
 });
 const wheel=layer('白帆 · 橡木舵轮','patina',true,(n,t,v)=>{
   const q=t-twirl;
   const a=v.reduced?0:19.6*sin(5*q)*ease(0,.132,q)*(1-ease(.369,1.841,q))+3.81*sin(t*.756);
   n.setPosition(.964,.331,4.923);n.setRotationFromEuler(-28,0,a)
 });
 m.turned(.964,-.062,4.952,[[.283,0,cedar],[.29,.081,brass],[.184,.124,cedar],[.116,.439,wood],[.066,.496,brass]],12);
 wheel.patch(29,8,(u,v)=>{
   const a=T*u,b=T*v,w=.344+.044*cos(b);
   return [w*cos(a),w*sin(a),.042*sin(b),tint(wood,.949+.22*sin(a+b))]
 });
 for(let i=0;i<8;i++){
  const a=T*i/8,p=[.437*cos(a),.437*sin(a),0];
  line(wheel,[0,0,0],p,.034,wood,7);
  wheel.ball(...p,.062,.063,.057,brass,9,5)
 }
 wheel.ball(0,0,0,.156,.149,.125,light(cedar,brass,chalk),13,8)
}

// Look across the same inlet from on board. The sun room on the
// headland has the same section and the same opening as the one inland.
function homewater(o){
 const {k,s,part,layer,shine}=o;
 const rng=random(1280);
 const coast=layer('返望 · 岸边的花房','patina',true),firs=layer('返望 · 夹岸的松林',null,true);
 // Two overlapping capes frame an open passage through the middle.
 for(const side of [-1,1]){
  const b=side<0?13.23:18.1,Z=side<0?-20.4:-24.67;
  const x=b*side;
  const bluff=(t,a)=>{
   const w=sin(a),j=cos(a);
   const v=(1-.034*cos(a*3))*t;
   return [x+side*6.631*v*w,lakeY+.972-(.888+.308*cos(a*4)+.228*sin(9*a))*v**4,Z+j*4.31*v]
  };
  coast.patch(71,18,(u,v)=>{
     const a=u*T,[X,y,z]=bluff(v,a);
     const shade=.41+.216*sin(3.67*X+.664*z)+.29*cos(z*.74);
     return [X,y-.512*ease(.768,1,v),z,mix(mix(0x497456,0xc6c752,shade),0x2c6560,ease(.817,.997,v))]
  });
  for(let j=0;j<63;j++){
    const a=(j+.227)*T/63,[X,Y,z]=bluff(.91,a),r=.29+.524*rng();
    const v=rng();
    coast.ball(X,lakeY-.142,z,r*1.43,r*.873,r,light(0x2a4141,0x7d8663,0xbec873),8,5);
    if(v<.464)continue;
    firs.ball(X,Y+.142,z,r*.927,r*.774,r*.918,light(0x275854,0x568652,0x94bc58),9,6)
  }
  for(let j=0;j<23;j++){
    const X=x+(rng()-.5)*10.36,t=.27+.519*rng(),y=lakeY+.463,z=Z-2.31+.659*rng();
    const h=(j%3===1?2.06:1)*t*1.72;
    firs.ball(X,y+h*.84,z,t,h,t*.766,light(0x22484b,0x396e5a,j%4?0x8dba60:0x608747),9,8);
    for(let p=1;p<4;p++){
      firs.ball(X+t*cos(j+2.39*p)*.75,y+.32*h+.14*p,z+t*sin(p*1.933),.657*t,h*.498,.639*t,
        light(0x265048,0x527655,0xa2bf56),8,5)
    }
  }
  if(side<0){
    const A=x+1.439,Y=lakeY+.817;
    coast.box(A,Y,Z,4.872,.317,2.926,0x916036);
    coast.box(A,Y+.682,Z,4.096,1.23,2.393,0x559693);
    coast.patch(26,6,(u,v)=>{
      const a=u*PI;
      return [A+2.046*cos(a),Y+1.292+sin(a)*1.62,Z+(v-.5)*2.39,mix(0x558e95,0xc7efeb,.346+.479*sin(a*1.81))]
    });
    for(let j=0;j<=4;j++){
     const z=Z+(j-2)*.611;
     arc(coast,u=>[A+2.043*cos(PI*u),Y+1.29+1.639*sin(PI*u),z],21,.042,teal,6)
    }
    coast.patch(32,2,(u,v)=>{
      return [A+2.012*cos(PI*u),Y+1.27+v*1.612*sin(PI*u),Z+1.188,tint(0xb0dbcd,.74+.227*v)]
    });
    for(let j=-2;j<=2;j++){
     const U=A+j*.961,y=Y+1.274,z=Z+1.205;
     line(coast,[U,Y,z],[U,y+1.597*sqrt(1-.23*j*j),z],.039,teal,6);
     if(j%2)coast.box(U,Y+.355,z,.693,.657,.104,0xffd087);
    }
    line(coast,[A-2.02,Y+1.28,Z+1.207],[A+2.02,Y+1.28,Z+1.207],.043,teal,7);
    for(let j=0;j<13;j++)coast.box(A-.824,Y+.096-.033*j,Z+1.486+.278*j,1.312,.099,.259,sunwood);
  }else{
    for(let j=0;j<4;j++){
      const R=.682+rng()*.326,X=x-2.172+j*1.726,Z0=Z+.847*sin(3.751*j),Y=lakeY+.799;
      coast.box(X,Y+.46*R,Z0,1.764*R,1.101*R,1.338*R,salt);
      coast.turned(X,Y+R,Z0,[[1.564*R,0,0x92452a],[.141,.793*R,0xce8255],[0,.806*R,0xd4914f]],4,.785);
      coast.box(X,Y+.342*R,Z0+.674*R,.385*R,.727*R,.041,teal);
      for(const e of [-1,1])coast.box(X+.529*R*e,Y+.52*R,Z0+.674*R,.247*R,.374*R,.048,0x608c92)
    }
  }
 }
 // Buoys are anchored in the cove, separated from the area used by
 // the puzzle. Every lit wick maps to an actual completed light.
 const count=k===2?3:k===4?4:0;
 s.lamps=Array(count).fill(false);
 for(let i=0;i<count;i++){
  const X=(k===4?[-6.09,6.09,-6.479,6.479]:[-4.69,5.172,-5.593])[i],z=[-10.62,-11.498,-15.212,-15.596][i];
  const at=(n,t,v)=>{
    const a=v.reduced?0:t;
    n.setPosition(X,lakeY+.081+.09*sin(a*1.615+i),z);
    n.setRotationFromEuler(0,0,v.reduced?0:4.281*cos(a*1.666+i))
  };
  const stand=layer('湖灯 · 浮标 '+i,'patina',true,at);
  stand.turned(0,0,0,[[.28,-.214,navy],[.571,-.094,rust],[.591,.12,0xd95a2b],[.551,.227,chalk],
    [.427,.258,0xc96a37],[.268,.412,0x954326],[.176,.461,copper],[.1,.755,navy],[.304,.791,teal],
    [.302,.897,brass],[.212,.932,navy],[.212,1.323,0x99a996],[.293,1.339,teal],[.052,1.562,copper],[0,1.591,brass]],16);
  for(let j=0;j<4;j++){
    const x=.201*cos(j*T*.25),z=.201*sin(j*T*.25);
    line(stand,[x,.923,z],[x,1.344,z],.028,brass,6)
  }
  const flame=layer('湖灯 · 灯芯 '+i,null,true,(n,t,v)=>{
   at(n,t,v);
   n.active=s.lamps[i]=count-(v.goals?.beacons??count)>i
  });
  flame.ball(0,1.124,0,.23,.287,.229,()=>0xffeb83,13,8);
  const lit=part('湖灯 · 流光 '+i,true,(n,t,v)=>{at(n,t,v);n.active=s.lamps[i]});lit.outside=true;
  halo(lit,0,1.121,.233,.971,.961,0xffbd38,.613);
  for(let j=0;j<14;j++)drop(lit,sin(1.45*j)*.151,.039,.78+.289*j,.351+.203*cos(j*4.26),.106,0xffb84f,.37-.023*j,9)
 }
}

// An unbroken dolly leads into the payoff. During departure only the
// vessel travels past the four anchored buoys. Restore the lens itself
// before the travel book opens. Replaying resets the vessel in port.
function celebrate(o){
 const {s,k}=o;
 if(k<3)return;
 s.follow=view=>{
   const a=view.yaw,b=view.pitch,c=view.distance,D=view.aim;
   return u=>{
     const sail=s.sail,bay=sail&&k===4;
     const wind=sail?ease(.024,.611,u)*(1-ease(.652,1,u)):
        ease(0,.362,u)*(1-ease(.758,1,u));
     const angle=sin(PI*u)**2;
     s.liftLens=(sail?(bay?.878:.534):.766)*wind;
     view.yaw=a+(sail?(bay?17.892:10.717):6.356)*angle;
     view.pitch=b+(sail?(bay?18.264:9.722):9.618)*wind;
     view.aim=D+(sail?(bay?-1.711:-.71):-1.284)*wind;
     view.distance=c+(sail?(bay?6.326:3.197):-6.173)*wind;
     view.setLens(0)
   }
 }
}

// Counters are small fired-clay garden labels or dyed cleats with a
// wooden core. The light edge comes from the rounded surface itself.
W.rainTray=sail=>{
 const g=new Shape(),c=sail?0x275678:0x276058;
 const rings=[[-.021,.96,.274,.46],[.021,1.014,.341,.64],[.096,1.038,.389,.83],[.139,1.021,.378,1.04],
  [.157,.978,.344,1.091],[.156,0,0,.93]];
 g.patch(44,rings.length-1,(u,v,i,j)=>{
  const [y,w,d,b]=rings[j],x=cos(T*u),z=sin(T*u);
  return [w*Math.sign(x)*abs(x)**.449,y,d*Math.sign(z)*abs(z)**.558,tint(c,b*(1-.072*x-.111*z))]
 });
 for(let e of [-1,1]){
  g.ball(e*.934,.154,0,.044,.02,.041,0xeab16a,7,4);
  if(!sail)continue;
  g.box(e*.792,.093,0,.135,.135,.777,0x764929)
 }
 return g
};
// Rain left on the boards. Broad, soft pools stay readable around
// the base of a piece. On the short lesson, just the two beads remain.
W.rainPuddle=(sail,small=false)=>{
 const g=new Shape(),edge=sail?0x386b91:0x247579;
 if(!small){
  const wet=sail?0x81b9cf:0x62afb7;
  g.patch(42,7,(u,v,i,j)=>{
    const a=T*u,r=[0,.507,.773,.893,.921,.953,.974,1][j];
    const w=r*(.473+.021*sin(4*a+.2)+.034*sin(7*a+1.7));
    const c=[wet,wet,wet,wet,0xc3ecdc,0xf4ffef,edge,edge][j];
    return [w*cos(a),[.031,.032,.034,.037,.052,.052,.031,.022][j],w*sin(a),tint(c,.915+.067*cos(a)+.047*sin(a))]
  })
 }
 const bead=(x,z,w,h)=>{
   g.ball(x,h,z,w,w*.631,w*.946,light(edge,0x57c3d2,0xdfede6),15,7);
   g.ball(x-w*.293,h+w*.551,z-.266*w,.223*w,.099*w,.187*w,()=>white,9,5)
 };
 if(small){bead(-.071,.033,.263,.126);bead(.193,-.174,.116,.115)}
 else{bead(-.327,.237,.088,.067);bead(.296,-.302,.066,.072)}
 return g
};
W.raisedSail=()=>{
 const g=new Shape();
 g.tube([-.17,.081,.368],[-.17,.14,-.367],.042,.033,0x663524,8);
 g.patch(18,12,(u,v)=>{
   const x=-.157+.513*(1-v)*u,y=.105+.178*sin(PI*u)*sin(PI*(v+.07)),z=.259-.58*v;
   return [x,y,z,tint(v<.16||v>.94?0xd9612c:0x288b99,.913+.161*sin(PI*u)-.114*u)]
 });
 tri(g,[-.193,.094,.232],[-.338,.097,.221],[-.194,.166,-.116],0xffcf7a,0xffecd4,0xe49e42);
 tri(g,[-.173,.139,-.336],[.036,.146,-.275],[-.173,.161,-.209],0xe85d31);
 line(g,[-.214,.121,.249],[.349,.115,.249],.038,0xf89943,8);
 g.ball(-.173,.146,.32,.071,.068,.08,0xa16634,9,5);
 return g
};
W.cloudBead=()=>{
 const g=new Shape();
 g.patch(27,23,(u,t)=>{
   const a=T*u,z=-.371+.713*t,r=pow(sin(PI*t),.52)*(.136+.271*t);
   const h=.207+sin(a)*r*.664;
   return [r*cos(a),h,z,mix(mix(0x146381,0x29b7cf,.28+.69*t),0x97f6f3,.48*clip(.294-.676*cos(a)+.561*sin(a)))]
 });
 g.ball(-.106,.361,.003,.067,.022,.077,()=>white,11,6);
 g.ball(-.044,.397,.119,.032,.017,.033,()=>white,9,5);
 return g
};
W.rainDock=sail=>{
 const g=new Shape();
 if(sail){
   g.turned(0,.022,0,[[.179,0,cedar],[.131,.19,copper],[.204,.21,teal],[.184,.243,brass],[0,.252,0xf9e0a9]],14);
   line(g,[-.331,.223,-.009],[.331,.223,-.009],.064,brass,8)
 }else{
   pot(g,0,.038,0,.26,.194);
   herb(g,0,.239,0,.29,.949,olive,5);
   flower(g,0,.412,-.065,.162,0xe04833)
 }
 return g
};
W.bayBeacon=small=>{
 const g=new Shape();
 if(!small){
   g.turned(0,.03,0,[[.485,0,teal],[.443,.024,brass],[.432,.05,0xffdf76],[.413,.047,0xfffad4],[.38,.031,brass],[.368,0,teal]],40);
   for(let k=0;k<6;k++){
    const a=k*T/6;
    g.ball(.425*sin(a),.105,.425*cos(a),.073,.094,.073,light(0xf6861e,0xffd455,0xfff6cf),10,6)
   }
 }else{
   g.turned(0,.017,.014,[[.225,.12,teal],[.239,.164,brass],[.15,.236,rust],[.114,.324,copper],[.082,.338,0xffeb9d],[0,.34,0xfef2d4]],20);
   g.ball(0,.226,-.093,.199,.187,.223,light(0xec8129,0xffd445,0xfff7c6),14,9);
   for(const a of [-.843,.243,.924])line(g,[.255*sin(a),.206,-.249*cos(a)],[.337*sin(a),.269,-.361*cos(a)],.023,0xfff0a1,6)
 }
 return g
};
W.rainTrack=(cells,list,lane,sail)=>{
 const g=new Shape(),accent=sail?0xe77732:lane?0x246fb1:0x13887a;
 for(let j=1;j<list.length;j++){
  const [x,y,z]=cells[list[j-1]],[X,Y,Z]=cells[list[j]],dx=X-x,dz=Z-z;
  const p=(u,n,h)=>[x+dx*u+n*dz,y+h,z+dz*u-n*dx];
  if(sail){
   const twist=(u,b)=>p(u,.073*sin(7*T*u)*b,.064+.018*cos(7*T*u)*b);
   for(let b of [-1,1])arc(g,t=>twist(t,b),44,.044,b===1?accent:copper,5)
  }else{
   for(const [w,h,r,c] of [[0,.034,.105,accent],[-.123,.046,.038,cedar],[.123,.046,.038,copper]])
    line(g,p(0,w,h),p(1,w,h),r,c,9);
   g.ball(...p(1,0,.063),.153,.058,.156,accent,11,6)
  }
  for(const d of [-1,1])line(g,p(.406,d*.117,.154),p(.572,0,.154),.032,chalk,6);
  if(j!==list.length-1)continue;
  // The small marker intentionally sits off centre of the final token.
  const sign=W.rainDock(sail);
  const idx=g.positions.length/3;
  for(let i=0;i<sign.positions.length;i+=3)g.positions.push(X+.273+.59*sign.positions[i],Y+.183+.59*sign.positions[i+1],Z-.261+.59*sign.positions[i+2]);
  g.colors.push(...sign.colors);g.indices.push(...sign.indices.map(i=>i+idx))
 }
 return g
};
W.locations.glasshouse=stage=>{
 const o=grove(stage);
 peaks(o);skiff(o,1.012,-22.786,.921,-17,1);greenhouse(o);workbench(o);nurseries(o);foreshore(o);pool(o);glassgarden(o);celebrate(o);
 return o.finish({scenicFov:q=>50+.064*q,aim:-4.469,pitch:13.041,distance:18.65,yaw:-4.5})
};
W.locations.whitesail=stage=>{
 const o=grove(stage,true);
 peaks(o);skiff(o,-8.989,-24.31,1.061,22,2);skiff(o,9.745,-19.61,.978,-33,3);
 o.aboard(()=>{cutter(o);sailplan(o)});homewater(o);celebrate(o);
 return o.finish({scenicFov:q=>50.987+.084*q,aim:-3.916,pitch:12.46,distance:21.711,yaw:-16.672})
};
})(window.WindSpace);

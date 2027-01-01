import {Camera,Color,Director,Material,Mesh,MeshRenderer,Node,Vec3,director,gfx,isValid,utils} from 'cc';
import {uiNightWeight} from '../ui/NightTint';


/** In the meadow's local frame the bay is at +.44 m and its north
 * edge at -204 m. Use the same sky and water points on the approach
 * and in the board shot. The clouds, tower and hillside occlude them. */
function airMesh(){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[];
 const point=(x:number,y:number,z:number,c:number,a:number)=>{
  const i=positions.length/3;positions.push(x,y,z);
  colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255,a);return i;
 };
 const tri=(a:number,b:number,c:number)=>{indices.push(a,b,c)};
 return {positions,colors,indices,point,tri};
}
type AirMesh=ReturnType<typeof airMesh>;
const {PI,sin,cos,max,min}=Math;
function random(seed:number){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function pool(g:AirMesh,x:number,y:number,z:number,r:number,R:number,core:number,rim:number,a:number,b:number,count=12){
 const p=g.point(x,y,z,core,a);
 for(let i=0;i<=count;i++){
  const q=i*2*PI/count;
  const t=g.point(x+cos(q)*r,y+sin(q)*R,z,rim,b);
  if(i)g.tri(p,t-1,t);
 }
}
// A bowl of humid summer air between the distant waterline and the
// sky dome. It is behind the clouds, unlit by night, and turns with land.
function bayAir(){
 const g=airMesh();
 const haze=[
  [-.7,0xeaf5de,.627],[.81,0xe8f1d8,.556],[5.1,0xdaf3e3,.56],
  [13,0xccece4,.523],[29,0x78daea,.69],[49,0x49c3e6,.699],
  [68,0x36b4ea,.588],[96,0x299cdd,.048],[132,0x3d98df,0]
 ];
 const cols=62;
 for(let i=0;i<=cols;i++){
  const a=(i/cols-.5)*PI*1.37,x=203.1*sin(a),z=-203.1*cos(a);
  for(let j=0;j<haze.length;j++){
   const [y,color,alpha]=haze[j];
   const n=g.point(x,y,z,color,alpha);
   if(i*j){g.tri(n-haze.length-1,n-1,n);g.tri(n-haze.length-1,n,n-haze.length)}
  }
 }
 return g
}
function seaCloud(){
 const g=airMesh(),sat=(x:number)=>max(0,min(1,x));
 const blend=(a:number,b:number,t:number)=>{
  const ch=(k:number)=>Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t);
  return ch(16)*65536+ch(8)*256+ch(0)
 };
 function puff(x:number,y:number,z:number,w:number,h:number,seed:number,tall=false){
  const N=tall?26:22,M=tall?14:12;
  for(let j=0;j<=M;j++){
   const lat=(j/M-.5)*PI,s=sin(lat),v=cos(lat);
   for(let i=0;i<=N;i++){
    const a=i/N*2*PI,dx=cos(a)*v,dz=sin(a)*v;
    const warp=1+.047*cos(dx*4.72+seed)*sin(dz*3.9+s*2.9)+.028*cos(5.3*dx-5.74*dz);
    // Flatten only the rain base. A bank of overlapping billows has a
    // sunward edge, a receding underside and a thin downwind tail.
    const lower=tall&&s<0?s*(.77+.18*s):s;
    const lean=tall?.082*max(0,s)*h:0;
    const X=x+(tall?2.12:0)+w*dx*warp+lean;
    const Y=y-(tall?9.02:0)+h*(lower+.035*v*sin(4*a+seed))*warp;
    const Z=z+(tall?.64:.744)*w*dz*warp;
    const f=tall?.14*dx-.058*dz+.334*s+.014*sin(7*dx+seed):.283*dx-.051*dz+.414*s;
    const q=sat(.457+f+(Y-y+(tall?9.02:0))*.012+(!tall?(y-19)*.028:0));
    const lo=tall?0x98bfda:0x92b7da;
    const c=blend(lo,0xfffdf1,q*q*(3-2*q));
    const k=g.point(X,Y,Z,c,1);
    if(i*j){g.tri(k-N-2,k-1,k);g.tri(k-N-2,k,k-N-1)}
   }
  }
 }
 // Broken rolls of steam in front of the high cloud, spaced so that
 // sunlight can pick out a few of the small crests over the hill.
 puff(-26.8,16.33,-104,20.1,3.46,5);
 puff(-35,19.1,-99.52,8.68,6.27,2);
 puff(-28,22.22,-99.33,7.21,7.39,4);
 puff(-20.7,20.37,-99.42,6.7,5.676,1);
 puff(-16.4,17.6,-97.43,5.76,3.49,3);
 puff(-8.9,16.55,-103.1,5.84,2.166,6);
 puff(-39.1,15.041,-97.44,5.698,2.36,3);
 puff(-31.775,17.67,-92.81,5.182,3.626,6);
 puff(-24.441,16.421,-93,5.313,2.879,2);
 puff(-19.27,17.08,-94.63,4.37,3.36,7);
 puff(-11.418,15.545,-95,5.516,1.57,2);
 puff(-4.36,15.45,-105.78,2.43,1.21,4);
 // Keep the smaller bank clear of the sails. No single wide oval
 // between the viewer and the lobes. The lower wisps break in front.
 puff(5.83,37.107,-127.42,6.528,.74,1,true);
 puff(9.612,37.179,-125.72,4.714,.941,2,true);
 puff(8.733,38.051,-124.87,2.987,1.916,5,true);
 puff(6.582,39.256,-124.54,3.367,3.248,4,true);
 puff(3.072,38.154,-123.993,2.46,2.196,3,true);
 puff(1.135,37.455,-122.942,1.678,1.184,7,true);
 puff(-.586,37.146,-123.1,1.61,.613,3,true);
 puff(8.924,37.423,-121.867,1.973,.927,3,true);
 puff(5.286,37.492,-121.737,1.576,1.056,7,true);
 puff(3.397,36.486,-123.008,2.185,.39,2,true);
 puff(13.792,36.799,-126.32,1.632,.407,4,true);
 puff(16.654,37.456,-131.03,1.399,.318,2,true);
 return g
}

function headlands(){
 const g=airMesh();
 const ridge=(x:number,z:number,r:number,d:number,h:number,tone:number[])=>{
  const cols=69;
  for(let j=0;j<=9;j++){
   const t=j/9;
   for(let i=0;i<=cols;i++){
    const q=i/cols,s=2*q-1,f=Math.pow(max(0,1-s*s),1.147);
    const wind=1+.22*sin(14*q+z)+.132*cos(22*q+z*.2)+.106*cos(38*q+1.6*t)+.024*cos(136*q);
    const shore=1+.16*sin(7.49*q)+.061*cos(28.39*q)+.07*sin(q*17+1.9*t);
    const swell=max(0,sin(t*PI));
    const y=(h*wind*f+.397*f)*Math.pow(swell,.63)-.71+.117*sin(56*q+22.2*t);
    const edge=t===0||t===1;
    const color=edge?0xb6e3d9:tone[j-1];
    const k=g.point(x+r*s+.94*cos(q*23+z)*swell,y,z+(t-.5)*d*shore*(.473+.527*f),color,edge?.681:1);
    if(i*j){g.tri(k-cols-2,k-1,k);g.tri(k-cols-2,k,k-cols-1)}
   }
  }
 };
 const distant=[0xb2d4c7,0xb3d7d5,0xb4dbdc,0xa4d4d3,0xa1d2d2,0x99cecd,0x8fcbd0,0x8ecac8];
 const near=[0xb2d3bc,0xabcfb4,0xa1c9ae,0x92bfa3,0x8db999,0x76b09a,0x6ba69a,0x64a69c];
 ridge(-59,-171,51,25,10.6,distant);
 ridge(52,-157,51,34,16.3,distant);
 ridge(-53,-121,33,24,8.246,near);
 ridge(48,-114,27,24,10.3,near);
 ridge(-28,-108,6.54,4.621,2.996,near);
 ridge(-22.46,-107,2.15,1.78,1.668,near);
 return g
}

function moonlight(){
 const g=airMesh(),rand=random(4809);
 // Moonlight cools towards the edge. Cloud silhouettes pass in front.
 const x=-4.13,y=39.46,z=-156;
 pool(g,x,y,z,11.5,11.5,0xa1deff,0xa0deff,.174,0,32);
 pool(g,x,y,z+.014,5.39,5.39,0xc7e9ff,0xf2f4ff,.33,0,32);
 pool(g,x,y,z+.025,3.31,3.31,0xfffcec,0xe5f5ff,1,.96,40);
 for(let k=0;k<94;k++){
  const sx=-69+116*rand(),sy=21+51*rand();
  if((x-sx)**2+(y-sy)**2<121)continue;
  const r=.069+.202*rand()**2,star=rand()<.78?0xc4e2ff:0xffefb7;
  pool(g,sx,sy,z-4,r,r*(k%9===0?1.92:1),star,star,.86,.22,6);
  if(k%9===0)pool(g,sx,sy,z-4,r*3,r*3,star,star,.22,0);
 }
 return g;
}
function spark(g:AirMesh,x:number,z:number,len:number,width:number,c:number,opacity:number){
 // Water, not the camera, defines these axes. The ends taper to nothing.
 const p=g.point(x-len,.502,z+.28*width,c,0);
 g.point(x-.38*len,.502,z-.87*width,c,opacity*.77);
 g.point(x+.43*len,.502,z-width,c,opacity);
 g.point(x+len,.502,z-.28*width,c,0);
 g.point(x+.22*len,.502,z+.88*width,c,opacity*.84);
 g.point(x-.27*len,.502,z+width,c,opacity*.72);
 for(let i=1;i<=4;i++)g.tri(p,p+i,p+i+1);
}
function riffles(seed:number,lit:boolean){
 const g=airMesh(),rand=random(seed);
 for(let i=0;i<(lit?74:198);i++){
  const z=-198+112*rand(),q=(36-z)/190;
  const x=lit?14-14.7*q+(rand()+rand()-1)*10.45*q:-78+rand()*134;
  const L=(.366+2.58*rand()**2)*q;
  const width=(.575+2.50*rand())*q*q;
  spark(g,x,z,L,width,lit?0xcaf1ff:0xc5fcfd,.36+rand()*.60);
  if(i%5===0)spark(g,x+1.55*L,z+width*2.44,.51*L,.83*width,0xd7ebff,.59);
 }
 return g;
}

export function mountMeadowLight(land:Node,camera:Camera,layer:number,clock:()=>number){
 const parts:{n:Node,m:Material,mesh:Mesh,opacity:number,color:Color}[]=[];
 const eye=new Vec3();
 let dead=false;
 function release(){
  if(dead)return;dead=true;
  director.off(Director.EVENT_BEFORE_DRAW,tick);
  for(const p of parts){
   if(isValid(p.n,true)){p.n.active=false;p.n.destroy()}
   if(isValid(p.mesh,true))p.mesh.destroy();
   if(isValid(p.m,true))p.m.destroy();
  }
 }
 function fit(name:string,g:AirMesh,solid=false){
  const n=new Node(name),m=new Material();
  n.active=false;n.layer=layer;land.addChild(n);
  const mesh=utils.createMesh({positions:g.positions,colors:g.colors,indices:g.indices},undefined,{calculateBounds:true});
  const p={n,m,mesh,color:new Color(),opacity:-1};parts.push(p);
  m.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true},
    states:{rasterizerState:{cullMode:gfx.CullMode.NONE},
     depthStencilState:{depthWrite:solid,depthTest:true,depthFunc:gfx.ComparisonFunc.LESS_EQUAL}}});
  const r=n.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(m,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
 }
 function fade(i:number,t:number,dusk=0){
  const p=parts[i],a=Math.round(255*min(1,max(0,t)));
  const level=Math.round(dusk*255),stamp=a+level*256;
  if(p.opacity===stamp)return;
  p.opacity=stamp;
  if(p.n.active!==(a>0))p.n.active=a>0;
  if(a){p.color.set(255-Math.round((i===6 ? .778 : .813)*level),255-Math.round((i===6 ? .739 : .655)*level),255-Math.round((i===6 ? .608 : .492)*level),a);p.m.setProperty('mainColor',p.color)}
 }
 function tick(){
  if(dead)return;
  if(!isValid(land,true)||!isValid(camera,true)||!isValid(camera.node,true)){release();return}
  if(!land.activeInHierarchy||!camera.enabled||!camera.node.activeInHierarchy)return;
  // The meadow also rides with the distant shore during the voyage.
  // Reveal the estuary only after the sailing camera is above the ridge.
  land.inverseTransformPoint(eye,camera.node.worldPosition);
  const f=min(1,max(0,(eye.y-9.2)/3.4))*min(1,max(0,(52-eye.z)/7));
  // The summer bay is a partial arc seen from the shore. At lift-off
  // its cut ends would sweep over the full flight sky. Hand the bay
  // over before the basket clears the windmill, preserving the fallback.
  const g=globalThis as any,cover=g.__QF_BALLOON_LENS&&g.__QF_BALLOON_LIGHT;
  const s=cover?.coversBay ? min(1,max(0,(cover.t-.612)/1.732)) : 0;
  const u=f*f*(3-2*f)*(1-s*s*(3-2*s));
  if(!u){for(let i=0;i<parts.length;i++)fade(i,0);return}
  const t=clock()*2*PI/120,dusk=uiNightWeight(),shine=u*(.302-.129*dusk);
  fade(0,u*dusk);
  fade(4,u*(1-dusk));fade(5,u,dusk);fade(6,u,dusk);
  parts[6].n.setPosition(.752*sin(t*.925),0,.269*cos(t*1.34));
  fade(1,shine*(.54+.37*sin(t*26)));
  fade(2,shine*(.48+.39*cos(t*31)));
  fade(3,u*dusk*(.41+.09*cos(t*26)));
  parts[1].n.setPosition(.26*sin(t*9),0,.32*cos(t*13));
  parts[2].n.setPosition(.38*cos(t*12),0,.45*sin(t*11));
  if(parts[3].n.active)parts[3].n.setPosition(.23*cos(t*11),0,.64*sin(t*16));
 }
 try{
  fit('星与月',moonlight());
  fit('海风白浪',riffles(3438,false));fit('海风碎光',riffles(83451,false));
  fit('水面月色',riffles(43592,true));
  fit('晴空水汽',bayAir());fit('海平线的岬角',headlands(),true);fit('海风推来的云',seaCloud(),true);
  director.on(Director.EVENT_BEFORE_DRAW,tick);
  return release;
 }catch(e){release();throw e}
}

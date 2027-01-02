'use strict';
// Cloud-only isolated math checks. Execute the client's scene, camera, input,
// token, obstacle and motion code with a pinhole camera and in-memory nodes.
// No Cocos runtime, browser, image comparison or player saves are involved.
const assert=require('node:assert/strict');
const {abs,min,max,hypot,tan,PI,ceil,floor}=Math;
const round=x=>Number.isFinite(x)?+x.toFixed(6):null;
const Wind=require('./campaign.js');
const screen=require('./feed-screen.cjs');
const samples=require('./witnesses.json');
global.window=globalThis;
global.requestAnimationFrame=()=>0;
global.cancelAnimationFrame=()=>{};
for(const m of ['landscape','landmarks','souvenirs','tokens-bay','tokens-shore','tokens-mist','tokens-vale','tokens-delta','tokens-valley','tokens-solstice','tokens-postwood','tokens-windcourt','tokens-canal','tokens-bistro','tokens-citrus','tokens-library','tokens-glassbay','tokens-riverlight','tokens-dawnvale','tokens-saltmirror','tokens-orchard','tokens-tide','tokens-atoll','tokens-kitehouse','tokens-airfield','tokens-millrace','tokens-rainlight','tokens-glowwood','tokens-kilnyard','tokens-starcape','tokens-bakehouse','tokens-flowercart','tokens-cloudrail','tokens-steamer','tokens-darkroom','tokens-playhouse','tokens-boatlift','tokens-springsteps','tokens-flowerclock','tokens-firclock','tokens-wax','tokens-shelter',
                 'north','south','east','highlands','delta','valley','solstice','postwood','windcourt','canal','bistro','citrus','library','glassbay','riverlight','dawnvale','saltmirror','cliffmarket','blue-cavern-fx','azurite','bluegrotto','atoll','washi-fx','kitehouse','airbrush-fx','airfield','stream-fx','millrace','rainlight-fx','rainlight','reedbank','glowwood','workbench','kilnyard','moonwake-fx','starcape','breakfast','bakehouse','flowercart','cloudrail','lake-steamer','steamer-landing','steamer','gondola','rides','passenger','northern-supply','southern-supply','passage','field-camera','print-fx','lake-exposure','contact-tray','folio','actor-book','paper-marks','paper-feed','darkroom','playhouse','exposure-ride','book-ride','valley-air','valley-sun','caisson-motion','lift-gears','lift-boat','lift-channel','tilt-feed','nursery','lift-sequence','towpath','boatlift','spring-rock','spring-tide','spring-water','spring-slide','spring-flow','spring-bloom','spring-rise','spring-banks','springsteps','sail-ride','parachute','hour-field','flower-hill','garden-hour','hour-feed','hour-lake','hour-mail','fir-home','wood-bird','bird-house','horology','thistle-air','letter-ride','loom-bank','wax-hollows','wax-drift','wax-reel','honey-flight','weft-path','wax-valley','wax-route','rain-parasol','cove-elephant','stream-mesh','shelter-table','runnel','warm-rain','rain-feeder','rain-craft','streamside','shelter','shelter-ride','skiff-propulsion','pilot','waygoods','waylands','way-platform','ferry-fx','ferry-lens','way-harbour','way-close','lake-route','upper-terminal','cable-approach','ways','provision','service-pieces','studio','charms','instruments'])require('./'+m+'.js');
const W=window.WindSpace;
const HEIGHT=844,WIDTH=390,MIN_TOUCH=44;
const vec=(x,y,z)=>({x,y,z});
const delta=(a,b)=>vec(a.x-b.x,a.y-b.y,a.z-b.z);
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const norm=a=>{const d=hypot(a.x,a.y,a.z);assert(d>0);return vec(a.x/d,a.y/d,a.z/d)};
class Camera {
  static FOVAxis={VERTICAL:1};static ProjectionType={PERSPECTIVE:1};static ClearFlag={SOLID_COLOR:1};
  constructor(n){this.node=n;this.camera=this;this.width=WIDTH;this.height=HEIGHT}
  update(){
    const f=this.front=norm(delta(this.node.target,this.node.position)),r=this.right=norm(vec(-f.z,0,f.x));
    this.up=vec(-r.z*f.y,r.z*f.x-r.x*f.z,r.x*f.y);
    this.focal=HEIGHT/(2*tan(this.fov*PI/360));
  }
  worldToScreen(out,pos){
    const ray=delta(pos,this.node.position),z=dot(ray,this.front);
    assert(z>this.near&&z<this.far,'point outside camera near/far');
    out.x=WIDTH*.5+this.focal*dot(ray,this.right)/z;
    out.y=HEIGHT*.5+this.focal*dot(ray,this.up)/z;
    return out;
  }
}
function xyz(a,b,c){
  const xyz=typeof a==='object'?[a.x,a.y,a.z]:[a,b,c];
  if(!xyz.every(Number.isFinite))throw Error('invalid transform '+xyz);
  return vec(...xyz);
}
class Node {
  constructor(name){this.name=name;this.active=true;this.position=vec(0,0,0)}
  addChild(n){n.parent=this}
  getComponentsInChildren(){return []}
  getComponent(){return this.component}
  addComponent(C){return this.component=new C(this)}
  setPosition(...v){this.position=xyz(...v)}
  setScale(...v){this.scale=xyz(...v)}
  setRotationFromEuler(...v){
   this.angles=xyz(...v);
   // Also rotate the tips of children anchored on a leaning stem. Keep
   // the same Y-Z-X order as the Creator 3.8.8 node used on the phone.
   const {x,y,z}=this.angles,t=Math.PI/360;
   const sx=Math.sin(t*x),sy=Math.sin(t*y),sz=Math.sin(t*z);
   const cx=Math.cos(t*x),cy=Math.cos(t*y),cz=Math.cos(t*z);
   this.rotation={x:sx*cy*cz+cx*sy*sz,y:cx*sy*cz+sx*cy*sz,z:cx*cy*sz-sx*sy*cz,w:cx*cy*cz-sx*sy*sz}
  }
  lookAt(v){this.target=v}
}
const cc={
  Camera,Node,
  Material:class {
    initialize(o){this.technique=o.technique}
    setProperty(name,rgba){
      assert.equal(name,'mainColor');assert.equal(this.technique,1,'fade must be translucent');
      assert(rgba instanceof cc.Color);
      for(const c of ['r','g','b','a'])assert(Number.isInteger(rgba[c])&&rgba[c]>=0&&rgba[c]<=255);
      this.alpha=rgba.a
    }
  },
  Color:class{constructor(r,g,b,a){Object.assign(this,{r,g,b,a})}},
  MeshRenderer:class{setSharedMaterial(m){this.material=m}},
  Vec3:class{constructor(x=0,y=0,z=0){Object.assign(this,vec(x,y,z))}},
  gfx:{CullMode:{NONE:0}},utils:{createMesh:g=>({geometry:g})},director:{getScene:()=>null}
};
const totals={viewport:[WIDTH,HEIGHT],target:MIN_TOUCH,stages:0,cells:0,meshes:0,triangles:0,maxPartVertices:0,
  movingParts:0,transformsChecked:0,tokens:0,centreHits:0,cornerHits:0,minTouch:Infinity,minTouchAt:null,
  minSignedHeight:Infinity,maxSignedHeight:-Infinity,maxNearestGap:0,maxStep:0,maxXZ:0,maxFov:0,
  orbitTests:0,orbitObstructions:0,openingAngle:[],bellChecks:0,bellCounts:{},failures:[],warnings:[],rows:[]};
const report=(row,key,detail,warn=false)=>totals[warn?'warnings':'failures'].push({stage:row.id,key,detail});
// Hull, camera and coach meshes are modelled at local origins. Survey
// exactly the positions which the assembled Creator hierarchy presents
// at the first playable pose, including nested suspension/axle pivots.
const control=g=>/^(?:值班船员的舵轮|舵轮 · (?:俯仰销|升降轴)|发车旗 · (?:风|套管)|相馆 · 按下快门球|舞台 · (?:提线把手|提绳新月托))/.test(g.name);
function mountedParts(view,nodes,row,controlsOnly=false){
 let live=0,vertices=0,dormant=0;
 const bodies=[];

 for(const g of view.art.parts){
  const anchored=g.restOn||g.onDeck;
  const prop=control(g);
  if(controlsOnly&&!prop)continue;
  if(!(anchored||prop||g.animate&&(view.art.summer.darkroom||view.art.summer.playhouse||view.art.summer.boatlift||view.art.summer.springsteps||view.art.summer.horology||view.art.summer.waxValley||view.art.summer.shelter))||g.transparent){bodies.push(g);continue}
  const n=nodes.get(g);
  assert(n,'mounted mesh '+g.name);
  const p=g.positions.slice();
  let active=true,steps=0;
  for(let a=n;a&&a!==view.root;a=a.parent){
   if(!a.active){active=false;break}
   const {position:t,scale:k,rotation:q}=a;
   const sx=k?.x??1,sy=k?.y??1,sz=k?.z??1;
   const x=q?.x??0,y=q?.y??0,z=q?.z??0,w=q?.w??1;
   for(let j=0;j<p.length;j+=3){
    const u=sx*p[j],v=sy*p[j+1],b=sz*p[j+2];
    const i=2*(y*b-z*v),m=2*(z*u-x*b),r=2*(x*v-y*u);
    p[j]=u+w*i+y*r-z*m+t.x;
    p[j+1]=v+w*m+z*i-x*r+t.y;
    p[j+2]=b+w*r+x*m-y*i+t.z
   }
   steps++;assert(steps<16)
  }
  if(!active){dormant++;continue}
  if(anchored)assert(steps>=2,g.name+' missing moving parent');
  assert(p.every(Number.isFinite));vertices+=p.length/3;live++;
  bodies.push({positions:p,indices:g.indices,name:g.name})
 }
 assert(live&&vertices>100,'no mounted parts');
 if(!controlsOnly)row.mounted={live,vertices,dormant};
 return bodies
}
// A gimbal can be fully clear at both ends of a dolly and intrude in
// the middle. Also test the farthest point of a spoke and the flag tip
// while the lever is extended and spinning, in its moving local frame.
function propClearance(view,nodes,row){
 const pieces=view.art.parts.filter(control);
 const handle=pieces.find(g=>/^(?:值班船员的舵轮|发车旗 · 风)/.test(g.name));
 const s=view.art.summer;
 const node=nodes.get(handle),state={...view.state,initialGoals:{},goals:{}};
 let lo=1e4,spin=0,slip=0,frames=0;
 const facing=s.packet,centre=s.beckon;
 for(let i=0;i<=120;i++){
  const u=i/120;
  view.setLens(u);
  const pose=mountedParts(view,nodes,row,true).find(g=>g.name===handle.name);
  const p=pose.positions;
  const blocked=fullMatSight({cells:view.cells,art:view.art,survey:[pose]})(view.eye.position);
  assert(!blocked.touch,'handle hides the playing surface at '+u);
  for(let j=0;j<p.length;j+=3){
   lo=min(lo,p[j+1])
  }
  frames++
 }
 assert(lo>=.004,'handle under deck '+lo);
 for(let i=0;i<=72;i++){
  s.angle=i*PI/36;s.spin=0;
  handle.animate(node,0,state);
  const p=mountedParts(view,nodes,row,true).find(g=>g.name===handle.name).positions;
  for(let j=0;j<p.length;j+=3){
   const a=p[j]-centre[0],b=p[j+1]-centre[1],c=p[j+2]-centre[2];
   if(facing){
    const theta=-34*PI/180;
    slip=max(slip,abs(-b*Math.sin(theta)+c*Math.cos(theta)-handle.positions[j+2]))
   }
   assert(p[j+1]>.02&&p[j+2]>3.531,'handle intrudes during hand rotation');
   spin++
  }
 }
 assert(slip<.000001);
 row.control={lo:round(lo),spin,slip,frames};
 s.angle=0;handle.animate(node,0,state);view.setLens(0)
}
// Can a nearby canopy or railing cut the camera off from the middle of the
// island? Intersect the segment against solid triangles, not their bounding boxes.
function obstacle(view,h=view.cells[24][1]+.20,x0=0,z0=0){
  const pos=view.eye.position;
  
  const X=pos.x-x0,Y=pos.y-h,Z=pos.z-z0;
  for(const b of view.survey??view.art.parts){
    if(b.animate||b.transparent||!b.positions?.length)continue;
    const p=b.positions,ix=b.indices;
    for(let k=0;k<ix.length;k+=3){
      const i=3*ix[k],j=3*ix[k+1],l=3*ix[k+2];
      if(p[i+1]<h&&p[j+1]<h&&p[l+1]<h&&Y>0)continue;
      const a=p[i]-x0,e=p[j]-x0,m=p[l]-x0,c=p[i+2]-z0,f=p[j+2]-z0,r=p[l+2]-z0;
      const P=a*Z-c*X,Q=e*Z-f*X,R=m*Z-r*X;
      if((P>0&&Q>0&&R>0)||(P<0&&Q<0&&R<0))continue;
      const d=p[i+1]-h,g=p[j+1]-h,s=p[l+1]-h;
      const u=(e-a),v=(g-d),w=(f-c),U=(m-a),V=(s-d),W=(r-c);
      const rx=Y*W-Z*V,ry=Z*U-X*W,rz=X*V-Y*U;
      const det=u*rx+v*ry+w*rz;if(abs(det)<1e-9)continue;
      const m1=(-a*rx-d*ry-c*rz)/det;
      if(m1<0||m1>1)continue;
      const L=c*v-d*w,M=a*w-c*u,N=d*u-a*v;
      const m2=(X*L+Y*M+Z*N)/det;if(m2<0||m1+m2>1)continue;
      const t=(U*L+V*M+W*N)/det;
      if(t>.025&&t<1.01)return [b.name||'solid',round(t),[round(X*t+x0),round(h+Y*t),round(Z*t+z0)]];
    }
  }
  return null;
}
// A test of the centre alone cannot detect a branch across a corner.
// The viewing pyramid spans every point of the square at counter height.
// Clip solid triangles against all its planes, including during the dolly.
// Static local scenery only. The moving skiff and piles have separate checks.
function fullMatSight(view,h=.184,half=3.447){
 const blocks=[];
 for(const b of view.survey??view.art.parts){
  if(b.animate||b.transparent||!b.positions?.length)continue;
  const p=b.positions,ix=b.indices;
  for(let first=0;first<ix.length;first+=144){
   const end=min(first+144,ix.length);
   let l=Infinity,r=-Infinity,bottom=Infinity,top=-Infinity,near=Infinity,far=-Infinity;
   for(let j=first;j<end;j++){
    const i=3*ix[j],x=p[i],y=p[i+1],z=p[i+2];
    l=min(l,x);r=max(r,x);bottom=min(bottom,y);top=max(top,y);near=min(near,z);far=max(far,z)
   }
   if(top>=h)blocks.push({p,ix,first,end,l,r,bottom,top,near,far,name:b.name})
  }
 }
 const side=(a,v)=>a[0]*v[0]+a[1]*v[1]+a[2]*v[2]+a[3];
 return eye=>{
  const {x,y,z}=eye;
  assert(y>h,'lens fell under the board');
  const planes=[[0,1,0,-h],[0,-1,0,y-.0001]];
  for(const s of [-1,1])planes.push([s*(y-h),-half-s*x,0,half*y+s*x*h],[0,-half-s*z,s*(y-h),half*y+s*z*h]);
  const mask=(x,y,z)=>{
   const r=half*(eye.y-y),a=(eye.y-h)*x-eye.x*(y-h),b=(eye.y-h)*z-eye.z*(y-h);
   return (y<h?1:y>=eye.y?2:0)|(a>r?4:0)|(a<-r?8:0)|(b>r?16:0)|(b<-r?32:0)
  };
  // Project each token to the common bottom plane along its own ray.
  // The front layer may sit on a stepped or tilted ground surface.
  const points=view.cells.map(([u,v,w],id)=>{
   const t=(y-h)/(y-v-.184);
   return {u:x+(u-x)*t,v:v+.184,w:z+(w-z)*t,id,t}
  });
  const hidden=new Map();
  let touch=null;
  function overlap(poly,name,triangle,i,j,m,p){
   const flat=[];let l=Infinity,r=-Infinity,b=Infinity,a=-Infinity;
   for(const t of poly){
    const f=(y-h)/(y-t[1]),u=x+(t[0]-x)*f,w=z+(t[2]-z)*f;
    flat.push([u,w]);l=min(l,u);r=max(r,u);b=min(b,w);a=max(a,w)
   }
   targets:for(const {u,v,w,id,t} of points){
    if(hidden.has(id)||u<l||u>r||w<b||w>a)continue;
    let pos=false,neg=false,src=flat.at(-1);
    for(const dst of flat){
     const side=(u-src[0])*(dst[1]-src[1])-(w-src[1])*(dst[0]-src[0]);
     if(side>1e-8)pos=true;if(side< -1e-8)neg=true;
     if(neg&&pos)continue targets;
     src=dst
    }
    if(!neg&&!pos)continue;
    const ax=p[j]-p[i],ay=p[j+1]-p[i+1],az=p[j+2]-p[i+2];
    const bx=p[m]-p[i],by=p[m+1]-p[i+1],bz=p[m+2]-p[i+2];
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
    const dist=nx*(p[i]-x)+ny*(p[i+1]-y)+nz*(p[i+2]-z);
    const dt=dist/(nx*(u-x)+ny*(h-y)+nz*(w-z));
    if(!(dt>=0&&dt*t<1-1e-6))continue;
    hidden.set(id,[name,triangle,[x+(u-x)*dt,y+(h-y)*dt,z+(w-z)*dt].map(round)])
   }
  }
  outer:for(const block of blocks){
   const {p,ix,first,end,l,r,bottom,top,near,far,name}=block;
   for(const [a,b,c,d]of planes){
    if(a*(a<0?l:r)+b*(b<0?bottom:top)+c*(c<0?near:far)+d<0)continue outer
   }
   const at=j=>mask(p[j],p[j+1],p[j+2]);
   for(let k=first;k<end;k+=3){
    const i=3*ix[k],j=3*ix[k+1],m=3*ix[k+2];
    if(at(i)&at(j)&at(m))continue;
    let poly=[i,j,m].map(n=>[p[n],p[n+1],p[n+2]]);
    for(const plane of planes){
     if(!poly.length)break;
     const next=[];let prev=poly.at(-1),a=side(plane,prev);
     for(const cur of poly){
      const b=side(plane,cur);
      if((a<0)!==(b<0))next.push(prev.map((v,i)=>v+(cur[i]-v)*(a/(a-b))));
      if(b>=0)next.push(cur);prev=cur;a=b
     }
     poly=next
    }
    if(poly.length){
     if(!touch)touch=[name,k/3,poly[0].map(round)];
     overlap(poly,name,k/3,i,j,m,p)
    }
   }
  }
  return {touch,hidden}
 }
}
// The map is a scenic view. Here we test the playable telescope,
 // which has a different aim, distance and framing reserve.
function sweepMat(view,row,required){
 const save=[view.yaw,view.pitch,view.distance],reserve=view.reserve;
 const low=min(...view.cells.map(p=>p[1])),above=low+.184;
 const sight=fullMatSight(view,above),counts=Object.create(null),cuts=[];
 const lantern=!!view.art.blue;
 const steps=required||lantern?[0,.28,.46,.62,.81,.999,1]:[0];
 let tests=0,total=0,blocked=0,missing=0,clipped=0,worst=null,offscreen=null;
 const reasons=Object.create(null),safeRise=Object.create(null);
 let scenicOutside=0,boatShots=0,boatCuts=0,boatMin=Infinity;
 view.studying=true;
 try{
  for(const trim of [0,422-195*568/320]){
   view.reserve=trim;
   // Include intermediate bearings, not just the two stops. The
   // tightest tangents are often a little way back from full travel.
   // Two fir crowns formerly clipped a low orbit, one right at the
   // end stop, the other only partway through its final turn.
   const lodge=view.art.summer?.firclock;
   const turns=lodge?[-56,-52,-47.5,-42,-29,-17,0,17,29,42,47.5,50,52,54,56]:
       required||lantern?[-56,-42,-29,-17,0,17,29,42,56]:
       [-56,-51,-46,-42,-36,-29,-23,-17,-11,-5,0,5,11,17,23,29,36,42,46,51,56];
   for(const yaw of turns)
    for(const pitch of [10,32,61])for(const d of lodge&&pitch===10?[12.5,17,17.5,18.5,22]:[12.5,17,22]){
     view.orbit(yaw,pitch,d);
     const returnShot=!required&&!lantern&&pitch===10&&d===17&&[56,42,29].includes(abs(yaw));
     for(const u of returnShot?[0,.22,.44,.68,.84,1]:steps){
      // orbit() sets the first lens, including the device crop above.
      if(u!==0)view.setLens(u);tests++;
      // A close shot of the underground inlet orbits the lantern.
      // The foreground is behind the camera. Test the tracked subject,
      // keep the lost counter count, and still test every counter on return.
      const scenic=lantern&&u<1;
      if(scenic){
       const {x,z}=view.art.blue.course(view.state.travel?.[0]??.364);
       const p=view.cam.camera.worldToScreen({},vec(x,.23,z));
       const edge=min(p.x,390-p.x,p.y-trim,844-trim-p.y);
       boatShots++;boatMin=min(boatMin,edge);
       if(edge<4)boatCuts++
      }
      let crop=0;
      for(const pt of view.cells){
       const v=vec(pt[0],pt[1]+.184,pt[2]);
       if(scenic){
        const z=dot(delta(v,view.eye.position),view.cam.front);
        if(!(z>view.cam.near&&z<view.cam.far)){crop++;continue}
       }
       const at=view.cam.camera.worldToScreen({},v);
       if(at.x<4||at.x>386||at.y<trim+4||at.y>840-trim)crop++
      }
      if(scenic){scenicOutside+=crop;continue}
      const {touch:hit,hidden}=sight(view.eye.position);
      if(crop){
       clipped++;
       if(!offscreen||crop>offscreen[0])offscreen=[crop,yaw,pitch,d,u,round(trim)]
      }
      if(hidden.size){
       blocked++;missing+=hidden.size;
       if(u===0&&pitch<61){
        let clear=62;
        for(const a of [21,23,25,27,29,31,33,36,39,42,46,51,56,61]){
         if(a<=pitch||a<=view.state.viewPitch+.04)continue;
         view.orbit(yaw,a,d);
         if(!sight(view.eye.position).hidden.size){clear=a;break}
        }
        safeRise[yaw]=max(safeRise[yaw]||0,clear);
        view.orbit(yaw,pitch,d)
       }
       const part=new Set([...hidden.values()].map(a=>a[0]));
       for(const p of part)reasons[p]=(reasons[p]||0)+1;
       if(!worst||hidden.size>worst[0])worst=[hidden.size,yaw,pitch,d,u,round(trim),[...hidden.keys()],...[...hidden.values()][0]]
      }
      if(!hit)continue;
      total++;counts[hit[0]]=(counts[hit[0]]||0)+1;
      if(cuts.length<3)cuts.push([yaw,pitch,d,u,...hit])
     }
    }
  }
  // The board may be clear while a low bough still hides the two
   // high-value landmarks. Test both points through the orbit itself.
   if(view.art.summer?.grove){
    let n=0;
    for(const yaw of [-56,-48,-41,-35,0,35,41,48,56])
    for(const pitch of [11,15,20])for(const d of [16,19.4,22]){
     view.orbit(yaw,pitch,d);
     for(const a of [[5.283,-.631,-9.119],[1.648,-.53,-8.927]]){
      const hit=obstacle(view,...a);n++;
      if(hit)report(row,'treeHouseSight',{yaw,pitch,d,a,hit})
     }
    }
    row.loftRays=n;
   }
  }finally{
  view.reserve=reserve;view.orbit(...save);view.studying=false;view.setLens(1);
 }
 row.matSight={above,tests,total,counts,cuts,blocked,missing,clipped,worst,offscreen,reasons,safeRise,scenicOutside,boatShots,boatCuts,boatMin:round(boatMin)};
 if(boatCuts||clipped||blocked||required&&total)report(row,'matSight',row.matSight)
}
function camera(view,row){
  const {yaw,pitch,distance}=view;
  let worst=0;
  const probe=(a,b,d)=>{
    view.orbit(a,b,d);totals.orbitTests++;
    const blocked=obstacle(view);
    const up=Math.asin(-view.cam.front.y)*180/PI;
    worst=max(worst,up);
    if(blocked){totals.orbitObstructions++;report(row,'obstruction',{a,b,d,up:round(up),blocked})}
    return round(up);
  };
  const initial=probe(yaw,pitch,distance);
  for(const a of [-56,-42,-30,-17,0,17,30,42,56])for(const r of [12.5,17,22])probe(a,10,r);
  view.orbit(yaw,pitch,distance);
  if(row.number===19||!totals.openingAngle.some(k=>k[0]===row.region))
    totals.openingAngle.push([row.region,pitch,initial,round(worst)]);

  // Execute the shipped lens transition and hit mapping. Only worldToScreen
  // is emulated. Test all four corners of each 44x44 square with actual near().
  for(const t of [0,.5,1]){
    view.setLens(t);
    const fov=view.cam.fov;
    if(!(fov>0&&fov<=60))report(row,'fov',{t,fov});
    totals.maxFov=max(totals.maxFov,fov);
  }
  view.ready=true;
  let tight=Infinity,pair=null;
  assert.equal(view.points.length,49);
  for(const [i,[x,y]] of view.points.entries()){
    if(view.near(x,y)===i)totals.centreHits++;else report(row,'centre',{i,x,y});
    for(const dx of [-22,22])for(const dy of [-22,22]){
      const got=view.near(x+dx,y+dy);
      if(got===i&&x+dx>=0&&x+dx<=WIDTH&&y+dy>=0&&y+dy<=HEIGHT)totals.cornerHits++;
      else report(row,'corner',{i,x,y,dx,dy,got});
    }
    const edge=min(x,y,WIDTH-x,HEIGHT-y)*2;
    if(edge<tight){tight=edge;pair=[i,'edge']}
    for(let j=0;j<i;j++){
      const a=abs(x-view.points[j][0]),b=abs(y-view.points[j][1]);
      const safe=a+b===0?0:(a*a+b*b)/(a+b);
      if(safe<tight){tight=safe;pair=[j,i]}
    }
  }
  if(!(view.hitSize>=MIN_TOUCH&&tight>=MIN_TOUCH))report(row,'touch',{tight,reported:view.hitSize,pair});
  if(tight<totals.minTouch){totals.minTouch=tight;totals.minTouchAt={id:row.id,pair}}
  row.touch=round(tight);row.pair=pair;row.playFov=view.cam.fov;
}
function inspectMesh(g,name,row){
  const p=g.positions,c=g.colors,ix=g.indices,size=p.length/3;
  assert(size>0&&Number.isInteger(size)&&ix.length>0&&ix.length%3===0&&c.length===size*4,name+' wrong buffer dimensions');
  if(g.leafWash||g.pigment){
    assert(g.uvs&&g.uvs.length===size*2&&g.uvs.every(Number.isFinite),name+' bad surface pigment coordinates');
  }
  if(size>50000)report(row,'partVertices',{name,size,runtimeCap:65535});
  totals.maxPartVertices=max(totals.maxPartVertices,size);
  totals.meshes++;row.meshes++;totals.triangles+=ix.length/3;row.triangles+=ix.length/3;
  for(let i=0;i<p.length;i++)if(!Number.isFinite(p[i]))throw Error(name+' position '+i+' not finite');
  let lo=0,hi=1;
  for(let i=0;i<c.length;i++){
    if(!Number.isFinite(c[i]))throw Error(name+' color '+i+' not finite');
    lo=min(lo,c[i]);hi=max(hi,c[i]);
  }
  if(lo<-.000001||hi>1.000001)report(row,'colorRange',{name,min:round(lo),max:round(hi)},true);
  for(let i=0;i<ix.length;i++)if(!Number.isInteger(ix[i])||ix[i]<0||ix[i]>=size)throw Error(name+' index '+i+' out of bounds');
}
function surfaces(view,row){
  const cells=view.cells;
  let mx=0,mz=0,step=0;
  for(let i=0;i<49;i++){
    const [x,y,z]=cells[i];
    mx=max(mx,abs(x-(i%7-3)));mz=max(mz,abs(z-(floor(i/7)-3)));
    if(i%7)step=max(step,abs(y-cells[i-1][1]));
    if(i>=7)step=max(step,abs(y-cells[i-7][1]));
  }
  if(step>.090001)report(row,'step',round(step));
  if(max(mx,mz)>.020001)report(row,'horizontalShift',round(max(mx,mz)),true);
  totals.maxXZ=max(mx,mz,totals.maxXZ);totals.maxStep=max(step,totals.maxStep);
  row.step=round(step);row.shift=round(max(mx,mz));
  const hits=cells.map(()=>({top:-Infinity,nearest:Infinity}));
  // A 7x7 spatial index expanded by the observed offsets is only a prefilter.
  // The final barycentric test always uses the true, non-rounded token x/z.
  for(const g of view.survey??view.art.parts){
    if(!g.positions?.length||g.transparent||g.animate)continue;
    const p=g.positions,ix=g.indices;
    for(let k=0;k<ix.length;k+=3){
      const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3,x=p[a],z=p[a+2],dx=p[b]-x,dz=p[b+2]-z,ex=p[c]-x,ez=p[c+2]-z;
      const det=dx*ez-ex*dz;if(abs(det)<1e-10)continue;
      const x0=max(-3,ceil(min(x,p[b],p[c])-mx-1e-7)),x1=min(3,floor(max(x,p[b],p[c])+mx+1e-7));
      if(x0>x1)continue;
      const z0=max(-3,ceil(min(z,p[b+2],p[c+2])-mz-1e-7)),z1=min(3,floor(max(z,p[b+2],p[c+2])+mz+1e-7));
      for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
        const n=(j+3)*7+i+3,h=hits[n],cell=cells[n],px=cell[0]-x,pz=cell[2]-z;
        const u=(px*ez-pz*ex)/det,v=(pz*dx-px*dz)/det;
        if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001){
          const d=p[a+1]*(1-u-v)+p[b+1]*u+p[c+1]*v-cell[1];
          if(d>h.top){h.top=d;h.part=g.name;h.triangle=k/3}
          if(abs(d)<abs(h.nearest)){h.nearest=d;h.support=g.name}
        }
      }
    }
  }
  let low=Infinity,high=-Infinity,worst=0;row.contacts=[];
  for(const [i,h] of hits.entries()){
    totals.cells++;
    if(!Number.isFinite(h.top)){report(row,'missingGround',{i,cell:cells[i]});continue}
    low=min(low,h.top);high=max(high,h.top);worst=max(worst,abs(h.nearest));
    const detail={i,xyz:cells[i].map(round),surface:h.part,triangle:h.triangle,signed:round(h.top),
      nearest:round(h.nearest),support:h.support};
    // Positive means a face rises above the base, negative means a floating
    // token. Use the same asymmetric envelope as the north contact tests.
    if(h.top<=-.019||h.top>=.031)report(row,'contact',detail);
    if(abs(h.top)>.005)row.contacts.push(detail);
  }
  row.minSignedHeight=round(low);row.maxSignedHeight=round(high);row.maxNearestGap=round(worst);
  totals.minSignedHeight=min(low,totals.minSignedHeight);totals.maxSignedHeight=max(high,totals.maxSignedHeight);
  totals.maxNearestGap=max(worst,totals.maxNearestGap);
}

// Use the two real contact receivers. Clay keeps its shape with a
// thin moving film. The spring sends a signed normal and height field.
function waterSurface(art,s,mesh){
 const pond=s.springsteps;
 const {cell,tide,N}=W.springTide;
 let field,peakError=0,minimum=Infinity,film=0,edges=0;
 const b=pond?tide(true,z=>field=z):s.prints;
 const p=pond?null:Float32Array.from(mesh.positions),c=pond?null:Float32Array.from(mesh.colors);
 const p0=p?.slice(),c0=c?.slice();
 const run=(x,z,drag)=>{
  let err=Infinity,peak=0;
  if(pond){
   if(drag)assert(b.excite(...drag,.13,3.53,true));
   assert(b.excite(x,z,.41,3.58,true),'dry '+[x,z]);
   b.advance(3.606);
   for(let k=0;k<N*N;k++){
    const amp=abs(field[k*4+2]-128);
    if(!amp||amp<peak)continue;
    const d=hypot((k%N-(N-1)*.5)*cell-x,(floor(k/N)-(N-1)*.5)*cell-z);
    err=amp===peak?min(err,d):d;peak=amp
   }
   assert(peak>8&&err<(drag?.91:.24),'no wave '+[x,z,peak,err]);
   if(drag)b.advance(6.38);else b.clear();
   assert(field.every(x=>x===128),'standing wave in still water')
  }else{
   if(drag)b.press(...drag,3.501);
   b.press(x,z,3.57);assert(b.write(mesh,p,c,3.62));
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const h=p[i+1]-mesh.positions[i+1];
    assert(h>=-1e-6&&h<.00421,'moving bricks');
    film=max(film,h);
    const ink=mesh.colors[j]-c[j];
    if(ink>peak){peak=ink;err=hypot(p[i]-x,p[i+2]-z)}
   }
   assert(peak>.131&&err<(drag?.81:.36),'no wet marks '+[x,z,peak,err]);
   b.lift(3.651,!!drag);b.write(mesh,p,c,4.69);
   assert(p.every((a,i)=>a===p0[i])&&c.every((a,i)=>a===c0[i]),'permanent damp')
  }
  minimum=min(minimum,peak);if(!drag)peakError=max(peakError,err)
 };
 for(const [x,y,z] of art.cells)run(x,z);
 for(let i=-3;i<=3;i++)for(const d of [-1,1]){
  run(i,d*3.58,[i,d*3]);run(d*3.58,i,[d*3,i]);edges+=2
 }
 if(!pond)assert(film>.0009);
 return {cells:art.cells.length,edges,minimum:round(minimum),peakError:round(peakError),film:round(film),pond:!!pond}
}
function studioSurface(art,s,mesh){
 const b=s.prints,wet=s.darkroom;
 assert(mesh&&s.hand&&s.step&&b,'studio: no receiver');
 const p=new Float32Array(mesh.positions),q=new Float32Array(mesh.colors),p0=p.slice(),q0=q.slice();
 let cells=0,edges=0,minRise=1,minDip=1,minBounce=1,offset=0,peak=0;
 function sample(x,z,u=x,w=z,edge=false){
  b.press(x,z,3.63);if(edge)b.press(u,w,3.728);
  assert(b.held&&b.write(mesh,p,q,3.817),'contact not present');
  if(wet){
   minRise=min(minRise,b.bank);minDip=min(minDip,b.indent);
   assert(b.bank>.002&&b.indent>.002,'no displacement of water '+[x,z,b.bank,b.indent]);
   if(edge){
    minBounce=min(minBounce,b.returning);
    assert(b.returning>.02,'no ripple returning from enamel rim')
   }
  }else{
   assert(p.every((n,i)=>n===p0[i]),'timber moves like fabric');
   let d=99,gain=0;
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const delta=q[j+1]-q0[j+1];
    if(delta>.012)d=min(d,hypot(p[i]-u,p[i+2]-w));
    gain=max(gain,delta)
   }
   assert(d<.154&&gain>.07,'wax highlight outside finger '+[d,gain]);
   offset=max(offset,d);peak=max(peak,gain)
  }
  assert(b.write(mesh,p,q,5.04),'hold lost');
  b.lift(5.11,false);
  assert(!b.held&&!b.write(mesh,p,q,5.113),'cancel retained');
  assert(p.every((n,i)=>n===p0[i])&&q.every((n,i)=>n===q0[i]),'retained after cancel');
  if(edge)edges++;else cells++
 }
 for(const [x,y,z] of art.cells)sample(x,z);
 for(let i=-3;i<=3;i++)for(const f of [-1,1]){
  sample(i,3*f,i,3.58*f,true);sample(3*f,i,3.58*f,i,true)
 }
 assert(cells===49&&edges===28);
 b.press(.19,.27,6);b.lift(6.18,true);
 assert(b.write(mesh,p,q,6.3));assert(!b.write(mesh,p,q,7.67));
 assert(p.every((n,i)=>n===p0[i])&&q.every((n,i)=>n===q0[i]),'trace survived settlement');
 return {cells,edges,...(wet?{rise:round(minRise),dip:round(minDip),bounce:round(minBounce)}:{offset:round(offset),peak:round(peak)})}
}
function paperControl(view,nodes,row){
 const s=view.art.summer;
 assert.equal(typeof s.extendControl,'function');
 const probe=mountedParts(view,nodes,row,true);
 const saved=[view.yaw,view.pitch,view.distance];
 let frames=0,low=Infinity,high=-Infinity;
 // A sliding hinge invalidates the old projection. Survey the assembled
 // linkage again after the actual lens and support have both moved.
 const pose=()=>{
  const survey=mountedParts(view,nodes,row,true);
  const watch=fullMatSight({cells:view.cells,art:view.art,survey});
  const hit=watch(view.eye.position).touch;
  assert(!hit,'studio handle hides the playing surface at '+[view.yaw,view.pitch,frames,hit]);
  let y=-Infinity;
  for(const g of survey)for(let j=1;j<g.positions.length;j+=3)y=max(y,g.positions[j]);
  low=min(low,y);high=max(high,y);
  frames++
 };
 for(let i=0;i<=120;i++){view.setLens(i/120);pose()}
 assert(high-low>.145,'frozen handle');
 for(const a of [-56,-42,-21,0,21,42,56])for(const d of [12.5,22,view.art.distance+2]){
  view.orbit(a,10,d);
  for(const t of [0,.07,.23,.36,.49,.58,.64,.71,.78,.85,.92,1]){view.setLens(t);pose()}
 }
 row.control={frames,name:probe.at(-1).name,low:round(low),high:round(high)};
 view.orbit(...saved)
}

function mountainSurface(art,s,base){
 const b=s.prints,rail=s.cloudrail;
 const mesh=rail?art.parts.find(g=>g.name==='月台 · 迎着阳光的浅石板'):base;
 assert(mesh&&s.hand&&s.step&&b,'station or boat: no receiver');
 const p=new Float32Array(mesh.positions),q=new Float32Array(mesh.colors),p0=p.slice(),q0=q.slice();
 const effects=art.parts.filter(g=>rail?g.name?.startsWith('月台 · 脚边的落叶 '):g.name==='浮桥 · 沿板缝散开的水珠');
 assert.equal(effects.length,rail?9:2);
 function live(time){
  const a=[];
  for(const g of effects){
   const n={setPosition(...p){this.origin=p},setScale(){},setRotationFromEuler(){}};
   g.animate(n,time);if(n.active)a.push(n.origin)
  }
  return a
 }
 let maxOffset=0,cells=0,edges=0,split=0;
 function touch(x,z,u,w,edge){
  b.press(x,z,3.63);if(edge)b.press(u,w,3.68);assert(b.held);
  if(rail){
   const a=live(3.701);assert.equal(a.length,edge?2:1);
   const d=min(...a.map(r=>hypot(r[0]-u,r[2]-w)));
   assert(d<.31&&a.every(r=>r[1]>.01),'no leaves in reach');
   maxOffset=max(maxOffset,d)
  }else{
   assert(b.write(mesh,p,q,3.701));let d=Infinity;
   assert(p.every((n,i)=>n===p0[i]),'boat planks should not stretch');
   for(let i=0;i<p.length;i+=3)if(q[i/3*4+2]-q0[i/3*4+2]>.018)d=min(d,hypot(p[i]-u,p[i+2]-w));
   assert(d<.165,'missing wet film at '+u+' '+w+' dist '+d);
   maxOffset=max(maxOffset,d);
   if(edge&&abs(z-w)>.55){
    const a=live(3.771);assert.equal(a.length,2);
    assert(a[0][2]===a[1][2]&&abs(a[0][0]-a[1][0])>.187,'drop split');split++
   }
  }
  b.lift(3.799,false);
  if(!rail)b.write(mesh,p,q,3.803);
  assert(!b.held&&!live(3.803).length,'contact retained after cancel');
  assert(p.every((n,i)=>n===p0[i])&&q.every((n,i)=>n===q0[i]),'original geometry and colour');
  if(edge)edges++;else cells++
 }
 for(const [x,y,z] of art.cells)touch(x,z,x,z,false);
 for(let i=-3;i<=3;i++)for(const side of [-1,1]){
  touch(i,3*side,i,3.58*side,true);
  touch(3*side,i,3.58*side,i,true)
 }
 assert.equal(cells,49);assert.equal(edges,28);assert.equal(split,rail?0:14);
 return {material:rail?'leaves':'water',cells,edges,split,maxOffset:round(maxOffset)}
}
// The two rings nearest the slopes used to pass through the first
// camera. Bound every real triangle in the full orbit, not just its
// vertices. A ball centred at a triangle centroid encloses all of it.
function mountainOrbit(art,view){
 let safe=Infinity,count=0,names=0;
 const d=art.distance;
 for(const g of art.parts){
  if(!/未散的云海|雪岭|瀑影与雪峰|半山吹来/.test(g.name))continue;
  names++;
  const p=g.positions,i=g.indices;
  for(let j=0;j<i.length;j+=3){
   const a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3;
   const x=(p[a]+p[b]+p[c])/3,y=(p[a+1]+p[b+1]+p[c+1])/3,z=(p[a+2]+p[b+2]+p[c+2])/3;
   const r=k=>Math.hypot(p[k]-x,p[k+1]-y,p[k+2]-z);
   const reach=Math.hypot(x,y-.52,z-art.aim)-Math.max(r(a),r(b),r(c));
   safe=Math.min(safe,reach-d-2);
   count++
  }
 }
 assert.equal(names,2);assert(count>3000);assert(safe>.5,'mountains cross the travelling camera '+safe);
 if(view){
  const {yaw,pitch,distance}=view;
  view.orbit(yaw-.27,pitch,distance);
  assert(Math.abs(view.distance-distance)<1e-6,'jump on first drag');
  view.orbit(yaw,pitch,distance);
  assert(Math.abs(view.state.viewPitch-pitch)<.001,'vehicle coordinates treated as terrain')
 }
 return {triangles:count,clearance:Math.round(safe*1e3)/1e3}
}
function check(stage,index){
  const game=Wind.create({trial:true}),r=game.enter(stage.id);
  assert(r.ok,stage.id+' entry');
  const v=game.snapshot();
  assert.equal(v.number,index+19);assert.equal(v.stageId,stage.id);assert.equal(v.region,stage.region);
  assert.equal(W.tokenNames[v.region]?.length,6,v.region+' missing region-specific pieces');
  const row={id:v.stageId,number:v.number,region:v.region,meshes:0,triangles:0};
  totals.rows.push(row);
  const art=W.locations[v.region](v),view=new W.ChapterSpace(cc,v.region),seen=new Set();
  const nodes=new Map(),render=view.draw.bind(view);
  view.draw=(name,g,...a)=>{const n=render(name,g,...a);nodes.set(g,n);return n};
  view.mesh=g=>{
    if(!seen.has(g)){inspectMesh(g,g.name||'generated mesh '+row.meshes,row);seen.add(g)}
    return {geometry:g};
  };
  view.mount(new Node('Scene'),art);
  if(W.atDesk(v.region)){
   view.state.initialGoals=v.initialGoals;
   const s=art.summer,base=art.parts.find(g=>g.handwork);
   s.reset(v,0);
   if(s.packet||s.cloudrail){row.orbit=mountainOrbit(art,view);row.workbench=mountainSurface(art,s,base)}
   else if(s.boatlift||s.springsteps)row.workbench=waterSurface(art,s,base);
   else if(s.darkroom||s.playhouse)row.workbench=studioSurface(art,s,base);
   else{
   assert(base&&s.hand&&s.step&&s.prints,'desk and mechanism');
   // Check all 49 receivers under their own vertices. Do not depend
   // on the first puzzle's particular route or activated special.
   const p=new Float32Array(base.positions),q=new Float32Array(base.colors),p0=p.slice(),q0=q.slice();
   let indent=Infinity,rim=Infinity,peakError=0;
   const b=s.prints;
   for(const [x,y,z] of art.cells){
    b.press(x,z,3.6);b.write(base,p,q,3.6);
    indent=min(indent,b.indent);rim=min(rim,b.bank);
    let h=0;
    for(let m=1;m<p.length;m+=3)if(p0[m]-p[m]>h){
     h=p0[m]-p[m];
     if(h>=b.indent-.0001)peakError=max(peakError,hypot(p0[m-1]-x,p0[m+1]-z))
    }
    b.lift(3.6,false);b.write(base,p,q,3.62);
    assert(p.every((n,i)=>n===p0[i])&&q.every((n,i)=>n===q0[i]),'cancelled contact retained')
   }
   assert(indent>(s.firclock?.031:.04)&&rim>(s.firclock?.008:.01)&&peakError<.103,'real desk contact '+[indent,rim,peakError]);
   let edgeIndent=Infinity,edgeRim=Infinity,edges=0;
   for(let i=0;i<7;i++)for(const sign of [-1,1])for(const vertical of [true,false]){
    const start=[i-3,sign*3],end=[i-3,sign*3.58];
    if(vertical){start.reverse();end.reverse()}
    b.press(...start,3.63);b.press(...end,3.68);b.write(base,p,q,3.68);
    edgeIndent=min(edgeIndent,b.indent);edgeRim=min(edgeRim,b.bank);edges++;
    b.lift(3.74,false);b.write(base,p,q,3.74);
    assert(p.every((n,i)=>n===p0[i])&&q.every((n,i)=>n===q0[i]),'retained at the outside edge')
   }
   assert(edges===28&&edgeIndent>(s.firclock?.031:.035)&&edgeRim>.007,'missed outward drag');
   row.workbench={indent:round(indent),rim:round(rim),error:round(peakError),cells:49,edges,edgeIndent:round(edgeIndent),edgeRim:round(edgeRim)};
   }
   assert(W.deskRest(v.region).indices.length);
    if(s.bouquet||s.pastry||s.packet||s.cloudrail||s.darkroom||s.playhouse||s.boatlift||s.springsteps||s.horology||s.waxValley||s.shelter){
     // A pressed counter and its marker on the actual woven surface
     // follow different mesh paths. Run both before a long crossing.
     for(const key of ['mist','moss','beacon','beacon-active'])for(const held of [false,true]){
      const g=W.deskMark(key,v.region,held);
      assert(g.positions.length&&g.indices.length,'empty marking '+key);
      inspectMesh(g,'work surface '+key+' '+held,row)
     }
    }
   for(const target of v.targets){
    const sign=W.dispatchFigure(target.key,v);
    assert(W.goalFigure(sign,v.region).indices.length,'missing desk goal '+sign)
   }
   for(let i=0;i<v.postRoutes?.length;i++){
    const path=v.postRoutes[i];
    inspectMesh(W.serviceTrack(art.cells,path,v.region,i),'desk route '+i,row)
   }
   s.hand('start',310,207,4);s.hand('move',235,207,4.061);
   if(s.flowerclock){s.step(4.061,v);assert(abs(s.flick)>.03,'stationary hand')}
   s.hand('end',235,207,4.062);
   const a=s.angle;
   for(let i=0;i<120;i++)s.step(4.1+i/30,v);
   assert((s.flowerclock?abs(s.flick)<.001&&abs(s.clockAngle-W.gardenHour.start)<.001:abs(s.angle-a)>.1)&&s.spin===0&&s.hitCount===1&&!s.held);
   s.hand('start',198,201,8.11);s.hand('cancel',0,0,8.2);
   assert(!s.held&&!s.spin&&s.hitCount===1);

   s.reset(v,0)
  }
  if(art.summer?.boatlift||art.summer?.springsteps||art.summer?.horology||art.summer?.waxValley||art.summer?.shelter){
   for(const {n,run} of view.moving)run(n,0,view.state);
   view.survey=mountedParts(view,nodes,row)
  }
  if(art.summer?.packet||art.summer?.cloudrail||art.summer?.darkroom||art.summer?.playhouse){
   for(const {n,run} of view.moving)run(n,0,view.state);
   view.survey=mountedParts(view,nodes,row);
   if(art.summer.darkroom||art.summer.playhouse)paperControl(view,nodes,row);else propClearance(view,nodes,row)
  }
  camera(view,row);
  const coastline=v.region==='reedbank'||v.region==='whitesail'||W.atDesk(v.region);
  sweepMat(view,row,coastline);
  for(const t of v.targets)if(t.type!==null){
    assert.equal(t.name,W.tokenNames[v.region][t.type],stage.id+' goal uses another region’s model name');
  }
  if(v.region==='dawnvale'||v.region==='saltmirror'){
    const moving=name=>{
      const found=view.moving.find(({n})=>n.name==='Wind·'+name);
      assert(found,'missing motion '+name);return found;
    };
    const regular=JSON.stringify(view.points);
    view.reserve=422-195*568/320;view.setLens(0);
    assert(view.cam.fov>43&&view.cam.fov<60,'short screen lens');
    view.setLens(1);assert.equal(JSON.stringify(view.points),regular);view.reserve=0;row.wideView=true;
    if(v.region==='dawnvale'){
      const {n,run}=moving('破晓号 · 载着葡萄升空');
      const half=Object.fromEntries(Object.entries(v.initialGoals).map(([k,h])=>[k,h/2]));
      const state={...view.state,status:'playing',initialGoals:v.initialGoals,reduced:true,turn:0};
      const heights=[];
      for(const [turn,goals,status] of [[0,v.goals,'playing'],[1,half,'playing'],[2,{},'won'],[0,v.goals,'playing']]){
        run(n,0,{...state,turn,goals,status});heights.push(n.position.y)
      }
      assert(heights[1]>heights[0]+.4&&heights[2]>heights[1]+1&&heights[0]===heights[3],'balloon ascent and reset');
      assert(W.cellMark('root2',v.region).positions.length>W.cellMark('root1',v.region).positions.length);
      assert(W.goalFigure('roots',v.region).indices.length>0);
      row.altitudes=heights.map(round)
    }else{
      const copies=art.parts.filter(g=>g.name?.startsWith('倒影 · '));
      assert(copies.length>=18);
      for(const a of copies){
        const original=art.parts.find(g=>g.name===a.name.slice('倒影 · '.length));
        assert(original&&original.positions.length===a.positions.length&&!original.transparent,a.name);
        assert.equal(original.animate,a.animate,'reflection lost its original pose');
        for(let i=1;i<a.positions.length;i+=3)assert(abs(a.positions[i]+.262+max(-.131,original.positions[i]))<1e-5,'reflection plane');
      }
      row.reflections=copies.length;
      const film=moving('一层浅水'),material=film.n.component.material;
      film.run(film.n,0,{viewPitch:12});const side=material.alpha;
      film.run(film.n,0,{viewPitch:81});assert(side<120&&material.alpha>=230,'salt water transparency');
      const unique=new Set([material,view.glass]);
      for(const [key,name] of [['touch','交换 · 盐痕'],['fall','落子 · 盐晶']]){
        const {n,run}=moving(name),m=n.component.material;
        assert(!unique.has(m));unique.add(m);
        const state={...view.state,[key]:{id:7,cell:29},reduced:false};
        run(n,1,state);assert(n.active&&m.alpha>220);const start=n.scale.x;
        run(n,1.37,state);assert(n.active&&n.scale.x>start&&m.alpha<222&&m.alpha>0);
        assert(n.position.x===-2&&n.position.z===1&&n.position.y>0&&n.position.y<.024,'moved away from salt contact');
        run(n,2.21,state);assert(!n.active&&m.alpha===0);
        run(n,3,{...state,[key]:{id:8,cell:5},reduced:true});assert(!n.active);
      }
      assert.equal(view.glass.alpha,undefined);row.saltEvents=2;row.waterEvents=0;
      const lamp=W.goalFigure('beacons',v.region);
      assert(W.cellMark('beacon6',v.region).indices.length>lamp.indices.length&&lamp.indices.length>600);
    }
  }
  if(['atoll','kitehouse','airfield','millrace','glasshouse','whitesail','reedbank','glowwood'].includes(v.region)){
    const initial=JSON.stringify(view.points),paper=v.region==='kitehouse';
    view.reserve=422-195*568/320;view.setLens(0);
    assert(view.cam.fov>43&&view.cam.fov<60);
    view.setLens(1);assert.equal(JSON.stringify(view.points),initial);
    view.reserve=0;row.wideView=true;
    {
      // Sweep a complete return while the orbit is still off-axis.
      // Checking only the endpoints missed real cuts at 50-70% progress.
      const saved=[view.yaw,view.pitch,view.distance];
      let n=0,gap=Infinity,jump=0;
      view.studying=true;
      for(const trim of [0,422-195*568/320]){
        view.reserve=trim;
        for(const yaw of [-56,-29,0,29,56])for(const pitch of [10,32,61])for(const d of [12.5,22]){
          view.orbit(yaw,pitch,d);
          let prev;
          for(const u of [0,.28,.46,.62,.81,.999,1]){
            view.setLens(u);n++;
            for(const x of [-3.51,3.51])for(const z of [-3.51,3.51])for(const y of [0,.795]){
              const p=view.cam.worldToScreen({},vec(x,y,z));
              const pad=min(p.x,WIDTH-p.x,p.y-trim,HEIGHT-trim-p.y);
              assert(pad>1.5,'cropped '+v.region+' '+JSON.stringify({trim,yaw,pitch,d,u,x,y,z,pad}));
              gap=min(gap,pad);
            }
            const eye=view.eye.position;
            if(u===.999)prev={...eye};
            if(u===1)jump=max(jump,hypot(eye.x-prev.x,eye.y-prev.y,eye.z-prev.z));
          }
        }
      }
      assert.equal(n,420);assert(jump<.025,v.region+' camera snap '+jump);
      row[paper?'paperViews':'boardViews']={n,margin:round(gap),snap:round(jump)};
      view.reserve=0;view.orbit(...saved);view.studying=false;view.setLens(1);
      assert.equal(JSON.stringify(view.points),initial,v.region+' return mapping');
    }
    const summer=art.summer;
    if(summer?.rainlight){
      const startPoints=JSON.stringify(view.points),sail=v.region==='whitesail',reed=v.region==='reedbank';
      assert.equal(Boolean(summer.reed),reed);
      assert.equal(summer.sail,sail);
      assert.equal(summer.k,v.ordinal-1,'route ordinal');
      assert(art.parts.some(g=>g.wash==='wood')&&art.parts.some(g=>g.wash==='lake'));
      assert(art.parts.some(g=>g.wash===(sail?'main':reed?'bed':'glass')));
      assert(art.parts.some(g=>g.outside),'empty secondary view');
      assert(art.parts.every(g=>!g.outside||!['glass','wood'].includes(g.wash)));
      if(sail)assert(art.parts.every(g=>g.wash!=='lake'||!g.outside),'reflection feedback loop');
      const run=(t,keep,reduced,lamps)=>{
        const goals=Object.fromEntries(Object.entries(v.initialGoals).map(([k,n])=>[k,n*keep]));
        if(lamps!=null)goals.beacons=lamps;
        const state={...view.state,goals,initialGoals:v.initialGoals,reduced};
        for(const {n,run} of view.moving)run(n,t,state);
        const a=view.moving.map(({n})=>[n.active,n.position,n.angles,n.scale]);
        if(lamps==null)assert(abs(summer.progress-(1-keep))<1e-6);
        return JSON.stringify([a,summer.sun,summer.wet,summer.fill,summer.blossoms,summer.rise])
      };
      summer.reset(v,0);
      const initial=run(.017,1,true);
      assert.equal(run(4.891,1,true),initial,'still weather');
      const a=sail?summer.rise:summer.sun;
      run(6,.5,true);
      const b=sail?summer.rise:summer.sun;
      run(8,0,true);
      const c=sail?summer.rise:summer.sun;
      assert(c>b&&b>a,'scene follows goals');
      row.rainlight={pose:[a,b,c].map(round)};
      const count=v.initialGoals.beacons||0;
      if(sail){
       for(let left=count;left>=0;left--){
         run(9,.5,true,left);
         const active=view.moving.filter(({n})=>n.active&&n.name.startsWith('Wind·湖灯 · 灯芯 ')).length;
         assert.equal(active,count-left,'one real buoy per beacon');
         assert.deepEqual(summer.lamps,Array.from({length:count},(_,i)=>i<count-left));
       }
       row.rainlight.beacons=count
      }
      if(v.initialGoals.moss){
        const g=W.cellMark('mist',v.region);inspectMesh(g,'wet patch',row);
        assert(g.indices.length>W.goalFigure('moss',v.region).indices.length,'different puddle and target');
      }
      if(reed){
        const craft=art.parts.find(g=>g.name.includes('乌篷船')&&g.name.includes('靠岸'));
        const hull=art.parts.filter(g=>g.onDeck);
        assert(craft&&view.hullRoot&&hull.length===3&&hull.some(g=>g.wash==='wood'));
        assert(art.parts.some(g=>g.name==='沉在水下的河石'&&g.wash==='bed'));
        assert(art.parts.every(g=>!g.outside||!['lake','wood','bed'].includes(g.wash)));
        assert.equal(summer.loaded,v.initialGoals.deliveries||0);
        const aim=summer.perch;
        const aimAt=p=>({o:vec(p[0],p[1]+12,p[2]),d:vec(0,-1,0)});
        assert(summer.touch(aimAt(aim),9,false)&&summer.touches===0);
        assert(summer.touch(aimAt(aim),9,true)&&summer.touches===1);
        for(let i=0;i<49;i++)assert(!summer.touch(aimAt(art.cells[i]),9,true),'stole cell '+i);
        run(9.417,0,false);assert(summer.touchLevel>.718);
        const m=summer.moor;
        assert(summer.touch(aimAt([m.x,m.y+.37,m.z]),9.672,true)&&summer.touches===2);
        run(10.341,0,false);assert(abs(m.tug)>.174);
        const duration=summer.begin(12),follow=summer.follow(view);
        assert(duration>=2500&&follow);
        view.setLens(0);const cam=JSON.stringify(view.eye.position);
        let clearance=Infinity,prior=1,maxZ=-99;
        for(let j=0;j<=120;j++){
          const f=j/120;run(12+duration*.001*f,0,false);follow(f);
          assert(abs(view.hullRoot.position.y)<.0001&&abs(view.hullRoot.position.z)<.0001);
          if(f>.04)assert(m.z<=prior+.001,'drift on departure');
          if(m.z<-9.1)assert(Math.sin(m.a)>.938,'stern entered the shed first');
          prior=m.z;maxZ=max(maxZ,m.z);
          const co=Math.cos(m.a),si=Math.sin(m.a),p=craft.positions;
          for(let i=0;i<p.length;i+=3){
            const x=m.x+co*p[i]+si*p[i+2],z=m.z+co*p[i+2]-si*p[i];
            clearance=min(clearance,-z-3.83,hypot(x-.236,z+4.632)-.153,
                hypot(x+.69,z+9.447)-.134,hypot(x+2.93,z+9.447)-.134,
                z<-9.349&&z>-15.534?.925-abs(x+1.81):1)
          }
        }
        assert(clearance>.18,'hull clearance '+clearance);
        assert(m.z<(v.ordinal===5?-16.36:-11.8)&&maxZ>-5.5);
        assert.equal(JSON.stringify(view.eye.position),cam,'return to the approach view');
        Object.assign(row.rainlight,{duration,clearance:round(clearance),end:round(m.z),loaded:summer.loaded,touches:summer.touches});
        summer.reset(v,17);assert.equal(run(17,1,true),initial,'stale reedbank');
        assert(!summer.loaded&&!summer.touches);
        assert.equal(JSON.stringify(view.points),startPoints,'stale projection')
      }else{
      const aim=sail?[-.617,1.521,-5.532]:[-1.819,1.431,-5.667];
      const probe={o:vec(aim[0],aim[1]+12,aim[2]),d:vec(0,-1,0)};
      assert(summer.touch(probe,9,false)&&summer.touches===0);
      assert(summer.touch(probe,9,true)&&summer.touches===1);
      assert(!summer.touch({o:vec(0,12,0),d:vec(0,-1,0)},9,true),'gesture stole a centre cell');
      run(9.37,.33,false);
      assert(sail?summer.fill>.765:summer.blossoms[0]>summer.blossoms[1]);
      const dur=summer.begin(11);
      const follow=summer.follow?.(view);
      if(v.ordinal>=4)assert(dur>=1500&&follow);
      if(follow){
        view.setLens(0);
        const start=JSON.stringify(view.eye.position);
        const launch=sail&&v.ordinal===5;
        let travel=0,space=Infinity,tagged=0;
        if(launch){
          const hull=art.parts.filter(g=>g.onDeck);
          assert(view.hullRoot&&hull.length>=8);
          assert(hull.every(g=>g.wash!=='lake'&&!g.name.startsWith('湖灯 · ')));
          assert(hull.some(g=>g.wash==='wood')&&hull.some(g=>g.wash==='main'));
          tagged=hull.length;
          // Check both shared lighting seams at the sheer and at the bow.
          const skin=hull.find(g=>g.name==='白帆 · 船壳'),edges=new Map();
          for(let p=0;p<skin.positions.length;p+=3){
            const [x,y,z]=skin.positions.slice(p,p+3);
            if(abs(z-7.432)>.00001&&abs(z+10.712)>.00001)continue;
            const key=[x,y,z].map(q=>Math.round(1e5*q)).join(',');
            const item=edges.get(key)||[];
            item.push(skin.colors.slice(4*p/3,4*p/3+3));edges.set(key,item)
          }
          // At the sharp bow the top and inner face of the gunwale
          // share the same position. Match each section across sides.
          const pairs=[];
          for(const [key,v] of edges){
            assert(v.length===2||(key==='0,82200,-1071200'&&v.length===4),'unpaired seam '+key);
            const half=v.length/2;
            for(let j=0;j<half;j++)pairs.push([v[j],v[j+half]])
          }
          assert(pairs.length===84,'missing stern or bow seam');
          let jump=0;
          for(const [a,b] of pairs)for(let j=0;j<3;j++)jump=max(jump,abs(a[j]-b[j]));
          assert(jump<.006,'planking colour discontinuity '+jump);
          Object.assign(row.rainlight,{seamPoints:pairs.length,jump:round(jump)})
        }
        for(let j=0;j<=60;j++){
          const t=j/60;
          run(11+dur*.001*t,0,false);
          follow(t);
          if(!launch)continue;
          const z=view.hullRoot.position.z;
          assert(abs(z+(summer.way||0))<.0001);
          assert(-z>=travel,'hull reversed during launch');travel=-z;
          for(const {n} of view.moving)if(n.name.startsWith('Wind·湖灯 · 浮标 ')){
             const spacing=abs(n.position.x)-.591;
             const g=art.parts.find(g=>g.name==='白帆 · 船壳');
             for(let p=0;p<g.positions.length;p+=3){
               if(abs(g.positions[p+2]+z-n.position.z)<.96)space=min(space,spacing-abs(g.positions[p]))
             }
          }
        }
        if(launch){
           assert(travel>8.24&&space>.37,'buoy clearance '+space);
           Object.assign(row.rainlight,{travel:round(travel),space:round(space),tagged})
        }
        assert.equal(JSON.stringify(view.eye.position),start,'orbit not restored')
      }
      run(11+dur*.001,0,false);
      if(v.ordinal===5)assert(sail?summer.rise>.999&&summer.fill>.999:summer.blossoms.every(a=>a>=.999)&&summer.wet<.106);
      summer.reset(v,16);assert.equal(run(16,1,true),initial,'stale wind or lamp after replay');
      if(view.hullRoot)assert(abs(view.hullRoot.position.z)<1e-5);
      view.setLens(1);
      assert.equal(JSON.stringify(view.points),startPoints,'stale projection');
      row.rainlight.duration=dur;
      }
    }
    else if(summer?.grove){
      const a=summer,soil=art.parts.find(g=>g.soil),b=a.prints;
      assert(soil&&soil.positions.length===49*49*3&&soil.uvs.length===49*49*2);
      assert.equal(a.k,v.ordinal-1);
      const pos=new Float32Array(soil.positions),col=new Float32Array(soil.colors);
      const fresh=JSON.stringify(view.points),home=Array.from(pos);
      for(const [x,y,z] of view.cells){
        const offset=3*((z+4)*6*49+(x+4)*6);
        assert.equal(pos[offset+1],y,'original terrain datum');
        for(const accepted of [true,false]){
          b.press(x,z,1);b.press(x+.29,z+.05,1.1);
          assert(b.apply(soil,pos,col,1.19)&&b.depth>.039&&b.held,'moss displacement');
          b.lift(1.2,accepted);
          const moving=b.apply(soil,pos,col,1.248);
          assert(moving&&!b.held,'gentle release');
          assert(!b.apply(soil,pos,col,1.9)&&!b.depth&&pos.every((n,i)=>n===home[i]),'uncleared dent');
          b.clear()
        }
      }
      const [x,y,z]=a.beckon;
      const location=view.cam.camera.worldToScreen({},vec(x,y,z));
      const heightInShortPortrait=location.y-422+195*568/320;
      const safe=Math.min(location.x,390-location.x,heightInShortPortrait,195*568/160-heightInShortPortrait);
      if(safe<33)report(row,'glowTouch',{location,safe});
      row.lampMargin=round(safe);
      const bits=()=>[0,1,2].reduce((p,i)=>a.wick(i)?p|(1<<i):p,0);
      a.reset(v,0);a.step(0,v);
      const from=bits();a.step(.5,{...v,goals:{type0:0,moss:0,beacons:0,deliveries:0}});
      const to=bits(),statesOfLights=[0,1,0,7,4,7];
      assert.equal(from,statesOfLights[v.ordinal-1]);
      assert.equal(to,statesOfLights[v.ordinal]);
      row.lights=[from,to];
      const ray={o:{x,y:y+7,z},d:{x:0,y:-1,z:0}};
      a.reset(v,0);assert(a.touch(ray,.5,false));assert.equal(a.hitCount,0);
      a.touch(ray,.5,true);a.touch(ray,.56,true);assert.equal(a.hitCount,1);
      assert(!a.touch({...ray,o:{x:x+3,y:3,z}},1,true));assert.equal(a.hitCount,1);
      const states=JSON.stringify(v);
      for(const k of ['deliveries','moss','beacons']){
       for(let j=0;j<=(v.initialGoals[k]||0);j++){
         a.step(2+j,{...v,goals:{...v.goals,[k]:(v.initialGoals[k]||0)-j}});
         assert.equal(a[{moss:'soaked',beacons:'lamps',deliveries:'sent'}[k]],j)
       }
      }
      a.step(14,{...v,goals:{moss:0,beacons:0,deliveries:0}});
      const left=view.moving.find(r=>r.n.name==='Wind·左扉');
      const right=view.moving.find(r=>r.n.name==='Wind·右扉');
      assert(left&&right,'missing moving panels');
      const test=t=>{for(const {n,run} of [left,right])run(n,t,view.state);return a.open};
      assert.equal(test(14),0);
      assert(a.begin(15)>2100);
      assert.equal(test(18),v.ordinal===5?1:0);
      if(v.ordinal===5)assert(Math.abs(right.n.angles.y)>72&&right.n.angles.y===-left.n.angles.y,'two doors');
      a.reset(v,21);
      assert(!test(21)&&a.sent===0&&a.lamps===0&&a.soaked===0&&a.hitCount===0);
      a.reduced=true;b.press(2,2,22);b.apply(soil,pos,col,22);
      assert.equal(b.depth,0);b.lift(22);assert(!b.apply(soil,pos,col,22));
      a.reduced=false;a.reset(v,24);
      assert.equal(JSON.stringify(view.points),fresh);
      assert.equal(JSON.stringify(v),states);
      row.grove={contacts:98,doors:v.ordinal===5,trigger:1};
    }
    else if(summer){
      const air=v.region==='airfield',key=air?'信天翁 · 双翼邮机':'老水轮 · 十六片木叶';
      const obj=view.moving.find(({n})=>n.name==='Wind·'+key);
      assert(obj&&summer[air?'air':'stream'],key);
      const checkpoints=keep=>{
        const goals=Object.fromEntries(Object.entries(v.initialGoals).map(([k,h])=>[k,h*keep]));
        const state={...view.state,initialGoals:v.initialGoals,goals,reduced:true,hit:0,pulse:0};
        const pose=t=>{
          obj.run(obj.n,t,state);
          return [obj.n.position,obj.n.angles,air?summer.progress:summer.work]
        };
        const p=pose(.25);
        assert.deepEqual(pose(7.2),p,'reduced motion must hold');
        assert(abs(p[2]-(1-keep))<1e-6,'local goal progress');
        if(air)assert(abs(p[0].y+.006)<1e-5,'tyre contact');
        else assert(hypot(p[0].x+.923,p[0].y-1.322,p[0].z+7.733)<1e-5,'fixed axle');
        return p
      };
      const a=checkpoints(1),b=checkpoints(.5),c=checkpoints(0);
      assert.deepEqual(checkpoints(1),a,'reset goal pose');
      const axis=p=>air?p[0].z:p[1].z;
      assert(axis(a)<axis(b)&&axis(b)<axis(c),key+' advances with goals');
      row.workPose=[a,b,c].map(p=>round(axis(p)))
      if(air){
       const prop=view.moving.find(({n})=>n.name==='Wind·两片桨叶');
       let gap=1e4,head=1e4,foot=1e4,checks=0;
       const cut=422-195*568/320;
       for(let i=0;i<=10;i++){
        checkpoints(1-i/10);
        const yaw=summer.yaw,cs=Math.cos(yaw),sn=Math.sin(yaw);
        function inspect(part,offset,spin){
         const xyz=part.n.component.mesh.geometry.positions;
         const f=Math.cos(spin),g=Math.sin(spin);
         for(let k=0;k<xyz.length;k+=3){
          const x=xyz[k]*f-xyz[k+1]*g,y=xyz[k]*g+xyz[k+1]*f,z=xyz[k+2];
          const p=view.cam.camera.worldToScreen({},vec(offset[0]+x*cs+z*sn,offset[1]+y,offset[2]+z*cs-x*sn));
          const v=844-p.y;
          head=min(head,v-cut);foot=min(foot,263-v);
          gap=min(gap,hypot(p.x-38,v-cut-44),hypot(p.x-349,v-cut-44));
          checks++
         }
        }
        inspect(obj,summer.position,0);
        for(let j=0;j<8;j++)inspect(prop,summer.hub,PI*j/8);
       }
       assert(head>5&&foot>6&&gap>33,'wing crop or obscured button '+[head,foot,gap]);
       row.wing={checks,head:round(head),foot:round(foot),gap:round(gap)};
       checkpoints(1)
      }
      if(air&&v.number===198){
       const mk={...view.state,status:'won',initialGoals:v.initialGoals,goals:{},reduced:false};
       summer.reset(v,0);const dt=summer.begin(0);
       assert(dt>1800&&dt<4600);obj.run(obj.n,dt*.001,mk);
       assert(obj.n.position.y>5,'plane failed to take off');
       summer.reset(v,9);checkpoints(1);
       assert.equal(obj.n.position.y,-.006);
       assert(!summer.lift&&summer.progress===0,'stale replay after flight');
       row.flightReset=true
      }
      if(!air&&v.postRoutes?.length){
       const props=view.moving.filter(({n})=>/^Wind·(叶舟 ·|船头分开的水纹|回信 ·)/.test(n.name));
       const paths=v.postRoutes;
       const lights=['小廊','阁楼'];
       const pose=(t,docked,reduced=false)=>{
        for(const {n,run} of props)run(n,t,{...view.state,reduced,docked});
        return props.filter(a=>a.n.active).map(a=>a.n.name)
       };
       summer.reset(v,0);
       const none=paths.map(()=>false),all=paths.map(()=>true);
       assert.deepEqual(pose(0,none),[]);
       for(let j=0;j<paths.length;j++){
        const flags=paths.map((_,i)=>j===i);
        const active=pose(3*j+1,flags,true);
        assert(active.includes('Wind·叶舟 · 寄往下游 '+j));
        assert(active.includes('Wind·船头分开的水纹 '+j));
        assert(active.includes('Wind·回信 · 窗灯 '+lights[j]));
        const p=summer.moored[j],x=paths[j][paths[j].length-1]%7-3;
        assert(p.active&&abs(p.x-x*.793)<.08&&abs(p.z-4)<.16,'unrelated landing');
        assert.deepEqual(pose(3*j+2,none),[])
       }
       pose(8,all);pose(9,all);
       const length=summer.begin(9);assert(length>1500);
       pose(9+length/1000,all);
       assert(summer.moored.every(p=>!p.active&&p.z>10),'mail held on last frame');
       summer.reset(v,13);
       assert.deepEqual(pose(13,none),[]);
       row.letters=paths.length
      }
    }
    const lanes=v.postRoutes||[];
    for(const [j,path] of lanes.entries()){
     const track=W.serviceTrack(view.cells,path,v.region,j);
     assert(track?.indices?.length>0);inspectMesh(track,'lane '+j,row);
     if(summer){
       // The delivery here is the physical travelling piece itself. Its
       // route must disappear only once the satchel or leaf has arrived.
       assert(path.length>1&&new Set(path).size===path.length,'unbroken independent path');
       const node={active:false};
       view.tracks=[{lane:path,node}];
       for(const k of [...path.keys(),-1,0]){
         const board=Array(49);
         if(k>=0)board[path[k]]={post:'cart'};
         view.showRoutes(board);
         assert.equal(node.active,k>=0,'delivery lane visibility');
         assert.equal(view.state.travel[0],k<0?1:k/(path.length-1));
         assert.equal(view.state.docked[0],k<0)
       }
       view.tracks=null;
       inspectMesh(W.servicePiece({post:'cart'},v.region),v.region+' delivery',row);
       (row.tracks??=[]).push([j,path.length]);
       continue
     }
     const name=paper?(j?'向东的纸飞机':'向西的纸飞机'):(v.number===187?'归航的红帆':'白沙风筝 · 带走一封信');
     const found=view.moving.find(({n})=>n.name==='Wind·'+name);
     assert(found,'missing scene delivery '+name);
     const {n,run}=found;
     const snapshot=at=>{
      const travel=lanes.map((_,i)=>i===j?at:0);
      const state={...view.state,travel,reduced:true};
      run(n,1.2,state);const p={...n.position};run(n,12.9,state);
      assert.deepEqual({...n.position},p,'reduced-motion position');return p
     };
     const a=snapshot(0),b=snapshot(.5),c=snapshot(1);
     assert.deepEqual(a,snapshot(0),'new board / fresh route');
     if(paper)assert(a.z>b.z&&b.z>c.z,'window');
     else if(v.number===187)assert(a.x>b.x&&b.x>c.x,'sail home');
     else assert(a.y<b.y&&b.y<c.y,'kite rise');
     inspectMesh(W.servicePiece({post:'cart'},v.region),name,row);
     (row.tracks??=[]).push([j,path.length])
    }
    if(v.initialGoals.parcels)assert(W.servicePiece({post:'box',layers:2},v.region).indices.length>W.servicePiece({post:'box',layers:1},v.region).indices.length);
    if(!paper&&v.initialGoals.moss)assert(W.cellMark('mist',v.region).positions.length>0);
  }
  if(v.region==='cliffmarket'||v.region==='bluegrotto'){
    const market=v.region==='cliffmarket',find=name=>{
      const record=view.moving.find(o=>o.n.name==='Wind·'+name);
      assert(record,'missing '+name);return record
    };
    const initial=JSON.stringify(view.points);
    view.reserve=422-195*568/320;view.setLens(0);
    assert(view.cam.fov>43&&view.cam.fov<60,'short phone lens');
    view.setLens(1);assert.equal(JSON.stringify(view.points),initial);view.reserve=0;row.wideView=true;
    const lanes=v.postRoutes||[];
    for(const [l,path]of lanes.entries()){
     const track=W.serviceTrack(view.cells,path,v.region,l);
     assert(track?.indices?.length>0);
     inspectMesh(track,'track '+l,row);
     const name=market?(l?'去往西岸的吊篮':'去往东岸的吊篮'):'星火号 · 向洞口靠岸';
     const {n,run}=find(name);
     const pose=at=>{
      const travel=lanes.map((_,i)=>i===l?at:0);
      run(n,11.5,{travel,reduced:true});const p=n.position;
      run(n,21.5,{travel,reduced:true});assert.deepEqual(n.position,p);
      return {...p}
     };
     const a=pose(0),b=pose(.5),c=pose(1);
     assert.deepEqual(a,pose(0),'no stale cargo after reset');
     if(market)assert(l?a.x>b.x&&b.x>c.x:a.x<b.x&&b.x<c.x,'cable direction');
     else assert(a.z>b.z&&b.z>c.z,'skiff going away');
     const token=W.servicePiece({post:'cart',blue:l===1},v.region);
     inspectMesh(token,name,row);
     (row.tracks??=[]).push([l,path.length])
    }
    if(market){
     if(lanes.length===2){
       assert.equal(W.boatGoal(v),'deliveriesPair');
       for(const [i,k]of ['deliveriesBlue','deliveries'].entries()){
         const after=v.board.map((t,j)=>lanes[i].includes(j)&&t?.post==='cart'?null:t);
         assert.equal(W.boatGoal(v,{after}),k)
       }
     }
     if(v.initialGoals.parcels)assert(W.servicePiece({post:'box',layers:2},v.region).indices.length>W.servicePiece({post:'box',layers:1},v.region).indices.length)
    }else{
     const amount=v.initialGoals.beacons||0;
     if(amount)for(const left of [amount,amount-1,0,amount]){
       let lit=0;
       for(let j=1;j<=4;j++){
         const state={goals:{beacons:left},initialGoals:v.initialGoals,reduced:true};
         const a=find('星灯 '+j),b=find('未点燃的灯 '+j);
         a.run(a.n,2,state);b.run(b.n,2,state);
         assert.equal(a.n.active,!b.n.active);if(a.n.active)lit++
       }
       assert.equal(lit,amount-left,'one star per illuminated beacon')
     }
     const shared=view.glass.alpha;
     for(const [key,name]of [['touch','交换 · 蓝光涟漪'],['fall','落子 · 蓝光涟漪']]){
      const {n,run}=find(name),state={[key]:{id:7,cell:37},reduced:false};
      run(n,1,state);const start=n.scale.x;
      assert(n.active&&n.component.material.alpha>209&&n.position.x===-1&&n.position.z===2);
      run(n,1.319,state);assert(n.active&&n.scale.x>start);
      run(n,2.5,state);assert(!n.active);
      run(n,3,{[key]:{id:8,cell:5},reduced:true});assert(!n.active)
     }
     assert.equal(view.glass.alpha,shared);row.waterEvents=2
    }
  }
  if(v.region==='riverlight'){
    const flashes=view.moving.filter(k=>k.n.name.startsWith('Wind·祭典礼花'));
    assert.equal(flashes.length,3);
    const materials=new Set([view.glass]);
    for(const {n,run} of flashes){
      const m=n.component.material;assert(!materials.has(m));materials.add(m);
      let peak=0,tail=false;
      for(let j=0;j<=120;j++){
        run(n,j/20,view.state);
        if(n.active)peak=max(peak,m.alpha);
        if(peak>235&&m.alpha<11&&m.alpha>0)tail=true;
      }
      assert(!n.active&&tail&&m.alpha===0,'independent smooth fade');
    }
    assert.equal(view.glass.alpha,undefined);
    const regular=JSON.stringify(view.points);
    view.reserve=422-195*568/320;view.setLens(0);
    assert(view.cam.fov>43&&view.cam.fov<60);
    view.setLens(1);assert.equal(JSON.stringify(view.points),regular);
    view.reserve=0;row.fadeChecks=flashes.length;row.wideView=true;
  }
  assert(art.parts.some(g=>g.positions?.length&&!g.animate&&!g.transparent),'no static opaque meshes');
  surfaces(view,row);
  row.moving=view.moving.length;totals.movingParts+=row.moving;
  for(const {n,run} of view.moving){
    for(const [t,status,pulse] of [[0,'playing',0],[2.731,'playing',1],[17.09,'won',.4]]){
      try{run(n,t,{...view.state,status,pulse,hit:1,combo:3,phase:.7,lastCell:19,turn:5});totals.transformsChecked++}
      catch(e){report(row,'motion',{name:n.name,t,error:String(e)});break}
    }
  }
  const makeGem=W.gem;
  let calls=0;
  try{
    W.gem=(k,variant,region)=>{
      assert.equal(region,v.region,'scene used a different or fallback piece set');
      calls++;return makeGem(k,variant,region);
    };
    view.sync(v.board);view.trims(v);
  } finally { W.gem=makeGem }
  assert(calls>0,'scene skipped its local token builder');row.regionGemCalls=calls;
  assert.equal(view.tokens.size,49,'initial tokens');
  for(const [i,t] of v.board.entries()){
    const ref=view.tokens.get(t.id),n=ref.n,base=n.position,p=n.component.mesh.geometry.positions;
    let y=Infinity;for(let k=1;k<p.length;k+=3)y=min(y,p[k]);
    const [x0,y0,z0]=view.cells[i];
    // On Postwood the cart rests on the rails, 9.5 cm above the boards.
    const support=t.post==='cart'?(['canal','riverlight','bluegrotto','atoll','millrace','glasshouse','whitesail','reedbank','glowwood','kilnyard','starcape','bakehouse','flowercart','cloudrail','steamer','darkroom','playhouse','boatlift','springsteps','flowerclock','firclock','beegarden','dyebrook','bambooyard','elephantbend'].includes(stage.region)?.018:.095):0;
    if(support)assert((v.postRoutes||[v.postRoute]).some(l=>l.includes(i)),'missing support under delivery');
    if(!n.active||max(abs(base.x-x0),abs(base.y+y-y0-support),abs(base.z-z0))>.00001)report(row,'tokenBase',{i,base,y});
    totals.tokens++;
  }
  // Inspect each rigid sculpture in the low lens from the real vertices.
  // A photographed piece must stay on its support throughout the arc, in
  // its own cell, and return to its original position exactly once.
  const settled=JSON.stringify(view.points);
  const poses=()=>JSON.stringify([...view.tokens.values()].map(r=>[r.n.position,r.n.angles,r.n.scale]));
  const home=poses();let count=0,worst=0,extent=0;
  view.studying=true;
  for(const lens of [.698,.512,.269,0]){
    view.setLens(lens);
    for(const [i,entry] of v.board.entries()){
      const ref=view.tokens.get(entry.id),n=ref.n,angle=n.angles.x*PI/180;
      const size=n.scale.x;
      assert(size>=.3989&&size<=1&&n.scale.y===size&&n.scale.z===size);
      if(!['flowerclock','firclock','beegarden','dyebrook','bambooyard','elephantbend'].includes(stage.region))assert.equal(size,1);
      if(entry.post||entry.special){assert(!angle);assert(abs(n.position.y-ref.y)<.00001);continue}
      if(!lens){count++;assert(angle>0)}
      const s=Math.sin(angle),c=Math.cos(angle),p=n.component.mesh.geometry.positions;
      let base=Infinity,zmax=0;
      for(let j=0;j<p.length;j+=3){
        base=min(base,n.position.y-ref.y+size*(p[j+1]*c-p[j+2]*s));
        zmax=max(zmax,abs(n.position.z-ref.z+size*(p[j+1]*s+p[j+2]*c)))
      }
      worst=max(worst,abs(base));extent=max(extent,zmax);
    }
  }
  const still=poses();view.orbit(41,35,17);assert.equal(poses(),still,'orbit moves scenery pieces');
  view.setLens(1);view.studying=false;assert.equal(poses(),home,'piece drift after camera return');
  assert.equal(JSON.stringify(view.points),settled,'input drift');
  assert(worst<.00001&&extent<.478&&count>0,'support '+worst+' extent '+extent+' pieces '+count);
  row.sculptures={count,baseError:round(worst),halfDepth:round(extent)};
  if(v.region==='bakehouse'){
   // The next order keeps the shovel, not an intervening curtain.
   // Compare the two actual endpoint transforms plus the loaf supports.
   const bar=view.moving.find(({n})=>n.name==='Wind·出炉 · 榉木铲');
   assert(bar,'missing oven peel');
   const oven=view.art.summer,saved=oven.transfer;
   oven.transfer=1;bar.run(bar.n,4.76,view.state);
   const {x,y,z}=bar.n.position,angle=bar.n.angles.y*PI/180;
   const seats=[-1,0,1].map(i=>[x+.81*i*Math.cos(angle)+.287*Math.sin(angle),
    y+.329,z-.81*i*Math.sin(angle)+.287*Math.cos(angle)]);
   const gap=max(...seats.map((p,j)=>hypot(...p.map((v,i)=>v-oven.takeSlice(j-1,.89,0)[i]))));
   assert(gap<1e-5,'unseated loaf at handoff '+gap);
   row.peel=[x,y,z,angle,...seats.flat()].map(round);
   oven.transfer=saved;bar.run(bar.n,0,view.state)
  }
  row.feed=screen({W,Wind,v,view,witness:samples[index]});
  row.feedNarrow=screen({W,Wind,v,view,witness:samples[index],inset:422-195*568/320});
  // Check the live obstacle factory, not only the rules. The ring remains
  // rooted at its cell, loses exactly one bead per hit and leaves no last
  // mesh behind after it rings. Reuse the same renderer as an actual turn.
  if(v.regionPieces?.length){
    for(const t of v.regionPieces){
      if(!Number.isInteger(t.hits)||t.done)continue;
      assert(t.hits>=1&&t.hits<=5,'unknown length chime');
      const one={roots:[],moss:[],beaconTarget:null};
      const expected=view.cells[t.index];
      let vertices=0;
      totals.bellCounts[t.hits]=(totals.bellCounts[t.hits]||0)+1;
      for(let progress=0;progress<=t.hits;progress++){
        const left=t.hits-progress;
        view.trims({...one,regionPieces:[{...t,progress,done:left===0}]});
        const live=view.ornaments.filter(n=>n.active);
        assert.equal(live.length,Number(left>0),'orphan or missing bell');
        if(left){
         const n=live[0],m=n.component.mesh;
         assert.equal(m,view.meshes.get('bell'+left),'wrong suffix');
         const vtx=m.geometry.positions.length;
         if(vertices)assert(vtx<vertices,'no physical change between strikes');
         vertices=vtx;
         assert(max(...['x','y','z'].map((d,k)=>abs(n.position[d]-expected[k])))<.00001,'moved chime');
        }
        totals.bellChecks++;
      }
    }
  }
  view.dispose();
  totals.stages++;
}
// Cloud workers bound each invocation to a contiguous inclusive range.
 // Normal invocation still validates the complete catalog on its own.
assert.equal(Wind.catalog.length,285,'wrong campaign length');
const span=process.argv.slice(2);
assert(span.length===0||span.length===2);
const [first,last]=span.length?span.map(Number):[19,Wind.catalog.length+18];
assert(Number.isInteger(first)&&Number.isInteger(last)&&first>=19&&last>=first&&last<=Wind.catalog.length+18);
const count=last-first+1;
for(const [i,s] of Wind.catalog.entries()){
  if(i+19<first||i+19>last)continue;
  try{check(s,i)}
  catch(e){report({id:s.id},'stage',String(e.stack||e).split('\n').slice(0,5))}
}
if(totals.stages!==count||totals.cells!==count*49||totals.tokens!==count*49||totals.centreHits!==count*49||totals.cornerHits!==count*196)
  report({id:'all'},'coverage',{first,last,count,expectedCells:count*49});
for(const key of ['minTouch','minSignedHeight','maxSignedHeight','maxNearestGap','maxStep','maxXZ'])totals[key]=round(totals[key]);
console.log(JSON.stringify(totals));

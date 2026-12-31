import {MeshRenderer,Node,Vec3,isValid} from 'cc';
import {GardenMesh,glow,mesh,roll,sparkle,tau,vertex,type Geo} from '../region/GardenMesh';
import {reducedMotion} from '../ui/UiPrefs';

const {cos,sin,hypot,min,max}=Math;
// Local vertices of the two original water faces in env_beach_tide_pools_v22.
// Keep both stone banks and all the existing material outside these faces.
export const pools=[
 {x:3.547512,y:.008132,z:6.254033,p:[[.3675,0],[.3709,.2141],[.2021,.3499],[0,.3434],[-.184,.3183],[-.3711,.2141],[-.4044,0],[-.2973,-.1717],[-.184,-.3183],[0,-.4285],[.2021,-.3499],[.2973,-.1717]]},
 {x:.348334,y:.01389,z:8.192437,p:[[.475,0],[.3507,.2026],[.2188,.379],[0,.5078],[-.2374,.4114],[-.3505,.2026],[-.4374,0],[-.4395,-.2536],[-.2374,-.4112],[0,-.4046],[.2188,-.3787],[.4397,-.2536]]}
];
type Pool=typeof pools[number];
export function poolMargin(q:Pool,x:number,z:number){
 let d=1;
 for(let j=0;j<12;j++){
  const a=q.p[j],b=q.p[(j+1)%12],u=b[0]-a[0],v=b[1]-a[1];
  d=min(d,(u*(z-q.z-a[1])-v*(x-q.x-a[0]))/hypot(u,v));
 }
 return d;
}
function shallows(g:Geo,lit:Geo,q:Pool,id:number){
 const random=roll(289+id),steps=48,cp=g.positions.length/3;
 const radii=[0,.264,.53,.764,.865,.927,.976,.999];
 const tints=[0x286f78,0x348481,0x50a8a1,0x80c7b8,0xaadac2,0xcbdab5,0x85b7a5,0x517f77];
 for(let j=0;j<radii.length;j++)for(let i=0;i<steps;i++){
  const k=i>>2,d=(i%4)/4,a=q.p[k],b=q.p[(k+1)%12],angle=i*tau/steps;
  const radius=radii[j]*(1+((j===7||j===6)?0:.032*sin(3.0*angle-j+id)));
  const x=(a[0]*(1-d)+d*b[0])*radius,z=(a[1]*(1-d)+d*b[1])*radius;
  const light=1+.057*cos(angle*4+.4*j)+.075*sin(angle*2-.56*j)-.084*x+.057*z;
  const u=vertex(g,q.x+x,q.y+.00255+.00046*radius,q.z+z,tints[j],light);
  if(j){
   const v=cp+j*steps+(i+1)%steps;
   g.indices.push(u-steps,v-steps,v,u-steps,v,u);
  }
 }
 // Soft shallows under the single water plane. Keep all sparkles inside
 // the real shoreline even when viewed almost edge on from the pier.
 for(let j=0;j<20;j++){
  const a=tau*random(),r=.08+.178*random();
  const x=q.x+r*cos(a),z=q.z+r*sin(a);
  const k=min(.078,poolMargin(q,x,z)-.012);
  if(k>.018)glow(lit,x,q.y+.0033,z,k,k*(.31+.42*random()),j%3?0xf3ffdd:0x053e61,.34);
 }
 for(let i=0;i<5;i++){
  const x=q.x-.181+.111*i,z=q.z+.132*sin(i*3.82)+.019;
  sparkle(lit,x,q.y+.004,z,.036+.022*random(),.011+random()*.017,0xfafff7,.82);
 }
}
// The front travels from the wet sole towards the pool centre. Each
// half-plane limits a whole arc, including the points between its vertices.
const span=1.16;
export function shoreFront(q:Pool,x:number,z:number){
 const angle=Math.atan2(q.z-z,q.x-x);
 let reach=.321;
 for(let j=0;j<q.p.length;j++){
  const a=q.p[j],b=q.p[(j+1)%q.p.length],u=b[0]-a[0],v=b[1]-a[1];
  const outward=Math.atan2(-u,v),offset=outward-angle;
  const sep=Math.abs(Math.atan2(sin(offset),cos(offset)));
  const approach=cos(max(0,sep-span));
  if(approach<=0)continue;
  const room=(u*(z-q.z-a[1])-v*(x-q.x-a[0]))/hypot(u,v);
  reach=min(reach,(room-.004)/approach);
 }
 return {angle,reach:max(0,reach)};
}
function ripple(g:Geo){
 for(let j=0;j<2;j++){
  const n=32;
  for(let i=0;i<=n;i++){
   const a=(2*i/n-1)*span,taper=Math.pow(max(0,cos(a*1.354)),.55);
   const peak=taper*(.79+.21*cos(6*a+2.3*j));
   for(let d=0;d<3;d++){
    const r=(.98-.36*j)-(.086-.012*j)*d+.012*sin(4*a+j);
    const m=vertex(g,r*cos(a),.00015*d,r*sin(a),j?0xcafff0:0xfaffed,1,d===1?.98*peak:0);
    if(i&&d)g.indices.push(m-4,m-3,m,m,m,m-1,m-4);
   }
  }
 }
 for(const a of [-.72,.19,.68])
  sparkle(g,.803*cos(a),.00055,.803*sin(a),.097,.084,0xfffdea,.95);
}

/** Add light and heel ripples only while the imported water itself is
 * visible. No extra timer, texture, collider, camera or global listener. */
export class ShorePools extends GardenMesh {
 private boots:Node[]=[];
 private traveller:Node|null=null;
 private contact=[-1,-1];
 private spot=new Vec3();
 private heel=new Vec3(0,.0006,.09065);
 private toe=new Vec3(0,.1428,.01954);
 private rings:Node[];
 private glints:Node;
 private when=[-1,-1];
 private radius=[0,0];
 private still=false;
 constructor(world:Node,private source:MeshRenderer){
  super(world,'岸边两汪浅水');
  try{
   const surface=mesh(),lit=mesh(),trace=mesh();
   pools.forEach((q,i)=>shallows(surface,lit,q,i));
   ripple(trace);this.group.layer=source.node.layer;
   this.paint('潮池·石底',surface,[.97,1,.995],[.31,.49,.69]);
   this.glints=this.paint('潮池·碎光',lit,[1,.997,.94],[.68,.76,1],1,3).node;
   const wave=this.paint('潮池·足音',trace,[1.09,1.06,1],[.72,.87,1],1,4);
   this.rings=[wave.node,this.attach('潮池·足音·二',trace,wave.mat,4)];
   this.load();this.group.active=false;
  }catch(e){this.dispose();throw e}
 }
 private wet(q:Pool,shoe:Node,end:Vec3){
  Vec3.transformMat4(this.spot,end,shoe.worldMatrix);
  const v=this.spot;
  return v.y>=q.y-.074&&v.y<=q.y+.036&&poolMargin(q,v.x,v.z)>.009;
 }
 private touch(shoe:Node,k:number){
  for(let j=0;j<pools.length;j++){
   const q=pools[j];
   if(!this.wet(q,shoe,this.heel)&&!this.wet(q,shoe,this.toe))continue;
   if(this.contact[k]!==j&&this.t-this.when[k]>.32){
    let x=this.spot.x,z=this.spot.z;
    // Start at the wet end of the sole. Only the inner part of the shoe
    // can displace water at a shallow edge.
    if(poolMargin(q,x,z)<.087){x+=.138*(q.x-x);z+=.138*(q.z-z)}
    const v=shoreFront(q,x,z);
    this.radius[k]=v.reach;
    this.rings[k].setRotationFromEuler(0,-v.angle*180/Math.PI,0);
    this.rings[k].setPosition(x,q.y+.0065,z);this.when[k]=this.t;
   }
   this.contact[k]=j;return;
  }
  this.contact[k]=-1;
 }
 advance(dt:number,actor:Node|undefined,visible:boolean){
  if(!isValid(this.group,true))return;
  const show=visible&&isValid(this.source,true)&&this.source.enabledInHierarchy&&this.source.node.layer===this.group.layer;
  if(!show){if(this.group.active){this.group.active=false;this.when.fill(-1);this.contact.fill(-1)}return}
  if(!this.group.active){this.still=reducedMotion();this.group.active=true;}
  if(actor?.isValid&&actor!==this.traveller){
   this.traveller=actor;this.boots.length=0;this.contact.fill(-1);this.when.fill(-1);
   actor.walk(b=>{if((b.name==='foot.L'||b.name==='foot.R')&&b.parent?.name.startsWith('shin.'))this.boots.push(b)});
  }
  if(!this.still&&actor?.isValid&&actor.activeInHierarchy&&this.boots.length===2){
   const p=actor.worldPosition;
   if(p.x>-.66&&p.x<4.66&&p.z>5.2&&p.z<9.26){
    for(let k=0;k<2;k++)if(this.boots[k]?.activeInHierarchy)this.touch(this.boots[k],k);
   }else this.contact.fill(-1);
  }
  this.tick(dt);
 }
 protected drift(t:number){
  for(let k=0;k<2;k++){
   const ring=this.rings[k],u=(t-this.when[k])/.806;
   ring.active=!this.still&&this.radius[k]>0&&u>=0&&u<1;
   if(!ring.active)continue;
   const s=this.radius[k]*(.14+.86*(1-(1-u)**2));
   ring.setScale(s,1,s);
   // Sink at the meniscus, then hide even when the camera leaves mid-step.
   const p=ring.position;
   ring.setPosition(p.x,(p.z<7.24?pools[0]:pools[1]).y+.0065-.0062*Math.pow(u,4),p.z);
  }
  const f=this.still?0:t;
  this.glints.setPosition(.006*sin(1.55*f),0,.007*sin(1.16*f+.81));
 }
}

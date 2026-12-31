import {Director,Material,Mesh,MeshRenderer,Node,Vec3,director,gfx,isValid,utils} from 'cc';
import {getGlobalWind,globalWindRevision} from '../render/GlobalWind';

type Root={x:number;y:number;z:number;h:number};
type Patch={x:number;z:number;phase:number;start:number;end:number};
const tau=2*Math.PI;

/** Only the coast light atlas, surface 92. xatlas splits vertices at UV
 * seams, but these trihedral rushes retain identical corner positions:
 * (a,tip,b), (b,tip,c), (tip,a,c), with three level roots. Require the
 * whole known population before touching the caller's index buffer. */
function split(p:number[],idx:number[]){
 if(p.length!==45308*3||idx.length!==26748*3)return null;
 const same=(a:number,b:number)=>p[a]===p[b]&&p[a+1]===p[b+1]&&p[a+2]===p[b+2];
 const keep:number[]=[],clumps:Root[][]=[];
 let last:Root|undefined,count=0;
 for(let i=0;i<idx.length;i+=9){
  const a=3*idx[i],tip=3*idx[i+1],b=3*idx[i+2],c=3*idx[i+5],y=p[a+1],h=p[tip+1]-y;
  if(h>.16&&h<.67&&p[b+1]===y&&p[c+1]===y&&same(b,3*idx[i+3])&&same(tip,3*idx[i+4])&&
     same(tip,3*idx[i+6])&&same(a,3*idx[i+7])&&same(c,3*idx[i+8])&&Math.hypot(p[a]-p[b],p[a+2]-p[b+2])<.055){
   const x=(p[a]+p[b]+p[c])/3,z=(p[a+2]+p[b+2]+p[c+2])/3;
   if(!last||last.y!==y||Math.hypot(x-last.x,z-last.z)>.35)clumps.push([]);
   last={x,y,z,h};clumps[clumps.length-1].push(last);count++;
  }else for(let j=0;j<9;j++)keep.push(idx[i+j]);
 }
 if(count!==1680||clumps.length!==130||clumps.some(c=>c.length!==11&&c.length!==16))return null;
 return {keep,clumps};
}

/** Adjacent surface 91 has the same identity basis. Resolve the actual
 * sloped turf, as the old clump roots were buried by varying amounts. */
function terrain(mesh?:Mesh){
 const p=mesh?.readAttribute(0,gfx.AttributeName.ATTR_POSITION),idx=mesh?.readIndices(0);
 if(!(p instanceof Float32Array)||!idx||p.length!==2741*3||idx.length!==4312*3)return null;
 const bins=new Map<number,number[]>();
 for(let i=0;i<idx.length;i+=3){
  const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
  const x0=Math.floor(Math.min(p[a],p[b],p[c])),x1=Math.floor(Math.max(p[a],p[b],p[c]));
  const z0=Math.floor(Math.min(p[a+2],p[b+2],p[c+2])),z1=Math.floor(Math.max(p[a+2],p[b+2],p[c+2]));
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const k=32*z+x,bin=bins.get(k);if(bin)bin.push(i);else bins.set(k,[i]);
  }
 }
 return (x:number,z:number)=>{
  let y=-Infinity;
  const bin=bins.get(Math.floor(z)*32+Math.floor(x));if(!bin)return y;
  for(const i of bin){
   const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
   const dx=x-p[a],dz=z-p[a+2],ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2];
   const det=ux*vz-uz*vx;if(Math.abs(det)<1e-9)continue;
   const u=(dx*vz-dz*vx)/det,v=(ux*dz-uz*dx)/det;
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)y=Math.max(y,p[a+1]+u*(p[b+1]-p[a+1])+v*(p[c+1]-p[a+1]));
  }
  return y;
 };
}

// Signed distance is unnecessary: the same allowance on each side keeps
// the I4 departure footfalls clear on the diagonal walk to the dock.
function dockDistance(x:number,z:number){
 const u=Math.max(0,Math.min(1,((4.1-x)*3.6+(z-4.1)*3.2)/(3.6*3.6+3.2*3.2)));
 return Math.hypot(x-4.1+3.6*u,z-4.1-3.2*u);
}

function homeLane(x:number,z:number,edge=0){
 const s=(a:number,b:number,q:number)=>{const t=Math.min(1,Math.max(0,(q-a)/(b-a)));return t*t*(3-2*t)};
 const turn=z-5.48;
 const centre=-.26-1.845*s(1.08,5.34,z)+.5*(turn+Math.sqrt(turn*turn+.163))-.02;
 const width=.471+.278*(1-s(.08,1.99,Math.abs(z-3.48)))+.185*(1-s(.72,1.28,z))
  +.121*s(5.1,5.84,z)+.121*Math.exp(-7*(z-5.36)**2);
 return edge?centre+edge*width:Math.abs(x-centre)-width;
}
function sow(clumps:Root[][],ground:ReturnType<typeof terrain>){
 let seed=7411;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const pos:number[]=[],day:number[]=[],night:number[]=[],flex:number[]=[],indices:number[]=[],patches:Patch[]=[];
 function colour(c:number[],rgb:number,k:number){
  c.push(Math.min(1,(rgb>>16)*k/255),Math.min(1,((rgb>>8)&255)*k/255),Math.min(1,(rgb&255)*k/255),1);
 }
 function v(x:number,y:number,z:number,a:number,b:number,bend:number,k=1){
  const i=flex.length;pos.push(x,y,z);colour(day,a,k);colour(night,b,k);flex.push(bend);return i;
 }
 // A wind-bent ribbon with a bright rolled edge and a short, fine end.
 // The random fan changes its plane, not just the slope of a spike.
 function leaf(x:number,y:number,z:number,h:number,angle:number,tone:number,fine=1){
  const dx=Math.cos(angle),dz=Math.sin(angle),reach=h*(.23+.33*rand()),w=(.005+.032*h+.003*rand())*fine;
  const c=rand(),mid=c<.32?0x79b154:c<.74?0x8fc760:0x66b06a,top=c<.32?0xc6d973:c<.74?0xc1e884:0x9adc85;
  const b=flex.length;
  for(let j=0;j<3;j++){
   const l=j===0?0:j===1?.21:.67,hw=j===0?w*.58:j===1?w:w*.56;
   const yy=y+(j===0?-.013:j===1?h*.48:h*.85),xx=x+dx*reach*l,zz=z+dz*reach*l;
   const f=j===0?0:j===1?.035*h:.132*h,dc=j===0?0x427d4b:j===1?mid:top,nc=j===0?0x1a4347:j===1?0x287068:0x5f9a90;
   v(xx-dz*hw,yy,zz+dx*hw,dc,nc,f,tone*.92);
   v(xx+dz*hw,yy,zz-dx*hw,dc,nc,f,tone*1.045);
  }
  v(x+dx*reach,y+h,z+dz*reach,0xe6ec9c,0x8bb9a3,h*.20,tone);
  indices.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4,b+4,b+5,b+6);
 }
 function daisy(x:number,y:number,z:number,h:number){
  const r=.021+rand()*.011,b=flex.length,th=rand()*tau,dx=h*.083*Math.sin(th),dz=h*.09*Math.cos(th);
  // Three-sided stem, with the corolla moving as one at the tip.
  for(let j=0;j<=2;j++)for(let i=0;i<3;i++){
   const a=th+tau*i/3,k=j/2,s=k*k;
   v(x+s*dx+.0028*Math.cos(a),y-.009+k*(h+.009),z+s*dz+.0028*Math.sin(a),
    j===0?0x477e47:0x99c360,j===0?0x1e4849:0x538880,s*h*.19);
   if(j){const m=b+j*3+i,n=b+j*3+(i+1)%3;indices.push(m-3,n-3,m,n-3,n,m);}
  }
  const at=(u:number,w:number,l:number,d:number,n:number)=>
   v(x+dx+r*u,y+h+r*(l+w*.5-u*.24),z+dz+r*w,d,n,h*.19);
  const core=at(0,0,.25,0xffd461,0xffc975),warm=rand()<.29;
  for(let j=0;j<5;j++){
   const a=th+tau*j/5,cs=Math.cos(a),sn=Math.sin(a);
   const p=(u:number,w:number,l:number,d:number,n:number)=>at(cs*u-sn*w,sn*u+cs*w,l,d,n);
   const m=p(.28,-.21,.07,0xffbd48,0xecab68);
   p(.28,.21,.07,0xffc659,0xf7ba6e);
   p(.77,-.35,.17,warm?0xffc979:0xffefc2,warm?0xe8b684:0xbbe0da);
   p(.86,.3,.20,warm?0xffdd92:0xfff8dc,warm?0xe7c695:0xe6edda);
   p(1.04,-.06,.32,0xfff9de,0xfff1d2);
   indices.push(core,m,m+1,core,m+1,b+10+((j+1)%5)*5,m,m+1,m+2,m+1,m+3,m+2,m+2,m+3,m+4);
  }
 }
 for(const roots of clumps){
  const center=roots[Math.floor(roots.length/2)],phase=rand()*tau,tone=.9+.13*rand(),start=flex.length;
  const n=roots.length===16?8:6,flower=rand()<.135,offset=rand()*tau;
  for(let i=0;i<n;i++){
   const a=roots[Math.floor((i+.25+rand()*.5)*roots.length/n)],{x,z}=a;
   // Leave all garden soil, picking rays and the beach clear. No blade
   // is planted outside the authored clumps or on a steep shore face.
   if((x>4.92&&x<7.9&&z>1.89&&z<4.96)||z>7.24||z< -6.94||x< -4.65)continue;
   const dist=dockDistance(x,z);if(dist<.165)continue;
   if(z>.54&&z<6.67&&homeLane(x,z)<.074)continue;
   const y=ground?ground(x,z):a.y+.041;
   if(!Number.isFinite(y)||Math.abs(y-a.y-.041)>.051)continue;
   const h=(.063+.15*a.h+rand()*.053)*Math.min(1,.43+dist*.95);
   leaf(x,y,z,h,offset+(i+rand()*.52)*tau/n,tone);
   if(flower&&i===1&&dist>.4)daisy(x,y,z,h+.045);
  }
  if(flex.length>start)patches.push({x:center.x,z:center.z,phase,start,end:flex.length});
 }
 // A few sunlit tufts at the worn edge, anchored individually to the
 // actual slope. Keep the meadow, the dock and the centre of the walk clear.
 if(ground)for(const side of [-1,1]){
  const pebble=(x:number,y:number,z:number,r:number)=>{
   const m=.52+.39*rand(),a=rand()*tau,c=Math.cos(a),s=Math.sin(a);
   const b=flex.length,day=rand()>.4?0xf2d69a:0xcfb38a;
   for(let band=0;band<2;band++)for(let j=0;j<7;j++){
    const u=tau*j/7,d=r*(band?.63:1),dx=Math.cos(u)*d,dz=Math.sin(u)*d*m;
    v(x+dx*c-dz*s,y+(band?.265*r:-.186*r),z+dx*s+dz*c,day,0x8391a3,0,band?.92+.094*Math.sin(u+a):.59);
    const k=b+j,l=b+(j+1)%7;
    if(band)indices.push(k,l,l+7,k,l+7,k+7,b+14,k+7,l+7);
   }
   v(x-.1*r,y+.37*r,z,0xffedc7,0x9daabd,0);
  };
  for(let j=0;j<28;j++){
   const z=.94+(j+rand()*.84)*.183,x=homeLane(0,z,side);
   const start=flex.length,a=rand()*tau,phase=rand()*tau;
   const n=rand()<.21?2:4+Math.round(5*rand());
   for(let k=0;k<n;k++){
    const Z=z+(rand()-.5)*.18,X=homeLane(0,Z,side)+side*(.032+rand()*.131);
    const y=ground(X,Z);
    if(!Number.isFinite(y)||y<-.019||y>.134)continue;
    const h=.024+.048*rand();
    leaf(X,y,Z,h,a+k*1.5,.81+.19*rand(),.51);
    if(n>5&&k===3&&rand()<.21)daisy(X,y,Z,.072);
   }
   if(start<flex.length)patches.push({x,z,phase,start,end:flex.length});
   if(rand()<.68)for(let k=0;k<3;k++){
    const X=x-side*(.056+.076*rand()),Z=z+(rand()-.5)*.147,y=ground(X,Z);
    if(Number.isFinite(y)&&y>-.013&&y<.135)pebble(X,y,Z,k?.009+.01*rand():.022+.016*rand());
   }
  }
 }
 const light=new Float32Array(day),moon=new Float32Array(night),rest=new Float32Array(pos);
 const geo={positions:rest.slice(),colors:light,indices16:new Uint16Array(indices),
  minPos:new Vec3(-5,-.25,-7.3),maxPos:new Vec3(9,.84,7.55)};
 return {geo,rest,light,moon,patches,flex:new Float32Array(flex)};
}

/** One render-only child of the original island props. No new collider,
 * input handler, texture, effect, or changes to the imported/shared mesh. */
export class IslandVerge {
 private dead=false;
 private current:Mesh|null=null;
 private night:boolean|null=null;
 private time=0;
 private step=0;
 private revision=-1;
 private wind=getGlobalWind();
 private constructor(private source:MeshRenderer,private original:Mesh,private data:ReturnType<typeof sow>,
  private node:Node,private renderer:MeshRenderer,private mesh:Mesh,private mat:Material){}

 static create(source:MeshRenderer,positions:number[],indices:number[],soil?:Mesh):IslandVerge|null{
  if(!source.mesh||source.node.name!=='env_island_props_merged')return null;
  let node:Node|null=null,mesh:Mesh|null=null,mat:Material|null=null;
  try{
   const found=split(positions,indices);if(!found)return null;
   const data=sow(found.clumps,terrain(soil)),{geo}=data;
   if(!geo.indices16.length||data.flex.length>65535)return null;
   node=new Node('IslandVerge');node.layer=source.node.layer;node.active=false;source.node.addChild(node);
   mat=new Material();
   mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
   mesh=utils.MeshUtils.createDynamicMesh(0,geo,undefined,{
    maxSubMeshes:1,maxSubMeshVertices:data.flex.length,maxSubMeshIndices:geo.indices16.length});
   const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
   const out=new IslandVerge(source,source.mesh,data,node,r,mesh,mat);
   // Commit only after the dynamic replacement is complete. Atlas arrays
   // are private to this load, the cold GLB and authored UVs are untouched.
   indices.length=found.keep.length;
   for(let i=0;i<indices.length;i++)indices[i]=found.keep[i];
   return out;
  }catch(error){
   node?.destroy();mesh?.destroy();mat?.destroy();
   console.warn('[IslandVerge] original island retained',String(error));return null;
  }
 }

 /** Called after IslandLightAtlas.mountVisible. Stay dormant while the
  * coast texture is loading or an indoor layer still hides its renderer. */
 sync(night:boolean){
  if(this.dead||!isValid(this.source,true)||!this.source.mesh||this.source.mesh===this.original)return;
  if(!this.current){
   this.current=this.source.mesh;
   director.on(Director.EVENT_BEFORE_DRAW,this.frame,this);
  }
  if(this.night!==night){
   this.night=night;
   this.data.geo.colors=night?this.data.moon:this.data.light;
   this.step=1;
  }
 }

 private frame(){
  if(this.dead)return;
  const host=this.source;
  if(!isValid(host,true)||!isValid(this.node,true)){this.dispose();return;}
  const visible=host.enabledInHierarchy&&host.mesh===this.current&&!!host.model?.enabled;
  if(this.node.active!==visible){this.node.active=visible;this.step=1;}
  if(!visible)return;
  if(this.node.layer!==host.node.layer)this.node.layer=host.node.layer;
  const dt=Math.max(0,Math.min(.1,director.getDeltaTime()));
  this.time+=dt;this.step+=dt;
  if(this.step<1/20)return;
  const rev=globalWindRevision();
  if(rev===this.revision&&!this.wind.strength&&this.step<1){this.step=0;return;}
  this.step=this.step>=1?0:this.step%(.05);
  if(rev!==this.revision){this.revision=rev;this.wind=getGlobalWind();}
  const {dirX,dirZ,strength}=this.wind,k=Math.min(1.45,strength);
  const {geo,patches,rest,flex}=this.data,p=geo.positions;
  for(const b of patches){
   const a=this.time*1.95-(b.x*dirX+b.z*dirZ)*1.51;
   const sway=k*(.48+.29*Math.sin(a)+.14*Math.sin(a*1.73+b.phase)+.08*Math.sin(this.time*4.4+b.phase));
   const x=sway*dirX,z=sway*dirZ;
   for(let i=b.start;i<b.end;i++){
    const j=i*3;p[j]=rest[j]+x*flex[i];p[j+2]=rest[j+2]+z*flex[i];
   }
  }
  this.mesh.updateSubMesh(0,geo);this.renderer.onGeometryChanged();
 }
 dispose(){
  if(this.dead)return;
  this.dead=true;
  director.off(Director.EVENT_BEFORE_DRAW,this.frame,this);
  if(isValid(this.node,true)){this.node.active=false;this.node.destroy();}
  if(isValid(this.mesh,true))this.mesh.destroy();
  if(isValid(this.mat,true))this.mat.destroy();
 }
}

import { Material, Mesh, MeshRenderer, Node, Quat, Vec3, isValid, utils } from 'cc';

/** Extra objects owned only by the eight mainline boards. Their source of truth is the
 * visible frame (beforeState / afterState), never the controller's already-settled board. */
type Seat = { centre:number[]; rotation:number[]; width:number };
type Geo = { positions:number[]; normals:number[]; colors:number[]; indices:number[] };
const tau = 2 * Math.PI;
const geom = ():Geo => ({positions:[],normals:[],colors:[],indices:[]});
const vertex = (g:Geo,x:number,y:number,z:number,nx:number,ny:number,nz:number,c:number,k:number) => {
  g.positions.push(x,y,z); const d = Math.hypot(nx,ny,nz)||1;
  g.normals.push(nx/d,ny/d,nz/d);
  g.colors.push(Math.min(1,k*(c>>16)/255),Math.min(1,k*((c>>8)&255)/255),Math.min(1,k*(c&255)/255),1);
};
/** Low-poly, smooth-shaded bud. The lower hemisphere is darkened where it meets the soil. */
function bud(g:Geo,x:number,y:number,z:number,w:number,h:number,d:number,c:number) {
  const base = g.positions.length/3, N = 7;
  for(let j=0;j<=4;j++){
    const a=(j/4-.5)*Math.PI, v=Math.sin(a);
    for(let i=0;i<N;i++){
      const t=tau*i/N + (j%2)*.24,u=Math.cos(t)*Math.cos(a),q=Math.sin(t)*Math.cos(a);
      vertex(g,x+w*u,y+h*v,z+d*q,u/w,v/h,q/d,c,.86+.16*v-.06*u);
      if(!j)continue;
      const A=base+(j-1)*N+i,B=base+(j-1)*N+(i+1)%N;
      if(j>1)g.indices.push(A,A+N,B);
      if(j<4)g.indices.push(B,A+N,B+N);
    }
  }
}
/** One curved shoot for every remaining cut. The two ends root in the turf.
 * The shoots cross *above* the crop, where the blades can actually reach.
 * A single shoot is always the same diagonal after the upper one is cut. */
function strand(g:Geo,layer:number) {
  const base=g.positions.length/3, sides=8, length=20;
  const dx=layer===2?0:.378,dz=layer===0?.325:layer===1?-.325:.418;
  const size=Math.hypot(dx,dz),nx=-dz/size,nz=dx/size;
  const c=[0x985322,0xb4662f,0x773625][layer];
  for(let i=0;i<=length;i++){
    const t=i/length, u=2*t-1, curve=Math.sin(Math.PI*t);
    const lift=.038+(.44+.072*layer)*(1-Math.pow(u,4));
    const bend=(layer?-1:1)*(.043*curve-.028*Math.sin(2*tau*t));
    const dy=-(.44+.072*layer)*4*u*u*u, d=Math.hypot(size,dy);
    const r=.036+.013*(1-curve)+.005*Math.cos(t*tau*3);
    for(let j=0;j<sides;j++){
      const angle=tau*j/sides,up=Math.cos(angle),side=Math.sin(angle);
      const x=nx*side-up*dy*dx/(size*d),z=nz*side-up*dy*dz/(size*d),y=up*size/d;
      vertex(g,u*dx+nx*bend+r*x,lift+r*y,u*dz+nz*bend+r*z,x,y,z,c,.82+.23*y-.089*x+.047*Math.sin(i*2));
      if(!i)continue;
      const a=base+(i-1)*sides+j,b=base+(i-1)*sides+(j+1)%sides;
      g.indices.push(a,b,a+sides,b,b+sides,a+sides);
    }
  }
  for(const side of [-1,1]){
    const u=.82*side;
    bud(g,u*dx,.292+.036*layer,u*dz,.065,.061,.052,0xe5a13f);
    bud(g,u*dx+nx*.072,.268+.029*layer,u*dz+nz*.072,.077,.057,.054,side<0?0xbddc47:0x87c031);
  }
}
function relief(code:number) {
  const g=geom();
  if(code&1){
    for(let j=0;j<11;j++){
      const t=tau*j/11+.24, r=.389+.026*Math.cos(7*t);
      const x=Math.cos(t)*r,z=Math.sin(t)*r;
      bud(g,x,.024,z,.108,.068+(j%3)*.016,.089,[0x599325,0x85bd39,0x609f27][j%3]);
      if(j%3===1)bud(g,x*.93,.10,z*.96,.052,.033,.041,0xc3dc54);
    }
  }
  const layers=code>>1;
  for(let i=0;i<layers;i++)strand(g,i);
  return g;
}

/** A solid directional inlay for the 3D crop. Use true raised tri-faces for each arrow tip. */
function crest(kind:string) {
  const g=geom();
  if(kind==='row'||kind==='column'){
    for(const end of [-1,1]){
      const i=g.positions.length/3;
      for(const [x,z,y] of [[.63,0,0],[.31,-.19,0],[.31,.19,0],[.415,0,.088]]){
        const p=kind==='column'?[z,end*x]:[end*x,z];
        vertex(g,p[0],y,p[1],0,1,0,y?0xfffbc6:kind==='column'?0xffb234:0x67e8f7,1);
      }
      for(let j=0;j<3;j++){
        const a=i+j,b=i+(j+1)%3;
        g.indices.push(a,b,i+3,b,a,i+3);
      }
    }
  } else {
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      bud(g,.38*Math.cos(a),0,.38*Math.sin(a),.108,.073,.102,
        kind==='color'?[0xff6998,0x58cfee,0xace84f,0xffd34d][j%4]:j%2?0xff703e:0xffda54);
    }
  }
  return g;
}

export function bedCodes(a:any) {
  const codes=new Uint8Array(49);
  const cell=(i:number)=>{if(!Number.isInteger(i)||i<0||i>48)throw Error('invalid mainline obstacle cell');return i;};
  for(const i of a.moss)codes[cell(i)]|=1;
  for(const [i,l] of a.roots){
    if(!Number.isInteger(l)||l<1||l>3)throw Error('invalid mainline root strength');
    codes[cell(i)] |= l<<1;
  }
  return codes;
}
type Pin={node:Node; r:MeshRenderer; code:number};
const N=12, per=1+2*N;
/** An entire board's contact shade in one transparent draw. All disks lie on the individual
 * authored seats, aligned with their slope. The meadow selector excludes this cosmetic mesh from physical hits. */
function shadeMesh(seats:Seat[]) {
  const positions=new Float32Array(49*per*3),colors=new Float32Array(49*per*4);
  const indices16=new Uint16Array(49*N*9);
  const lo=new Vec3(Infinity,Infinity,Infinity),hi=new Vec3(-Infinity,-Infinity,-Infinity);
  let j=0;
  seats.forEach((s,i)=>{
    const q=new Quat(s.rotation[0],s.rotation[1],s.rotation[2],s.rotation[3]),v=new Vec3();
    const put=(k:number,x:number,z:number,a:number)=>{
      const p=per*i+k;
      v.set((x+.048)*s.width,.016*s.width,(z+.061)*s.width);Vec3.transformQuat(v,v,q);
      v.set(v.x+s.centre[0],v.y+s.centre[1],v.z+s.centre[2]);
      positions.set([v.x,v.y,v.z],p*3);colors.set([.075,.058,.029,a],p*4);
      lo.set(Math.min(lo.x,v.x),Math.min(lo.y,v.y),Math.min(lo.z,v.z));
      hi.set(Math.max(hi.x,v.x),Math.max(hi.y,v.y),Math.max(hi.z,v.z));
    };
    put(0,0,0,.57);
    for(let k=0;k<N;k++){
      const x=.453*Math.cos(k*tau/N),z=.399*Math.sin(k*tau/N);
      put(1+k,x*.58,z*.58,.33);put(1+N+k,x,z,0);
      const a=i*per+1+k,b=i*per+1+(k+1)%N;
      indices16.set([i*per,b,a,a,b,a+N,b,b+N,a+N],j);j+=9;
    }
  });
  lo.y-=.015;hi.y+=.015;
  return {positions,colors,indices16,minPos:lo,maxPos:hi};
}
export class MainlandBeds {
  private readonly paint=new Material();
  get foliageInk():Material{return this.paint;}
  private readonly shade=new Material();
  private meshes=new Map<string,Mesh>();
  private pins=new Map<number,Pin>();
  private codes=new Uint8Array(49);
  private shadow:Mesh|null=null;
  private readonly mask:ReturnType<typeof shadeMesh>;
  private readonly opacity:Float32Array;
  private visible=new Uint8Array(49).fill(1);
  readonly contact:Node;
  constructor(private parent:Node,private seats:Seat[],private owner?:Map<Node,number>) {
    this.mask=shadeMesh(seats);this.opacity=this.mask.colors.slice();
    this.contact=new Node('MainlineContact');this.contact.layer=parent.layer;this.contact.active=false;parent.addChild(this.contact);
    try {
      // The eight mainline beds already bake their key and occlusion per vertex.
      this.paint.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true}});
      this.shade.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true}});
      const r=this.contact.addComponent(MeshRenderer);
      const shadow=utils.MeshUtils.createDynamicMesh(0,this.mask,undefined,{maxSubMeshes:1,maxSubMeshVertices:49*per,maxSubMeshIndices:this.mask.indices16.length});
      r.mesh=this.shadow=shadow;r.setSharedMaterial(this.shade,0);
      r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
      this.contact.active=true;
    }catch(e){this.dispose();throw e;}
  }
  private mesh(code:number|string) {
    const key=String(code);let mesh=this.meshes.get(key);
    if(!mesh){
      const data=typeof code==='number'?relief(code):crest(code);
      mesh=utils.createMesh(data,undefined,{calculateBounds:true});this.meshes.set(key,mesh);
    }
    return mesh;
  }
  /** One slot-local crest. Its transform follows the crop's real rotation, lift and scale. */
  special(n:Node,kind:string,type:number) {
    if(!kind){n.active=false;return;}
    if(!['row','column','bomb','color'].includes(kind))throw Error('unknown field special');
    const r=n.getComponent(MeshRenderer)!;n.active=true;
    r.mesh=this.mesh(kind);r.setSharedMaterial(this.paint,0,true);
    const height=[.519,.435,.913,.866,.443,.573][type];
    n.setPosition(0,height*.75,.06);n.setScale(1,1,1);
  }
  /** Match the opacity of every contact to its current actor, not to the
   * slot's initial cell. The normal empty-cell mask stays authoritative. */
  settle(size:Float32Array|null,cell:(slot:number)=>number,enter=false){
    if(!this.shadow||!isValid(this.contact,true))return;
    for(let i=0;i<49;i++){
      const j=cell(i);if(!(j>=0&&j<49))continue;
      const u=!this.visible[j]?0:size?Math.min(1,size[i]**2):1;
      if(enter){
       const pin=this.pins.get(j);
       if(pin?.code){
        const s=this.seats[j].width*(size?Math.min(1,size[i]*1.22):1);
        pin.node.setScale(s,s,s);
       }
      }
      for(let k=0;k<per;k++){const o=(j*per+k)*4+3;this.mask.colors[o]=u*this.opacity[o];}
    }
    for(const pin of this.pins.values()){
      if(pin.code)pin.node.active=enter||!size;
    }
    this.shadow.updateSubMesh(0,this.mask);this.contact.getComponent(MeshRenderer)?.onGeometryChanged();
  }
  sync(a:any){
    const codes=bedCodes(a);let edited=false,dirty=false;
    for(let i=0;i<49;i++){
      const present=a.board[i]?1:0;
      if(this.visible[i]!==present){
        this.visible[i]=present;dirty=true;
        for(let k=0;k<per;k++){const o=(i*per+k)*4+3;this.mask.colors[o]=present?this.opacity[o]:0;}
      }
      const code=codes[i];if(this.codes[i]===code)continue;
      this.codes[i]=code;edited=true;
      let pin=this.pins.get(i);
      if(!code){if(pin){pin.node.active=false;pin.code=0;}continue;}
      if(!pin){
        const n=new Node('MainlineBed-'+i);n.active=false;this.parent.addChild(n);n.layer=this.parent.layer;
        const s=this.seats[i],q=s.rotation,centre=s.centre;
        n.setPosition(centre[0],centre[1],centre[2]);n.setRotation(new Quat(q[0],q[1],q[2],q[3]));n.setScale(s.width,s.width,s.width);
        pin={node:n,r:n.addComponent(MeshRenderer),code};this.pins.set(i,pin);this.owner?.set(n,i);
      }
      pin.node.active=true;pin.r.mesh=this.mesh(code);pin.r.setSharedMaterial(this.paint,0,true);pin.code=code;
    }
    if(dirty&&this.shadow){this.shadow.updateSubMesh(0,this.mask);this.contact.getComponent(MeshRenderer)!.onGeometryChanged();}
    return edited||dirty;
  }
  matches(a:any){
    const codes=bedCodes(a);
    return codes.every((c,i)=>c===this.codes[i]&&this.visible[i]===(a.board[i]?1:0));
  }
  drawn(check:(r:MeshRenderer)=>boolean) {
    for(const [i,p] of this.pins){
      if(p.code!==this.codes[i]||!!p.code!==p.node.active)return false;
      if(p.code&&(!p.node.activeInHierarchy||p.node.parent!==this.parent||p.r.mesh!==this.meshes.get(String(p.code))||
         p.r.sharedMaterials[0]!==this.paint||!check(p.r)))return false;
    }
    return true;
  }
  dispose(){
    for(const p of this.pins.values()){this.owner?.delete(p.node);if(isValid(p.node,true)){p.node.active=false;p.node.destroy();}}
    this.pins.clear();if(isValid(this.contact,true)){this.contact.active=false;this.contact.destroy();}
    this.shadow?.destroy();this.shadow=null;this.paint.destroy();this.shade.destroy();
    for(const m of this.meshes.values())m.destroy();this.meshes.clear();
  }
}

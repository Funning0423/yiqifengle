import {Color,Material,Mesh,MeshRenderer,Node,Texture2D,Vec3,isValid,utils} from 'cc';

/** The single hinged leaf of the lighthouse, drawn in the rest coordinates
 * of the existing latch. Units in the joinery below are millimetres. */
type V=[number,number,number];
const {abs,hypot,PI,min,max,sin,cos,exp}=Math,TAU=2*PI;
const clamp=(x:number)=>min(1,max(0,x));
const dot=(x:V,y:V)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2];
const minus=(x:V,y:V):V=>[x[0]-y[0],x[1]-y[1],x[2]-y[2]];
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a:V):V=>{const d=hypot(...a)||1;return [a[0]/d,a[1]/d,a[2]/d]};

// One small wash, reused at different grain angles on stiles and rails.
// The last texels are white for the fittings, which share the same pass.
function grain(){
 const width=128,height=256,buf=new Uint8Array(width*height*4);
 let seed=197;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647-.5);
 for(let j=0;j<height;j++){
  const y=j/height,c=.91*sin(y*8.3)+1.25*cos(y*4.9+.33);
  for(let i=0;i<width;i++){
   const r=i*2.4/width,dx=i-80,dy=(j-141)*.61,radius=hypot(dx,dy);
   const w=exp(-radius*.105),s=i+c+2.1*sin(4*r+8*y)+.63*cos(r*12-12*y)+dx*1.95*w;
   const a=sin(s*.78+.63*sin(.86*s)),b=sin(s*.31+sin(s*.15+y*8));
   const ring=(.55-.43*cos(radius*2.7))*w;
   const v=i>=123?0:max(.008,.077-.017*a-.021*b+.058*(a**10)+.019*cos(s*2.41)+rand()*.021+.31*ring);
   const k=(j*width+i)*4;
   buf[k]=255-142*v;buf[k+1]=255-204*v;buf[k+2]=255-236*v;buf[k+3]=255;
  }
 }
 const texture=new Texture2D();
 texture.reset({width,height,format:Texture2D.PixelFormat.RGBA8888});
 texture.setFilters(Texture2D.Filter.LINEAR,Texture2D.Filter.LINEAR);
 texture.setMipFilter(Texture2D.Filter.NONE);
 texture.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE,Texture2D.WrapMode.CLAMP_TO_EDGE);
 texture.uploadData(buf);
 return texture;
}

class Joinery {
 positions:number[]=[];normals:number[]=[];indices:number[]=[];colors:number[]=[];uvs:number[]=[];
 vertex(v:V,n:V,c:number,light:number,s=.99,t=.5){
  this.positions.push(v[0]*.001-.7202203274,v[1]*.001,v[2]*.001);
  this.normals.push(...n);
  this.colors.push(clamp((c>>16&255)*light/255),clamp((c>>8&255)*light/255),clamp((c&255)*light/255),1);
  this.uvs.push(s,t);
 }
 panel(v:V[],out:V,c:number,k=1,stroke=0,seed=0){
  const start=this.positions.length/3,n=unit(cross(minus(v[1],v[0]),minus(v[2],v[0])));
  const reverse=dot(n,out)<0;if(reverse)for(let i=0;i<3;i++)n[i]=-n[i];
  const x=.025+.064*((seed*5+1)%7),y=.012+.071*((seed*5+3)%6);
  for(let i=0;i<v.length;i++){
   const a=v[i];
   if(stroke){
    const u=i===1||i===2?1:0,t=i>=2?1:0,light=k*(.972+.056*t+.027*(1-u));
    this.vertex(a,n,c,light,x+.42*(stroke===1?u:t),y+.617*(stroke===1?(seed%2?t:1-t):u));
   }else this.vertex(a,n,c,k);
   if(i>=2)this.indices.push(start,start+i-(reverse?0:1),start+i-(reverse?1:0));
  }
 }
 board(x:number,y:number,z:number,w:number,h:number,d:number,side:number,color:number,bevel:number,stroke=0,seed=0){
  const cut=(t:number,s:number):V[]=>[[x-w+t,y-h+t,s],[x+w-t,y-h+t,s],[x+w-t,y+h-t,s],[x-w+t,y+h-t,s]];
  const a=cut(0,z),b=cut(0,z+side*(d-bevel)),c=cut(bevel,z+side*d);
  this.panel(a,[0,0,-side],color,.73);
  for(let i=0;i<4;i++){
   const j=(i+1)%4,e:V=[i===3?-1:i===1?1:0,i===0?-1:i===2?1:0,0];
   this.panel([a[i],a[j],b[j],b[i]],e,color,i===2?.91:.61);
   this.panel([b[i],b[j],c[j],c[i]],e,color,[.77,.92,1.16,1.08][i]);
  }
  this.panel(c,[0,0,side],color,1,stroke,seed);
 }
 // Rounded contours with analytic normals. Check orientation against
 // the outward normal so the sun, shadow map and both sides agree.
 turn(u:number,v:number,fn:(a:number,b:number)=>[V,V,number,number]){
  for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
   const [q,n,c,k]=fn(i*TAU/u,j/v),m=this.positions.length/3;
   this.vertex(q,n,c,k);
   if(!i||!j)continue;
   const p=this.positions,d=m-v-2;
   const pos=(i:number):V=>[p[i*3],p[i*3+1],p[i*3+2]];
   if(dot(n,cross(minus(pos(m-1),pos(d)),minus(pos(m),pos(d))))>0)
    this.indices.push(d,m-1,m,d,m,d+1);
   else this.indices.push(d,d+1,m,d,m,m-1);
  }
 }
 stud(x:number,y:number,z:number,rx:number,ry:number,rz:number,color:number,count=12){
  this.turn(count,6,(a,v)=>{
   const h=(v-.5)*PI,r=cos(h),u=r*cos(a),t=r*sin(a),w=sin(h);
   return [[x+u*rx,y+t*ry,z+w*rz],unit([u/rx,t/ry,w/rz]),color,.92+.15*t-.07*u];
  });
 }

 handle(side:number){
  const x=-500.19,y=1128.7,z=side<0?-42.38:124.78,plate=z-27*side;
  const brass=0xe6ac50,brown=0x7e4829;
  // A pierced escutcheon, tapering towards the bottom rivet.
  const back:V[]=[];
  for(const [u,v] of [[0,128],[21,119],[26,108],[24,92],[35,76],[33,57],[19,44],[12,19],[0,8],
   [-12,19],[-19,44],[-33,57],[-35,76],[-24,92],[-26,108],[-21,119]]){
   back.push([x+u,y+v,plate]);
  }
  const edge=back.map(([x,y,z]):V=>[x,y,z-11*side]);
  for(let i=0;i<back.length;i++){
   const j=(i+1)%back.length,p=back[i],q=back[j];
   const n:V=[p[0]-x,p[1]-y-71,0];
   this.panel([p,q,edge[j],edge[i]],n,brown,.85);
   this.panel([[x,y+70,plate],p,q],[0,0,side],i===1||i===12?0xb17538:0x965530,.96+.006*(p[1]-y-69));
  }
  this.stud(x,y+69,plate,29,28,11,brass,16);
  this.stud(x,y+107,plate,6,6,4,0xf0bf68,10);
  this.stud(x,y+30,plate,5.7,5.7,4,0xda9c45,10);
  // The 69 mm radius is also the original character's contact curve.
  // The outer 0.4 mm is reserved for the pads of the fingers.
  this.turn(side<0?48:32,side<0?12:8,(a,v)=>{
   const b=v*TAU,s=sin(a),c=cos(a),ct=cos(b),st=sin(b);
   const rad=69+11.6*ct;
   const glint=max(0,.44*ct*s-.41*ct*c+.78*st*side)**11;
   const tint=.9+.095*ct+.103*s+.11*ct*s-.061*ct*c+.32*glint;
   return [[x+rad*c,y+rad*s,z+11.6*st],[ct*c,ct*s,st],brass,tint];
  });
  // A saddle over the top of the ring, fixed to the backing plate.
  this.board(x,y+69,plate,13.5,17,38,side,0xbc7932,4.4);
  this.board(x,y+69,plate+32*side,9.3,12,8,side,0xf0bb61,2.7);
 }

 // The doorway has two measured raised lips. Fit the field stones into
 // the recessed strip between them. The shoe and door still pass above.
 step(){
  let seed=839;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const stone=(l:number,r:number,a:number,b:number,c:number,top:number)=>{
   const mid=(l+r)/2,centre=(a+b)/2;
   const pts:V[]=[];
   for(const [x,z,dx,dz] of [[l,a,1,1],[r,a,-1,1],[r,b,-1,-1],[l,b,1,-1]]){
    const round=10+random()*12;
    const u=x+dx*(1+random()*2.3),v=z+dz*(1+random()*2);
    const p:V=[u,top,v+dz*round],q:V=[u+dx*round,top,v];
    if(dx===dz)pts.push(p,q);else pts.push(q,p);
   }
   const rim=pts.map(([x,y,z]):V=>[x+(x<mid?-3:3),y-4.8,z+(z<centre?-3:3)]);
   const inside=pts.map(([x,y,z]):V=>[x+(mid-x)*.14,y,z+(centre-z)*.18]);
   for(let i=0;i<8;i++){
    const n=(i+1)%8,p=pts[i],q=pts[n];
    const out:V=[(p[0]+q[0])/2-mid,1,(p[2]+q[2])/2-centre];
    this.panel([p,rim[i],rim[n],q],out,c,[.68,.72,.83,.84,.89,1.04,1.03,.94][i]);
    this.panel([p,q,inside[n],inside[i]],[0,1,0],c,.95+.03*random());
   }
   this.panel(inside,[0,1,0],c,1);
   // A few embedded shell flakes, well below the shoe-contact tolerance.
   for(let j=0;j<17;j++){
    const x=mid+(random()-.5)*(r-l-58),z=centre+(random()-.5)*(b-a-48),size=1.5+random()*4.3;
    this.panel([[x-size,top+.23,z],[x-size*.35,top+.23,z+.64*size],
     [x+size,top+.23,z+.19*size],[x+.3*size,top+.23,z-size*.48]],[0,1,0],c,.79+random()*.4);
   }
  };
  const chalk=[0xcdbb9e,0xdac9ab,0xcbbca6,0xe1ceae,0xd8c6ab,0xd5bea4];
  for(let row=0;row<2;row++){
   const edges=row?[ -1467,-1028,-557,-75,428,955,1443 ]:[-1467,-1198,-748,-233,238,752,1158,1443];
   for(let i=1;i<edges.length;i++)stone(edges[i-1],edges[i],row?372:120,row?629:372,
    chalk[(i+row*3)%6],-.45-random()*.37);
  }
  return utils.createMesh({positions:this.positions,colors:this.colors,uvs:this.uvs,
   normals:this.normals,indices:this.indices},undefined,{calculateBounds:true});
 }
 build(){
  this.board(0,1203.65,1,716.2,1193.6,64,1,0x97613a,2);
  const wood=[0xbb7848,0xc4804c,0xb87340,0xc68146,0xbe7843,0xc38249];
  for(let i=0;i<6;i++)
   this.board((i-2.5)*238.6,1204,2,119.26,1191,8,-1,wood[i],4.8,1,i);
  for(let i=0;i<7;i++)
   this.board((i-3)*204.4,1204,64,100.5,1191,21,1,wood[(i+2)%6],4.1,1,i+3);
  for(const side of [-1,1]){
   for(let i=0;i<2;i++){
    const inside=side<0,y=inside?(i?1707:505):(i?1892.4:440),z=inside?-5:84;
    const h=inside?55:40,d=inside?35.7:14;
    this.board(0,y,z,inside?646:678,h,d,side,i?0xce8a4c:0xc38046,6,2,2+i);
    for(const x of [-563,563]){
     this.stud(x,y,z+d*side,18,18,3.4,0x76432d,10);
     this.stud(x,y,z+(d+3)*side,10,10,7,0x4b3430,9);
    }
   }
   this.handle(side);
  }
  // Two rounded hinge barrels stay on the authored swing axis.
  for(const y of [460,1892.35]){
   this.turn(14,5,(a,v)=>{
    const s=sin(a),c=cos(a),r=v<.08||v>.92?27:31;
    return [[720.22+r*c,y+(v-.5)*220,39.5+r*s],[c,0,s],0x503d36,.92+.05*s];
   });
  }
  return utils.createMesh({positions:this.positions,normals:this.normals,colors:this.colors,
   uvs:this.uvs,indices:this.indices},undefined,{calculateBounds:true});
 }
}

/** Mount only after the room shell has taken its reference to the shared
 * palette. Keep the original node, hinge, layer controller and shadow flags. */
export function rehangDoor(door:Node){
 const show=door.getComponent(MeshRenderer);
 if(!show?.mesh||show.mesh.struct.primitives.length!==1||show.mesh.struct.primitives[0].indexView?.count!==2532)return null;
 const old=show.mesh,palette=show.getSharedMaterial(0);
 if(!palette||abs(door.position.x-.72022)>.0001||abs(door.scale.x-1)>.001)return null;
 let stoop:Node|undefined,paving:Mesh|undefined;
 let wood:Mesh|undefined,surface:Texture2D|undefined,dye:Material|undefined;
 function remove(){
  if(show&&isValid(show,true)&&show.mesh===wood){
   show.mesh=old;show.setSharedMaterial(palette,0);
  }
  if(stoop&&isValid(stoop,true))stoop.destroy();
  for(const owned of [wood,dye,surface,paving])if(owned&&isValid(owned,true))owned.destroy();
 }
 try{
  surface=grain();
  dye=new Material();
  dye.initialize({effectName:'builtin-standard',defines:{USE_ALBEDO_MAP:true,USE_VERTEX_COLOR:true}});
  dye.setProperty('mainTexture',surface);
  dye.setProperty('mainColor',new Color(255,255,255));
  dye.setProperty('roughness',.77);
  dye.setProperty('albedoScale',new Vec3(.97,.97,.97));
  wood=new Joinery().build();wood.name='潮风里的杉木门';
  show.mesh=wood;show.setSharedMaterial(dye,0);
  stoop=new Node('浅浅的石阶');
  stoop.layer=door.layer;stoop.active=false;door.parent!.addChild(stoop);
  stoop.setPosition(door.position);
  paving=new Joinery().step();paving.name='石灰岩与贝屑';
  const r=stoop.addComponent(MeshRenderer);r.mesh=paving;r.setSharedMaterial(dye,0);
  r.receiveShadow=MeshRenderer.ShadowReceivingMode.ON;
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
  return {remove,visible(on:boolean){if(stoop&&isValid(stoop,true))stoop.active=on;}};
 }catch(error){remove();console.warn('[CedarDoor] original door retained',String(error));return null;}
}

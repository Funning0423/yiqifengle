import {Material,MeshRenderer,Node} from 'cc';
import {GardenMesh,bud,glow,loft,mesh,roll,sparkle,tau,vertex,type Geo,type XYZ} from './GardenMesh';
import {fieldCorners} from './MeadowFieldData';

const {sin,cos}=Math;

/** Coordinates follow the individual authored turf quads, which are very far
 * from a uniform grid. Keep their grass and soil, including both bend axes,
 * exposed. The dewy edge occupies a narrow part of the neighbouring tufts. */
function turf(i:number,s:number,t:number):XYZ{
 const q=fieldCorners[i],a=(1-s)*(1-t),b=s*(1-t),c=s*t,d=(1-s)*t;
 return [
  a*q[0][0]+b*q[1][0]+c*q[2][0]+d*q[3][0],
  a*q[0][1]+b*q[1][1]+c*q[2][1]+d*q[3][1],
  a*q[0][2]+b*q[1][2]+c*q[2][2]+d*q[3][2]
 ];
}
function edges(){
 const g=mesh(),rand=roll(517);
 for(let i=0;i<49;i++){
  const q=fieldCorners[i],w=Math.hypot(q[1][0]-q[0][0],q[1][2]-q[0][2]);
  for(let side=0;side<4;side++){
   const warm=side===0||side===3,steps=7;
   const colour=warm?0xe7ef9b:0x264937;
   const a=rand()*tau;
   for(let j=0;j<=steps;j++)for(let k=0;k<3;k++){
    const f=j/steps,r=[0,.018,.072][k]*(.94+.23*cos(9*f+a));
    const [x,y,z]=side===0?turf(i,f,r):side===1?turf(i,1-r,f):side===2?turf(i,1-f,1-r):turf(i,r,1-f);
    const id=vertex(g,x,y+.0025+.004*w,z,k?colour:0x244034,.97+.16*cos(f*9+a),k===0?.59:k===1?(warm?.58:.43):0);
    if(j&&k)g.indices.push(id,id-3,id-4,id,id-4,id-1);
   }
  }
 }
 return g;
}
/** Cylindrical horizon 110 metres beyond the sails. Leave the original moving
 * mill, sloping fields and all near foliage in front of it. */
function distant(){
 const g=mesh();
 const nx=30,ny=12;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,az=-.406+(u-.5)*1.30,r=111;
  const c=[0x78b1dc,0x92d3ef,0xf5d098,0xa1afb3,0x6e8eba][Math.min(4,Math.floor(5*v))];
  const x=10.54+sin(az)*r,z=-3.47-cos(az)*r;
  const id=vertex(g,x,6.17+r*(.449-.64*v),z,c);
  if(i&&j)g.indices.push(id,id-1,id-nx-1,id-1,id-nx-2,id-nx-1);
 }
 return g;
}
function rail(g:Geo,a:XYZ,b:XYZ,h:number,r:number){
 const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
 for(let j=0;j<6;j++){
  const u=j/5,cy=h-.027*sin(Math.PI*u)+a[1]*(1-u)+b[1]*u;
  const x=a[0]+u*dx,z=a[2]+u*dz;
  for(let k=0;k<5;k++){
   const v=k*tau/4+.67,off=cos(v)*r;
   const n=vertex(g,x+off*dz/l,cy+r*sin(v),z-off*dx/l,0xb17c53,1+.35*sin(v));
   if(j&&k)g.indices.push(n,n-1,n-5,n-1,n-6,n-5);
  }
 }
}
/** Tufts, daisies and poppies. Every blade rises from the bank, has a fold
 * along its rib and leans in the prevailing direction. */
function bunch(g:Geo,p:XYZ,s:number,rand:()=>number,flower:boolean){
 const [x,y,z]=p;
 for(let j=0;j<6;j++){
  const ang=(j+rand())*tau/6,dx=cos(ang)*s,dz=sin(ang)*s;
  const h=(.3+rand()*.47)*s,w=.129+.09*rand(),tx=dx*.84+s*.24,tz=dz*.67;
  const c=[0x61ae62,0x8abd61,0xbada79,0x569c60,0xc1cf72,0x87bf68][j];
  const b=vertex(g,x-dz*w,y-s*.18,z+dx*w,0x285c4c);
  vertex(g,x+dz*w,y-s*.18,z-dx*w,0x397449);
  vertex(g,x+tx*.48,y+h*.85,z+tz*.48,c,.81);
  vertex(g,x+tx,y+h,z+tz,c,1.19);
  g.indices.push(b,b+2,b+3,b,b+1,b+2,b+2,b+1,b+3);
 }
 if(!flower)return;
 const h=s*(.87+.34*rand()),r=s*(.165+.064*rand());
 const c=[0xfffbd7,0xf9eee1,0xebb1ad,0xffb66b,0xfffbd7,0xb8c9ff][Math.floor(rand()*6)];
 loft(g,x,y,z,[[0,.022*s,.022*s,0x5a955b],[h,.016*s,.016*s,0xa6bc6e,1,.1*s]],4);
 const m=vertex(g,x+.1*s,y+h,z,c,.91);
 for(let i=0;i<15;i++){
  const ang=i*tau/15,q=i%3===0?.44:1;
  vertex(g,x+.1*s+q*r*cos(ang),y+h+(.286*q-.66*sin(ang))*r,z+q*r*sin(ang),c,1.1);
  g.indices.push(m,m+i+1,m+1+((i+1)%15));
 }
 bud(g,x+.10*s,y+h+.16*r,z+.11*r,r*.397,r*.279,r*.35,0xffc95b,5);
}
function wicket(g:Geo,halo:Geo,petals:Geo){
 const rand=roll(907);
 for(const side of [0,1]){
  let prev:XYZ|null=null;
  for(let j=0;j<=5;j++){
   const u=(side?4.76:-.40)+j*.513,i=Math.min(6,Math.max(0,Math.floor(u)));
   const p=turf(i,u-i,-.423+.038*cos(j*1.8));
   const [x,y,z]=p,h=.44+rand()*.084,r=.057;
   loft(g,x,y,z,[[-.213,r,r,0x845d4c],[h,r,r,0xd89f62],[h+.04,r*.75,r*.75,0xffdaa2],[h+.042,0,0,0xf5c997]],5);
   if(prev){rail(g,prev,p,h*.44,.035);rail(g,prev,p,h*.82,.037);}
   prev=p;
   if((side===0?j===5:j===0)){
    loft(g,x,y+h,z,[[.01,.093,.093,0x574737],[.076,.115,.115,0x8e6240],[.112,.076,.076,0xffb144],
     [.298,.078,.078,0xffeb9e],[.313,.14,.14,0x335c59],[.423,.028,.028,0x638673],[.448,0,0,0xffd390]],6);
    glow(halo,x,y+h+.21,z+.108,.446,.108,0xffb242,.49,-3.3);
   }
  }
 }
 for(let j=0;j<78;j++){
  const u=-.6+8.2*rand(),i=Math.min(6,Math.max(0,Math.floor(u)));
  if(u>2.52&&u<4.1&&j%4)continue;
  bunch(petals,turf(i,u-i,-.07-.32*rand()),.12+.19*rand(),rand,j%3===0);
 }
}
function verge(g:Geo){
 const rand=roll(1537);
 for(let i=0;i<113;i++){
  const u=-.5+8.21*rand(),idx=Math.min(6,Math.max(0,Math.floor(u)));
  const edge=u<1.67||u>5.21;
  const s=rand()*.082+.054;
  const t=(edge?1.36:2.36)+(edge?1.62:.65)*rand();
  const pt=turf(42+idx,u-idx,t);
  pt[1]+=.012;
  bunch(g,pt,s,rand,(i%5===0||i===13)&&t>1.6);
 }
}
/** Preserve all 6 imported glTF meshes. Only the inactive library inside this
 * board lease receives local copies. Its actors use these exact material objects. */
export class MeadowGarden extends GardenMesh {
 private pollen:Node;
 private lanterns:Node;
 constructor(hold:Node,crops:MeshRenderer[],mill?:Node){
  super(hold,'风车田·夏至');
  try{
   const table=new Map<Material,Material>();
   for(const r of crops){
    for(let i=0;i<r.sharedMaterials.length;i++){
     const shared=r.sharedMaterials[i];if(!shared)continue;
     let m=table.get(shared);
     if(!m){
      m=new Material();m.copy(shared);table.set(shared,m);this.assets.push(m);
      this.tone(m,[1.48,1.46,1.37],[4.5,4.06,3.83],'albedoScale');
     }
     r.setSharedMaterial(m,i,true);
    }
   }
   if(mill)for(const r of mill.getComponentsInChildren(MeshRenderer)){
    if(r.node.name!=='G4_WhitewashedMill')continue;
    for(let i=0;i<r.sharedMaterials.length;i++){
     if(!/glass/i.test(r.sharedMaterials[i]?.name||''))continue;
     const amber=new Material();this.assets.push(amber);
     amber.initialize({effectName:'builtin-unlit'});
     this.tone(amber,[.23,.45,.61],[1.25,.637,.185]);
     r.setSharedMaterial(amber,i,true);
    }
   }
   this.paint('青丘天光',distant(),[1,1,1],[.076,.155,.29]);
   this.paint('覆草畦边',edges(),[1,.99,.92],[.41,.61,.58],3,5);
   const gate=mesh(),a=mesh(),plants=mesh(),motes=mesh();
   wicket(gate,a,plants);verge(plants);
   this.paint('拴马栏',gate,[1.02,.98,.92],[.54,.56,.63]);
   this.paint('石竹与雏菊',plants,[1.04,1.02,.99],[.344,.6,.58]);
   this.lanterns=this.paint('向晚的门灯',a,[.11,.08,.02],[1.16,.95,.76],2,7).node;
   const rand=roll(6452);
   for(let j=0;j<44;j++){
    const near=j>=25,u=-.53+rand()*8,idx=Math.min(6,Math.max(0,Math.floor(u)));
    if(near&&u>1.75&&u<5.09)continue;
    const [x,y,z]=turf((near?42:0)+idx,u-idx,near?1.6+rand()*1.22:-.16-1.4*rand());
    const r=near?.0046+.008*rand():.016+.069*rand();
    const h=y+(near?.076+.117*rand():.34+1.15*rand());
    sparkle(motes,x,h,z,r,r*1.41,0xfff2a6,.94,-.99);
    glow(motes,x,h,z,r*3,r*3,0xffdf5e,.27,-1.1);
   }
   this.pollen=this.paint('流萤',motes,[.38,.42,.3],[1.25,1.14,.93],2,12).node;
   this.load();
  }catch(e){this.dispose();throw e;}
 }
 protected drift(t:number){
  this.pollen.setPosition(.027*sin(t*.517),.019*cos(t*.77),.021*sin(t*.87));
  this.lanterns.setPosition(0,.008*sin(t*2.3),0);
 }
}

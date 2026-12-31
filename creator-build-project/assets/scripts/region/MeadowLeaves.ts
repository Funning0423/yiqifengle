import {Color,Material,MeshRenderer,Node,gfx,isValid,utils} from 'cc';
import {uiNightWeight} from '../ui/NightTint';

// Give the existing eight windbreak trees their own colour, keeping the
// original trunk feet, branch forks, depth, camera culling and lens masks.
// All flecks are in the local tangent plane of the 3D crown. No sprites,
// camera vectors, screen masks, textures or per-frame geometry uploads.
const {abs,min,max,cos,sin,sqrt,hypot}=Math;
const sat=(v:number)=>min(1,max(0,v));
const ease=(v:number)=>{v=sat(v);return v*v*(3-2*v);};
function wash(a:number,b:number,t:number){
 const u=1-t;
 return (Math.round((a>>16)*u+(b>>16)*t)<<16)|
  (Math.round((a>>8&255)*u+(b>>8&255)*t)<<8)|Math.round((a&255)*u+(b&255)*t);
}
function green(v:number){
 if(v<.34)return wash(0x15424b,0x216852,ease(v/.34));
 if(v<.61)return wash(0x216852,0x519347,ease((v-.34)/.27));
 if(v<.82)return wash(0x519347,0x91bc46,ease((v-.61)/.21));
 return wash(0x91bc46,0xdde66a,ease((v-.82)/.18));
}
export function leavesOnHill(model:Node){
 const tree=model.getComponentsInChildren(MeshRenderer).find(r=>r.mesh?.name==='meadow_trees_merged'||r.node.name==='meadow_trees_merged');
 const src=tree?.mesh;
 if(!tree||!src)return;
 const pos=src.readAttribute(0,gfx.AttributeName.ATTR_POSITION);
 const norm=src.readAttribute(0,gfx.AttributeName.ATTR_NORMAL);
 const uv=src.readAttribute(0,gfx.AttributeName.ATTR_TEX_COORD);
 const index=src.readIndices(0);
 if(!pos||!norm||!uv||!index||pos.length!==3392*3||norm.length!==pos.length||uv.length!==3392*2)return;
 let seed=34213;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 const positions:number[]=[],colors:number[]=[],indices:number[]=Array.from(index);
 const vertex=(x:number,y:number,z:number,c:number)=>{
  const id=positions.length/3;
  positions.push(x,y,z);
  colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255,1);
  return id;
 };
 const touches:number[]=[];
 let leaves=0;
 for(let i=0;i<pos.length;i+=3){
  const x=pos[i],y=pos[i+1],z=pos[i+2],a=norm[i],b=norm[i+1],c=norm[i+2];
  const glint=sat(-.57*a+.74*b+.42*c);
  if(abs(uv[2*(i/3)+1]-.5)<.12){
   vertex(x,y,z,wash(0x342831,0x805039,.16+.84*glint));
   continue;
  }
  leaves++;
  // Broad strokes of neighbouring values break the smooth plastic
  // terminator. The lower tier stays cool in the shadow of the upper.
  const high=y>8.5&&z< -29;
  const grade=high?sat((y-9.1)*.115):sat(uv[2*i/3]);
  const wave=.51*sin(2.3*x+.61*z)*cos(3.24*y+.81*x)+.32*sin(4.63*z+1.77*y)+.17*sin(5.01*x-2.06*z);
  const level=.266+.284*grade+.253*glint+.157*b-.056*a+.087*wave+.053*(rand()-.5);
  const push=(high?.177:.104)*wave;
  const X=x+a*push,Y=y+b*push,Z=z+c*push;
  vertex(X,Y,Z,green(level));
  if(rand()<(high?.69:.21))touches.push(X,Y,Z,a,b,c,level,high?1:0);
 }
 if(leaves<3000||leaves>3300)return;

 // Each accent consists of a curved, rounded stroke and occasionally
 // a second shorter one. Most light breaks land on the sunward side.
 for(let i=0;i<touches.length;i+=8){
  const a=touches[i+3],b=touches[i+4],c=touches[i+5],v=touches[i+6];
  const size=touches[i+7]?1:.7;
  let tx=1-a*a,ty=-a*b,tz=-a*c;
  if(abs(a)>.92){tx=-a*c;ty=-b*c;tz=1-c*c;}
  const length=hypot(tx,ty,tz)||1;tx/=length;ty/=length;tz/=length;
  const bx=b*tz-c*ty,by=c*tx-a*tz,bz=a*ty-b*tx;
  const shift=size*(.027+.081*rand());
  const x=touches[i]+shift*a,y=touches[i+1]+shift*b,z=touches[i+2]+shift*c;
  const n=rand()<.33?3:1;
  const value=v+(rand()>.61?-.038:.096)+rand()*.047;
  for(let j=0;j<n;j++){
   const theta=rand()*1.2-.47;
   const width=size*(j?.085+.109*rand():.174+.256*rand());
   const height=width*(.38+.31*rand());
   const C=cos(theta),S=sin(theta),off=j?(j===1?.22:-.20):0;
   const alt=j?(rand()-.52)*.41:0;
   const ink=green(value+j*.037);
   const dab=(u:number,w:number,col:number)=>{
    const U=u*width*C-w*height*S+off,V=u*width*S+w*height*C+alt;
    return vertex(x+U*tx+V*bx,y+U*ty+V*by,z+U*tz+V*bz,col);
   };
   const q=dab(-1,.12,ink);
   dab(-.34,.9,ink);dab(.58,.61,green(value+.055));dab(1,-.11,ink);
   dab(.06,-.88,green(value-.025));dab(-.64,-.62,ink);
   indices.push(q,q+1,q+2,q,q+2,q+3,q,q+3,q+4,q,q+4,q+5);
  }
 }
 // The foot remains embedded in the original hill. Carry the dark
 // heartwood through the fork and show a sliver of sunlight on the bark.
 function branch(x:number,y:number,z:number,X:number,Y:number,Z:number,r:number,w:number){
  const n=positions.length/3;
  for(let i=0;i<=7;i++){
   const a=2*Math.PI*i/7,dx=cos(a),dz=sin(a),t=ease(.38-.48*dx+.34*dz);
   vertex(x+dx*r,y,z+dz*r,wash(0x382937,0x825041,t));
   vertex(X+dx*w,Y,Z+dz*w,wash(0x302735,0x634037,t));
   const k=n+2*i;
   if(i)indices.push(k-2,k,k+1,k-2,k+1,k-1);
  }
 }
 // Coordinates are local to the two large trunks of env_meadow.
 for(const [x,y,z,k]of [[17,7.257,-39,1],[-27,.331,-37,.71]]){
  branch(x,y-.27,z,x,y+1.16,z,.59*k,.315*k);
  branch(x,y+.84,z,x-1.36*k,y+2.27*k+.4,z+.27,.259*k,.115*k);
  branch(x-1.34*k,y+2.27*k+.4,z+.27,x-2.44*k,y+3.44*k+.4,z+.11,.141*k,.068*k);
  branch(x+.02,y+1.33,z,x+1.63*k,y+2.67*k+.63,z+.14,.21*k,.083*k);
 }
 const before=tree.getSharedMaterial(0);
 if(!before||positions.length/3>=65535)return;
 const mesh=utils.createMesh({positions,colors,indices},undefined,{calculateBounds:true});
 mesh.name='丘上的夏荫';
 const mat=new Material(),color=new Color();
 let night=-1;
 const paint=()=>{
  const t=Math.round(255*uiNightWeight());
  if(t===night)return;
  night=t;
  color.set(255-Math.round(.77*t),255-Math.round(.53*t),255-Math.round(.25*t),255);
  mat.setProperty('mainColor',color);
 };
 const dispose=()=>{
  if(isValid(tree,true)&&tree.mesh===mesh){
   tree.mesh=src;tree.setSharedMaterial(before,0);
  }
  if(isValid(mat,true))mat.destroy();
  if(isValid(mesh,true))mesh.destroy();
 };
 try{
  mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  paint();
  tree.mesh=mesh;tree.setSharedMaterial(mat,0);
  return {paint,dispose};
 }catch(e){dispose();throw e;}
}

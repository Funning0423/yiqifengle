import {Color,Mat4,Vec3,Director,Material,Mesh,MeshRenderer,Node,director,gfx,isValid,utils} from 'cc';
import {onDayNightChange} from '../world-r1/DayNightContract';
import {LAKESIDE_BALLOON_LANDING,LAKESIDE_PATH_V4,lakesidePathV4Local} from './LakesideBalloon';
import {lakesideAttrToFloat} from './LakesideStaticMerge';
import {easeRegionBoardLight,regionNightNow} from './RegionBoardNight';

type V=[number,number,number];
const {abs,min,max,hypot,sin,cos,floor,PI}=Math,TAU=PI*2;
const sat=(t:number)=>min(1,max(0,t)),smooth=(x:number)=>{const t=sat(x);return t*t*(3-2*t);};
const lerp=(a:number,b:number,u:number)=>a+(b-a)*u;
function tint(a:number,b:number,u:number){
 u=sat(u);return (Math.round(lerp(a>>16,b>>16,u))<<16)|(Math.round(lerp(a>>8&255,b>>8&255,u))<<8)|Math.round(lerp(a&255,b&255,u));
}
function seed(x:number,z:number){
 let n=Math.imul(x,0x1b873593)^Math.imul(z,0x85ebca6b);
 n=Math.imul(n^(n>>>16),0x7feb352d);return ((n^(n>>>15))>>>0)/4294967296;
}
function cloud(x:number,z:number){
 const i=floor(x),j=floor(z),u=smooth(x-i),w=smooth(z-j);
 return lerp(lerp(seed(i,j),seed(i+1,j),u),lerp(seed(i,j+1),seed(i+1,j+1),u),w);
}
class Paint {
 positions:number[]=[];indices:number[]=[];colors:number[]=[];
 v(x:number,y:number,z:number,c:number,a=1){
  const k=this.positions.length/3;this.positions.push(x,y,z);
  this.colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255,a);return k;
 }
 quad(a:number,b:number,c:number,d:number){this.indices.push(a,b,c,a,c,d);}
}

// Use the same half-float decoder as the lake's static merge. The terrain
// instance is at the origin, with unit scale. Never sample merged vertices
// (they include bridges, houses, and the underside of a much larger island).
function landAttributes(mesh:Mesh){
 function attr(key:gfx.AttributeName){
  const raw=mesh.readAttribute(0,key),fmt=mesh.readAttributeFormat(0,key);
  if(!raw||!fmt)throw Error('Missing lake attribute '+key);
  return raw instanceof Float32Array?raw:lakesideAttrToFloat(raw,fmt,false);
 }
 const p=attr(gfx.AttributeName.ATTR_POSITION),uv=attr(gfx.AttributeName.ATTR_TEX_COORD);
 const ix=mesh.readIndices(0);if(!ix)throw Error('Missing lake topology');
 return {p,uv,ix};
}

// The first ridge drops more than five metres in two metres of run.
// Its trunks already penetrate the GLB. Keep the exact triangles and paint
// the contact in slope space, including the part in front of each trunk.
function woodedRidge(land:Paint,roots:readonly V[]){
 const p=land.positions,mid=new Map<number,number>();
 function colour(x:number,y:number,z:number){
  const warm=cloud(.093*x+.072*y,.18*z-.035*x),leaf=cloud(.31*x,.36*z-.24*y);
  const high=smooth((y-.6)/6.9);
  let c=tint(0x245d58,0x89b76d,.15+.36*warm+.17*leaf+.265*high);
  let shade=0;
  for(const [a,b,d] of roots){
   const dx=x-a+.39;if(abs(dx)>3.2)continue;
   const dy=y-b+.05,dz=z-d-.24;
   shade=max(shade,1-.118*dx*dx-.31*dy*dy-.41*dz*dz);
  }
  c=tint(c,0x134c4d,.79*smooth(shade));
  return tint(c,0x8cbcb6,.084+.11*(1-high));
 }
 function split(a:number,b:number){
  const key=min(a,b)*65536+max(a,b),old=mid.get(key);
  if(old!==undefined)return old;
  const x=(p[3*a]+p[3*b])*.5,y=(p[3*a+1]+p[3*b+1])*.5,z=(p[3*a+2]+p[3*b+2])*.5;
  const v=land.v(x,y,z,colour(x,y,z));mid.set(key,v);return v;
 }
 function face(a:number,b:number,c:number,depth:number){
  if(!depth){land.indices.push(a,b,c);return;}
  const u=split(a,b),v=split(b,c),w=split(c,a);
  face(a,u,w,depth-1);face(u,b,v,depth-1);
  face(w,v,c,depth-1);face(u,v,w,depth-1);
 }
 return {colour,face};
}

// The lake ends at x=±50, z=-53 and z=37. The original sloping bank falls
// below the water *outside* that rectangle at the two back corners and
// four small coves. Bury both ends of each new shoulder in existing land;
// only the narrow wet rim enters the lake. All colours use the ridge grade.
function farBank(land:Paint){
 function strip(n:number,section:(i:number)=>void){
  for(let i=0;i<=n;i++){
   const start=land.positions.length/3;section(i);
   if(i)for(let j=0;j<6;j++){
    const k=start+j;land.quad(k-7,k-6,k+1,k);
   }
  }
 }
 function lip(x:number,z:number,dx:number,dz:number,w:number,h:number){
  const sun=cloud(x*.254,z*.208),warm=cloud(x*.103-z*.04,z*.134+x*.064);
  const meadow=tint(0x32776b,0xbaca74,.24*sun+.72*warm);
  const put=(d:number,y:number,c:number)=>land.v(x+dx*d,y,z+dz*d,c);
  put(-.35,-.15,0x52877f);
  put(0,min(h,.042),tint(0x83a999,0xbdd1af,sun));
  put(.29+.27*warm,min(h,.126),tint(0x907f60,0xe3d494,.63*sun+.22*warm));
  put(.83+.17*sun,h*.66,tint(meadow,0x355e52,.4));
  put(.8+w*.17,h,tint(meadow,0xd4db8b,.12+.15*sun));
  put(.48+w*.56,h*(.77+.31*warm),tint(meadow,0x296a63,.18));
  put(w,-.675,0x447f68);
 }
 for(const sign of [-1,1]){
  // The terraces trail off below the original turf before the ring trees.
  // Keep the small ring rocks at z=-9 and the near lantern bank exposed.
  strip(98,i=>{
   const z=-53+.75*i,wind=cloud(z*.157,sign*4.7);
   const corner=smooth((-z-29)/9),rock=smooth((abs(z+9)-2)/5);
   const lobe=rock*(.9+2.22*cloud(z*.087+sign*3,7.2)+.68*wind);
   const x=lerp(45.2+.65*cos(.28*z+sign)-lobe,49.4-lobe,corner);
   const rise=.165+rock*(.22+.36*wind)+.65*corner;
   const end=smooth((z+53)/2.1)*smooth((20.5-z)/6);
   lip(sign*x,z,sign,0,62.8-x,lerp(-.32,rise,end));
  });
 }
 // The front edge continues to z=37. Round back into the eastern bank
 // under the last group of firs, without moving the landing or its trees.
 strip(88,i=>{
  const x=16+.5*i,turn=smooth((x-40.3)/12.81);
  const bend=.411*cos(.63*x+.331)+.247*sin(1.27*x);
  const z=34.682+.778*cloud(x*.211,2.6)+bend-6.515*turn;
  const h=(.428+.364*cloud(x*.242,4.3)+.127*cos(.742*x))*(1-.51*smooth((x-49.5)/2));
  const end=smooth((x-16)/5.5)*smooth((60-x)/7.7);
  lip(x,z,0,1,7.13+5.473*turn+.48*cos(.255*x),lerp(-.397,h,end));
 });
 for(const [x,r] of [[-27.1,4.8],[-5.1,3.3],[16.2,4.6],[35.8,6.1]]){
  strip(18,i=>{
   const t=i/9-1,a=x+r*t,z=-54+2.38*(1-t*t)+.21*sin(a*1.35);
   lip(a,z,0,-1,3.8,.177+.077*cloud(.718*a,.11*z));
  });
 }
}

// The same glTF triangles carry the colour break at each tree, village
// and shoreline. Never build horizon cards or shift the mountains when the
// camera rolls. Atlas columns here refer to the r5h land material only.
function colourRanges(meshes:Mesh[],roots:readonly V[]){
 const ranges=new Paint(),ridge=woodedRidge(ranges,roots);
 for(let layer=0;layer<meshes.length;layer++){
  const {p,ix,uv}=landAttributes(meshes[layer]),base=ranges.positions.length/3;
  const far=layer===1,plain=layer===0;
  if(ix.length<300||p.length!==uv.length*1.5)throw Error('Lake valley layout');
  const normal=new Float32Array(p.length),map=new Map<number,number>(),link=new Int32Array(p.length/3);
  // Faces in the source are split at UV seams. Join only the normals at
  // coincident positions, retaining both sides of every material boundary.
  for(let k=0;k<p.length;k+=3){
   const key=(Math.round(p[k]*128)*32768+Math.round(p[k+1]*128))*131072+Math.round(p[k+2]*128);
   const i=map.get(key)??k;link[k/3]=i;if(i===k)map.set(key,k);
  }
  for(let k=0;k<ix.length;k+=3){
   const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;
   const ax=p[b]-p[a],ay=p[b+1]-p[a+1],az=p[b+2]-p[a+2],bx=p[c]-p[a],by=p[c+1]-p[a+1],bz=p[c+2]-p[a+2];
   const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
   const w=1/Math.sqrt(.001+hypot(x,y,z));
   for(let j=k;j<k+3;j++){
    const i=link[ix[j]];normal[i]+=x*w;normal[i+1]+=y*w;normal[i+2]+=z*w;
   }
   if(!far)ranges.indices.push(base+ix[k],base+ix[k+1],base+ix[k+2]);
  }
  for(let k=0;k<p.length;k+=3){
   const x=p[k],y=p[k+1],z=p[k+2],i=link[k/3],a=normal[i],b=normal[i+1],c=normal[i+2];
   const sun=sat(.29+(.516*a+.39*b+.356*c)/(.001+hypot(a,b,c)));
   const h=cloud(x*.052+z*.039,z*.060-.022*x),mist=cloud(.027*x,.043*z);
   const d=hypot(x,z+8),slot=floor(uv[k/3*2]*16);
   let tone:number;
   if(far){
    // Distant blue ridges sit beyond the emerald shoulder of the valley.
    const back=slot===6||slot===7||slot===15;
    const height=smooth((y+.8)/(back ? 36:20));
    const air=back ? .21+.38*smooth((d-94)/132):.062+.22*smooth((d-54)/65);
    const shadow=back?0x28657a:0x136354;
    const colour=back?0x66a9b5:0x68b073;
    tone=tint(shadow,colour,.46*sun+.29*height+.17*h+.08*mist);
    if(slot===3)tone=tint(tone,0xc6daa6,.35);
    if(slot===15)tone=tint(tone,0xf5f8e5,.56+.28*sun);
    tone=tint(tone,0x95c9cc,air+.18*(1-smooth(y/11)));
    if(slot===1||slot===2)tone=ridge.colour(x,y,z);
   }else if(plain&&slot===4){
    const high=smooth((y-.08)/4.7),fog=smooth((d-22)/75);
    const lit=sat(.39*sun+.27*h+.22*high+.15*mist);
    tone=tint(0x175e4e,0x8cb955,lit);
    tone=tint(tone,0x478a89,fog*.52);
    tone=tint(tone,0xd9e590,.24*sun*high*(1-fog));
    if(abs(x)>40&&z<28){
     const pool=cloud(x*.14-z*.081,z*.112+x*.078);
     const light=tint(0x22645c,0xbad36d,.61*pool+.25*h+.14*sun);
     tone=tint(tone,light,.8*smooth((abs(x)-40)/9)*smooth((28-z)/8));
    }
   }else if(plain&&slot>=13){
    tone=tint(0x996b45,0xf4d999,.63*sun+.37*mist);
   }else{
    tone=tint(0x497a76,0xb8bd8a,.26*h+.26*sun+.38*smooth((y+.01)/.28));
    if(!plain)tone=tint(tone,0x719f8c,.57);
   }
   ranges.v(x,y,z,tone);
  }
  if(far)for(let k=0;k<ix.length;k+=3){
   const a=ix[k],b=ix[k+1],c=ix[k+2],slot=floor(uv[2*a]*16);
   const x=min(abs(p[3*a]),abs(p[3*b]),abs(p[3*c]));
   const detail=slot===1||slot===2 ? x<35?3:x<58?2:0 : 0;
   ridge.face(base+a,base+b,base+c,detail);
  }
 }
 farBank(ranges);
 return ranges;
}

// Sample only the sloping outer field. Keep the cabin path and the rock
// islets out of this lookup. Values are in the same local frame as the glTFs.
type WoodFloor=ReturnType<typeof woodFloor>;
function woodFloor(mesh:Mesh){
 const {p,uv,ix}=landAttributes(mesh);
 const grid=new Map<number,number[]>(),key=(x:number,z:number)=>floor(z/7)*64+floor(x/7);
 for(let i=0;i<ix.length;i+=3){
  if(abs(uv[ix[i]*2]-.28125)>.009)continue;
  const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
  const x0=min(p[a],p[b],p[c]),x1=max(p[a],p[b],p[c]);
  const z0=min(p[a+2],p[b+2],p[c+2]),z1=max(p[a+2],p[b+2],p[c+2]);
  if(z0> -23&&z1<35&&x0> -30&&x1<30)continue;
  for(let j=floor(z0/7);j<=floor(z1/7);j++)for(let l=floor(x0/7);l<=floor(x1/7);l++){
   const k=j*64+l;let row=grid.get(k);if(!row){row=[];grid.set(k,row);}row.push(i);
  }
 }
 return (x:number,z:number)=>{
  let surface=-20;
  for(const k of grid.get(key(x,z))||[]){
   const a=3*ix[k],b=3*ix[k+1],c=3*ix[k+2];
   const ax=p[a],az=p[a+2],bx=p[b]-ax,bz=p[b+2]-az,cx=p[c]-ax,cz=p[c+2]-az;
   const t=bx*cz-bz*cx;if(abs(t)<1e-7)continue;
   const u=((x-ax)*cz-(z-az)*cx)/t,v=(bx*(z-az)-bz*(x-ax))/t;
   if(u<-.00001||v<-.00001||u+v>1.00001)continue;
   surface=max(surface,p[a+1]*(1-u-v)+p[b+1]*u+p[c+1]*v);
  }
  return surface;
 };
}

type OuterTree={node:Node;at:V;sx:number;sy:number;pine:boolean};
function coppices(ranges:Paint,wash:Paint,trees:OuterTree[],floorAt:WoodFloor){
 const core=0x285d55,leaf=0x4e9075;
 function crown(x:number,y:number,z:number,w:number,h:number,d:number,shade:number,lit:number){
  const n=7,start=ranges.positions.length/3;
  for(let j=0;j<=4;j++){
   const phase=j*.25*PI,rad=sin(phase),dy=-cos(phase);
   for(let i=0;i<n;i++){
    const a=TAU*(i+.18*j)/n,c=cos(a),s=sin(a);
    const sun=.31+.47*dy+.23*s+.21*c;
    ranges.v(x+rad*w*c,y+h*dy,z+rad*d*s,tint(shade,lit,sun));
    if(j){
     const k=start+n*j+i,p=i===n-1?k-n+1:k+1;
     ranges.quad(k-n,p-n,p,k);
    }
   }
  }
 }
 // The upper rim is in the middle distance on the balloon route. Keep each
 // species, measured glTF height, and position. Broad light is shared with
 // the slope instead of exposing the dark undersides of the garden palette.
 function ringTree(x:number,h:number,z:number,s:number,t:number,pine:boolean){
  const k=sin(x+2*z),trunk=pine?.132:.153,tilt=k*.11;
  const emit=(rings:number[][],n:number,angle=0)=>{
   const start=ranges.positions.length/3;
   for(let j=0;j<rings.length;j++){
    const [y,w,d,colour,offset=0,slope=0]=rings[j];
    for(let i=0;i<n;i++){
     const a=angle+TAU*i/n,u=cos(a),v=sin(a),r=1+.06*cos(3*a+x)-.039*sin(5*a+z);
     const light=.16*u+.136*v+.031*cos(4*a+j);
     const tone=tint(colour,light>=0?0xffedac:0x164c52,abs(light));
     ranges.v(x+(w*u*r+offset)*s,h+(y+slope*(.52*sin(3*a+z)+.27*v+.21*u))*t,z+d*r*v*s,tone);
     if(j){
      const b=start+j*n+i,c=i===n-1?b-n+1:b+1;
      ranges.quad(b-n,c-n,c,b);
     }
    }
   }
  };
  emit([[-.17,.29,.23,0x456553],[.12,.22,.19,0x6d5c40],[.47,trunk,trunk*.83,0x816044,tilt*.2],
   [1.54,.071,.081,0xb48554,tilt]],8);
  if(pine){
   for(let j=0;j<4;j++){
    const r=.94-.147*j,y=.55+.438*j,b=tint(0x307263,0x689763,.13+j*.25);
    emit([[y+.23,0,0,0x31645d],[y+.009,r*.79,r*.8,b,tilt,.126],
     [y+.145,r,r*.917,tint(b,0x76a665,.21),tilt,.122],
     [y+.42,r*.72,r*.67,tint(b,0x92b96a,.42),tilt*.91,.129],
     [y+.82,r*.34,r*.32,j===3?0xb5c774:0x83a962,tilt*.73,.078],
     [y+1.046,0,0,0xc4cf74,tilt*.46]],12,.301*j);
   }
  }else{
   crown(x,h+1.781*t,z,.811*s,.748*t,.779*s,0x336f59,0xabbf63);
   for(let j=0;j<9;j++){
    const a=j*2.4+z,u=cos(a),v=sin(a),m=.58-.055*j;
    const y=1.437+j*.115+.09*sin(x+j);
    const col=tint(0x79a45c,0xd0d370,j*.111);
    crown(x+s*m*u,h+y*t,z+s*m*v,s*(.425+.083*k),t*(.363+.071*k),s*.413,j<4?0x376f59:0x508856,col);
   }
  }
 }
 function cast(x:number,z:number,w:number,d:number,alpha:number){
  // The glTF grass stops at the sand. woodFloor returns -20 outside the
  // footprint. Shorten a fringe at the first missing face, never stretch a
  // translucent triangle through the cliff all the way to that sentinel.
  const base=floorAt(x,z);if(base<.045)return;
  const start=wash.positions.length/3,n=11;
  const rim:number[]=[];
  for(let i=0;i<n;i++){
   const a=TAU*i/n,u=w*cos(a),v=d*sin(a)+.17*u;
   let limit=0;
   for(let j=1;j<=8;j++){
    const sample=floorAt(x+u*j/8,z+v*j/8);
    if(sample<.035||abs(sample-base)>1.55)break;
    limit=j/8;
   }
   rim.push(limit);
  }
  for(let j=0;j<=4;j++){
   for(let i=0;i<n;i++){
    const a=TAU*i/n,t=j*.25,r=rim[i]*t,px=x+w*r*cos(a),pz=z+d*r*sin(a)+w*r*.17*cos(a);
    const y=floorAt(px,pz);
    if(y<.035||abs(y-base)>1.55)wash.v(x,base+.052,z,core,0);
    else wash.v(px,y+.052,pz,core,alpha*(1-smooth((t-.25)/.75)));
    if(j){
     const k=start+n*j+i,p=i===n-1?k-n+1:k+1;
     wash.quad(k-n,p-n,p,k);
    }
   }
  }
 }
 for(let k=0;k<trees.length;k++){
  const {at:[x,,z],sx,sy,pine}=trees[k],h=floorAt(x,z);
  ringTree(x,h-.026,z,sx,sy,pine);
  cast(x-.69,z-.26,2.35,1.26,.49);
  for(let i=0;i<10;i++){
   const a=(i-.85)*2.39996+z,d=.42+4.1*seed(k+13,i);
   const tx=x+d*cos(a),tz=z+d*.59*sin(a),ty=floorAt(tx,tz);
   if(ty<.16||abs(ty-h)>2.5)continue;
   const w=.37+1.07*seed(i+7,k+25),r=w*(.39+seed(k,i+37)*.76);
   const top=tint(0x6ba666,0xc3d87c,seed(k+15,i+77));
   crown(tx,ty+r*.19,tz,w,r,w*.82,core,top);
   if(i<4){
    crown(tx+w*.43,ty+r*.68,tz+.21,w*.66,r*.73,w*.51,leaf,top);
    cast(tx-.213,tz-.173,w*1.6,w,.42);
   }
  }
 }
 // A few willow clumps on the broad grassy shoulders. Place every lobe
 // on its own measured face. Keep long, open intervals between stands.
 for(const [x,z,size] of [[-61,-34,1.58],[-66,-7,1.95],[-57,13,1.21],[64,-38,1.22],[61,-4,1.53],[52,19,.96]]){
  for(const [u,v,r,h] of [[-1.22,-.32,.89,.48],[0,0,1.1,.83],[1.16,.43,.76,.58]]){
   const tx=x+u*size,tz=z+v*size,ty=floorAt(tx,tz);
   if(ty<.18)continue;
   const top=tint(0x619669,0xb4c875,cloud(tx*.51,tz*.41));
   crown(tx,ty+.24*size,tz,r*size,h*size,.84*r*size,0x2b675e,top);
  }
 }
}

// The village glass is atlas entry (12,15). Lantern paper is (2,15).
// Reuse those faces, including the small attic vents. Window borders and
// rafters keep their own material. No extra plane in front of each house.
function villageLamps(model:Node){
 const lit=new Paint(),pos=new Vec3(),world=new Mat4(),inverse=new Mat4();
 Mat4.invert(inverse,model.worldMatrix);
 for(const child of model.children){
  const house=/^LK_house_[ABC]_i/.test(child.name),paper=/^LK_lantern_i|^LK_buoy_lantern_/.test(child.name);
  if(!house&&!paper)continue;
  const r=child.getComponentsInChildren(MeshRenderer)[0],m=r?.mesh;
  if(!m)continue;
  Mat4.multiply(world,inverse,r.node.worldMatrix);
  const {p,uv,ix}=landAttributes(m),ids=new Map<number,number>();
  const slot=house?12:2;
  // glTF V is flipped by some Creator importers. The second atlas row on
  // a house with the same U contains the clay ridges up on the roof.
  const tones=[...new Set(Array.from({length:uv.length/2},(_,i)=>Math.round(16*uv[i*2+1]-.5)))];
  const flipped=!tones.includes(15);
  for(let j=0;j<ix.length;j+=3){
   const i=ix[j];
   if(floor(uv[i*2]*16)!==slot||floor(uv[i*2+1]*16)!==(flipped?0:15))continue;
   for(let h=j;h<j+3;h++){
    const v=ix[h];let k=ids.get(v);
    if(k===undefined){
     const x=p[v*3],y=p[v*3+1],z=p[v*3+2];
     const reach=house?1.006:1.099;
     Vec3.transformMat4(pos,pos.set(x*reach,y,z*reach),world);
     const c=house?tint(0xffb14f,0xffefae,sat(.45+sin(y*4.7)*.42)):0xffde79;
     k=lit.v(pos.x,pos.y,pos.z,c);ids.set(v,k);
    }
    lit.indices.push(k);
   }
  }
  if(paper&&ids.size){
   const {x,y,z}=child.position;
   const a=lit.v(x,y-.072,z,0xffbc52,.616);
   for(let j=0;j<=14;j++){
    const r=TAU*j/14;
    const k=lit.v(x+.89*cos(r),y-.072,z+.76*sin(r),0xff9936,0);
    if(j)lit.indices.push(a,k-1,k)
   }
   for(let side=0;side<2;side++){
    const b=lit.v(x,y,z,0xffdb7a,.73);
    for(let j=0;j<=16;j++){
     const t=TAU*j/16,f=.49*cos(t);
     const k=lit.v(x+(side?f:0),y+.53*sin(t),z+(side?0:f),0xffa734,0);
     if(j)lit.indices.push(b,k-1,k)
    }
   }
  }
 }
 return lit;
}

// From the balloon, the back of the landing hill originally ended in
// open air beyond the last strip of lake at z=37. Roll the grass over
// this saddle, below the ring trees and well behind the mooring.
function landingSaddle(turf:Paint){
 const m=94,n=78;
 for(let i=0;i<=m;i++){
  const x=lerp(-25.5,13.89,i/m);
  const rim=33.389+.72*sin(x*.427)+.32*cos(.863*x-.713);
  const side=smooth((x+25.5)/5.61)*smooth((13.89-x)/7.47);
  const spine=46.837+2.35*cos(.18*x)+.817*sin(.864*x);
  for(let j=0;j<=n;j++){
   const z=lerp(rim,73.774,j/n);
   const w=cloud(.23*x+.056*z,.298*z-.117*x);
   const pool=cloud(.477*x-.31*z,.81*z+.17*x);
   const d=cloud(.157*x+.11*z,.089*z-.014*x);
   const b=smooth((z-rim)/5.291);
   const swell=smooth((z-rim)/(spine-rim))*smooth((73-z)/(73-spine));
   const edge=side*smooth((z-rim)/3.473)*smooth((73.774-z)/13.13);
   const y=lerp(-1.638,.519+.173*w+.097*b+(1.244*d+.379*w+.097*sin(x*.448))*swell,edge);
   const sun=sat(.26+.395*w+.211*pool+.17*d-.16*smooth((z-42)/10.516));
   const green=sun<.54?tint(0x33796a,0x78af6f,sun/.54):tint(0x78af6f,0xbccf78,(sun-.54)/.46);
   const c=tint(green,0x429281,smooth((z-48)/13.6)*.49);
   const h=turf.v(x,y,z,c);
   if(i&&j)turf.quad(h-n-2,h-n-1,h,h-1)
  }
 }
}

function readSoil(mesh:Mesh){
 const {p,uv,ix}=landAttributes(mesh);
 const faces:number[]=[],field:number[]=[],slope:number[]=[],hills:number[]=[],village:number[]=[];
 const bins=new Map<number,number[]>(),bin=(x:number,z:number)=>floor(z)*128+floor(x);
 for(let k=0;k<ix.length;k+=3){
  const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;
  const z0=min(p[a+2],p[b+2],p[c+2]),z1=max(p[a+2],p[b+2],p[c+2]);
  if(z1<6&&z0> -20&&abs(uv[2*ix[k]]-.28125)<.008&&
    min(p[a+1],p[b+1],p[c+1])>.54&&max(p[a+1],p[b+1],p[c+1])<.60){
   village.push(k);continue;
  }
  if(z1<18||z0>74)continue;
  const x0=min(p[a],p[b],p[c]),x1=max(p[a],p[b],p[c]);
  if(x1< -46||x0>47)continue;
  const y0=min(p[a+1],p[b+1],p[c+1]),y1=max(p[a+1],p[b+1],p[c+1]);
  const u=uv[2*ix[k]],grass=abs(u-.28125)<.008;
  if(grass&&z0>21&&y0>.54&&y1<.60)field.push(k);
  else if(z0>20&&y1>.10&&y1<.56&&(abs(u-.65625)<.008||abs(u-.71875)<.008))slope.push(k);
  else{if(grass&&z1>20)hills.push(k);continue;}
  // Only the landing bank is used for seating plants and timbers.
  if(z0>33||x1< -23||x0>22)continue;
  faces.push(k);
  for(let z=floor(z0);z<=floor(z1);z++)for(let x=floor(x0);x<=floor(x1);x++){
   const key=bin(x,z);let bucket=bins.get(key);if(!bucket)bins.set(key,bucket=[]);bucket.push(k);
  }
 }
 if(field.length<40||!faces.length)throw Error('Unexpected lake terrain');
 function floorAt(x:number,z:number){
  const bucket=bins.get(bin(x,z));if(!bucket)return -Infinity;
  for(let j=0;j<bucket.length;j++){
   const k=bucket[j],a=ix![k]*3,b=ix![k+1]*3,c=ix![k+2]*3;
   const u=x-p[a],w=z-p[a+2],s=p[b]-p[a],t=p[b+2]-p[a+2],e=p[c]-p[a],f=p[c+2]-p[a+2];
   const d=s*f-t*e;if(abs(d)<1e-9)continue;
   const r=(f*u-e*w)/d,l=(s*w-t*u)/d;
   if(r>=-.000001&&l>=-.000001&&r+l<1.000001)return p[a+1]+r*(p[b+1]-p[a+1])+l*(p[c+1]-p[a+1]);
  }
  return -Infinity;
 }
 // Monotone for this particular stretch of bank. The lip takes its shape
 // from LK_terrain, including its irregular notches at the edge of the lake.
 function shore(x:number){
  let a=20,b=x< -15?26:25;
  for(let j=0;j<14;j++){const m=(a+b)*.5;if(floorAt(x,m)>=.5498)b=m;else a=m;}
  return b;
 }
 const [bx,,bz]=LAKESIDE_BALLOON_LANDING.mooringLocal;
 if(abs(floorAt(bx,bz)-.575)>.025)throw Error('Lake landing datum mismatch');
 return {p,ix,field,hills,slope,floorAt,shore,village};
}
type Soil=ReturnType<typeof readSoil>;

function towpath(){
 const {p0Local}=LAKESIDE_PATH_V4,[bx,,bz]=LAKESIDE_BALLOON_LANDING.mooringLocal;
 const knots:V[]=[[bx,0,bz],[p0Local[0],0,p0Local[1]],...lakesidePathV4Local().pts,
  [2.51,0,25.52],[1.63,0,25.77],[.73,0,25.76],[-1.28,0,25.27],[-3.22,0,25.53],[-5.1,0,26.6],[-7.6,0,27.2]];
 const legs:{x:number;z:number;u:number;v:number;inv:number}[]=[];
 for(let i=1;i<knots.length;i++){
  const a=knots[i-1],b=knots[i],u=b[0]-a[0],v=b[2]-a[2];
  legs.push({x:a[0],z:a[2],u,v,inv:1/(u*u+v*v)});
 }
 return (x:number,z:number)=>{
  if(x< -11||x>13||z<22||z>30)return 4;
  let d=16;
  for(let i=0;i<legs.length;i++){
   const l=legs[i],u=x-l.x,v=z-l.z,t=sat((u*l.u+v*l.v)*l.inv);
   const dx=u-l.u*t,dz=v-l.v*t;d=min(d,dx*dx+dz*dz);
  }
  return Math.sqrt(d);
 };
}

function garden(soil:Soil){
 const {p,ix,field,slope,hills,shore,floorAt,village}=soil;
 const turf=new Paint(),herbs=new Paint(),bank=new Paint(),lake=new Paint(),glaze=new Paint();
 const trail=towpath(),[bx,,bz]=LAKESIDE_BALLOON_LANDING.mooringLocal;
 let random=21478339;
 const rng=()=>{random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296;};
 const pick=(a:number,b:number)=>lerp(a,b,rng());

 // Broken sunlight, meadow washes, and a lightly worn footpath. The colour
 // follows the exact measured exit arcs instead of a straight basket chord.
 function brush(x:number,z:number,y:number,d:number,span:number){
  // The original bank is a fan with several metre-long spokes. Band-limit
  // the tiny daubs to the actual vertex spacing. Otherwise a single dab can
  // grow into a sharp ray all the way across the lawn on the descent.
  const shade=cloud(.24*x+.08*z,.19*z-.11*x),pool=cloud(.49*x-.44*z,.75*z+.17*x);
  const tips=cloud(2*x+.6*z,2.7*z-.32*x),dust=cloud(7.1*x,8.8*z);
  const wash=smooth((1.32-span)/.94),clear=smooth((.58-span)/.34);
  const wind=cloud(.233*x+.06*z,.503*z-.22*x);
  const light=sat(.45+.58*(shade-.44)+.22*(wind-.49)+wash*.28*(pool-.48)+clear*(.187*(tips-.5)+.101*(dust-.5)));
  let c=light<.49?tint(0x448b76,0x85b66d,light/.49):tint(0x85b66d,0xd8da79,(light-.49)/.51);
  c=tint(c,0x519c76,.48*smooth((.567-y)/.018));
  if(y<.549){
   const wet=tint(0x546e68,0xb89674,smooth((y+.03)/.36));
   return tint(tint(wet,0xf3d28a,.31*pool),c,smooth((y-.26+.18*(tips-.5))/.30));
  }
  const pad=hypot((x-bx)*.71,(z-bz)*.66);
  const r=min(d,pad)+.31*(pool-.5)+.24*(tips-.5)+.18*(dust-.5);
  const road=tint(0xc5976b,0xf9dfaa,.3*shade+.37*tips+.41*dust);
  const end=smooth((x+7.56)/4.4);
  c=tint(c,0xd2ce80,.72*end*smooth((.88-r)/.5));
  c=tint(c,road,.92*end*smooth((.61-r)/.39));
  // Worn grass under the mooring and the sloping half-step outside its door.
  const hollow=hypot((x-bx+.10)*.94,(z-bz-.10)*1.25);
  c=tint(c,0x5f7161,.62*smooth((1.25-hollow)/.79));
  return tint(c,0x786b50,.19*smooth((.8-hypot(x-8.68,z-25.73))/.58));
 }
 // Refinement never lifts a triangle off its original plane. The 1.1 mm
 // offset by the boots keeps the 1.9 mm projected foot shadow visible.
 function villageColour(x:number,z:number){
  const high=cloud(.267*x+.076*z,.378*z-.14*x),low=cloud(.516*x,.784*z);
  const cool=cloud(x*.131-.384,z*.136);
  let c=tint(0x468573,0xb0ce72,.18+.46*high+.263*low+.18*cool);
  // A sliver of reflected sky on the shaded north edge and a warm
  // contact wash at each house. Footpath caps remain above this grass.
  const wall=min(hypot((x+12.5)*.82,z+6),hypot(x+18.6,z+11.6),hypot(x+11.2,z+13.4),hypot((x-17)*.84,z+7.6));
  c=tint(c,0x326660,.57*smooth((4.3-wall-.526*low)/2.56));
  return tint(c,0xc3da97,.242*smooth((.565-abs(z+.5)*.027)*1.45));
 }
 function colourLand(list:number[],distant:boolean,hamlet=false){
  const base=new Map<number,number>(),mid=new Map<number,number>();
  const X:number[]=[],Y:number[]=[],Z:number[]=[],span:number[]=[],alpha:number[]=[],solid:number[]=[],soft:number[]=[];
  function add(x:number,y:number,z:number){
   const k=X.length,d=distant?4:trail(x,z),close=sat(1-abs(z-25)/6)*sat(1-abs(x-6)/14);
   // Keep the high-frequency strip beneath the boots. Track the drifting
   // basket as well, so every metre under the high lens has several samples.
   const glide=hypot((x+1.9-(z-31)*.25)/7.8,(z-30.9)/6.4);
   const local=.126+.13*min(3,max(0,d-.59))+.47*(1-close)+.05*max(0,abs(z-26)-3);
   const size=hamlet?.663:distant?2.85+.03*abs(x):min(local,.298+.068*glide+.8*smooth((glide-.75)/.86));
   X.push(x);Y.push(y);Z.push(z);span.push(size);
   alpha.push(distant ? .87*smooth((z-19)/10)*smooth((74-z)/15)*smooth((46-abs(x))/16):1);
   return k;
  }
  function vert(i:number){
   let k=base.get(i);if(k===undefined){k=add(p[3*i],p[3*i+1],p[3*i+2]);base.set(i,k);}return k;
  }
  function draw(i:number,softEdge:boolean){
   const out=softEdge?soft:solid;if(out[i]!==undefined)return out[i];
   const x=X[i],y=Y[i],z=Z[i],d=trail(x,z),g=softEdge?glaze:turf;
   const tone=hamlet?villageColour(x,z):distant?tint(0x498676,0xbccf78,cloud(x*.115,z*.22)*.62+.38*cloud(x*.35-.24*z,z*.31)):brush(x,z,y,d,span[i]);
   const lift=hamlet?.003:distant ? .031:.0011+.003*smooth((d-.45)/1.2)+.004*smooth((abs(z-25)-5)/8);
   return out[i]=g.v(x,y+lift,z,tone,alpha[i]);
  }
  function cost(a:number,b:number){
   const s=(span[a]+span[b])*.5,x=X[a]-X[b],z=Z[a]-Z[b];return (x*x+z*z)/(s*s);
  }
  function face(a:number,b:number,c:number,depth:number){
   const u=cost(a,b),v=cost(b,c),w=cost(c,a);
   if(depth>=18||max(u,v,w)<=1){
    if(distant&&!alpha[a]&&!alpha[b]&&!alpha[c])return;
    const g=distant?glaze:turf;g.indices.push(draw(a,distant),draw(b,distant),draw(c,distant));return;
   }
   if(v>u&&v>=w){const tmp=a;a=b;b=c;c=tmp;}
   else if(w>u&&w>v){const tmp=c;c=b;b=a;a=tmp;}
   const key=min(a,b)*65536+max(a,b);
   let m=mid.get(key);
   if(m===undefined){m=add((X[a]+X[b])/2,(Y[a]+Y[b])/2,(Z[a]+Z[b])/2);mid.set(key,m);}
   face(a,m,c,depth+1);face(m,b,c,depth+1);
  }
  for(const k of list)face(vert(ix[k]),vert(ix[k+1]),vert(ix[k+2]),0);
 }
 colourLand(field.concat(slope),false);
 colourLand(hills,true);
 colourLand(village,false,true);

 // All small props take their centre from the same face sampler. Their
 // contact shadows bend over the shoulder and fade out before the surf.
 function shade(x:number,z:number,w:number,d:number,strength:number){
  const y=floorAt(x,z);if(y<.54)return;
  const c=0x314e4d,n=9,k=glaze.v(x,y+.009,z,c,strength);
  for(let i=0;i<n;i++){
   const a=i*TAU/n,u=x+w*cos(a),v=z+d*sin(a);
   glaze.v(u,max(.28,floorAt(u,v))+.009,v,c,0);
   glaze.indices.push(k,k+1+i,k+1+(i+1)%n);
  }
 }
 function pebble(g:Paint,x:number,y:number,z:number,w:number,d:number,h:number,dark:number,lit:number,n=6){
  const a=rng()*TAU,b=g.v(x-.14*w,y+h,z-.13*d,lit);
  for(let i=0;i<n;i++){
   const t=a+i*TAU/n,u=cos(t),v=sin(t),r=pick(.87,1.1);
   const col=tint(dark,lit,.56+.27*u-.13*v);
   const m=g.v(x+w*r*u*.84,y+h*pick(.42,.72),z+d*r*v*.84,col);
   g.v(x+w*r*u,y-h*.43,z+d*r*v,dark);
   const j=b+1+2*((i+1)%n);g.indices.push(b,m,j);g.quad(m,m+1,j+1,j);
  }
 }
 // Folded leaves turn over to a rounded tip. Two-sided geometry, no
 // intersecting dark spike cards at the low, almost horizontal exit lens.
 function leaf(g:Paint,x:number,y:number,z:number,a:number,r:number,h:number,w:number,low:number,high:number){
  const u=cos(a),v=sin(a),mid=tint(low,high,.55);
  const b=g.v(x,y,z,low),q=x+u*r*.56,t=z+v*r*.56,s=y+h*.72;
  g.v(q+v*w,s,t-u*w,mid);
  g.v(q,y+h*.97,t,tint(mid,high,.67));
  g.v(q-v*w,s,t+u*w,tint(low,mid,.83));
  const l=x+r*u,f=z+r*v;
  g.v(l+v*w*.37,y+h,f-u*w*.37,high);
  g.v(l-v*w*.37,y+h,f+u*w*.37,high);
  g.indices.push(b,b+1,b+2,b,b+2,b+3,b+1,b+4,b+2,b+4,b+5,b+2,b+5,b+3,b+2);
 }
 function blossom(x:number,y:number,z:number,r:number,a:number,color:number){
  const n=5,b=herbs.v(x,y+r*.15,z,0xffc447);
  for(let j=0;j<n;j++){
   const u=a+j*TAU/n;
   for(let k=-1;k<=1;k++){
    const t=u+k*.34,h=k===0?r*.4:r,dx=h*cos(t),dz=h*sin(t);
    herbs.v(x+dx,y+(k===0 ? .12:.37)*r+.27*dz-.24*dx,z+dz,k===0?0xffe19a:color);
   }
   const m=b+3*j+1,l=b+3*((j+1)%n)+2;
   herbs.indices.push(b,m+1,l,m+1,m+2,l,l,m+2,l-1);
  }
 }
 function posy(x:number,z:number,size:number,flower:boolean){
  const y=floorAt(x,z);
  if(y<.546||trail(x,z)<.52+size||hypot(x-bx,z-bz)<1.05+size)return;
  const a=rng()*TAU,n=flower?5:3,tip=tint(0x85c66e,0xf4e57c,rng()),root=tint(0x347866,0x799b48,rng());
  if(flower||size>.18)shade(x,z,size*1.45,size*.9,.38);
  for(let j=0;j<n;j++){
   const t=a+TAU*(j+.26*rng())/n;
   leaf(herbs,x,y+.002,z,t,pick(.41,1)*size,pick(.36,.98)*size,size*pick(.102,.21),root,tip);
  }
  if(flower){
   const r=pick(.21,.37)*size,q=rng(),c=q<.69?0xfff8dc:q<.84?0xffb4a8:0xded1ff;
   blossom(x,y+size*.88,z,r,a,c);
   if(rng()<.41)blossom(x+size*.43*cos(a),y+size*.78,z+size*.43*sin(a),r*.78,a+.43,0xfff2b0);
  }
 }
 // The most visible meadow is along her right shoulder and in the little
 // cone of foreground below the open door. Vary clump size and direction.
 for(const [cx,cz,s,n] of [[1.6,24,.95,13],[3,26.51,.82,14],[4.87,23.41,.77,18],
  [5.84,25.8,.72,15],[6.89,23.55,.8,15],[7.6,26.98,.85,17],[8.6,24.13,.7,17],
  [9.65,27.19,.62,12],[11.3,26.01,1.05,14],[11.09,23.74,.95,15],[13,23.81,.91,13]]){
  for(let i=0;i<n;i++){
   const a=rng()*TAU,d=rng()*s;
   posy(cx+d*cos(a),cz+d*sin(a),pick(.078,.174),rng()<.4);
  }
 }
 for(let j=0;j<94;j++){
  const x=pick(-6,18),z=pick(23,32),r=pick(.11,.24);
  posy(x,z,r,rng()<.16);posy(x+pick(-.42,.42),z+pick(.12,.49),r*.66,false);
 }
 // Scattered low brushstrokes follow the camber of the bank. Tiny light
 // pebbles are confined to the verges, away from the walked contact seam.
 for(let j=0;j<480;j++){
  const x=pick(-3.5,14),z=pick(21.75,29.5),y=floorAt(x,z),d=trail(x,z);
  if(y<.55||d<.41||hypot(x-bx,z-bz)<.9)continue;
  const a=rng()*TAU,r=pick(.022,.068);
  if(d<.8&&rng()<.3){
   pebble(herbs,x,y+.004,z,r,r*.68,.022,0xab8763,0xffe4ac,5);continue;
  }
  leaf(herbs,x,y+.004,z,a,r*1.4,r*.52,r*.35,0x7ca45c,tint(0x9cc568,0xf8e598,rng()));
 }
 function post(x:number,z:number,h:number,r:number){
  const y=floorAt(x,z),n=10,a=.53*x;
  shade(x-.11,z+.036,.4,.175,.57);shade(x,z,.19,.16,.62);
  const cap=bank.v(x,y+h+.004,z,0xffdfa5);
  for(let i=0;i<n;i++){
   const q=a+i*TAU/n,u=r*cos(q),v=r*sin(q),sun=.43+.33*cos(q)-.17*sin(q)+.13*rng();
   const c=tint(0x824738,0xdca66a,sun);
   const m=bank.v(x+u,y-.025,z+v,0x724336);
   bank.v(x+u,y+h-.019,z+v,c);
   bank.v(x+u*.87,y+h,z+v*.87,tint(0xcf915c,0xffdaa0,sun));
   bank.v(x+u*.60,y+h+.003,z+v*.60,0xdba36e);
   const j=cap+1+4*((i+1)%n);
   bank.quad(m,m+1,j+1,j);bank.quad(m+1,m+2,j+2,j+1);
   bank.quad(m+2,m+3,j+3,j+2);bank.indices.push(m+3,cap,j+3);
  }
  // Two turns of laid rope and a narrow painted wrap on the mooring post.
  for(let j=0;j<3;j++){
   const high=j===2?0xf4936e:0xffdf9c,low=j===2?0x993c36:0xa86b3e;
   const start=bank.positions.length/3,cy=y+h-.119+.034*j;
   for(let i=0;i<n;i++){
    const q=a+TAU*i/n,u=cos(q),v=sin(q),s=tint(low,high,.69+.22*u-.14*v);
    const k=bank.v(x+(r+.005)*u,cy-.018,z+(r+.005)*v,low);
    bank.v(x+(r+.015)*u,cy,z+(r+.015)*v,s);
    bank.v(x+(r+.003)*u,cy+.015,z+(r+.003)*v,high);
    const m=start+3*((i+1)%n);bank.quad(k,m,m+1,k+1);bank.quad(k+1,m+1,m+2,k+2);
   }
  }
  return [x,y+h-.091,z] as V;
 }
 function line(a:V,b:V){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz),s=dx/len,t=dz/len;
  for(let i=0;i<=12;i++){
   const f=i/12,dip=f*(1-f)*len*.31,x=lerp(a[0],b[0],f),y=lerp(a[1],b[1],f)-dip,z=lerp(a[2],b[2],f);
   for(let j=0;j<6;j++){
    const q=j*TAU/6,r=.018*cos(q),l=sin(q),c=tint(0x925532,0xffe2a4,.52+.39*l+.085*((i+j)%2));
    const k=bank.v(x+t*r,y+.018*l,z-s*r,c);
    if(i){const next=j===5?k-5:k+1;bank.quad(k-6,k,next,next-6);}
   }
  }
 }
 for(const run of [[2.29,4.01,5.84],[8.08,9.78,11.74],[14.16,15.83]]){
  let last:V|null=null;
  for(const x of run){
   const z=shore(x)+pick(.29,.42),p=post(x,z,pick(.39,.49),pick(.065,.086));
   if(last)line(last,p);last=p;
   for(let j=0;j<6;j++)posy(x+pick(-.35,.37),z+pick(-.16,.22),pick(.1,.27),j===0);
  }
 }
 for(const x0 of [-3.8,-1.77,.47,2.12,3.7,6.2,7.86,9.8,12.21,14.7,17.5]){
  for(let j=0;j<9;j++){
   const x=x0+pick(-.86,.82),z=shore(x)+pick(-.24,.12),y=floorAt(x,z),w=pick(.093,.34);
   if(!Number.isFinite(y)||y<-.02)continue;
   pebble(bank,x,y-.035,z,w,w*.82,w*.73,0x536e68,tint(0x9da989,0xf3d09c,rng()),7);
   if(j%3===0)posy(x,z+.37,.19+rng()*.1,true);
  }
 }

 // The existing lake's water plane is y=0. These small rafts are at least
 // two metres shoreward of the board's outer rope (z=16.3), clear of play.
 function pad(x:number,z:number,w:number,flower:boolean){
  const h=.017+.005*rng(),n=13,a=rng()*TAU;
  const base=lake.v(x,h,z,0x8ab573),c=tint(0x408c78,0x86b573,rng());
  for(let j=0;j<=n;j++){
   const t=a+j*(TAU-.41)/n,u=cos(t),v=sin(t),r=w*(1+.06*sin(3*t)),y=h+.01+.007*sin(2*t);
   const k=lake.v(x+r*.91*u,y,z+r*.8*v,c);
   lake.v(x+r*u,y+.007,z+r*.89*v,tint(0x6ab08b,0xe4e280,.46+.31*u-.17*v));
   if(j){lake.indices.push(base,k-2,k);lake.quad(k-2,k-1,k+1,k);}
  }
  if(flower){
   for(let j=0;j<12;j++){
    const t=a+j*TAU/7,b=j<7;
    leaf(lake,x,h+.014,z,t,w*(b ? .68:.39),w*(b ? .43:.62),w*(b ? .17:.13),b?0xd4758b:0xffb87e,b?0xffdcda:0xfffbd6);
   }
   pebble(lake,x,h+w*.54,z,w*.17,w*.18,w*.09,0xf3b042,0xffef8a);
  }
  // Interrupted sunward crescents, on the water rather than projected UI.
  for(let j=0;j<=11;j++){
   const t=-.88+j*.194,a=w*(1.14+.035*sin(2*t)),b=a+.017*sin(PI*j/11)+.001;
   const i=lake.v(x+cos(t)*a,.013,z+sin(t)*a*.91,0x89d2bc);
   lake.v(x+cos(t)*b,.013,z+sin(t)*b*.91,0xd9efd1);
   if(j)lake.quad(i-2,i-1,i+1,i);
  }
 }
 for(const [x,z] of [[-.88,20.22],[1.69,20.71],[3.18,19.35],[5.11,21.04],[7.26,20.30],[9.05,21.39],[11.35,20.68],[13.8,21.21]]){
  const w=pick(.22,.31);pad(x,z,w,true);
  pad(x+w*1.66,z-.26,w*.83,false);pad(x-.41,z-.06,w*.67,false);
  if(rng()<.56)pad(x+.09,z+.46,w*.58,false);
 }
 // Sample the actual lip of each of the two village islets. The broad
 // grassy top meets the wet bank at y=.55. Avoid extruding a circle
 // through the footbridge, houses or shoreline when the island changes.
 function sandbar(cx:number,cz:number){
  const lip=new Map<number,V>();
  for(const k of village){
   for(let j=k;j<k+3;j++){
    const i=ix[j]*3,x=p[i],y=p[i+1],z=p[i+2];
    if((x<0)!==(cx<0)||abs(y-.55)>.0018)continue;
    const yaw=Math.atan2(z-cz,x-cx);
    lip.set(Math.round(yaw*10000),[x,y,z]);
   }
  }
  const rim=[...lip.values()].sort((a,b)=>Math.atan2(a[2]-cz,a[0]-cx)-Math.atan2(b[2]-cz,b[0]-cx));
  if(rim.length<32||rim.length>68)return;
  let start=0,prev=0;
  for(let i=0;i<rim.length*4;i++){
   const a=rim[i>>2],b=rim[((i>>2)+1)%rim.length];
   const x=lerp(a[0],b[0],(i%4)*.25),z=lerp(a[2],b[2],(i%4)*.25);
   const d=hypot(x-cx,z-cz)||1,nx=(x-cx)/d,nz=(z-cz)/d;
   const swale=cloud(1.03*x,.914*z),patch=cloud(x*.38,z*.53);
   const boardwalk=x> -14.1&&x< -11.9&&z>1.8,rock=cx>0?0xa49e83:0x9b927c;
   const grass=villageColour(x,z),foreshore=boardwalk?.47:.62+.59*patch+.137*swale;
   const shelf=.209+.243*patch+.033*swale;
   const at=(s:number,y:number,c:number)=>bank.v(x+nx*s,y,z+nz*s,c);
   const base=at(-.045,.5555,grass);
   at(.058,.56+.029*swale,tint(grass,0xc9da78,.37*swale));
   at(.156,.482+.051*swale,tint(0x3d7661,0x779653,swale));
   at(.394,shelf,tint(rock,0xdfc88d,patch));
   at(foreshore*.808,.093+.057*swale,tint(0x839778,0xefddaa,swale));
   at(foreshore,.012,tint(0x5e9895,0xb7ceae,.58*patch+.27*swale));
   at(foreshore+.092,-.138,0x508786);
   if(!i)start=base;
   if(i)for(let j=0;j<6;j++)bank.quad(prev+j,prev+j+1,base+j+1,base+j);
   prev=base;
   if(boardwalk||z< -7||abs(z+5.25)<1.75)continue;
   // Group pebbles in small, irregular pairs. Leave broad bare intervals
   // intact so the bright waterline can actually be seen from the air.
   if(swale>.437&&patch>.379&&rng()<.393){
    for(let j=0;j<2;j++){
     const r=pick(.104,.317),s=foreshore-.056+.16*j,t=pick(-.22,.16);
     pebble(bank,x+nx*s+nz*t,.033,z+nz*s-nx*t,r,r*.83,r*.81,0x607f7b,tint(0xa5ae91,0xeee0b1,rng()),7);
    }
   }
   if(patch>.584&&rng()<.36){
    for(let j=0;j<4;j++){
     const t=pick(0,TAU),r=pick(.085,.203);
     leaf(herbs,x-nx*.221,.547,z-nz*.221,t,r*1.04,.102+r*.81,r*.41,0x48763d,0xb7d36f)
    }
   }
  }
  for(let j=0;j<6;j++)bank.quad(prev+j,prev+j+1,start+j+1,start+j);
 }
 sandbar(-17,-7);sandbar(14,-4);
 // Continue the stones past the bend without changing the random
 // sequence on the landing, islets and duck path. The last two planks
 // keep a wide clear approach on both sides of x=-13.
 for(const middle of [-5.52,-7.24,-8.03,-9.89,-11.17,-15.57,-16.72,-18.34,-20.453]){
  const size=pick(.122,.257);
  for(let i=0;i<10;i++){
   const x=middle+pick(-.79,.77),w=pick(.064,.34);
   if(abs(x+13)<1.182+w)continue;
   const z=shore(x),e=z+pick(-.316,.061),y=floorAt(x,e);
   if(!Number.isFinite(y)||y<-.008)continue;
   const pale=tint(0x93a38d,0xefce9c,.091+.824*rng());
   pebble(bank,x,y-.031,e,w,w*.924,w*pick(.49,.83),0x436a64,pale,8);
   posy(x,z+pick(.19,.584),size*pick(.51,.967),i%4===2);
   if(i%2===0)posy(x+pick(-.282,.29),z+pick(.674,1.347),size*.674,false)
  }
 }
 // A few gentle arcs across the walkable part break the uniform strip.
 for(let i=0;i<13;i++){
  const x0=pick(-19.45,-4.97),z0=pick(26.72,31.529);
  for(let j=-5;j<=5;j++){
   const x=x0+.234*j+pick(-.13,.13),z=z0+.031*j*j+pick(-.331,.291);
   posy(x,z,pick(.068,.186),rng()<.212)
  }
 }
 landingSaddle(turf);

 return [turf,herbs,bank,lake,glaze];
}

/** Two phases keep the individual grass cards out of the static merge and
 * prevent it from instancing this private vertex-colour artwork. Only the
 * journey copy is changed, never the board's pool or any imported mesh. */
export class LakeLandingGarden {
 private model:Node;
 private muted:MeshRenderer[]=[];
 private parts:{node:Node;mesh:Mesh;mat:Material}[]=[];
 private dead=false;
 private weight=0;
 private target=0;
 private roots:OuterTree[]=[];
 private ground:WoodFloor|null=null;
 private ticking=false;
 private tint=new Color(255,255,255,255);
 private haze=new Color(255,255,255,255);
 private flame=new Color(255,255,255,255);
 private unsubscribe=()=>{};
 constructor(model:Node){
  this.model=model;
  const host=model.getChildByName('LK_terrain_i')?.getComponentsInChildren(MeshRenderer)[0]?.mesh;
  if(host)try{this.ground=woodFloor(host);}catch{this.ground=null;}
  for(const child of model.children){
   const p=child.position;
   if(this.ground&&child.name.startsWith('LK_ring_tree_')){
    const y=this.ground(p.x,p.z);
    if(y>=.13&&abs(y-p.y)<1.35){
     this.roots.push({node:child,at:[p.x,p.y,p.z],sx:child.scale.x,sy:child.scale.y,pine:child.name.includes('conifer')});
     for(const r of child.getComponentsInChildren(MeshRenderer)){
      if(r.enabled){r.enabled=false;this.muted.push(r);}
     }
    }
   }
   const grass=/^LK_(?:scatter_tuft_|grass_tuft_i)/.test(child.name)&&((p.z>16.8&&p.z<70&&abs(p.x)<50)||abs(p.x)>24||p.z< -22);
   // The six tiny, lit-grey cloud meshes were composed for the water
   // board. At balloon altitude they read as rocks crossing the new bank.
   const cloud=/^LK_cloud_i(?:\.\d+)?$/.test(child.name);
   const land=/^LK_(terrain|far_hills|far_shore)_i$/.test(child.name);
   const reed=child.name==='LK_reed_card_i.114'&&p.z>20&&p.z<22;
   if(!grass&&!reed&&!land&&!cloud)continue;
   for(const r of child.getComponentsInChildren(MeshRenderer)){
    if(r.enabled){r.enabled=false;this.muted.push(r);}
   }
  }
 }
 mount(){
  if(this.dead||this.parts.length)return;
  try{
   const host=this.model.getChildByName('LK_terrain_i'),renderer=host?.getComponentsInChildren(MeshRenderer)[0];
   if(!renderer?.mesh)throw Error('Missing LK_terrain_i');
   const land=['LK_terrain_i','LK_far_hills_i','LK_far_shore_i'].map(key=>{
    const old=this.model.getChildByName(key)?.getComponentsInChildren(MeshRenderer)[0];
    if(!old?.mesh||!this.muted.includes(old))throw Error('Incomplete lake landscape '+key);
    return old.mesh;
   });
   const groups=garden(readSoil(renderer.mesh)),names=['岸草与旧径','野菊','系缆','新莲','斜阳','远岫','晚灯'];
   const ridgeTrees:V[]=[];
   for(const child of this.model.children){
    if(!/^LK_(tree_mid_|band_tree_|tree_conifer_i\.020$)/.test(child.name))continue;
    const {x,y,z}=child.position;if(z< -53)ridgeTrees.push([x,y,z]);
   }
   const ranges=colourRanges(land,ridgeTrees);groups.push(ranges);
   // The village light has a separate day/night mask. A missing optional
   // lantern may not remove the slope and arrival path.
   try{groups.push(villageLamps(this.model));}catch(error){console.warn('[Lakeside] lamp geometry',String(error));}
   if(this.ground)coppices(ranges,groups[4],this.roots,this.ground);
   this.ground=null;
   for(let i=0;i<groups.length;i++){
    const geo=groups[i];if(!geo.indices.length)continue;
    if(geo.positions.length>3*65535)throw Error('Landing geometry overflow');
    const node=new Node(names[i]),mat=new Material(),mesh=utils.createMesh(geo,undefined,{calculateBounds:true});
    this.parts.push({node,mat,mesh});
    node.layer=renderer.node.layer;node.active=false;this.model.addChild(node);
    mat.initialize({effectName:'builtin-unlit',technique:i===4||i===6?1:0,defines:{USE_VERTEX_COLOR:true},
     states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthFunc:gfx.ComparisonFunc.LESS_EQUAL}}});
    const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
    r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
    node.active=true;
   }
   this.target=this.weight=regionNightNow()?1:0;this.grade();
   this.unsubscribe=onDayNightChange(mode=>{
    this.target=mode==='night'?1:0;
    if(this.ticking||this.dead||this.target===this.weight)return;
    this.ticking=true;director.on(Director.EVENT_BEFORE_DRAW,this.step,this);
   });
  }catch(error){
   this.dispose();console.warn('[LakeLandingGarden] original lakeside retained',String(error));
  }
 }
 private grade(){
  const w=this.weight;
  this.tint.set(Math.round(255-143*w),Math.round(255-110*w),Math.round(255-61*w),255);
  this.haze.set(Math.round(255-177*w),Math.round(255-151*w),Math.round(255-107*w),255);
  this.flame.set(255,255,255,Math.round(w*255));
  for(const part of this.parts){
   const lamp=part.node.name==='晚灯';
   if(lamp)part.node.active=w>.004;
   part.mat.setProperty('mainColor',lamp?this.flame:part.node.name==='远岫'?this.haze:this.tint);
  }
 }
 private step(){
  if(this.dead||!isValid(this.model,true)){this.dispose();return;}
  this.weight=this.model.activeInHierarchy?easeRegionBoardLight(this.weight,this.target,director.getDeltaTime()):this.target;
  this.grade();
  if(this.target===this.weight){director.off(Director.EVENT_BEFORE_DRAW,this.step,this);this.ticking=false;}
 }
 dispose(){
  if(this.dead)return;this.dead=true;this.unsubscribe();
  if(this.ticking)director.off(Director.EVENT_BEFORE_DRAW,this.step,this);
  this.roots.length=0;this.ground=null;
  for(const r of this.muted)if(isValid(r,true))r.enabled=true;
  this.muted.length=0;
  for(const {node,mesh,mat} of this.parts){
   if(isValid(node,true)){node.active=false;node.destroy();}
   mesh.destroy();mat.destroy();
  }
  this.parts.length=0;
 }
}

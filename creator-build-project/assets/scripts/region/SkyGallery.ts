import {type Geo,type XYZ,roll,vertex} from './GardenMesh';

/** The inner arc of the old city. These bays share the curve, world space
 * and dimensions of the imported wall, with a clear lane beside the steps.
 * The imported buffer is immutable. Only fold in the existing faces when the
 * vertex positions prove that this is the known set of eight buttresses. */
const start=.244,span=.1572,inner=14.298,outer=15.539;
const {sin,cos,abs,min,max,PI}=Math;
const tall=(sign:number,j:number)=>(sign>0?j===3:j===0);
const top=(s:number,j:number)=>tall(s,j)?5.956:4.253;
const curve=(s:number,u:number,y:number,r:number):XYZ=>[s*r*sin(start+span*u),y,r*cos(start+span*u)-21.9];
export function insetCity(src:DataView,out:DataView,offset:number,stride:number){
 const folded:[number,number,number,number][]=[];
 for(const [a,b] of [[438,503],[7422,7881]])for(let i=a;i<=b;i++){
  const at=offset+i*stride,x=src.getFloat32(at,true),y=src.getFloat32(at+4,true),z=src.getFloat32(at+8,true);
  const s=i<7652?1:-1,angle=Math.atan2(s*x,z+21.9),radius=Math.hypot(x,z+21.9);
  if(!(angle>.228&&angle<.878&&radius>14.22&&radius<15.77&&y>-.16&&y<6.42))return false;
  // Compact original capitals inside the replacement. Do not alter the
  // adjoining staircase, rail, true tree roots, grass or any other material.
  const u=max(.114,min(3.89,(angle-start)/span));
  const p=curve(s,u,min(y,top(s,Math.floor(u))-.345),max(14.73,min(15.07,radius)));
  folded.push([at,p[0],p[1],p[2]]);
 }
 if(src.buffer===out.buffer||out.byteLength!==src.byteLength)return false;
 for(const [at,x,y,z] of folded){
  out.setFloat32(at,x,true);out.setFloat32(at+4,y,true);out.setFloat32(at+8,z,true);
 }
 return true;
}

type Plane=(u:number,y:number,h?:number)=>XYZ;
export function gardenGallery(g:Geo){
 const rnd=roll(9541);
 const v=(p:XYZ,col:number,l=1)=>vertex(g,p[0],p[1],p[2],col,l);
 const face=(a:XYZ,b:XYZ,c:XYZ,d:XYZ,col:number,end=col,k=1)=>{
  const t=v(a,col,k);v(b,col,k*.986);v(c,end,k*.996);v(d,end,k);
  g.indices.push(t,t+1,t+2,t,t+2,t+3);
 };
 const strip=(p:Plane,a:number,b:number,y0:number,y1:number,d:number,e:number,c:number,f=c,k=1)=>
   face(p(a,y0,d),p(b,y0,d),p(b,y1,e),p(a,y1,e),c,f,k);
 function bead(p:Plane,u:number,y:number,r:number,h:number,c:number,t:number,k=1){
  const o=v(p(u,y,h+.014),t,k);
  for(let j=0;j<=8;j++){
   const a=j*PI/4,i=v(p(u+r*cos(a),y+r*sin(a),h),sin(a)>.1?t:c,k);
   if(j)g.indices.push(o,i-1,i);
  }
 }
 // A recessed lantern alcove. The lip casts a band of cool shade inside it.
 function arch(p:Plane,mid:number,floor:number,r:number,warm:boolean,k:number){
  const ring=(w:number,a:number,z:number):XYZ=>p(mid+w*cos(a),floor+1.071+w*sin(a),z);
  const dark=warm?0x806455:0x49737c,base=warm?0xe5af64:0x83b6ac;
  const size=r+.174;
  for(let i=0;i<13;i++){
   const a=i*PI/13,b=(i+1)*PI/13;
   const key=i===6,outer=size+(key?.102:0);
   const fill=key?0xefba68:i%3===0?0xe1d1ab:0xf3e7c9;
   g.indices.push(v(ring(0,a,.023),dark,k),v(ring(r,b,.023),0x305463,k),v(ring(r,a,.023),0x305463,k));
   face(ring(r,a,.032),ring(r,b,.032),ring(r,b,.142),ring(r,a,.142),0x566662,0x9f9e80,k);
   face(ring(r,a,.144),ring(r,b,.144),ring(outer,b,.158),ring(outer,a,.158),fill,0xffedcc,k*(i%2?.967:1));
   face(ring(outer,a,.148),ring(outer,b,.148),ring(outer,b,.009),ring(outer,a,.009),0xeee1bd,0xfdf2dc,k);
  }
  strip(p,mid-r,mid+r,floor,floor+1.072,.022,.022,base,dark,k);
  for(const s of [-1,1]){
   const l=mid+s*r,h=mid+s*size;
   strip(p,l,h,floor,floor+1.071,.159,.159,0xc3b897,0xe7e1c5,k);
   face(p(l,floor,.02),p(l,floor,.161),p(l,floor+1.071,.161),p(l,floor+1.071,.02),0x969578,0x617578,k);
   face(p(h,floor,.02),p(h,floor,.161),p(h,floor+1.071,.161),p(h,floor+1.071,.02),0x908e77,0xaca790,k);
   strip(p,l-.025,h+.025,floor+1.018,floor+1.092,.172,.187,0xa68561,0xffeabb,k);
  }
  strip(p,mid-size-.064,mid+size+.064,floor-.17,floor-.086,.034,.186,0x9c987d,0xc7bc97,k);
  strip(p,mid-size-.064,mid+size+.064,floor-.086,floor+.018,.186,.206,0xd5c299,0xffedcc,k);
  strip(p,mid-size-.064,mid+size+.064,floor+.018,floor+.018,.206,.018,0xffeec6,0xbaaa86,k);
  // Thin walnut muntins and the reflected colour of the sky on glass.
  for(const d of [-.51,0,.51]){
   const a=mid+d*r;
   strip(p,a-.022,a+.022,floor,floor+1.076+r*Math.sqrt(1-d*d),.061,.061,0x815942,0x916141,k);
  }
  for(const t of [.452,1.041])strip(p,mid-r,mid+r,floor+t,floor+t+.038,.063,.065,0x6d4935,0xd79a50,k);
  face(p(mid-r*.905,floor+.754,.042),p(mid-r*.67,floor+1.168,.042),p(mid-r*.56,floor+1.238,.042),p(mid-r*.741,floor+.765,.042),0xa4caba,0xf3eac8,k);
  bead(p,mid,floor+1.072,.093,.089,0x8b5532,0xffdb86,k);
 }
 // Trailing leaves lie on either side of the arch, with cast silhouettes
 // against the limewash and a few petal clusters turning into the sun.
 function ivy(p:Plane,u:number,y:number,n:number,s:number,k:number,h=.25){
  let x=u;
  for(let i=0;i<n;i++){
   const u0=x,y0=y,z=h+.012*sin(i*1.22);
   x+=s*(.122*cos(i*.76)+.036);y-=.098+rnd()*.104;
   face(p(u0-.013,y0,z-.021),p(u0+.013,y0,z-.021),p(x+.011,y,z-.021),p(x-.014,y,z-.021),0x5d7751,0x648343,k);
   const sign=(i%2===0?1:-1)*s,w=(.109+.082*rnd())*(1-.32*i/n)*sign,a=rnd();
   const ex=x+w,ey=y-.04-a*.094;
   const leaf=(ox:number,oy:number,f:number,c:number,t:number)=>{
    const b=p(x+ox,y+oy,f),m=p(ex+ox,ey+oy,f+.012);
    const left=p(x+w*.34+ox,ey-.036+oy,f),right=p(x+w*.821+ox,y+.021+oy,f);
    const center=p(x+w*.57+ox,(y+ey)*.5+oy,f+.031);
    face(b,left,m,center,c,t,k*.77);
    face(b,right,m,center,t,c,k);
   };
   leaf(.057,-.056,.015,0xa7ae89,0xb8b796);
   leaf(0,0,z,i%3?0x46785b:0x54884d,a>.4?0xabcb68:0x91b954);
   if(a<.2){
    for(let j=0;j<5;j++){
     const b=j*1.2566,dx=.061*cos(b),dy=.061*sin(b);
     face(p(x,y,z+.057),p(x+.48*dx-.54*dy,y+.48*dy+.54*dx,z+.058),p(x+dx,y+dy,z+.044),
      p(x+.48*dx+.54*dy,y+.48*dy-.54*dx,z+.058),0xfad486,0xffffe8,k);
    }
    bead(p,x,y,.024,z+.071,0xe36832,0xffca44,k);
   }
  }
 }
 // Upper ledge, base and the small bearing course below the ledge.
 function dress(p:Plane,w:number,h:number,k:number,seed:number,opening:boolean){
  const bands=[
   [-.28,.127,.13,.13,0x7c8572,0x989f82],
   [.127,.353,.126,.12,0xb1ad91,0xd5caac],
   [.353,.438,.12,.015,0xeee1bf,0xe7d6af],
   [.439,.484,.022,.017,0x8f9276,0xafae92],
   [h-.344,h-.257,.014,.122,0x879487,0xc6c2a8],
   [h-.257,h-.168,.122,.121,0xd4c4a5,0xf4dfad],
   [h-.168,h-.073,.123,.192,0x9d8867,0xcbad7f],
   [h-.073,h+.006,.192,.197,0xe7d5ad,0xffefcb],
   [h+.006,h+.007,.198,-.043,0xfff0ca,0xeed9ac]
  ];
  for(const [a,b,d,e,c,f] of bands)strip(p,-.019,w+.019,a,b,d,e,c,f,k);
  // Broad, hand-fit stone courses. Some have short seams on a single
  // staggered block, lifted a little into the light on the upper edge.
  const rows=Math.round((h-.8)/.566),gap=(h-.8)/rows;
  for(let j=0;j<rows;j++){
   const y=.463+j*gap;
   const split=(.314+.365*rnd())*w;
   for(let b=0;b<2;b++){
    const a=b?split:0,e=b?w:split,bright=.971+.041*rnd();
    strip(p,a,e,y,y+gap,.002,.002,j===0?0xc3c3a4:0xded9bf,j===0?0xddd7b6:0xf4e8ca,k*bright);
    if((j+b+seed)%3===1)strip(p,a,e,y,y+.017,.006,.006,0xc3b899,0xd0c5ac,k);
   }
   if((j+seed)%2===0)strip(p,split-.008,split+.006,y,y+gap,.008,.008,0xbfb89f,0xccc6ad,k);
  }
  for(const x of [.036,w-.036]){
   const l=x-.092,r=x+.092;
   strip(p,l,r,.394,h-.222,.068,.068,0xb5b298,0xe9dab5,k);
   for(const a of [l,r])face(p(a,.394,0),p(a,.394,.069),p(a,h-.224,.069),p(a,h-.224,0),0xa6a68e,0xcac5a6,k);
   strip(p,l-.043,r+.043,.411,.723,.17,.076,0xd3c7a7,0xf7e5bf,k);
   strip(p,l-.033,r+.033,h-.449,h-.307,.09,.144,0xb4a98d,0xf6e4bb,k);
  }
  if(opening){
   arch(p,w*.5,.997,min(.497,w*.239),seed%3===0,k);
   if(h>5)arch(p,w*.5,3.639,min(.317,w*.216),true,k);
  }
  const s=seed%2?1:-1,tip=s>0?.093:w-.109;
  ivy(p,tip,h-.05,seed%3===1?11:6,s,k);
  if(seed%3!==2)ivy(p,tip+s*.303,h-.061,4,s,k);
 }
 const w=outer-inner;
 const bridge=(a:XYZ,b:XYZ,u:number):XYZ=>[a[0]+(b[0]-a[0])*u,a[1],a[2]+(b[2]-a[2])*u];
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const h=top(s,j),code=2*j+(s<0?1:0);
  for(const sign of [1,-1]){
   const r=sign>0?outer:inner,width=2*r*sin(span*.5);
   const p:Plane=(u,y,k=0)=>bridge(curve(s,j,y,r+sign*k),curve(s,j+1,y,r+sign*k),u/width);
   const l=(sign>0?.986:.788)-.016*j+(s<0?.011:0);
   strip(p,0,width,-.31,h,-.006,-.006,0xbebfa1,0xeae3c5,l);
   dress(p,width,h,l,code+(sign<0?7:0),sign>0||j%2===1);
  }
  const cap=(u:number,d:number):Plane=>(v,y,k=0)=>{
   const pt=curve(s,u,y,inner+v),a=start+u*span;
   return [pt[0]+d*k*s*cos(a),y,pt[2]-d*k*sin(a)];
  };
  for(let side=0;side<2;side++){
   const p=cap(j+side,side?1:-1),l=(s>0)===(side===1)?.943:.763;
   if(side+j===0||side+j===4){
    strip(p,0,w,-.324,h,-.003,-.003,0xa1b5a6,0xe2dbc5,l);
    dress(p,w,h,l,code+7+side,true);
   }else if(tall(s,j)){
    strip(p,0,w,4.197,h,.001,.001,0xaeb7a3,0xe2d4b5,l);
    strip(p,-.079,w+.079,h-.192,h-.119,.119,.168,0x958263,0xf5da9e,l);
    strip(p,-.128,w+.128,h-.119,h,.168,.165,0xd6c49c,0xffecd1,l);
    ivy(p,.17,h-.033,6,1,l);
   }
  }
  face(curve(s,j,h,inner),curve(s,j+1,h,inner),curve(s,j+1,h,outer),curve(s,j,h,outer),0xe4dfbb,0xffedc1);
 }
}

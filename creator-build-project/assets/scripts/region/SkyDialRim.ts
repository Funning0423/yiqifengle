/** Outer edge of the sky dial. All positions belong to skycity_float_root.
 * Keep the original rose, its 48-sided seat and both painted walks. */
import type {Mesh} from 'cc';
import {loft,ramp,tau,vertex,type Geo} from './GardenMesh';
const {sin,cos,abs,PI}=Math;
const D=PI/180,top=.0788421630859375;
type Field=(x:number,z:number)=>number;

// Only two groups of the static palette. The original disk ends at 14399.
// The inlays in 16514..16913 and the garden fragments from 18815 are separate.
const regions=[
 [14400,16513,2938675528,972],
 [16914,18814,4166066744,995],
] as const;
export function easeDialRim(source:Mesh,copy:Uint8Array){
 const s=source.struct,b=s.vertexBundles[0]?.view,t=s.primitives[0]?.indexView;
 const data=source.data;
 if(source.uuid!=='0694320f-9061-478a-8d1f-cdfb7537ab22@9de8f'||
  !data||data.byteLength!==940050||copy.byteLength!==data.byteLength||copy.buffer===data.buffer||
  s.vertexBundles.length!==1||b?.offset!==0||b.count!==22302||b.stride!==36||
  s.primitives.length!==1||t?.offset!==802872||t.count!==68589||t.stride!==2)return false;
 const src=new DataView(data.buffer,data.byteOffset,data.byteLength);
 for(const [first,last,key,faces] of regions){
  let h=1,n=0;
  for(let i=36*first;i<=36*last;i+=36)
   for(let j=0;j<12;j++)h=(Math.imul(31,h)+data[i+j])>>>0;
  if(h!==key)return false;
  const own=(v:number)=>first<=v&&v<=last;
  for(let k=t.offset;k<t.offset+t.count*2;k+=6){
   const a=own(src.getUint16(k,true));
   if(a!==own(src.getUint16(k+2,true))||a!==own(src.getUint16(k+4,true)))return false;
   if(a)n++;
  }
  if(n!==faces)return false;
 }
 // Keep the old cuts just under the soil, inside the island, not dangling
 // below it in the flight shot. Never change any other user's vertex data.
 const out=new DataView(copy.buffer,copy.byteOffset,copy.byteLength);
 for(const [first,last] of regions)for(let i=first;i<=last;i++){
  const k=36*i+4;out.setFloat32(k,-.072+.011*src.getFloat32(k,true),true);
 }
 return true;
}

const light=(a:number)=>.986+.045*cos(a*5+.43)-.028*sin(a*4);
function approach(g:Geo,soil:Field,paint:Field,centre:number){
 // A half-metre of worn earth at each crossing. Flat until R7, then a
 // cubic easement down to the existing grass. Its painted skin is 1.2 mm
 // above the native surface. The two returns lie under the adjoining curbs.
 const n=18;
 for(let i=0;i<=n;i++){
  const u=i*2/n-1,a=(centre+u*9.19)*D;
  for(let j=-1;j<=10;j++){
   const r=j<0?6.976:7+j*.05,x=sin(a)*r,z=30+cos(a)*r;
   const h=soil(x,z),land=Number.isFinite(h)?h:0;
   const t=ramp(j/10),edge=ramp((abs(u)-.79)/.21)*ramp(j*.4);
   const k=1-(1-t)*(1-edge),y=top+(land-top)*k;
   // The first row tucks into the polygonal lip. The last row goes
   // fractionally below the grass so it cannot draw a thin outline.
   const tint=j<1?0xbcb9a4:j===1?0xceb98e:paint(x,z);
   const p=vertex(g,x,y+(j<0?-.0016:k*(j===10?.0006:.0011)),z,tint,
    1-(.057+.026*cos(7*u+centre))*(1-k));
   if(i&&j>=0)g.indices.push(p-13,p-1,p-12,p-12,p-1,p);
  }
 }
}

// Low split limestone edging. The inner verge overlaps the dial's bevel
// only below the playing surface. Joints follow the curve and open gently.
function surround(g:Geo){
 for(let i=0;i<48;i++){
  const j=i%24;
  if(j===4||j===5)continue; // 37.5 and -142.5 degrees
  const a=(i*7.5+(j===6?1.32:0))*D,b=((i+1)*7.5-(j===3?1.32:0))*D;
  const m=(a+b)*.5,h=.143+.009*sin(3.57*i)+.006*cos(1.83*i);
  const w=7.264+.039*sin(1.55*i)+.026*cos(4.63*i);
  const c=[0xd9d6bf,0xd7d4c1,0xcfd2bc,0xe4dcc5,0xd4d0b6][i%5];
  const shape=[
   [6.71,.054,0x889882],[6.74,h-.039,0xb5ba9e],[6.78,h-.007,c],
   [6.84,h,c],[w-.078,h-.006,c],[w-.035,h-.021,0xc0c1a5],
   [w,h-.06,0xa6ae97],[w+.005,-.047,0x788f77]
  ];
  const n=shape.length;
  for(let k=0;k<5;k++){
   const t=[a,a+.004,m,b-.004,b][k],joint=k===0||k===4;
   const cut=(j===6&&k<2)||(j===3&&k>2);
   const sun=light(t)*(.979+.018*sin(1.77*i));
   const start=g.positions.length/3;
   for(let v=0;v<n;v++){
    const [r,y,col]=shape[v],drop=y>.08?(joint?.014:0)+(cut?.008:0):0;
    const l=vertex(g,r*sin(t),y-drop,30+r*cos(t),col,sun*(joint?.902:1));
    if(k&&v)g.indices.push(l-n-1,l-1,l,l-n-1,l,l-n);
    if(joint&&v>=2)g.indices.push(start,l-1,l);
   }
  }
 }
}

// The old rail consisted of three short runs and three broken posts.
// Keep every original centre and every opening. A rounded coping sits on
// the taller stone sockets. Short end markers have a closed ceramic cap.
function balustrade(g:Geo,shade:Geo,soil:Field){
 const R=8.2;
 for(let j=-5;j<=5;j++){
  const a=13*j*D,x=R*sin(a),z=30+R*cos(a);
  const short=j===-5||j===-1||j===3;
  const h=short?.485+.023*sin(3.71*j):.899;
  const rows=[
   [-.039,.208,0x778873],[.041,.213,0x94a38f],[.085,.206,0xbec3a4],
   [.109,.192,0xe3d8b2],[.14,.163,0xc5c5a9],[.165,.148,0xa6ad94],
   [.216,.142,0xd9d5b7],[h-.091,.133,0xeaddbc],[h-.058,.15,0xc9bc95],
   [h-.039,.184,0xb9b69d],[h,.185,0xede1bd],[h+.029,.161,0xffebbe]
  ];
  if(short)rows.push([h+.033,.154,0x9f744a],[h+.055,.15,0xd9a757],
   [h+.063,.172,0x4d756d],[h+.085,.172,0x5f9988],[h+.129,.128,0x86b298],
   [h+.14,.057,0xb1c9a4],[h+.148,.031,0xd59b54],[h+.156,0,0xffdd85]);
  else rows.push([h+.044,.14,0x97643e],[h+.124,.136,0xb37947],
   [h+.137,.148,0x804b32],[h+.158,.155,0xc89051],
   [h+.181,.136,0xe2ad67],[h+.196,.095,0xeebd76],[h+.199,0,0xefd18b]);
  loft(g,x,0,z,rows.map(([y,r,c])=>[y,r,r,c,light(a)]),10,.24+a);
  // A single feathered contact patch follows each original shaft.
  const n=12;
  for(let i=0;i<3;i++)for(let k=0;k<n;k++){
   const t=tau*k/n,r=[.156,.256,.487][i],X=x+r*cos(t)+.17*r,Z=z+.8*r*sin(t)-.16*r;
   const y=soil(X,Z);
   const p=vertex(shade,X,(Number.isFinite(y)?y:0)+.0046,Z,0x314943,1,[.46,.246,0][i]);
   if(i){
    const q=k===n-1?p+1-n:p+1;
    shade.indices.push(p-n,p,q,q,q-n,p-n);
   }
  }
 }
 // Rounded wood, warm underneath and slightly cooler in the recessed band.
 const shape=[
  [-.069,.91,0x7c4e37],[-.083,.934,0x955b38],[-.083,.971,0xaf7043],
  [-.073,.985,0xd89c5d],[-.089,1.011,0xb37542],[-.085,1.034,0xda9e5e],
  [-.064,1.048,0xe6b26c],[-.009,1.055,0xf1c27d],[.061,1.05,0xe3ad6b],
  [.086,1.031,0xdba764],[.091,1.004,0xbb8351],[.074,.986,0x9d683f],
  [.079,.936,0xb78153],[.063,.91,0x8e563a]
 ];
 for(const from of [-4,-3,0,1,4]){
  const n=shape.length;
  for(let k=0;k<=3;k++){
   const t=(from+.029+.942*k/3)*13*D;
   for(let i=0;i<n;i++){
    const [d,y,c]=shape[i],r=R+d,p=vertex(g,r*sin(t),y,30+r*cos(t),c,light(t));
    if(k){
     const q=i===n-1?p+1-n:p+1;
     g.indices.push(p-n,p,q,q,q-n,p-n);
    }
   }
  }
 }
}

export function finishDialRim(court:Geo,shade:Geo,soil:Field,paint:Field){
 surround(court);
 approach(court,soil,paint,37.5);
 approach(court,soil,paint,-142.5);
 balustrade(court,shade,soil);
}

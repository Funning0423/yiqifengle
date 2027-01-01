import {Color,Director,director,gfx,isValid,Material,Mat4,Mesh,MeshRenderer,Node,Quat,utils,Vec3} from 'cc';
import type {SkinnedMeshRenderer} from 'cc';
/** Millimetres in the wrist frame. The transverse axis runs from thumb
 * to little finger. The length axis follows the metacarpals. */
type Side='L'|'R';
type P=[number,number,number];
type V=number[];
const {PI,cos,sin,hypot,min,max,abs}=Math;
const smooth=(x:number)=>{x=max(0,min(1,x));return x*x*(3-2*x);};
const us=sin(.466),uc=cos(.466),ss=sin(.158),sc=cos(.158);
const linear=(a:number,b:number,t:number)=>a+(b-a)*t;
const mix=(p:V,q:V,t:number)=>p.map((x,i)=>linear(x,q[i],t));
const mean=(a:V[])=>a[0].map((_,k)=>a.reduce((s,v)=>s+v[k],0)/a.length);
const triple=(p:V,q:V,r:V,w:number)=>p.map((x,i)=>x+w*(q[i]+r[i]-2*x));

/** A single Catmull–Clark pass over closed cages. Creases and the webs
 * between the digits share vertices. Discard adjacency after fitting. */
function refine(points:V[],faces:V[]){
 const next:V[]=[],tri:number[]=[],edges=new Map<number,number>();
 const mid:V[][]=points.map(()=>[]),adj:V[][]=points.map(()=>[]),at:V[]=[];
 const centre=faces.map(f=>mean(f.map(i=>points[i])));
 for(let j=0;j<faces.length;j++){
  const f=faces[j];
  for(let k=0;k<f.length;k++){
   const i=f[k],b=f[(k+1)%f.length],key=min(i,b)*4096+max(i,b);
   const m=edges.get(key);
   if(m===undefined){
    const a=mix(points[i],points[b],.5);
    edges.set(key,at.length);at.push(triple(a,centre[j],a,.25));mid[i].push(a);mid[b].push(a);
   }else{
    const a=mix(points[i],points[b],.5);
    at[m]=at[m].map((x,i)=>x+.25*(centre[j][i]-a[i]));
   }
   adj[i].push(centre[j]);
  }
 }
 for(let i=0;i<points.length;i++){
  const n=mid[i].length;
  if(!n){next.push(points[i]);continue;}
  if(n!==adj[i].length||n<3)throw Error('open glove '+i+' '+n+' '+adj[i].length);
  next.push(mix(points[i],mix(mean(adj[i]),mean(mid[i]),2/3),3/n));
 }
 const e0=points.length,c0=e0+at.length;next.push(...at,...centre);
 const edge=(i:number,j:number)=>e0+edges.get(min(i,j)*4096+max(i,j))!;
 for(let j=0;j<faces.length;j++){
  const f=faces[j],c=c0+j;
  for(let k=0;k<f.length;k++){
   const i=f[k],a=edge(i,f[(k+1)%f.length]),b=edge(i,f[(k+f.length-1)%f.length]);
   tri.push(i,a,c,i,c,b);
  }
 }
 return {points:next,indices:tri};
}

// Axial station, half breadth, half depth, transverse centre, back of
// the hand. Wider thumb mound, shallow palmar cup, high central knuckle.
const palm=[
 [-34,25,21,0,0],[-25,24,20,0,0],[-14,22.8,18.6,0,0],[-6,21.7,17.6,0,0],
 [5,22.7,16.5,-.9,.4],[17,25.2,15.1,-1.7,.7],[32,27.7,14.4,-2.2,1.4],
 [47,28.3,13.3,-1.3,2.2],[58,28.4,12.6,-1.8,2.3],[70,28.2,10.7,-2.2,1.6]
];
const finger=[
 // knuckle, tip, knuckle width, end width, extension, resting curl
 [-23.4,-23.8,7.55,5.63,142,29],
 [-9.2,-8.2,7.65,5.85,149,33],
 [5,7.2,7.24,5.44,140,36],
 [19.2,21.8,6.42,4.92,123,37]
];
const station=[.11,.32,.42,.5,.64,.72,.8,.89,.943,.983];
const taper=[1,.93,.97,.925,.84,.854,.82,.788,.653,.396];
function cage(side:Side,pose:'free'|'lap'|'reach'|'loose'|'open'){
 const opening=pose==='open',loose=pose==='loose'||opening;
 const points:V[]=[],faces:V[]=[];
 const point=(u:number,t:number,d:number,lit:number,flush=0,nail=0)=>{
  points.push([u,t,d,lit,flush,nail]);return points.length-1;
 };
 const lap=pose==='lap',reach=pose==='reach',left=side==='L';
 function join(a:V,b:V,except=-1){
  for(let i=0;i<a.length;i++){
   if(i>=except&&except>=0)continue;
   const j=(i+1)%a.length;faces.push([a[i],a[j],b[j],b[i]]);
  }
 }
 function close(ring:V,tip:number){
  for(let j=0;j<ring.length;j++)faces.push([ring[j],ring[(j+1)%ring.length],tip]);
 }
 const rows:V[]=[];
 for(let k=0;k<palm.length;k++){
  const [l,w,h,centre,height]=palm[k],q=smooth((l-4)/67),kn=smooth((l-39)/32);
  const ring:V=[];
  for(let j=0;j<20;j++){
   if(k===6&&j===19){ring.push(-1);continue;}
   const mid=j===9||j===19,sgn=j<=8?-1:1;
   const a=mid?(j===9?1:-1):((j<9?j:18-j)-4)*.25;
   const b=abs(a),x=linear(sin(a*1.38),a,.1+.87*q);
   const thenar=smooth((-a-.28)*2)*smooth((l-2)/28)*(1-smooth((l-41)/22));
   const y=mid?0:sgn*linear(Math.sqrt(max(.04,1-.91*x*x)),1-.26*b**3,.1+.83*q);
   const web=smooth((-a-.18)/.82)*(k===7?4.3:k===8?2:0);
   const u=centre+w*x*(mid?1.063:1)+thenar*(mid?-1.4:.75)+web;
   const t=l-(3*a+3*a*a)*kn,d=height+h*y-thenar*(mid?2.65:sgn===-1?3.25:.65)+q*(.75*a-1.65*a*a);
   const soft=mid?.39:sgn<0?.29+.083*b:.88-.15*b+.066*kn*cos(a*PI*4);
   ring.push(point(u,t,d,soft-.105*(1-smooth((l+11)/25)),thenar*.35+.26*kn));
  }
  if(k)join(rows[k-1],ring,k===6||k===7?18:-1);
  else faces.push([...ring].reverse());
  rows.push(ring);
 }
 const end=rows[rows.length-1],mid=[end[19],0,0,0,end[9]];
 for(let j=1;j<4;j++)mid[j]=point(-30.4+j*14.1,72.4-2.5*(j-2),.9,.16,.4);
 for(let i=0;i<4;i++){
  const j=i*2;
  let ring=[end[j],end[j+1],end[j+2],mid[i+1],end[16-j],end[17-j],end[18-j],mid[i]];
  const [knuckle,tip,r0,r1,dist,curl]=finger[i],l0=[69.7,71,69,64.8][i],len=dist-l0;
  const down=lap?(left?[21.4,21.3,18.1,9.7]:[17.5,18.9,19.8,19.1])[i]:curl;
  const sweep=lap?(left?[3.1,4,3.5,2]:[3,3.6,4.2,3])[i]:4;
  const centre=(t:number)=>{
   const ease=t*t*(1.38-.38*t),x=linear(knuckle,tip,t);
   if(loose){
    // A relaxed hand bends progressively from index to little finger.
    // Integrate the three phalanges at constant arc length. Avoid stretching
    // a single tapered straight segment when the fingers turn inwards.
    const p=opening?[.021,.056,.101,.138][i]:[.134,.174,.229,.276][i]+(left?.034:0);
    const m=opening?[.142,.208,.281,.358][i]:[.532,.636,.812,.972][i]+(left?.038:0);
    const q=opening?[.211,.297,.372,.491][i]:[.757,.926,1.064,1.211][i]+(left?.025:0);
    const j=min(.444,t),k=max(0,min(.334,t-.444)),f=max(0,t-.778);
    const s=j*cos(p)+k*cos(m)+f*cos(q),drop=j*sin(p)+k*sin(m)+f*sin(q);
    return [x+[-1.33,-.23,.71,1.28][i]*t*(opening?1.64:1),l0+len*s,.8-len*drop];
   }
   if(reach){
    const a=.16+(1.92+.05*i)*t,r=len/(1.92+.05*i);
    return [x,l0+r*(sin(a)-sin(.16)),.8+r*(cos(a)-cos(.16))];
   }
   const d=.8-down*(.16*t+.84*ease)-sweep*sin(PI*t);
   return [x,l0+(len-(lap?.5:4))*t,d];
  };
  for(let k=0;k<station.length;k++){
   const t=station[k],[x,l,d]=centre(t),[,l1,d1]=centre(t+.001),a=reach?.16+(1.92+.05*i)*t:Math.atan2(d-d1,loose?l1-l:.001*(len-(lap?.5:4)));
   const width=taper[k]*(r0+(r1-r0)*.36*t),thick=width*(1.078-.094*t)*(loose?1+.062*smooth(t/.5):1);
   const next:V=[];
   for(let b=0;b<8;b++){
    const ang=(b-3)*PI/4,n=cos(ang),e=sin(ang);
    const nail=(k===6?.36:k===7?.96:k===8?.76:0)*max(0,e)**2;
    const col=.5+.37*e-.064*abs(n)+(k===2?.06:k===3?-.04:0);
    next.push(point(x+width*n,l+sin(a)*e*thick,d+cos(a)*e*thick,col,k>5?.76:k===2?.51:.25,nail));
   }
   join(ring,next);ring=next;
  }
  const [x,l,d]=centre(1);close(ring,point(x,l,d,.57,.89));
 }
 // A true thumb opening in the radial palm side. The base turns from
 // across the hand to along the index. Its pad curls back toward the palm.
 // Relax the anatomical right thumb toward the index as it passes the
 // apron. Let the whole distal arc follow, keeping its cross-section and
 // the fingertip join intact. Grasp, opening and supported poses are fixed.
 const inward=loose&&!opening&&side==='R'?2.85:0;
 let ring=[rows[5][19],rows[5][0],rows[6][0],rows[7][0],rows[7][19],rows[7][18],rows[6][18],rows[5][18]];
 const thumb=[
  [-34.9,38.8,-4,12.2,10.5,.23],[-39.9,50,-6.7,10.4,9.65,.49],
  [-40.9,62,-8.25,9.48,8.5,1.23],[-41.2,70.6,-9.3,9.4,8,1.45],
  [-40.8,77.5,-10.6,8.6,7.47,1.6],[-39.9,84,-12.3,8.4,7.48,1.69],
  [-38.1,89,-13.2,7.3,6.8,1.74],[-37.6,92.6,-13.7,5.3,5.3,1.76],
  [-37,94.9,-14,3.5,3.7,1.78]
 ];
 for(let k=0;k<thumb.length;k++){
  const [x,l,d,r,h,theta]=thumb[k],next:V=[];
  for(let j=0;j<8;j++){
   const a=(j-4)*PI/4,m=cos(a),s=sin(a),roll=.41*smooth(k/4);
   const across=m*r*cos(roll)-s*h*sin(roll),z=m*r*sin(roll)+s*h*cos(roll);
   const spread=loose?smooth((l-37)/54):0;
   next.push(point(x+sin(theta)*across-(5.4-inward)*spread,l+cos(theta)*across-2*spread,d+z-2.2*spread,.48+.35*s-.06*m,k>=5?.74:.38,
    (k===5?.7:k===6?.95:k===7?.6:0)*max(0,s)**2));
  }
  join(ring,next);ring=next;
 }
 close(ring,loose?point(-42.1+inward,94.3,-16.45,.56,.76):point(-36.7,96.3,-14.25,.56,.76));
 return refine(points,faces);
}


// The production GLB has 29 joints and no finger tracks. Keep every original
// arm, hand and support bone. The three shapes below share topology.
type Geometry={positions:Float32Array;normals?:Float32Array;colors:Float32Array;indices16:Uint16Array;minPos:Vec3;maxPos:Vec3};
function shape(side:Side){
 const free=cage(side,'free'),rest=cage(side,'lap'),grip=side==='R'?cage(side,'reach'):free;
 const n=free.points.length,C=new Float32Array(n*4),fixed=new Float32Array(n*3),lap=fixed.slice(),hook=fixed.slice(),root:number[]=[];
 const relaxed=(globalThis as any).__windApricot===true?cage(side,'loose').points:null;
 const flex=relaxed?fixed.slice():null;
 const spread=relaxed&&side==='R'?cage(side,'open').points:null;
 const letgo=spread?fixed.slice():null;
 for(let i=0;i<n;i++){
  const [x,s,d]=rest.points[i],a=free.points[i],b=grip.points[i];
  const outer=smooth((-x-24)/12),weight=smooth((s+20)/54);
  const pad=(side==='R'?9.45:10.35)-smooth((s-54)/47)*(side==='R'?5.05:6.85);
  const fingers=side==='R'?2.45+2.75*smooth((-x-11)/13)+1.95*smooth((x-8)/11):.16+4.4*smooth((-x-10)/12)+4.55*smooth((x+7)/18);
  const lift=side==='R'?smooth((s-55)/26)*(1-smooth((s-98)/22))*(1.35+.54*smooth(x/15)):0;
  const support=linear(linear(pad-lift,fingers,smooth((s-99)/30)),side==='R'?1.88:7.5,outer);
  const j=i*3;fixed[j]=a[0];fixed[j+1]=a[1];fixed[j+2]=a[2];
  lap[j]=x-a[0];lap[j+1]=s-a[1];lap[j+2]=d-weight*support-a[2];
    // The supported pose follows the cross-slope of each knee. Carry
    // the bend from the metacarpals to the tips with a continuous pad,
    // preserving the web and the thickness of each finger. Apricot only.
    if(relaxed){
      const tip=smooth((s-76)/47);
      const inside=smooth((-x-26)/10);
      const drop=side==='R'?
        linear(2.18,2.32*smooth((x+22)/12)*smooth((21-x)/14),tip)+3.88*inside*smooth((s-30)/27):
        tip*(2.04+4.15*smooth((-x-5)/14)+6.91*smooth((x-9)/11)+.72*smooth((x+24)/11)*smooth((-x+3)/12))*(1-inside);
      lap[j+2]-=drop*smooth((s+6)/47);
    }
  hook[j]=b[0]-a[0];hook[j+1]=b[1]-a[1];hook[j+2]=b[2]-a[2];
  if(spread&&letgo)for(let k=0;k<3;k++)letgo[j+k]=spread[i][k];
  if(relaxed&&flex)for(let k=0;k<3;k++)flex[j+k]=relaxed[i][k]-a[k];
  if(a[1]<28)root.push(j);
  // Diffuse sky on the back, warm occlusion between fingers and in the
  // cuff, a light flush at the joints and a translucent nail half-moon.
  const light=a[3],blush=a[4],nail=a[5],g=i*4;
  C[g]=min(1,.799+.225*light+.033*blush+.072*nail);
  C[g+1]=.501+.366*light-.039*blush+.095*nail;
  C[g+2]=.425+.346*light-.01*blush+.108*nail;C[g+3]=1;
  if(relaxed){
   const knit=smooth((s-49)/24)*(1-smooth((s-75)/17));
   const sideShade=1-smooth((light-.21)/.59);
   const web=(.041+.049*knit)*sideShade+.062*(1-smooth((s+7)/23));
   // Same apricot foundation as the face. Reserve prepainted contrast for
   // the web, wrist opening, nails and joints. Light is applied in world space.
   C[g]=min(1,.949+.049*light+.031*nail-.597*web);
   C[g+1]=.758+.092*light-.061*blush+.068*nail-.96*web;
   C[g+2]=.646+.091*light-.038*blush+.074*nail-.827*web;
  }
 }
 return {side,n,indices:new Uint16Array(free.indices),fixed,lap,hook,flex,letgo,colors:C,root};
}
type Pattern=ReturnType<typeof shape>;
function poseWeights(side:Side,h:Vec3,e:Vec3,w:P){
 const lap=smooth((h.z-.21)/.105)*smooth((.86-h.y)/.165);
 // The lifted right wrist pronates while the elbow opens. Neither a high
 // walking swing nor the left arm can close the fingers around the pull.
 const reach=side==='R'?smooth((h.y-.915)/.055)*smooth((h.z-.111)/.066)*
  smooth((-w[2]-.27)/.22)*smooth(((h.y-e.y)/.19+.9)/.3):0;
 // Let the fingers trail the wrist over the front of the apron. When
 // they clear the lap the knuckles curl gradually, even if the clip
 // reverses midway. These distances are in character space.
 const release=1-smooth((.718-h.y)/.108)*smooth((h.z+.04)/.142);
 return [lap,reach,release];
}
function place(a:Pattern,out:Float32Array,w:P,lap:number,reach:number,all:boolean,cuff:P=w,press=false,release=1,moment=0){
 const sign=a.side==='R'?1:-1;
 // Let the fingers ease off the rim as the forearm rolls over, even
 // if the door leaf starts a display frame after the contact clock.
 const yaw=press?0:reach*.65,ang=press?0:-reach*(1.485-.81*smooth((-w[2]-.593)/.063)+.11*smooth((-w[0]-.071)/.052));
 const cy=cos(yaw),sy=sin(yaw),ca=cos(ang),sa=sin(ang);
 // Bring the forearm tangent into the cupped hand frame. Only the first
 // 28 mm of the heel need to flex with the cuff between changes of pose.
 const rx=cuff[0],ry=ca*cuff[1]+sa*cuff[2],rz=ca*cuff[2]-sa*cuff[1],fx=cy*rx-sy*ry,fy=sy*rx+cy*ry;
 const {fixed,lap:pressure,hook,root,flex}=a;
 const relaxed=flex?release*(1-lap)*(1-smooth(reach/.265)):0;
 const end=all?a.n:root.length;
 for(let i=0;i<end;i++){
  const j=all?i*3:root[i];
  let x=fixed[j]+lap*pressure[j]+reach*hook[j];
  let s=fixed[j+1]+lap*pressure[j+1]+reach*hook[j+1];
  let d=fixed[j+2]+lap*pressure[j+2]+reach*hook[j+2];
  if(flex&&relaxed){
   x+=relaxed*flex[j];s+=relaxed*flex[j+1];d+=relaxed*flex[j+2];
  }
  // Peel the fingertips away in order, before curling them back for the
  // swing. The web between adjacent knuckles stays on a continuous surface.
  if(moment&&a.letgo&&fixed[j+1]>58){
   const delay=.061*smooth((fixed[j]+23)/43);
   const f=smooth((moment-.766-delay)/.181)*smooth((1.381-moment-delay*.37)/.249)*smooth((fixed[j+1]-58)/15);
   x=linear(x,a.letgo[j],f);s=linear(s,a.letgo[j+1],f);d=linear(d,a.letgo[j+2],f);
  }
  if(s<28){
   const f=min(1,(28-s)/56),k=s< -28?s:-((28-s)**2)/112;
   let u=f*fx,v=1+(fy-1)*f,l=f*rz;
   const n=1/hypot(u,v,l);u*=n;v*=n;l*=n;
   const q=x*u+d*l;
   x+=k*fx-u*q/(1+v);
   s+=k*(fy-1)-q;
   d+=k*rz-l*q/(1+v);
  }
  const xx=x*cy+s*sy,t=s*cy-x*sy,l=t*ca-d*sa,z=t*sa+d*ca,b=xx*sc+l*ss;
  out[j]=sign*(b*us-z*uc)*.001;out[j+1]=(l*sc-xx*ss)*.001;out[j+2]=(b*uc+z*us)*.001;
 }
}
// Final posed linen from TravelerDress (21180072), 0.1 mm units.
// Vertex map and fit check in playcheck/linen-fit.py.
// Sits on the draped apron including the eased waist corner (vertex 568).
// The index correspondence is checked in playcheck/linen-fit.py.
const cloth=[
 -1441.9,5990.5,2741.8,-1227.9,6012.5,2818.9,-948.9,5975.9,2858,-753.1,5944,2875.4,-1733.9,5601.3,2892.3,-1630.7,6037.9,3329.5,
 -1520.9,6036.4,3446,-1331.4,6038.3,3523.8,-1071.5,6045.7,3573.9,-845.2,6047,3596,-652.4,6011.2,3612.9,-456.1,5953.4,3605,
 142.2,5913.6,3614.5,327.2,5922.1,3593.9,619.4,5899.2,3542.5,1109.5,5898.7,3469.1,-1858.8,5716.1,3539.1,-1736.2,6125.6,4023.4,
 -1535.6,6196.2,4174.6,-1333.7,6187.6,4256.9,-1108.4,6176.1,4295.5,-889,6146.3,4378.6,-688.4,6123.1,4340.8,136.9,6060.6,4325.3,
 572.7,6064.6,4304.8,1418.9,6087.6,4217.7,-1765.8,5868.4,4740.2,-1550.4,6104,5008.5,-1331,6160,5130.9,-1131.7,6189.2,5199.9,
 -936,6197.6,5224.7,416.4,6171.8,5451.6,1788.9,6227.2,5315.4,-1655.1,5221.3,2541.8,-1640.2,5827.3,2783.6,-1506.2,5912.8,2665.7,
 -1609.1,6105.7,2966.1,-1567.4,6136.7,3035.4,-1354.3,6006.3,2781.1,-1506.1,6070.4,3084.7,-1425.9,6113.1,3127.2,-1083.4,5999.6,2838.2,
 -1319.9,6156.5,3174.8,-1157.1,6089.1,3208.3,-842.9,5954.9,2866.4,-1017.8,6051.5,3217.5,-892,6034.7,3224.9,-800.6,6010.4,3231.6,
 -703.3,5979.9,3239.9,-615.6,5965,3245.3,-517.2,5948.4,3246.9,-429.4,5913.6,3241.8,58.7,5913.7,3267.3,150.1,5904.9,3269.3,
 245.7,5886.4,3262,339.4,5888.2,3258.6,448.4,5928.5,3243.6,573.9,5974.1,3215.5,728.7,5969.7,3165.2,1007.2,5937,3140.5,
 1262.2,5806.1,3113,-1700.8,6091.3,3127.7,-1793.3,5817.8,3232.6,-1706.6,6010.5,3471.4,-1570.1,6037,3376.3,-1678.7,6084,3676.3,
 -1604,6120.1,3760.6,-1427.1,6035.5,3495.9,-1535.5,6143.1,3821.8,-1449.3,6155.6,3864.9,-1204.1,6044.2,3560.6,-1345.7,6162.1,3901.3,
 -1227.4,6161.8,3909.6,-950,6046.5,3583.1,-1094,6162.8,3931.8,-968.8,6162.8,3943.5,-749.4,6029.7,3603.3,-863.9,6162.1,3960,
 -766.9,6133.4,3956.9,-553.7,5991.6,3609.8,-670.1,6092.9,3966.1,-571.4,6061.6,3978.8,46.3,5925.9,3616.3,237.5,5917.3,3607.5,
 118.2,6011.9,3958.9,194.6,6044.3,3949.4,460.2,5911.1,3561.2,298.9,6086.4,3923.1,409.1,6068.6,3887.2,856.3,5896.7,3488.5,
 619.9,6041.5,3860.9,925.1,6013.7,3821.3,1462.6,5855.2,3413.8,1194.1,6013.3,3825.7,1541.1,6002,3800,-1797.4,6003.4,3778.6,
 -1916.3,5578.5,3848.3,-1860,5856.3,4129.4,-1637.4,6186.7,4093.4,-1767.5,5973.8,4365.8,-1660.1,6074.4,4430.7,-1446.5,6194.8,4214.8,
 -1564.7,6103.2,4524.1,-1457.2,6101.5,4585.9,-1228.9,6182.6,4274.8,-1334.8,6101.3,4623.8,-1212.8,6100.9,4659.5,-989.8,6165,4328,
 -1112.9,6100.5,4732.8,-1006.4,6100.1,4711.3,-787,6142.6,4356,-914.4,6100,4818.2,-813.7,6104.7,4787.6,-589.3,6108.9,4348.3,
 -714.8,6122.8,4792.7,142.8,6022.5,4330.5,266.7,6120.4,4317.3,32.9,6216.5,4805.1,945.4,6088.4,4221.2,496.6,5969.5,4834.2,
 1135.6,5969.1,4763.9,1831.5,6203.8,4196.7,1743.5,6139.1,4785,1870.2,6029.9,4670.1,-1863.8,5673.4,4448.1,-1683.3,6010.4,4899.8,
 -1814.4,5389,5162.8,-1707.2,5692.7,5295.3,-1448,6133,5070.7,-1596.8,5912.1,5398.8,-1467.3,6001,5437.7,-1229,6175,5164.6,
 -1363,5998.7,5487.3,-1258.9,5963,5536.5,-1030.7,6168.4,5149.6,-1060.8,6085.6,5508.4,-839.3,6197.4,5255.7,-962.4,6022.4,5591.9,
 -22.9,6335.8,5290,459.9,5875.2,5729.9,1224.7,6283.6,5505.9,620,5930.1,5759.8,
];
const folds=[
 33,4,61,34,61,5,36,5,64,37,64,6,36,64,37,37,6,39,35,39,0,37,39,35,0,39,40,
 39,6,67,40,67,7,39,67,40,0,40,38,40,7,42,38,42,1,40,42,38,1,42,43,42,7,70,
 43,70,8,42,70,43,1,43,41,43,8,45,41,45,2,43,45,41,2,45,46,45,8,73,46,73,9,
 45,73,46,2,46,44,46,9,47,44,47,3,46,47,44,3,47,48,47,9,76,48,76,10,47,76,48,
 48,10,49,49,10,79,50,79,11,49,79,50,50,11,51,52,82,12,52,12,53,53,12,83,54,83,13,
 53,83,54,54,13,55,55,13,86,56,86,14,55,86,56,56,14,57,57,14,89,58,89,15,57,89,58,
 58,15,59,59,15,92,59,92,60,4,62,63,62,16,95,63,95,17,62,95,63,63,17,65,61,65,5,
 63,65,61,5,65,66,65,17,98,66,98,18,65,98,66,5,66,64,66,18,68,64,68,6,66,68,64,
 6,68,69,68,18,101,69,101,19,68,101,69,6,69,67,69,19,71,67,71,7,69,71,67,7,71,72,
 71,19,104,72,104,20,71,104,72,7,72,70,72,20,74,70,74,8,72,74,70,8,74,75,74,20,107,
 75,107,21,74,107,75,8,75,73,75,21,77,73,77,9,75,77,73,9,77,78,77,21,110,78,110,22,
 77,110,78,9,78,76,78,22,80,76,80,10,78,80,76,10,80,81,80,22,113,80,113,81,10,81,79,
 82,84,12,12,84,85,84,115,85,12,85,83,85,23,87,83,87,13,85,87,83,13,87,88,87,23,116,
 88,116,24,87,116,88,13,88,86,88,24,90,86,90,14,88,90,86,14,90,91,90,24,118,91,118,25,
 90,118,91,14,91,89,91,25,93,89,93,15,91,93,89,15,93,94,93,25,121,93,121,94,15,94,92,
 16,96,97,97,124,26,16,97,95,97,26,99,95,99,17,97,99,95,17,99,100,99,26,125,100,125,27,
 99,125,100,17,100,98,100,27,102,98,102,18,100,102,98,18,102,103,102,27,128,103,128,28,102,128,103,
 18,103,101,103,28,105,101,105,19,103,105,101,19,105,106,105,28,131,106,131,29,105,131,106,19,106,104,
 106,29,108,104,108,20,106,108,104,20,108,109,108,29,134,109,134,30,108,134,109,20,109,107,109,30,111,
 107,111,21,109,111,107,21,111,112,111,30,136,111,136,112,21,112,110,110,114,22,112,114,110,117,138,31,
 23,117,116,117,31,119,116,119,24,117,119,116,24,119,120,119,31,140,120,140,32,119,140,120,24,120,118,
 120,32,122,118,122,25,120,122,118,25,122,123,25,123,121,124,126,26,26,126,127,26,127,125,125,129,27,
 127,129,125,27,129,130,27,130,128,128,132,28,130,132,128,28,132,133,28,133,131,29,135,134,134,137,30,
 135,137,134,138,141,31,139,141,138,
];


const ellipseContact=(x:number,y:number)=>Math.exp(-x*x-y*y);
function palmPenumbra(u:number,s:number){
 if(s<=-15||s>=177||u<=-65||u>=52)return 0;
  let v=.29*ellipseContact((u+1)/31,(s-49)/37)+.13*ellipseContact((u+2)/26,(s-18)/29);
  let k=0;
  for(let i=0;i<4;i++){
   const [a,b,,,l]=finger[i],p=linear(a,b,max(0,min(1,(s-68)/(l-68))));
   const dy=s<70?s-70:s>l-7?s-l+7:0;
   k=max(k,.21*ellipseContact((u-p)/8.8,dy/10.1)+.066*ellipseContact((u-p)/15,dy/16));
  }
  const thumb=.23*ellipseContact((u+39)/11.5,(s-74)/24);
  const edge=smooth((s+15)/26)*smooth((177-s)/15)*smooth((u+65)/16)*smooth((52-u)/15);
  return min(.34,v+max(thumb,k))*edge;
}
// Apricot. Bake the *underside* of each fitted hand once in its own frame.
// A 2 mm sample resolves the gaps between the fingers. Filter the moments
// along both axes, so each vertex only needs three reads as the lap shifts.
// The first band is close occlusion; the second is the broad window shadow.
function supportedHand(a:Pattern){
 const width=61,height=98,N=width*height;
 const depth=new Float32Array(N).fill(60),xy=a.fixed.slice(),idx=a.indices;
 for(let j=0;j<xy.length;j+=3){
  xy[j]=(xy[j]+a.lap[j]+66)*.5;
  xy[j+1]=(xy[j+1]+a.lap[j+1]+16)*.5;
  xy[j+2]+=a.lap[j+2];
 }
 for(let i=0;i<idx.length;i+=3){
  const A=3*idx[i],B=3*idx[i+1],C=3*idx[i+2];
  const x0=xy[A],y0=xy[A+1],z0=xy[A+2];
  const ux=xy[B]-x0,uy=xy[B+1]-y0,vx=xy[C]-x0,vy=xy[C+1]-y0;
  const det=ux*vy-uy*vx;
  if(abs(det)<1e-6)continue;
  const x1=max(0,Math.ceil(x0+min(0,ux,vx))),x2=min(width-1,Math.floor(x0+max(0,ux,vx)));
  const y1=max(0,Math.ceil(y0+min(0,uy,vy))),y2=min(height-1,Math.floor(y0+max(0,uy,vy)));
  for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
   const u=((x-x0)*vy-(y-y0)*vx)/det,v=((y-y0)*ux-(x-x0)*uy)/det;
   if(u<-.00001||v<-.00001||u+v>1.00001)continue;
   const k=y*width+x;
   depth[k]=min(depth[k],z0+u*(xy[B+2]-z0)+v*(xy[C+2]-z0))
  }
 }
 const core=new Float32Array(N),scratch=new Float32Array(N);
 for(let i=0;i<N;i++)if(depth[i]<60)core[i]=1;else depth[i]=0;
 const soften=(buf:Float32Array,r:number)=>{
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const k=y*width+x,left=min(r,x),right=min(r,width-1-x);
   scratch[k]=(buf[k-min(2*r,x)]+buf[k+min(2*r,width-1-x)]+4*(buf[k-left]+buf[k+right])+6*buf[k])*.0625
  }
  for(let y=0;y<height;y++){
   const t=min(r,y)*width,b=min(r,height-1-y)*width;
   const p=min(2*r,y)*width,q=min(2*r,height-1-y)*width;
   for(let j=y*width;j<(y+1)*width;j++)
    buf[j]=(scratch[j-p]+scratch[j+q]+4*(scratch[j-t]+scratch[j+b])+6*scratch[j])*.0625
  }
 };
 for(const buf of [core,depth]){soften(buf,1);soften(buf,2)}
 const ambient=core.slice();
 soften(ambient,3);soften(ambient,4);soften(ambient,4);
 const sample=(buf:Float32Array,i:number,x:number,y:number)=>
  linear(linear(buf[i],buf[i+1],x),linear(buf[i+width],buf[i+width+1],x),y);
 return (u:number,s:number,d:number)=>{
  if(s<=-15||s>=177||u<=-65||u>=52)return 0;
  const x=(u+66)*.5,y=(s+16)*.5,j=x|0,k=y|0,i=k*width+j;
  const c=sample(core,i,x-j,y-k),b=sample(ambient,i,x-j,y-k);
  if(b<.001&&c<.001)return 0;
  const clearance=max(0,sample(depth,i,x-j,y-k)/max(c,.0001)-d-1.35);
  const gap=linear(10,clearance,smooth(c/.064));
  const edge=smooth((s+15)/26)*smooth((177-s)/15)*smooth((u+65)/16)*smooth((52-u)/15);
  return edge*(.329*c/(1+gap*gap*.0077)+.29*b/(1+gap*gap*.0011))
 }
}

// Evaluate the real folded surface in each palm frame. Wrist yaw and
// finger splay now rotate the penumbra with the hand. There is no
// screen projection or copy of the hand silhouette.
function palmProjection(visual:Node,tree:Node[],hand:Pattern){
 const side=hand.side,shade=supportedHand(hand);
 const joint=tree.find(n=>n.name==='hand.'+travelerChannel(side))!;
 const sign=side==='R'?1:-1;
 const local=new Mat4(),inverse=new Mat4(),point=new Vec3();
 const old=new Float64Array(16).fill(Infinity),values=new Float64Array(16);
 const update=()=>{
  Mat4.invert(inverse,joint.worldMatrix);
  Mat4.multiply(local,inverse,visual.worldMatrix);
  Mat4.toArray(values,local);
  let change=false;
  for(let i=0;i<16;i++){
   if(abs(old[i]-values[i])>(i>=12?.000018:.00014)){change=true;break}
  }
  if(change)old.set(values);
  return change;
 };
 const value=(x:number,y:number,z:number)=>{
  point.set(x,y,z);
  Vec3.transformMat4(point,point,local);
  const b=(sign*point.x*us+point.z*uc)*1000,l=point.y*1000;
  return shade(b*sc-l*ss,b*ss+l*sc,1000*(point.z*us-sign*point.x*uc));
 };
 return {update,value}
}
// The closed pose of the paired apron is constant throughout sit_hold.
// Subdivide the actual visible triangles once. Matching the folds keeps
// the contact penumbra on the linen even in low side views.
function occlusion(chart=folds,steps=4,live=false){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[];
 function value(x:number,z:number){
  const left=x>0,dx=x-(left?81.1:-122.85),dz=z-(left?350.3:334.1);
  const u=left?1.0077*dx-.1175*dz:-.9802*dx-.2114*dz;
  const s=left?.1208*dx+.9931*dz:-.2122*dx+.9774*dz;
  return palmPenumbra(u,s);
 }
 for(let i=0;i<chart.length;i+=3){
  const a=3*chart[i],b=3*chart[i+1],c=3*chart[i+2],n=steps;
  for(let y=0;y<=n;y++)for(let x=0;x<=n-y;x++){
   const at=(j:number)=>(cloth[a+j]*(n-x-y)+cloth[b+j]*x+cloth[c+j]*y)/(n*10);
   const X=live?0:at(0),Y=live?0:at(1),Z=live?0:at(2),v=positions.length/3;
   positions.push(.001*X,.001*(Y+.184),.001*Z);
   colors.push(.365,.19,.17,live?0:value(X,Z));
   if(!y)continue;
   const w=v-(n+2-y);
   indices.push(w,w+1,v);
   if(x)indices.push(w,v,v-1);
  }
 }
 return {positions,colors,indices};
}

// Physical sides are anatomical. This is the sole legacy suffix mapping.
// Do not rename the imported nodes, motion events, or bodyL/bodyR clips.
const sourceSuffix:Readonly<Record<Side,Side>>={L:'R',R:'L'};
export function travelerChannel(anatomical:Side):Side{return sourceSuffix[anatomical]}
// Local, unit-length shoulder axes on the 21180072 body. Both sleeves
// travel above the knee before the fingers settle. Zero angular velocity
// at either end keeps sit_hold and the start of the walk untouched.
const lapAxes={R:[-.410508,.248828,.877253],L:[-.347294,-.330196,-.877698]} as const;
export function lapAxis(anatomical:Side){return lapAxes[anatomical]}
export function lapLift(anatomical:Side,up:boolean,t:number){
 const arch=(a:number,b:number,c:number)=>smooth((t-a)/(b-a))*smooth((c-t)/(c-b));
 if(up)return anatomical==='L'?4.6*arch(.118,.314,.529):2.2*arch(.177,.309,.479);
 return anatomical==='R'?7.85*arch(.55,.988,1.2):4.6*arch(.676,.927,1.13)
}
// Keep the authored palm, finger curl and contact timing. Swivel the
// elbow about the shoulder-to-wrist line as the knuckles approach the
// ring. Both segment lengths and the hand's world transform are invariant.
// Only the character's right arm is involved. Source suffixes are mirrored.
const atLatch=new WeakMap<Node,Vec3>();
const cabinRoll=new WeakMap<Node,number>();
// Turn the palm towards the *lower* rim as the elbow comes in. The thin
// transition lives in the heel under the cuff. This counter-rotation is
// local to the cabin in world space, never the two balloon basket doors.
function turnPalm(hand:Node,a:Pattern,out:Float32Array,angle:number){
 if(angle<=0)return;
 const spin=Quat.fromAxisAngle(new Quat(),Vec3.UNIT_Z,-1.057*angle);
 const tilt=Quat.fromAxisAngle(new Quat(),Vec3.UNIT_X,.319*angle);
 const world=Quat.multiply(tilt,tilt,spin);
 const local=Quat.multiply(new Quat(),Quat.invert(new Quat(),hand.worldRotation),world);
 Quat.multiply(local,local,hand.worldRotation);
 const q=new Quat(),origin=new Quat(),v=new Vec3();
 for(let j=0;j<out.length;j+=3){
  if(a.fixed[j+1]<=0)continue;
  const f=smooth(a.fixed[j+1]/45);
  v.set(out[j],out[j+1],out[j+2]);Vec3.transformQuat(v,v,f===1?local:Quat.slerp(q,origin,local,f));
  out[j]=v.x;out[j+1]=v.y;out[j+2]=v.z;
 }
}
// A fingertip push on the cabin's fixed brass ring. The imported hand
// travels past the pull and is designed for a curled fist. Keep the
// mocap shoulders; reach the near side with relaxed fingers instead.
const ringRelease=new WeakMap<Node,number>();
const ringFingers=new WeakMap<Node,number>();
function pushRing(upper:Node,fore:Node,hand:Node,t:number){
 const a=upper.worldPosition;
 if(abs(a.x+.382)>.14||abs(a.z+.306)>.14||a.y<1.1||a.y>1.52)return false;
 const mix=smooth((t-.06)/.252)*smooth((1.52-t)/.419);
 if(!mix)return true;
 const tx=fore.worldPosition.clone(),end=hand.worldPosition.clone();
 const dir=(x:Vec3,y:Vec3)=>Vec3.subtract(new Vec3(),x,y);
 const along=(p:Vec3,v:Vec3,k:number)=>new Vec3(p.x+k*v.x,p.y+k*v.y,p.z+k*v.z);
 const lerp=(p:Vec3,q:Vec3,k:number)=>Vec3.lerp(new Vec3(),p,q,k);
 const draw=smooth((t-.093)/.438),retire=smooth((t-.768)/.61);
 // The pads of the index and middle fingers share the lower rim. Let
 // them follow the first few mm of opening, then let the elbow drop.
 const push=smooth((t-.674)/.111)*smooth((.985-t)/.20);
 // After the push the elbow falls while the fingertips trace a small
 // outward arc. This leaves the rim before the palm starts to open.
 const away=smooth((t-.763)/.294)*smooth((1.466-t)/.338);
 const tip=new Vec3(-.445-.023*push+.018*retire-.039*away,
   .934+.156*draw-.174*retire-.016*away,-.272+.08619*draw+.016*push-.045*retire-.01*away);
 const target=lerp(end,tip,mix);
 const upperArm=dir(tx,a),forearm=dir(end,tx),axis=dir(target,a);
 const l=upperArm.length(),r=forearm.length(),d=axis.length();
 if(abs(l-.248)>.005||abs(r-.19)>.005||d>=l+r-.0001||d<=abs(l-r))return false;
 axis.normalize();
 const guide=dir(lerp(tx,new Vec3(-.421,1.065,-.371),mix),a);
 const pole=along(guide,axis,-Vec3.dot(guide,axis));
 if(pole.lengthSqr()<.00001)return false;
 const x=(l*l+d*d-r*r)/(2*d);
 const elbow=along(along(a,axis,x),pole.normalize(),Math.sqrt(max(0,l*l-x*x)));
 const rotate=(from:Vec3,to:Vec3,q:Quat)=>{
  from.normalize();to.normalize();
  const p=Vec3.cross(new Vec3(),from,to);
  const turn=Quat.normalize(new Quat(),new Quat(p.x,p.y,p.z,1+Vec3.dot(from,to)));
  return Quat.multiply(new Quat(),turn,q);
 };
 const f=dir(target,elbow);
 const u=rotate(upperArm,dir(elbow,a),upper.worldRotation);
 const lower=rotate(forearm,f,fore.worldRotation);
 const pad=new Quat(-.442002546,.645759217,.458818543,-.42084953);
 // Outside the contact window carry the hand along the moving forearm.
 const forward=new Vec3(-.34,.152,.948);
 const held=rotate(forward,f,pad);
 const wrist=Quat.slerp(held,held,pad,smooth((t-.26)/.224)*smooth((1.09-t)/.278));
 // Unroll around the authored forearm, never about the camera.
 if(away>0){
  const relax=Quat.fromAxisAngle(new Quat(),f,-.341*away);
  Quat.multiply(wrist,relax,wrist)
 }
 Quat.slerp(wrist,hand.worldRotation,wrist,mix);
 upper.setWorldRotation(u);fore.setWorldRotation(lower);hand.setWorldRotation(wrist);
 if(t>.762&&t<1.39)ringRelease.set(hand,t);
 ringFingers.set(hand,.27*mix*smooth((.972-t)/.203));
 return true;
}
export function latchArm(joints:readonly {name:string,node:Node}[],t:number|null,clock=t){
 const hand=joints.find(j=>j.name==='hand.'+travelerChannel('R'))?.node;
 if(!hand)return;
 const fore=hand.parent,upper=fore?.parent;
 cabinRoll.delete(hand);
 ringRelease.delete(hand);ringFingers.delete(hand);
 if(t!==null&&clock!==null&&fore&&upper&&(globalThis as any).__windApricot===true&&pushRing(upper,fore,hand,clock)){
  atLatch.delete(hand);return
 }
 if(t===null||!fore||!upper||t<.35||t>=1.31){
  atLatch.delete(hand);return
 }
 const delta=Vec3.subtract(new Vec3(),hand.worldPosition,upper.worldPosition);
 if(delta.lengthSqr()<.0001){atLatch.delete(hand);return}
 const p=hand.worldPosition;
 const atDoor=abs(p.x+.445)<.24&&abs(p.z+.11)<.24;
 if(atDoor)cabinRoll.set(hand,smooth((t-.355)/.224)*smooth((.941-t)/.178));
 const swivel=(.015+(atDoor?1.236:.84)*smooth((t-.35)/.37))*smooth((1.31-t)/.46)*smooth((t-.35)/.07);
 const original=fore.worldPosition.clone(),rotation=hand.worldRotation.clone();
 const change=Quat.fromAxisAngle(new Quat(),delta.normalize(),swivel);
 atLatch.set(hand,original);
 upper.setWorldRotation(Quat.multiply(change,change,upper.worldRotation));
 hand.setWorldRotation(rotation);
}

const isHand=(i:number)=>(i>=2758&&i<3230)||(i>=4136&&i<4176)||(i>=4449&&i<4779);
function originalFaces(m:Mesh,data:Uint8Array){
 const b=m.struct.vertexBundles[0]?.view,v=m.struct.primitives[0]?.indexView;
 if(data.buffer===m.data?.buffer||data.length!==4040408||b?.count!==4779||b.stride!==68||!v||v.stride!==2)return;
 const f=new Uint16Array(data.buffer,data.byteOffset+v.offset,v.count);
 let count=0;
 for(let j=0;j<f.length;j+=3){
  const hand=isHand(f[j]);
  if(hand!==isHand(f[j+1])||hand!==isHand(f[j+2]))return;
  if(hand)count++;
 }
 if(count===1380)return f;
}

// Both hands share the portrait's window, room lamp and sky response. The
// closed cages have opposite handedness. Find their outward side once by
// signed volume, then rebuild area-weighted normals only on deformations.
function palmNormals(p:Float32Array,faces:Uint16Array,n:Float32Array,handed:number){
 n.fill(0);let volume=0;
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3;
  const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
  const U=p[c]-p[a],V=p[c+1]-p[a+1],W=p[c+2]-p[a+2];
  const x=v*W-w*V,y=w*U-u*W,z=u*V-v*U;
  if(!handed)volume+=x*p[a]+y*p[a+1]+z*p[a+2];
  n[a]+=x;n[a+1]+=y;n[a+2]+=z;
  n[b]+=x;n[b+1]+=y;n[b+2]+=z;
  n[c]+=x;n[c+1]+=y;n[c+2]+=z;
 }
 if(!handed)handed=volume>=0?1:-1;
 for(let i=0;i<n.length;i+=3){
  const x=n[i],y=n[i+1],z=n[i+2],d=x*x+y*y+z*z;
  if(d<1e-25){n[i]=0;n[i+1]=1;n[i+2]=0;continue}
  const r=handed/Math.sqrt(d);n[i]=r*x;n[i+1]=r*y;n[i+2]=r*z
 }
 return handed
}
// The first five rings beneath the jaw have no shape displacement. Keep
// their exact 96 triangles and the authored chest/neck/head binding. Their
// normals in the old unlit mesh point inward, so derive the visible normal
// from each bent ring. This work is exclusive to the fitting room.
function underBrim(host:MeshRenderer,visual:Node,m:Mesh,data:Uint8Array,faces:Uint16Array,
 skin:Material,nodes:Node[],meshes:Mesh[]){
 const rig=host as SkinnedMeshRenderer,root=rig.skinningRoot,sk=rig.skeleton;
 if(!root||!sk)throw Error('Traveler neck has no bind');
 const view=m.struct.vertexBundles[0].view;
 const xyz=new Float32Array(data.buffer,data.byteOffset+view.offset,60*17).slice();
 const bones=new Uint16Array(xyz.buffer,xyz.byteOffset,60*34);
 const indices16=new Uint16Array(288),positions=new Float32Array(180),normals=new Float32Array(180),colors=new Float32Array(240);
 let at=0,sign=0;
 for(let j=0;j<faces.length;j+=3){
  const a=faces[j],b=faces[j+1],c=faces[j+2];
  if(min(a,b,c)>=60)continue;
  if(max(a,b,c)>=60||at+3>indices16.length)throw Error('Connected neck topology');
  indices16[at++]=a;indices16[at++]=b;indices16[at++]=c;
  const i=17*a,k=17*b,h=17*c;
  const dx=xyz[k]-xyz[i],dy=xyz[k+1]-xyz[i+1],dz=xyz[k+2]-xyz[i+2];
  sign+=(dy*(xyz[h+2]-xyz[i+2])-dz*(xyz[h+1]-xyz[i+1]))*xyz[i]
        +(dx*(xyz[h+1]-xyz[i+1])-dy*(xyz[h]-xyz[i]))*(xyz[i+2]+.006);
 }
 if(at!==indices16.length||abs(sign)<.00001)throw Error('Neck topology changed');
 const palette=sk.joints.map(()=>new Mat4()),used=new Set<number>();
 for(let i=0;i<60;i++){
  const k=i*17,y=xyz[k+1],z=xyz[k+2];
  let total=0;
  for(let j=0;j<4;j++){
   const w=xyz[k+10+j];if(!w)continue;
   used.add(bones[k*2+16+j]);total+=w
  }
  if(abs(total-1)>.0001)throw Error('Neck weights');
  const jaw=smooth((y-1.429)/.051),collar=smooth((1.455-y)/.021);
  const occlusion=.73*jaw+.37*collar+.176*smooth((-.003-z)/.027);
  colors[i*4]=1.-.171*occlusion;colors[i*4+1]=.814-.298*occlusion;
  colors[i*4+2]=.714-.241*occlusion;colors[i*4+3]=1
 }
 const sources=[...used].map(id=>{
  const n=root.getChildByPath(sk.joints[id]);
  if(!n||!['chest','neck','head'].includes(n.name))throw Error('Unfamiliar neck skeleton');
  return {n,bind:sk.bindposes[id],matrix:palette[id]}
 });
 if(sources.length!==3)throw Error('Neck palette');
 const before=new Float32Array(180);
 const origin=new Mat4(),rest=new Mat4(),a=new Vec3(),b=new Vec3();
 const deform=()=>{
  Mat4.invert(origin,visual.worldMatrix);
  for(let i=0;i<sources.length;i++){
   const q=sources[i];Mat4.multiply(rest,q.n.worldMatrix,q.bind);Mat4.multiply(q.matrix,origin,rest)
  }
  let delta=0;
  for(let i=0;i<60;i++){
   const k=i*17;
   a.set(xyz[k],xyz[k+1],xyz[k+2]);
   let x=0,y=0,z=0;
   for(let j=0;j<4;j++){
    const w=xyz[k+10+j];if(!w)continue;
    Vec3.transformMat4(b,a,palette[bones[k*2+16+j]]);
    x+=w*b.x;y+=w*b.y;z+=w*b.z
   }
   const p=i*3;
   positions[p]=x;positions[p+1]=y;positions[p+2]=z;
   delta=max(delta,abs(before[p]-x),abs(before[p+1]-y),abs(before[p+2]-z))
  }
  if(delta<.000014)return false;
  palmNormals(positions,indices16,normals,sign>0?1:-1);
  before.set(positions);
  return true
 };
 const geo:Geometry={positions,normals,indices16,colors,minPos:new Vec3(-.4,.32,-.724),maxPos:new Vec3(.4,1.725,.712)};
 deform();
 const mesh=utils.MeshUtils.createDynamicMesh(0,geo,undefined,{maxSubMeshes:1,maxSubMeshVertices:60,maxSubMeshIndices:288});
 meshes.push(mesh);
 const node=new Node('帽檐下的颈侧');nodes.push(node);node.layer=host.node.layer;visual.addChild(node);
 const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(skin,0);
 r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
 return ()=>{if(deform()){mesh.updateSubMesh(0,geo);r.onGeometryChanged()}}
}

function makeHand(pattern:Pattern,visual:Node,body:MeshRenderer,tree:Node[],mat:Material,nodes:Node[],meshes:Mesh[]){
 const side=pattern.side;
 const suffix=travelerChannel(side),joint=tree.find(n=>n.name==='hand.'+suffix);
 const elbow=joint?.parent;
 if(!joint||!elbow||elbow.name!=='forearm.'+suffix||elbow.parent?.name!=='upper_arm.'+suffix)throw Error('traveler arm chain');
 const direction=new Vec3(),h=new Vec3(),e=new Vec3();
 const node=new Node('TravelerHand.'+side);nodes.push(node);node.layer=body.node.layer;node.active=false;joint.addChild(node);
 const geo:Geometry={positions:new Float32Array(pattern.fixed.length),colors:pattern.colors,indices16:pattern.indices,
  minPos:new Vec3(-.19,-.19,-.19),maxPos:new Vec3(.19,.19,.19)};
 if(pattern.flex)geo.normals=new Float32Array(geo.positions.length);
 let handed=0;
 let lastX=0,lastY=0,lastZ=0,lastLap=-1,lastReach=0,lastRelease=1,lastMoment=0;
 const w:P=[0,1,0],cuff:P=[0,1,0];
 function axis(point:Vec3,dest:P){
  joint!.inverseTransformPoint(direction,point);
  const k=-1/max(.00001,hypot(direction.x,direction.y,direction.z));
  const x=(side==='R'?1:-1)*direction.x*k,y=direction.y*k,z=direction.z*k,b=x*us+z*uc;
  dest[0]=b*sc-y*ss;dest[1]=b*ss+y*sc;dest[2]=z*us-x*uc;
 }
 function pose(){
  const old=atLatch.get(joint!),point=old||elbow!.worldPosition;
  visual.inverseTransformPoint(h,joint!.worldPosition);visual.inverseTransformPoint(e,point);
  axis(point,w);
  if(old)axis(elbow!.worldPosition,cuff);
  const [lap,grip,fingers]=poseWeights(side,h,e,w),press=ringFingers.get(joint!);
  const reach=press??grip;
  const release=pattern.flex?fingers:1;
  const moment=ringRelease.get(joint!)??0;
  const change=lastMoment!==moment||abs(lastLap-lap)>.0001||abs(lastReach-reach)>.0001||abs(lastRelease-release)>.0001;
  if(!old&&!change&&abs(lastX-w[0])+abs(lastY-w[1])+abs(lastZ-w[2])<.0001)return false;
  place(pattern,geo.positions,w,lap,reach,!!old||change||reach>0||lastReach>0,old?cuff:w,press!==undefined,release,moment);
  if(old)turnPalm(joint!,pattern,geo.positions,cabinRoll.get(joint!)||0);
  if(geo.normals)handed=palmNormals(geo.positions,pattern.indices,geo.normals,handed);
  lastMoment=moment;lastRelease=release;lastLap=lap;lastReach=reach;lastX=w[0];lastY=w[1];lastZ=w[2];return true;
 }
 pose();
 const mesh=utils.MeshUtils.createDynamicMesh(0,geo,undefined,{maxSubMeshes:1,maxSubMeshVertices:pattern.n,maxSubMeshIndices:pattern.indices.length});
 meshes.push(mesh);
 const r=node.addComponent(MeshRenderer);
 r.mesh=mesh;r.setSharedMaterial(mat,0);
 r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
 return ()=>{
  if(pose()){mesh.updateSubMesh(0,geo);r.onGeometryChanged();}
  return side==='R'?hypot(h.x+.124298,h.y-.638287,h.z-.334107):
     pattern.flex?hypot(h.x-.103504,h.y-.630625,h.z-.353594):hypot(h.x-.084434,h.y-.630625,h.z-.350327);
 };
}

// Trial only. Cover the original 210 faces and 46 neighbouring triangles
// toward the middle of the lap. Keep the edges outside the penumbra. Applying
// skin and corrective weights before subdivision preserves the hard creases
// exactly. No simulation clock, bone writes, or additional scene pass.
const linenPins=new Uint16Array([
 70,71,72,73,85,86,87,88,89,90,91,92,95,96,97,98,102,103,104,105,
 106,107,108,113,114,115,120,121,122,123,124,131,132,430,431,432,433,434,435,436,
 437,438,439,440,441,442,443,445,446,448,449,451,458,460,461,463,464,466,467,469,
 470,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,
 497,498,505,508,509,510,511,512,513,514,515,516,517,518,519,527,528,529,530,531,
 532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,557,560,562,563,564,
 565,566,567,568,576,579,580,581,582,583,584,585,586,587,588,590,591,592,609,611,
 612,613,
 74,79,109,110,112,125,126,127,128,130,444,462,500,501,547,548,
 549,550,551,552,553,555,558,559,589,594,597,600,606,
]);
const lapSurface=folds.concat([
 3,48,152,152,49,142,48,49,152,142,49,50,143,55,56,143,56,153,56,57,153,81,113,144,
 81,144,154,79,154,11,81,154,79,11,154,155,154,144,157,155,157,145,154,157,155,112,136,147,
 112,147,114,22,114,156,114,147,167,156,167,148,114,167,156,22,156,113,156,148,158,113,158,144,
 156,158,113,144,158,159,158,148,168,159,168,149,158,168,159,144,159,157,159,149,161,157,161,145,
 159,161,157,145,161,162,161,149,169,162,169,150,161,169,162,145,162,160,162,150,163,162,163,160,
 146,164,165,165,170,151,164,170,165,146,165,115,131,166,29,133,166,131,
]);
const lapSteps=6;
function movingLinen(visual:Node,tree:Node[],r:MeshRenderer,leftForm:Pattern,rightForm:Pattern){
 const apron=tree.find(n=>n.name==='LOD0_G2_APRON')?.getComponent(MeshRenderer) as SkinnedMeshRenderer|null;
 if(!apron?.mesh||!apron.skeleton||!apron.skinningRoot)return null;
 const fixed=occlusion(lapSurface,lapSteps,true),positions=new Float32Array(fixed.positions),colors=new Float32Array(fixed.colors);
 const buf:Geometry={positions,colors,indices16:new Uint16Array(fixed.indices),
  minPos:new Vec3(-.34,.363,.107),maxPos:new Vec3(.34,.802,.694)};
 const shadow=utils.MeshUtils.createDynamicMesh(0,buf,undefined,{maxSubMeshes:1,
  maxSubMeshVertices:positions.length/3,maxSubMeshIndices:buf.indices16.length});
 const coords=new Float32Array(linenPins.length*3),previous=new Float32Array(coords.length);
 const origin=new Mat4(),rest=new Mat4(),a=new Vec3(),b=new Vec3();
 const weights=new Float32Array(16);
 // Dress can substitute its private mesh after the hands have been bound.
 // Refresh the views on that single reassignment, even if the pose is still.
 function bind(host:SkinnedMeshRenderer,mesh:Mesh){
  const s=mesh.struct,page=s.vertexBundles[0].view,raw=mesh.data;
  const morph=s.morph?.subMeshMorphs[0],root=host.skinningRoot,sk=host.skeleton;
  if(!root||!sk||page.count!==690||page.stride!==68||morph?.targets.length!==16)throw Error('linen contact layout');
  const xyz=new Float32Array(raw.buffer,raw.byteOffset+page.offset,page.length/4);
  const bones=new Uint16Array(raw.buffer,raw.byteOffset+page.offset,page.length/2);
  const offsets=morph.targets.map(target=>{
    const view=target.displacements[0];
    if(view.stride!==4||view.count!==2070)throw Error('linen contact morph');
    return new Float32Array(raw.buffer,raw.byteOffset+view.offset,view.count)
  });
  const joint:number[]=[];
  for(let i=0;i<linenPins.length;i++){
   const k=linenPins[i]*17;
   for(let j=0;j<4;j++)if(xyz[k+10+j]>0){
    const id=bones[2*k+16+j];if(!joint.includes(id))joint.push(id);
   }
  }
  const palette=sk.joints.map(()=>new Mat4());
  const data=joint.map(id=>{
   const n=root.getChildByPath(sk.joints[id]);
   if(!n)throw Error('linen contact binding');
   return {n,bind:sk.bindposes[id],matrix:palette[id]}
  });
  return {mesh,xyz,bones,offsets,palette,data}
 }
 let skin:ReturnType<typeof bind>|undefined;
 const L=palmProjection(visual,tree,leftForm),R=palmProjection(visual,tree,rightForm);
 let prevLeft=-1,prevRight=-1,broken=false;
 function press(left:number,right:number){
  if(broken||!apron?.mesh)return false;
  try{
   if(skin?.mesh!==apron.mesh)skin=bind(apron,apron.mesh);
   const {xyz,bones,offsets,palette,data}=skin;
   Mat4.invert(origin,visual.worldMatrix);
   for(let i=0;i<data.length;i++){
    const q=data[i];Mat4.multiply(rest,q.n.worldMatrix,q.bind);Mat4.multiply(q.matrix,origin,rest);
   }
   for(let j=0;j<weights.length;j++)weights[j]=apron.getWeight(0,j);
   let delta=0;
   for(let i=0;i<linenPins.length;i++){
    const point=linenPins[i],k=17*point,t=point*3;
    let x=xyz[k],y=xyz[k+1],z=xyz[k+2];
    for(let j=0;j<weights.length;j++){
     const w=weights[j];if(!w)continue;
     const d=offsets[j];
     x+=w*d[t];y+=w*d[t+1];z+=w*d[t+2]
    }
    a.set(x,y,z);x=y=z=0;
    for(let j=0;j<4;j++){
     const w=xyz[k+10+j];if(!w)continue;
     Vec3.transformMat4(b,a,palette[bones[k*2+16+j]]);
     x+=w*b.x;y+=w*b.y;z+=w*b.z;
    }
    const u=3*i;coords[u]=x;coords[u+1]=y;coords[u+2]=z;
    delta=max(delta,abs(x-previous[u]),abs(y-previous[u+1]),abs(z-previous[u+2]))
   }
   const leftShift=L.update(),rightShift=R.update();
   if(delta<.000012&&prevLeft===left&&prevRight===right&&!leftShift&&!rightShift)return true;
   prevLeft=left;prevRight=right;previous.set(coords);
   let count=0;const n=lapSteps;
   for(let i=0;i<lapSurface.length;i+=3){
    const A=3*lapSurface[i],B=3*lapSurface[i+1],C=3*lapSurface[i+2];
    for(let y=0;y<=n;y++)for(let x=0;x<=n-y;x++){
     for(let j=0;j<3;j++)positions[3*count+j]=(coords[A+j]*(n-x-y)+coords[B+j]*x+coords[C+j]*y)/n;
     positions[3*count+1]+=.000184;
     const p=4*count+3;
     const u=positions[3*count],v=positions[3*count+1],w=positions[3*count+2];
     const opacity=u>=0?left*L.value(u,v,w):right*R.value(u,v,w);
     colors[p]=opacity;
     count++;
    }
   }
   shadow.updateSubMesh(0,buf);r.onGeometryChanged();return true;
  }catch(err){
   broken=true;console.warn('[Linen] retaining garment without trial shade',String(err));return false
  }
 }
 return {shadow,press}
}

/** Invoke the returned hook against the same private copy used by cutSleeves,
 * immediately before Mesh.reset(). Unsupported imports keep both original hands. */
export function prepareHands(visual:Node,body:MeshRenderer,tree:Node[],portrait?:Material){
 return (m:Mesh,data:Uint8Array)=>{
  const f=originalFaces(m,data);if(!f||m!==body.mesh)return;
  const nodes:Node[]=[],assets:(Mesh|Material)[]=[],meshes:Mesh[]=[];
  let closed=false,step:()=>void;
  const dispose=()=>{
   if(closed)return;closed=true;
   if(step)director.off(Director.EVENT_AFTER_UPDATE,step);
   for(const n of nodes)if(isValid(n,true)){n.active=false;n.destroy();}
   for(const a of [...meshes,...assets])if(isValid(a,true))a.destroy();
  };
  try{
   // The trial portrait owns its shared material. Only release materials
   // created inside this pair when the body is removed.
   const skin=portrait||new Material(),shade=new Material();assets.push(shade);
   if(!portrait)assets.push(skin);
   const states={rasterizerState:{cullMode:gfx.CullMode.NONE}};
   if(!portrait)skin.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},states});
   shade.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true},
    states:{rasterizerState:{cullMode:gfx.CullMode.BACK},depthStencilState:{depthWrite:false,depthTest:true}}});
   const leftForm=shape('L'),rightForm=shape('R');
   const left=makeHand(leftForm,visual,body,tree,skin,nodes,meshes);
   const right=makeHand(rightForm,visual,body,tree,skin,nodes,meshes);
   const clothShade=new Node('TravelerLinenShade');nodes.push(clothShade);clothShade.active=false;
   clothShade.layer=body.node.layer;visual.addChild(clothShade);
   const r=clothShade.addComponent(MeshRenderer);
   const live=portrait?movingLinen(visual,tree,r,leftForm,rightForm):null;
  const neck=portrait?underBrim(body,visual,m,data,f,skin,nodes,meshes):null;
   const shadow=live?.shadow||utils.createMesh(occlusion(),undefined,{calculateBounds:true});meshes.push(shadow);
   r.mesh=shadow;r.setSharedMaterial(shade,0);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
   let warm=-1,alpha=-1;
   step=()=>{
    if(!isValid(visual,true)||!isValid(nodes[0],true)||!isValid(nodes[1],true)){dispose();return;}
    if(!visual.activeInHierarchy)return;
    const night=(globalThis as any).__windHost?.night?.()?1:0;
    if(!portrait&&night!==warm){warm=night;skin.setProperty('mainColor',night?new Color(255,242,236):new Color(255,255,255));}
    neck?.();
   const dx=left(),dy=right(),gap=max(dx,dy);
    let k=Math.round(255*(1-smooth((gap-.0004)/.006)));
    if(live){
     // A palm can peel off before the other one has moved at all.
     // The penumbra spreads as the hand goes up. Fade its density
     // before the apron starts folding and a side seam occludes it.
     const x=(1-smooth((dx-.00076)/.018))**2,y=(1-smooth((dy-.00076)/.018))**2,a=max(x,y);
     // Stop updating the mesh at the end of the subpixel fade.
     const density=Math.round(255*a);
     k=density>=2&&live.press(x/a,y/a)?density:0
    }
    if(k!==alpha){
     alpha=k;clothShade.active=k>0;
     if(k)shade.setProperty('mainColor',new Color(255,255,255,k));
    }
   };
   nodes[0].active=nodes[1].active=true;step();
   director.on(Director.EVENT_AFTER_UPDATE,step);
   visual.once(Node.EventType.NODE_DESTROYED,dispose);
   // Commit both sides together only after all geometry and materials exist.
   for(let j=0;j<f.length;j+=3)if(isHand(f[j])||(neck&&f[j]<60))f[j+1]=f[j+2]=f[j];
  }catch(error){dispose();console.warn('[TravelerHands] keeping original pair',String(error));}
 };
}

/* V12, seated in the little post truck. The permanently loaded character
 * is read-only. These corrections are applied once to the three posed
 * vertex streams in a single vehicle lease. All points are in the local
 * vehicle frame while fitting. +X runs down the road, +Y up, +Z right.
 */
(function(W){
'use strict';
const {abs,sin,cos,sqrt,max,min,acos,hypot,PI}=Math;
const deg=180/PI,TAU=2*PI,RIGHT='R',TWILL='向日葵色 · 连肩衣袖';
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const length=a=>hypot(...a);
const unit=a=>mul(a,1/max(length(a),1e-9));
const project=(a,b)=>unit(sub(a,mul(b,dot(a,b))));
const spin=(a,b,t)=>add(mul(a,cos(t)),mul(b,sin(t)));
const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const between=(a,b)=>acos(max(-1,min(1,dot(unit(a),unit(b)))))*deg;
const triple=(a,i)=>[a[3*i],a[3*i+1],a[3*i+2]];
const put=(a,i,p)=>a.set(p,3*i);
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const mean=(p,i,n)=>{
 let v=[0,0,0];
 for(let k=i;k<i+n;k++)v=add(v,p[k]);
 return mul(v,1/n)
};
function check(ok,label){if(!ok)throw Error('mail steering '+label)}
function turn(v,q){
 const a=cross(q,v);
 return add(v,mul(add(mul(a,q[3]),cross(q,a)),2))
}
function frame(pose,fit,index){
 const stack=[];
 for(let i=index;i>=0;i=pose.frames[i].parent)stack.push(pose.frames[i]);
 const at=p=>{
  for(const f of stack){
   const [a,b,c]=f.s;
   p=add(f.p,turn([p[0]*a,p[1]*b,p[2]*c],f.q))
  }
  return add(fit.root,mul([p[2],p[1],-p[0]],fit.scale))
 };
 const origin=at([0,0,0]);
 const ux=sub(at([1,0,0]),origin),uy=sub(at([0,1,0]),origin),uz=sub(at([0,0,1]),origin);
 const a=cross(uy,uz),b=cross(uz,ux),c=cross(ux,uy),det=dot(a,ux);
 check(abs(det)>.01,'collapsed frame');
 const local=p=>{
  const d=sub(p,origin);return [dot(d,a)/det,dot(d,b)/det,dot(d,c)/det]
 };
 return {origin,at,local}
}
// One source of truth for the wood, the chrome ferrule, and the palms.
// The old column met the hood too low. Bring it up inside the dashboard
// before the final straight run, normal to the wheel.
W.mailSteering=function(g){
 const center=[.397,1.556,.262],radius=.158,tube=.0137;
 const u=[.238,sqrt(1-.238*.238),0],f=[u[1],-u[0],0];
 const rim=(a,r=radius)=>add(center,[r*u[0]*sin(a),r*u[1]*sin(a),r*cos(a)]);
 const at=x=>add(center,mul(f,x)),knuckle=at(.297),oak=0x79412c;
 g.tube([.852,1.111,.262],knuckle,.035,.024,0x345457,10);
 g.ball(...knuckle,.043,.046,.045,0xb97a45,10,6);
 g.tube(at(.041),knuckle,.023,.024,0x374d52,10);
 g.tube(at(.025),at(.072),.032,.032,0xddab5c,12);
 for(let i=0;i<56;i++)g.tube(rim(i*TAU/56),rim((i+1)*TAU/56),tube,tube,oak,10);
 for(const a of [PI*.5,PI*7/6,PI*11/6]){
  g.tube(center,rim(a),.015,.0074,0xd39a50,8);
  g.tube(rim(a,radius-.027),rim(a,radius-.004),.011,.012,0xe4b66d,9)
 }
 g.ball(...center,.033,.039,.039,0x354e52,12,8);
 g.ball(...at(-.023),.019,.028,.028,0xe0ac61,10,6);
 return {center,u,f,radius,tube}
};
function contact(steer,p){
 const v=sub(p,steer.center),x=dot(v,steer.u),r=hypot(x,v[2]);
 return hypot(r-steer.radius,dot(v,steer.f))-steer.tube
}
function grasp(steer,side,S,E,H,k){
 const sign=side===RIGHT?1:-1,{center,radius,u,f}=steer;
 const d=mul(u,-1),n=[0,0,sign],roll=.157,lift=.434;
 const rim=add(center,mul(n,radius));
 const m=spin(f,n,roll),back=spin(n,f,-roll);
 const palm=spin(m,u,lift);
 const wrist=add(rim,mul(sub(mul(back,.028),mul(palm,.068)),k));
 // Two rigid segments. The individual elbow stays a little outside
 // its shoulder. An overlong reach fails before any vertex is touched.
 const a=length(sub(E,S)),b=length(sub(H,E)),R=sub(wrist,S),l=length(R);
 check(l>abs(a-b)&&l<a+b,'unreachable '+side);
 const ray=unit(R),drop=project([0,-1,.327*sign],ray);
 const x=(l*l+a*a-b*b)/(2*l),y=sqrt(max(0,a*a-x*x));
 const elbow=add(S,add(mul(ray,x),mul(drop,y)));
 const fore=unit(sub(wrist,elbow));
 const wristAngle=between(fore,palm),elbowAngle=between(sub(elbow,S),fore);
 check(wristAngle<38,'wrist '+side);
 // mm along the rim (thumb to little finger), along the palm,
 // and towards the back of the hand. The offset follows the real torus.
 const surface=(v,y,z)=>{
  const theta=v*.001*k/radius;
  const normal=spin(n,d,theta);
  return add(center,add(mul(normal,radius+.001*k*(y*sin(roll)+z*cos(roll))),
   mul(f,.001*k*(y*cos(roll)-z*sin(roll)))))
 };
 return {side,sign,S,E,H,wrist,elbow,palm,back,m,d,fore,surface,k,steer,
  stats:{side,wrist,elbow,wristDeg:wristAngle,elbowDeg:elbowAngle,
   reach:l/(a+b),segmentError:max(abs(length(sub(S,elbow))-a),abs(length(sub(wrist,elbow))-b))}}
}

// The original Twill order is RIGHT, LEFT. Preserve every pleat, coloured
// fold and cuff return. Rotate each cross-section instead of blending two
// skin matrices, which collapses the cloth inside a bent elbow.
const stations=[-67,-62,-54,-42,-30,-14,0,18,32,50,68,92,118,156,183,194,201,207,214,225,
 237,248,261,272,284,295,306,325,342,361,377,388,397,401,402,404,408,409,412,413,415,429,
 430,432,433,434,435,434.2,428];
const rays=28,span=stations.length*rays;
function shaft(d,S,E,H){
 const s=d-248,b=s< -66?0:s>66?s:(s+66)**2/264;
 return add(E,add(mul(sub(E,S),(s-b)/248),mul(sub(H,E),b/190)))
}
function sleeve(arm,src,dst,record){
 const {S,E,H,wrist,elbow,side,k}=arm,start=side===RIGHT?0:span;
 const centers=[],newCenters=[],points=[];
 check(src.length===span*6,'sleeve layout');
 for(let i=0;i<span;i++)points.push(record.at(triple(src,start+i)));
 for(let i=0;i<stations.length;i++){
  const d=stations[i],straight=shaft(d,S,E,H);
  const center=d>334?straight:mean(points,i*rays,rays);
  const lift=shaft(d,S,elbow,wrist);
  const cap=1-smooth((d+54)/205);
  centers.push(center);
  newCenters.push(add(lift,mul([.024,-.01,-.038*arm.sign],cap*k)))
 }
 let cuffInner=Infinity,cuffOuter=0;
 for(let j=0;j<stations.length;j++){
  const d=stations[j],first=max(0,min(j-1,stations.length-6)),last=min(j+1,stations.length-4);
  // Roll the whole shoulder cap towards the body to maintain the armhole overlap.
  const a=unit(sub(centers[last],centers[first])),b=unit(sub(newCenters[last],newCenters[first]));
  const axis=cross(a,b),den=1+dot(a,b);
  check(den>.45,'sleeve turn');
  for(let h=0;h<rays;h++){
   const i=j*rays+h,v=sub(points[i],centers[j]);
   // Release only the compression that came from resting on the lap.
   // Its opposite half is a live measure of the uncompressed radius.
   if(d>334&&v[1]<0){
    const src=sub(points[j*rays+(h+rays/2)%rays],centers[j]);
    const w=smooth((d-334)/39)*smooth((-v[1]-.004)/.012);
    v[1]+=(-src[1]-v[1])*w
   }
   const q=cross(axis,v),rot=add(v,add(q,mul(cross(axis,q),1/den)));
   const next=add(newCenters[j],rot);
   put(dst,start+i,record.local(next));
   if(j===stations.length-1){const l=length(rot);cuffInner=min(cuffInner,l);cuffOuter=max(cuffOuter,l)}
  }
 }
 const l=newCenters.length;
 Object.assign(arm.stats,{cuffInner,cuffOuter,insert:dot(sub(wrist,newCenters[l-1]),arm.fore),
  cuffVertical:newCenters[l-1][1]})
}
// Recover each section of the original sculpt in the wrist frame
// (millimetres). The side is anatomical, never a screen-space mirror.
const us=sin(.466),uc=cos(.466),ss=sin(.158),sc=cos(.158);
function canonical(src,sign){
 const out=[];
 for(let j=0;j<src.length;j+=3){
  const x=src[j]*sign,y=src[j+1],z=src[j+2],b=x*us+z*uc;
  out.push([1000*(sc*b-ss*y),1000*(sc*y+ss*b),1000*(z*us-x*uc)])
 }
 return out
}
// Each vertex in the refined mesh retains its incident control corners.
// The same web is used by both adjoining fingers. Use the existing
// triangles and vertex numbers, never a substitute glove.
function applyField(arm,rec,local,functions){
 const src=rec.frozen,indices=src.indices,dst=new Float32Array(src.positions.length);
 const sums=new Uint8Array(local.length);
 let low=Infinity,peak=0,near=0,average=0;
 for(let j=0;j<indices.length;j+=3){
  const c=indices[j];check(c<599,'hand control order');
  for(let h=0;h<3;h++){
   const i=indices[j+h],f=functions[c];
   const pt=f(local[i]);
   for(let a=0;a<3;a++)dst[3*i+a]+=pt[a];
   sums[i]++
  }
 }
 for(let i=0;i<sums.length;i++){
  check(sums[i]>0,'unassigned hand vertex');
  for(let k=i*3;k<i*3+3;k++)dst[k]/=sums[i]
 }
 // The thumb turns out of the web. Keep its existing local edge
 // lengths where two opposing arcs first separate. This relaxation
 // stays inside the web and never repositions the knuckles.
 for(let pass=0;pass<4;pass++)for(let j=0;j<indices.length;j+=3){
  const c=indices[j];if(c<99||c>158&&c<526||c>560)continue;
  for(let k=0;k<3;k++){
   const a=indices[j+k],b=indices[j+(k+1)%3];
   const d=length(sub(local[a],local[b]))*arm.k*.001;
   const P=triple(dst,a),Q=triple(dst,b),dif=sub(Q,P),h=length(dif);
   if(h<1e-8||h>=d*.687&&h<=d*1.408)continue;
   const shift=mul(dif,.276*(1-(h>d?1.408:.687)*d/h));
   put(dst,a,add(P,shift));put(dst,b,sub(Q,shift))
  }
 }
 const sweep=new Float32Array(dst.length),count=new Uint8Array(local.length);
 for(let pass=0;pass<3;pass++){
  sweep.fill(0);count.fill(0);
  for(let j=0;j<indices.length;j+=3){
   const c=indices[j];if(c<526||c>549)continue;
   for(let k=0;k<3;k++){
    const a=indices[j+k],b=indices[j+(k+1)%3];
    for(let l=0;l<3;l++){
     sweep[3*a+l]+=dst[3*b+l];sweep[3*b+l]+=dst[3*a+l]
    }
    count[a]++;count[b]++
   }
  }
  for(let j=0;j<local.length;j++)if(count[j]>=6)for(let l=0;l<3;l++){
   const i=3*j+l;dst[i]+=.45*(sweep[i]/count[j]-dst[i])
  }
 }
 const {steer}=arm,tip=[];
 for(let i=0;i<sums.length;i++){
  let q=triple(dst,i);
  let g=contact(steer,q);
  if(g<.00042){
   // The small soft pad seats against the curved wood. Keep a thin
   // allowance for the triangles between two fingertips.
   const a=sub(q,steer.center),b=dot(a,steer.u);
   const rim=mul(unit([b*steer.u[0],b*steer.u[1],a[2]]),steer.radius);
   const amount=.00042-g;
   q=add(q,mul(unit(sub(a,rim)),amount));peak=max(peak,amount)
  }
  g=contact(steer,q);low=min(low,g);
  if(g<.0015){near++;average+=g}
  if(i===282||i===363||i===444||i===525||i===598)tip.push(q);
  put(dst,i,arm.mount.local(q))
 }
 Object.assign(arm.stats,{clearance:low,pressure:peak,pads:near,padGap:average/max(1,near),tips:tip});
 return {...src,positions:dst}
}

// Rigid cross sections along the existing finger chains. The intervening
// edge and face points interpolate the neighbouring sections. The thumb
// opposes the four pads from the inner side of the wheel.
function hand(arm,rec){
 const pos=canonical(rec.frozen.positions,arm.sign);
 check(pos.length===2414,'hand layout');
 const Fn=[],centers=[];
 const y0=[-33,-25,-14,-6,5,17,32,47,58,68];
 const palmEnd=(q)=>arm.surface(q[0]+(68-q[1])*.37*(1-smooth((q[1]-44)/23)),(q[1]-68)*.941,24.9+q[2]-centers[9][2]);
 const portion=(from,count,move)=>{for(let j=from;j<from+count;j++)Fn[j]=move};
 const base=(k)=>20*k-(k>6?1:0);
 for(let j=0;j<10;j++)centers.push(mean(pos,base(j),j===6?19:20));
 const {d,palm,fore,wrist,k,sign,back}=arm;
 const coord=[1,0,0],step=k*.001;
 for(let j=0;j<10;j++){
  const axis=unit(sub(centers[min(9,j+1)],centers[max(0,j-1)]));
  const side=project(coord,axis),thick=cross(side,axis);
  const t=y0[j],amount=smooth((t+15)/55);
  const along=unit(mix(fore,palm,amount));
  const out=project(back,along);
  const across=mul(cross(along,out),sign);
  // Enter 32 mm into the sleeve and ease forward into the palm.
  const mid=add(wrist,mul(along,t*step));
  const offset=j<4?0:centers[j][0];
  const rest=(q)=>{
   const a=sub(q,centers[j]);
   const x=dot(a,side)+offset,l=dot(a,axis),z=dot(a,thick);
   const straight=add(mid,mul(add(add(mul(along,l),mul(across,x)),mul(out,z)),step));
   const f=smooth((t-26)/42);
   if(!f)return straight;
   return mix(straight,palmEnd(q),f)
  };
  portion(base(j),j===6?19:20,rest)
 }
 portion(199,3,Fn[198]);
 for(let i=0;i<5;i++){
  const thumb=i===4,start=202+81*i,m=thumb?9:10;
  const rows=Array.from({length:m},(_,j)=>mean(pos,start+8*j,8));
  const end=pos[start+8*m];
  const path=[];
  for(let j=0;j<=m;j++){
   const [x,y]=j===m?end:rows[j];
   if(thumb){
    const shape=[[-18,-43,32],[-25,-37.7,23.8],[-31.6,-32,14],[-35,-26.95,6.3],
     [-37,-22.4,-.44],[-38,-19.46,-6.7],[-38,-17.36,-11.2],[-38,-15.42,-13.9],
     [-37.7,-14.7,-15.6],[-37.5,-13.74,-16.4]];
    const c=arm.k,[v,l,z]=shape[j];path.push([v/c,l/c,(z-(arm.sign===1?0:4.3)*(1-smooth(j/4)))/c])
   }else{
    const a=(y-68)/24.37,r=[20.17,19.96,19.72,18.78][i]-.945*smooth((y-82)/57);
    path.push([x,r*sin(a),r*cos(a)])
   }
  }
  for(let j=0;j<=m;j++){
   const C=j===m?end:rows[j],a=sub(rows[j+1]||end,rows[max(0,j-1)]);
   const b=sub(path[min(j+1,m)],path[max(0,j-1)]);
   const src=unit([0,a[1],a[2]]),dst=unit([0,b[1],b[2]]);
   const c=dot(src,dst),s=src[1]*dst[2]-src[2]*dst[1];
   const [u,l,z]=path[j];
   portion(start+8*j,j===m?1:8,q=>{
    const delta=q[1]-C[1],dz=q[2]-C[2];
    const dst=arm.surface(u+q[0]-C[0],l+delta*c-dz*s,z+delta*s+dz*c);
    if(!thumb&&j<3)return mix(palmEnd(q),dst,smooth((q[1]-66)/25));
    return thumb&&j===0?Fn[base(6)](q):dst
   })
  }
 }
 return applyField(arm,rec,pos,Fn)
}
W.seatGrip=function(pose,ride,geos,fit){
 if(ride?.kind!=='cart'||!ride.steering)return null;
 const grab=new Map(),stats={};
 const {steering}=ride;
 const find=name=>pose.renderers.find(r=>r.name===name);
 const cloth=find(TWILL);
 check(cloth?.frozen,'missing sleeve');
 const fabric=cloth.frozen.positions,next=new Float32Array(fabric);
 const mount=frame(pose,fit,cloth.frame);
 for(const side of ['R','L']){
  // The old imported hand.L is her anatomical right. Neither side is
  // chosen from the viewer's position or the sign of screen coordinates.
  const joint=side===RIGHT?'L':'R';
  const pt=s=>frame(pose,fit,pose.frames.findIndex(f=>f.name===s+'.'+joint)).origin;
  const arm=grasp(steering,side,pt('upper_arm'),pt('forearm'),pt('hand'),fit.scale);
  const rec=find('TravelerHand.'+side);
  check(rec?.frozen,'missing hand '+side);
  arm.mount=frame(pose,fit,rec.frame);
  sleeve(arm,fabric,next,mount);
  grab.set(rec,hand(arm,rec));stats[side]=arm.stats
 }
 grab.set(cloth,{...cloth.frozen,positions:next});
 let knee=Infinity;
 for(const row of geos){
  if(row.name!=='LOD0_G2_APRON'&&row.name!=='LOD0_G2_DRESS')continue;
  const p=row.geo.positions;
  for(let i=0;i<p.length;i+=3){
   const v=add(fit.root,mul([p[i+2],p[i+1],-p[i]],fit.scale));
   knee=min(knee,contact(steering,v))
  }
 }
 stats.knee=Number.isFinite(knee)?knee:null;
 return {get:rec=>grab.get(rec),stats}
}
})(window.WindSpace);

/** Continuous sleeve lofts evaluated in the existing character's local frame.
 * The wrist is the authored wrist, the cloth surface has its own cross section.
 * Reuse the buffers, materials and joint transforms throughout the journey. */
import {travelerChannel} from './TravelerHands';
import {Node,Mesh,Material,MeshRenderer,Color,Vec3,utils,gfx,isValid,director,Director} from 'cc';
const {cos,sin,abs,min,max,hypot,PI,sqrt}=Math;
const smooth=(x:number)=>{x=max(0,min(1,x));return x*x*(3-2*x)};
const RGB=[.993,.731,.319] as const;
export function pigment(k:number,out:Float32Array,i:number){
 out[i]=min(1,RGB[0]*(.28+.74*k));out[i+1]=min(1,RGB[1]*(1.1*k-.102));out[i+2]=min(1,RGB[2]*(.41+.62*k));
}
// Only the warm-window fitting uses the contact terms below. They
// follow the real 9-point bib, woven braces and four rings of the sash.
// All distances are in metres; coincident seams share the same light.
function pinnyLight(p:Float32Array,a:number,x:number,y:number,z:number,nx:number,ny:number,nz:number){
 const top=smooth((y-1.126)/.027);
 const fold=smooth((1.235-y)/.09);
 const front=smooth((z+.033)/.064);
 const key=ny*.51-nx*.32+nz*.246;
 const shoulder=smooth((y-1.29)/.082);
 const bounce=smooth((y-1.17)/.17)*front;
 // The nine columns run to each edge of the bib before turning into
 // the two straps. Broader folds die out towards the neckline. A single
 // pleat should catch the sun on one side and reflected gold on the other.
 const gather=.058*fold*Math.cos(103*x+11*y-1.7);
 const roll=smooth((abs(x)-.036)/.042);
 const seam=smooth((y-1.321)/.025);
 const shadow=smooth((1.294-y)/.106);
 const face=.798+.247*key+.049*smooth((key+.16)*2.31)+.024*bounce+gather-
  .119*(1-top)-.076*roll-.043*shadow+.035*seam;
 const strap=.834+.185*key+.048*smooth((key+.11)*2.61)+.035*shoulder-
  .063*(1-top)-.046*roll;
 const strip=smooth((y-1.344)/.019)*front+1-front;
 const c=face+(strap-face)*strip;
 p[a+14]=min(1,c+.061);p[a+15]=min(1,c+.013);p[a+16]=min(1,c-.066)
}
function lampFold(x:number,y:number,z:number,k:number){
 // A turned pinny casts its narrowest shadow where the brace rests
 // against the bodice. It softens down the side seam. Keep the original
 // shoulder colour through the armscye to meet the moving sleeve.
 const a=abs(x),h=smooth((y-1.331)/.045);
 const near=smooth((.099-a)/.018);
 const band=1-smooth(abs(a-.075+.006*h)/.036);
 const front=smooth((z+.041)/.082);
 const edge=(1-smooth(abs(y-1.337)/.033))*front*(1-smooth((a-.064)/.026));
 const tuck=1-smooth((y-1.126)/.083);
 const down=1-smooth(abs(y-1.382)/.025);
 const low=1-smooth((y-1.178)/.123);
 const gathers=.026*low*Math.cos(x*121+z*41+5.5*y);
 return k-.094*tuck-.042*down*near+gathers-near*(.062*band+.047*edge)
}
export function cutSleeves(m:Mesh,data:Uint8Array,trial=false){
 const s=m.struct,b=s.vertexBundles[0],v=b.view,iv=s.primitives[0].indexView!;
 if(v.count!==4779||v.stride!==68||b.attributes[5].format!==gfx.Format.RGB32F||iv.stride!==2)throw Error('B garment changed');
 const p=new Float32Array(data.buffer,data.byteOffset+v.offset,v.length/4);
 const f=new Uint16Array(data.buffer,data.byteOffset+iv.offset,iv.count);
 let count=0;const sleeve=new Uint8Array(v.count);
 for(let i=0;i<v.count;i++){
  const a=i*17,u=p[a+6],w=p[a+7],x=p[a],y=p[a+1],z=p[a+2];
  const l=p[a+3],n=p[a+4],q=p[a+5];
  if(abs(w-.495)<.002){sleeve[i]=1;count++;continue}
  const facing=n*.71-l*.37+q*.32;
  let k=.82+.13*facing+.108*smooth((facing+.09)*4);
  if(abs(w-.11)<.002||(i>=60&&i<188)){
   // Warm bounce under the collar, not a second dye.
   if(trial&&i>=188)k=lampFold(x,y,z,k);
   pigment(k*(1-.115*smooth((y-1.352)*40)),p,a+14);
  }else if(abs(w-.07)<.002){
   if(trial)pinnyLight(p,a,x,y,z,l,n,q);
   else{p[a+14]=1.016*k;p[a+15]=.949*k;p[a+16]=.828*k}
  }else{
   const shadow=.16*smooth((-n+.12)*2)+.20*smooth((y-1.38)*14);
   const c=min(1,k+.112-shadow);
   p[a+14]=min(1,.42+c*.609);p[a+15]=.83*c;p[a+16]=.718*c;
  }
 }
 if(count!==1118)throw Error('sleeve seam changed '+count);
 for(let j=0;j<f.length;j+=3)if(sleeve[f[j]]){
  if(!sleeve[f[j+1]]||!sleeve[f[j+2]])throw Error('sleeve seam shared');
  f[j+2]=f[j+1]=f[j];
 }
}
// Distance from the shoulder along the upper arm in mm. At 248 the forearm begins.
// The small doubled-back edge of the cuff hides the cut end even on the return swing.
const profile=[
 [-67,1],[-62,21],[-54,36],[-42,46],[-30,51],[-14,55],[0,56],[18,56],[32,55],[50,53],[68,51],[92,49],
 [118,49],[156,47],[183,45],[194,45.6],[201,47],[207,45.4],[214,44.8],[225,45.2],[237,45.7],[248,46],[261,45.1],[272,44.5],
 [284,43.4],[295,44.6],[306,45.2],[325,45.5],[342,45.8],[361,45.9],[377,46.4],[388,44.7],[397,41.7],[401,39],[402,36],
 [404,36.8,1],[408,36.6,1],[409,35.6,2],[412,35.5,3],[413,35.5,2],[415,35.4,1],[429,34.7,1],[430,34.7,2],[432,34.5,3],
 [433,34.45,2],[434,34,1],[435,31.8,1],[434.2,27,4],[428,23,4]
];
const N=28,R=profile.length,V=N*R,T=2*PI;
// Refine the existing ring cage, never the tracked bones. Smooth the
// sleeve head and the bend along the grain using the cubic uniform
// spline stencil at knots and halfway along each section. The knot
// stencil is weighted for nonuniform ring spacing. Stop before the cuff
// begins to touch the apron. No allocations on a pose update.
function woven(P:Float32Array,C:Float32Array,I:Uint16Array,soften:boolean){
 const first=2,last=26;
 const size=soften?R+last-first:R,arm=size*N;
 if(!soften)return {P,C,I,arm,cap:13,refresh:(_i:number)=>{}};
 const vertices=new Float32Array(arm*6),colors=new Float32Array(arm*8);
 const faces=new Uint16Array((size-1)*N*12);
 const table:number[]=[];
 let count=0;
 for(let i=0;i<R;i++){
  const f=i>first&&i<last?1:0;
  const r=f?(profile[i][0]-profile[i-1][0])/(profile[i+1][0]-profile[i-1][0]):0;
  if(f)table.push((i-1)*N,(1-r)/3,2/3,r/3,0);
  else table.push(i*N,1,0,0,0);
  if(i>=first&&i<last)table.push((i-1)*N,1/48,23/48,23/48,1/48)
 }
 for(const base of [0,arm])for(let k=0;k<arm-N;k++){
  const a=k+base,b=(k+1)%N?a+1:a-N+1;
  faces[count++]=a;faces[count++]=b;faces[count++]=b+N;
  faces[count++]=a;faces[count++]=b+N;faces[count++]=a+N
 }
 const pass=(src:Float32Array,dst:Float32Array,dim:number,side:number)=>{
  const block=dim*N;
  for(let i=0;i<size;i++){
   const slot=i*5,start=(table[slot]+side*V)*dim;
   const a=table[slot+1],b=table[slot+2],c=table[slot+3],d=table[slot+4];
   let out=(side*arm+i*N)*dim;
   if(a===1){for(let j=start;j<start+block;j++)dst[out++]=src[j]}
   else for(let j=start;j<start+block;j++){
    dst[out++]=a*src[j]+b*src[j+block]+c*src[j+2*block]+d*src[j+3*block]
   }
  }
 };
 return {P:vertices,C:colors,I:faces,arm,cap:13+13-first,
  refresh:(side:number)=>{pass(P,vertices,3,side);pass(C,colors,4,side)}}
}
type Arm={u:Node,e:Node,h:Node,a:Vec3,b:Vec3,c:Vec3,side:number};
export function stitch(visual:Node,body:MeshRenderer,tree:Node[],owned:Mesh[]){ 
 const soften=(globalThis as any).__windApricot===true;
 const arms:Arm[]=(['R','L'] as const).map(anatomical=>{
  const suffix=travelerChannel(anatomical);
  const bone=(name:string)=>tree.find(n=>n.name===name+'.'+suffix)!;
  return {u:bone('upper_arm'),e:bone('forearm'),h:bone('hand'),a:new Vec3(),b:new Vec3(),c:new Vec3(),side:anatomical==='R'?-1:1}
 });
 if(arms.some(a=>!a.u||!a.h||!a.e))throw Error('B limb chain');
 const n=new Node('向日葵色 · 连肩衣袖');n.active=false;n.layer=body.node.layer;visual.addChild(n);
 const P=new Float32Array(6*V),C=new Float32Array(8*V),I=new Uint16Array((R-1)*12*N);
 let t=0;
 for(let base of [0,V])for(let i=0;i<R-1;i++)for(let j=0;j<N;j++){
  const a=base+i*N+j,b=base+i*N+(j+1)%N;
  I[t++]=a;I[t++]=b;I[t++]=b+N;I[t++]=a;I[t++]=b+N;I[t++]=a+N
 }
 const clothShape=woven(P,C,I,soften);
 const data={positions:clothShape.P,colors:clothShape.C,indices16:clothShape.I,
  minPos:new Vec3(-1.1,-.2,-1),maxPos:new Vec3(1.1,2.15,1.2)};
 const centers=new Float32Array(R*3),ct=new Float32Array(N),st=new Float32Array(N),gather=new Float32Array(N);
 for(let i=0;i<N;i++){const a=i*T/N;ct[i]=cos(a);st[i]=sin(a);gather[i]=.039*sin(a*7+.6)+.023*cos(a*4)}
 // The mesh lives in actor coordinates. Camera motion, lighting changes
 // and a held pose do not change the sleeve. Compare with the last uploaded
 // pose (not the previous frame), so slow movement cannot get lost.
 const uploaded=new Float64Array(18).fill(Infinity);
 const close=(p:Vec3,i:number)=>max(abs(p.x-uploaded[i]),abs(p.y-uploaded[i+1]),abs(p.z-uploaded[i+2]))<.000002;
 const remember=(p:Vec3,i:number)=>{uploaded[i]=p.x;uploaded[i+1]=p.y;uploaded[i+2]=p.z};
 const paint=(arm:Arm,base:number)=>{
  const {u,e,h,a,b,c,side}=arm;
  visual.inverseTransformPoint(a,u.worldPosition);visual.inverseTransformPoint(b,e.worldPosition);visual.inverseTransformPoint(c,h.worldPosition);
  const off=base?9:0;
  if(close(a,off)&&close(b,off+3)&&close(c,off+6))return false;
  remember(a,off);remember(b,off+3);remember(c,off+6);
  // Compress only the underside against the seated 21180072 apron.
  // Match both wrist and elbow in visual space, never a mirrored action
  // label. The imported upper_arm.L is the traveler's right arm.
  const right=side<0;
  const distance=right?
   max(hypot(c.x+.124298,c.y-.638287,c.z-.334107),.5*hypot(b.x+.21686,b.y-.62846,b.z-.16831)):
   soften?max(hypot(c.x-.103504,c.y-.630625,c.z-.353594),.5*hypot(b.x-.20224,b.y-.63423,b.z-.19104)):
   max(hypot(c.x-.084434,c.y-.630625,c.z-.350327),.5*hypot(b.x-.17755,b.y-.63449,b.z-.18459));
  const seated=1-smooth((distance-.007)/.046);
  // Let the bunched fabric roll around the waist when this arm hangs
  // beside it. The wrist seam, the underlying hand and the reach stay put.
  const waist=right?smooth((a.y-c.y-.323)/.075)*smooth((.245-abs(c.x))/.053)*
   smooth((.214-abs(c.z-a.z))/.099):0;
  // Tangent-continuous roundover instead of linearly blending two skin matrices.
  for(let j=0;j<R;j++){
   const d=profile[j][0],s=(d-248),v=1-smooth((d+64)/105);
   const f=s<=-66?0:s>=66?s:(s+66)*(s+66)/264,fa=(s-f)/248,fb=f/190;
   centers[j*3]=b.x+(b.x-a.x)*fa+(c.x-b.x)*fb-side*.048*v;
   centers[j*3+1]=b.y+(b.y-a.y)*fa+(c.y-b.y)*fb-.034*v;
   centers[j*3+2]=b.z+(b.z-a.z)*fa+(c.z-b.z)*fb+.027*v;
   if(soften&&d<112){
    // Continue the downward shoulder line. Roll the sleeve head in at
    // the top but keep all the cloth above the elbow and around the cuff.
    const cap=1-smooth((d+26)/138);
    centers[j*3]-=side*.0097*cap;
    centers[j*3+1]-=.0064*cap;
    centers[j*3+2]-=.006*cap;
   }
  }
  // The valley of the elbow always points between the two bones.
  // Carry the fold with the joint instead of painting a line on the camera side.
  const fx=(c.x-b.x)/.190-(b.x-a.x)/.248;
  const fy=(c.y-b.y)/.190-(b.y-a.y)/.248;
  const fz=(c.z-b.z)/.190-(b.z-a.z)/.248;
  const turn=hypot(fx,fy,fz),pinch=soften?smooth((turn-.29)/.83):0;
  const inv=pinch?1/turn:0;
  // On a deep reach the inside of a quadratic elbow has a smaller
  // radius than the cloth itself. Roll it over an arc tangent to both
  // bones, before applying the folds. Keep the transported basis of the
  // whole chain unchanged, including the wrist.
  const wrap=soften?smooth((turn-1.047)/.31):0;
  const sh=wrap?min(.904,turn*.5):0,ch=sqrt(1-sh*sh);
  const run=wrap?max(72,58*sh/ch):66;
  const radius=wrap?run*ch/sh:0,half=wrap?Math.asin(sh):0;
  const back=wrap?max(0,radius*(1/ch-1)-40)*.001:0;
  let xx=side,xy=0,xz=0;
  for(let j=0;j<R;j++){
   const [d,r,detail]=profile[j],at=j*3;
   const a0=3*max(0,min(R-6,j-1)),b0=3*min(R-4,j+1);
   let tx=centers[b0]-centers[a0],ty=centers[b0+1]-centers[a0+1],tz=centers[b0+2]-centers[a0+2],l=1/max(.000001,hypot(tx,ty,tz));
   tx*=l;ty*=l;tz*=l;
   let dot=tx*xx+ty*xy+tz*xz;
   xx-=tx*dot;xy-=ty*dot;xz-=tz*dot;l=1/max(.000001,hypot(xx,xy,xz));xx*=l;xy*=l;xz*=l;
   const yx=ty*xz-tz*xy,yy=tz*xx-tx*xz,yz=tx*xy-ty*xx;
   // The inner shoulder crosses the torso before the grain reaches
   // the upper arm. Take the seam direction over a wider span than a
   // single ring. Rotate that section alone, without passing any twist
   // into the forearm, hand contact, cuff or the next ring.
   let hx=0,hy=0,hz=0,nx=0,ny=0,nz=0;
   const curve=wrap>0&&d>128&&d<361;
   let px=centers[at],py=centers[at+1],pz=centers[at+2],easeBack=0;
   if(curve){
    const s=d-248,rel=min(1,max(-1,s/run));
    const ang=half*rel,cs=cos(ang),sn=sin(ang);
    const mid=radius*sn/(2*ch),wide=radius*(1/ch-cs)/(2*sh);
    const u=(s<=-run?s:s>=run?0:mid-wide)/248;
    const v=(s>=run?s:s<=-run?0:mid+wide)/190;
    px+=wrap*(b.x+u*(b.x-a.x)+v*(c.x-b.x)-px);
    py+=wrap*(b.y+u*(b.y-a.y)+v*(c.y-b.y)-py);
    pz+=wrap*(b.z+u*(b.z-a.z)+v*(c.z-b.z)-pz);
    const l0=wrap*(cs/(2*ch)-sn/(2*sh))/.248;
    const l1=wrap*(cs/(2*ch)+sn/(2*sh))/.190;
    hx=tx*(1-wrap)+l0*(b.x-a.x)+l1*(c.x-b.x);
    hy=ty*(1-wrap)+l0*(b.y-a.y)+l1*(c.y-b.y);
    hz=tz*(1-wrap)+l0*(b.z-a.z)+l1*(c.z-b.z);
    easeBack=back*wrap*(1-rel*rel)*(1-rel*rel)
   }
   if(soften&&d>=-42&&d<112){
    const m=3*(j-3),k=3*(j+3);
    const w=smooth((d+55)/65)*smooth((112-d)/64)*(.24+.76*smooth((d-10)/25));
    const sx=centers[k]-centers[m],sy=centers[k+1]-centers[m+1],sz=centers[k+2]-centers[m+2];
    const spread=w/max(.001,hypot(sx,sy,sz));
    hx=tx*(1-w)+sx*spread;hy=ty*(1-w)+sy*spread;hz=tz*(1-w)+sz*spread;
   }
   if(curve||soften&&d>=-42&&d<112){
    const r0=1/max(.001,hypot(hx,hy,hz));hx*=r0;hy*=r0;hz*=r0;
    const frame=1/(1+hx*tx+hy*ty+hz*tz);
    nx=(tx+hx)*frame;ny=(ty+hy)*frame;nz=(tz+hz)*frame
   }
   const shoulder=soften?1-smooth((d+13)/132):0;
   const pleats=detail?0:.17+.82*smooth((d-310)/86)+.38*(1-smooth((d+5)/62));
   const cap=1-smooth((d+66)/65),under=smooth((d-366)/35)*(1-smooth((d-399)/8));
   // A short rolled return to the cuff keeps its inner lip clear of
   // the wrist insert. No shift to the centreline or upper silhouette.
   const pressure=seated&&d>334?seated*smooth((d-334)/42)*(right?.88:.70):0;
   const depth=pressure?(right?.019+.0038*smooth((d-416)/18):.034):0;
   // Carry the relief into the inner braid. The underside of the rolled
   // cuff can otherwise nick the waist on the last left-support frame.
   const curl=waist?waist*(.0136*smooth((d-292)/73)*smooth((416-d)/20)+
    .0034*smooth((d-395)/24)*smooth((438-d)/6)):0;
   // At a deep bend give the shallow gathers room to flatten on
   // the inner arc. The outside remains rounded over the elbow.
   const gatherEase=curve?wrap*smooth((d-161)/30)*smooth((316-d)/28):0;
   const weave=r+(45.35+.53*(1-smooth(abs(d-248)/63))-r)*gatherEase;
   for(let i=0;i<N;i++){
    const k=base+j*N+i,o=3*k,g=4*k;
    let dx=xx*ct[i]+yx*st[i],dy=xy*ct[i]+yy*st[i],dz=xz*ct[i]+yz*st[i];
    if(curve||soften&&d>=-42&&d<112){
     const correction=dx*hx+dy*hy+dz*hz;
     dx-=nx*correction;dy-=ny*correction;dz-=nz*correction
    }
    // The outside remains taut. Make two shallow staggered ridges on
    // either side of a soft inner fold. The seam itself keeps its radius.
    const outward=easeBack?max(0,-(dx*fx+dy*fy+dz*fz)*inv):0;
    let relief=easeBack*outward*outward,shade=0;
    if(pinch&&d>=156&&d<=306){
     const inner=pinch*smooth(((dx*fx+dy*fy+dz*fz)*inv+.14)/1.08);
     const line=d-235+15*dz+side*dx*11;
     const valley=1-smooth(abs(line)/22);
     const ledge=1-smooth(abs(line+24)/19);
     const hem=1-smooth(abs(line-30)/25);
     relief+=inner*(1-0.73*wrap)*(.00165*ledge+.00108*hem-.00238*valley);
     shade=inner*(.043*ledge+.032*hem-.094*valley);
    }
    if(soften&&!detail&&d>=306&&d<401){
     // Loosen the top of the sleeve immediately above the fitted cuff.
     const outer=smooth(dy+.4)*smooth((d-306)/39);
     const ridge=1-smooth(abs(d-375+7*dx*side+4*dz)/21);
     const valley=1-smooth(abs(d-356+8*dx*side)/17);
     relief+=outer*(.00141*ridge-.00177*valley);
     shade+=outer*(.034*ridge-.048*valley);
    }
    if(shoulder){
     // An eased seam runs on the bias. Shade only the inner valley.
     const cross=d-7.4+10.7*side*dx+14.3*dz;
     const ridge=1-smooth(abs(cross+8.8)/18.4);
     const inset=1-smooth(abs(cross-9.2)/16.2);
     const patch=shoulder*smooth(.47+side*dx+.46*dy);
     relief+=patch*(.00094*ridge-.00086*inset);
     shade+=patch*(.016*ridge-.022*inset)
    }
    const rad=relief+weave*.001*(1+gather[i]*pleats-shoulder*(.049+.109*smooth(side*dx)+.045*smooth(dy)));
    P[o]=px+dx*rad;P[o+1]=py+dy*rad;P[o+2]=pz+dz*rad;
    // The transport basis is shared by every ring down to the wrist.
    // Adjust the cap itself so a shoulder edit can't turn the cuff.
    if(soften&&d<112){
     const set=1-smooth((d+26)/138),front=smooth(((b.z-a.z)/.248-.19)/.59);
     P[o]-=side*(.0023+.003*front)*set;
     P[o+1]+=(.0002+.0021*front)*set;
     P[o+2]-=.0036*front*set;
    }
    if(curl)P[o]+=side*curl*(.58+.42*smooth(.31-dx*side));
    if(pressure){
     const load=-dy*rad-depth;
     if(load>-.002)P[o+1]+=pressure*(load>.002?load:(load+.002)*(load+.002)/.008);
    }
    const light=dy*.74-dx*.34+dz*.32+cap*.34+gather[i]*pleats*2.28;
    const seam=detail===2?.79:detail===3?1.25:detail===4?.59:detail===1?.96:1;
    // A soft compression fold runs into the inside of the elbow.
    // Keep the outside round when she bends to sit or reach the handle.
    const fold=d<174||d>279?0:(1-smooth(abs(d-220+18*side*dx-13*dz)/34))*smooth(.42-side*dx);
    const k0=seam*(.814+.157*light+.132*smooth((light+.06)*5)+.061*smooth((light-.55)*4)-.058*under+(soften?shade:-.032*fold)-(j===32?.044:0));
    // Blend under the shoulder instead of applying a second, brighter
    // band to the same cotton. Seam light matches the bodice falloff.
    const capLight=.71*dy-.37*dx+.32*dz;
    const cloth=.82+.13*capLight+.108*smooth((capLight+.09)*4);
    const unroll=soften?1-smooth((d+3)/144):0;
    const root=.53*cloth+.47*(.927+.036*dy-.014*dx);
    // A raised upper arm turns the underside of the shoulder cap into
    // the bodice. Fade the sky term as the cotton approaches the socket.
    // Measure across the joint, so the colour rolls off without forming
    // a circular band or following the viewer.
    const innerCap=unroll?smooth((.006-side*(P[o]-a.x))/.046):0;
    // At the back of the cap the cloth turns towards the window.
    // Roll the diffuse transition around the shoulder joint, in rig
    // space, so it also follows a raised or lowered sleeve.
    const rim=innerCap ? .024*smooth((a.z-P[o+2]-.004)/.027) : 0;
    const sleeveShade=innerCap*smooth(.89+dy)*(.073+.017*side-rim);
    let k1=k0+unroll*(root-k0+.38*shade-sleeveShade);
    if(soften&&d>29&&d<196){
     // The sleeve head rolls towards the window past the contact seam.
     // Two long gathers die out before the elbow starts to bend.
     const spread=smooth((d-29)/47)*smooth((196-d)/103);
     const open=smooth(.16+side*dx+.21*dy);
     const lint=1-smooth(abs(d-92+34*dz-23*side*dx)/34);
     const groove=1-smooth(abs(d-58+21*dz-19*side*dx)/19);
     const shadow=1-smooth((dy+.87)*1.26);
     k1+=spread*(open*(.029*lint-.037*groove+.27*gather[i])-.067*shadow)
    }
    pigment(k1,C,g);if(detail===3){C[g+1]=.848;C[g+2]=.534}
    C[g+3]=1;
   }
  }
  if(soften)clothShape.refresh(base?1:0);
  return true
 };
 const update=()=>{const right=paint(arms[0],0),left=paint(arms[1],V);return right||left};update();
 const mesh=utils.MeshUtils.createDynamicMesh(0,data,undefined,{maxSubMeshes:1,maxSubMeshVertices:2*clothShape.arm,maxSubMeshIndices:clothShape.I.length});
 const r=n.addComponent(MeshRenderer);r.mesh=mesh;
 const mat=new Material();mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
 r.setSharedMaterial(mat,0);body.setSharedMaterial(mat,0);
 n.active=true;
 let warm=-1;
 const step=()=>{
  if(!n.activeInHierarchy)return;
  const night=(globalThis as any).__windHost?.night?.()?1:0;
  if(warm!==night){warm=night;mat.setProperty('mainColor',night?new Color(255,240,231):new Color(255,255,255))}
  if(update()){mesh.updateSubMesh(0,data);r.onGeometryChanged()}
 };
 const event=Director.EVENT_AFTER_UPDATE;
 director.on(event,step);n.once(Node.EventType.NODE_DESTROYED,()=>{director.off(event,step);mesh.destroy();mat.destroy()});
}

/* Optical field for the tidal grotto. All coordinates are metres in the
 * grotto. Geometry, wave fields and lights share one scene. */
(function(W){
'use strict';
const {sin,cos,PI,hypot,exp,sqrt,min,max}=Math;
const N=256,mask=N-1,pixels=N*N;
function byte(v){return max(0,min(255,Math.round(v*255)))}
// Shared raw data, never a second render texture. Each tick of the
 // existing shore control can integrate a small strip between gestures.
 function *strips(){
 // Signed gradients of periodic, crossed capillary waves. The fourth
 // channel carries lower-frequency height for the actual basalt walls.
 const r=W.random(81791),waveX=[],waveZ=[],noise=[],phase=new Float32Array(N);
 for(let i=0;i<N;i++)phase[i]=sin(i*2*PI/N);
 for(let j=0;j<32;j++){
  const mag=3.8+1.672*j**.846,a=j*2.399963+.926*r();
  const u=Math.round(cos(a)*mag),v=Math.round(sin(a)*mag),d=hypot(u,v),k=Math.floor(N*r()),h=.117/(1+j*.065);
  waveX.push([u,v,k,h*u/d]);waveZ.push([u,v,k,h*v/d]);
  noise.push([Math.round(u*.497),Math.round(v*.459),Math.floor(N*r()),.149/(1+j*.237)]);
 }
 function* field(terms){
  const raw=new Float32Array(pixels);
  for(const [dx,dz,offset,h] of terms){
   let i=0;
   for(let z=0;z<N;z++){
    let phi=z*dz+offset;
    for(let x=0;x<N;x++,phi+=dx,i++)raw[i]+=h*phase[phi&mask]
   }
   yield;
  }
  return raw
 };
 const wx=yield* field(waveX),wz=yield* field(waveZ),stone=yield* field(noise);
 // Push four refracted rays per texel through the surface into the
 // shallow shelf. Bilinear deposits preserve energy across wrap seams.
 const flux=new Float32Array(pixels),dst=new Uint8Array(pixels*4);
 for(let z=0;z<N*2;z++){
  if(!(z%12))yield;
  for(let x=0;x<N*2;x++){
  const X=x>>1,Z=z>>1,ux=x&1,vz=z&1;
  const a=Z*N+X,b=Z*N+((X+ux)&mask),c=((Z+vz)&mask)*N+X,d=((Z+vz)&mask)*N+((X+ux)&mask);
  const u=x*.5+3.26*(wx[a]+wx[b]+wx[c]+wx[d]),v=z*.5+3.26*(wz[a]+wz[b]+wz[c]+wz[d]);
  const ix=Math.floor(u),iz=Math.floor(v),fx=u-ix,fz=v-iz;
  flux[(iz&mask)*N+(ix&mask)]+=(1-fx)*(1-fz);
  flux[(iz&mask)*N+((ix+1)&mask)]+=fx*(1-fz);
  flux[((iz+1)&mask)*N+(ix&mask)]+=(1-fx)*fz;
  flux[((iz+1)&mask)*N+((ix+1)&mask)]+=fx*fz
  }
 }
 for(let i=0;i<pixels;i++){
  if(!(i%4096))yield;
  dst[i*4]=byte(.5+wx[i]*.776);dst[i*4+1]=byte(.5+wz[i]*.776);
  dst[i*4+2]=byte(1-exp(-.114*max(0,flux[i]-3.1)));dst[i*4+3]=byte(.5+stone[i]*.838)
 }
 return dst
}
let data,tide=null;
function advance(){
 const s=(tide??=strips()).next();
 if(s.done){data=s.value;tide=null}
}
function spectrum(){while(!data)advance();return data}
W.tideAhead=present=>{
 if(data)return;
 if(!present){tide=null;return}
 const end=performance.now()+2.4;
 for(let i=0;i<6&&!data;i++){
  advance();
  if(performance.now()>=end)break
 }
};
function lake(cc,own){
 const tex=own(new cc.Texture2D());
 tex.reset({width:N,height:N,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.REPEAT,cc.Texture2D.WrapMode.REPEAT);
 tex.uploadData(data||(data=spectrum()));
 return tex
}
// A relief map, not a colour plate. Red & green encode the two slopes,
// blue stores depth, and alpha separates pale sediment and dark mineral.
// The shader intersects the refracted ray with this field for each eye.
function shallows(){
 const lo=new Float32Array(pixels),facies=new Float32Array(pixels);
 const {floor,abs,sqrt}=Math,step=14/N,dz=20/N;
 const raw=data||spectrum(),rand=W.random(11357),dest=new Uint8Array(N*N*4);
 const sat=x=>min(1,max(0,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)};
 const fract=(i,j)=>raw[(((i&mask)+N*(j&mask))<<2)+3]/255-.5;
 const lamps=[[-2.326,-6.297],[2.313,-6.415],[-1.972,-7.681],[1.989,-7.72]];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const p=i+j*N,x=(i+.5)*step-7,z=(j+.5)*dz-12;
  const crag=fract(i,j)*.167+fract(i*2,2*j)*.062+fract(5*i,j*4)*.032;
  const inlet=abs(x+.61*sin(z*.734)+.298*cos(z*1.781))+.348*crag+.25*sin(2*x+3*z);
  const shelf=ease((inlet-1.297)*.51);
  const river=(1-shelf)*ease((3.26-z)*.22);
  const hollow=3.071*exp(-((x-.547)**2*.536+(z-1.83)**2*.23));
  let h=1.316+1.492*river-.917*shelf+.127*cos(z*1.924+x*3.473)+hollow;
  h-=.726*ease((z-3.62)*.688);
  h+=.128*cos(1.334*x+.9*z)+.059*sin(2.761*x-.724*z);
  // Tide-worn fans around the four piers merge into one rounded
  // channel. A literal minimum of four slopes makes their normals
  // reverse at the bisector, carving a visible seam on calm water.
  let near=0;
  const twist=.163*sin(2.526*z+.557*x)+.106*cos(3.984*x+z*.972);
  for(const [u,v] of lamps){
   const ds=(x-u)**2+1.23*(z-v)**2;
   near=max(near,exp(-1.27*ds));
   const d=(x-u+.213*twist)**2+(z-v-.326*twist)**2*1.081;
   const ramp=.109+d*.429+.052*sin(1.314*x+4.72*z)+.062*twist;
   const radius=.119+2.519*ease((ds-.706)*.303);
   const overlap=max(0,1-abs(h-ramp)/radius);
   h=min(h,ramp)-radius*overlap**3/6
  }
  // Two submerged spits taper into the basin. Keep a submerged trough
  // between them. Wind and the outflow comb *sand*, not every rock.
  let strand=0,curl=0;
  if(z>-6.81&&z<-.86&&abs(x)<3.46){
   const sweep=z+4.62+.114*sin(3.17*x+.211*z)+.038*sin(7.4*x-2.58*z);
   const cross=x+.768-.277*sweep+twist*.393;
   const west=(sweep-.51*cross)**2*1.029+(cross+.235)**2*1.453;
   const east=(sweep+.65+.324*x)**2*1.297+(x-1.126-.242*sweep)**2*.844;
   const overlap=max(0,1-abs(west-east)*1.494);
   const crest=min(west,east)-.097*overlap**3;
   const width=ease((3.46-abs(x))*.861)*ease((z+6.81)*.824)*ease((-.86-z)*.549);
   const fan=width*(1-ease((crest-.024)*.378));
   const windrow=22.82*sweep+5.292*x+2.89*sin(x*1.946+z*.816)+.21*fract(i,j);
   curl=sin(windrow)+.248*sin(windrow*2+.63);
   const lip=(.491+.101*ease(.5+.747*(west-east)))+.475*crest+.023*curl;
   const lift=max(0,h-lip);
   h-=fan*lift;
   strand=fan*ease(2.14*lift);
  }
  const angle=z+.62*sin(x*1.67)+.833*x;
  h+=.034*sin(angle*14.868+.834*sin(z+.653*x))*(1-river);
  lo[p]=min(4.8,max(.152,h+crag+.078));
  facies[p]=sat(.848+crag*1.16+.046*sin(angle*12.48)-.403*shelf-.375*near+strand*(.083+.071*curl))
 }
 // Rock shelves and the individual darker cobbles on their lips.
 // Stamp an eroded ellipsoid into the relief, with a smaller sunward rim.
 function rock(x,z,w,h,r,albedo){
  const a=rand()*6.283,s=sin(a),c=cos(a);
  const X=floor((x+7)/step),Z=floor((z+12)/dz);
  if(X<0||X>=N||Z<0||Z>=N)return;
  const base=lo[X+Z*N],extent=max(w,h)*1.18;
  const W=Math.ceil(extent/step),H=Math.ceil(extent/dz);
  for(let j=max(0,Z-H);j<=min(N-1,Z+H);j++)for(let i=max(0,X-W);i<=min(N-1,X+W);i++){
   const u=(i-X)*step,v=(j-Z)*dz;
   const d=((u*c-v*s)/w)**2+((u*s+v*c)/h)**2;
   if(d>1.23)continue;
   const k=i+N*j,rough=fract(i*4,j*3)*.25+.076*sin(u*21-v*10);
   const m=sqrt(max(0,1-d+.63*rough)),top=base-r*(m-.19+rough);
   const wet=ease((1.24-d)*2.9);
   if(top<lo[k]){
    facies[k]=albedo+.159*rough;
    lo[k]=max(.102,top)
   }else facies[k]*=1-.161*wet
  }
 }
 for(let k=0;k<3;k++){
  for(let i=0;i<[38,143,793][k];i++){
   const b=i%3===1,z=b?3.69+rand()*2.97:rand()*14.7-9.52;
   const x=b?(rand()-.5)*8.31:(i&1?-1:1)*(1.668+2.624*rand());
   const d=(.452+.985*rand())*[.596,.267,.102][k];
   rock(x,z,d,d*(.421+.546*rand()),d*(.382+.487*rand()),.16+.394*rand())
  }
 }
 // Set the stones directly into the sand, down-current from the ledges.
 // Only lift local grains. Projecting one distant crest over a sloping
 // bed leaves an artificial cliff at the lower lip of each stone.
 const threads=[[-1.04,-4.83,.197,.134,.372],[-.755,-4.866,.112,.084,.578],
  [-1.279,-5.093,.216,.132,.287],[-1.309,-4.607,.119,.098,.43],
  [-.884,-4.07,.172,.136,.371],[-.689,-4.142,.089,.062,.458],
  [.814,-5.563,.123,.103,.32],[1.246,-5.634,.295,.162,.263],
  [.924,-5.761,.222,.123,.327],[.526,-5.243,.082,.069,.421],
  [1.124,-5.214,.099,.064,.273]];
 for(const [x,z,w,h,c] of threads){
  const a=rand()*1.3-.63,u=cos(a),v=sin(a);
  const X=floor((x+7)/step),Z=floor((z+12)/dz);
  for(let j=Z-5;j<=Z+5;j++)for(let i=X-7;i<=X+7;i++){
   const dx=(i+.5)*step-7-x,dz0=(j+.5)*dz-12-z,k=i+N*j;
   const r=((dx*u-dz0*v)/w)**2+((dx*v+dz0*u)/h)**2+.063*fract(i*2,j);
   const crown=ease((1.21-r)*1.07),lee=ease((2.27-r)*.798);
   lo[k]-=h*(.692+.132*fract(i*2,j))*crown;
   facies[k]+=(c-facies[k])*ease((1.22-r)*2.14)-.135*max(0,lee-crown)
  }
 }
 const byte=k=>Math.round(sat(k)*255);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const k=i+N*j,ix=k*4;
  const a=(lo[min(N-1,i+1)+j*N]-lo[max(0,i-1)+j*N])/(2*step);
  const b=(lo[i+min(N-1,j+1)*N]-lo[i+max(0,j-1)*N])/(2*dz);
  const inv=1/sqrt(1+a*a+b*b);
  dest[ix]=byte(.5+.5*a*inv);dest[ix+1]=byte(.5+.5*b*inv);
  dest[ix+2]=byte(lo[k]/5);dest[ix+3]=byte(facies[k])
 }
 return dest
}
let bottom;
function soundings(cc,own){
 const tex=own(new cc.Texture2D());
 tex.reset({width:N,height:N,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 tex.uploadData(bottom||(bottom=shallows()));
 return tex
}
// All resources belong to the current diorama. Two material instances
// share one 256 KiB tile and reuse a single effect definition.
// Mirror only the actual cave and skiff. Keep the surface, pieces and
// UI out of the target. No readback or post-process ping-pong. Suspend
// the extra pass as soon as the overhead view has no reflective strip.
const poolLayer=1<<11;
function mirror(cc,view,water){
 const doubled=(view.art.summer?.cape||view.art.summer?.openSea)?2*view.art.summer.sea:view.art.strait?-7.764:view.art.sand?-.126:view.art.summer?.stream||view.art.summer?.springsteps?0:-.137;
 const tex=view.own(new cc.RenderTexture());
 tex.reset({width:234,height:506});tex.setFilters?.(2,2);
 const node=W.createNode(cc,view.root,'潮线 · 反射机位');
 const camera=node.addComponent(cc.Camera);
 camera.enabled=false;camera.targetTexture=tex;
 camera.priority=view.cam.priority-1;
 camera.projection=cc.Camera.ProjectionType.PERSPECTIVE;
 camera.fovAxis=cc.Camera.FOVAxis.VERTICAL;
 camera.near=.08;camera.far=146;camera.visibility=poolLayer;
 camera.clearFlags=cc.Camera.ClearFlag.SOLID_COLOR;
 camera.clearColor=view.art.summer?.openSea?new cc.Color(154,215,221,255):view.art.summer?.springsteps?new cc.Color(192,221,217,255):view.art.summer?.stream?new cc.Color(187,222,201,255):view.art.sand?new cc.Color(173,226,242,255):new cc.Color(12,29,78,255);
 view.cam.visibility|=poolLayer;
 water.setProperty('mirrorMap',tex);
 const target=new cc.Vec3();
 // One reflection for both the player's camera and the exposed plate.
 // Pass its real focal lengths. On phones the display need not share
 // the reflection texture's fixed aspect ratio.
 const lens=view.art.summer?.openSea||view.art.summer?.cape||view.art.summer?.springsteps?new cc.Vec4():null;
 let visible=false,dirty=true,behind=-1,lastFov=-1;
 const show=(x,y,z,fov,aim,angle)=>{
  visible=angle<54;
  if(!visible){camera.enabled=false;return}
  node.setPosition(x,doubled-y,z);
  target.set(aim.x,doubled-aim.y,aim.z);
  node.lookAt(target);camera.fov=fov;dirty=true;camera.enabled=true;
  if(lens&&lastFov!==fov){
   const f=1/Math.tan(fov*PI/360);
   lens.set(f*tex.height/tex.width,f,0,0);water.setProperty('mirrorLens',lens);lastFov=fov
  }
 };
 const capture=(_,t)=>{
  // Tiny wave motion is continuous in the shader, the actual image
  // changes only as the view moves or the boat and tide lamps move.
  camera.enabled=visible&&(dirty||(!view.reduced&&t-behind>.099));
  if(camera.enabled){dirty=false;behind=t}
 };
 const close=()=>{camera.enabled=false;camera.targetTexture=null};
 return {show,capture,close,layer:poolLayer}
}
W.cavernMirror=mirror;
W.waveSpectrum=lake;

// Explicit damped surface wave equation on a 10 cm grid. The local
// water column controls c^2, capped below the 2-D stability limit.
// Only advances while there is energy; the texture is reused, not copied
// into a new material per gesture. Less than 0.4 MiB live CPU storage.
function tideField(cc,own,m,depth,beach=false){
 const W=128,H=192,L=W*H,step=1/48;
 let z=new Float32Array(L),past=new Float32Array(L);
 const out=new Uint8Array(L*4),c2=new Float32Array(L),loss=new Float32Array(L);
 const tex=own(new cc.Texture2D());
 tex.reset({width:W,height:H,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 out.fill(128);tex.uploadData(out);m.setProperty('displacementMap',tex);
 const clamp=x=>max(0,min(1,x));
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
  const x=(i+.5)*.1-6.4,k=(j+.5)*.1-10.4,id=i+W*j;
  const h=depth[4*(min(N-1,Math.floor((x+7)*N/14))+N*min(N-1,Math.floor((k+12)*N/20)))+2]/255;
  const outside=1-clamp(min(i,j,W-i-1,H-j-1)/11);
  const shore=beach?clamp((.055-h)*18):clamp((.074-h)*13)+clamp((Math.abs(x)-3.55)*1.184);
  c2[id]=.213+.167*clamp(h*2.431);
  loss[id]=max(.372,.936-.529*outside*outside-.344*shore)
 }
 let until=-1,last=0,buffer=0,fresh=true,bx=99,bz=99,when=-1;
 function excite(x,q,force,now,trail=false){
  if(!(Math.abs(x)<4.02&&q> -9.223&&q<7.2)||!Number.isFinite(now))return false;
  const dx=x-bx,dz=q-bz,d=hypot(dx,dz);
  if(trail&&now-when<.027&&d<.119)return false;
  const n=trail&&d<1.018&&now-when<.16?min(6,Math.ceil(d/.113)+1):1;
  for(let i=0;i<n;i++){
   const X=(x-i*dx/n+6.4)*10-.5,Y=(q-i*dz/n+10.4)*10-.5;
   for(let u=Math.round(X)-5;u<=Math.round(X)+5;u++)for(let v=Math.round(Y)-5;v<=Math.round(Y)+5;v++){
    const rr=((u-X)**2+(v-Y)**2)*.181;
    const index=u+v*W;
    // A depression is surrounded by displaced water, with near-zero net
    // volume. Limit the impulse so rapid scribbles cannot destabilise it.
    z[index]=max(-.716,min(.716,z[index]-force*(1-rr)*exp(-rr)/sqrt(n)))
   }
  }
  when=now;bx=x;bz=q;
  if(fresh)last=now;
  fresh=false;until=now+2.47;return true
 }
 function publish(){
  const clip=x=>max(0,min(255,Math.round(x+128)));
  for(let id=W+1;id<L-W-1;id++){
   const offs=id*4;
   out[offs]=clip((z[id-1]-z[id+1])*359);
   out[offs+1]=clip((z[id-W]-z[id+W])*359);
   out[offs+2]=clip(z[id]*322);
   out[offs+3]=clip((z[id]*4-z[id-1]-z[id+1]-z[id-W]-z[id+W])*263)
  }
  tex.uploadData(out)
 }
 function advance(t){
  if(fresh)return;
  if(t>=until){
   z.fill(0);past.fill(0);out.fill(128);tex.uploadData(out);
   fresh=true;when=-1;last=t;buffer=0;return
  }
  buffer+=max(0,min(.084,t-last));last=t;
  if(buffer<step)return;
  while(buffer>=step){
   buffer-=step;
   for(let i=W+1;i<L-W-1;i++){
    if(!loss[i])continue;
    const h=z[i],f=z[i-1]+z[i+1]+z[i-W]+z[i+W]-4*h;
    past[i]=max(-.923,min(.923,h+(h-past[i])*loss[i]+c2[i]*f))
   }
   const p=past;past=z;z=p
  }
  publish()
 }
 return {advance,excite}
}


// A small world-space imprint follows the actual soles of the gliding
// pieces. R = occlusion, G = capillary fringe, BA = a signed slope.
// The surface is updated only if a visible footprint has changed.
// Width and fore-aft extent at the wet contact, then horizontal and
// depth offsets. Keep the lantern and shell narrow, the ray shallow.
// Only the six little grotto figures use these profiles.
const skims=[
 [1.106,1.153,-.018,-.025], [1.063,1.244, .009,-.031],
 [1.043,1.181,-.005, .006], [1.322, .954,    0,-.029],
 [1.251,1.145,    0,-.012], [1.189,1.168,    0, .013]
];
function contactField(cc,own,water,profiles=null){
 const n=160,ppu=n/10,tex=own(new cc.Texture2D());
 tex.reset({width:n,height:n,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 const bytes=new Uint8Array(n*n*4),stamps=new Int16Array(49*5);
 const packed=new Uint32Array(bytes.buffer);
 const base=new Uint8Array(new Uint16Array([1]).buffer)[0]===1?0x80800000:0x00008080;
 const reset=()=>packed.fill(base);
 reset();tex.uploadData(bytes);water.setProperty('meniscus',tex);
 let count=0,dirty=false,next=0;
 function put(q){const v=Math.round(q*208);if(stamps[next]!==v){stamps[next]=v;dirty=true}next++}
 function apply(set){
  next=0;dirty=false;
  for(const f of set.values()){
   const n=f.n;if(!n.active||n.scale.x<.063)continue;
   const p=n.position;
   if(Math.abs(p.z)>4.215||p.y>1.404)continue;
   const angle=n.rotation.x,stand=angle*angle;
   const profile=profiles&&profiles[f.key?.charCodeAt(0)-48];
   put(p.x+(profile?profile[2]*n.scale.x:0));put(p.z+.28*angle+(profile?profile[3]*n.scale.z:0));
   put(max(0,p.y-.03-.642*stand));
   put(n.scale.x*(profile?profile[0]:1));put(n.scale.z*(1-.837*stand)*(profile?profile[1]:1));
  }
  if(!dirty&&count===next)return;
  count=next;reset();
  for(let k=0;k<count;k+=5){
   const elevation=stamps[k+2]/208;
   const x=stamps[k]/208,z=stamps[k+1]/208;
   const rx=(.297+elevation*.112)*stamps[k+3]/208;
   const rz=(.279+elevation*.076)*stamps[k+4]/208;
   if(rx<.031||rz<.024)continue;
   const coat=1-min(1,elevation*5.07);
   const dx=(x+.049+.143*elevation+5)*ppu-.5,dz=(z+.071+.275*elevation+5)*ppu-.5;
   const drx=1/(ppu*rx),drz=1/(ppu*rz),reach=1.858/drx,sweep=1.858/drz;
   for(let j=max(0,Math.ceil(dz-sweep));j<=min(n-1,dz+sweep);j++){
    const b=(j-dz)*drz;
    for(let i=max(0,Math.ceil(dx-reach));i<=min(n-1,dx+reach);i++){
     const a=(i-dx)*drx;
     const d=a*a+b*b;
     if(d>=3.437)continue;
     const u=i+j*n,idx=u*4;
     const a0=max(0,1-d*.294);
     const shadow=238*a0*a0*(profiles?.51+.49*a0:a0)/(1+3*elevation);
     if(bytes[idx]>=shadow)continue;
     const X=a+.048/rx,Z=b+.07/rz,r=sqrt(X*X+Z*Z),f=(r-(profiles?1.152:1.048))*(profiles?3.718:4.05);
     // A light shaft from the mouth catches the far edge. Leave the
     // leeward side in shadow rather than drawing a rim round each piece.
     const facing=profiles?min(1,max(.204,.696-.561*Z-.196*X)) : 1;
     const air=coat*max(0,1-(profiles?1.2:.619)*f*f)*facing;
     const curve=air*f*109;
     const m=Math.round(air*249),val=Math.round(shadow);
     bytes[idx]=val;bytes[idx+1]=m;
     bytes[idx+2]=min(255,max(0,128+curve*X));bytes[idx+3]=min(255,max(0,128+curve*Z))
    }
   }
  }
  tex.uploadData(bytes)
 }
 return apply
}

function stillSurface(cc,own,m){
 // The default grey sampler carries an opaque alpha. Supply neutral
 // signed displacement and curvature in all four channels instead.
 const tex=own(new cc.Texture2D());
 tex.reset({width:1,height:1,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.uploadData(new Uint8Array([128,128,128,128]));m.setProperty('displacementMap',tex)
}
// White Sand Island. Bed, coral and fish share the refraction pass.
// Only the true surface blends with them. The reflected pass never
// sees the displaced underwater geometry or its shadow receivers.
// The wet berm around a fingertip is cut into the same sand the tokens
// stand on. Only a moving token and an actual clearing can mark it. Two
// independent layers let a system cancellation lift the uncommitted stroke
// without erasing the preceding, accepted move.
function sandPrints(cc,own,bed,reduced){
 const width=224,density=width/8,count=width*width;
 const map=own(new cc.Texture2D());
 map.reset({width,height:width,format:cc.Texture2D.PixelFormat.RGBA8888});
 map.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 map.setMipFilter(cc.Texture2D.Filter.NONE);
 map.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 // depth, narrow lip, light-facing slope, dark-facing slope.
 const field=new Uint8Array(count*4);
 const layer=()=>({marks:new Uint16Array(count),strength:new Float32Array(count),when:new Float32Array(count),
    pixels:new Uint8Array(count*4),size:0});
 const trail=layer(),ink=layer();
 let dirty=false,last=-1,following=false,px=0,pz=0;
 map.uploadData(field);bed.setProperty('meniscus',map);
 const span=reduced?.61:1.84;
 function store(grid,i,t,d,a,b,c,e){
  if(grid.strength[i]===0)grid.marks[grid.size++]=i;
  grid.strength[i]=d;grid.when[i]=t;
  const arr=grid.pixels,j=i*4;
  arr[j]=a;arr[j+1]=b;arr[j+2]=c;arr[j+3]=e;
  dirty=true
 }
 function cut(grid,x,z,t,r,s){
  const xx=(x+4)*density-.5,zz=(z+4)*density-.5,rad=r*density;
  const x0=max(0,Math.ceil(xx-rad)),x1=min(width-1,Math.floor(xx+rad));
  const z0=max(0,Math.ceil(zz-rad)),z1=min(width-1,Math.floor(zz+rad));
  for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){
   const u=(ix-xx)/rad,v=(iz-zz)/rad,i=iz*width+ix;
   const rr=sqrt(u*u+v*v)*(1+.038*sin(i*4.385+.571*ix));
   if(rr>=1)continue;
   const d=(1-rr)*s;
   if(d<=grid.strength[i]*(1-min(1,(t-grid.when[i])/span)))continue;
   const hollow=1-W.smooth((rr-.17)/.584);
   const berm=W.smooth((rr-.515)/.194)*(1-W.smooth((rr-.753)/.247));
   const facing=(u*.661+v*.751)*(1.49*hollow-.79*berm);
   store(grid,i,t,d,byte(hollow*s),byte(berm*s),byte(facing*s),byte(-facing*s))
  }
 }
 function press(x,z,t){
  const len=following?hypot(x-px,z-pz):0;
  const n=max(1,Math.ceil(len/.047));
  if(!following||len>.003){
   for(let k=0;k<n;k++){
    const u=k/n;
    cut(trail,x+(px-x)*u,z+(pz-z)*u,t,.226,.95)
   }
  }
  px=x;pz=z;following=true
 }
 function lift(t,accept=false){
  if(!following)return;
  for(let m=0;m<trail.size;m++){
   const i=trail.marks[m],p=i*4,buf=trail.pixels;
   if(accept)store(ink,i,t,trail.strength[i],buf[p],buf[p+1],buf[p+2],buf[p+3]);
   else field.fill(0,p,p+4);
   trail.strength[i]=0
  }
  following=false;trail.size=0;dirty=true
 }
 function slip(x,z,t){cut(ink,x,z,t,.214,.762)}
 function settle(x,z,t){cut(ink,x,z,t,.289,.794)}
 function advance(t){
  if(!dirty&&(!ink.size||t-last<.04))return;
  const n=ink.size;
  ink.size=0;
  for(let m=0;m<n;m++){
   const i=ink.marks[m],j=i*4,u=(t-ink.when[i])/span;
   const k=1-W.smooth((u-.157)/.843);
   let visible=0;
   for(let h=j;h<j+4;h++){
    const level=Math.round(ink.pixels[h]*k);
    field[h]=level;visible|=level
   }
   if(visible!==0)ink.marks[ink.size++]=i;
   else ink.strength[i]=0;
  }
  // The active finger stays in contact until release, including a hold.
  for(let m=0;m<trail.size;m++){
   const j=trail.marks[m]*4;
   for(let h=j;h<j+4;h++)field[h]=trail.pixels[h]
  }
  dirty=false;last=t;map.uploadData(field)
 }
 return {advance,press,lift,slip,settle}
}
function sandspit(cc,own,art,reduced,tex,fx){
 const scene=art.sand,chart=new Uint8Array(4*N*N),B=cc.gfx.BlendFactor;
 const level=-.063;
 for(let j=0,i=0;j<N;j++)for(let k=0;k<N;k++,i+=4){
  const x=(k+.5)*14/N-7,q=(j+.5)*20/N-12;
  const depth=level-scene.bed(x,q);
  chart[i]=byte(.5+depth/.82);chart[i+1]=byte(.5+depth);
  chart[i+2]=byte(max(0,depth)*.953);chart[i+3]=255
 }
 const bottom=own(new cc.Texture2D());
 bottom.reset({width:N,height:N,format:cc.Texture2D.PixelFormat.RGBA8888});
 bottom.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 bottom.setMipFilter(cc.Texture2D.Filter.NONE);
 bottom.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 bottom.uploadData(chart);
 const bed=own(new cc.Material()),water=own(new cc.Material());
 bed.initialize({effectAsset:fx,defines:{SANDBAR:true}});
 // The bed and sky share the time of day's actual horizon colour.
 bed.setProperty('dew',new cc.Vec4(...W.rgb(art.fog)));
 water.initialize({effectAsset:fx,defines:{LAGOON:true},states:{
  depthStencilState:{depthWrite:false,depthTest:true},
  blendState:{targets:[{blend:true,blendSrc:B.SRC_ALPHA,blendDst:B.ONE_MINUS_SRC_ALPHA,
   blendSrcAlpha:B.ONE,blendDstAlpha:B.ONE_MINUS_SRC_ALPHA}]}
 }});
 water.setProperty('mainTexture',tex);bed.setProperty('mainTexture',tex);
 water.setProperty('bathymetry',bottom);
 const prints=sandPrints(cc,own,bed,reduced);
 const solver=!reduced?tideField(cc,own,water,chart,true):null;
 const waves=solver&&{excite:(x,z,p,t,m)=>scene.bed(x,z)<level-.008&&solver.excite(x,z,p,t,m)};
 if(reduced)stillSurface(cc,own,water);
 const light=new cc.Vec4(),shell=new cc.Vec4(),craft=new cc.Vec4();
 let last=-1,pitch=-1;
 function frame(_,time,s){
   const t=reduced?0:time,lens=(s.viewPitch||12)*PI/180;
   const boat=scene.craft;
   const moves=boat&&Number.isFinite(boat.x);
   if(t===last&&pitch===lens&&(!moves||craft.x===boat.x))return;
   last=t;pitch=lens;
   if(moves){
    craft.set(boat.x,boat.z,boat.c,boat.b);
    water.setProperty('beacons',craft);bed.setProperty('beacons',craft)
   }
   light.set(t,scene.k*.216,moves?1+boat.speed:0,sin(lens));water.setProperty('tide',light);bed.setProperty('tide',light);
   const swimmer=scene.swimmer;
   shell.set(swimmer.x,swimmer.z,0,swimmer.a);
   water.setProperty('skiff',shell);
   solver?.advance(t)
 }
 return {bed,water,frame,waves,prints}
}
function azurite(cc,own,art,reduced){
 if(!cc.EffectAsset||!cc.Texture2D)return null; // offline projection harness
 if(art.summer?.springsteps)return W.springMaterial(cc,own,art,reduced,{contactField});
 if(art.summer?.stream)return W.creekMaterial(cc,own,art,reduced,{N,lake,tideField,stillSurface,contactField});
 let fx=cc.EffectAsset.get('qf-tide-cavern');
 if(!fx){
  const def=W.cavernEffect();
  fx=new cc.EffectAsset(def.name);
  Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});
  fx.onLoaded()
 }
 const tex=lake(cc,own);
 if(art.sand)return sandspit(cc,own,art,reduced,tex,fx);
 if(art.brine){
  const film=own(new cc.Material());
  const B=cc.gfx.BlendFactor;
  film.initialize({effectAsset:fx,defines:{BRINE:true,BASALT:false,HARBOUR:false},states:{
   depthStencilState:{depthWrite:false,depthTest:true},
   blendState:{targets:[{blend:true,blendSrc:B.SRC_ALPHA,blendDst:B.ONE_MINUS_SRC_ALPHA,
    blendSrcAlpha:B.ONE,blendDstAlpha:B.ONE_MINUS_SRC_ALPHA}]}
  }});
  film.setProperty('mainTexture',tex);
  const light=new cc.Vec4();
  let last=-1;
  function frame(_,time,state){
   const t=reduced?0:time;
   if(t===last)return;
   last=t;
   light.set(t,art.brine.k*.25,art.brine.k<4?-3.61:-4.842,0);
   film.setProperty('tide',light)
  }
  return {film,frame}
 }
 function make(wall,skiff=false){
  const m=own(new cc.Material());
  m.initialize({effectAsset:fx,defines:{BASALT:wall,SKIFF:skiff,HARBOUR:!!art.strait,BRINE:false}});m.setProperty('mainTexture',tex);
  return m
 }
 if(art.strait){
  const water=make(false),ship=art.strait;
  const sky=new cc.Vec4(),hull=new cc.Vec4();
  let last=-1,pitch=-1;
  function frame(_,time,s){
   const t=reduced?0:time,lens=(s.viewPitch||12)*PI/180;
   if(t===last&&pitch===lens)return;
   last=t;pitch=lens;
   sky.set(t,ship.k*.25,0,sin(lens));water.setProperty('tide',sky);
   hull.set(ship.x,ship.z,cos(ship.heading),sin(ship.heading));water.setProperty('skiff',hull)
  }
  return {water,frame}
 }
 const water=make(false),stone=make(true),skiff=make(false,true);
 const pawn=own(new cc.Material());
 pawn.initialize({effectAsset:fx,defines:{TIDEPAWN:true}});
 pawn.setProperty('mainTexture',tex);
 const depth=soundings(cc,own);water.setProperty('bathymetry',depth);
 // This is a material input, not another camera. All four heights
 // come from the two banks and the very stones carrying the lamps.
 const {bytes,width,height}=W.tidalCuts(art.parts);
 const bank=own(new cc.Texture2D());
 bank.reset({width,height,format:cc.Texture2D.PixelFormat.RGBA8888});
 bank.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 bank.setMipFilter(cc.Texture2D.Filter.NONE);
 bank.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 bank.uploadData(bytes);
 water.setProperty('coastalMap',bank);
 stone.setProperty('coastalMap',bank);
 const {blue}=art;
 const lengthAxis=new cc.Vec4(),beamAxis=new cc.Vec4();
 const catches=['oarA','oarB'].map((key,i)=>({key,v:new cc.Vec4(),
  patch:i?'swirlB':'swirlA',eddy:new cc.Vec4(),born:-4,observed:-4}));
 const waves=!reduced?tideField(cc,own,water,bottom):null;
 if(reduced)stillSurface(cc,own,water);
 const contacts=contactField(cc,own,water,skims);
 const tide=new cc.Vec4(),hull=new cc.Vec4(),flames=new cc.Vec4(),dew=new cc.Vec4();
 const rings=['touch','fall','clearWater'].map((name,i)=>({name,key:'crest'+String.fromCharCode(65+i),v:new cc.Vec4(),id:-1,born:-1,duration:[.934,.717,.653][i],power:[.987,.73,.685][i]}));
 let last=-2,count=-2,pitch=-2;
 function frame(_,time,s){
  const t=reduced?0:time;
  const lens=(s.viewPitch||11)*PI/180;
  if(t!==last||pitch!==lens){
   last=t;pitch=lens;tide.set(t,blue.k*.25,blue.moonX,sin(lens));
   water.setProperty('tide',tide);stone.setProperty('tide',tide);skiff.setProperty('tide',tide);pawn.setProperty('tide',tide)
  }
  const {x,z,heading}=blue.ship;
  if(!reduced||hull.w===0||x!==hull.x||z!==hull.y){
   hull.set(x,z,cos(heading),sin(heading));water.setProperty('skiff',hull);skiff.setProperty('skiff',hull);
   const m=blue.ship;
   if(Number.isFinite(m.y)){
    lengthAxis.set(m.ux,m.uy,m.uz,m.y);beamAxis.set(m.wx,m.wy,m.wz,0);
    water.setProperty('lengthAxis',lengthAxis);water.setProperty('beamAxis',beamAxis)
   }
  }
  if(blue.blades)for(let i=0;i<2;i++){
   const hit=blue.blades[i];
   if(!Number.isFinite(hit.y))continue;
   const blade=catches[i],{key,v,eddy}=blade;
   if(!reduced&&t!==blade.observed){
    // The vortex stays in the water as the blade rises. Test a
    // falling edge only. A restore or fast voyage can skip contact.
    const dt=t-blade.observed;
    if(dt>0&&dt<.199&&v.w>.41&&hit.wet<=.41){
     const at=(v.w-.41)/(v.w-hit.wet);
     blade.born=t-(1-at)*dt;
     eddy.x=v.x+(hit.x-v.x)*at;eddy.y=v.y+(hit.z-v.y)*at
    }
    blade.observed=t;
    const age=W.clip((t-blade.born)/1.058);
    if(age<1||eddy.w>0){
     eddy.z=.066+.398*age*(1.38-.38*age);eddy.w=(1-age)*(1-age);
     water.setProperty(blade.patch,eddy)
    }
   }
   if(v.x===hit.x&&v.y===hit.z&&v.z===hit.y&&v.w===hit.wet)continue;
   v.set(hit.x,hit.z,hit.y,hit.wet);water.setProperty(key,v);skiff.setProperty(key,v)
  }
  const lit=blue.lights(s);
  if(count!==lit){
   count=lit;
   flames.set(lit>0?1:0,lit>1?1:0,lit>2?1:0,lit>3?1:0);
   water.setProperty('beacons',flames);stone.setProperty('beacons',flames)
  }
  if(reduced)return;
  if(blue.dew.a>0||dew.w>0){
   const {x,z,r,a}=blue.dew;
   dew.set(x,z,r,a);water.setProperty('dew',dew)
  }
  for(const slot of rings){
   const hit=s[slot.name];
   if(!hit||!art.cells[hit.cell])continue;
   if(hit.id!==slot.id){
    slot.id=hit.id;slot.born=t;
    const p=art.cells[hit.cell];waves.excite(p[0],p[2],.263*slot.power,t)
   }
   const u=W.clip((t-slot.born)/slot.duration);
   if(u===1&&!slot.v.w)continue;
   const cell=art.cells[hit.cell];
   slot.v.set(cell[0],cell[2],.179+slot.power*1.593*(1-(1-u)**2),slot.power*(1-u*u));
   water.setProperty(slot.key,slot.v)
  }
  waves.advance(t)
 }
 return {water,stone,skiff,pawn,frame,waves,contacts}
}
W.azurite=azurite;
})(window.WindSpace);

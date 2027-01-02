/* A perspective camera and physical receivers inside the existing Creator
 * scene. One camera lease. The focus square stays planar through the entire
 * move. Only the banks beyond the last row are compressed for portrait. */
(()=>{'use strict';
const {sin,cos,PI,abs,max,min,exp,sqrt,atan2,hypot,pow}=Math,TAU=PI*2;
const clip=(x,lo=0,hi=1)=>min(hi,max(lo,x)),smooth=x=>clip(x)**2*(3-2*clip(x));
const norm=v=>{let l=hypot(...v)||1;return v.map(t=>t/l)};
const rgb=h=>typeof h==='number'?[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255,1]:h;
function tint(c,s,a){c=rgb(c);return [clip(c[0]*s),clip(c[1]*s),clip(c[2]*s),a??c[3]??1]}
function mix(a,b,f){a=rgb(a);b=rgb(b);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,(a[3]??1)+((b[3]??1)-(a[3]??1))*f]}
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function noise(x,z){const p=Math.sin(x*19.99+z*93.7)*31415.926;return p-Math.floor(p)}
const theme={
 // panorama, sky mist, reflected light at the screen edge, base, low, trim, leaves
 coast:[4,0x81bed0,0x1a7392,0xc9be96,0x85644a,0xffdf99,0x73a452],
 snow:[5,0xc9ddf7,0x8fb4db,0xd7edf4,0x83abc6,0xffefa9,0x387389],
 rail:[6,0xf2bc93,0xb96041,0xe5b46f,0x87452f,0xffdc7b,0xa34b21],
 cloud:[7,0xdcbee6,0x9096ce,0xf3d5b9,0x987191,0xffe892,0x91bdb9],
 spring:[8,0xcdcaae,0x327b77,0xe1aa6b,0x8e4c36,0xffd887,0x799454],
 fjord:[9,0x205d73,0x09304f,0x797990,0x243b5d,0x8ff1da,0x215570],
 oasis:[10,0xf2ac7d,0xd57949,0xf2c18a,0xac573a,0xffeda6,0x479482],
 harbor:[11,0x80d2ec,0x1677a3,0xf0e6cf,0x799ab1,0xfeb541,0x248771],
 mossgarden:[12,0x719484,0x14464d,0xb7be97,0x3e6046,0xffcc75,0x619934],
 falls:[13,0x8cdce3,0x146575,0x729a9e,0x174d61,0xfad586,0x29795d],
 summit:[14,0xe6cbcc,0x723f43,0xd99a60,0x682c28,0xffce7d,0x3c6554],
 paddy:[15,0xa9dce1,0x4a9d9e,0xcbd58a,0x88704c,0xffd06a,0x74ad48],
 lagoon:[16,0x8ad9ee,0x1786aa,0xeab879,0x965b42,0xffbd5d,0x379b72],
 clocktown:[17,0x9fd7df,0x8c6961,0xdda77a,0x965541,0xffde96,0x638d62],
 lavender:[18,0xb8dce8,0x9381af,0xe0b885,0x976754,0xffedb7,0x7fa65c],
 mirrorice:[19,0xd0e5f1,0x46799e,0x92b7c9,0x3b5875,0xffd284,0x286660],
 bamboo:[20,0xb9d7c0,0x317776,0x9cac96,0x47645b,0xf6cf7a,0x689535],
 postwood:[21,0xf5dec0,0x538b77,0xc09068,0x80513c,0xffcf72,0x528a5e],
 windcourt:[22,0xc2e5db,0x287a8e,0xbadaa9,0x456a79,0xffda8b,0x6eaf82],
 canal:[23,0xdaf1ed,0x1c8ca5,0xe8d2a6,0xa5785d,0xffdf8c,0x309181],
 bistro:[24,0xc4e1ee,0xa75732,0xe3ac77,0x774031,0xffdc8c,0x277357],
 citrus:[25,0xc7ede9,0x167f8a,0xe6c281,0x96623e,0xffdc79,0x478554],
 library:[26,0xd1f0ed,0x33768b,0xeac288,0x7b4533,0xffdb82,0x437c73],
 glassbay:[27,0xace8f0,0x2186a2,0xf3dbac,0x784a32,0xf7d791,0x74af62],
 riverlight:[28,0x516594,0x17446a,0xba8154,0x593544,0xffca69,0x357b6e],
 dawnvale:[29,0xffdbab,0xd69165,0xefce9f,0x935541,0xffd790,0x438360],
 saltmirror:[30,0xa9e8f5,0x3c82c3,0xe9f3fe,0x759cb9,0xffca83,0x43a895],
 cliffmarket:[31,0xcdf4ee,0x128e9f,0xebbc77,0x915232,0xffcd70,0x508c48],
 bluegrotto:[32,0x769bd5,0x0f4977,0x49a1af,0x264d7d,0xffcf65,0x45c5aa],
 atoll:[33,0xbdf2ed,0x3cc6bd,0xecd8af,0x986c42,0xffe6b2,0x54a376],
 kitehouse:[34,0xffefc2,0xb5d2bf,0xe9c999,0x966344,0xffe8aa,0x597f58],
 airfield:[35,0xb3e9ef,0x5bbcc6,0xa4cc68,0x786448,0xffdda0,0x458969],
 millrace:[36,0xc2e5db,0x429495,0xa6c498,0x83583c,0xfbd99b,0x518454],
 glasshouse:[37,0xc4dee3,0x5094a9,0x90b668,0xb88458,0xffd197,0x286e62],
 whitesail:[38,0xbbdfeb,0x398fa5,0x82a268,0x91684d,0xffebbe,0x31667c],
 reedbank:[39,0xbadbe3,0x54959b,0x8eb96a,0xb88753,0xffdfa0,0x245955],
 glowwood:[40,0x82aaa7,0x388884,0x699861,0x9c7048,0xffdf92,0x164b4a],
 kilnyard:[41,0x8fc7d1,0x478f91,0xc6a480,0x8c5643,0xffdda5,0x4b8066],
 starcape:[42,0x728baa,0x293957,0x324965,0x325764,0xffd879,0x5e9294],
 bakehouse:[43,0x98c9cf,0x47898e,0xdfb079,0x865044,0xffcf7d,0x60906c],
 flowercart:[44,0xb3ded7,0x237587,0xb8925e,0x756449,0xffe097,0x62905c],
 cloudrail:[45,0xa3cdd1,0x326377,0xb09577,0x574031,0xffcf7e,0x537d62],
 steamer:[46,0xa5d4da,0x236375,0xc08956,0x653d33,0xffbf5b,0x467a61],
 darkroom:[47,0xa5d4db,0x27647b,0xca843b,0x654831,0xfabe72,0x558f81],
 playhouse:[48,0xdbb788,0x2e676a,0xb9784f,0x613e39,0xffc35e,0x396c62],
 boatlift:[49,0xbeced0,0x346570,0xc68454,0x523b31,0xe8a34e,0x42745e],
 springsteps:[50,0xcfe5df,0x278882,0xffebcc,0x715638,0xf2c269,0x608b5a],
 flowerclock:[51,0xbedfaa,0x39885d,0xfff0c6,0x754326,0xf6b742,0x457953],
 firclock:[52,0xe6bc7e,0x315e50,0xffedc7,0x64391e,0xf6b35a,0x5b8465],
 beegarden:[53,0xe0ca83,0x517a54,0xfff0cc,0x723d29,0xffba4c,0x86ad60],
 dyebrook:[54,0x9ac6cb,0x27637a,0xfff6da,0x694132,0xe7974b,0x538789],
 bambooyard:[55,0xe0b880,0x28617e,0xfff3cf,0x673726,0xea9336,0x88b283],
 elephantbend:[56,0xadc99a,0x28665d,0xfff4da,0x6f3c2d,0xd48f45,0x8ac4ac]
};
const ids=Object.keys(theme);
class Shape{
 constructor(){this.positions=[];this.colors=[];this.indices=[]}
 v(x,y,z,c){
  c=rgb(c);const id=this.positions.length/3;this.positions.push(x,y,z);this.colors.push(c[0],c[1],c[2],c[3]??1);return id;
 }
 quad(a,b,c,d){this.indices.push(a,b,c,a,c,d)}
 panel(p,q,r,s,c,d=c){const k=this.v(...p,c);this.v(...q,c);this.v(...r,d);this.v(...s,d);this.quad(k,k+1,k+2,k+3)}
 patch(n,m,fn){this.patchRows(n,m,fn,0,m)}
 *sheets(n,m,fn){
  // Preserve patch topology across batches, including every edge quad.
  const stride=Math.max(1,Math.floor(2250/n));
  for(let j=0;j<=m;j+=stride){
   if(j)yield;
   this.patchRows(n,m,fn,j,Math.min(j+stride-1,m))
  }
 }
 patchRows(n,m,fn,first,last){
  const start=this.positions.length/3-first*(n+1);
  for(let j=first;j<=last;j++)for(let i=0;i<=n;i++){
   this.v(...fn(i/n,j/m,i,j));
   if(i&&j){const k=start+j*(n+1)+i;this.quad(k-n-2,k-n-1,k,k-1)}
  }
 }
 ball(x,y,z,w,h,d,c,n=10,m=6){
  this.patch(n,m,(u,v)=>{const a=TAU*u,b=PI*(v-.5),t=cos(b),nx=cos(a)*t,nz=sin(a)*t,ny=sin(b);
   const l=clip(.56-.4*nx+.62*ny-.16*nz);
   return [x+w*nx,y+h*ny,z+d*nz,typeof c==='function'?c(nx,ny,nz,l):tint(c,.63+.49*l)]});
 }
 turned(x,y,z,R,n=24,angle=0){
  this.patch(n,R.length-1,(u,v,i,j)=>{
   const [radius,dy,c,depth=radius]=R[j],a=TAU*u+angle,b=cos(a),f=sin(a);
   return [x+radius*b,y+dy,z+depth*f,typeof c==='function'?c(a,i):tint(c,.86-.15*b-.07*f)]});
 }
 box(x,y,z,w,h,d,c,yaw=0){
  const a=cos(yaw),b=sin(yaw),p=(u,v,t)=>[x+w*.5*u*a+d*.5*t*b,y+v*h*.5,z+d*.5*t*a-w*.5*u*b];
  const A=p(-1,1,-1),B=p(1,1,-1),C=p(1,1,1),D=p(-1,1,1);
  const E=p(-1,-1,-1),F=p(1,-1,-1),G=p(1,-1,1),H=p(-1,-1,1);
  this.panel(A,B,C,D,tint(c,1.06),c);this.panel(D,C,G,H,tint(c,.84),tint(c,.62));
  this.panel(B,A,E,F,tint(c,.71),tint(c,.62));this.panel(A,D,H,E,c,tint(c,.8));this.panel(C,B,F,G,tint(c,.62),tint(c,.48));this.panel(E,F,G,H,tint(c,.48));
 }
 tube(p,q,a,b,c,n=7,bright=1){
  const d=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),u=abs(d[1])>.98?[1,0,0]:norm([d[2],0,-d[0]]);
  const v=norm([d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]]);
  this.patch(n,1,(i,t)=>{let s=i*TAU,r=t?b:a,x=t?q:p,f=cos(s)*r,h=sin(s)*r;
    return [x[0]+u[0]*f+v[0]*h,x[1]+u[1]*f+v[1]*h,x[2]+u[2]*f+v[2]*h,tint(c,(.83+.17*cos(s+1.35))*(t?bright:1))]});
 }
 ring(x,y,z,r,w,c,n=24,d=1){
  this.patch(n,1,(u,v)=>[x+(r-v*w)*cos(u*TAU),y,z+(r-v*w)*sin(u*TAU)*d,c])
 }
 fade(x,y,z,w,d,c,a=.38,n=20){
  this.patch(n,3,(u,v,i,j)=>[x+w*v*cos(TAU*u),y,z+d*v*sin(TAU*u),tint(c,1,a*[1,.86,.34,0][j])])
 }
}
function createNode(cc,p,name){const n=new cc.Node(name);n.layer=1<<16;p.addChild(n);return n}
function paint(cc,trans=false,tex=null){
 const m=new cc.Material();
 m.initialize({effectName:'builtin-unlit',technique:trans?1:0,defines:{USE_TEXTURE:!!tex,USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:cc.gfx.CullMode.NONE}}});
 if(tex)m.setProperty('mainTexture',tex);return m;
}
// UV coordinates are attached to the solid when it is made; the brush
// pattern cannot slip across a mesh when the camera moves or tilts.
function brushSurface(g,kind,scale=1){
 const p=g.positions,c=g.colors,uv=g.uvs=[];
 g.pigment=kind;
 const board=kind==='plank',tree=kind==='leaves';
 for(let i=0,k=0;i<p.length;i+=3,k+=4){
  const x=p[i],y=p[i+1],z=p[i+2];
  if(board)uv.push((.342*x+.042*z)*scale,(z*.675+.321*y+.012*cos(x*2.811+z))*scale);
  else uv.push((.433*x+.317*z+.059*y)*scale,(.478*y-.257*z+.033*x+.041*sin(.903*x+1.332*z))*scale);
  c[k]=clip(c[k]*(tree?1.105:board?1.022:1.134));
  c[k+1]=clip(c[k+1]*(tree?1.178:board?1.054:1.116));
  c[k+2]=clip(c[k+2]*(tree?1.218:board?1.078:1.035))
 }
}
// A direct visit drains the very same builder as a connecting journey.
// The generators only build plain geometry and its local motion functions.
function finishScenery(tasks){
 for(;;){const step=tasks.next();if(step.done)return step.value}
}
window.WindSpace={Shape,finishScenery,approaches:Object.create(null),brushSurface,theme,ids,rgb,tint,mix,random,noise,clip,smooth,createNode,paint,locations:{}};
})();

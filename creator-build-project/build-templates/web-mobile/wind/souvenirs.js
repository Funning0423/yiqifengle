/* Sculpted tokens. Each uses a single shared opaque mesh, including the
 * stem, seeds, seams, spots, glints and any special-piece emblem. */
(()=>{'use strict';
const W=window.WindSpace,{Shape,tint,mix,rgb,smooth,clip,random,boardPoint}=W;
const {PI,sin,cos,sqrt,abs,pow,max,min,hypot}=Math,T=PI*2;
const inks=[0xdb3550,0x72ac39,0x5462ce,0xfff8df,0xe08024,0x29bcbd];
function glaze(base,lit,dark,shine=1){
 return (x,y,z)=>{
  const d=x*-.48+y*.695-z*.53,fr=clip(.28+.65*y+.26*z);
  const l=clip(.11+max(d,-.05)*.85);
  const spec=max(0,-.333*x+.862*y-.381*z)**38;
  const rim=clip(.29-y+.42*x-.11*z)**2;
  let c=mix(dark,base,fr);c=mix(c,lit,l**1.3);
  c=mix(c,0xffdf9a,.31*rim);
  return mix(c,0xfffeed,min(1,spec*shine));
 };
}
function legacy(k){
 const g=new Shape();
 const seed=(x,y,z,w,c)=>g.ball(x,y,z,w,w*.59,w*1.21,c,7,4);
 function frond(x,y,z,a,l,w,h,c,d=0x346028){
  g.patch(8,6,(u,v)=>{
   const b=2*v-1,L=u*l,R=sin(PI*u)**.69*w*b;
   return [x+cos(a)*L-sin(a)*R,y+h*u+sin(PI*u)*w*(.42-.26*abs(b)),z+sin(a)*L+cos(a)*R,mix(d,c,clip(.41+.57*u-.31*b))];
  })
 }
 if(k===0){
  const peel=glaze(0xe21b43,0xff5d59,0x820d32,.67);
  // Soft heart, tapered at the tip. Seeds sit in the flesh.
  function berry(a,v){
   let s=sin(a),c=cos(a),r=sin(v*PI)**.55*(.4-.15*v),b=(.54-v)*.709;
   let x=r*c,z=b-.018*cos(2*a)*sin(v*PI)**2,y=.223+r*s*.65+.065*(1-v);
   return [x*.87-z*.49,y,z*.87+x*.49,peel(.8*c-.4*z,s,z*2.35)]
  }
  g.patch(26,17,(u,v)=>berry(T*u,v));
  for(let j=0;j<4;j++)for(let i=0;i<4-j*.38;i++){
   let [x,y,z]=berry(.52+i*.63+(j%2)*.23,.255+j*.165);
   seed(x,y+.002,z,.0145,0xffbc73)
  }
  for(let j=0;j<6;j++)frond(.118,.333,-.252,j*T/6+.53,.191,.076,.054,0xa8d448,0x265023);
  g.tube([.118,.302,-.252],[.17,.45,-.293],.027,.02,0x568237);
  seed(-.117,.475,-.12,.019,0xffdec0)
 }else if(k===1){
  // A single folded spring leaf with veins on both planes.
  function leaf(u,b,rise=0){
   const w=sin(PI*u)**.74*.25,x=(u-.5)*.61+b*w*.718,z=(u-.5)*.585-b*w*.704;
   const y=.082+.36*sin(PI*u)**.82*(1-.6*abs(b))+u*.01+rise;
   return [x,y,z]
  }
  g.patch(20,12,(u,v)=>{
   const t=(v-.5)*2,s=sin(PI*u);
   let c=mix(0x18682f,0x97ce31,.34+.51*s+.16*t);c=mix(c,0xd7ed55,.61*s*s*clip(t+.28));
   return [...leaf(u,t),tint(c,.89+.14*s-.36*abs(t)**4)]
  });
  for(let i=0;i<13;i++)g.tube(leaf(i/13,0,.008),leaf((i+1)/13,0,.008),.009,.009,0xe5e886,5);
  for(let s of [-1,1])for(let i=2;i<6;i++)for(let j=0;j<3;j++){
   let p=j/3,t=(j+1)/3;g.tube(leaf(i*.145+.1*p,p*s*.81,.006),leaf(i*.145+.1*t,t*s*.81,.006),.006,.003,0xb8d457,4)
  }
  g.tube(leaf(.9,0),[.32,.073,.36],.022,.016,0x5a7233);
  g.ball(-.124,.393,-.013,.044,.037,.044,glaze(0x92d696,0xe3ffe6,0x4ea383),8,6)
 }else if(k===2){
  for(const [x,y,z,r] of [[-.166,.223,-.072,.222],[.146,.255,-.086,.237],[.014,.213,.152,.21]]){
   g.ball(x,y,z,r,r*.97,r,glaze(0x3548b0,0x9ca4fe,0x1c185d,.84),17,11);
   for(let i=0;i<5;i++){
    const a=T*i/5+.56;
    g.tube([x+.045,y+r*.92,z+.024],[x+.045+.073*cos(a),y+r*.91,z+.024+.073*sin(a)],.031,.002,0x24194f,5)
   }
   seed(x-r*.36,y+r*.86,z-r*.32,.023,0xe1ebff)
  }
 }else if(k===3){
  for(let j=0;j<6;j++){
   const a=j*T/6+.23;
   g.patch(13,10,(u,v)=>{
    const t=u*T,m=sin(v*PI)**.64,d=.089+.307*v,w=.134*m*cos(t);
    const l=.24+.49*(1+sin(t))*.5+.36*sin(PI*v);
    return [d*cos(a)+w*sin(a),.11+.15*v+.089*m*sin(t),d*sin(a)-w*cos(a),mix(0x907398,mix(0xffeac0,0xffffff,clip(.12+.97*v)),clip(l-.09*sin(a)-.14*cos(a)))];
   })
  }
  g.ball(0,.281,0,.143,.123,.143,glaze(0xff980e,0xffdd50,0xc85824),12,8);
  for(let i=0;i<8;i++)seed(.094*cos(i*T/8),.364,.094*sin(i*T/8),.018,0xffec68)
 }else if(k===4){
  // An oiled ochre acorn tipped on its side, with a scalloped cupule.
  const amber=glaze(0xf68722,0xffc134,0x9a3615);
  g.patch(24,16,(u,v)=>{
   const t=T*u,w=.276*sin(PI*v)**.68*(1.15-v*.33),c=cos(t),s=sin(t),z=v*.65-.26;
   return [w*c,.235+w*s*.82,z,amber(c,s,2*v-1)]
  });
  g.patch(32,11,(u,v)=>{
   const t=T*u,w=.312*sin(v*PI*.565),c=cos(t),s=sin(t);
   return [w*c,.265+w*s*.9,-.346+.308*v-.021*cos(10*t)*v,mix(0x63301d,0xd48b47,.5+.23*cos(8*t+v*2)+.19*s-.17*c)]
  });
  g.tube([0,.237,-.29],[-.079,.39,-.378],.036,.022,0x81401c);
  frond(-.029,.359,-.298,-.441,.173,.071,.012,0xa4bf40)
 }else{
  // A scallop shell with recessed radial channels and a pearl.
  g.patch(48,9,(u,v)=>{
   const theta=(u-.5)*2.53,fold=.5+.5*cos(T*u*8),r=.06+.546*v*(.938+.062*fold),x=r*sin(theta)*.71,z=.255-r*cos(theta);
   const y=.075+sin(v*2.3)*(.135+.092*fold)+.08*(1-v);
   const pool=mix(0x087687,0x34c5ca,clip(v*1.32));
   return [x,y,z,mix(pool,0xc2fff5,clip(.65*fold+.48*pow(v,6)-.23*x))]
  });
  g.ball(0,.17,.211,.115,.13,.115,glaze(0x36a9b3,0xaafbe2,0x185d91),12,7);
  seed(-.031,.285,.186,.029,0xffffff)
 }
 return g;
}
const themes=Object.create(null),names=Object.create(null);
W.tokenNames=names;
W.glaze=glaze;
W.registerTokens=(key,list,build)=>{
 if(themes[key]||list.length!==6||new Set(list).size!==6)throw Error('Duplicate local keepsakes '+key);
 themes[key]=build;names[key]=list;
};
function sculpt(key,k){
 const g=new Shape();themes[key](g,k);
 // The bounding foot, silhouette and colour travel together across the board,
 // flight markers, the task counter and the journal. Never change the logic ID.
 const a=g.positions;
 let left=Infinity,top=Infinity,lo=Infinity,right=-Infinity,bottom=-Infinity,hi=-Infinity;
 for(let j=0;j<a.length;j+=3){
   left=min(left,a[j]);right=max(right,a[j]);top=min(top,a[j+2]);bottom=max(bottom,a[j+2]);lo=min(lo,a[j+1]);hi=max(hi,a[j+1])
 }
 let s=.802/max(right-left,bottom-top),sy=min(s,.55/(hi-lo));
 if(!Number.isFinite(s)||!g.indices.length)throw Error(key+' missing '+k);
 for(let j=0;j<a.length;j+=3){
   a[j]=(a[j]-(left+right)/2)*s;a[j+1]=(a[j+1]-lo)*sy+.009;a[j+2]=(a[j+2]-(top+bottom)/2)*s
 }
 return g
}
function gem(k,variant=null,key=''){
 const g=themes[key]?sculpt(key,k):legacy(k);
 const seed=(x,y,z,w,c)=>g.ball(x,y,z,w,w*.59,w*1.21,c,7,4);
 if(variant){
   g.ring(0,.036,0,.461,.041,0x9c501c);g.ring(0,.041,0,.447,.026,0xffe58a);
   if(variant==='row'||variant==='column'){
    const row=variant==='row';
    for(const side of [-1,1])for(const sign of [-1,1]){
     const arrow=(r,u,y)=>row?[r*side,y,u*sign]:[u*sign,y,r*side];
     if(key==='atoll'){
      // Dark enamel is legible on both the yellow brim and dry sand.
      // Bias the far tip inward for the island's 77 degree play lens.
      const r=row?.416:side<0?.351:.437,base=row||side>0?.49:.399;
      g.tube(arrow(r-.116,.118,base),arrow(r,0,base),.077,.063,0x124353,8);
      g.tube(arrow(r-.115,.118,base+.054),arrow(r,0,base+.054),.044,.039,0xfff5bf,8);
      continue
     }
     g.tube(arrow(.304,.101,.522),arrow(.416,0,.522),.051,.045,0x905026);
     g.tube(arrow(.303,.101,.571),arrow(.418,0,.571),.043,.039,0xffeda1)
    }
   }else if(variant==='bomb'){
    for(let j=0;j<8;j++){const a=j*PI/4;
     g.tube([.266*cos(a),.159,.266*sin(a)],[.46*cos(a),.206,.46*sin(a)],.085,0,0xffac36,6)}
   }else for(let j=0;j<6;j++)seed(.36*cos(j*T/6),.35,.36*sin(j*T/6),.097,inks[j]);
 }
 return g;
}

// Small, depth-tested orthographic render of the SAME mesh used on the board.
// A 2x target keeps the outlines clear on high-density phones. No GPU readback.
const images=new Map();
function tokenIcon(key,k){
 if(!themes[key])return null;
 const id=key+':'+k;
 if(images.has(id))return images.get(id);
 const g=sculpt(key,k),v=g.positions,c=g.colors,f=g.indices,n=88;
 const p=new Float32Array(v.length),depth=new Float32Array(n*n).fill(-1000);
 const rgba=new Uint8ClampedArray(n*n*4);
 // Off-axis silhouettes (windmill vanes, roofs, leaves) need an optical centre.
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(let j=0;j<v.length;j+=3){
  const y=v[j+1]-.24,z=v[j+2],u=v[j],t=z*.957-y*.29;
  p[j]=u;p[j+1]=t;p[j+2]=y*.957+z*.29;
  left=min(left,u);right=max(right,u);top=min(top,t);bottom=max(bottom,t)
 }
 const scale=min(1.13*n,(n-6)/max(.001,right-left,bottom-top));
 for(let j=0;j<v.length;j+=3){
  p[j]=n/2+(p[j]-(left+right)*.5)*scale;
  p[j+1]=n/2+(p[j+1]-(top+bottom)*.5)*scale
 }
 for(let i=0;i<f.length;i+=3){
  const a=f[i]*3,b=f[i+1]*3,d=f[i+2]*3,x=p[a],y=p[a+1],dx=p[b]-x,dy=p[b+1]-y,ex=p[d]-x,ey=p[d+1]-y;
  const det=dx*ey-dy*ex;
  if(abs(det)<1e-5)continue;
  const from=max(0,Math.floor(min(x,x+dx,x+ex))),to=min(n-1,Math.ceil(max(x,x+dx,x+ex)));
  const up=max(0,Math.floor(min(y,y+dy,y+ey))),down=min(n-1,Math.ceil(max(y,y+dy,y+ey)));
  for(let r=up;r<=down;r++)for(let l=from;l<=to;l++){
    const u=((l+.5-x)*ey-(r+.5-y)*ex)/det,w=(dx*(r+.5-y)-dy*(l+.5-x))/det,t=1-u-w;
    if(u<0||w<0||t<0)continue;
    const j=l+r*n,h=t*p[a+2]+u*p[b+2]+w*p[d+2];if(h<=depth[j])continue;
    depth[j]=h;
    for(let m=0;m<3;m++)rgba[4*j+m]=255*(c[f[i]*4+m]*t+c[f[i+1]*4+m]*u+c[f[i+2]*4+m]*w);
    rgba[4*j+3]=255
  }
 }
 for(let j=n;j<n*(n-1);j++){
  if(rgba[4*j+3])continue;
  if(depth[j-1]>-100||depth[j+1]>-100||depth[j-n]>-100||depth[j+n]>-100){
    rgba.set([63,36,34,183],j*4)
  }
 }
 const image={size:n,data:new Uint8Array(rgba.buffer),url(){
   if(this.dataURL)return this.dataURL;
   const a=document.createElement('canvas');a.width=a.height=n;
   a.getContext('2d').putImageData(new ImageData(rgba,n,n),0,0);return this.dataURL=a.toDataURL()
 }};
 if(images.size>=18)images.delete(images.keys().next().value);
 images.set(id,image);return image
}
W.tokenIcon=tokenIcon;

W.gem=gem;W.inks=inks;
})();

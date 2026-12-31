import {addHalfTreads} from './SkyTreads';
/** The northern spur and the roots on the two sides of the pilgrim's walk.
 * Model metres, in the frame of env_sky_static_palette. This is part of the
 * verge mesh so it bobs with the tree, even on a resumed island placement. */
import {loft,roll,tau,vertex,type Geo} from './GardenMesh';

const {sin,cos,sqrt,max}=Math;
type Bole=[number,number,number,number,number];
type Hill=(x:number,z:number)=>number;

// env_sky_ruins has twelve independent half-metre step shells. The twelfth
// has a bevel and tread but no broad front, back or east face. Keep the
// original stair, repair the open risers, and give the landing a buried seat.
type V=[number,number,number];
function stair(g:Geo){
 const noise=roll(34507);
 const stone=(a:V,b:V,c:V,d:V,A:number,B=A,C=B,D=A)=>{
  const i=vertex(g,...a,A);
  vertex(g,...b,B);vertex(g,...c,C);vertex(g,...d,D);
  g.indices.push(i,i+1,i+2,i,i+2,i+3);
 };
 // The ascent and return use x=2.60 on the two lowest steps, x=.20
 // at S4 (y=2.98, z=-5.4). Allow a little worn nose under those feet.
 // Above S4 the outer edge turns in, clear of the east exit (x=2.60).
 const Z=[-2.116,-2.525,-2.93,-3.335,-3.739,-4.141,-4.545,-4.952,-5.35,-5.904,-6.32,-6.735];
 const W=[2.715,2.702,2.536,2.53,2.529,2.518,2.51,2.515,2.521,2.449,2.41,2.398];
 const left=-2.54,back=-7.264;
 for(let j=0;j<12;j++){
  const front=Z[j],rear=Z[j+1]??back,x=W[j],y=(j+1)/3+.009;
  const nose=j===8?.025:.010;
  const low=j?y-.39:-.12,lip=y-.051;
  // Recess the load-bearing cheek and the return wall behind the cappings.
  // The terrain varies from -0.08 to +0.01 at these corners.
  for(const side of [-1,1]){
   const u=side<0?left+.01:x-.009;
   stone([u,-.135,rear-.006],[u,-.135,front],[u,lip,front],[u,lip,rear-.006],
    0x586962,0x6d7561,side<0?0x949e92:0xc4bb9c,side<0?0x919887:0xaba88f);
   stone([u,lip,rear],[u,lip,front],[u,y-.003,front-nose],[u,y-.003,rear],
    0x948e77,0xb3a78b,0xf1e6c8,0xcecbb5);
   if(side>0&&j>0){
    const v=W[j-1]-.009;
    stone([u,-.135,front],[v,-.135,front],[v,y-.338,front],[u,y-.338,front],
     0x606c62,0x6b785f,0x818d7c,0x949e92);
   }
  }
  // A backing face keeps the thin breaks between blocks in shadow.
  stone([left,low,front-.014],[x,low,front-.014],[x,lip,front-.014],[left,lip,front-.014],0x6d7968,0x7a8373,0x7c847b,0x737c74);
  stone([left,lip,front-.014],[x,lip,front-.014],[x,lip,rear-.018],[left,lip,rear-.018],0x919480,0xaaa790,0x868b78,0x7e806f);
  const breaks=[left,-1.72+noise()*.9,-.65+noise()*.79,.59+noise()*.83,x];
  for(let i=0;i<breaks.length-1;i++){
   const a=breaks[i]+.005,b=breaks[i+1]-.005,z=front+.003*noise();
   const middle=(i+j)%3===0?0xb4b19a:0xa9ab9a;
   stone([a,low,z],[b,low,z],[b,lip-.053,z],[a,lip-.053,z],0x808b81,0x979b89,middle,0xaaab94);
   stone([a,lip-.053,z],[b,lip-.053,z],[b,lip,z],[a,lip,z],0xaaab94,middle,0x838d80,0x888c7f);
   const t=y+.003*noise(),toe=j===8?2.968:t;
   stone([a,lip,z],[b,lip,z],[b,toe,z-nose],[a,toe,z-nose],0xb5b29a,0xd0c5a3,0xffefcd,0xf7e9cd);
   const pale=(i+2*j)%3===0?0xdedac2:0xe5ddc3;
   // The S4 foot mark is on the worn leading edge of the ninth tread.
   // Rise back onto the original 3 m stone behind her, not through her shoe.
   const edge=j===8?-5.746:z-nose;
   if(j===8){
    const flat=-5.649;
    stone([a,toe,z-nose],[b,toe,z-nose],[b,toe,flat],[a,toe,flat],0xfaf1d7,0xf5eace,pale,pale);
    stone([a,toe,flat],[b,toe,flat],[b,t,edge],[a,t,edge],pale,pale,0xf5eace,0xfaf1d7);
   }
   stone([a,t,edge],[b,t,edge],[b,t,rear-.018],[a,t,rear-.018],
    0xfaf1d7,0xf5eace,pale,0xbebab0);
  }
  // Low moss at the shaded ends. Never draw a repeated green stripe
  // across the walk. Keep the middle of each tread as pale stone.
  const m=j%3===1?2:1;
  for(let i=0;i<m;i++){
   const s=i===0?-1:1,u=s<0?left+.098:x-.114;
   const d=.043+noise()*.033;
   if(i===1&&j===1)continue;
   loft(g,u,y+.01,front-.101,[[-.018,d*1.43,d*.96,0x45775a],[.014,d,d*.88,0x88a754],[.033,0,0,0xbece70]],6);
  }
 }
 // A return deeper than the uppermost slab, with a tapered east corner
 // so the camera and her shoulder can pass down the alley beside it.
 for(const s of [-1,1]){
  const u=s<0?-2.495:2.352,v=s<0?-2.426:2.061;
  stone([u,-.15,back+.048],[v,-.15,-8.318],[v,3.925,-8.318],[u,3.925,back+.048],
   0x425f59,0x3e594e,0x59757b,0x739092);
  stone([u,3.925,back+.048],[v,3.925,-8.318],[v,4.007,-8.318],[u,4.007,back+.048],
   0x5b7b7b,0x6a8989,0xcfdacb,0xc6d1c3);
 }
 stone([-2.426,-.15,-8.318],[2.061,-.15,-8.318],[2.061,4.007,-8.318],[-2.426,4.007,-8.318],
  0x314f4e,0x475e52,0x5f7c7c,0x557074);
 stone([-2.495,4.007,back+.04],[2.352,4.007,back+.04],[2.061,4.007,-8.318],[-2.426,4.007,-8.318],
  0xb7c9bf,0xcdd7c7,0xa2b8a0,0x88a593);
 // Behind the last step, stop any view from the return lane through
 // the original missing right face.
 stone([-2.49,-.16,back+.03],[2.36,-.16,back+.03],[2.36,3.998,back+.03],[-2.49,3.998,back+.03],
  0x476a60,0x4b6d68,0x658083,0x617c82);
}

// Round a root through a change in direction. Each ring is normal to the
// rising branch in the YZ plane. Tilt is positive as the bole bends south.
// Narrower latewood flutes run along it, never around it like stacked bands.
type Rib=[number,number,number,number,number,number];
function limb(g:Geo,rows:Rib[],scale=1,n=16){
 const base=g.positions.length/3;
 for(let j=0;j<rows.length;j++){
  const [x,y,z,w,d,tilt]=rows[j],k=j/(rows.length-1),ct=cos(tilt),st=sin(tilt);
  for(let i=0;i<n;i++){
   const a=tau*i/n+.18*sin(k*3)+.11*k,c=cos(a),s=sin(a);
   const grain=.053*sin(5*a-k*.58)+.039*cos(3*a+k)+.012*sin(9*a);
   const u=(1+grain)*c,v=(1+grain)*s;
   const lit=.68+.24*c+.09*s-.23*s*st+grain*.71+.059*sin(i*4.42);
   const b=vertex(g,x+w*u,y-d*v*st,z+d*v*ct,c<-.35?0x936d51:0xb18660,scale*lit*(j===0?.67:j===1?.89:1));
   if(j){
    const h=base+j*n+(i+1)%n;
    g.indices.push(b-n,b,h-n,h-n,b,h);
   }
  }
 }
}

// Tint the existing tessellated turf, including the shadows of the old
// front step and its two supporting cheeks. No transparent plane on the path.
function contact(g:Geo){
 const clamp=(x:number)=>Math.max(0,Math.min(1,x));
 for(let k=0,i=0;k<g.positions.length;k+=3,i+=4){
  const z=g.positions[k+2],x=g.positions[k],y=g.positions[k+1];
  if(y>.22||y<-.22||z>-.64||z< -18.5||x< -8||x>8)continue;
  const step=Math.hypot(max(0,-2.66-x,x-2.53),max(0,z+2.14,-8.39-z));
  const ss=clamp(1-step/.91);
  const arch=Math.min(Math.hypot(x+.68,z+13.78)-1.34,Math.hypot(x+3.43,z+14.37)-1.6,Math.hypot(x-5.68,z+14.22)-1.35);
  const rs=clamp(1-arch/1.64);
  const s=max(ss*ss*(3-2*ss),rs*rs*(3-2*rs));
  if(s===0)continue;
  g.colors[i]*=1-.59*s;g.colors[i+1]*=1-.39*s;g.colors[i+2]*=1-.21*s;
 }
}


// South approach to the mooring. In env_sky_static_palette the two open
// loops do not coincide: at x=0 the turf ends at z=48.296 and the ivory
// return starts at 48.880. At x=6.18 their order is reversed. Sections
// are [x, turf z, stone z at -.10 and -1 m, insets at the joints between
// the outer strata, width of rock left above the cloud bank].
const ledges=[
 [-23.62,35.36,35.80,36.45,32.26,30.91,8.75],
 [-21.68,37.55,38.08,38.60,33.79,30.86,10.63],
 [-19.58,39.70,39.43,39.96,37.54,34.37,9.83],
 [-17.32,41.82,41.20,41.75,40.31,36.11,8.92],
 [-14.86,43.80,44.02,44.58,43.26,40.43,11.07],
 [-12.20,45.51,46.08,46.57,44.94,41.97,9.77],
 [-9.32,46.88,46.77,47.25,46.59,44.62,12.31],
 [-6.29,47.79,47.21,47.70,47.27,45.06,12.76],
 [-3.16,48.25,48.28,48.77,48.15,45.91,10.41],
 [0,48.30,48.88,49.36,49.32,47.64,11.62],
 [1.71,48.06,48.35,48.84,48.88,46.55,10.22],
 [3.14,47.87,47.91,48.40,47.36,45.63,9.18],
 [6.18,46.90,46.33,46.81,46.72,45.38,11.07],
 [8.12,45.98,45.71,46.21,46.86,43.92,10.64],
 [9.06,45.54,45.42,45.90,46.37,42.94,11.25],
 [11.75,43.87,44.42,44.91,44.30,40.72,12.44],
 [14.25,41.95,42.16,42.72,43.91,41.01,10.39],
 [16.51,39.84,39.22,39.78,42.28,39.84,9.26],
 [18.51,37.53,37.23,37.79,39.93,37.20,8.29],
 [20.20,34.99,35.57,36.12,36.74,34.11,9.85],
 [21.56,32.26,32.80,33.60,33.51,31.06,8.21],
];
function mooringBank(g:Geo){
 const rand=roll(71931);
 // A folded lip closes the void at the junction of the two existing loops.
 // Only small stone shoulders show between the five original ochre outcrops.
 // Their lower faces recede into the island instead of ending at five tips.
 const div=3,columns=(ledges.length-1)*div;
 let previous=-1;
 for(let i=0;i<=columns;i++){
  const j=Math.min(ledges.length-2,Math.floor(i/div)),t=i/div-j;
  const [x,lawn,top,foot,shelf,heel,drop]=ledges[j].map((v,k)=>v+(ledges[j+1][k]-v)*t);
  const fade=Math.min(1,i/3,(columns-i)/3);
  const outer=max(lawn,top)+.19,inner=Math.min(lawn,top)-.57;
  const offset=(1-fade)*.71,face=max(foot+.19,outer+.26)-offset;
  const rise=.071*rand()+.06*sin(i*1.37);
  const edge=outer+.037*sin(i*.74)-offset;
  const grain=.062*sin(1.72*i)+.063*rand(),light=.946+grain;
  const cut=.38*sin(2.58*i)+.39*cos(.42*i),lean=.48*cos(i*.38);
  const start=g.positions.length/3;
  let row=0;
  const point=(y:number,z:number,c:number,k=1,dx=0)=>{
   const m=vertex(g,x+dx*fade,y,z-(1-fade)*Math.min(7,max(0,-y-1)*1.45),c,k*light);
   if(previous>=0&&row)g.indices.push(m-1,m,previous+row-1,m,previous+row,previous+row-1);
   row++;
  };
  point(-.216,inner,0x66975d);
  point(-.112,inner+.35*fade,0x83b662);
  point(-.078+rise*.2,.44*inner+.56*edge,0x96bd65);
  point(-.055+rise*.32,edge-.079,0xb3cf75);
  point(-.142+rise*.63,edge+.032,0x769b50);
  point(-.26+rise,edge+.049,0x4d7650);
  point(-.335+rise,.67*edge+.33*face+.107,0x8b8b61);
  point(-.51+rise,.42*edge+.58*face+.069,0xd2be90);
  point(-.86+rise*1.7,face+.084,0xbea87d);
  point(-1.11+rise,face+.032,0x958263);
  point(-1.63+cut*.36,face-.18,0x725b47,.98,lean*.28);
  point(-2.72+cut*.85,foot*.39+shelf*.61+.13,0x856852,.99,lean*.49);
  point(-4.11+cut,shelf+.19+cut*.35,0x67493b,1,lean*.45);
  point(-5.46+cut*.71,.4*heel+.6*shelf+.32,0x644b3b,.98,lean*.61);
  point(-6.21+cut*.57,.6*heel+.4*shelf+.22,0x79634b,.98,lean*.6);
  point(Math.min(-6.87,-.79*drop+rise),heel+.13*cut,0x55463d,1,lean*.52);
  point(-drop,.69*heel+.31*32,0x514643,1,-x*.103);
  point(-drop-2.35,.29*heel+.71*26,0x645c55,.95,-x*.24);
  previous=start;
  // A few narrow spills of foliage clasp the lip. Keep the service gap
  // nearest the basket flat and clear. Each trail begins inside the moss.
  if(![9,11,18,19,22,23,29,30,31,38,39,47,49,51].includes(i))continue;
  const width=.47+.33*rand(),warm=rand()>.45;
  const z=edge-.039;
  loft(g,x,-.137,z,[[-.29,0,0,0x486644],[-.127,width*.92,.235,0x5d8048],
   [.018,width,.26,warm?0x86a84f:0x799f52],[.128,width*.62,.155,0xa5c85c],[.163,0,0,0xbace6a]],7);
  const count=1+(i%3===0?1:0);
  for(let j=0;j<count;j++){
   const X=x-width*.68*j,z1=max(face+.34,shelf+.43);
   const len=1.04+rand()*2.58,n=Math.ceil(len/.365);
   for(let k=0;k<=n;k++){
    const f=k/n,y=-.15-f*len,drift=.092*sin(f*6+i),u=X+drift;
    const v=z+.104+Math.min(1,f*len*1.42)*(z1-z-.104)+.075*sin(f*4);
    const stem=.049-.027*f,b=vertex(g,u-stem,y,v,0x3b6342);
    vertex(g,u+stem,y,v+.012,0x608445);
    if(k)g.indices.push(b-7,b-6,b,b,b-6,b+1);
    const side=k%2?-1:1,h=(.41-.19*f)*(.76+.31*rand()),w=h*side;
    const leaf=vertex(g,u,y+.04,v,0x3e673d);
    vertex(g,u+.21*w,y-h*.62,v+.042,0x4b8047);
    vertex(g,u+.54*w,y-h*.39,v+.172,k%3?0x80a84d:0x92af47);
    vertex(g,u+.63*w,y+.032,v+.094,0x779c49);
    vertex(g,u+w,y-h*.88,v+.201,0x9abc56);
    g.indices.push(leaf,leaf+1,leaf+2,leaf,leaf+2,leaf+3,leaf+1,leaf+2,leaf+4,leaf+2,leaf+3,leaf+4);
   }
  }
 }
 // The sapling just east of the gangway: the imported six-sided trunk
 // ends at (13.10,4.00,37.80), beneath three disconnected leaf clusters.
 // Start each fork inside the existing timber and bury its tip in a crown.
 const branch=(rows:number[][])=>loft(g,13.10,4.0,37.80,
  rows.map(([h,x,z,w,k])=>[h,w,w*.92,0x473625,k,x,z]),7);
 branch([[-.72,.137,.129,.124,.68],[-.27,.066,.027,.166,.72],[.071,-.031,-.03,.138,.81],
  [.469,-.122,-.256,.116,.86],[.816,-.27,-.527,.081,.89],[1.39,-.43,-.67,.041,.96]]);
 branch([[-.442,.056,.053,.119,.79],[-.108,-.055,.152,.119,.92],[.122,-.294,.431,.097,.91],
  [.276,-.549,.744,.061,.78],[.531,-.862,.931,.041,.72]]);
 branch([[-.448,.075,.053,.101,.78],[-.084,.066,.003,.121,.79],[.141,.121,.03,.11,.84],[.328,.275,.133,.082,.78],
  [.715,.422,.208,.033,.85]]);
}

export function rootTerrace(g:Geo){
 contact(g);
 const rand=roll(3223);
 // Slightly fluted bark. Each sweep overlaps the parent at the thicker end
 // and disappears into the soil at the other. The last two coordinates
 // are horizontal radii, not offsets from the preceding station.
 function wood(nodes:Bole[],shade=1,n=11){
  const base=g.positions.length/3;
  for(let j=0;j<nodes.length;j++){
   const [x,y,z,w,d]=nodes[j];
   for(let i=0;i<n;i++){
    const a=tau*i/n+.07*j,c=cos(a),s=sin(a),v=1+.082*sin(3*a-j*.29)+.044*sin(5*a);
    const k=shade*(.82+.24*c+.08*s+.1*sin(i*3.8))*(j===0?.62:j===1?.83:1);
    const b=vertex(g,x+w*c*v,y+.044*w*sin(2*a),z+d*s*v, c<-.25?0x70523e:0x956c48,k);
    const next=base+j*n+(i+1)%n;
    if(j)g.indices.push(b-n,b,next-n,next-n,b,next);
   }
  }
 }
 // The balloon passes right by these formerly distant beacons. Keep one
 // indexed grass surface per hill and paint the light around real footings.
 const westTrees=[[-12.21,-55.2,1.22],[-11.8,-53.63,1.68],[-7.84,-54.67,1.42],[-5.43,-52.87,1.32],[-4.17,-51.84,2.01]];
 const eastTrees=[[.14,-53.65,1.52],[1.48,-52.42,2.02],[3.07,-50.17,1.21],[6.32,-51.21,1.47]];
 const dye=(a:number,b:number,t:number)=>{
  t=Math.min(1,max(0,t));
  return [16,8,0].reduce((c,i)=>c|(Math.round((a>>i&255)*(1-t)+(b>>i&255)*t)<<i),0);
 };
 function rise(t:number){t=Math.min(1,max(0,t));return t*t*(3-2*t);}
 function knoll(X:number,Z:number,east:boolean,r:number){
  const x=X-(east?4.26:-9.57),z=Z+(east?52.2:54.32);
  const b=.39*sin(.73*X+.42*Z)+.27*cos(.94*Z-.29*X)+.19*sin(X*1.7+Z*1.5);
  const trim=.45*sin(2.1*X+1.52*Z)+.36*cos(.61*X-3.04*Z)+.19*sin(4.18*Z+3.34*X);
  const mist=rise((r-.69)*3.2);
  let c=dye(0x438375,0xa1c878,.5+.44*b+.16*trim);
  c=dye(c,0xc8d882,rise(b+trim*.51)*.67);
  const bend=z-1.32-.73*sin(.76*x)-.08*x;
  const lane=Math.min(Math.hypot(x,z)*.64-.45,
    Math.hypot(Math.min(0,x),bend)+max(0,x-4.5));
  c=dye(c,0xf0d599,.84*rise((.63-lane-.072*trim)/.52));
  const sunward=Math.hypot((x+.94)*.61,z+.23);
  let penumbra=.91*rise((2.21-sunward)*.87);
  for(const [tx,tz,s] of (east?eastTrees:westTrees)){
   const dx=(X-tx)/s,dz=(Z-tz)/s;
   penumbra=max(penumbra,.88*rise((1.39-Math.hypot(dx*.81+.45,dz+.11))*.91),
    .84*rise((.61-Math.hypot(dx,dz))*2.2));
  }
  return dye(dye(c,0x23595a,penumbra),0x579585,.39*mist);
 }
 // Rounded hill crown and undercut striated rock. The top and the small
 // clumps on it share one height function. Low edges overlap the island.
 function spur(x:number,z:number,w:number,d:number,h:number,depth:number,haze=false):Hill{
  const phase=rand()*tau;
  const at:Hill=(X,Z)=>{
   const u=(X-x)/w,v=(Z-z)/d,r=sqrt(u*u+v*v);
   return h*(1-r*r)*(.94+.075*sin(4*u+phase)*cos(3.5*v)+.069*sin(6*v-2*u))-.44;
  };
  const n=haze?46:26,start=g.positions.length/3;
  const rows=[[0,-1,0x708387],[.52,-.8,0x627f84],[.72,-.47,0x7e9089],
    [.93,-.18,0x788b84],[1,-.06,0xb9b899],[1,0,0x569869],[.91,0,0xa7c660],
    [.77,0,0xc0d573],[.61,0,0x91bf63],[.43,0,0x71a957],[.21,0,0x568a56],[0,0,0x588950]];
  if(haze){
   rows.length=5;
   for(let i=22;i>=0;i--)rows.push([i/22,0,0]);
  }
  rows.forEach(([r,tone,color],j)=>{
   for(let i=0;i<n;i++){
    const a=tau*i/n,u=cos(a),v=sin(a);
    const radius=r*(1+.08*sin(3*a+phase)+.043*cos(7*a))*(tone<0?1+.081*cos(5*a+j):1);
    const X=x+w*u*radius,Z=z+d*v*radius;
    const Y=tone<0?Math.min(-.7+depth*tone*(1+.1*r*sin(2*a+j)),at(X,Z)-.22):at(X,Z);
    const rock=tone<0?(haze?0x98aeb2:color):haze?knoll(X,Z,x>0,r):color;
    const shade=tone===0&&!haze?Math.max(0,Math.min(1,(5.71-Math.hypot(X+2.37,Z+40.21))*.33)):0;
    const q=vertex(g,X,Y,Z,rock,(.92+.088*u+.059*v+.06*cos(5*a+j*.64))*(1-.34*shade));
    const next=start+j*n+(i+1)%n;
    if(j){
     if(j>1)g.indices.push(q-n,q,next-n);
     if(r>0)g.indices.push(next-n,q,next);
    }
   }
  });
  return at;
 }
 // Shaded, scalloped sprays rather than spherical leaves or billboard cards.
 function spray(x:number,y:number,z:number,w:number,h:number,d:number,c:number,n=8){
  const base=g.positions.length/3,a0=rand()*tau;
  for(let j=0;j<4;j++){
   const radius=[0,1,.73,0][j],height=[-.84,-.21,.55,1][j];
   for(let i=0;i<n;i++){
    const a=a0+tau*i/n,u=cos(a),v=sin(a),r=radius*(.91+.19*rand());
    const b=vertex(g,x+w*(u*r+.07*j),y+h*(height+(j<3?.21*radius*(rand()-.5):0)),z+d*v*r,
     j===0?0x32685b:c,[.65,.75,1,1.18][j]*(.97+.12*u+.064*v));
    const q=base+j*n+(i+1)%n;
    if(j>1)g.indices.push(b-n,b,q-n);
    if(j&&radius)g.indices.push(q-n,b,q);
   }
  }
 }
 function grove(at:Hill,x:number,z:number,size:number,haze=false){
  const y=at(x,z),h=size*(.8+.18*rand());
  loft(g,x,y,z,[[-.36,.14*h,.12*h,0x495849],[.53*h,.095*h,.091*h,0x805f47,1,-.05*h],
   [.93*h,.065*h,.068*h,0x9d875f,1,.03*h]],7);
  const colors=haze?[0x387664,0x619b6d,0xa5c570]:[0x3c8161,0x71a34a,0xacc955];
  for(let i=0;i<6;i++){
   const a=i*2.4,r=(6-i)*.084*h,k=h*(.43+.15*rand());
   spray(x+r*cos(a),y+h*(.82+.098*i),z+r*sin(a),k,.79*k,k*.89,colors[i>>1]);
  }
  // Broad, irregular clusters below the sunlit crown. Use an isolated
  // stream for twig tips so the great tree and the stairs never change.
  if(haze){
   const leafRand=roll(Math.floor((x+40)*1231+z*155));
   const flick=(dx:number,dy:number,dz:number,r:number,c:number)=>{
    loft(g,x+dx*h,y+dy*h,z+dz*h,
     [[-.7*r,.12*r,.12*r,0x306356],[-.37*r,r,.76*r,0x397863],
      [.1*r,1.07*r,.88*r,c,.93],[.49*r,.77*r,.67*r,c,1.11,.09*r],
      [.72*r,.23*r,.28*r,c,1.19,.13*r],[.745*r,0,0,c,1.2,.13*r]],7,leafRand()*tau);
   };
   for(let j=0;j<4;j++){
    const a=j*2.4+.09*x,r=(.178+leafRand()*.105)*h;
    flick(.53*cos(a),.96+.13*j,.51*sin(a),r,[0x458669,0x599c6d,0x82af69,0xaeca75][j]);
   }
   loft(g,x,y,z,[[-.2,.29*h,.25*h,0x386554],[.08*h,.19*h,.155*h,0x4c7153],[.29*h,.104*h,.091*h,0x866541]],7);
  }
 }

 // A few alternating pairs of leaves along a twig, rooted at the branch
 // rather than suspended off its rim. Both halves have their own fold.
 function leaves(x:number,y:number,z:number,dx:number,dy:number,dz:number,w:number){
  const count=6;
  for(let k=0;k<count;k++){
   const t=k/count,a=x+dx*t,b=y+dy*t,c=z+dz*t;
   const u=a+dx/count,v=b+dy/count,d=c+dz/count;
   const stem=vertex(g,a-w*.033,b,c,0x446c42);
   vertex(g,a+w*.033,b,c,0x748850);vertex(g,u+w*.033,v,d,0xa1b04b);vertex(g,u-w*.033,v,d,0x638648);
   g.indices.push(stem,stem+1,stem+2,stem,stem+2,stem+3);
   for(const side of [-1,1]){
    const r=(.8+.34*rand())*w*(1-.33*t),h=.12+rand()*.66;
    const f=vertex(g,a,b,c,0x3e744c);
    vertex(g,a+side*r*.33,b+(.44*h-.27)*r,c+r*.13,0x6c9d4f);
    vertex(g,a+side*r*.48,b+h*r*.55,c+r*.32,k%2?0x94b850:0x83b84d);
    vertex(g,a+side*r*.35,b+(.51*h+.28)*r,c+r*.18,0x7dad53);
    vertex(g,a+side*r,b+h*r,c+r*.37,k%2?0xafd05c:0xd7db6b);
    g.indices.push(f,f+1,f+2,f,f+2,f+3,f+1,f+4,f+2,f+2,f+4,f+3);
   }
  }
 }
 // Grouped new growth on an old root. Keep both the sky and the distant
 // roofs visible through the notch in the canopy.
 function frond(x:number,y:number,z:number,w:number){
  for(let i=0;i<7;i++){
   const a=i*2.39,r=w*(.52+.15*rand())*(1-i*.126);
   spray(x+w*.58*cos(a),y+w*(i*.104-.15),z+w*.46*sin(a),r*1.34,r*.81,r,
    [0x37785e,0x448b5e,0x629d4e,0x77b04f,0x9ac051,0xb3c955,0xced96a][i],7);
  }
  leaves(x+.29*w,y+.03*w,z+.38*w,.56*w,-.62*w,.22*w,.21*w);
 }
 function drift(at:Hill,x:number,z:number,w:number,n:number){
  for(let i=0;i<n;i++){
   const a=2.4*i,r=w*sqrt(rand()),u=x+cos(a)*r,v=z+sin(a)*r*.56;
   const s=.18+.29*rand(),y=at(u,v);
   spray(u,y+.05,v,s*1.35,s,s,i%3===2?0xaaca55:i%3?0x74ad50:0x4f934f,6);
   if(i%3===1)for(let j=0;j<3;j++){
    const b=tau*j/3;
    spray(u+s*(.2+.35*cos(b)),y+.91*s,v+s*.37*sin(b),.075,.071,.078,j===0?0xffbb69:0xffefd2,5);
   }
  }
 }
 // A small wind observatory on the next terrace. Open timber gallery,
 // projecting eaves, stone sill and a weathered copper roof.
 function lookout(at:Hill,x:number,z:number,s:number){
  const y=at(x,z);
  const body=(rows:number[][])=>loft(g,x,y,z,rows.map(([h,r,c,k=1])=>[h*s,r*s,r*s,c,k]),14);
  body([[-1,1.34,0x76928b],[.4,1.23,0x98b0a6],[.52,1.27,0xe2d9b9],[.7,1.26,0xffecc0],
    [.74,1.1,0x73989a],[3.62,1,0xf5e5c2],[3.76,1.14,0xadb8a3],[3.91,1.22,0xfff0c6],
    [4.02,1.26,0x917653],[4.14,1.19,0xfadbaa],[4.15,0,0xe5af65]]);
  body([[4.09,.75,0x785a49],[4.25,.71,0xf1a954],[4.89,.71,0xffe5a0],[5.04,.83,0x936139],
    [5.07,1.39,0x79523d],[5.19,1.46,0xffc576],[5.38,1.19,0x246677],[5.85,.64,0x4c9696],
    [6.27,.23,0x80bcaa],[6.56,.1,0x548c83],[6.67,.14,0xfaca66],[6.83,0,0xffe399]]);
  for(let i=0;i<8;i++){
   const a=tau*i/8,u=cos(a)*s,v=sin(a)*s;
   loft(g,x+u*.99,y,z+v*.99,[[4.1*s,.071*s,.071*s,0x624c3d],[5.11*s,.076*s,.076*s,0x966948]],5);
   loft(g,x+u*1.025,y,z+v*1.025,[[2.19*s,.13*s,.13*s,0x526e71],[2.92*s,.13*s,.13*s,0x517a7d],
     [3.11*s,0,0,0x97b2a8]],7);
  }
  // The gallery remains open between the mullions. A drip edge, a warm
  // arc of glass panes and a stone plinth ground the light from either side.
  const band=(h:number,r:number,d:number,c:number)=>body([[h,r,c,.69],[h+d*.32,r+.023,c,.81],[h+d,r,c,1.03]]);
  band(.674,1.284,.066,0xad8456);band(3.43,1.035,.089,0xd6ba86);
  band(4.378,1.093,.047,0x835335);band(4.993,1.18,.054,0x684638);
  band(5.33,1.321,.053,0xe7ac57);
  body([[1.9,1.034,0xe5d3ac,.83],[2,1.052,0xffedce],[2.07,1.037,0xe3cb92]]);
  for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8,dx=cos(a),dz=sin(a);
   loft(g,x+dx*.991*s,y,z+dz*.991*s,[[.732*s,.14*s,.14*s,0x825d43],[1.49*s,.139*s,.139*s,0x784c32],
    [1.632*s,.08*s,.08*s,0xb69569],[1.71*s,0,0,0xe5c58e]],7,a);
   const ul=cos(a+.32),vl=sin(a+.32);
   loft(g,x+ul*1.067*s,y,z+vl*1.067*s,[[4.093*s,.033*s,.033*s,0x5c4d3a],[4.424*s,.029*s,.029*s,0x89512f]],5);
  }
 }

 // Viewed from S6, the original north root ends between y=2.30 and 2.65
 // at z=-40.3. Its foot is beyond the old rim, hence a real extension to
 // the spur, not a trunk hanging down into the cloud sea.
 const north=spur(-1.73,-41.5,6.64,8.62,2.07,9);
 wood([[-1.98,.29,-40.44,3.02,2.74],[-2.09,1.88,-40.68,2.51,2.3],
  [-2.03,2.7,-41,1.99,1.77],[-1.94,3.79,-41,1.59,1.33],[-2.02,4.75,-41.08,1.27,1.02]],.81,14);
 for(const [x,z,w] of [[-5.3,-37.6,1.01],[-3.48,-35.1,.88],[-.81,-35.68,1.02],[2.04,-37.1,1.15],[3.28,-41,.89]]){
  const X=x*.68-2.03*.32,Z=z*.68-40.9*.32;
  wood([[x,north(x,z)-.44,z,w*.42,w*.48],[X,north(X,Z)+.35,Z,w*.66,w*.78],
   [.39*x-1.26,2.34,.43*z-23.27,w,w*.96],[-1.97,3.79,-40.81,w*.89,w]],.88,9);
 }
 grove(north,-5.91,-40.93,1.86);
 grove(north,1.12,-39.25,2.37);
 grove(north,2.76,-41.1,1.67);
 drift(north,-4.11,-38.32,1.72,16);
 drift(north,-1.34,-37.59,1.89,13);
 drift(north,.98,-36.7,1.12,9);

 // The great trunk is split over the path. Broad buttresses return the
 // cut ends to the lawn. Keep the stair approach and the S6 exit open.
 for(const side of [-1,1]){
  for(const [z,x,h] of [[-15.79,6.74,4.29],[-21.15,7.51,4.67],[-26.06,6.66,4.42]]){
   const X=x*side;
   wood([[X,-.6,z,2.46,2.32],[X,.57,z,1.64,1.84],[X,1.75,z-.55,1.37,1.55],
     [X-.48*side,3.17,z-.98,1.81,1.93],[X-.8*side,h+.75,z-1.19,2.08,2.19]],.82);
   for(const s of [-1,1]){
    const q=X+s*1.95;
    wood([[q,-.27,z+.94,.47,.51],[q-s*.59,.78,z+.59,.66,.66],
     [X+.3*s,2.1,z-.31,.78,.73],[X,3.24,z-.84,.48,.53]],.86,8);
   }
   for(let i=0;i<5;i++){
    const a=rand()*Math.PI,k=.38+.34*rand();
    spray(X+1.74*cos(a),.17,z+1.85*sin(a),k,k*.94,k*.82,i%2?0x77ad51:0x4c905d,7);
   }
  }
  const a=side;
  wood([[a*6.77,-.59,-27.79,1.38,1.29],[a*6.52,.76,-28.14,1.25,1.15],
    [a*5.96,2.38,-28.37,1.13,1.12],[a*5.77,3.58,-28.44,1.57,1.39],[a*5.59,4.34,-28.61,1.07,1.29]],.85);
 }
 // Distinct masses instead of a flat horizon. The landing at (-14.8,-38.8)
 // and the whole western flight corridor are on the near side of this ridge.
 const far=spur(-6.1,-57.4,11.29,8.1,3.48,12,true);
 lookout(far,-9.57,-54.32,1.05);
 for(const [x,z,s] of westTrees)grove(far,x,z,s,true);
 const east=spur(5.34,-52.02,7.3,6.5,4.84,14,true);
 lookout(east,4.26,-52.2,.71);
 for(const [x,z,s] of eastTrees)grove(east,x,z,s,true);

 // The standing terrace and the root are separate: the last step ends at
 // z=-7.26, but the front of the tree is another seven metres behind it.
 // Do not bridge that space with a wall across the S5/S6 fork.
 stair(g);addHalfTreads(g);
 mooringBank(g);
 for(const side of [-1,1]){
  const x=side<0?-2.013:1.694;
  for(let k=0;k<5;k++){
   const w=.19+.094*rand();
   spray(x+side*(.22-.091*k),4.015,-7.83+.148*sin(3.4*k),w*1.43,w*.78,w,k%2?0x91b758:0x448660);
  }
  leaves(x,4.015,-7.68,.23*side,.28,.013,.088);
 }
 // Return the two blunt cut ends at (-4.2,4,-14.6) and (3.4,4,-14.1)
 // to the ground. The old trunk ends in a level 4 m high plane. Twist
 // a second, narrower root into it, forming a daylight arch on the right.
 limb(g,[
  [-4.88,-.42,-13.38,2.22,1.66,0],[-4.57,.62,-13.79,1.69,1.33,-.05],
  [-4.31,1.96,-14.32,1.21,1.33,-.12],[-4.23,3.37,-14.71,1.15,1.18,-.14],
  [-4.06,4.06,-14.95,1.13,1.36,-.38],[-3.74,4.66,-15.56,1.34,1.29,-.75],
  [-3.1,5.31,-16.93,1.49,1.19,-.91],[-2.34,6.54,-18.56,1.47,1.31,-.68],
  [-1.65,8.11,-20.88,1.38,1.23,-.47]],1,19);
 limb(g,[
  [5.92,-.48,-13.65,1.91,1.67,0],[5.76,.66,-13.82,1.36,1.4,0],
  [5.59,1.97,-14.07,1.1,1.18,-.05],[4.89,3.005,-14.43,1.23,1.18,-.15],
  [3.82,3.85,-14.52,1.51,1.09,-.24],[3.38,4.38,-14.85,1.33,1.18,-.48],
  [3.11,4.94,-15.72,1.14,1.014,-.75],[2.78,5.31,-16.83,1.2,1.03,-1.04],
  [1.69,6.23,-18.74,1.22,1.28,-.84],[.92,7.98,-21.62,1.22,1.17,-.55]],.94,19);
 limb(g,[
  [-1.03,-.56,-13.92,2.09,1.98,0],[-1.14,.76,-14.31,1.77,1.66,-.024],
  [-1.34,1.89,-14.36,1.68,1.52,-.02],[-1.18,2.91,-14.61,1.93,1.7,-.088],
  [-.81,3.49,-14.9,2.35,1.81,-.168],[-.42,4.08,-15.35,2.92,1.87,-.36],
  [-.15,4.81,-16.34,3.19,1.96,-.56],[-.19,5.42,-17.31,3.06,1.89,-.54],
  [-.17,6.29,-18.65,2.92,1.8,-.49],[.14,7.8,-21,2.71,1.53,-.41]],1.025,24);
 // Smaller buttresses taper into the forecourt instead of ending at the
 // same height. They live to the west of her shortcut to the right alley.
 for(const [x,z,w] of [[-5.82,-11.22,.72],[-3.76,-11.43,.91],[-2.14,-10.51,.76],[-.32,-10.9,.87],[.91,-12.41,.71]]){
  const X=x*.82-.32;
  limb(g,[[x,-.36,z,.48*w,.59*w,0],[X,.47,z-.85,.65*w,.88*w,-.11],
   [x*.76-.47,1.42,-13.28,w,1.05*w,-.31],[x*.64-.61,2.65,-14.16,w*.93,w,-.21],
   [x*.58-.48,3.99,-14.85,w*.76,.71*w,-.23]],.96,10);
 }
 // A climbing ridge across the belly of the arch leaves a generous
 // opening over the path at x=2.6..3.0. No growth below the soffit.
 limb(g,[[4.91,2.39,-14.61,.35,.48,0],[4.21,3.05,-14.39,.69,.87,0],
  [3.29,3.39,-14.62,1.28,1.01,-.04],[2.23,3.65,-14.84,1.86,1.19,-.19],
  [1.67,4.33,-15.15,1.79,1.14,-.38],[.42,5.09,-16.63,1.75,1.38,-.82]],.94,14);
 for(const [x,y,z,s] of [[-4.78,4.51,-13.89,.59],[-3.86,4.12,-13.57,.43],
  [-2.54,4.25,-13.92,.71],[-1.72,4.52,-13.75,.52],[1.18,4.14,-13.89,.63],
  [2.07,4.01,-13.86,.44],[3.99,4.21,-13.67,.52],[4.62,4.43,-14.04,.69],
  [-3.15,.52,-11.82,.44],[-.43,.32,-11.52,.47],[5.01,.28,-12.85,.51]]){
  frond(x,y,z,s);
 }
 leaves(-4.45,4.56,-13.63,.19,-1.26,.12,.18);
 leaves(-2.48,4.24,-13.49,.24,-.96,-.06,.147);
 leaves(.88,4.11,-13.71,.19,-.69,.075,.18);
 leaves(4.04,4.12,-13.51,-.085,-.74,.14,.15);
 // The northern spur's old upper cut turns through almost a right angle
 // at (-2,5.7,-40). Wrap those facets in a continuous load-bearing curve.
 // The continuation reaches the high trunk, behind the S6 camera.
 limb(g,[
  [-2.01,1.79,-40.92,2.02,1.86,0],[-2.07,2.88,-40.99,1.82,1.66,0],
  [-2.09,3.96,-41.08,1.69,1.67,.016],[-2.24,4.94,-41.11,1.81,1.89,.082],
  [-2.28,5.84,-40.86,1.92,2.02,.42],[-2.25,6.77,-40.2,2.13,2.05,.79],
  [-2.12,7.54,-39.17,2.24,2.29,1.13],[-2.02,7.97,-37.78,2.29,2.44,1.39],
  [-1.89,8.02,-36.45,2.33,2.49,1.64],[-1.75,7.73,-35.02,2.1,2.22,1.81],
  [-1.68,7.26,-33.52,1.81,1.86,1.87],[-1.46,6.81,-31.62,1.64,1.54,1.73],
  [-.92,6.57,-29.84,1.71,1.56,1.53],[-.37,6.88,-28.08,1.81,1.74,1.28],
  [.04,7.91,-26.29,1.59,1.82,.91]],1.06,24);
 // Separate strands at the bend give a readable grain even in the deep
 // shade under the bough. Finish both ends inside the parent or soil.
 for(const [x,z,t] of [[-3.49,-39.63,-.95],[-2.52,-38.27,-.42],[-.56,-39.38,.94]]){
  limb(g,[[x,1.61,z,.39,.51,0],[x,2.42,z-.34,.54,.57,0],
   [-2.04+1.43*t,3.27,-39.65-.43*t*t,.48,.53,.01],
   [-1.96+1.39*t,4.22,-39.64-.44*t*t,.42,.47,.21],
   [-1.77+1.27*t,5.09,-39.25-.35*t*t,.41,.52,.53],
   [-1.71+1.19*t,5.7,-38.35,.44,.57,.91],[-1.74+.91*t,5.97,-36.85,.43,.55,1.47],
   [-1.7+.61*t,6.55,-34.26,.29,.42,1.68]],1.11,10);
 }
 for(const [x,y,z,r] of [[-4.04,5.79,-39.71,.8],[-3.53,5.23,-39.19,.69],
  [-2.97,5.47,-38.63,.49],[-.72,5.47,-38.82,.54],[-.02,5.81,-38.36,.82],
  [.05,6.03,-36.83,.9],[-3.68,6.39,-36.31,.81],[-3.27,6.33,-34.61,.63]]){
  frond(x,y,z,r);
 }
 leaves(-3.51,5.45,-38.97,.23,-1.12,.35,.18);
 leaves(-3.06,5.48,-38.25,-.23,-.76,.28,.158);
 leaves(-.62,5.47,-38.29,.195,-.85,.32,.16);
 leaves(-.21,5.67,-37.89,.21,-1.32,.41,.18);
 // Small, low, interleaved moss cushions seat each root where its final
 // taper goes below the hill. Keep the west mooring sight line open.
 for(const [x,z] of [[-5.27,-37.67],[-3.51,-35.64],[-1.56,-36.18],[1.54,-37.72]]){
  for(let k=0;k<6;k++){
   const X=x+.79*cos(k*2.39),Z=z+.43*sin(k*2.39),w=.16+.245*rand();
   spray(X,north(X,Z)-.042,Z,w,w*.62,w*.84,k%2?0x679840:0x83ad52,7);
  }
 }
}

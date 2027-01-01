/* Mountain lake packet. Metres in the boat frame, +X forward, +Z quay side.
 * Only the two paddle assemblies move within this frame. The quay, wake,
 * cargo, lines and smoke all use the same attachment points returned below. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,hypot,abs,min,max,sign}=Math,T=PI*2;
const {mix,tint,smooth}=W;
const DECK=1.25,BEAM=1.47,BOW=6.8,STERN=-6.76,AXLE=.94;
const SIDES=[1,-1];
function fittings(){
 return {
  deckY:DECK,gate:[3.68,DECK,BEAM],door:[2.63,DECK,0],
  flower:[3.27,DECK,-.71],luggage:[[4.35,DECK,-.66],[5.19,DECK,-.23]],
  moor:[[5.58,1.52,.92],[-5.73,1.52,1.23]],stack:[-.86,5.39,0],
  paddles:{axes:[[0,AXLE,1.868],[0,AXLE,-1.868]],count:10,phase:0,radius:1.42}
 }
}
// A series of closed sections. Caps use one fan each, including the
// undersides seen from below the pier. A hollow profile joins back to itself.
function loft(g,rings,hollow=false,cover=true){
 const n=rings[0].length,first=g.positions.length/3,last=first+n*(rings.length-1);
 for(const ring of rings)for(const p of ring)g.v(...p);
 for(let k=first;k<last+(hollow?n:0);k+=n){
  const h=k===last?first:k+n;
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   g.quad(k+i,k+j,h+j,h+i)
  }
 }
 if(hollow)return;
 for(const k of cover?[first,last]:[first]){
  const p=[0,0,0],c=[0,0,0,1];
  for(let i=k;i<k+n;i++)for(let j=0;j<3;j++){
   p[j]+=g.positions[i*3+j]/n;c[j]+=g.colors[i*4+j]/n
  }
  const a=g.v(...p,c);
  for(let i=0;i<n;i++){
   const b=k+i,d=k+(i+1)%n;
   if(k===first)g.indices.push(a,d,b);else g.indices.push(a,b,d)
  }
 }
}
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*T/n,i));
const up=(x,y,z)=>(u,v,h)=>[x+u,y+h,z+v];
const out=(x,y,z,side)=>(u,v,h)=>[x+u,y+v,z+side*h];
const end=(x,y,z,side)=>(u,v,h)=>[x+side*h,y+v,z+u];
function turned(g,frame,profile,n=16,hollow=false){
 loft(g,profile.map(([h,r,c])=>series(n,a=>[...frame(r*cos(a),r*sin(a),h),
  tint(c,.933-.121*cos(a)+.064*sin(a))])),hollow)
}
// A rounded perimeter, with the same corner radius carried around the ends.
function cabin(g,x,z,w,d,r,profile,n=6){
 const U=w*.5-r,V=d*.5-r;
 loft(g,profile.map(([y,inset,c])=>series(4*(n+1),(_,i)=>{
  const quadrant=Math.floor(i/(n+1)),a=(quadrant+i%(n+1)/n)*PI*.5;
  const u=cos(a),v=sin(a),R=r-inset;
  return [x+U*(quadrant===0||quadrant===3?1:-1)+R*u,y,
   z+V*(quadrant<2?1:-1)+R*v,tint(c,.972-.051*u-.029*v)]
 })))
}
function colours(o){
 const f=o.shift;
 return {
  cream:f(0xffedcd,0xfff2d6),glow:f(0xfff5db,0xfff8e2),shade:f(0xb9b69e,0xbcc4ac),
  pine:f(0x275953,0x225e55),jade:f(0x448474,0x448572),deep:f(0x193f42,0x143e3b),
  iron:f(0x283842,0x243b3d),lake:f(0x44646a,0x39676e),sky:f(0x9fbebc,0x93c4bf),
  oak:f(0xae683b,0xb46b39),teak:f(0x794734,0x79432d),honey:f(0xe6a963,0xe8b16a),
  brass:f(0xc6843f,0xd99543),shine:f(0xffdd91,0xffdc89),
  clay:f(0xc45943,0xc8563c),red:f(0x993c32,0xa1412e),rust:f(0x723733,0x73372c)
 }
}
// A spoon stern and a finer, slightly raked stem. The sheer rises beyond the
// loading deck. The straight parallel middle includes the entire gangway.
function breadth(x){
 if(x<-4.54)return BEAM*sqrt(max(0,1-((x+4.54)/2.22)**2));
 if(x>4.5)return BEAM*max(0,1-((x-4.5)/2.3)**1.5)**.85;
 return BEAM
}
const sheer=x=>.168*smooth((x-5.67)/1.13)+.082*smooth((-x-5.83)/.93);
// Partition the actual deck face; no floating strips or coplanar overlays.
// Clip to the hull's last course so that the planks meet the margin exactly.
function planks(g,c,outline){
 const seam=mix(c.teak,c.honey,.53);
 function cut(poly,j,b,sign){
  const result=[];
  let p=poly[poly.length-1];
  for(const q of poly){
   const u=p[j]-b,v=q[j]-b;
   if(u*v<0)result.push(p.map((x,k)=>x+(q[k]-x)*u/(u-v)));
   if(sign*v>=0)result.push(q);
   p=q
  }
  return result
 }
 function board(poly,col){
  if(poly.length<3)return;
  const point=([x,z])=>{
   const shade=1-smooth((max(x-2.56,-4.54-x,abs(z)-1.06)+.02)/.36);
   return g.v(x,DECK,z,tint(col,.99-.186*shade-.037*abs(z)))
  };
  const mid=[0,0];
  for(const p of poly){mid[0]+=p[0]/poly.length;mid[1]+=p[1]/poly.length}
  const v=point(mid);
  for(const p of poly)point(p);
  for(let i=0;i<poly.length;i++)g.indices.push(v,v+i+1,v+1+(i+1)%poly.length)
 }
 const polygon=outline.map(([x,y,z])=>[x,z]);
 const strip=(lo,hi)=>cut(cut(polygon,1,lo,1),1,hi,-1);
 for(let i=-6;i<6;i++){
  const z=i*.226;
  if(i>-6)board(strip(z-.008,z+.008),seam);
  let piece=strip(i===-6?-1.365:z+.008,i===5?1.365:z+.218);
  const wood=tint(c.honey,1+.035*cos(2.438*i));
  for(const x of [-5.7+.38*(i&1),3.27+.94*(i&1)]){
   board(cut(piece,0,x,-1),wood);
   piece=cut(piece,0,x,1);
   board(cut(piece,0,x+.014,-1),seam);
   piece=cut(piece,0,x+.014,1)
  }
  board(piece,wood)
 }
}
function hull(g,c){
 const stations=[];
 for(let i=1;i<=15;i++)stations.push(-4.54-2.22*cos(PI*.5*i/15));
 for(let i=1;i<=14;i++)stations.push(-4.54+9.04*i/14);
 for(let i=1;i<18;i++)stations.push(4.5+2.3*sin(PI*.5*i/18));
 const outline=[[STERN,0],...stations.map(x=>[x,breadth(x)]),[BOW,0],
  ...stations.slice().reverse().map(x=>[x,-breadth(x)])];
 const row=([y,width,rake,rise,color])=>outline.map(([x,z])=>{
  const light=.985-.053*sign(x)*(1-abs(z)/BEAM)-.027*z/BEAM;
  return [x-rake*sign(x)*(abs(x)/BOW)**3,y+rise*sheer(x),z*width/BEAM,tint(color,light)]
 });
 const courses=[
  [-.88,.415,1.02,0,c.iron],[-.81,.76,.83,0,c.deep],[-.58,1.117,.633,0,c.deep],
  [-.31,1.296,.466,0,c.pine],[-.065,1.377,.316,0,c.pine],
  [.085,1.399,.23,.15,c.jade],[.133,1.404,.202,.23,c.deep],
  [.169,1.411,.18,.24,c.brass],[.202,1.415,.166,.28,c.shine],
  [.242,1.421,.153,.31,c.shade],[.441,1.43,.104,.4,mix(c.shade,c.cream,.68)],
  [.859,1.43,.063,.7,c.cream],[.987,1.436,.038,.76,c.glow],
  [1.019,1.448,.031,.78,c.shade],[1.035,1.465,.022,.82,c.deep],
  [1.096,1.47,.012,.85,c.pine],[1.116,1.459,.009,.86,c.jade],
  [1.137,1.449,.007,.92,c.shade],[1.192,1.46,.005,.98,c.cream],
  [1.217,1.47,0,1,c.glow],[1.233,1.453,.018,1,c.cream],
  [1.237,1.407,.061,1,c.oak],[DECK,1.364,.106,0,c.honey]
 ].map(row);
 loft(g,courses,false,false);
 planks(g,c,courses[courses.length-1]);
 for(const s of SIDES){
  for(const x of [-3.89,-3.02,-2.15,2.15,3.02,3.89]){
   const p=out(x,.653,s*1.423,s);
   turned(g,p,[[0,.173,c.oak],[.028,.179,c.brass],[.054,.155,c.shine],
    [.052,.135,c.brass],[.033,.126,c.deep],[.038,.114,c.lake]],20)
  }
 }
}
// Glazed saloon lights. The springing line stays put through the curved
// mouldings, so the transom meets both jambs without little pointed corners.
function arch(g,c,frame,r,h){
 const profile=[
  [-.008,r,0,c.teak],[.024,r,.003,c.oak],[.047,r-.022,.022,c.honey],
  [.052,r-.048,.048,c.cream],[.028,r-.071,.071,c.oak],
  [.021,r-.082,.082,c.deep],[.024,r-.093,.093,c.lake]
 ];
 loft(g,profile.map(([d,b,y,col],j)=>{
  const p=(u,v)=>[...frame(u,v,d),j===6?mix(c.lake,c.sky,.19+.56*v/(h+r)):col];
  const pts=[p(-b,y),p(b,y)];
  for(let i=0;i<=14;i++)pts.push(p(b*cos(PI*i/14),h+b*sin(PI*i/14)));
  return pts
 }));
 const R=r-.072;
 g.tube(frame(-R,h,.036),frame(R,h,.036),.022,.022,c.honey,7);
 g.tube(frame(0,.077,.036),frame(0,h,.036),.015,.015,c.cream,6);
 // A sky reflection cut short of the frame.
 g.panel(frame(-R+.043,h-.084,.026),frame(-R+.107,h-.084,.026),
  frame(-R+.182,h*.48,.026),frame(-R+.142,h*.48,.026),mix(c.sky,c.glow,.3),c.sky)
}
function lantern(g,c,x,y,z){
 turned(g,up(x,y,z),[
  [-.181,.072,c.teak],[-.144,.111,c.brass],[-.119,.09,c.shine],
  [-.095,.076,0xffcf77],[.033,.088,0xfff4bd],[.089,.074,0xffdb87],
  [.097,.114,c.deep],[.124,.111,c.pine],[.176,.046,c.jade],[.193,.034,c.shine]
 ],12)
}
function saloon(g,c){
 cabin(g,-.99,0,7.10,2.12,.205,[
  [1.238,.026,c.teak],[1.285,-.02,c.teak],[1.324,-.02,c.oak],
  [1.351,.003,c.honey],[1.563,.003,c.cream],[1.594,-.025,c.oak],
  [1.635,-.022,c.honey],[1.655,0,c.glow],[2.732,0,c.cream],
  [2.972,0,mix(c.cream,c.shade,.57)],[3.015,-.022,c.oak],[3.063,-.032,c.teak]
 ]);
 for(const s of SIDES){
  for(let i=0;i<7;i++)arch(g,c,out(-3.856+.965*i,1.677,s*1.06,s),.369,.888);
  arch(g,c,end(-4.54,1.677,s*.428,-1),.358,.888);
  // Bronze arms return to the flat part of the end wall.
  const z=.754*s;
  g.tube([2.549,2.213,z],[2.689,2.213,z],.048,.037,c.brass,9);
  lantern(g,c,2.67,2.379,z)
 }
 const door=end(2.56,1.248,0,1);
 arch(g,c,door,.52,1.214);
 for(const s of SIDES){
  const z=s*.226;
  g.box(2.617,1.869,z,.046,1.18,.445,c.oak);
  g.box(2.645,1.869,z,.022,1.056,.363,c.teak);
  for(let i=0;i<8;i++){
   const y=1.36+.128*i;
   g.panel([2.68,y,z-.174],[2.68,y,z+.174],[2.647,y+.114,z+.174],
    [2.647,y+.114,z-.174],c.honey,c.oak)
  }
  turned(g,end(2.635,1.931,.095*s,1),[[0,.047,c.teak],[.048,.033,c.brass],
   [.069,.047,c.shine],[.096,.033,c.brass]],10)
 }
 g.box(2.61,1.266,0,.145,.041,1.087,c.brass);
 // Overhanging, rolled canvas eaves above a thin warm soffit.
 cabin(g,-1.015,0,7.65,2.61,.404,[
  [3.043,.089,c.teak],[3.089,.018,c.honey],[3.139,.002,c.cream],
  [3.16,0,c.deep],[3.22,0,c.pine],[3.26,.036,c.jade],[3.294,.142,c.jade],
  [3.324,.32,mix(c.pine,c.jade,.45)]
 ],8)
}
function bridge(g,c,a){
 // Wraparound wheelhouse windows. The roof of the saloon is the upper deck.
 cabin(g,1.063,0,1.993,1.612,.238,[
  [3.302,-.043,c.deep],[3.412,-.027,c.honey],[3.458,0,c.cream],
  [3.631,0,c.glow],[3.654,-.025,c.oak],[3.687,-.019,c.honey],
  [3.701,0,c.lake],[4.098,0,c.sky],[4.165,0,c.lake],
  [4.187,-.012,c.oak],[4.254,-.025,c.cream],[4.298,-.016,c.shade]
 ]);
 for(const s of SIDES){
  for(const x of [.306,1.063,1.82])g.box(x,3.923,.815*s,.07,.53,.055,c.cream);
  for(const z of [-.56,0,.56])g.box(1.063+s*1.005,3.923,z,.055,.53,.072,c.cream)
 }
 cabin(g,1.063,0,2.33,1.963,.365,[
  [4.273,.08,c.teak],[4.299,.021,c.honey],[4.348,0,c.deep],
  [4.408,.015,c.pine],[4.466,.098,c.jade],[4.506,.286,mix(c.jade,c.pine,.28)]
 ]);
 // A low roof lantern aft, not a second storey.
 cabin(g,-3.086,0,2.241,1.131,.144,[
  [3.296,.012,c.deep],[3.375,0,c.oak],[3.416,0,c.honey],
  [3.512,.058,c.lake],[3.555,.069,c.sky],[3.586,.008,c.oak],[3.624,.026,c.honey]
 ],4);
 for(const x of [-3.744,-3.086,-2.428])for(const s of SIDES)
  g.tube([x,3.39,s*.562],[x,3.588,s*.517],.025,.021,c.honey,6);
 const [x,y,z]=a.stack;
 // The funnel leans aft but its outlet remains exactly at the smoke origin.
 turned(g,(u,v,h)=>[x+u-.134*h,y+h,z+v],[
  [-2.101,.474,c.deep],[-1.996,.504,c.pine],[-1.914,.45,c.jade],
  [-1.877,.391,c.teak],[-1.84,.392,c.brass],[-1.811,.379,c.shine],
  [-1.785,.366,c.oak],[-1.613,.356,c.honey],[-.82,.338,c.honey],
  [-.673,.338,c.brass],[-.648,.349,c.shine],[-.614,.355,c.iron],
  [-.232,.361,c.deep],[-.169,.397,c.pine],[-.106,.421,c.iron],
  [-.052,.418,c.deep],[0,.383,c.lake],[0,.308,c.iron],
  [-.053,.296,0x19292a],[-.519,.264,0x13262a]
 ],28);
 // Two small brass whistles fed by the foot of the funnel.
 for(const s of SIDES){
  const X=-.425,Z=s*.491,H=s>0?4.592:4.361;
  turned(g,up(X,H,Z),[
   [3.317-H,.075,c.teak],[3.43-H,.065,c.brass],[-.255,.039,c.shine],
   [-.234,.093,c.oak],[-.194,.094,c.brass],[-.176,.053,c.teak],
   [-.141,.091,c.brass],[-.022,.089,c.shine],[.018,.055,c.brass]
  ],12);
  g.tube([X,3.804,Z],[-.65,3.804,s*.316],.031,.031,c.brass,7)
 }
}
// The red iron rims stop short of the ends of the ten wooden floats. Angle
// zero puts the first float at +X. At the bottom, forward drive pushes -X.
function rotor(w,c,s,p){
 const face=out(0,0,0,s);
 for(const h of [-.285,.285]){
  turned(w,face,[
   [h-.032,1.109,c.rust],[h-.032,1.196,c.red],[h-.016,1.217,c.clay],
   [h+.021,1.217,c.clay],[h+.04,1.196,c.honey],[h+.04,1.115,c.clay],
   [h+.022,1.098,c.red],[h-.023,1.098,c.rust]
  ],50,true)
 }
 for(let i=0;i<p.count;i++){
  const a=p.phase+i*T/p.count,U=cos(a),V=sin(a);
  const pt=(r,t,z)=>[r*U-t*V,r*V+t*U,s*z];
  // The outside bevel is a chord of the nominal 1.42 m swept circle.
  const R=p.radius;
  loft(w,[[1.133,.046,.278,c.rust],[1.237,.054,.319,c.red],
   [R-.021,.053,.319,c.clay],[sqrt(R*R-.031**2),.031,.305,mix(c.honey,c.clay,.55)]
  ].map(([r,t,d,col])=>[[-t,-d],[t,-d],[t,d],[-t,d]].map(([u,v])=>
   [...pt(r,u,v),tint(col,u>0?.83:1)])));
  for(const h of [-.285,.285]){
   loft(w,[[.158,.086,c.rust],[.301,.069,c.clay],[.895,.044,c.clay],
    [1.142,.068,c.red]].map(([r,b,col])=>series(8,t=>[
     ...pt(r,b*cos(t),h+.034*sin(t)),tint(col,.95+.147*sin(t))
    ])))
  }
  turned(w,out(1.161*U,1.161*V,s*.32,s),
   [[0,.049,c.rust],[.021,.04,c.brass],[.026,.027,c.shine]],8)
 }
 turned(w,face,[[-.424,.143,c.iron],[-.361,.146,c.lake],[-.332,.234,c.red],
  [-.269,.236,c.clay],[-.228,.18,c.rust],[.176,.18,c.red],[.232,.239,c.clay],
  [.30,.249,c.clay],[.343,.225,c.rust],[.359,.203,c.brass],
  [.391,.175,c.shine],[.411,.142,c.brass],[.428,.098,c.oak],
  [.454,.081,c.shine],[.462,.052,c.honey]],24)
}
function fender(g,c,s){
 const start=.266;
 // Narrow fixed splash guard. Its inside radius is 1.493, leaving the
 // whole paddle face and the contact arc at the waterline exposed.
 const section=[
  [1.494,1.398,c.teak],[1.494,2.301,c.oak],[1.509,2.336,c.shade],
  [1.562,2.345,c.cream],[1.611,2.339,c.glow],[1.622,2.315,c.brass],
  [1.636,2.304,c.deep],[1.644,2.263,c.jade],[1.644,1.406,c.pine]
 ];
 const arc=(a,r,z)=>[r*cos(a),AXLE+r*sin(a),s*z];
 loft(g,Array.from({length:43},(_,i)=>{
  const a=start+(PI-2*start)*i/42;
  return section.map(([r,z,col])=>[...arc(a,r,z),tint(col,.88+.151*sin(a)-.086*cos(a))])
 }));
 for(const e of SIDES){
  const X=e*1.525;
  // The knees are outside the swept circle even at maximum immersion.
  g.box(X,1.303,s*1.855,.162,.114,.935,c.cream);
  g.tube([e*1.716,1.146,s*1.39],[X,1.292,s*2.247],.061,.042,c.oak,8)
 }
 turned(g,out(0,AXLE,s*1.404,s),[[0,.284,c.deep],[.075,.263,c.pine],
  [.108,.198,c.brass],[.11,.168,c.iron]],24)
}
// A continuous bent handrail. The end returns are part of the same swept
// section, including across the centre line at the bow and stern.
function rail(g,c,path){
 for(const [h,r,col] of [[.183,.017,c.shade],[.631,.042,c.oak]]){
  loft(g,path.map(([x,z],i)=>{
   const p=path[max(0,i-1)],q=path[min(i+1,path.length-1)];
   const u=q[0]-p[0],v=q[1]-p[1],k=r/hypot(u,v);
   return series(8,a=>[x+v*k*cos(a),DECK+sheer(x)+h+r*sin(a),z-u*k*cos(a),
    mix(tint(col,.78),h>.5?c.honey:c.cream,.5+.5*sin(a))])
  }))
 }
 for(const [x,z,post,light] of path){
  if(!post)continue;
  const y=DECK+sheer(x);
  turned(g,up(x,y,z),[
   [-.043,.066,c.teak],[.034,.062,c.brass],[.075,.033,c.cream],
   [.532,.026,c.glow],[.581,.041,c.brass],[.63,.04,c.oak]
  ],8);
  if(light)lantern(g,c,x,y+.832,z)
 }
}
function lifering(g,c,s){
 const x=-3.79,y=1.738,z=s*1.472;
 // Four terracotta canvas bindings. Repeat the shared seam in the colour
 // data only, so each binding keeps a clean edge as the camera turns.
 for(let i=0;i<8;i++){
  const a0=(i>>1)*PI/2-.235+(i%2?.47:0),span=i%2?PI*.5-.47:.47;
  const color=i%2?c.glow:c.clay;
  g.patch(i%2?10:5,10,(u,v)=>{
   const a=a0+span*u,b=v*T,r=.326+.092*cos(b);
   return [x+r*cos(a),y+r*sin(a),z+s*.092*sin(b),
    tint(color,.882+.108*sin(b)+.163*sin(a)*cos(b))]
  })
 }
 for(const side of SIDES){
  const px=x+side*.275;
  g.tube([px,1.879,s*1.335],[px,1.906,s*1.455],.037,.033,c.brass,8)
 }
}
function promenade(g,c,a){
 const stern=[],bow=[];
 for(const [x,light] of [[-1.666],[-2.387],[-3.113],[-3.79],[-4.54,true]])
  stern.push([x,1.35,true,light]);
 for(const x of [1.666,2.604,3.552,4.49])bow.push([x,-1.35,true]);
 for(let i=1;i<=20;i++){
  const t=sin(PI*i/40);
  stern.push([-4.54-2.058*t,1.35*cos(PI*i/40),i===5||i===12||i===17]);
  bow.push([4.49+2.141*t,-1.35*(1-t**1.5)**.85,i===4||i===10||i===16,i===4])
 }
 const mirror=(path,n)=>path.slice(n,-1).reverse().map(([x,z,p,l])=>[x,-z,p,l]);
 rail(g,c,stern.concat(mirror(stern,0)));
 rail(g,c,bow.concat(mirror(bow,3)));
 rail(g,c,[[1.666,1.35,true],[2.274,1.35,true],[2.87,1.35,true]]);
 for(const s of SIDES)lifering(g,c,s);
 // The gangway has no chain or step above the floor.
 cabin(g,3.68,1.427,1.478,.082,.032,[
   [1.211,.011,c.teak],[1.243,0,c.brass],[1.25,.006,c.shine]
 ],3);
 for(const [x,y,z] of a.moor){
  // Half-round sponson receives the bitt beyond the rubbing strake.
  turned(g,up(x,y,z),[
   [-.397,.094,c.shade],[-.332,.158,c.cream],[-.273,.166,c.glow],
   [-.251,.155,c.oak],[-.231,.108,c.brass],[-.194,.076,c.deep],
   [.041,.076,c.pine],[.062,.123,c.iron],[.096,.128,c.brass],
   [.117,.098,c.shine]
  ],16)
 }
 // A teak seat tucked against the curved end of the saloon.
 for(const s of SIDES){
  g.box(-4.992,1.374,s*.566,.352,.264,.087,c.teak);
  g.box(-4.729,1.608,s*.566,.075,.689,.081,c.oak)
 }
 for(let i=0;i<3;i++){
  cabin(g,-5.182+.184*i,0,.17,1.574,.051,[
   [1.492,.012,c.teak],[1.532,0,c.oak],[1.565,.012,c.honey]
  ],3);
  g.box(-4.768,1.669+.134*i,0,.056,.109,1.563,c.honey)
 }
}
W.makeLakeSteamer=o=>W.finishScenery(W.shipAtLake(o));
W.shipAtLake=function*(o){
 const a=fittings(),c=colours(o);
 const part=(name,move=null)=>{
  const g=o.part('山湖轮渡 · '+name,false,move);
  g.onDeck=true;
  return g
 };
 hull(part('水线与柚木甲板'),c);yield;
 saloon(part('拱窗船厅'),c);yield;
 bridge(part('驾驶台与汽笛'),c,a);
 const deck=part('回廊与系船桩');
 promenade(deck,c,a);yield;
 for(const axis of a.paddles.axes){
  const side=sign(axis[2]);
  fender(deck,c,side);
  const wheel=part(side>0?'近岸舷轮':'外舷轮',n=>{
   n.setPosition(axis[0],axis[1],axis[2]);
   n.setRotationFromEuler(0,0,-(o.s.paddleAngle||0)*180/PI)
  });
  rotor(wheel,c,side,a.paddles)
 }
 return a
};
})(window.WindSpace);

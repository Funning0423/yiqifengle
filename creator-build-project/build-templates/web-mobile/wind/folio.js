/* Two leaves from the same negative. All distances are relative to
 * the crease at X=0. The bridge and the water meet all the way up
 * that crease. Move the cut-outs apart to make a paper theatre. */
(function(W){
'use strict';
const {Shape,tint,mix}=W;
const {sin,cos,PI,sqrt,max}=Math,turn=PI*2;
const {mount,flower}=W.breakfast;
const ink=0x294f57,porcelain=0xfff5d7,green=0x34756d,ochre=0xe6a044,coral=0xc95c42;
const width=2.076,height=1.384,water=-.218;
function vertical(g,src,x,y,z,w,d=w){
 const offset=g.positions.length/3,p=src.positions;
 for(let i=0;i<p.length;i+=3)g.positions.push(x+w*p[i],y-w*p[i+2],z+d*p[i+1]);
 for(const c of src.colors)g.colors.push(c);
 for(const i of src.indices)g.indices.push(offset+i)
}
function sparrow(open=false){
 const g=new Shape,src=new Shape;
 W.playhouseBird.body(src);if(!open)W.playhouseBird.wing(src);
 vertical(g,src,0,0,0,1);
 return g
}
function fan(g,x,y,z,r,d,c){
 g.tube([x,y,z-d],[x,y,z],r,r,c,20);
 g.ball(x,y,z,r,r,.027*r,c,14,6)
}
function base(side,frame=true){
 const g=new Shape(),x=(side-.5)*width;
 const w=width,h=height,l=x-w/2,r=x+w/2;
 if(frame){
  // The image itself fills the opening, flush with the paper. A
  // second face behind the dye was within a depth step on the line.
  // Keep the back at -.047; it is the bearing surface in the tray.
  const a=side?l:l-.053,b=side?r+.053:r;
  const low=-h/2-.129,high=h/2+.061,back=-.047;
  const band=(left,right,bottom,top,lo,hi=lo)=>{
   g.panel([left,bottom,0],[right,bottom,0],[right,top,0],[left,top,0],lo,hi)
  };
  band(a,b,low,-h/2,0xf8e6bd,0xfff3d9);
  band(a,b,h/2,high,0xfff3d9,0xffefc7);
  if(side)band(r,b,-h/2,h/2,0xfff3d9);
  else band(a,l,-h/2,h/2,0xfff3d9);
  const p=[[a,low],[b,low],[b,high],[a,high]];
  g.panel(...p.slice().reverse().map(q=>[...q,back]),0xd8b689,0xf9dfb4);
  for(let i=0;i<4;i++){
   const m=p[i],n=p[(i+1)%4];
   g.panel([...m,back],[...n,back],[...n,0],[...m,0],0xceae82,0xf5dcad)
  }
 }
 g.panel([l,water,0],[r,water,0],[r,h/2,0],[l,h/2,0],0xf2d8a8,0x85cad8);
 g.panel([l,-h/2,0],[r,-h/2,0],[r,water,0],[l,water,0],0x2c7890,0x81c1b7);
 for(let i=0;i<9;i++){
  const u=x+.689*sin(i*15.742+.699),v=water-.052-i*.038;
  g.box(u,v,.003,.12+.157*cos(i)**2,.008,.004,0xa7d1c0)
 }
 return g
}
function foothills(side){
 const g=new Shape(),l=(side-1)*width;
 for(let j=0;j<3;j++){
  const low=[0xb6d2d0,0x8bb9b7,0x45867e][j],high=[0x759fa6,0x5c8e93,0x85ad80][j];
  g.patch(56,2,(u,v)=>{
   const a=l+u*width;
   const n=.135*sin(3.647*a+2.343*j)+.038*sin(a*6.81-1.541*j)+.014*cos(a*21.6-1.58);
   const h=.29-.171*j+n+.094*cos(3.18*a+.47*j);
   return [a,water+(max(water+.041,h)-water)*v,.01*j,mix(low,high,v)]
  })
 }
 return g
}
function arches(side){
 const g=new Shape(),l=(side-1)*width;
 const step=width/3,r=step*.402,c=0xdab989;
 for(let i=0;i<3;i++){
  const x=l+(i+.5)*step;
  g.patch(22,4,(u,v,k,j)=>{
   const a=(u-.5)*2;
   const lower=.035+r*sqrt(max(0,1-a*a));
   return [x+a*r,j===0?lower:j===1?lower+.027:lower+.027+(.389-lower-.027)*(j-1)/3,.002,
    j===0?0x93715b:j===1?0xffdfa4:mix(c,0xffe5be,v)]
  });
  for(const d of [-1,1])g.box(x+d*(.5*step+r)/2,.079,.001,.5*step-r,.62,.004,d>0?0xb29472:c)
 }
 g.box(l+width*.5,.415,0,width,.054,.012,0xae7954);
 g.box(l+width*.5,.453,0,width,.028,.013,porcelain);
 if(side){
  for(let i=0;i<3;i++){
   const x=.413+.327*i,y=water+.047+.011*i;
   g.box(x,y+.136,.018,.321,.277,.013,[0xffe6ba,0xc1dbce,0xffefca][i]);
   const a=.183;
   g.panel([x-a,y+.239,.028],[x+a,y+.239,.028],[x+.019,y+.424,.028],[x-.022,y+.427,.028],coral,0xe08850);
   for(let d of [-1,1])g.box(x+.073*d,y+.119,.031,.053,.084,.008,ink)
  }
  g.box(.846,water+.032,.036,1.435,.077,.016,0x946143)
 }
 return g
}
function littleBoat(){
 const g=new Shape;
 const line=[[-.757,0],[-.628,-.136],[.483,-.131],[.619,-.105],[.796,.039]];
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i];
  g.panel([a,b,0],[c,d,0],[c,.073,0],[a,.073,0],0xe8bf85,porcelain)
 }
 g.box(0,.077,0,1.594,.041,.016,green);
 g.box(-.157,.219,0,.979,.263,.031,porcelain);
 g.box(-.181,.351,0,1.036,.066,.033,green);
 for(let i=0;i<6;i++){
  const x=-.541+.144*i;
  g.box(x,.198,.02,.093,.126,.008,ink);
  fan(g,x,.259,.024,.046,.005,ink)
 }
 g.box(.147,.439,0,.314,.143,.034,porcelain);
 g.box(.146,.461,.022,.252,.074,.019,ink);
 g.box(.143,.517,.006,.359,.052,.042,green);
 g.box(-.18,.468,0,.114,.224,.037,ochre);
 g.box(-.18,.592,0,.144,.054,.043,ink);
 flower(g,.438,.164,.018,.099,porcelain,ochre,.123,1.47,7);
 return g
}
function paddle(){
 const g=new Shape;
 // A turned rim. The camera crosses the seam when this little cut-out
 // fills the lens. Joining twelve separate rods left a notch per spoke.
 const bands=[[.144,-.006,.64],[.144,.008,.79],[.149,.016,.92],
  [.158,.019,1.09],[.174,.019,1],[.181,.015,.91],[.185,.006,.72],
  [.185,-.008,.66],[.144,-.006,.64]];
 g.patch(48,bands.length-1,(u,v,i,j)=>{
  const a=u*turn,[r,z,l]=bands[j];
  return [r*cos(a),r*sin(a),z,tint(coral,l*(.966+.085*sin(a-.5)))]
 });
 for(let i=0;i<12;i++){
  const a=i*turn/12;
  g.tube([0,0,0],[.151*cos(a),.151*sin(a),0],.012,.0097,coral,6)
 }
 fan(g,0,0,.024,.046,.038,ink);
 g.ball(0,0,.025,.021,.021,.007,ochre,12,6);
 return g
}
const ship=[-.982,-.293,.121],wheel=[-.014,.036,.057],perch=[1.269,.047,.122];
function leaf(side,frame=true,closed=true){
 const g=base(side,frame);
 mount(g,foothills(side),0,0,.009,1);
 mount(g,arches(side),0,0,.041,1);
 if(closed){
  if(side)mount(g,sparrow(),...perch,.674);
  else{
   mount(g,littleBoat(),...ship,1);
   mount(g,paddle(),...ship.map((x,i)=>x+wheel[i]),1)
  }
 }
 return g
}
function centred(side,frame=true,closed=true){
 const g=new Shape;
 mount(g,leaf(side,frame,closed),(.5-side)*width,0,0,1);return g
}
// Four depths share a full-width scored hinge along the lower edge.
// A tuck follows the front leaf and never extends past the apron.
const levels=[0,.312,.701,1.106],foot=-.821;
function fold(u){
 const {ease}=W.breakfast;
 const phase=ease(.074,.973,u),a=PI*.5*phase;
 // The first crease actually leaves a shadow gap between the pages.
 const tilt=-.257*sin(PI*phase),c=cos(tilt),s=sin(tilt);
 const point=(layer,x,y,z)=>{
  const dz=z+levels[layer]*sin(a);
  return [x,(y-foot)*c-dz*s+foot,(y-foot)*s+dz*c]
 };
 const planes=levels.map((l,i)=>point(i,0,0,0));
 const table=point(0,0,foot,0),nose=point(3,0,foot,0);
 return {planes,table,nose,tilt,point,reach:levels[3]*sin(a)}
}
W.contactBook=Object.freeze({levels,foot,fold,width,height,base,foothills,arches,ship,wheel,perch,vertical,
 littleBoat,paddle,sparrow,leaf,centred});
})(window.WindSpace);

/* Little things from the lake studio. Six solid profiles; the same meshes
   are used for the goals, so the lens, peg and iris read at thumb size. */
(function(W){
'use strict';
const {PI,cos,sin,hypot,pow,min,max,abs}=Math,T=PI*2;
const {mix,smooth,tint}=W;
const ivy=0x346855,cream=0xffefd0,ink=0x213342,walnut=0x683c2c,brass=0xd6913e;
const reflect=(shade,mid,high,shine=.16)=>(x,y,z)=>{
 const l=(-.477*x+.688*y-.51*z)/(hypot(x,y,z)||1);
 const c=mix(mix(shade,mid,smooth(.48+.82*l)),high,smooth((l-.36)*1.49));
 return mix(c,0xfff6cd,shine*pow(max(0,l),31))
};
const lens=reflect(0x082434,0x174362,0x4f9caa,.28);
const lacquer=reflect(0x203740,0x427366,0x82bb97);
const glint=(g,x,y,z,r)=>g.ball(x,y,z,r,r*.219,r*.73,0xfffcde,11,5);
function slab(g,x,y,z,w,h,d,r,bottom,top,angle=0){
 const xs=w*.5-r,zs=d*.5-r,m=cos(angle),n=sin(angle);
 const rim=[[0,0,.61],[1,0,.69],[1,.656,.79],[.919,.889,1],[.75,1,1.026],[0,1,1]];
 g.patch(24,5,(u,v,i,j)=>{
  const k=i===24?0:min(3,Math.floor(i/6)),a=k*PI/2+(i===24?0:i-6*k)*PI/10;
  const [q,p,s]=rim[j];
  const outside=j===0||j===5?0:1;
  const X=outside*(k===1||k===2?-xs:xs)+q*r*cos(a),Z=outside*(k>1?-zs:zs)+q*r*sin(a);
  return [x+m*X+n*Z,y+p*h,z+m*Z-n*X,tint(mix(bottom,top,p),s*(1-.099*X-.08*Z))]
 })
}
function camera(g){
 const honey=0xe0a158;
 slab(g,0,0,.027,.797,.174,.521,.084,0x633526,0xcc8345);
 slab(g,0,.124,.027,.788,.094,.463,.066,walnut,0xc6803b);
 slab(g,0,.068,-.221,.318,.131,.217,.038,0x45362b,honey);
 g.box(0,.18,-.282,.159,.052,.096,ink);
 g.turned(-.297,.135,-.209,[[.052,0,walnut],[.058,.051,brass],[.049,.08,0xffce69],[0,.08,0xffcc6d]],12);
 slab(g,.302,.2,-.12,.105,.042,.081,.018,walnut,cream);
 const f=0x323942;
 g.turned(-.014,.198,.044,[[.22,0,walnut],[.222,.056,0x76412a],[.194,.077,brass],
 [.205,.117,0xffde8f],[.174,.122,0x985931],[.154,.112,ink],[.166,.176,f],[.138,.201,0x725b43],[.136,.211,cream],[.117,.206,ink],[.115,.156,ink]],26);
 g.ball(-.014,.383,.044,.116,.036,.116,lens,23,7);
 glint(g,-.054,.42,-.015,.026)
}
function release(g){
 // A folded rubber loop and a wide thumb button. The pear-shaped bulb
 // neck and nickel ferrule meet at exactly the same point.
 const rubber=reflect(0x9f4b1d,0xe9931d,0xffd657,.18);
 const turn=-.762,c=cos(turn),s=sin(turn);
 const at=(x,y,z)=>[.13+x*c-z*s,y,.124+x*s+z*c];
 const tail=at(0,.164,-.35);
 const ctrl=[tail,[tail[0]-.154,.135,-.447],[-.408,.087,-.326],[-.284,.094,.041]];
 const point=t=>tail.map((v,i)=>v*(1-t)**3+ctrl[1][i]*3*t*(1-t)**2+ctrl[2][i]*3*t*t*(1-t)+ctrl[3][i]*t*t*t);
 for(let j=0;j<16;j++)g.tube(point(j/16),point((j+1)/16),.029,.029,0x59443b,9);
 g.tube(point(1),[-.228,.105,.216],.046,.046,walnut,12);
 for(const [u,v,r,b,k] of [[.047,.092,.069,.069,brass],[.181,.223,.088,.09,ink],[.223,.263,.074,.069,brass]]){
  g.tube([-.299+.341*u,.101,u],[-.299+.341*v,.101,v],r,b,k,12)
 }
 g.ball(-.208,.101,.26,.066,.075,.051,0xe5a856,10,5);
 const ring=[[-.231,.081],[-.166,.156],[-.145,.164],[-.122,.208],[-.063,.241],[.024,.253],[.119,.232],[.193,.178],[.239,.126],[.255,.066],[.26,.003]];
 g.patch(24,ring.length-1,(u,v,i,j)=>{
  const a=T*u,x=cos(a),y=sin(a),[z,r]=ring[j],l=(z-.028)/.272;
  const band=(j===2||j===3)?.881:1;
  const p=at(r*x,.186+.704*y*r+.039*z,z);
  return [...p,tint(rubber(x*c-l*s,y,l*c+x*s),band)]
 });
 for(const [u,v,r,k] of [[-.363,-.318,.077,ink],[-.318,-.242,.085,brass],[-.254,-.206,.095,walnut],[-.215,-.186,.108,brass]]){
  g.tube(at(0,.166,u),at(0,.17,v),r,r,k,14)
 }
}
function safeLamp(g){
 // A dim safelight in a bent steel guard. The glass has a separate
 // warm core behind a pair of slim painted ribs.
 const enamel=0xb73827,glaze=0xe75b42,metal=0x6d3328,amber=reflect(0x8c1f1a,0xe8521c,0xffc448,0);
 g.patch(18,7,(u,v)=>{
  const a=.05+u*(PI-.1),b=T*v,r=.154+.024*cos(b);
  return [r*cos(a),.143+.026*sin(b),-.224-r*sin(a),tint(metal,.811+.21*sin(b))]
 });
 slab(g,0,.002,.315,.561,.152,.148,.063,0x732b28,enamel);
 slab(g,0,.087,.269,.453,.136,.099,.039,walnut,glaze);
 slab(g,0,.023,-.199,.495,.148,.162,.055,metal,enamel);
 slab(g,0,.107,-.237,.237,.114,.094,.051,metal,glaze);
 slab(g,0,.013,.034,.319,.105,.487,.046,enamel,0xd0684b);
 g.patch(23,12,(u,v)=>{
  const a=T*u,x=cos(a),y=sin(a),r=.114+.071*pow(sin(PI*v),.656);
  const light=amber(x,y,v-.5);
  return [x*r,.147+.787*y*r,v*.421-.176,mix(light,0xffc768,.77*pow(max(0,y),4)*sin(PI*v))]
 });
 for(const d of [-1,1]){
  const x=d*.207;
  g.tube([x,.11,-.208],[x,.141,.316],.027,.033,enamel,10);
  g.ball(x,.138,-.19,.037,.04,.036,brass,9,5)
 }
 slab(g,0,.192,-.146,.495,.05,.091,.041,metal,glaze);
 slab(g,0,.2,.227,.448,.05,.072,.023,0xb5382c,glaze)
}
function clip(g){
 const blue=0x498bcc;
 const wood=0x1c436e,light=0x78b4e7;
 for(const d of [-1,1]){
  const x=d*.088,z=.059,a=-d*.27;
  slab(g,x,.019,z,.164,.18,.665,.051,wood,blue,a);
  slab(g,x+d*.008,.162,z-.014,.141,.046,.594,.033,0x3d81bd,light,a);
  slab(g,d*.174,0,-.269,.223,.208,.251,.065,0x224267,blue,a);
  g.tube([d*.262,.172,-.31],[d*.206,.196,-.144],.014,.013,light,6);
  slab(g,d*.064,.004,.308,.128,.193,.146,.036,0x285791,0x467eb9)
 }
 g.turned(0,.162,.025,[[.119,0,0x25425c],[.121,.066,0x774523],[.112,.099,0xeabc71],[.071,.107,cream],[.052,.066,walnut],[.044,.021,ink],[.003,.02,ink]],18);
}
function daisy(g){
 const petal=reflect(0x9f997e,0xf4eed2,0xfffced,0);
 const green=reflect(0x2d6040,0x6b9938,0xb0cd54);
 g.ball(.141,.059,.172,.214,.059,.17,green);
 g.ball(-.16,.064,.123,.224,.064,.129,green,12,6);
 for(let j=0;j<7;j++){
  const a=T*j/7-.278,co=cos(a),si=sin(a);
  g.patch(12,8,(u,v)=>{
   const n=T*u,m=PI*(v-.5),x=cos(n)*cos(m),z=sin(n)*cos(m),y=sin(m),s=.212+.177*x-.014*z*z;
   return [co*s-.108*z*si,.165+.076*y+.036*x*x+.021*x,si*s+.108*z*co,petal(x*co-z*si,y,z*co+x*si)]
  })
 }
 g.ball(0,.235,0,.148,.082,.152,reflect(0xb66414,0xf7b425,0xffda49,.18),17,9)
}
function glass(g){
 const a=-.134,z=-.109;
 g.tube([.029,.081,.022],[.358,.071,.33],.061,.067,ivy,15);
 g.ball(.332,.078,.303,.074,.074,.074,lacquer,15,10);
 g.tube([.086,.083,.066],[.136,.079,.124],.081,.082,brass,12);
 g.turned(a,.002,z,[[.184,0,0x183639],[.256,.012,ivy],[.268,.041,0x245a58],[.265,.125,0x307061],[.237,.157,0x6db89e],[.195,.155,0x275c55],[.189,.132,0xffd37c],[.18,.076,0x244363]],32);
 const aqua=reflect(0x297079,0x4fa8ab,0xb8e8db,.26);
 g.ball(a,.077,z,.202,.065,.206,aqua,22,11);
 g.patch(15,1,(u,v)=>{
  const r=.129+.027*v*sin(PI*u),b=PI*(1.054+.507*u);
  return [a+r*cos(b),.132-.013*v,z+r*sin(b),0xfffbce]
 });
 glint(g,a+.107,.126,z+.08,.023)
}
const pieces=[camera,release,safeLamp,clip,daisy,glass];
W.registerTokens('darkroom',['木相机','快门球','红灯','蓝夹子','小雏菊','放大镜'],(g,k)=>pieces[k](g));
})(window.WindSpace);

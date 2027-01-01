/* Six little lives around the rim of the spring. The white crockery,
 * warm petals and small blue shadows echo the travertine underfoot. */
(function(W){
'use strict';
const {glaze,mix,tint,smooth}=W;
const {PI,cos,sin,sqrt,max,min,pow}=Math,T=2*PI;
const water=glaze(0x307db1,0x74cbd7,0x224772,.41);
const day=glaze(0xffb735,0xffe398,0xb36126,.32);
const leaf=glaze(0x4e9c52,0x9fcb66,0x235a45,.18);
const white=glaze(0xe2f1ee,0xffffff,0x77839e,.21);
const nectar=glaze(0xe85539,0xff9581,0x9b2731,.26);
const ink=0x28364a,cream=0xffefcf;
function blossom(g){
 for(let j=0;j<5;j++){
  const a=j*T/5-PI*.5,c=cos(a),s=sin(a);
  g.patch(18,11,(u,v)=>{
   const k=T*u,b=(v-.5)*PI,d=cos(b),w=.146*(1+.455*sin(b));
   const dx=.221*d*cos(k),dz=sin(b)*w;
   const x=c*(.186+dx)+s*dz,z=s*(.186+dx)-c*dz,h=sin(k)*.083*d;
   return [x,.103+h+.039*(1-d*cos(k)),z,nectar(c*d*cos(k)+s*sin(b),d*sin(k),s*d*cos(k)-c*sin(b))]
  })
 }
 g.ball(0,.272,0,.117,.085,.117,day,16,8);
 for(let i=0;i<5;i++){
  const a=i*T/5;
  g.ball(.137*cos(a),.307,.137*sin(a),.02,.018,.019,cream,9,5)
 }
}
function fish(g){
 const fin=0x2079a3;
 // Shallow V at the tail. One cream flash marks the gill cover.
 g.patch(20,11,(u,v)=>{
  const a=T*u,d=cos(a),h=sin(a),w=sqrt(v);
  return [.152+.235*v-.082*v*h*h,.144+h*.074*w,.188*w*d,water(.3,h,d)]
 });
 g.ball(.016,.047,.14,.107,.046,.115,fin,14,7);
 g.ball(.016,.047,-.139,.107,.046,.113,fin,14,7);
 g.patch(28,17,(u,v,i,j)=>{
  const b=(v-.5)*PI,a=T*u,s=sin(b),h=cos(b)*sin(a),d=cos(b)*cos(a);
  const k=1-.323*s;
  return [-.052+.333*s,.144+.137*h*k,.207*d*k,j===7||j===8?tint(cream,.91+.128*h):water(s,h,d)]
 });
 g.ball(-.233,.273,-.032,.038,.029,.038,ink,10,7);
 g.ball(-.245,.298,-.044,.012,.008,.012,cream,8,5)
}
function floss(g){
 g.tube([-.045,.102,-.132],[.133,.043,.391],.025,.032,0x3b7942,10);
 g.ball(.014,.117,.238,.098,.051,.048,leaf,14,7);
 g.ball(-.037,.147,-.086,.251,.148,.247,white,22,12);
 for(let i=0;i<10;i++){
  const a=T*i/10,k=.231+.018*sin(i*7);
  g.ball(-.037+cos(a)*k,.131,-.086+sin(a)*k,.097,.094,.094,white,13,7)
 }
 g.ball(-.037,.296,-.086,.073,.032,.073,day,14,9)
}
function dipper(g){
 // Open mouth and thick lip. The handle is socketed under the lip.
 g.tube([.057,.151,-.055],[.318,.154,-.374],.048,.056,0xc37124,12);
 g.ball(.316,.146,-.374,.061,.06,.061,day,12,8);
 g.turned(-.081,.007,.104,[[.019,0,0xa34f21],[.159,.004,0xc26a29],[.237,.038,0xe18c22],[.271,.104,0xffb425],
  [.269,.181,0xffc949],[.255,.206,0xffe579],[.226,.213,0xffeb99],
  [.216,.19,0xf2a333],[.186,.092,0xbf6727],[.096,.054,0xe08322],[0,.054,0xfda326]],29)
}
function lotus(g){
 // A wedge of open water between two rolled edges.
 const start=.314,range=T-.853;
 const point=(a,t,d)=>{
  const l=.374*(1+.063*sin(3*a)+.029*sin(8*a));
  const y=.046+.137*t*t+.047*sin(3*a-.594)*t;
  return [cos(a)*t*l,y+d,sin(a)*t*l]
 };
 for(let j=0;j<2;j++){
  g.patch(40,9,(u,v)=>{
   const a=start+range*u;
   return [...point(a,v,j?.048:0),j?leaf(cos(a)*v,.591+.084*sin(6*a),sin(a)*v):0x286847]
  });
  g.patch(11,1,(u,v)=>[...point(start+range*j,u,v*.048),0x87bb57])
 }
 g.patch(40,2,(u,v)=>[...point(start+range*u,1,v*.048),v?0x8ec454:0x317342]);
 g.ball(-.073,.153,-.084,.072,.069,.083,glaze(0x72caba,0xecf9e2,0x358665,.73),17,9);
 g.ball(-.099,.208,-.111,.021,.018,.021,0xfffee9,10,5)
}
function snail(g){
 const lilac=glaze(0x926fae,0xcfabd8,0x523b68,.22);
 g.ball(0,.106,.192,.376,.097,.097,0xd89149,19,8);
 g.ball(-.294,.133,.124,.097,.086,.139,day,14,9);
 for(const d of [-1,1]){
  const p=[-.294+.08*d,.134,-.116-.023*d];
  g.tube([-.291+.019*d,.138,.086],p,.016,.012,0xa95f2e,7);
  g.ball(...p,.034,.039,.034,ink,12,7)
 }
 g.ball(.071,.142,-.041,.267,.14,.239,lilac,23,13);
 g.patch(37,8,(u,v)=>{
  const a=u*T*1.218+2.219,b=T*v,p=.147*(1-u)+.012;
  const rise=.142+.14*sqrt(max(0,1-(p/.246)**2));
  return [.071+cos(a)*(p+.018*cos(b)),rise+.018*sin(b),-.041+sin(a)*(p+.018*cos(b)),0x684879]
 })
}
const figures=[blossom,fish,floss,dipper,lotus,snail];
W.springProps=Object.freeze({floss,lotus,fish,blossom});
W.registerTokens('springsteps',['石榴花','溪鱼','绒球','泉水瓢','露珠荷叶','小蜗牛'],(g,k)=>figures[k](g));
})(window.WindSpace);

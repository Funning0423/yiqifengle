/* Six finds from the coral shallows. One opaque sculpture per token.
 * +Y is height; -Z points to the horizon on both the board and the counter.
 */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,abs,max,min,pow}=Math,T=2*PI;
const {mix,smooth,clip}=W;
function wash(body,sun,shade){
 return (x,y,z)=>{
  const d=-.448*x+.762*y-.437*z;
  const c=mix(shade,body,smooth((d+.627)*.962));
  return mix(c,sun,.782*smooth((d-.367)*1.582))
 }
}
const coral=wash(0xe54640,0xff9573,0x993244);
const gold=wash(0xf3b135,0xffea84,0xb4652e);
const jade=wash(0x168854,0x89d452,0x105143);
const blue=wash(0x395dcc,0x89cafd,0x233477);
const violet=wash(0x844aca,0xd6a5ef,0x482770);
const cream=wash(0xfff5db,0xfffef5,0x8b9fb9);

// Five broad rounded flutes. The top and the underside meet on the
// same scalloped contour; two low lobes form the hinge at the foot.
function scallop(g){
 for(const side of [1,-1])g.patch(50,side===1?12:5,(u,v)=>{
  const a=(u-.5)*2.54,fan=sin(PI*u),fold=abs(sin(5*PI*u));
  const r=v*(.544+.049*fan+.074*fold**1.19);
  const x=sin(a)*(.72*r+.047*sin(PI*v)),z=.279-r*cos(a);
  const dome=pow(max(0,sin(PI*v)*fan),.512);
  const y=.128+.047*v+dome*(side===1?.137+.078*fold:-.131);
  const c=coral(x*2.24,.39+.438*dome+.17*fold,.72-1.56*v);
  const lip=.34*smooth((v-.864)*7.36);
  const red=mix(0xb6313a,c,.397+.603*fold);
  return [x,y,z,side===1?mix(red,0xffb18c,lip):mix(0x973046,0xd84849,v*.82)]
 });
 for(const s of [-1,1])g.ball(.072*s,.145,.242,.094,.061,.074,coral,12,6);
 W.carving.rotate(g,-.091)
}

function turtle(g){
 const fin=wash(0x47b97e,0xabe685,0x196b59);
 for(const s of [-1,1]){
  // The front flippers paddle back from the neck. The shorter pair
  // fold behind the shell, leaving an open notch on either side.
  g.patch(12,11,(u,v)=>{
   const a=T*u,f=sin(PI*v)**.602,b=f*cos(a),l=f*sin(a);
   return [s*(.123+.307*v),.144+.02*v+.066*l,
    -.112+.238*v**1.72+.097*b,fin(s*(v-.23),sin(a),cos(a))]
  });
  g.patch(10,7,(u,v)=>{
   const a=T*u,f=sin(PI*v)**.493;
   return [s*(.074+.142*v+.071*f*cos(a)),.112+.044*f*sin(a),
    .186+.185*v,fin(s*cos(a),sin(a),v)]
  })
 }
 g.ball(0,.177,-.267,.128,.121,.132,fin,18,10);
 for(const s of [-1,1])W.carving.eye(g,s*.063,.274,-.298,.028);
 // A single domed shield and a continuous pale jade roll. Broad facets
 // replace fine drawn scutes at the scale of a bell or objective.
 g.patch(30,17,(u,v)=>{
  const a=T*u,b=PI*(v-.5),r=cos(b),x=r*cos(a),z=r*sin(a);
  const ridge=.5+.5*cos(6*a),p=sin(b);
  const c=jade(x,p,z);
  const hex=1-.072*cos(6*a);
  const lozenge=1-smooth((r*hex-.487)*21);
  const cap=mix(mix(c,0x146642,.429*(1-ridge)*r*smooth((p-.16)*3)),0x166446,lozenge*.773);
  return [.237*x,.209+.198*p+.031*ridge*r*r*max(0,p),.045+.272*z,
    mix(cap,0xa5db72,smooth(1-abs(p-.266)*4.15)*(.86-.111*x))]
 });
 W.carving.rotate(g,.096)
}

function straw(g){
 // A gently waved brim rolls into a raised crown. The hatband follows
 // the taper, so a little of the coral is visible even from overhead.
 const rows=[
  [0,.068,0xaf6124],[.274,.053,0xba702a],[.375,.079,0xd08a2e],
  [.398,.099,0xeeb347],[.397,.121,0xffd661],[.373,.14,0xfed369],
  [.281,.151,0xf8b539],[.241,.157,0xd9902d],[.239,.186,0xf0aa33],
  [.241,.193,0x952127],[.238,.241,0xd43330],[.182,.285,0xf44f3f],
  [.179,.289,0xce791b],[.177,.362,0xffbd40],[.17,.399,0xffcd4a],
  [.147,.416,0xffe683],[.078,.416,0xffd461],[0,.407,0xf6b143]
 ];
 g.patch(30,rows.length-1,(u,v,i,j)=>{
  const a=T*u,[r,y,c]=rows[j],up=smooth((y-.144)*3.76);
  const wave=(.066*sin(2*a+.31)-.051*cos(a))*(r/.398)**3;
  const edge=mix(c,0x91442a,clip(.128+.179*cos(a)+.13*sin(a)));
  const warm=mix(edge,0xfff4b9,.157*clip(.64-.716*cos(a)-.49*sin(a)));
  return [r*cos(a)*1.056-.04*up,y+wave,r*sin(a)*(.891+.112*up)-.136*up,warm]
 });
 // One folded bow rests in the shadow of the crown.
 for(let s of [-1,1])g.ball(.104+.051*s,.221,.142,.071,.041,.047,0xc23833,10,6);
 g.ball(.104,.251,.146,.038,.036,.041,0xfe7650,8,5);
 W.carving.rotate(g,-.117)
}

function whale(g){
 // A broad, left-facing head and the lifted fork of the tail fit into a
 // single curved silhouette. The pale belly rolls under the blue cheek.
 const rows=[
  [-.41,.197,.036,0,0],[-.405,.201,.046,.112,.088],
  [-.379,.209,.043,.182,.143],[-.334,.216,.044,.228,.167],
  [-.266,.216,.047,.259,.188],[-.174,.214,.048,.266,.21],
  [-.084,.204,.062,.234,.191],[.002,.196,.082,.192,.167],
  [.083,.167,.093,.139,.123],[.161,.152,.068,.091,.081],
  [.205,.151,.009,.062,.057],[.226,.168,-.077,.05,.053],
  [.218,.18,-.149,.036,.036],[.219,.166,-.189,0,0]
 ];
 g.patch(24,rows.length-1,(u,v,i,j)=>{
  const [x,y,z,w,h]=rows[j],a=T*u,b=cos(a),d=sin(a);
  const belly=smooth((b-.416)*4.27)*(1-smooth((v-.49)*2.51));
  const c=blue(2*v-1,d,b);
  return [x,y+h*d,z+w*b,mix(c,0xd3f5ff,belly*(.785+.17*d))]
 });
 const fluke=wash(0x354bb6,0x719aea,0x233874);
 for(const s of [-1,1])g.patch(12,10,(u,v)=>{
  const a=T*u,f=sin(PI*v)**.682*(1-.28*v),w=f*cos(a)*.088;
  return [.221+.036*v+s*.17*v-w*.396,.183+.113*v+.058*f*sin(a),
   -.112-.166*v+s*.012*v+w*(.89+.24*v),fluke(s*v,sin(a),cos(a))]
 });
 g.patch(12,9,(u,v)=>{
  const a=T*u,r=sin(PI*v)**.628;
  return [-.048+.162*v+.055*r*cos(a),.334-.115*v+.045*r*sin(a),
   .121+.192*v-.05*r*cos(a),fluke(cos(a),sin(a),v)]
 });
 W.carving.eye(g,-.252,.4,.085,.039)
}

function boat(g){
 const wood=wash(0xc17436,0xf9b460,0x894432);
 const hull=[
  [0,.329,.104,0],[.181,.321,.111,.058],[.26,.289,.119,.091],
  [.327,.232,.121,.113],[.373,.173,.143,.109],[.384,.151,.157,.09],
  [.375,.133,.169,.054],[.339,.128,.181,.021],[0,.129,.185,0]
 ];
 // Wide caramel gunwale, arched ends and a closed, shaded keel.
 g.patch(28,hull.length-1,(u,v,i,j)=>{
  const a=T*u,[w,z,y,d]=hull[j],X=cos(a),Y=sin(a);
  const bend=.041*pow(abs(X)*w/.384,3);
  return [w*X,y+d*Y-.34*bend,z-bend,
   j<2?0x874531:wood(X,Y,1-2*v)]
 });
 g.tube([-.046,.172,.216],[-.046,.337,-.343],.023,.017,0x965d31,9);
 // Full sails with a convex windward face. The two off-white triangles
 // meet at the mast but have different heights and cool foot shadows.
 for(const s of [-1,1]){
  const w=s===1?.352:.262,top=s===1?-.325:-.216;
  const sail=[[0,0],[.094,.083],[.31,.267],[.557,.538],[.811,.819],
   [.947,.995],[.985,1],[1,.869],[1.012,.419],[1.012,0]];
  g.patch(20,sail.length-1,(u,v,i,j)=>{
   const [t,d]=sail[j],a=T*u,X=cos(a),Y=sin(a),side=(X+1)*.5;
   const h=.32-.107*t+.044*sin(PI*t);
   const c=cream(s*X,Y,.978*t-.27);
   return [-.046+s*(.015+w*d*side),h+.114*d*Y,
    top+(.128-top)*t+.043*d*sin(PI*side),mix(c,0x92b7c6,
      (s<0?.135:.018)+.247*smooth((t-.917)*10))]
  })
 }
 W.carving.rotate(g,-.061)
}

function kite(g){
 // Padded spar edges and four gently inflated panels. A single bow at
 // the end of the short cord remains a distinct yellow fleck from afar.
 const corners=[[0,-.389],[.334,-.139],[0,.218],[-.334,-.139]];
 const hub=-.113;
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[X,Z]=corners[(i+1)%4];
  const dye=[0x9559d1,0x7746bb,0x9358ca,0xbe88e2][i];
  g.patch(8,8,(u,t)=>{
   const f=sin(PI*u)*sin(PI*t),r=t*(1+.043*sin(PI*u));
   const x1=(x+(X-x)*u)*r,z1=hub+(z+(Z-z)*u-hub)*r;
   const c=mix(0x593087,dye,clip(.493+.507*(1-t*t)+.342*f));
   return [x1,.133+.17*(1-t)+.054*f,z1,mix(c,0xf6c1fc,.209*f)]
  });
  g.patch(8,3,(u,t)=>{
   const r=t*(1+.043*sin(PI*u)),X1=x+(X-x)*u,Z1=z+(Z-z)*u;
   return [r*X1,.027+.106*t*t,hub+(Z1-hub)*r,violet(X1,-1,Z1)]
  })
 }
 g.tube([0,.134,.199],[-.052,.132,.308],.021,.018,0x704197,9);
 for(const s of [-1,1])g.patch(12,6,(u,v)=>{
  const a=T*u,r=(.029+.065*v)*min(1,4.5*(1-v))**.43;
  return [-.052+s*.128*v,.142+.018*v+.718*r*sin(a),
   .304-.047*s*v+r*cos(a),gold(s*v,sin(a),cos(a))]
 });
 g.ball(-.052,.149,.304,.042,.038,.044,coral,10,6);
 W.carving.rotate(g,.192)
}

const forms=[scallop,turtle,straw,whale,boat,kite];
W.registerTokens('atoll',['红贝壳','小海龟','太阳帽','小蓝鲸','白帆船','紫风筝'],(g,k)=>forms[k](g));
})(window.WindSpace);

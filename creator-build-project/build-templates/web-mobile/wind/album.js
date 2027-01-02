/* A folding book for the last library stop. The cover, sheets, cut-paper
 * islands and landmarks all share the current Creator camera. Nothing is
 * copied from the framebuffer or read from real save data. */
(function(W){
 'use strict';
 const {Shape,tint,mix,smooth,clip}=W,{sin,cos,PI,min}=Math,T=2*PI;
 const ink=0x134653,sea=0x31bbbf,foam=0xfcf7db,sand=0xffda82,grassy=0x82be54,rose=0xe8492d,sky=0x6fcae9,wood=0x9e542e;
 const names=['风车和灯塔','云中花园和小桥','雪山和极光','运河和柑橘图书室','海风双铃和萤川灯船','岩谷气球和盐湖火烈鸟'];
 function folio(){
  const g=new Shape();
  // The spine is lower than the centre of the page. A narrow, rolled
  // fore-edge throws the last little sliver of sea-green binding into view.
  for(let s of [-1,1]){
   g.box(.448*s,-.058,0,.894,.052,.998,0x23616a);
   g.box(.452*s,-.032,0,.88,.016,.99,0xd49642);
   for(let j=0;j<4;j++){
    let w=.842+.004*(j===1),h=.95-j*.005;
    g.box(s*(w*.5+.018),-.018+j*.014,0,w,.015,h,[0xd4a66b,0xffd799,0xd7a366,0xffecb1][j]);
   }
   g.patch(18,3,(u,v)=>{
    const c=sin(PI*u),x=s*(u*.845+.007),y=.031+.029*c+.007*u;
    return [x,y,(v-.5)*.947,mix(0xe2c188,0xffefc4,min(1,u*12)*(1-.18*v))]
   });
   g.patch(18,1,(u,v)=>[s*(u*.845+.007),.011+v*(.02+.029*sin(PI*u)+.007*u),.474,
       mix(0xd19e5c,0xffdea6,v)]);
  }
  g.tube([0,-.037,-.502],[0,-.037,.504],.06,.06,0x204553,14);
  for(let z of [-.33,-.17,0,.17,.33])g.tube([-.024,.035,z],[.024,.035,z],.006,.006,0xbd8e4f);
  g.box(-.243,-.016,.487,.104,.013,.279,rose,-.115);
  g.box(-.253,-.008,.577,.108,.006,.021,0xffbc3c,-.115);
  return g
 }
 // The miniature at the bottom of a letter has to read at 44 px. The
 // full panorama uses the broad, pale spreads above for its moving scenery.
 function pocketBook(){
  const g=new Shape(),cover=0x135666,cloth=0x20868c;
  // Bow the page edges with the spine so that the two sides still read
  // as an open book when the camera looks almost straight down.
  for(const s of [-1,1]){
   const p=(u,v,h=0,bc=false)=>{
    const curl=sin(u*PI),roll=sin(u*PI*.82);
    return [s*((bc?.98:.777)*u+(bc?.006:.045)),h+(bc?.074:.14)*curl+.063*u,
            (v-.5)*(bc?1.31:1.08)-roll*.127+.055]
   };
   const wrap=(hi,lo,top,edge,bc)=>{
    g.patch(16,3,(u,v)=>[...p(u,v,hi,bc),top(u,v)]);
    for(const end of [0,1])g.patch(16,1,(u,k)=>[...p(u,end,lo+k*(hi-lo),bc),tint(edge,.78+.22*k)]);
    g.patch(2,1,(v,k)=>[...p(1,v,lo+k*(hi-lo),bc),tint(edge,.74+.25*k)]);
   };
   wrap(-.025,-.15,(u,v)=>mix(cloth,cover,v*.83+.16*(1-u)),ink,true);
   wrap(.098,-.029,(u,v)=>mix(0xb37f43,0xefbd6a,u),0xc18849,false);
   wrap(.165,.101,(u,v)=>mix(0xe7b56c,0xffeca9,min(1,u*3)),0xffc15f,false);
   g.patch(16,3,(u,v)=>[...p(u,v,.177+.021*sin(PI*u)),mix(0xd8b07d,0xfff7d3,min(1,u*5)*(1-.11*v))]);
   // A few short strokes of ink in relief. No type shrunk to fit.
   for(let i=0;i<3;i++)g.patch(10,1,(u,v)=>{
    const a=.17+u*(i===2?.41:.633);
    return [...p(a,.269+.187*i+.052*v,.208+.021*sin(PI*a)),i===0?0x4c7771:0xaf8c62]
   });
  }
  g.tube([0,.009,-.61],[0,.009,.716],.092,.092,0x104453,12);
  g.patch(2,8,(u,v)=>[.254+.205*u+.029*v,.25-.225*v*v,.452+.451*v-.116*sin(PI*u)*v**6,
    mix(0xe04622,0xff7f31,1-v)]);
  return g
 }
 function sheet(){
  const g=new Shape();
  g.patch(18,6,(u,v)=>{
   const r=sin(u*PI),w=sin(v*PI);
   return [.006+u*.838,.009+.086*r+.048*r*w+.054*(v-.5)*u,(v-.5)*.94,mix(0xdfbb81,0xffefc0,.24+.69*r)]
  });
  return g
 }
 function placard(g,x,y,z,w,r,top,base=wood){
  g.turned(x,y,z,[[0,-.045,base],[w*.802,-.04,base,r*.851],[w,-.014,sand,r],
   [w*.962,.001,top,r*.96],[0,.006,top]],24)
 }
 function island(g,x,y,z,width,depth,top,edge=sand){
  const rows=[[-.045,.77,0x597f68],[-.023,1,edge],[0,.957,top],[.014,0,top]];
  g.patch(32,3,(u,v,i,j)=>{
   const a=u*T,r=rows[j][1]*(.922+.061*sin(5*a+x)+.027*sin(8*a));
   return [x+r*width*cos(a),y+rows[j][0],z+r*depth*sin(a),tint(rows[j][2],.92-.075*cos(a)+.065*v)]
  })
 }
 function tuft(g,x,y,z,r,c=grassy){
  g.ball(x,y+.27*r,z,r*.95,r*.82,r,mix(c,0x185743,.47),7,4);
  g.ball(x-.27*r,y+.55*r,z,r*.77,r*.743,r*.73,c,7,4)
 }
 function pine(g,x,y,z,r,c=0x287e5b){
  g.tube([x,y,z],[x,y+r*.695,z],.052*r,.047*r,wood);
  for(let j=0;j<3;j++){
   let v=.13+j*.208,w=r*(.343-.065*j);
   g.turned(x,y,z,[[w,r*v,tint(c,.74)],[.78*w,r*(v+.14),c],[0,r*(v+.5),mix(c,sand,.22)]],9,j*.36)
  }
 }
 function cottage(g,x,y,z,w,h,d,c,roof){
  g.box(x,y+h*.5,z,w,h,d,c);
  const r=w*.26,l=w*.594,top=y+h;
  for(let k of [-1,1]){
   g.panel([x,top+r,z-d*.59],[x+k*l,top-.014,z-d*.59],[x+k*l,top-.02,z+d*.59],[x,top+r,z+d*.59],tint(roof,k<0?1.13:.84));
   g.tube([x+k*l,top-.02,z+d*.59],[x,top+r,z+d*.59],.008,.009,roof);
  }
  g.panel([x-w*.5,top,z+d*.5],[x+w*.5,top,z+d*.5],[x,top+r,z+d*.5],[x,top+r,z+d*.5],c);
  g.box(x,y+h*.282,z+d*.505,w*.242,h*.56,.009,ink);
  for(let k of [-1,1])g.box(x+w*.311*k,y+h*.557,z+d*.506,w*.153,h*.221,.012,0xffb731);
 }
 function flag(g,x,y,z,color,scale=1){
  g.tube([x,y,z],[x,y+.158*scale,z],.006,.004,wood);
  g.patch(8,1,(u,v)=>[x+scale*.118*u,y+scale*(.117+.074*(1-u)*(v-.5)),z+.022*scale*sin(5.4*u),tint(color,1+.13*cos(6*u))])
 }
 function seaMarks(g,x,y,z,r=.327){
  for(let j=0;j<14;j++){
   const t=T*j/14,u=x+r*cos(t),v=z+r*.91*sin(t);
   g.ball(u,y,v,.018+.013*cos(j*37),.002,.006,j%4===0?sand:foam,6,3)
  }
 }
 function light(g,x,y,z){
  g.turned(x,y,z,[[.121,0,0x934331],[.116,.044,foam],[.095,.117,foam],
    [.096,.12,rose],[.084,.201,rose],[.085,.21,foam],[.074,.335,foam],
    [.11,.345,ink],[.107,.369,ink],[.079,.37,0xffad29],[.073,.47,0xffec93],
    [.116,.484,ink],[.127,.497,rose],[.024,.589,0xff6a35],[0,.611,sand]],18);
  for(let j=0;j<8;j++){
   const a=T*j/8,u=x+.08*cos(a),v=z+.08*sin(a);
   g.tube([u,y+.367,v],[u,y+.487,v],.006,.005,ink)
  }
  g.box(x,y+.068,z+.1,.051,.1,.023,ink);
  g.ball(x-.013,y+.285,z+.078,.02,.029,.012,0x255568);
  flag(g,x,y+.566,z,rose,.85)
 }
 function wings(){
  const g=new Shape();
  for(let i=0;i<4;i++){
   let a=i*PI/2,p=(u,v)=>[u*cos(a)-v*sin(a),v*cos(a)+u*sin(a),0];
   g.tube(p(.014,0),p(.243,0),.012,.007,0x834521);
   g.panel(p(.057,0),p(.076,.052),p(.228,.059),p(.23,0),0xffdaa5,0xffffde);
   for(let j=0;j<3;j++)g.tube(p(.081+j*.068,.001),p(.081+j*.068,.056),.0038,.0038,0xd38c4d,5);
  }
  g.ball(0,0,.008,.038,.038,.034,0xfbbb30);return g;
 }
 function coast(g){
  placard(g,-.435,.081,0,.367,.361,sea);
  seaMarks(g,-.435,.089,0);
  island(g,-.49,.152,-.09,.238,.217,grassy);
  light(g,-.54,.16,-.103);
  cottage(g,-.375,.158,-.039,.173,.105,.122,foam,rose);
  for(let j=0;j<6;j++)tuft(g,-.681+.082*j,.166,.074-.032*cos(j*3),.033+.015*sin(j));
  // Lateen sail and hull.
  g.tube([-.323,.105,.183],[-.323,.285,.183],.008,.005,ink);
  g.panel([-.319,.156,.183],[-.211,.156,.192],[-.32,.28,.179],[-.32,.28,.179],0xffcf66,foam);
  g.panel([-.405,.151,.184],[-.332,.151,.189],[-.332,.264,.179],[-.332,.264,.179],foam,foam);
  g.turned(-.317,.104,.192,[[.066,0,0xb4482a,.029],[.117,.033,0xff5836,.052],[0,.04,0xffbb55]],12);
  island(g,.435,.118,0,.39,.369,grassy,0xb9d353);
  island(g,.43,.149,-.124,.343,.216,0xbad84a);
  const x=.43,z=-.138,y=.156;
  g.turned(x,y,z,[[.155,0,0xb6884b],[.153,.033,foam],[.124,.293,foam],[.16,.307,wood],
   [.17,.324,0xdd6331],[.01,.487,0x984323],[0,.522,sand]],18);
  g.box(x,y+.063,z+.148,.053,.107,.023,0x694536);
  g.patch(18,1,(u,v)=>[.428+.074*sin(5.8*u)+.036*(v-.5),.162-.025*u,.004+.294*u,sand]);
  for(let i=0;i<21;i++){
   const a=T*i/21,p=.43+.295*cos(a),q=.253*sin(a);
   if(q>0&&p>.354&&p<.5)continue;
   tuft(g,p,.157,q,.035+.015*sin(3*a));g.ball(p,.19,q,.017,.019,.017,i%2?foam:rose,6,4)
  }
 }
 function breeze(g){
  const x=-.453,z=-.066,h=.173;
  for(let j=0;j<9;j++){
   const a=j*T/9;
   g.ball(x+.249*sin(a),.077+.057*cos(a*4),z+.212*cos(a),.113,.116,.131,j%3?0xf1f8fa:0xc2e0f3,10,5)
  }
  island(g,x,h,z,.31,.28,grassy);
  g.turned(x,h+.001,z,[[.168,0,0x96865e],[.19,.041,foam],[0,.048,foam]],16);
  for(let j=0;j<6;j++){
   const a=T*j/6,u=x+.136*cos(a),v=z+.136*sin(a);
   g.turned(u,h,v,[[.027,.037,0xb88e63],[.023,.061,foam],[.014,.27,foam],[.023,.28,0xffca54],[.024,.318,foam]],9)
  }
  g.turned(x,h,z,[[0,.304,0xb48661],[.211,.314,0xb88342],[.219,.344,sand],
   [.206,.354,0x206676],[.174,.435,0x319990],[.104,.496,0x48baac],[.028,.53,0x6bcdbe],[0,.593,sand]],22);
  g.ball(x,.356,z,.046,.067,.046,0xffae29);
  for(let j=0;j<4;j++)g.box(x+.014*j,.166-.017*j,z+.244+.055*j,.143,.033,.061,foam);
  placard(g,.441,.078,0,.367,.382,sea);
  for(let side of [-1,1]){
   let x=.438+side*.258;
   island(g,x,.134,-.078,.111,.293,grassy);
   cottage(g,x,.144,-.157,.144,.118,.195,0xffd68a,0xaf4028);
   tuft(g,x,.151,.109,.073)
  }
  const at=(t,d=0)=>[.44+.488*(t-.5),.138+.094*sin(PI*t),-.034+.089*d];
  g.patch(26,2,(u,v)=>[...at(u,2*v-1),mix(0xff8650,0xffdc85,.3+sin(PI*u)*.6)]);
  for(let d of [-1,1]){
   let prev=null;
   for(let j=0;j<9;j++){
    let q=at(j/8,d),p=q.slice();p[1]+=.077;
    g.tube(q,p,.0065,.005,0xc44021);
    if(prev)g.tube(prev,p,.008,.0085,rose);
    if(j%2===0)g.ball(...p,.012,.022,.012,sand,7,5);
    prev=p
   }
  }
  for(let j=0;j<3;j++){
   let x=.342+.077*j,z=.165+.035*j,r=j===0?.058:.028;
   g.ball(x,.095+r*.48,z,r,r*.72,r*.72,j===0?foam:sand);
   g.ball(x-r*.725,.094+r*1.217,z,r*.56,r*.56,r*.59,j===0?foam:sand);
   g.ball(x-r*1.34,.095+r*1.126,z,r*.259,r*.14,r*.216,rose)
  }
 }
 function north(g){
  const m=-.444;
  placard(g,m,.089,0,.363,.374,0x54bdd6);
  island(g,m,.131,-.143,.313,.21,0xd8f2ef,0x89b8d0);
  for(let [x,h] of [[-.572,.443],[-.361,.378]]){
   g.turned(x,.12,-.226,[[.187,0,0x426587],[.136,h*.361,0x417e9c],[.078,h*.637,0x7eb2be],
      [.077,h*.641,foam],[.018,h*.968,0xe9f6ff],[0,h,foam]],7,.228)
  }
  cottage(g,-.463,.149,-.001,.192,.148,.143,0xe56941,foam);
  for(const [x,z] of [[-.632,.052],[-.295,-.049],[-.237,.027]])pine(g,x,.131,z,.211);
  g.tube([-.643,.115,.188],[-.275,.115,.172],.042,.042,0xe1f5ec,7);
  for(let j=0;j<5;j++)g.box(-.61+j*.069,.122,.183,.047,.082,.076,0x16668c,-.037);
  g.turned(-.65,.195,.186,[[.051,0,0x662d38],[.046,.133,0xff6440],[.06,.144,0x802a20],[0,.15,foam]],12);
  const x=.462,y=.142,z=.029;
  island(g,x,.116,0,.378,.372,sand);
  g.ball(.459,.119,.023,.281,.019,.245,0x25abcc,24,5);
  g.turned(x,y,z,[[.125,0,0x694634],[.136,.039,0xb76544],[.12,.063,0xffb366],
    [.102,.266,0xef9864],[.121,.27,0xffda79],[.128,.297,0xe59a49],
    [.112,.31,ink],[.105,.383,0x247f98],[.046,.45,0x55d8c2],[.018,.49,sand],[0,.552,0xffdb55]],16);
  for(let j=0;j<6;j++){
   const a=T*j/6;
   g.ball(x+.106*cos(a),y+.172,z+.106*sin(a),.025,.053,.025,ink,8,4)
  }
  for(let k of [-1,1]){
   const X=x+k*.229,Z=k*.078,H=k===1?.257:.324;
   g.tube([X,.127,Z],[X-.044,.126+H,Z],.023,.013,wood);
   for(let j=0;j<7;j++){
    let a=T*j/7;
    g.patch(9,2,(u,v)=>{const w=(v-.5)*sin(PI*u)*.068;return [X-.044+.144*cos(a)*u-w*sin(a),.13+H+.09*sin(2.86*u)-.077*u+.013*sin(PI*v),Z+.157*sin(a)*u+w*cos(a),mix(0x14816d,0x9ecd46,u*.62+.32*v)]})
   }
  }
 }
 function library(g){
  placard(g,-.441,.081,0,.365,.365,0x31abbe);
  seaMarks(g,-.441,.091,0);
  for(let j=0;j<3;j++){
   const x=-.669+j*.203,h=[.254,.383,.286][j],z=-.139+.054*sin(j*2.5);
   g.box(x,.109,z,.201,.053,.308,0xb2805d);
   cottage(g,x,.136,z,.18,h,.261,[0xe77a47,0xffd679,0xf19467][j],0xbd3724);
   g.tube([x+.054,.136+h,z-.045],[x+.054,.254+h,z-.045],.019,.023,0xab6341);
   for(let k=0;k<3;k++)g.box(x+(k-1)*.052,.13+.835*h,z+.139,.024,.043,.012,ink);
  }
  g.turned(-.415,.11,.177,[[.13,0,wood,.027],[.2,.053,ink,.058],[.191,.061,sand,.061],[0,.063,0xb37a3e]],18);
  g.tube([-.5,.15,.162],[-.334,.269,.224],.006,.007,wood);
  g.box(-.402,.18,.167,.104,.045,.068,rose,.09);
  // The little reading room, steps, fruit tree and line of postcards.
  island(g,.427,.133,0,.405,.355,grassy);
  g.turned(.245,.151,-.108,[[.086,0,ink],[.077,.414,foam],[.09,.429,0xeabe7e],[.112,.451,0x146375],[0,.573,0x41b3ad]],17);
  flag(g,.245,.694,-.108,rose,.751);
  cottage(g,.448,.153,-.135,.325,.266,.269,foam,0x39a4a3);
  for(let j=0;j<4;j++)g.box(.42,.202-.013*j,.028+.041*j,.214,.031,.044,0xffdc8b);
  g.tube([.681,.144,.011],[.681,.435,.011],.019,.014,wood);
  tuft(g,.681,.397,.013,.122);
  for(let j=0;j<6;j++){let a=T*j/6;g.ball(.681+.086*sin(a),.444+.079*cos(a),.091,.027,.027,.028,0xff9823)}
  for(let i=0;i<4;i++){
   g.tube([.18+i*.117,.351-.058*sin(i*PI/4),.178],[.18+(i+1)*.117,.351-.058*sin((i+1)*PI/4),.178],.004,.004,wood,5);
   g.box(.24+i*.117,.318-.057*sin((i+.5)*PI/4),.179,.078,.069,.008,foam,.09*sin(i+1));
   g.box(.24+i*.117,.312-.057*sin((i+.5)*PI/4),.187,.067,.044,.007,[0xed865a,0x39bdb0,0xf3b535,0x5f96d6][i])
  }
  for(let x of [.18,.648])g.tube([x,.135,.178],[x,.357,.178],.005,.004,wood);
 }
 // The second volume covers the journey since the reading room. Both
 // spreads are built in paper proportions, at their own much smaller scale.
 function riverMarket(g){
  placard(g,-.438,.083,-.021,.361,.37,0x4fd6cb);
  island(g,-.5,.112,-.11,.293,.226,0xffc174);
  cottage(g,-.495,.133,-.169,.305,.17,.234,foam,0x19688c);
  pine(g,-.716,.127,-.22,.324);pine(g,-.258,.121,-.247,.244);
  seaMarks(g,-.438,.107,-.033,.294);
  // An open frame suspends two bells. Separate clappers sit above the surf.
  for(const x of [-.71,-.215])g.tube([x,.109,.136],[x,.506,.136],.014,.011,wood);
  g.tube([-.754,.49,.136],[-.182,.49,.136],.017,.017,0x90402b);
  for(const [x,y,c] of [[-.561,.249,0x49c5ff],[-.367,.202,0x35deb4]]){
   g.tube([x,.486,.136],[x,y+.115,.136],.004,.005,rose);
   g.turned(x,y,.136,[[.066,0,ink],[.088,.009,sand],[.068,.035,c],[.057,.102,c],
    [.039,.141,0xbcfffe],[.011,.15,c],[0,.168,sand]],14);
   g.ball(x-.028,y+.094,.184,.011,.023,.01,foam,7,4);
   g.ball(x,y-.024,.136,.022,.025,.022,rose,9,5);
   g.box(x,y-.063,.136,.034,.051,.006,foam,-.09)
  }
  placard(g,.437,.083,-.03,.371,.365,0x29629f);
  seaMarks(g,.44,.108,-.036,.284);
  for(const s of [-1,1]){
   island(g,.443+s*.241,.129,-.06,.142,.177,0x368768);
   const x=.441+s*.263;
   pine(g,x,.129,-.213,s<0?.27:.357,0x139572);
   const t=.441+s*.206;
   g.tube([t,.135,-.017],[t,.438,-.017],.011,.007,0x783836);
   g.turned(t,.335,-.017,[[.016,0,rose],[.044,.033,0xff5b2f],[.041,.092,0xffb536],[.014,.111,rose],[0,.126,sand]],12)
  }
  for(let j=0;j<13;j++){
   const a=j/12,x=.168+.54*a,y=.161+.134*sin(a*PI);
   g.box(x,y,-.019,.053,.038,.162,0xc74425);
   for(const s of [-1,1]){
    g.box(x,y+.086,s*.073-.019,.058,.016,.02,rose);
    if(j%2===0){
     g.tube([x,y,s*.073-.019],[x,y+.105,s*.073-.019],.006,.009,0xf25031,6);
     g.ball(x,y+.119,s*.073-.019,.013,.013,.013,sand,7,4)
    }
   }
  }
  g.ball(.445,.448,-.213,.103,.102,.034,0xffea9b,18,9)
 }
 function lampboat(){
  const g=new Shape();
  g.turned(0,0,0,[[.085,0,0xe76430,.026],[.159,.045,0xf7aa39,.058],[.152,.051,foam,.051],[0,.054,0xffc86d]],14);
  g.box(0,.115,0,.077,.13,.064,0xffe992);
  for(const y of [.061,.175])g.box(0,y,0,.091,.015,.081,rose);
  g.ball(.019,.103,.039,.018,.023,.006,0xffad39,7,4);
  return g
 }
 function morningSalt(g){
  placard(g,-.433,.086,-.026,.369,.376,0xffbc79);
  island(g,-.473,.123,-.114,.325,.209,0xffce79);
  for(const [x,z,h,w] of [[-.656,-.139,.314,.115],[-.519,-.152,.404,.135],[-.284,-.205,.313,.095],[-.699,.052,.184,.074]]){
   g.turned(x,.11,z,[[w,0,0xd48755],[w*.801,h*.446,0xffd79f],[w*.86,h*.56,0xffdda2],[0,h,0xc46234]],12);
   g.box(x,.195,z+w*.875,.042,.082,.016,0x83323a);
   g.ball(x,.237,z+w*.874,.021,.023,.008,0x83323a,8,5)
  }
  for(const x of [-.594,-.348])tuft(g,x,.134,.025,.088,0x33965d);
  g.box(-.414,.114,.168,.426,.019,.249,0xbe331f,.14);
  for(const x of [-.551,-.414,-.277]){
   g.box(x,.13,.168,.093,.008,.093,0xffde5e,PI*.25)
  }
  placard(g,.438,.084,-.021,.372,.366,0x26bce6);
  seaMarks(g,.446,.108,-.064,.311);
  island(g,.533,.113,-.225,.22,.154,foam);
  cottage(g,.523,.132,-.202,.203,.125,.168,foam,0xf79417);
  for(const x of [.185,.249,.31,.67])g.turned(x,.099,-.153,[[.051,0,0x83bded],[0,.1,foam]],8);
  for(const [x,z,d] of [[.318,.05,1],[.575,.129,-1]]){
   const pm=(dx,y,dz)=>[x+dx*d,y,z+dz];
   g.ring(x,.104,z,.089,.008,foam,15,.46);
   for(const s of [-1,1])g.tube(pm(.023*s,.104,0),pm(.017*s,.247,0),.005,.005,0xcf3058,6);
   g.ball(x,.252,z,.103,.073,.068,0xfa725f,12,6);
   g.ball(x-.017*d,.249,z+.052,.072,.046,.036,0xe63755,12,6);
   let prev=pm(.067,.267,0);
   for(let j=0;j<=9;j++){
    const a=j/9,p=pm(.076+.039*sin(PI*1.91*a)+.018*a,.267+a*.162,0);
    g.tube(prev,p,.018,.018,0xff8c78,7);prev=p
   }
   g.ball(...prev,.038,.042,.036,0xff917a,10,6);
   g.ball(prev[0]+d*.009,prev[1]+.014,z+.031,.008,.008,.008,ink,7,4);
   g.tube(pm(.119,.419,0),pm(.164,.385,0),.019,.007,ink,8);
   g.ball(x,.105,z+.127,.078,.004,.035,0xce8ca8,12,4)
  }
 }
 function keepsakeFlight(){
  const g=new Shape();
  // Paper gores, two cords and a wicker basket suspended above the page.
  const rows=[[.032,.092],[.094,.166],[.127,.229],[.132,.285],[.114,.34],[.078,.372],[0,.393]];
  g.patch(32,6,(u,v,i,j)=>{
   const [r,h]=rows[j],a=u*T,q=r*(.963+.037*cos(a*8));
   const c=j===2?foam:(i%8<=3?0xffb415:0xf66e18);
   return [q*cos(a),h+.012*(j===2||j===3)*cos(a*8),q*sin(a),tint(c,.938-.154*cos(a))]
  });
  for(const s of [-1,1])g.tube([s*.039,.108,0],[s*.026,.034,0],.004,.003,wood,6);
  g.box(0,.018,0,.064,.036,.054,wood);g.box(0,.041,0,.071,.012,.061,sand);return g
 }
 const drawings=[coast,breeze,north,library,riverMarket,morningSalt];
 function corner(){
  const g=new Shape(),a=[.825,.04,.454],b=[.823,.04,.23],c=[.643,.056,.455],d=[.67,.119,.276];
  g.panel(a,b,c,c,0x98512e,0xd5af69);
  g.panel(c,b,d,d,0xf4bb57,0xfff3be);
  for(let s of [-1,1])g.tube([.748,.11,.358],[.714,.124,.35+s*.05],.012,.012,ink,7);
  return g
 }
 function panorama(i){
  const g=new Shape();
  drawings[i](g);
  const first=i>=4?4:0;
  for(let j=0;j<(first?2:4);j++){
   const x=.089+.123*j;
   g.ball(x,.083,.388,.027,.008,.026,i-first===j?rose:0xd2a767,10,4)
  }
  return g
 }
 class Album{
  constructor(stage,el){
   this.stage=stage;this.el=el;this.first=el.dataset.scrapbook==='two'?4:0;
   this.count=this.first?2:4;this.current=this.first;
   this.place=stage.seat(el,'album',255,.012);
   const book=this.place.mesh;
   this.turning=stage.put(book,'Leaf',sheet,0,.054,0);
   this.loop=stage.put(book,'Peel',corner,0,0,0);
   this.fold=stage.node(book,'Pop-up');
   this.fold.setPosition(0,.058,0);
   this.scenes=[];
   this.select(this.first)
  }
  select(i){
   if(!this.scenes[i]){
    const n=this.stage.put(this.fold,'Souvenir'+i,()=>panorama(i),0,-.058,0);
    if(i===0)this.sails=this.stage.put(n,'Pinwheel',wings,.43,.468,.046);
    if(i===4)this.lamp=this.stage.put(n,'灯船',lampboat,.254,.113,.186);
    if(i===5)this.flight=this.stage.put(n,'破晓号',keepsakeFlight,-.325,.249,.143);
    this.scenes[i]=n;
   }
   this.scenes[this.current].active=false;
   this.scenes[i].active=true;
   this.current=i;this.appear=performance.now();
   this.el.setAttribute('aria-label',names[i]+'，翻到'+names[this.forward()]);
  }
  forward(){return this.first+(this.current+1-this.first)%this.count
  }
  flip(){
   if(this.at!=null||this.stage.dead)return;
   this.next=this.forward();
   if(this.stage.still){this.select(this.next);this.stage.animate();return}
   this.at=performance.now();this.stage.animate();
  }
  draw(now,entry,press){
   const t=clip((now-this.stage.clock)/1000);
   const p=this.at==null?0:clip((now-this.at)/893);
   if(p>=.5&&this.current!==this.next)this.select(this.next);
   const fold=smooth(p/.267)-smooth((p-.668)/.332);
   const fan=1-.987*fold;
   const open=this.stage.still?1:smooth((t-.123)/.628);
   // Pivot about the spine. Contract the relief before the paper sweeps
   // over the binding, then lift the next landscape from the flat sheet.
   const v=smooth((p-.188)/.595);
   this.turning.active=v>.001&&v<.999;
   this.turning.setRotationFromEuler(0,0,180*v);
   this.fold.setScale(1,.006+.994*fan*open,1);
   this.fold.setRotationFromEuler(-1.4*fold,0,0);
   this.loop.active=p===0||p>.95;
   this.loop.setPosition(0,this.stage.still?0:.066*sin(PI*smooth((t-.55)/.45)),0);
   if(this.sails)this.sails.setRotationFromEuler(0,0,this.stage.still?17:16-213*smooth(t));
   // Animate only until the boat lands or the balloon rises. Turning the
   // leaf again starts a new voyage without scheduling a second loop.
   const phase=this.stage.still?1:clip((now-this.appear-364)/1560);
   const sail=smooth(phase);
   if(this.current===4){
    this.lamp.setPosition(.283+.291*sail,.113+.012*sin(4*PI*sail),.171+.072*sin(sail*PI));
    this.lamp.setRotationFromEuler(0,-16*cos(PI*sail),-5*sin(T*sail))
   }
   if(this.current===5){
    this.flight.setPosition(-.422+.084*sail,.146+.239*sail,.128+.051*sin(PI*sail));
    this.flight.setRotationFromEuler(2*sin(2*PI*sail),-13+46*sail,4*cos(PI*sail))
   }
   const m=this.place.mesh;
   const u=entry*(press ? .974 : 1);
   m.setScale(u,u,u);m.setRotationFromEuler(36+3*fold,-7+5*v*(1-v),-2);
   if(p===1)this.at=null;
   return !this.stage.still&&(t<1||this.at!=null||this.first>0&&phase<1)
  }
 }
 // Pocket-size models for the route selector. Their footprints, steps and
 // shadows are in the same camera as the open map. No rendered screenshots.
 function routeIsland(site,k){
  const g=new Shape();
  const lake=['coast','fjord','falls','harbor','lagoon','canal','glassbay','riverlight','bluegrotto','atoll','millrace','glasshouse','whitesail','reedbank','glowwood'];
  const ice=['snow','mirrorice'];
  const wheat=['rail','postwood','bistro','library','clocktown','cliffmarket','kitehouse'];
  const colors=site==='bambooyard'?[0xe7a643,0x164f70]:site==='elephantbend'?[0xbfdc80,0x2a6559]:site==='beegarden'?[0xffc069,0x3a7157]:site==='dyebrook'?[0xeca44c,0x235f7c]:site==='flowerclock'?[0xe3b859,0x28634c]:site==='firclock'?[0xce7541,0x244b41]:site==='boatlift'?[0xd69354,0x245158]:site==='springsteps'?[0x93d5bf,0x2a6c6a]:site==='playhouse'?[0xd19245,0x296461]:site==='darkroom'?[0x7cc9cb,0x215575]:site==='cloudrail'?[0xd9ae71,0x8d573f]:site==='steamer'?[0x68b4b2,0x30617a]:site==='flowercart'?[0x538b84,0x396052]:site==='bakehouse'?[0xd19a65,0x864735]:site==='starcape'?[0x497092,0x32385d]:site==='kilnyard'?[0xc4875b,0x805544]:lake.includes(site)?[0x4bc4c6,0x136578]:ice.includes(site)?[0xf2f9fa,0x67b5d3]:
   wheat.includes(site)?[0xefba62,0x98542d]:site==='lavender'?[0xad8bd3,0x68669c]:
   site==='oasis'||site==='dawnvale'?[0xffcd7b,0xce7b3b]:site==='saltmirror'?[0x87dce6,0xfee2b3]:
    site==='cloud'||site==='summit'?[0xfff9e9,0x8ab8e1]:[0xa2cd62,0x457553];
  island(g,0,0,0,.491,.376,...colors);
  island(g,-.007,-.039,.019,.456,.355,colors[1],mix(colors[1],0x293154,.38));
  function piece(type,x,y,z,w,tilt=0,turn=0){
   const m=W.gem(type,null,site),base=g.positions.length/3,r=tilt*PI/180,t=turn*PI/180;
   let low=Infinity;
   for(let i=0;i<m.positions.length;i+=3){
    const a=m.positions[i],b=m.positions[i+1],c=m.positions[i+2];
    const u=(b*cos(r)-c*sin(r))*w,v=(b*sin(r)+c*cos(r))*w;
    g.positions.push(x+w*a*cos(t)+v*sin(t),y+u,z+v*cos(t)-w*a*sin(t));
    low=min(low,u);
   }
   for(let i=base*3+1;i<g.positions.length;i+=3)g.positions[i]-=low;
   for(let a of m.indices)g.indices.push(a+base);
   for(let c of m.colors)g.colors.push(c)
  }
  function cloud(x,y,z,w){
   for(let i=-1;i<=1;i++)g.ball(x+i*w,y+.032*(i===0),z,w*1.47,w*(i?1:1.58),w,i===0?foam:0xe0f2ff,8,5)
  }
  function peak(x,y,z,w,h,c){
   g.turned(x,y,z,[[w,.0,mix(c,ink,.4)],[.483*w,h*.57,c],[.449*w,h*.58,0xb3d8eb],[.417*w,h*.65,0xfff8ec],[.03,h,0xf4fcff],[0,h,foam]],8,1.642)
  }
  function pier(x,z,c,w=.306){
   for(let i=0;i<4;i++)g.box(x,.04,z+.097*i,w,.049,.087,tint(c,1+.06*cos(4*i)))
  }
  function sprig(x,z,c,r=.129){
   g.tube([x,.027,z],[x,.231,z],.026,.021,wood,5);
   tuft(g,x,.214,z,r,c);
  }
  function stem(x,z,h){
   g.turned(x,.016,z,[[.038,0,0x40813e],[.026,h,0xafc548],[0,h,0x73b82c]],7);
   for(let i=1;i<=3;i++){
    const b=i*h*.263;
    g.turned(x,b,z,[[.035,0,0x446b32],[.035,.018,0xbad15d]],7);
    const sign=i%2?1:-1;
    g.panel([x,b,z],[x+sign*.093,b+.073,z+.018],[x+sign*.143,b+.047,z],[x+sign*.068,b+.021,z],0x83c941,0xe9ef66);
   }
  }
  function clock(x,y,z){
   g.tube([x,y,z],[x,y,z+.062],.147,.147,0x753b24,18);
   g.ball(x,y,z+.061,.138,.138,.037,0xfff6e3,17,9);
   for(let i=0;i<4;i++)g.ball(x+.111*cos(i*PI*.5),y+.111*sin(i*PI*.5),z+.089,.013,.013,.013,ink,5,3);
   for(let i of [-1,1])g.tube([x,y,z+.099],[x+i*.067,y+.051,z+.099],.014,.018,ink,6);
  }
  switch(site){
   case 'coast':
    island(g,.061,.051,-.023,.301,.233,grassy);
    light(g,.064,.06,-.055);cottage(g,-.161,.061,.034,.204,.173,.192,foam,ink);
    tuft(g,.213,.067,.035,.087);
    break;
   case 'snow':
    peak(-.077,.009,-.058,.334,.61,0x7babe4);peak(.133,.021,-.041,.223,.488,0x6e9fb0);
    pine(g,.236,.04,.085,.4);pine(g,-.244,.026,.094,.32);
    piece(4,.028,.009,.177,.36,38,-24);
    break;
   case 'rail':
    for(const z of [-.08,.171])g.box(0,.027,z,.807,.039,.046,wood);
    sprig(-.231,-.11,0xf27629,.173);sprig(.167,-.168,0xe14d25,.145);
    piece(0,0,.037,.085,.924,49,-6);cloud(.232,.479,-.052,.049);
    break;
   case 'cloud':
    cloud(-.075,.073,.052,.148);cloud(.221,.104,-.014,.074);
    piece(0,.05,.119,.024,.66,51,-9);break;
   case 'spring':
    for(const dir of [-1,1])g.ball(.245*dir,.047,.028,.128,.103,.174,0x855f5a,8,4);
    island(g,0,.043,.016,.301,.241,0x5be0d5,0x377b90);
    stem(-.244,-.141,.437);piece(4,.034,.089,.039,.681,38,-16);break;
   case 'fjord':
    peak(.17,.019,-.094,.284,.557,0x35738e);island(g,-.083,.046,.016,.276,.222,foam);
    cottage(g,-.101,.057,.039,.319,.274,.279,0xe4492f,0xfff5ee);
    pine(g,-.27,.04,-.036,.451);pier(.179,.097,wood,.141);break;
   case 'oasis':
    island(g,.084,.022,.071,.257,.18,sea);piece(1,-.074,.02,-.046,.871,49);
    tuft(g,.24,.045,.082,.088,0xc27022);break;
   case 'harbor':
    for(let i=0;i<3;i++)cottage(g,-.233+.186*i,.017,-.098+i*.086,.243,.453-.096*i,.192,foam,i===1?0x2f8ade:0x27679d);
    piece(3,.232,.024,.111,.445,52);break;
   case 'mossgarden':
    sprig(-.213,-.036,0xee552d,.212);
    g.turned(.087,.021,.064,[[.125,0,ink],[.066,.148,0x63725e],[.158,.163,ink],[.098,.198,0xffb231],[.104,.313,0xffe5ab],[.203,.343,ink],[.058,.429,0x588462],[0,.483,ink]],8);
    tuft(g,.224,.017,.17,.098);tuft(g,-.182,.041,.148,.134,0xa886d7);break;
   case 'falls':
    for(let i=-1;i<2;i++){
     const x=.191*i,h=i===1?.368:.447;
     g.turned(x,.018,-.048,[[.202,0,0x38494f],[.157,h-.04,0x886c57],[.156,h,grassy],[0,h,grassy]],9);
     tuft(g,x,h-.044,-.028,.095,i?grassy:0x2c9358)
    }
    g.patch(8,11,(u,v)=>[.234*(u-.5),.459-.428*v*v,.011+.215*v,tint(u>.79||u<.157?foam:0x68d9ff,.933+.124*cos(u*18)-.083*v)]);
    cloud(0,.068,.189,.069);break;
   case 'summit':
    peak(-.161,.011,-.095,.25,.427,0x53959a);cloud(.199,.048,.014,.081);
    piece(0,0,.066,.063,.869,49,6);break;
   case 'paddy':
    for(let j=0;j<3;j++)island(g,-j*.055,.039+j*.065,.048-j*.094,.414-j*.073,.28-j*.059,j===1?0xb8d443:0x71bf4b,0x53873c);
    piece(2,.096,.063,.099,.635,43,-16);cottage(g,-.176,.176,-.117,.207,.169,.183,foam,wood);break;
   case 'lagoon':
    piece(0,-.172,.021,-.049,.616,53);piece(1,.093,.019,.024,.769,47);break;
   case 'clocktown':
    cottage(g,0,.014,-.053,.351,.513,.344,0xffcf81,0xd73d2b);
    cottage(g,.226,.008,.021,.209,.236,.231,foam,0x227a7f);
    clock(-.013,.364,.145);tuft(g,-.232,.037,.123,.115);break;
   case 'lavender':
    for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
     const a=.147*i+.032*j,b=.133*j-.146;
     g.tube([a,.019,b],[a-.03,.217,b],.017,.011,0x277740,4);
     g.ball(a-.028,.224,b,.055,.089,.064,(i+j)%2?0xbe7afd:0x7a57d4,6,4)
    }
    piece(5,.063,.178,.017,.552,43,-4);break;
   case 'mirrorice':
    island(g,0,.029,.053,.405,.277,0x8cdef6,0x2c7eba);
    pine(g,-.221,.037,-.088,.398,0x438ba0);piece(2,.051,.046,.036,.789,51,11);break;
   case 'bamboo':
    for(let j of [-1,1]){stem(.232*j,-.061,.407+.046*j);stem(.314*j,-.05,.327-.036*j)}
    piece(1,.013,.056,.053,.657,40,5);break;
   case 'postwood':
    pine(g,-.198,.027,-.103,.471);pine(g,.227,.022,-.129,.398);
    piece(0,.009,.026,.039,.808,57,-13);break;
   case 'windcourt':
    for(const sign of [-1,1]){
     sprig(.235*sign,-.096,sign>0?0xe55027:0xf6b340,.163);
     tuft(g,sign*.303,.016,.099,.082,0x68b754)
    }
    piece(1,0,.066,.066,.706,48,11);break;
   case 'canal':
    for(let j=0;j<3;j++)cottage(g,.223*(j-1),.021,-.079,.205,j===0?.368:.321,.152,[0xfab545,0xea6450,0x95e3d5][j],0x953d28);
    piece(3,.049,.026,.129,.665,32,-3);break;
   case 'bistro':
    for(let j=0;j<5;j++){
     const x=(j-2)*.116,c=j%2?foam:0xe34127;
     g.panel([x-.057,.521,-.086],[x+.057,.521,-.086],[x+.057,.41,.109],[x-.057,.41,.109],c,tint(c,.898));
     g.ball(x,.412,.109,.059,.053,.013,c,7,4);
    }
    for(let j of [-1,1])g.tube([j*.268,.019,-.04],[j*.268,.492,-.04],.019,.018,wood);
    piece(5,0,.044,.108,.64,26);break;
   case 'citrus':
    for(const s of [-1,1]){
     sprig(s*.173,-.083,0x408836,s>0?.18:.236);
     for(let j=0;j<3;j++)g.ball(s*.173+.089*sin(j*2.4),.229+.096*cos(j*2.4),.072,.06,.061,.062,0xff9e17,7,4);
    }
    piece(0,0,.032,.131,.452,36);break;
   case 'library':
    for(let j=0;j<3;j++){
     const a=.031+j*.066,c=[0x28558d,0x53b366,0xc12c17][j];
     g.box(-.121,a,-.072,.397,.063,.381,c,-.057*j);
     g.box(-.121,a,.112,.336,.034,.013,foam)
    }
    piece(2,.141,.022,.035,.744,40);break;
   case 'glassbay':
    g.tube([-.241,.026,-.171],[-.241,.597,-.171],.035,.023,wood);
    g.box(-.013,.568,-.103,.657,.05,.088,wood);
    tuft(g,-.239,.038,.093,.114,0x77cc82);
    piece(3,.048,.039,.051,.659,51);break;
   case 'riverlight':
    pier(-.23,-.118,wood,.155);piece(2,.018,.081,.002,.795,38);
    for(const j of [0,1,2,3,4])g.ball(.324*cos(j*1.27),.162+.075*sin(j*3.7),.231*sin(j*1.27),.031,.031,.031,0xffde66,7,3);
    break;
   case 'dawnvale':
    for(let j=0;j<2;j++)g.turned(.244*(2*j-1),0,-.017,[[.133,0,0xaa502e],[.076,j?.288:.214,0xf78844],[0,j?.289:.214,sand]],9);
    piece(2,.018,.074,.06,.811,47);break;
   case 'saltmirror':
    island(g,-.131,.018,.027,.169,.122,foam);piece(0,.045,.02,.019,.765,57,-12);break;
   case 'cliffmarket':
    cottage(g,-.133,.026,-.073,.352,.344,.231,foam,0xd54b21);
    sprig(.242,-.034,0x388d55,.175);piece(1,.081,.012,.166,.545,43);break;
   case 'bluegrotto':
    for(let i=0;i<7;i++){
     const a=i*PI/6;
     g.ball(.322*cos(a),.044+.349*sin(a),-.076,.136,.146,.143,i%2?0x307184:0x54619d,8,6)
    }
    piece(2,0,.027,.14,.509,41);break;
   case 'atoll':
    island(g,-.02,.012,.024,.346,.231,0xffe3a3,0xd2a172);
    g.tube([-.161,.019,-.102],[-.286,.388,-.088],.034,.024,wood,8);
    for(let j=0;j<7;j++){
     const t=j*T/7,v=cos(t),w=sin(t);
     g.patch(2,6,(u,r)=>{
      const d=.222*r,c=.079*(2*u-1)*sin(PI*r);
      return [-.286+v*d-c*w,.387+.116*sin(r*PI)-.103*r-.44*Math.abs(c),-.088+w*d+c*v,mix(0x2a8248,0xabd953,r)]
     })
    }
    piece(4,.11,.051,.108,.654,51);break;
   case 'kitehouse':
    for(const s of [-1,1])g.box(s*.363,.237,-.036,.048,.494,.072,wood);
    g.box(0,.488,-.031,.815,.059,.075,wood);
    g.box(0,.063,-.032,.761,.059,.076,0xc3733f);
    g.box(0,.271,-.074,.631,.346,.023,foam);
    piece(0,-.007,.102,.088,.83,61);break;
   case 'airfield':
    for(const s of [-1,1]){
     g.ball(0,s*.104+.321,-.038,.482,.041,.103,foam,17,6);
     g.ball(s*.411,.425,-.034,.069,.042,.098,rose,9,5);
     g.tube([s*.299,.217,-.074],[s*.312,.428,-.041],.015,.015,wood,5);
     g.ball(s*.139,.091,.093,.057,.057,.043,ink,9,5)
    }
    g.ball(.005,.293,-.061,.119,.102,.349,0xffca63,12,6);
    g.ball(.004,.301,.198,.118,.111,.109,rose,10,6);
    g.tube([-.106,.422,.301],[.106,.173,.301],.022,.022,wood,6);
    g.ball(.004,.298,.309,.042,.042,.041,0xffe48c,7,4);break;
   case 'millrace':
    g.box(-.111,.171,-.102,.445,.381,.264,foam);
    g.box(-.111,.375,-.101,.531,.111,.382,0x267578);
    for(let j=0;j<10;j++){
     const a=T*j/10,u=.208*cos(a),v=.208*sin(a);
     g.tube([.141,.209,.168],[.141+u,.209+v,.168],.021,.027,wood,6);
     g.box(.141+u,.209+v,.168,.076,.075,.116,0xc27735)
    }
    g.ball(.141,.209,.181,.073,.071,.091,0xffcf63,8,5);break;
   case 'glasshouse':
    g.box(-.058,.067,-.105,.739,.136,.447,0x996147);
    for(const e of [-1,1]){
     const z=e*.183-.059;
     g.tube([-.402,.101,z],[-.402,.309,z],.02,.018,ink,6);
     g.tube([.286,.101,z],[.286,.309,z],.02,.018,ink,6);
     const p=a=>[-.058+.344*cos(PI*a),.302+.292*sin(PI*a),z];
     for(let i=0;i<16;i++)g.tube(p(i/16),p((i+1)/16),.021,.021,ink,6)
    }
    for(const x of [-.403,-.063,.288])g.box(x,x===-.063?.581:.296,-.056,.037,.032,.441,wood);
    g.patch(17,3,(u,v)=>{
      const h=PI*u;
      return [-.058+.336*cos(h),.299+.283*sin(h),.12-.364*v,tint(0xa2dddf,.79+.18*v+.17*sin(h*3))]
    });
    piece(0,.045,.095,.145,.658,68);piece(1,-.252,.104,.131,.341,68);break;
   case 'bakehouse':
    piece(2,.129,.067,-.025,.587,64,-14);
    piece(0,-.088,.031,.173,.702,40,18);break;
   case 'cloudrail':
    piece(0,-.116,.152,-.032,.714,57,7);piece(1,.177,.015,.154,.518,21,-13);break;
   case 'boatlift':
    piece(2,.095,.105,-.048,.687,39,0);piece(0,-.106,-.025,.097,.612,13,8);break;
   case 'flowerclock':
    piece(0,-.053,.067,-.054,.772,57,5);piece(3,.178,.172,.068,.471,27,19);break;
   case 'bambooyard':
    piece(1,.046,.032,-.043,.811,68,-14);piece(0,-.085,.161,.074,.665,45,31);break;
   case 'elephantbend':
    piece(2,.024,.031,-.098,.812,45,15);piece(4,-.118,.183,.021,.622,42,-25);break;
   case 'beegarden':
    piece(2,-.09,.045,-.036,.671,67,9);piece(0,.151,.144,.057,.571,37,-24);break;
   case 'dyebrook':
    piece(0,.012,.079,0,.701,53,8);piece(5,-.161,.154,.084,.511,36,18);break;
   case 'firclock':
    piece(3,-.147,.057,0,.673,47,0);piece(1,.087,.129,.089,.686,39,-18);break;
   case 'springsteps':
    piece(4,.018,.096,-.019,.845,68,7);piece(0,-.108,.161,.108,.467,43,0);break;
   case 'playhouse':
    piece(0,.141,.142,-.024,.619,67,13);piece(2,-.11,.061,.079,.749,48,0);break;
   case 'darkroom':
    piece(0,.032,.072,0,.805,62,-7);piece(1,-.169,.047,.196,.413,43,-11);break;
   case 'steamer':
    piece(1,.142,.076,-.081,.711,42,-21);piece(0,-.141,.093,.073,.683,43,7);break;
   case 'flowercart':
    piece(3,.121,.074,.023,.646,51,-18);
    piece(1,-.188,.168,.079,.712,45,12);break;
   case 'kilnyard':
    piece(1,.162,.033,.049,.642,27,-9);piece(0,-.128,.036,.074,.771,38,3);break;
   case 'starcape':
    piece(0,-.126,.058,.062,.697,61,-7);
    piece(3,.177,.154,.061,.444,69,10);break;
   case 'glowwood':
    piece(0,-.128,.018,.028,.679,57,-8);
    piece(1,.214,.043,.031,.514,54,16);
    g.ball(.158,.475,.03,.048,.059,.046,0xffd052,11,7);
    g.ball(.089,.521,.012,.042,.025,.031,0xdcf4de,8,6);
    g.ball(.224,.521,.012,.042,.025,.031,0xdcf4de,8,6);break;
   case 'reedbank':
    for(const side of [-1,1]){
      const stem=.11*(side+1);
      g.tube([-.212+stem,.04,-.142],[-.255+stem,.452+stem,-.14],.021,.016,0x698349,8);
      g.ball(-.254+stem,.492+stem,-.14,.059,.168,.057,0xd78f2a,12,8)
    }
    piece(1,.109,.031,.085,.806,58,-11);
    break;
   case 'whitesail':
    g.patch(27,5,(u,v)=>{
     const a=u*T,b=.624+.376*v;
     return [b*.418*cos(a),.031+.167*v+.043*v*Math.abs(cos(a)),.223*b*sin(a),v<.7?0x286578:0xbc7449]
    });
    g.tube([-.084,.142,.039],[-.084,.697,.039],.023,.016,wood,8);
    g.panel([-.062,.662,.043],[-.062,.242,.108],[.328,.226,.083],[.328,.226,.083],foam,0xffebb1);
    g.panel([-.114,.539,.031],[-.31,.221,.061],[-.114,.26,.061],[-.114,.26,.061],0xffd089,foam);
    g.panel([-.094,.704,.04],[-.245,.638,.034],[-.089,.618,.036],[-.089,.618,.036],rose,0xdb5b2f);break;
   default:piece(k,0,.054,0,.83,52);
  }
  // Centre the bounds as seen through the map camera, including spires.
  const p=g.positions;let low=Infinity,high=-Infinity;
  for(let j=1;j<p.length;j+=3){
    const v=p[j]*.829-p[j+1]*.559;
    low=min(v,low);high=Math.max(high,v);
  }
  const shift=(high+low)*.5/.829;
  for(let j=1;j<p.length;j+=3)p[j]-=shift;
  return g
 }
 W.TravelAlbum=Album;
 W.albumGeometry={folio,pocketBook,panorama,sheet,corner,wings,routeIsland};
})(window.WindSpace);

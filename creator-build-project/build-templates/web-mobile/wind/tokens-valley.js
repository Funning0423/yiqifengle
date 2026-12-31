/* The morning market and the lavender farm. All carvings use the same
 * orientation as the pieces in the garden: +Y is relief, +Z is downstage.
 * The shared gem builder recentres the silhouette before adding specials. */
(function(W){
'use strict';
const {mix,tint,glaze,clip}=W;
const {sin,cos,PI,max,min,abs,sqrt}=Math,T=2*PI;
const red=glaze(0xe72145,0xff7667,0x8e1132,.61);
const green=glaze(0x66b72e,0xc2ef56,0x1e6337,.68);
const bronze=glaze(0xf7921b,0xffe57d,0x913911,1.17);
const aqua=glaze(0x1ebfc0,0x91ffed,0x0f516d,.95);
const milk=glaze(0xfff5dc,0xffffff,0xa992a7,.58);
const berry=glaze(0x4c41cd,0xa39aff,0x24185e,.68);
const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
function turn(g,a){
 const c=cos(a),s=sin(a),p=g.positions;
 for(let i=0;i<p.length;i+=3){const x=p[i],z=p[i+2];p[i]=x*c-z*s;p[i+2]=x*s+z*c}
}
function glint(g,x,y,z,r,c=0xfffce1){
 g.ball(x,y,z,r,r*.46,r*.78,c,6,4)
}
function oval(g,p,w,h,d,a,paint,n=11,m=6){
 const c=cos(a),s=sin(a);
 g.patch(n,m,(u,v)=>{
  const x=cos(T*u)*sin(v*PI),y=sin(T*u)*sin(v*PI),z=-cos(PI*v);
  return [...add(p,w*x*c-d*z*s,h*y,w*x*s+d*z*c),paint(x*c-z*s,y,x*s+z*c)];
 });
}
function loop(g,p,w,d,r,paint,n=20,lean=0){
 g.patch(n,7,(u,v)=>{
  const a=T*u,t=cos(T*v),j=sin(T*v),x=cos(a),z=sin(a);
  return [...add(p,x*(w+r*t)+z*lean,r*j,z*(d+r*t)),paint(x*t,j,z*t)];
 });
}
function stroke(g,fn,n,r,c,end=r){
 let last=fn(0),b=r;
 for(let i=1;i<=n;i++){const p=fn(i/n),s=r+(end-r)*i/n;g.tube(last,p,b,s,c,5);last=p;b=s}
}
// A lathe on an inclined axis lets the mouth and the body both read from
// above. Each course has its own rolled lip, glaze and reflected light.
function profile(g,x,y,z,rows,n=22,pitch=0){
 g.patch(n,rows.length-1,(u,v,i,j)=>{
  const [p,r,c,d=r]=rows[j],t=T*u,l=cos(t),h=sin(t);
  const color=typeof c==='function'?c(l,h,p*2.2):tint(c,.88-.16*l+.18*h);
  return [x+l*r,y+d*h-p*pitch,z+p+d*h*pitch,color];
 });
}
function facet(g,a,b,c,ink,lit=ink){
 const i=g.v(...a,lit);g.v(...b,ink);g.v(...c,ink);g.indices.push(i,i+1,i+2);
}
// A plump slice with a soft stepped crust and glossy strawberry conserve.
function bread(g){
 const outline=[[-.236,.323],[-.286,.29],[-.285,-.103],[-.354,-.167],[-.349,-.25],[-.293,-.314],[-.128,-.367],[0,-.372],[.128,-.367],[.293,-.314],[.349,-.25],[.354,-.167],[.285,-.103],[.286,.29],[.236,.323],[0,.329]];
 const rows=[[.03,.031,0x883223],[.95,.034,0x96311b],[1,.085,0xbc5827],[1,.152,0xdf873a],[.969,.19,0xf1aa54],[.951,.205,0xffc474],[.897,.217,0xffedb3],[.82,.231,0xfff1c0],[.779,.236,0xb51137],[.769,.265,0xe5143c],[.663,.277,0xfd3b50],[.35,.281,0xeb1638],[0,.285,0xca1433]];
 g.patch(outline.length,rows.length-1,(u,v,i,j)=>{
  const [x,z]=outline[i%outline.length],[r,h,c]=rows[j],w=r*(j>=8?1+.086*sin(i*1.9):1);
  return [x*w,h+.013*cos(2*x+z)-.041*z,z*w,tint(c,1-.18*x-.112*z)];
 });
 // The lower corner still rests on a red-check cloth.
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const corner=(u,v)=>[-.284+.093*(i+u),.035-.024*v,.188+.074*(j+v)-.06*(i+u)/6];
  g.panel(corner(0,0),corner(1,0),corner(1,1),corner(0,1),[0xe21f39,0xff6e66,0xffebc2][(i%2)+(j%2)]);
 }
 stroke(g,t=>[-.184+.133*t,.302+.006*t,-.151-.067*sin(t*1.63)],6,.022,0xffc7a9,.009);
 glint(g,-.178,.297,-.085,.02);
 for(let i=0;i<4;i++)glint(g,.042+.09*cos(i*2),.286,.033+.092*sin(i*2),.012,0xff8a54);
 turn(g,-.21);
}
function jug(g){
 loop(g,[.188,.22,-.065],.156,.163,.045,green,22,-.023);
 profile(g,-.056,.215,0,[
  [-.176,0,0x20362d],[-.269,.087,0x194832],[-.291,.125,0xae5220],[-.291,.151,0xffd980],[-.267,.158,0xf7ab4c],[-.241,.125,0x367631],[-.183,.119,0x42832b],[-.123,.178,0x86c830],[-.055,.242,green,.18],[.078,.27,green,.192],[.151,.263,green,.187],[.183,.253,0xffeb92,.18],[.209,.241,0xfff4bf,.17],[.224,.232,0x51a136,.168],[.291,.177,0x287c4a,.145],[.317,.157,0xa45725,.125],[.335,.16,0xffb452,.112],[.336,0,0xb96c40]],24,.28);
 stroke(g,t=>[-.232+.07*t,.344+.059*t,-.041-.058*t],5,.023,0xecffba,.01);
 glint(g,-.224,.367,.011,.018,0xd6fa9d);
 turn(g,-.2);
}
function rosette(g){
 g.turned(0,0,0,[[0,.03,0x422756],[.343,.03,0x241f5f],[.36,.073,0x393380],[.357,.122,0x8571f4],[.333,.147,0xf9b865],[.314,.155,0xffedb5],[.294,.147,0x37216b],[0,.166,0x36288b]],24);
 for(let i=0;i<8;i++){
  const a=i*T/8,c=cos(a),s=sin(a);
  const p=(u,v,h)=>[u*c-v*s,h,u*s+v*c];
  for(const k of [-1,1]){
   const tip=p(.31,0,.168),side=p(.205,k*.074,.174),root=p(.042,0,.185),rise=p(.206,0,.245);
   facet(g,rise,side,tip,k>0?0x4331ae:0x644cf0,i%2?0x9adfff:0xd4b9ff);
   facet(g,rise,side,root,k>0?0x4028a2:0x5c40cc,i%2?0x689bff:0xa287ff);
  }
  const corner=p(.235,.097,.179);
  g.ball(...corner,.022,.021,.022,0x83bdff,6,3);
 }
 g.ball(0,.207,0,.092,.081,.092,berry,14,8);
 g.ball(0,.274,0,.049,.03,.049,bronze,10,5);
 glint(g,-.016,.306,-.014,.015);
}
function dove(g){
 const white=glaze(0xfffef2,0xffffff,0xa2a1bd,.4);
 for(let k=-1;k<=1;k++)oval(g,[k*.055,.124,.253],.062,.054,.157,-.365*k,milk,8,5);
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const a=s*(1.06+j*.239);
   oval(g,[s*(.207-.011*j),.22,.08-.062*j],.067,.074,.186-.009*j,a,j<2?milk:white,9,6);
  }
  oval(g,[.136*s,.244,-.014],.112,.094,.172,.64*s,white);
 }
 oval(g,[0,.193,.011],.153,.153,.246,0,white,16,9);
 g.ball(-.012,.292,-.189,.134,.128,.139,white,16,9);
 g.tube([-.072,.342,-.265],[-.157,.355,-.402],.068,.006,0xffb033,8);
 for(const s of [-1,1]){
  const p=[-.029+.066*s,.396,-.224+.027*s];
  g.ball(...p,.026,.022,.026,0x2d263f,8,5);glint(g,p[0]-.004,p[1]+.019,p[2]-.006,.01);
 }
 turn(g,-.36);
}
function handbell(g){
 loop(g,[0,.208,-.26],.078,.093,.036,bronze,17);
 profile(g,0,.229,0,[
  [-.258,0,0x844820],[-.243,.066,0xffbc36],[-.226,.093,0xc45613],[-.183,.141,0xf59411],[-.128,.17,bronze],[-.063,.184,bronze],[.064,.201,bronze],[.104,.221,0xd25d0d],[.122,.231,0xffed8c],[.14,.24,0xffc748],[.189,.287,0xf09221],[.204,.313,0xa54819],[.227,.327,0xffd567,.283],[.247,.312,0xffed97,.26],[.246,.273,0xe18821,.216],[.214,.25,0x6e321f,.187],[.113,0,0x6e3018]],25,.35);
 g.ball(0,.175,.254,.08,.077,.092,bronze,12,7);
 stroke(g,t=>[-.104-.029*t,.42-.032*t,-.134+.146*t],6,.019,0xfff1a6,.007);
 turn(g,.29);
}
function key(g){
 loop(g,[0,.186,-.193],.174,.166,.061,aqua,27);
 const rod=(z,h,w,c)=>g.box(0,.183,z,w,.106,h,c);
 rod(.139,.504,.126,0x139694);
 g.box(.08,.186,.329,.213,.112,.104,0x3dd3c4);
 g.box(.075,.185,.192,.184,.103,.069,0x24b4b6);
 g.box(-.017,.241,.177,.026,.01,.392,0x8cf9e6);
 for(let j=0;j<2;j++)g.box(0,.191,.02+.071*j,.167,.142,.041,j?0x60e7db:0xf6c05e);
 g.ball(0,.2,-.344,.087,.071,.078,aqua,10,6);
 glint(g,-.02,.266,-.344,.021);
 turn(g,.827);
}
W.registerTokens('clocktown',['面包','陶壶','花窗','鸽子','铜铃','钥匙'],(g,k)=>[bread,jug,rosette,dove,handbell,key][k](g));
function ribbon(g){
 for(const s of [-1,1]){
  // A pleat in each curved, forked tail. The ring of silk above it has
  // both an outside sheen and the darker inside visible through its opening.
  g.patch(10,8,(u,v)=>{
   const a=2*v-1,d=u*(.265+.082*abs(a)),w=.08+.01*u;
   const z=d+.011*a*u;
   return [s*(.043+d*.61+w*a),.14-.093*u+.023*sin(6*u+2*a),z-a*.056,tint(0xe6183d,.83+.22*cos(4*a-u)+.075*sin(u*9))];
  });
  g.patch(25,9,(u,v)=>{
   const a=T*u,d=.5-.5*cos(a),b=2*v-1;
   const x=.027+.329*d+.02*b*sin(a),z=-.012-.094*d+b*(.045+.132*d);
   const y=.218+.121*sin(a)+.04*b*b+.019*sin(5*d-3*b);
   let c=mix(0x841037,0xe41639,clip(.65+.76*sin(a)));
   c=mix(c,0xff9c86,.38*max(0,sin(2*a-.8*b+1.09))**7+.18*abs(b)**7);
   return [s*x,y,z,c];
  });
 }
 g.ball(0,.23,-.012,.103,.148,.124,red,15,8);
 glint(g,-.033,.365,-.019,.021,0xffb09c);
 turn(g,.14);
}
function can(g){
 const p=[.045,.181,.058];
 loop(g,[.251,.195,.059],.13,.144,.04,green,17);
 g.tube([-.072,.101,.097],[-.339,.301,-.137],.082,.037,0x66b523,12);
 g.tube([-.309,.285,-.116],[-.372,.332,-.17],.036,.093,0x438826,12);
 g.ball(-.37,.337,-.176,.084,.045,.082,0xffdc81,10,6);
 for(let i=0;i<4;i++)glint(g,-.369+.036*cos(i*PI/2),.378,-.177+.036*sin(i*PI/2),.011,0xa06729);
 g.turned(...p,[[.211,-.18,0x28643e],[.235,-.148,0x4c9137],[.225,-.113,0x7fcb45],[.214,.045,0x73c326],[.22,.066,0x377539],[.22,.078,0xb5e840],[.194,.125,0x92d426],[.13,.135,0xc3e84a],[.114,.12,0x36742d],[.113,.11,0x1b693c],[0,.111,0x32986a]],21);
 loop(g,add(p,0,.129,0),.129,.128,.017,green,21);
 stroke(g,t=>[.035,.271+.161*sin(t*PI),.058+.185*cos(t*PI)],11,.029,0x62bc21);
 glint(g,-.085,.297,.123,.025,0xfffcab);
 turn(g,.24);
}
function stalks(g){
 for(let i=-2;i<=2;i++){
  const a=i*.367,s=sin(a),c=cos(a),z=.134;
  g.tube([-s*.094,.076,.366],[s*.418,.18,z-c*.418],.021,.013,0x6ca03d,5);
  const p=[.34*s,.163+.007*i,z-.34*c];
  oval(g,p,.083,.09,.173,a,berry,9,6);
  for(let j=0;j<5;j++){
   const k=.24+j*.058,w=.067-j*.004;
   const off=(j%2?1:-1)*.028;
   oval(g,[k*s+off*c,.202+.019*cos(j),z-k*c+off*s],w,w*.943,w*1.34,a-.18,j%2?berry:glaze(0x5833ce,0xaa98ff,0x29205c,.52),7,4);
  }
 }
 for(let s of [-1,1])oval(g,[s*.161,.14,.04],.049,.041,.172,s*1.225,green,9,5);
 g.box(0,.141,.191,.18,.124,.064,0xfbb43f);
 for(let s of [-1,1])oval(g,[s*.078,.194,.194],.041,.044,.091,s*.844,milk,8,5);
 g.ball(0,.218,.195,.046,.046,.049,bronze,9,5);
 turn(g,.198);
}
function shears(g){
 for(const s of [-1,1]){
  const y=.132+.021*s;
  loop(g,[s*.137,y,.226],.105,.133,.053,milk,23,-s*.007);
  const start=[s*.081,y,.132],a=[-.024*s,y+.061,-.055],tip=[-.218*s,y+.014,-.406];
  g.tube(start,[0,y,-.037],.046,.047,0xefebdb,10);
  const edge=[-.02*s,y+.016,-.083],spine=[-.181*s,y+.016,-.123];
  const ridge=[-.154*s,y+.056,-.183];
  facet(g,ridge,a,edge,0xb2c7d3,0xffffff);
  facet(g,ridge,spine,a,0xe2edff,0xffffff);
  facet(g,ridge,tip,spine,0xf9fffc,0xcce2eb);
  facet(g,ridge,tip,edge,0xabc1d1,0xfffefe);
  g.tube(spine,tip,.019,.004,0x71869e,6);
  g.tube(a,spine,.021,.031,0xfdf8ea,6);
 }
 g.ball(0,.212,-.036,.064,.043,.065,0x754328,10,5);
 g.ball(0,.23,-.038,.054,.032,.054,bronze,10,5);
 turn(g,.34);
}
function skep(g){
 const straw=glaze(0xf89811,0xffdb48,0xa34911,.51);
 for(let i=0;i<5;i++){
  const x=i*.02-.03,w=.331-.009*i*i;
  g.ball(x,.219,-.19+.125*i,w,.208-.005*i,.12,straw,17,8);
  stroke(g,t=>[x+w*(-.7+.284*t),.219+(.208-.005*i)*sqrt(1-(-.7+.284*t)**2),-.207+.125*i],4,.013,0xffdf74,.007);
 }
 loop(g,[.046,.245,.337],.074,.078,.025,bronze,12);
 g.ball(.02,.419,-.042,.098,.043,.083,0x6e2e14,13,6);
 g.ball(.027,.442,-.043,.075,.026,.071,0x3b2027,12,6);
 g.ball(-.276,.302,.202,.072,.063,.056,bronze,8,5);
 g.ball(-.246,.329,.20,.022,.06,.048,0x492432,7,4);
 for(let s of [-1,1])oval(g,[-.287,.34,.202+s*.056],.034,.027,.075,-.424*s,milk,8,4);
 turn(g,PI+.14);
}
function wings(g){
 for(const sign of [-1,1]){
  // Each wing is a closed, curved lobe. The vein, scalloped dark hem and
  // pale eye spots follow the same surface as the wing's outer contour.
  for(let upper of [false,true]){
   const p=(a,u,v)=>{
    const x=(upper?.219:.168)+u*cos(a)*(upper?.181:.142);
    const z=(upper?-.114:.15)+u*sin(a)*(upper?.174:.151)-x*(upper?.25:-.11);
    const b=.97+.03*cos(6*a+.2);
    return [sign*x*b,.119+.324*x+.077*(1-u*u)*v,z];
   };
   g.patch(22,9,(u,v,i,j)=>{
    const a=T*u,k=sin(PI*v),h=-cos(v*PI),r=p(a,k,h);
    let c=j===4||j===5?0x113d68:j<5?0x0b748d:mix(0x04aebc,0x9efee6,.57+.30*cos(3*a)*k);
    return [...r,tint(c,.94+.1*sin(4*a)+.1*h)];
   });
   for(const a of upper?[-1.3,-.7,.05]:[.45,1.11]){
    const t=p(a,.786,.85);g.ball(...t,.021,.014,.024,0xfff5bb,6,3);
   }
  }
  stroke(g,t=>[sign*(.023+.088*t),.218+.045*t,-.17-.152*t+.035*t*t],6,.013,0x153352,.006);
  g.ball(.111*sign,.263,-.287,.017,.016,.02,aqua,6,3);
 }
 oval(g,[0,.191,.024],.052,.055,.237,0,aqua,11,7);
 g.ball(0,.214,-.162,.059,.056,.061,0x184665,9,5);
 turn(g,-.192);
}
W.registerTokens('lavender',['缎带','浇花壶','花束','剪刀','蜂巢','蝴蝶'],(g,k)=>[ribbon,can,stalks,shears,skep,wings][k](g));
})(window.WindSpace);

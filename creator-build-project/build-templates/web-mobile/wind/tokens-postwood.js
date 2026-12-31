/* Six things on the forest postmaster's desk. The little sculptures share
 * the board's +Y up / +Z near plane. No printed labels or image planes. */
(function(W){
'use strict';
const {clip,mix,tint,glaze}=W,{sin,cos,PI,pow,abs,max,min,hypot}=Math,T=PI*2;
const poppy=[0xee1e40,0xff7768,0x741731],wine=[0xb91734,0xee3946,0x54172a],
 ivy=[0x58b624,0xb7ed47,0x136032],leaf=[0x269d38,0x7ecf2d,0x0d513c],
 lapis=[0x3845c9,0x8185ff,0x191b62],violet=[0x5c39cb,0xbb8cff,0x2a1d80],
 snow=[0xf9faff,0xfffffc,0x8891b3],warm=[0xfff6da,0xfffffc,0xaf856f],
 bronze=[0xad4911,0xffac2c,0x722418],gold=[0xffa211,0xffdf45,0xaa4711],
 teal=[0x027f9c,0x32dfde,0x0c3b64],aqua=[0x00bfc7,0x71fff1,0x0c668c],
 dark=[0x26324c,0x4b5570,0x141e33];
function frame(g){
 // x, z, height. A stroke is a tube even on the sides of a lifted object.
 function line(path,r,c,n=6){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];
   g.tube([a[0],a[2],a[1]],[b[0],b[2],b[1]],r[i-1]??r,r[i]??r,c,n)
  }
 }
 function bead(x,z,h,w,d,b,pal,a=0,n=14,m=8){
  const u=cos(a),v=sin(a),f=glaze(...pal,.72);
  g.patch(n,m,(i,j)=>{
   const x0=cos(T*i)*sin(PI*j),z0=sin(T*i)*sin(PI*j),y0=-cos(PI*j);
   return [x+u*w*x0-v*d*z0,h+b*y0,z+v*w*x0+u*d*z0,f(u*x0-v*z0,y0,v*x0+u*z0)]
  })
 }
 function spot(x,z,h,r,pal=snow){bead(x,z,h,r,r,r*.86,pal,0,8,5)}
 function pad(x,z,h,w,d,b,pal,roundness=.26){
  const pos=g.positions.length/3,cols=20;
  for(let l=0;l<5;l++){
   const s=[.92,1,1,.918,.56][l],y=h+b*[0,.18,.69,.93,1][l];
   for(let i=0;i<cols;i++){
    const a=T*i/cols,q=cos(a),t=sin(a);
    const light=clip(.49-.34*q-.28*t),k=i+pos+l*cols;
    const c=l<3?mix(pal[2],pal[0],min(1,l*.29+.4*light)):mix(pal[0],pal[1],light*(l===4 ? .77:.92));
    g.v(x+s*w*Math.sign(q)*pow(abs(q),roundness),y,z+s*d*Math.sign(t)*pow(abs(t),roundness),c);
    if(l){const j=k+(i===cols-1?1-cols:1);g.quad(k-cols,k,j,j-cols)}
   }
  }
  for(let i=1;i<cols-1;i++){
   const top=pos+4*cols;g.indices.push(pos,pos+i+1,pos+i,top,top+i,top+i+1)
  }
 }
 function spin(a,center=0){
  const u=cos(a),v=sin(a);
  for(let k=center;k<g.positions.length;k+=3){
   const x=g.positions[k],z=g.positions[k+2];g.positions[k]=x*u-z*v;g.positions[k+2]=x*v+z*u
  }
 }
 return {bead,spot,line,pad,spin}
}
function postbox(g){
 const {pad,bead,spot,line,spin}=frame(g);
 // Cast red enamel with a flared rain hood, deep slot and a protruding letter.
 pad(0,.807,.121,.528,.101,.312,dark);
 pad(0,.074,.028,.558,.712,.631,wine,.36);
 pad(0,.074,.288,.564,.698,.355,poppy,.4);
 for(let s of [-1,1])line([[s*.468,-.12,.589],[s*.459,.572,.583]],.026,0xff7458);
 bead(-.008,-.611,.392,.639,.352,.366,poppy,0,19,9);
 pad(0,-.467,.317,.672,.101,.414,wine);
 line([[-.54,-.482,.754],[-.052,-.47,.773],[.551,-.466,.749]],[.024,.046,.018],0xffb04b);
 pad(0,-.156,.605,.445,.121,.085,wine);
 pad(0,-.162,.682,.371,.068,.067,dark);
 pad(-.018,-.009,.704,.299,.176,.061,warm,.2);
 line([[-.291,-.151,.776],[-.02,.034,.791],[.262,-.151,.776]],.018,0xad7651,5);
 spot(-.02,.017,.796,.042,poppy);
 pad(0,.446,.633,.269,.127,.049,bronze);
 pad(0,.441,.678,.228,.093,.021,gold);
 for(const s of [-1,1])spot(.349*s,.452,.635,.032,warm);
 bead(-.292,-.754,.679,.14,.044,.046,warm,-.39,10,4);
 spin(-.095)
}
function vine(g){
 const {line,bead,spot,spin}=frame(g);
 line([[.073,.361,.144],[.134,.67,.14],[.312,.823,.142],[.483,.728,.156],[.501,.579,.18],[.437,.536,.23]],
  [.085,.068,.061,.046,.038,.009],0x54931a);
 // Sculpted ivy with an angular palmate edge, a bent central rib and low valleys.
 const star=[[0,-1.066],[.211,-.771],[.374,-.399],[.627,-.498],[1.028,-.561],
  [.872,-.082],[.654,.093],[.663,.303],[.79,.52],[.45,.577],[.193,.472],[0,.318]];
 for(let sign of [-1,1]){
  const first=g.positions.length/3;
  const shade=sign>0?leaf:ivy;
  for(let j=0;j<star.length;j++){
   const [x,z]=star[j],p=j/11,fold=[0,.1,-.12,.13,.27,.05,-.18,.08,.18,.13,.03,0][j];
   for(const [d,h] of [[1,.078],[1,.153],[.89,.223],[.58,.395],[.09,.44]]){
    const k=sin(p*PI),c=h<.16?shade[2]:mix(shade[0],shade[1],clip(.22-.18*sign+.66*fold+(d>.88 ? .29:0)-.22*z));
    g.v(sign*x*d,h+k*fold*d*.76+.119*(1-p),.24+(z-.24)*d,c);
   }
   if(j)for(let i=0;i<4;i++){const k=first+j*5+i;g.quad(k-5,k,k+1,k-4)}
  }
  const mid=g.v(0,.489,.24,0xbadd4c);
  for(let j=0;j<11;j++){
   const k=first+j*5;
   g.indices.push(mid,k+4,k+9);if(j>0)g.indices.push(first,k+5,k)
  }
  for(const [x,z,h] of [[.783,-.391,.493],[.59,.444,.414],[.232,-.414,.501]]){
   line([[0,.239,.513],[x*.55*sign,lerp(.22,z,.49),.538],[sign*x,z,h]],[.035,.024,.005],0xdcee6e,5)
  }
 }
 line([[.044,.375,.441],[0,.229,.543],[0,-.238,.561],[0,-.839,.438]],[.048,.043,.033,.011],0xe1f278);
 bead(-.474,-.021,.509,.141,.153,.128,[0x58d57a,0xc6ffac,0x20885f],0,12,7);
 spot(-.526,-.062,.621,.041);spot(.418,-.236,.531,.051);
 spin(-.258)
}
function lerp(a,b,t){return a+(b-a)*t}
function quill(g){
 const {line,spot,spin}=frame(g);
 // The split barbs follow a curved shaft. Individual scallops cut into
 // the outline and each vane changes colour over its rolled outer edge.
 const spine=t=>[-.142+.12*sin(PI*t)+.211*t,.575-1.63*t,.202+.294*sin(PI*t*.81)];
 const marks=[0,.075,.153,.179,.201,.257,.339,.411,.427,.461,.55,.633,.72,.758,.786,.86,.93,1];
 for(const s of [-1,1]){
  const first=g.positions.length/3,pal=s<0?lapis:violet;
  for(let j=0;j<marks.length;j++){
   const t=marks[j],V=spine(t),tooth=(s<0?[3,8,13]:[2,6,11]).includes(j);
   const w=(s<0 ? .502:.624)*pow(max(0,sin(PI*t)),.687)*(tooth ? .39:1);
   for(let i=0;i<5;i++){
    const a=[0,.29,.81,1,1][i],u=a*w;
    const h=V[2]+(.13*sin(PI*a)-a*.21)*w-(i===4 ? .113:0);
    const c=i===4?pal[2]:mix(pal[0],pal[1],clip(.18+.26*sin(.72*j)+.36*a-.19*s));
    g.v(V[0]+s*u,h,V[1]-u*(.37+t*.13),c)
   }
   if(j)for(let i=0;i<4;i++){const k=first+j*5+i;g.quad(k-5,k,k+1,k-4)}
  }
  for(const t of [.14,.32,.54,.69]){
   const [x,z,h]=spine(t),r=sin(t*PI)*.42;
   line([[x,z,h+.061],[x+.51*r*s,z-r*.244,h+.092],[x+.87*r*s,z-r*.366,h+.041]],[.017,.023,.007],s<0?0x7e8cf9:0xb3a3ff,5)
  }
 }
 const P=Array.from({length:10},(_,j)=>{let [x,z,h]=spine(j/9);return [x,z,h+.056]});
 line(P,P.map((_,i)=>.05-.0046*i),0xffdf95);
 line([[-.232,.963,.103],[-.151,.692,.189],[-.143,.52,.268]],[.003,.116,.073],0xffa11b,9);
 line([[-.155,.661,.22],[-.135,.524,.297]],[.117,.103],0xffda6a,10);
 line([[-.222,.952,.12],[-.147,.703,.289]],[.013,.027],0x853721,5);
 spot(-.139,.735,.291,.039,dark);
 spin(.56)
}
function courier(g){
 const {bead,line,pad,spot,spin}=frame(g);
 // Perched courier in profile. Cobalt cap, red scarf and a tiny kraft envelope.
 for(let i=-1;i<2;i++)bead(-.537,.294+.132*i,.212,.362,.102,.107,snow,.42+i*.27,10,6);
 for(let i of [-1,1])bead(.034+.142*i,.652,.188,.135,.097,.084,gold,0,9,4);
 bead(-.051,.199,.414,.576,.477,.408,warm,-.12,15,8);
 bead(.013,-.024,.529,.478,.313,.316,snow,.074);
 bead(.199,-.156,.632,.377,.107,.158,poppy,.311,10,5);
 bead(.378,-.372,.618,.409,.41,.323,snow,-.15,15,8);
 bead(-.242,.2,.697,.45,.256,.218,snow,-.278,12,7);
 for(let i=0;i<3;i++)bead(-.499+i*.087,.095+i*.148,.826,.206,.065,.056,warm,-.321,8,4);
 bead(.516,-.413,.923,.094,.101,.055,dark,0,11,5);
 spot(.49,-.451,.976,.029);
 bead(.499,-.239,.911,.079,.044,.03,[0xfa8782,0xffb297,0xc75e57],0,8,5);
 bead(.288,-.728,.665,.345,.19,.218,lapis,.22,11,6);
 bead(.409,-.671,.836,.403,.077,.084,lapis,.124,10,5);
 spot(.289,-.73,.86,.054,gold);
 pad(.794,.026,.475,.282,.172,.091,warm,.18);
 line([[.531,-.116,.576],[.791,.064,.58],[1.058,-.12,.576]],.021,0xbe703d,5);
 spot(.793,.045,.585,.047,wine);
 line([[.664,-.307,.645],[.91,-.194,.593],[.719,-.134,.63]],[.125,.039,.072],0xff9621,8);
 spin(-.13)
}
function seal(g){
 const {line,pad,bead,spin}=frame(g);
 // Irregular melted edge around a circular die. A raised winged letter
 // remains a simple bright silhouette at the size of a journal stamp.
 const n=48,sides=[[.024,.0,0x8f3410],[.839,.01,0xc5510c],[1,.087,0xac3e0a],
  [1.018,.172,0xf37a09],[.963,.297,0xffac1d],[.863,.313,0xffc632],[.766,.267,0xe78314],
  [.72,.335,0xffc031],[.67,.34,0xffdf6e],[.61,.239,0xb7520c],[.03,.253,0xe89109]];
 g.patch(n,sides.length-1,(t,v,i,j)=>{
  const a=T*t,[r,y,c]=sides[j],f=sin(9*a-.7)*.056+.044*sin(5*a+1.47)+.037*cos(3*a);
  const k=j>=6?0:1;
  return [cos(a)*r*(1+f*k),y+k*.041*f,sin(a)*r*(.967+.86*f*k),tint(c,.929-.152*cos(a+.84))]
 });
 pad(0,0,.25,.398,.262,.145,bronze,.175);
 pad(0,-.029,.389,.371,.218,.067,gold,.161);
 for(const s of [-1,1]){
  line([[s*.351,-.204,.461],[0,.034,.469]],[.024,.044],0xfffaad,6);
  for(let k=0;k<2;k++)line([[s*.371,-.126+.153*k,.34],[s*(.562-.074*k),-.183+.148*k,.31]],[.052,.012],0xffed8e)
 }
 bead(-.552,-.477,.343,.185,.048,.061,[0xffc04b,0xfff8a4,0xe78721],-.84,9,4);
 spin(-.19)
}
function ink(g){
 const {pad,bead,line,spot,spin}=frame(g);
 // Handblown sea-glass square flask, brass collar and cork.
 pad(0,.191,.012,.727,.579,.594,teal,.47);
 pad(0,.21,.375,.683,.498,.319,aqua,.52);
 pad(0,-.363,.126,.321,.423,.454,teal,.35);
 pad(0,-.541,.179,.406,.124,.471,aqua);
 pad(0,-.67,.218,.359,.079,.381,bronze);
 pad(0,-.814,.2,.295,.135,.372,[0xc5833a,0xffcf7d,0x78421f]);
 for(const x of [-.176,.101,.208])spot(x,-.793+x*.21,.585,.026,bronze);
 bead(0,.191,.697,.374,.338,.061,teal,0,16,6);
 bead(0,.238,.748,.239,.2,.083,[0x54e7ee,0xe4fff2,0x0485a2],0,11,6);
 line([[0,-.11,.753],[0,.204,.78]],[.019,.199],0x9cf9fa,12);
 line([[-.448,-.163,.645],[-.535,-.098,.647],[-.561,.135,.668]],[.027,.052,.02],0xe8fff9);
 bead(.367,.558,.64,.147,.044,.038,[0x3debdc,0xbeffff,0x088ca0],-.28,10,4);
 spin(.142)
}
W.registerTokens('postwood',['红邮筒','常春藤','蓝羽笔','白鸽','火漆印','墨水瓶'],(g,k)=>[postbox,vine,quill,courier,seal,ink][k](g));
})(window.WindSpace);

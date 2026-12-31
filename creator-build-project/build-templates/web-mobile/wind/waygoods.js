/* One leg belongs to TWO places. Carry the keepsake that was just
 * earned. The dominant silhouettes, sound and first signal on the other
 * bank belong to the destination. All objects here have solid geometry. */
(function(W){
'use strict';
const {Shape,tint,mix,smooth,clip}=W;
const {sin,cos,PI,sqrt,hypot,abs,min,max}=Math,T=PI*2;
// from, to, conveyance, cargo, topography at the pass, end signal,
// dominant shore on either side, change of relative height.
const legs=[
 ['coast','snow','lift','beacon','pines','snowfall','tidal','frost',1],
 ['snow','rail','train','bell','gallery','maple','frost','maple',-1],
 ['rail','cloud','lift','ticket','bank','windsock','maple','sky',1],
 ['cloud','spring','plane','letter','bank','blossoms','sky','bloom',-1],
 ['spring','fjord','sail','stone','fjord','gull','bloom','frost',0],
 ['fjord','oasis','plane','buoy','bank','palm','frost','sand',1],
 ['oasis','harbor','cart','dates','terrace','flag','sand','sky',-1],
 ['harbor','mossgarden','skiff','roof','willow','maple','tidal','forest',0],
 ['mossgarden','falls','train','lantern','pines','falls','forest','jade',1],
 ['falls','summit','lift','drop','cataract','tea','jade','bloom',1],
 ['summit','paddy','cart','cups','orchard','sheaves','bloom','wheat',-1],
 ['paddy','lagoon','skiff','rice','reeds','gull','wheat','tidal',0],
 ['lagoon','clocktown','sail','horse','haven','clock','tidal','brick',0],
 ['clocktown','lavender','train','lilybell','arches','petals','brick','mauve',1],
 ['lavender','mirrorice','lift','ribbon','pines','snowfall','mauve','frost',1],
 ['mirrorice','bamboo','skiff','ice','gorge','bamboo','frost','forest',0],
 ['bamboo','postwood','train','leafpass','grove','mail','forest','maple',-1],
 ['postwood','windcourt','cart','seal','tailgate','kites','maple','bloom',1],
 ['windcourt','canal','lift','knot','terrace','bell','bloom','tidal',-1],
 ['canal','bistro','skiff','star','arcade','awning','tidal','brick',0],
 ['bistro','citrus','cart','recipe','orchard','citrus','brick','lemon',1],
 ['citrus','library','train','card','arches','letters','lemon','honey',-1],
 ['library','glassbay','lift','album','bank','bell','honey','tidal',-1],
 ['glassbay','riverlight','skiff','twins','arcade','lanterns','tidal','dusk',0],
 ['riverlight','dawnvale','plane','paperboat','bank','balloon','dusk','rose',1],
 ['dawnvale','saltmirror','cart','balloon','salt','flock','rose','opal',-1],
 ['saltmirror','cliffmarket','train','sand','gallery','awning','opal','brick',1],
 ['cliffmarket','bluegrotto','sail','pears','limestone','fireflies','brick','grotto',0],
 ['bluegrotto','atoll','skiff','chart','lagoon','gull','grotto','tidal',0],
 ['atoll','kitehouse','sail','kite','headland','kites','tidal','lemon',0],
 ['kitehouse','airfield','lift','pane','grove','windsock','lemon','sky',1],
 ['airfield','millrace','plane','wing','bank','falls','sky','jade',-1],
 ['millrace','glasshouse','skiff','maple','willow','tulips','jade','bloom',0],
 ['glasshouse','whitesail','cart','tulip','tailgate','flag','bloom','tidal',-1],
 ['whitesail','reedbank','sail','glint','reeds','egret','tidal','jade',0],
 ['reedbank','glowwood','skiff','feather','gorge','fireflies','jade','night',0],
 ['glowwood','kilnyard','cart','glow','grove','sparks','night','honey',1],
 ['kilnyard','starcape','train','clay','arches','stars','honey','night',-1],
 ['starcape','bakehouse','sail','sailnote','haven','steam','night','honey',0]
];
W.roadLetters=Object.create(null);
for(const [from,to,kind,gift,top,call,left,right,grade]of legs)
 W.roadLetters[from]={from,to,kind,gift,top,call,left,right,grade};
const honey=0xf6c568,bone=0xffefcd,pearl=0xfff9e4,sun=0xffdc74,russet=0xb05536,terra=0xc66b4a;
const lake=0x367579,pool=0x599891,mint=0x94d6be,ochre=0xe9a459,timber=0x874d32,brass=0xb77636;
const red=0xc34432,pink=0xe88a81,sky=0xa4dddd,night=0x263d5b,ink=0x403643,grass=0x819d4c,lilac=0x9872aa;
const blue=0x396a88,reed=0xd8b778,glaze=0x73b2ae;
function rod(g,a,b,h,color){g.tube(a,b,h,h,color,8)}
function bud(g,x,y,z,s,h){g.ball(x,y,z,s,s,s,h,10,6)}
function star(g,x,y,z,r,c,arms=4){
 const tip=i=>{const a=T*i/(2*arms),s=i%2?.357*r:r;return [x+sin(a)*s,y+cos(a)*s,z]};
 for(let i=0;i<arms*2;i++){
  const j=g.v(...tip(i),tint(c,.844+.157*(i%2)));
  g.v(...tip(i+1),c);g.v(x,y,z+.243*r,tint(c,1.13));
  g.indices.push(j,j+1,j+2)
 }
}
function flower(g,x,y,z,r,h){
 for(let a=0;a<5;a++)g.ball(x+.572*r*cos(T*a/5),y+.55*r*sin(T*a/5),z,.447*r,.47*r,.212*r,h,8,5);
 g.ball(x,y,z+.148*r,.341*r,.341*r,.162*r,honey,9,6)
}
function leaf(g,p,q,width,color){
 g.patch(8,4,(u,v)=>{
  const y=sin(u*PI),d=width*y*(v-.5);
  return [p[0]+(q[0]-p[0])*u+d,p[1]+(q[1]-p[1])*u+.18*width*y,
   p[2]+(q[2]-p[2])*u+.081*y+.023*(1-abs(v-.5)*2),tint(color,.721+.186*u+.184*v)]
 })
}
function note(g,x,y,z,w,h,c=bone){
 g.box(x,y,z,w,h,.085,c);
 for(const s of [-1,1]){
  rod(g,[x+s*w*.489,y+.473*h,z+.049],[x,y-.094*h,z+.05],.013,ochre);
  rod(g,[x+s*w*.489,y-.473*h,z+.048],[x+s*w*.172,y-.001*h,z+.05],.009,reed)
 }
 g.ball(x,y-h*.097,z+.061,w*.091,w*.091,.041,red,12,7);
 star(g,x,y-h*.097,z+.099,w*.049,honey)
}
function ringbell(g,x,y,z,f,colour=honey){
 const rows=[[.18,0,brass],[.253,.017,colour],[.293,.054,bone],[.278,.089,colour],
 [.231,.113,colour],[.186,.338,colour],[.139,.414,colour],[.058,.443,honey],[.037,.502,timber],[0,.512,brass]];
 g.turned(x,y,z,rows.map(([r,h,c])=>[r*f,h*f,c]),22);
 bud(g,x,y-.017*f,z,.094*f,brass)
}
function glowLamp(g,x,y,z,r,base,light,stars=false){
 g.turned(x,y,z,[[.02,0,timber],[.75,.03,timber],[.799,.19,base],[.657,.269,base],
  [.853,.7,light],[.78,1.356,light],[.571,1.565,light],[.789,1.643,base],[.505,1.936,base],[.291,2.02,honey],[0,2.058,honey]]
  .map(([r0,h,c])=>[r*r0,r*h,c]),24);
 for(let j=0;j<6;j++){
  const a=j*T/6;
  rod(g,[x+.731*r*cos(a),y+.181*r,z+.731*r*sin(a)],[x+.749*r*cos(a),y+1.583*r,z+.749*r*sin(a)],.021*r,brass)
 }
 if(stars)for(let k=0;k<7;k++){
  const a=T*k/7+.22;bud(g,x+.827*r*cos(a),y+r*(.865+.204*sin(3*a)),z+.827*r*sin(a),.092*r,bone)
 }
}
function sprig(g,x,y,z,k,rose){
 rod(g,[x,y,z],[x+.147*k,y+.514,z-.051],.018,grass);
 leaf(g,[x,y+.014,z],[x-.151,y+.324,z+.057],.112,grass);
 leaf(g,[x,y+.102,z],[x+.201,y+.398,z+.02],.107,pool);
 g.turned(x+.147*k,y+.471,z-.051,[[.03,0,red],[.128,.067,rose],[.133,.164,rose],[.103,.23,pink],[0,.19,red]],12)
}
function book(g,b){
 for(const side of [-1,1]){
  const x=side*.212;g.box(x,.325,0,.429,.606,.107,b?lake:red,side*.217);
  g.box(x,.329,.061,.395,.546,.054,bone,side*.217);
  if(side===1)flower(g,x,.376,.094,.146,b?glaze:pink);
  else for(let i=0;i<4;i++)g.box(x,.435-.089*i,.097,.246-(i===3?.104:0),.018,.017,reed,side*.217)
 }
 rod(g,[0,0,.001],[0,.672,.001],.031,brass)
}
function craft(g,gift){
 switch(gift){
 case 'beacon':
  g.turned(0,0,0,[[.274,0,timber],[.259,.067,bone],[.224,.218,bone],[.199,.357,red],[.172,.505,bone],[.221,.518,timber],[.231,.565,timber],[.16,.565,sun],[.16,.731,sun],[.244,.759,red],[.033,.887,red],[0,.921,honey]],20);
  for(let k=0;k<5;k++){const a=k*T/5;rod(g,[.165*cos(a),.542,.165*sin(a)],[.165*cos(a),.766,.165*sin(a)],.013,ink)}
  g.box(0,.116,.251,.093,.15,.034,lake);break;
 case 'windbell':{
  // Same narrow brass lip and red paper tongue as HangingBell40 on
  // the original sixth span. Its support point is the origin of sway.
  const r=1.182,h=.743;
  rod(g,[0,h,0],[0,h-.121*r,0],.018*r,0x954f2b);
  g.turned(0,h,0,[[0,-.375,0x5f3829],[.146,-.375,0x914222],[.162,-.335,0xf8ae43],
   [.156,-.302,0xffeb82],[.122,-.286,0xc97c21],[.111,-.179,0xfabb3d],
   [.067,-.113,0xffdb52],[0,-.103,0xffffb2]].map(([x,y,c])=>[x*r,y*r,c]),18);
  bud(g,-.045*r,h-.195*r,.106*r,.036,0xffffef);
  bud(g,0,h-.395*r,0,.061,0xe07132);
  g.panel([-.048*r,h-.431*r,0],[.046*r,h-.431*r,0],[.076*r,h-.589*r,.052*r],
   [-.011*r,h-.624*r,.043*r],0xdf4224,0xffb959);
  break
 }
 case 'bell':case 'lilybell':
  ringbell(g,0,.148,0,1.14,gift==='bell'?honey:terra);
  if(gift==='bell'){star(g,0,.409,.235,.119,bone,6);bud(g,0,.726,0,.079,sky)}
  else flower(g,0,.426,.237,.112,bone);
  break;
 case 'ticket':case 'leafpass':case 'card': {
  const paper=gift==='ticket'?reed:gift==='leafpass'?mint:bone;
  g.box(0,.316,0,.941,.468,.09,paper);
  for(let h of [-1,1])g.box(0,.319+.201*h,.046,.877,.024,.032,gift==='card'?terra:lake);
  for(let h=0;h<5;h++)bud(g,.212,.156+h*.083,.043,.019,brass);
  if(gift==='leafpass')leaf(g,[-.184,.192,.053],[.009,.45,.061],.153,grass);
  else if(gift==='ticket')star(g,-.106,.319,.047,.147,red,5);
  else flower(g,-.103,.324,.067,.127,ochre);
  g.box(.344,.321,.057,.13,.082,.039,lake);break
 }
 case 'letter':case 'feather':case 'sailnote':
  note(g,0,.278,0,.831,.49);
  if(gift==='feather')leaf(g,[.094,.043,.079],[.44,.752,.127],.141,pearl);
  else if(gift==='sailnote'){star(g,-.262,.343,.049,.079,honey);star(g,.229,.282,.054,.053,ochre)}
  else for(const [x,y,s]of [[0,.54,.149],[-.169,.513,.094],[.165,.533,.075]])g.ball(x,y,-.063,s*1.37,s,s*.9,pearl);
  break;
 case 'stone':
  for(const [i,x,y,r]of [[0,.016,.105,.363],[1,-.074,.293,.294],[2,.061,.469,.183]])g.ball(x,y,0,r,.134,r*.66,i===2?reed:i?pool:0x47646a);
  flower(g,.152,.41,.187,.118,pink);break;
 case 'buoy':
  g.turned(0,0,0,[[.04,0,ink],[.212,.069,lake],[.331,.258,glaze],[.327,.409,bone],[.222,.47,lake],[.18,.6,lake],[.076,.641,reed],[0,.71,ochre]],18);
  for(let k=-1;k<=1;k++)rod(g,[.126*k,.126,.175],[.108*k,.575,.185],.012,bone);
  star(g,0,.342,.334,.093,sun);break;
 case 'dates':
  rod(g,[-.27,0,0],[.217,.691,.011],.027,grass);
  for(let i=0;i<7;i++){
   const a=.223*i-1;
   leaf(g,[a*.22,.411+.167*a,0],[a*.514,.652+.152*a,.067],.089,grass);
   g.ball(.175*cos(i*2.23),.184+.049*i,.13*sin(i*2.23)+.078,.091,.153,.109,i%2?russet:brass,8,5)
  }break;
 case 'roof':
  g.box(0,.219,0,.785,.448,.417,bone);
  for(const d of [-1,1]){
   g.panel([0,.739,-.297],[0,.739,.298],[.479*d,.435,.301],[.479*d,.435,-.291],blue,glaze);
   g.box(d*.249,.26,.214,.139,.162,.039,lake)
  }
  g.panel([-.398,.432,.212],[0,.729,.212],[.398,.432,.212],[0,.432,.213],pearl,bone);
  g.box(0,.154,.217,.176,.303,.036,brass);break;
 case 'lantern':case 'ice':case 'glow':case 'clay':case 'glint':
  glowLamp(g,0,0,0,.378,gift==='ice'?blue:gift==='clay'?russet:lake,
   gift==='ice'||gift==='glint'?sky:gift==='clay'?terra:gift==='glow'?sun:bone,gift!=='lantern');break;
 case 'drop':
  g.turned(0,0,0,[[0,.017,lake],[.174,.053,sky],[.293,.175,pool],[.291,.371,sky],[.168,.593,mint],[0,.82,sky]],22);
  g.ball(-.121,.337,.241,.054,.092,.037,pearl,8,5);break;
 case 'cups':
  for(let d of [-1,1]){
   g.turned(d*.19,.06,0,[[0,0,brass],[.098,0,pearl],[.193,.233,glaze],[.2,.318,pearl],[.153,.333,pearl],[.151,.309,timber],[0,.298,russet]],16);
   g.ball(d*.377,.216,0,.097,.079,.039,pearl);
   g.ball(d*.386,.217,.025,.048,.045,.028,ochre)
  }
  g.ball(0,.066,0,.482,.056,.341,red,17,5);break;
 case 'rice':
  for(let i=-1;i<=1;i++){
   const end=i*.197;rod(g,[0,0,0],[end,.683,.018*i],.017,brass);
   for(let j=0;j<6;j++){
    g.ball(end*(.563+.084*j)+.053*(j%2?1:-1),.414+.057*j,.027*i,.046,.085,.054,j%2?honey:sun,8,4)
   }
  }
  g.tube([0,.164,0],[0,.213,0],.095,.117,red);break;
 case 'horse':
  for(let j=0;j<20;j++){
   const a=j/19,x=.156*cos(a*8.704+.346),y=.472-.328*a-.093*cos(a*7.3);
   bud(g,x,y,0,.126-.094*a,honey)
  }
  g.ball(.095,.567,.007,.192,.164,.118,ochre);
  rod(g,[.173,.536,.024],[.355,.584,.019],.052,ochre);
  bud(g,.169,.633,.103,.031,night);leaf(g,[-.067,.319,.002],[-.273,.536,.043],.134,red);break;
 case 'ribbon':case 'knot':
  for(const d of [-1,1]){
   g.patch(14,5,(u,v)=>{
    const a=1.662*(u-.5),r=.315*sin(u*PI);
    return [d*(.019+.306*sin(u*PI)+.127*v),.344+.193*sin(3.428*a)+.074*v,
     r*.49*cos(3.7*a)+.131*v,tint(gift==='knot'?red:lilac,.783+.415*v)]
   });
   g.panel([d*.073,.386,.079],[d*.145,.371,.053],[d*.339,.021,.077],[d*.209,.072,.042],gift==='knot'?terra:lilac,pink)
  }
  flower(g,0,.359,.196,.137,bone);break;
 case 'seal':
  g.turned(0,0,0,[[.221,.012,brass],[.245,.143,honey],[.228,.188,brass],[.112,.212,timber],[.075,.312,russet],[.18,.536,terra],[.174,.661,red],[0,.729,red]],18);
  star(g,0,.552,.185,.099,bone);break;
 case 'star':
  g.turned(0,0,0,[[.228,0,lake],[.323,.043,blue],[.243,.106,glaze],[0,.112,sky]],19);
  star(g,0,.484,0,.431,sky,5);star(g,0,.472,.119,.213,sun,5);break;
 case 'recipe':case 'album':book(g,gift==='album');break;
 case 'twins':
  rod(g,[-.422,.716,0],[.422,.716,0],.026,timber);
  for(const d of [-1,1]){
   rod(g,[.211*d,.473,0],[.211*d,.717,0],.017,ochre);
   ringbell(g,.211*d,.164+.067*d,0,.722,d===1?glaze:sky);
   g.box(.211*d,.091,0,.073,.195,.018,d===1?red:honey)
  }break;
 case 'paperboat':
  for(const d of [-1,1]){
   g.panel([-.319,.023,0],[.319,.023,0],[.502,.232,.21*d],[-.502,.232,.21*d],red,honey);
   rod(g,[-.5,.233,.22*d],[.502,.233,.22*d],.024,bone)
  }
  glowLamp(g,0,.081,0,.296,red,sun);break;
 case 'balloon':
  g.turned(0,0,0,[[.12,.013,timber],[.16,.177,ochre],[.158,.193,honey],[0,.193,brass]],14);
  for(const d of [-1,1])rod(g,[d*.119,.132,.08],[d*.137,.474,.081],.014,brass);
  g.ball(0,.682,0,.331,.344,.33,(x,y,z,l)=>tint(cos(Math.atan2(z,x)*6)>.01?pearl:terra,.738+.352*l),36,13);break;
 case 'sand':
  g.turned(0,0,0,[[.153,0,lake],[.259,.159,blue],[.278,.364,sky],[.127,.547,sky],[.123,.61,bone],[.095,.621,brass],[.107,.722,timber],[0,.723,brass]],18);
  star(g,0,.349,.287,.152,bone,5);break;
 case 'pears':
  g.turned(0,0,0,[[.282,0,timber],[.417,.313,reed],[.432,.324,brass],[.418,.381,ochre],[0,.356,timber]],22);
  for(let i=0;i<5;i++){
   const a=i*T/5,x=.227*sin(a),z=.222*cos(a);
   g.turned(x,.317,z,[[.118,0,grass],[.147,.111,mint],[.064,.248,grass],[.021,.262,brass],[.017,.327,timber]],11)
  }
  break;
 case 'chart':
  g.box(0,.356,0,.894,.606,.054,night);
  for(const f of [-1,1])rod(g,[.415*f,0,0],[f*.415,.712,0],.048,reed);
  for(const [x,y,r]of [[-.277,.218,.071],[-.148,.417,.076],[.089,.349,.114],[.268,.503,.087]])star(g,x,y,.057,r,sun);
  for(let i=0;i<13;i++)bud(g,-.283+.044*i,.244+.205*i/12+.059*sin(i*.567),.049,.012,bone);
  glowLamp(g,-.324,.023,.221,.168,lake,sun);break;
 case 'kite':
  for(const h of [-1,1])for(const s of [-1,1]){
   g.panel([0,.477,.147],[s*.39,.477,0],[0,h===1?.803:.055,0],[0,.477,.147],h===s?red:pearl,s===1?ochre:bone)
  }
  rod(g,[0,.01,.04],[0,.853,.04],.019,timber);
  rod(g,[-.433,.477,.012],[.433,.477,.012],.019,brass);flower(g,0,.477,.154,.067,honey);break;
 case 'pane':
  g.box(0,.432,0,.637,.757,.096,bone);
  for(let i=-1;i<=1;i++)g.box(.309*i,.432,.063,.037,.767,.069,timber);
  for(let i=0;i<4;i++)g.box(0,.059+.25*i,.093,.686,.034,.056,brass);
  flower(g,.116,.212,.147,.134,pink);break;
 case 'wing':
  for(let j=0;j<4;j++)g.ball(j*.044,.217+.107*j,0,.329+.036*j,.112,.118,j%2?bone:pearl);
  star(g,-.241,.284,.119,.139,red,5);break;
 case 'maple':
  for(let i=0;i<5;i++){
   const a=(i-2)*.626;
   leaf(g,[0,.089,0],[.419*sin(a),.231+.475*cos(a),.027*i],.242,i%2?honey:russet)
  }rod(g,[0,0,.061],[0,.43,.075],.021,timber);break;
 case 'tulip':
  g.turned(0,0,0,[[.164,0,russet],[.221,.246,terra],[.234,.269,pearl],[.236,.321,ochre],[0,.323,timber]],19);
  for(let j=-1;j<=1;j++)sprig(g,.089*j,.315,.087*j,j,j?red:pink);
  break;
 default:throw Error('Missing cargo '+gift)
 }
}
// A crate sits on the rail or on the wooden rack. Pendants are secured
// at their upper hook. No label or sprite substitutes for the item.
W.makeLading=(trip,ride)=>{
 const g=new Shape(),load=new Shape(),name=trip.gift;
 craft(load,name);
 const supports={
  lift:[1.128,-2.561,.617,.621],cart:[-1.674,1.461,.354,.818],
  skiff:[1.864,.698,0,.713],sail:[.423,1.034,.442,.739],
  train:[.836,1.836,.713,.642],plane:[-1.397,.657,.058,.487]
 };
 const [x,y,z,s]=supports[ride.kind];
 const hanging=['windbell','bell','twins','lilybell','knot'].includes(name);
 const post=ride.kind==='skiff'||ride.kind==='sail'||ride.kind==='plane';
 if(post){
  const root=ride.kind==='plane'?[-1.379,.42,.036]:ride.kind==='sail'?[.435,.524,0]:[1.832,.424,0];
  rod(g,root,[x,y-.016,z],.047,brass)
 }
 if(ride.kind==='train')for(let a of [-1,1])rod(g,[x+.177*a,1.535,.618],[x+.177*a,y,.707],.031,brass);
 g.box(x,y-.023,z,.924*s,.076,.591*s,timber);
 g.box(x,y+.016,z,.953*s,.024,.617*s,honey);
 const attachment=[x,y+.029+.036*s,z];
 if(hanging){
  const high=y+.936*s;
  rod(g,[x,y-.026,z-.241],[x,high,z-.241],.043,timber);
  rod(g,[x,high,z-.241],[x,high,z+.047],.027,brass);
  rod(g,[x,high,z],[x,y+.719*s,z],.014,honey)
 }
 return {g,load,s,name,attachment,hanging}
};
})(window.WindSpace);

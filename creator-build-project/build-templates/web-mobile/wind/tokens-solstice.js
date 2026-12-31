/* Small keepsakes modelled for an overhead lens. The same geometry travels
 * from the surface to the lifted piece and the tiny destination icon. */
(function(W){
'use strict';
const {glaze,mix,tint,clip}=W,{sin,cos,PI,abs,hypot,max,min,pow,sign}=Math,T=2*PI;
const red=[0xf32843,0xff7d69,0x811930],garnet=[0xb71b39,0xf52d47,0x5e1c30],
 leaf=[0x61b928,0xc2ed51,0x116441],pine=[0x27943e,0x91da38,0x104339],
 iris=[0x3647c6,0x819afb,0x1b215b],dusk=[0x273483,0x5866ce,0x12143b],
 milk=[0xfff4d6,0xfffffc,0xb38068],snow=[0xf1f7ff,0xffffff,0x92a4c6],
 frost=[0xd9f4ff,0xffffff,0x617fb2],metal=[0x9cd0ec,0xffffff,0x475a8c],
 honey=[0xf99b1a,0xffdf52,0xa94516],bronze=[0x984c26,0xffad42,0x4b2926],
 aqua=[0x00bfc7,0x73fbf0,0x11608c],teal=[0x0a879d,0x25d6d5,0x134567],
 ink=[0x2a2537,0x485166,0x131429];
function pill(x,z,w,d,r,n=3){
 const out=[];
 for(let k=0;k<4;k++){
  const u=k===0||k===3?1:-1,v=k<2?1:-1;
  for(let j=0;j<=n;j++){
   const a=(k+j/n)*PI/2;out.push([x+u*(w-r)+r*cos(a),z+v*(d-r)+r*sin(a)])
  }
 }
 return out
}
const loop=(x,z,w,d,n=16,phase=0)=>Array.from({length:n},(_,i)=>[x+w*cos(i*T/n+phase),z+d*sin(i*T/n+phase)]);
// Ear clipping keeps the notches on tickets, ear flaps and curved blades open.
function cap(g,p,start){
 const uv=p.map((_,k)=>k);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const side=sign(p.reduce((s,a,j)=>s+cross([0,0],a,p[(j+1)%p.length]),0));
 let tries=uv.length*uv.length,k=0;
 while(uv.length>2&&--tries){
  const n=uv.length;k%=n;
  const a=uv[(k+n-1)%n],b=uv[k],c=uv[(k+1)%n];
  if(side*cross(p[a],p[b],p[c])<1e-8||uv.some(i=>i!==a&&i!==b&&i!==c&&
     side*cross(p[a],p[b],p[i])>=-1e-9&&side*cross(p[b],p[c],p[i])>=-1e-9&&side*cross(p[c],p[a],p[i])>=-1e-9)){k++;continue}
  g.indices.push(start+a,start+b,start+c);uv.splice(k,1)
 }
}
function tools(g){
 // In this sculptor the first two coordinates refer to the visible silhouette.
 // Height is the third argument, measured up from the local ground.
 function bead(x,z,h,w,d,r,pal,rot=0,n=12,m=7){
  const a=cos(rot),b=sin(rot),color=glaze(...pal,.71);
  g.patch(n,m,(u,v)=>{
   const k=cos(PI*(v-.5)),j=sin(PI*(v-.5)),l=k*cos(u*T),s=k*sin(u*T);
   return [x+a*w*l-b*d*s,h+j*r,z+a*d*s+b*w*l,color(a*l-b*s,j,a*s+b*l)]
  })
 }
 function spot(x,z,h,r,pal=snow,n=7,m=4){bead(x,z,h,r,r,r*.82,pal,0,n,m)}
 function pipe(points,rad,c,n=6){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];
   g.tube([a[0],a[2],a[1]],[b[0],b[2],b[1]],rad[i-1]??rad,rad[i]??rad,c,n)
  }
 }
 function plate(p,h,d,pal,k=.90){
  const start=g.positions.length/3,len=p.length;
  let cx=0,cz=0;
  for(const [x,z] of p){cx+=x/len;cz+=z/len}
  for(let j=0;j<4;j++){
   const s=[.96,1,1,k][j],y=h+d*[0,.18,.73,1][j];
   for(const [x,z] of p){
    const warm=clip(.54-.36*(x-cx)-.43*(z-cz));
    const c=j<2?mix(pal[2],pal[0],.31*warm):j===2?mix(pal[2],pal[0],.27+.56*warm):mix(pal[0],pal[1],.82*warm);
    g.v(cx+(x-cx)*s,y,cz+(z-cz)*s,c)
   }
   if(j)for(let l=0;l<len;l++){
    const a=start+(j-1)*len+l,b=start+(j-1)*len+(l+1)%len;
    g.quad(a,b,b+len,a+len)
   }
  }
  cap(g,p,start);cap(g,p,start+3*len)
 }
 function bend(angle,from=0){
  const a=cos(angle),b=sin(angle);
  for(let i=from;i<g.positions.length;i+=3){
   const x=g.positions[i],z=g.positions[i+2];g.positions[i]=x*a-z*b;g.positions[i+2]=x*b+z*a
  }
 }
 return {bead,spot,pipe,plate,bend}
}
W.registerTokens('mirrorice',['毛帽','松枝','冰鞋','雪花','提灯','小鱼'],(g,k)=>{
 const {bead,spot,pipe,plate,bend}=tools(g);
 if(k===0){
  // Pompon, soft winter earflaps, and a wool cuff with three embroidered diamonds.
  for(const s of [-1,1]){
   bead(.559*s,.389,.23,.204,.365,.174,garnet,-.25*s);
   pipe([[.60*s,.54,.26],[.70*s,.732,.23],[.77*s,.802,.21]],[.069,.047,.038],0xb52239);
   spot(.765*s,.815,.23,.122,red,8,5)
  }
  bead(0,-.069,.407,.772,.704,.408,red,0,21,12);
  bead(.052,-.741,.402,.239,.21,.194,milk);
  for(let i=0;i<6;i++)spot(.052+.178*cos(T*i/6),-.741+.14*sin(T*i/6),.45,.093,milk);
  plate(pill(0,.291,.788,.201,.155),.358,.367,garnet);
  bead(-.335,-.403,.722,.15,.041,.054,[0xff8873,0xffd2a8,0xfb5658],-.36,9,5);
  for(let i=-1;i<=1;i++){
   const x=i*.396;
   plate([[x-.148,.286],[x,.129],[x+.148,.286],[x,.443]],.706,.067,i?milk:honey,.75);
   if(!i)spot(x,.284,.78,.059,milk)
  }
  bend(.18)
 }else if(k===1){
  // Compact pine spray. Fluted clusters of waxy needles and two bronze cones.
  pipe([[0,.85,.11],[0,.18,.16],[.119,-.815,.17]],[.097,.086,.023],0x884527);
  for(let j=0;j<4;j++)for(const s of [-1,1]){
   const z=.445-.284*j,x=.04*j,w=.75-j*.13,hr=.225+j*.053;
   const a=[[x,z+.172],[x+s*w*.67,z+.045],[x+s*w,z-.39],[x+s*w*.67,z-.318],
     [x+s*w*.81,z-.587],[x+s*w*.25,z-.415],[x,z-.141]];
   plate(a,hr-.16,.222,j%2?leaf:pine,.8);
   pipe([[x,z+.09,hr+.061],[x+s*w*.37,z-.076,hr+.074],[x+s*w*.73,z-.384,hr+.085]],[.045,.044,.013],0xb9ee50,5)
  }
  bead(.117,-.635,.27,.277,.422,.235,leaf,.09);
  for(const s of [-1,1]){
   const x=-.036+.197*s,z=.476+s*.067;
   bead(x,z,.391,.207,.295,.186,bronze,.38*s);
   for(let i=0;i<5;i++)spot(x+.065*(i%2?1:-1),z-.153+.078*i,.551-.012*abs(i-2),.076,i%2?bronze:honey,6,4)
  }
  bend(.63)
 }else if(k===2){
  // A lace-up figure skate with a curved polished runner and toe pick.
  const boot=[[-.845,-.86],[-.134,-.86],[-.076,-.413],[.178,-.181],[.622,-.097],[.802,-.012],[.906,.143],[.852,.315],[.674,.39],[-.76,.39],[-.83,.307]];
  plate(boot,.067,.37,dusk);plate(boot,.345,.327,iris,.869);
  plate(pill(-.482,-.803,.426,.115,.079),.397,.327,snow);
  plate(pill(.016,.407,.876,.084,.052),.193,.214,ink);
  for(let x of [-.566,.448])plate(pill(x,.559,.095,.172,.032),.114,.178,metal);
  plate([[-.867,.666],[.321,.666],[.712,.626],[.933,.478],[.879,.69],[.68,.757],[-.902,.817]],.05,.258,metal);
  pipe([[-.777,.715,.322],[.415,.716,.322],[.724,.67,.322]],[.024,.036,.008],0xffffff);
  for(let j=0;j<3;j++){
   const x=-.31+j*.119,z=-.481+j*.216;
   pipe([[x-.158,z+.079,.691],[x+.145,z-.047,.683]],.039,0xffefdd);
   spot(x-.161,z+.081,.709,.055,honey)
  }
  bead(.53,.104,.673,.18,.034,.033,frost,-.133,8,4);
  bend(-.127)
 }else if(k===3){
  // Six vitreous arms. The small hexagonal cut stone is set above the central boss.
  plate(loop(0,0,.376,.376,6),.058,.281,metal);
  for(let i=0;i<6;i++){
   const start=g.positions.length;
   plate([[.108,-.117],[.502,-.109],[.583,-.309],[.74,-.307],[.691,-.118],
    [.912,-.098],[1,0],[.912,.098],[.691,.118],[.74,.307],[.583,.309],[.502,.109],[.108,.117]],.032,.293,frost,.94);
   plate([[.24,-.078],[.878,-.054],[.945,0],[.878,.054],[.24,.078]],.307,.071,snow);
   pipe([[.338,0,.38],[.864,0,.38]],[.021,.008],0xffffff,5);
   bend(i*T/6+.19,start)
  }
  plate(loop(0,0,.307,.307,6),.30,.169,snow,.76);
  plate(loop(0,0,.198,.198,6),.447,.101,aqua,.74);
  spot(-.04,-.047,.552,.065,snow)
 }else if(k===4){
  // Burning oil lantern. A wire bail and two curved guard wires surround the glass.
  const handle=Array.from({length:11},(_,j)=>[-.516*cos(j*PI/10),-.253-.765*sin(j*PI/10),.235]);
  pipe(handle,.061,0x6b3732);
  for(const s of [-1,1]){
   pipe([[.39*s,.66,.178],[.657*s,.39,.226],[.668*s,-.052,.246],[.381*s,-.531,.212]],[.074,.094,.078,.044],0xc96921)
  }
  plate(pill(0,.687,.553,.142,.124),.041,.389,bronze);
  bead(0,.083,.459,.586,.663,.433,honey,0,19,12);
  plate(pill(0,-.509,.449,.113,.07),.187,.432,bronze);
  plate(pill(0,-.648,.272,.137,.058),.109,.367,honey);
  for(let j=-1;j<=1;j++)pipe([[j*.141,-.546,.611],[j*.141,-.452,.633]],.032,0x422940,5);
  plate([[0,-.365],[.254,.076],[.061,.45],[-.24,.102]],.847,.075,[0xffdc61,0xfff6ac,0xfc8317]);
  spot(.024,.106,.939,.119,milk);
  bead(-.298,-.183,.799,.081,.139,.05,milk,.385,9,5);
  bend(-.118)
 }else{
  // Curved alpine char with a deeply forked tail and flecks along its back.
  plate([[-.244,.52],[-.144,.066],[.327,.1],[.436,.47],[.302,.61]],.092,.196,teal);
  plate([[-.17,-.189],[.039,-.6],[.346,-.654],[.34,-.201]],.15,.128,aqua);
  plate([[.445,-.168],[.611,-.497],[.59,-.802],[.867,-.703],[.926,-.503],[1.167,-.536],[1.049,-.232],[.697,.061]],.054,.257,aqua);
  const fish=glaze(...aqua,.92);
  g.patch(17,15,(u,v)=>{
   const a=u*T,k=sin(v*PI)**.61*(1.29-.745*v),s=sin(a),c=cos(a),z=-.52*v*v+.262;
   return [-.914+1.67*v,.378+(.38*s)*k,z+.457*c*k,fish(v*1.9-.95,s,c)]
  });
  bead(-.562,.199,.666,.179,.178,.108,snow);
  spot(-.596,.197,.771,.102,ink);spot(-.625,.149,.831,.039);
  for(let j=0;j<4;j++){
   const x=-.271+.173*j,z=.07-.095*j;
   spot(x,z,.719-.023*j,.056,frost)
  }
  bead(.07,.302,.69,.261,.114,.057,teal,-.284);
  bend(.163)
 }
});
W.registerTokens('bamboo',['纸伞','青蛙','小火车','竹叶车票','竹笋','青雨靴'],(g,k)=>{
 const {bead,spot,pipe,plate,bend}=tools(g);
 if(k===0){
  // A fourteen-rib mulberry-paper parasol, lacquered bamboo shaft and hook.
  const n=14;
  pipe([[0,-.175,.352],[0,.81,.096],[.059,.949,.096],[.198,.987,.094],[.307,.88,.094],[.307,.768,.094]],
   [.041,.067,.082,.073,.066,.061],0x954c20,7);
  for(let j=0;j<n;j++){
   const a=j*T/n;
   g.patch(4,6,(u,v)=>{
    const t=a+u*T/n,r=v*(.862+.037*cos(T*u));
    const k=.8-.29*cos(t)-.21*sin(t)-.14*sin(PI*u)-v*.25;
    let col=mix(0x92142d,0xff2c3d,clip(k));
    col=mix(col,0xff8368,clip((k-.61)*.76));if(v===1)col=mix(col,0x761239,.63);
    return [r*cos(t),.763-.196*v-.396*v*v-.049*v*sin(PI*u),r*sin(t)*.785-.142,col]
   });
   const point=r=>[r*.899*cos(a),r*.705*sin(a)-.142,.763-.196*r-.396*r*r];
   pipe([point(.12),point(.54),point(.999)],[.012,.016,.017],j%2?0xe77549:0xf6aa66,4);
   const b=a+PI/n;
   if(!(j%2))spot(.646*cos(b),-.142+.507*sin(b),.412,.042,milk,6,3);
  }
  plate(loop(0,-.142,.184,.146,14),.647,.121,honey);
  spot(0,-.142,.77,.095,garnet,8,5);
  bend(-.218)
 }else if(k===1){
  // Rain frog. Deliberately broad eyes, cupped toes and a small lemon-coloured chin.
  for(const s of [-1,1]){
   bead(.535*s,.338,.169,.231,.321,.143,pine,-s*.273,10,6);
   for(let j=0;j<3;j++)spot((.377+j*.136)*s,.634-.049*abs(1-j),.138,.098,leaf,7,4)
  }
  bead(0,.09,.366,.739,.565,.365,leaf,0,17,10);
  bead(0,.309,.636,.468,.241,.132,[0xdce966,0xfff9b9,0x5aa834],0,11,6);
  for(const s of [-1,1]){
   const x=.407*s;
   spot(x,-.302,.484,.336,leaf,11,7);
   spot(x,-.321,.697,.212,milk,10,6);
   spot(x+.011,-.323,.813,.136,ink,9,5);
   spot(x-.024,-.361,.913,.048,snow,7,4);
   bead(.498*s,.116,.661,.118,.061,.045,[0xff9572,0xffd59e,0xc85442],s*.142,8,5);
  }
  pipe([[-.242,.187,.728],[-.078,.259,.767],[.085,.259,.767],[.247,.187,.728]],.021,0x394129,6);
  bend(.09)
 }else if(k===2){
  // The blue local approaching head on, with rounded side pillars, destination
  // glass, a pair of amber headlights and a sprung buffer under the windows.
  for(const s of [-1,1]){
   plate(pill(s*.405,.497,.112,.287,.067),.017,.236,ink);
   plate(pill(s*.642,-.012,.096,.142,.045),.11,.188,metal)
  }
  plate(pill(0,0,.625,.717,.214,5),.17,.596,dusk,.92);
  plate(pill(0,-.019,.617,.658,.189,5),.632,.207,iris,.922);
  plate(pill(0,-.571,.483,.094,.077),.795,.099,metal);
  plate(pill(0,-.274,.548,.244,.091),.829,.068,dusk,.95);
  for(const s of [-1,1]){
   plate(pill(.249*s,-.261,.211,.174,.054),.884,.063,[0x5271af,0xb2e7ff,0x21396b]);
   plate(pill(.419*s,.255,.106,.083,.068),.81,.091,honey);
   spot(.419*s,.259,.914,.053,milk);
   const x=s*.237;
   plate([[x-.157,-.113],[x+.036,-.429],[x+.131,-.429],[x-.051,-.113]],.947,.011,frost)
  }
  plate(pill(0,.038,.544,.036,.031,2),.828,.058,milk);
  plate(pill(0,.213,.186,.115,.045),.829,.063,dusk);
  for(let i=-1;i<=1;i++)pipe([[-.112,.209+.049*i,.901],[.112,.209+.049*i,.901]],.014,0x9bc4ec,5);
  plate(pill(0,.516,.542,.081,.079),.79,.108,iris);
  plate(pill(0,.64,.29,.067,.041),.632,.138,ink);
  spot(0,-.55,.95,.087,honey);
  bend(-.146)
 }else if(k===3){
  // A leafy sprig is pressed into the old cream ticket. Deep cutouts,
  // a punched stub and the vermilion seal remain legible at icon scale.
  const path=[[-.895,-.538],[-.781,-.642],[.783,-.642],[.895,-.511],[.895,-.139],[.756,-.089],[.725,0],[.756,.089],[.895,.139],[.895,.517],[.78,.642],[-.78,.642],[-.895,.515],[-.895,.136],[-.775,.09],[-.725,0],[-.775,-.09],[-.895,-.139]];
  plate(path,.01,.229,bronze,.984);
  plate(path,.167,.146,[0xfaf2da,0xfffef4,0xb49b81],.955);
  for(let s of [-1,1])pipe([[-.73,.514*s,.327],[.745,.514*s,.327]],.024,0x387d86,6);
  for(let i=-2;i<=2;i++)pipe([[.41,.197*i-.045,.314],[.41,.197*i+.045,.314]],.016,0x744c3d,5);
  pipe([[-.598,.378,.338],[-.243,.021,.342],[.194,-.326,.345]],[.051,.041,.016],0x23664d,6);
  plate([[-.312,.119],[-.527,.036],[-.611,-.109],[-.604,-.396],[-.438,-.29],[-.306,-.113]],.321,.076,pine,.87);
  plate([[-.32,.111],[-.063,.061],[.132,.14],[.301,.372],[.012,.334],[-.148,.27]],.326,.079,pine,.912);
  plate([[-.207,-.004],[-.223,-.206],[-.062,-.36],[.214,-.409],[.059,-.185],[-.133,-.069]],.326,.083,leaf,.861);
  pipe([[-.301,.114,.41],[-.068,.167,.413],[.163,.286,.41]],[.017,.016,.006],0xb6e981,4);
  plate(loop(.18,-.097,.119,.119,14),.313,.056,red);
  plate(loop(.591,.216,.119,.119,12),.31,.048,garnet);
  plate(loop(.591,.216,.069,.069,12),.344,.04,milk);
  bend(-.438)
 }else if(k===4){
  // Spring shoot. Rolled golden sheaths overlap in alternating directions.
  bead(0,-.058,.354,.581,.78,.339,bronze,-.075);
  for(let s of [-1,1])bead(s*.095,-.753,.267,.121,.375,.112,s>0?leaf:pine,.45*s);
  for(let j=0;j<4;j++){
   const x=(j%2?-1:1),z=-.626+j*.305,w=.35+.099*j;
   const shell=[[x*w*.065,z-.288],[x*w*.72,z-.047],[x*w,z+.228],[x*w*.975,z+.38],[x*w*.576,z+.484],[0,z+.51],[-x*w*.565,z+.473],[-x*w*.914,z+.396],[-x*w,z+.162],[-x*w*.468,z+.081]];
   const h=.21+j*.098;
   plate(shell,h,.353,j%2?honey:[0xee7e13,0xffcd40,0x8a4514],.855);
   pipe([[x*w*.081,z-.235,h+.35],[-x*w*.393,z+.093,h+.354],[-x*w*.793,z+.196,h+.355]],[.015,.042,.037],0xffda68,6)
  }
  bead(0,.713,.733,.562,.109,.071,honey);
  for(let j=-1;j<=1;j++)spot(.218*j,.658-.09*abs(j),.859,.044,bronze,6,3);
  bend(.215)
 }else{
  // Single duckbill boot in lagoon-green rubber, with a gingko buckle and heel loop.
  const boot=[[-.716,-.792],[.061,-.792],[.027,-.013],[.157,.085],[.558,.119],[.781,.229],
   [.875,.429],[.82,.649],[.655,.726],[-.589,.726],[-.7,.574]];
  plate(pill(-.476,-.864,.132,.21,.085),.083,.219,teal);
  plate(boot,.05,.35,teal);plate(boot,.269,.326,aqua,.86);
  plate(pill(.074,.688,.835,.124,.103),.098,.341,honey);
  for(let j=-3;j<=3;j++)plate(pill(.078+.206*j,.802,.064,.05,.027,2),.192,.144,bronze);
  plate(pill(-.327,-.693,.49,.129,.087),.267,.396,teal);
  pipe([[-.648,-.725,.688],[.014,-.725,.688]],.047,0x81f9f2);
  plate([[-.309,.025],[-.588,-.183],[-.501,-.319],[-.324,-.235],[-.185,-.397],[-.066,-.241]],.58,.101,honey);
  pipe([[-.306,.034,.695],[-.344,.156,.64]],.026,0xffffb2);
  bead(.545,.288,.604,.169,.049,.052,frost,.284);
  bend(-.218)
 }
});
})(window.WindSpace);


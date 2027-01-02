import type { Surface, Figure, Drive, Accent } from './PlaceAudio';

// Tiny, non-musical contact recordings made at run time. Unit-normalised
// short bodies and friction are mixed by the same master vca as the beds.
type Grain = 'soft'|'grain'|'foam'|'wood'|'thread'|'water'|'glass';
type Course = [Grain,number,number,number,number,number];
// noise colour, density, roughness, cavity mode, secondary mode, ring decay
const materials:Record<Surface,Course>={
 sand:['grain',.64,.021,344,931,.022],
 leaf:['grain',.80,.0075,511,1564,.024],
 moss:['soft',.27,.011,292,758,.034],
 snow:['grain',.528,.04,311,731,.038],
 cloud:['foam',.205,.013,583,1267,.09],
 stone:['wood',.61,.038,923,2118,.046],
 clay:['wood',.41,.018,733,1730,.066],
 wetclay:['soft',.169,.006,879,2117,.059],
 chartcloth:['thread',.228,.0067,327,869,.035],
 flour:['soft',.296,.007,258,643,.032],
 porcelain:['wood',.43,.008,967,2471,.048],
 enamel:['water',.172,.0031,612,1718,.056],
 seedbed:['grain',.558,.0093,452,1308,.021],
 beeswax:['soft',.166,.0029,381,1237,.014],
 dampCotton:['thread',.357,.0127,361,821,.013],
 pattern:['thread',.232,.017,463,872,.022],
 wetReed:['grain',.412,.015,311,938,.016],
 felt:['thread',.163,.0035,234,762,.027],
 quay:['grain',.379,.0064,463,1183,.024],
 spring:['water',.212,.0052,766,1651,.032],
 floorboard:['wood',.233,.0019,276,1163,.037],
 pontoon:['wood',.177,.006,268,764,.055],
 willow:['thread',.278,.0042,386,913,.026],
 wood:['wood',.24,.015,389,981,.05],
 wetwood:['wood',.18,.01,333,821,.049],
 paper:['thread',.78,.007,531,1562,.022],
 wicker:['thread',.293,.0037,567,1239,.022],
 cloth:['thread',.382,.034,246,679,.035],
 glass:['glass',.29,.01,1392,3391,.161],
 water:['water',.254,.005,506,1138,.067],
 ice:['glass',.57,.019,1107,2671,.106],
};
const rate=24000,tau=6.283185307179586,clamp=(x:number)=>Math.max(0,Math.min(1,x));
class Block {
 data:Float32Array;
 constructor(seconds:number,private seed:number){this.data=new Float32Array(Math.round(rate*seconds))}
 random(){return ((this.seed=Math.imul(this.seed,1664525)+1013904223|0)>>>0)/4294967296}
 // A damped impact. Change in the size of an air pocket sweeps the
 // frequency of a droplet. Harder surfaces retain a short inharmonic ring.
 ping(at:number,frequency:number,amount:number,decay:number,sweep=0,attack=.0016){
  const p=this.data,step=tau*frequency/rate,first=Math.round(at*rate);
  const last=Math.min(p.length,first+Math.ceil(decay*6.7*rate));
  let a=0,v=amount;
  const fall=Math.exp(-1/(rate*decay)),rise=1/(attack*rate);
  for(let j=first;j<last;j++){
   const n=j-first;
   p[j]+=Math.sin(a)*clamp(n*rise)*v;
   a+=step*(1+sweep*n/(n+rate*.032));v*=fall
  }
 }
 noise(at:number,duration:number,amount:number,tone:number,attack=.009,flutter=0){
  const first=Math.round(at*rate),n=Math.round(duration*rate),p=this.data,last=Math.min(p.length,first+n);
  let lp=0,slow=0;
  for(let j=first;j<last;j++){
   const t=(j-first)/rate,env=clamp(t/attack)*clamp((duration-t)/(duration-attack));
   lp+=tone*(this.random()*2-1-lp);slow+=tone*.16*(lp-slow);
   p[j]+=(lp-slow)*env*env*amount*(flutter?1+.4*Math.sin(t*flutter*tau):1)
  }
 }
 drop(t:number,k:number,g:number){
  this.noise(t,.072,g*.53,.57,.003);
  this.ping(t+.003,569*k,g*.88,.016,.554,.001);
  this.ping(t+.01,1187*k,g*.307,.028,.524,.003);
  this.ping(t+.027,385*k,g*.23,.054,.195,.004);
 }
 knock(t:number,k:number,g:number){
  this.ping(t,307*k,g,.039,-.082);this.ping(t,829*k,g*.52,.027);
  this.ping(t,1444*k,g*.31,.015);this.noise(t,.057,.89*g,.6,.0018)
 }
 finish(peak:number,loop=false){
  const a=this.data,n=a.length;
  let m=1e-7;
  for(let j=0;j<n;j++){
   const gate=loop?Math.min(1,j/147,(n-1-j)/147):Math.min(1,(n-1-j)/423);
   a[j]*=gate;m=Math.max(m,Math.abs(a[j]))
  }
  const gain=peak/m;
  for(let j=0;j<n;j++)a[j]*=gain;
  return a
 }
}

export function contact(surface:Surface,drag:boolean,rank:number):Float32Array {
 const [type,tone,specks,f1,f2,fade]=materials[surface];
 const k=1+rank*.084,b=new Block(drag?.889:type==='glass'?.776:.453,79193+f1*7283+rank*1237);
 if(surface==='pattern'||surface==='wetReed'){
  const cane=surface==='wetReed';
  if(drag){
   // Tailor's chalk powders the fabric with soft, granular catches.
   // The basket has a much slower bump as the fingertip crosses ribs.
   b.noise(.001,.882,cane?.073:.203,cane?.082:.329,.028,cane?7.71:19.92);
   const n=cane?8:19;
   for(let j=0;j<n;j++){
    const t=.003+(.842*j+.605*b.random())/n;
    b.noise(t,cane?.116:.035,cane?.203:.148,cane?.189:.389,cane?.017:.004);
    if(cane)b.ping(t+.009,391+92*b.random(),.048,.017,-.329,.005)
   }
   return b.finish(cane?.216:.166,true)
  }
  if(cane){
   // Wet bamboo flexes before a bead of water breaks free.
   b.noise(.002,.184,.342,.136,.019,8);
   b.ping(.004,291*k,.092,.032,-.174,.009);
   b.ping(.021,519*k,.061,.023,-.171,.009);
   b.ping(.047,438*k,.109,.033,.518,.007);
   if(rank>0)b.ping(.099,626*k,.047,.027,.257,.008)
  }else{
   // Short brushed silk followed by a muted wooden runner.
   b.noise(.001,.142,.406,.156,.016,17);
   b.noise(.032,.131,.162,.225,.023,29);
   b.ping(.012,f1*k,.136,.025,-.197,.008);
   b.ping(.026,f2*k,.053,.014,-.14,.006)
  }
  return b.finish(cane?.249:.218)
 }
 if(surface==='beeswax'||surface==='dampCotton'){
  const cotton=surface==='dampCotton';
  if(drag){
   // Sticky ridges slip in short irregular bursts. The wet threads
   // instead carry a continuous drag, softened by a film of water.
   b.noise(.001,.882,.103,cotton?.104:.065,.037,cotton?3.8:4.16);
   const pulls=cotton?6:9;
   for(let i=0;i<pulls;i++){
    const t=.003+.811*(i+.933*b.random())/pulls;
    b.noise(t,cotton?.284:.059,.138,.051+tone*.32*b.random(),cotton?.101:.022,4.36);
    if(cotton)b.ping(t+.027,276+366*b.random(),.016,.028,-.083,.018);
    else b.ping(t+.026,273+431*b.random(),.037,.006,-.139,.002)
   }
   return b.finish(cotton?.188:.184,true)
  }
  if(cotton){
   b.noise(.002,.145,.429,.122,.022,6);
   b.ping(.007,f1*k,.129,fade*1.91,-.16,.009);
   b.ping(.024,561*k,.066,.027,.289,.008);
   b.noise(.018,.165,.191,.25,.023);
   b.ping(.069,1087*k,.031,.023,.109,.006);
   if(rank>0)b.ping(.103,1072*k,.061,.009,.247)
  }else{
   b.ping(.001,f1*k,.272,fade,-.194,.002);
   b.noise(.002,.063,.617,tone,.003);
   b.ping(.014,f2*k,.097,.011,.057);
   b.noise(.067,.06,.137,.311,.001,39);
   if(rank>0)b.ping(.077,487*k,.109,.013,.247,.002)
  }
  return b.finish(cotton?.222:.426)
 }
 if(surface==='seedbed'||surface==='felt'){
  const earth=surface==='seedbed';
  if(drag){
   if(earth){
    // Uneven releases as a finger leaves each tuft.
    b.noise(.002,.882,.257,.394,.041,18);
    for(let i=0;i<17;i++){
     const t=.031+i*.047+.03*b.random();
     b.noise(t,.057,.134,.41,.009,7.5);
     b.ping(t+.009,336+456*b.random(),.029,.009,-.128,.006)
    }
   }else{
    b.noise(.009,.868,.212,.142,.123,4.7);
    for(let i=0;i<8;i++)b.noise(.039+.098*i,.181,.134,.167,.064,9.3)
   }
   return b.finish(earth?.317:.264,true)
  }
  if(earth){
   b.noise(.001,.093,.414,.413,.004,21);
   b.ping(.009,f1*k,.211,fade,-.28);
   b.ping(.023,f2*k,.089,.016,-.221);
   b.noise(.04,.152,.211,.217,.031,17);
   b.drop(.063,.783*k,.071)
  }else{
   b.ping(.007,f1*k,.396,fade,-.167,.005);
   b.ping(.006,f2*k,.082,.012,-.316);
   b.noise(.002,.126,.36,.178,.009,7);
   b.noise(.023,.126,.223,.089,.026,32)
  }
  return b.finish(earth?.378:.336)
 }
 if(drag){
  // Quiet bed with irregular fibres, granular steps and little air pockets.
  // The gesture controls pressure and speed independently of this waveform.
  let lp=0,slow=0,tick=0,grain=0,dc=0,soft=0,body=0;
  const cut:Record<Surface,number>={sand:.69,leaf:.53,snow:.43,moss:.241,water:.271,stone:.311,clay:.285,wetclay:.148,chartcloth:.188,flour:.261,porcelain:.252,pontoon:.132,enamel:.119,floorboard:.176,quay:.229,spring:.236,seedbed:.29,felt:.14,pattern:.197,wetReed:.173,beeswax:.18,dampCotton:.13,willow:.244,wood:.19,wetwood:.175,wicker:.311,cloth:.353,paper:.68,glass:.334,cloud:.111,ice:.589};
  for(let i=0;i<b.data.length;i++){
   const t=i/rate,n=b.random()*2-1;
   lp+=tone*(n-lp);slow+=.08*tone*(lp-slow);
   if(b.random()<specks){
    tick=b.random()-.5;grain=.54+(.46*b.random())
   }
   tick*=type==='grain'?.903:.962;grain*=.991;
   const weave=surface==='willow'?.68+.21*Math.cos(tau*(t*22+.18*Math.sin(t*17))):
    surface==='chartcloth'?.79+.104*Math.sin(tau*(t*43+.278*Math.cos(t*13))):
    surface==='wicker'?.735+.105*Math.cos(tau*(t*17+.271*Math.sin(t*21))):type==='thread'?.49+.45*Math.sin(tau*(t*102+1.6*Math.cos(t*7))):
    type==='wood'?.72+.25*Math.sin(tau*(t*48+.75*Math.cos(t*12))):.805;
   const v=(lp-slow)*(.18+grain*(type==='grain'?1.49:.64))*weave+(type==='grain'?.41:.061)*tick;
   dc+=.037*(v-dc);
   soft+=cut[surface]*(v-dc-soft);body+=cut[surface]*(soft-body);
   const flex=.801+.16*Math.sin(29*t+.5*Math.sin(22*t))+.09*Math.sin(96*t);
   b.data[i]=body*flex*(type==='water'?.257:type==='thread'?1.34:1)
  }
  if(type==='water')for(let i=0;i<148;i++){
   const t=b.random()*.82;
   b.ping(t,348+1969*b.random()**2,.014+.016*b.random(),.004+.004*b.random(),.131,.0014)
  }
  if(type==='foam'||type==='soft')b.noise(.012,.837,.35,.095,.18);
  if(type==='glass')for(let i=0;i<6;i++)b.ping(.052+.107*i+b.random()*.067,1418+b.random()*2289,.05,.019);
  if(surface==='quay'){
   // Damp clay with fine grit. Wider mortar seams are muted.
   for(const t of [.039,.231,.427,.618,.79]){
    b.noise(t,.113,.194,.423,.024,26);
    b.ping(t+.012,387+77*b.random(),.034,.018,-.091);
    b.noise(t+.045,.058,.182,.158,.007)
   }
  }else if(surface==='spring'){
   for(let i=0;i<11;i++){
    const t=.035+i*.068+.021*b.random();
    b.noise(t,.106,.064,.325,.027,13);
    b.drop(t,.92+.457*b.random(),.011+.019*b.random())
   }
   b.noise(.041,.787,.116,.138,.166,5.1)
  }else if(surface==='enamel'){
   for(let i=0;i<4;i++){
    const t=.038+.206*i+.041*b.random();
    b.noise(t,.113,.081,.177,.036,11);
    b.ping(t+.036,614+151*b.random(),.036,.023,.076,.006)
   }
  }else if(surface==='floorboard'){
   for(const u of [.028,.242,.482,.711]){
    b.noise(u,.109,.087,.351,.013,14);
    b.ping(u,216+38*b.random(),.072,.028,-.159,.01)
   }
  }else if(surface==='porcelain'){
   // Short glaze chatter, interrupted by the waxed edges of fallen leaves.
   for(let i=0;i<9;i++){
    const t=.018+.089*i+.028*b.random();
    b.ping(t,804+187*b.random(),.041,.012,-.029);
    b.noise(t,.058,.11,.296,.013,33)
   }
   for(const t of [.031,.301,.58])b.noise(t,.176,.094,.466,.046,12)
  }else if(surface==='pontoon'){
   // The hand crosses long grain and two damp seams.
   for(const t of [.128,.59]){
    b.knock(t,.637,.054);b.noise(t+.002,.122,.118,.237,.023,9);
    b.drop(t+.046,.727,.029)
   }
  }else if(type==='wood'){
   const wet=surface==='wetwood';
   for(let i=0;i<16;i++){
    const t=.014+i*.051+b.random()*.015;
    b.ping(t,f1*(.62+b.random()*.27),.036+b.random()*.038,.0073,-.092);
    b.ping(t,f2,.014,.0068)
   }
   if(wet){b.drop(.163,.76,.058);b.drop(.624,.91,.05)}
  }
  if(surface==='wicker')for(let i=0;i<15;i++){
    const t=.011+.0521*i+.044*b.random();
    b.noise(t,.026,.039,.282,.016,11);
    b.ping(t+.002,471+157*b.random(),.012,.009,-.1,.0021)
  }
  if(surface==='cloth'){
   for(const t of [.045,.215,.366,.583,.764]){
    b.noise(t,.153,.107,.22,.049,24);
    b.ping(t+.015,142+b.random()*151,.054,.027,-.368,.007)
   }
  }
  if(surface==='wetclay'){
   // The slip yields under a fingertip. Small air pockets close very
   // quickly, below the bright pitches of splashing or fired pottery.
   for(let i=0;i<26;i++){
    const t=.007+.031*i+b.random()*.021;
    b.noise(t,.048,.093,.212,.009);
    b.ping(t,217+b.random()*244,.018+.034*b.random(),.009,.47,.003)
   }
  }
  // A broad brush across worn linen, with occasional catches rather
  // than the evenly spaced teeth of the brass bearing.
  if(surface==='chartcloth')for(let j=0;j<4;j++){
   const t=.011+j*.191+b.random()*.071;
   b.noise(t,.174,.063,.178,.049,8);
   b.ping(t+.011,191+b.random()*81,.019,.023,-.227,.014)
  }
  // Dust wipes into soft ridges above the board. Sparse dry fibres
  // bend across the cart deck without the water under the reedbank mat.
  if(surface==='flour')for(let j=0;j<9;j++){
   const t=.004+.092*j+b.random()*.029;
   b.noise(t,.103,.162,.389,.018);
   b.noise(t+.014,.063,.121,.174,.014);
   b.ping(t+.012,173+53*b.random(),.018,.017,-.084,.008)
  }
  if(surface==='willow')for(let j=0;j<13;j++){
   const t=.006+j*.064+.024*b.random();
   b.noise(t,.044,.083,.315,.009);
   b.ping(t,334+145*b.random(),.037,.013,-.128,.004);
   if(j%3===1)b.ping(t+.018,748,.012,.009,.05)
  }
  if(surface==='leaf')for(let j=0;j<22;j++)b.noise(.79*b.random(),.068,.271,.634,.009);
  if(surface==='snow')for(let j=0;j<14;j++)b.ping(.799*b.random(),411+b.random()*729,.075,.009,-.23);
  if(surface==='spring'||surface==='quay')return b.finish(surface==='quay'?.302:.337,true);
  if(surface==='enamel'||surface==='floorboard')return b.finish(.314,true);
  if(surface==='porcelain'||surface==='pontoon')return b.finish(surface==='porcelain'?.291:.341,true);
  if(surface==='flour'||surface==='willow')return b.finish(surface==='flour'?.306:.337,true);
  return b.finish(surface==='wicker'?.296:surface==='chartcloth'?.32:surface==='wetclay'?.416:.58,true)
 }
 if(surface==='quay'){
  b.ping(.003,704*k,.178,.029,-.051);
  b.noise(.002,.061,.423,.493,.002);
  b.noise(.016,.095,.221,.437,.004,18);
  b.ping(.012,f1*k,.198,fade,-.153);
  b.ping(.037,f2,.113,.034,.054);
  b.noise(.047,.137,.118,.161,.012)
 }else if(surface==='spring'){
  b.drop(.003,1.187*k,.261);
  b.noise(.008,.18,.493,.283,.01,19);
  b.ping(.034,f1*k,.083,fade,.76);
  b.drop(.088,.804*k,.098);
  b.noise(.062,.238,.214,.366,.043)
 }else if(surface==='enamel'){
  // Paper surface coming to rest, with a single rim resonance.
  b.noise(.002,.196,.382,.119,.02,7);
  b.drop(.013,.744*k,.157);
  b.ping(.011,f2*k,.105,fade,-.037);
  b.ping(.096,f1*.921,.051,.041,.071,.009);
  b.noise(.092,.207,.151,.221,.058,14)
 }else if(surface==='floorboard'){
  b.knock(.003,.847*k,.394);
  b.ping(.006,f1*k,.391,fade,-.114);
  b.ping(.014,f2*k,.138,.015,-.042);
  b.knock(.047,.571,.083);
  b.noise(.012,.103,.119,.221,.021,9)
 }else if(surface==='porcelain'){
  b.noise(.001,.119,.336,.491,.007,21);
  b.knock(.007,1.214*k,.206);
  b.ping(.003,f1*k,.31,fade,-.013);
  b.ping(.006,f2*k,.215,.033,.011);
  b.ping(.043,607*k,.104,.049,-.052)
 }else if(surface==='pontoon'){
  b.knock(.003,.86*k,.461);
  b.ping(.01,f1*k,.323,fade,-.08);
  b.noise(.029,.192,.26,.136,.049,8);
  b.drop(.032,1.002*k,.084);b.drop(.069,1.285,.041)
 }else if(type==='water'){
  // A small crown of moving droplets with a short hollow centre.
  // Smaller air pockets decay more quickly. A little spray fills the gaps.
  b.noise(.001,.119,.122,.166,.013);
  b.noise(.022,.245,.043,.425,.039);
  b.ping(.003,405*k,.133,.008,.091,.001);
  for(let j=0;j<94;j++){
   const u=b.random(),x=b.random(),dt=.004+.211*x*x;
   const f=(357+u**2*2840)*k,life=.0042+.0061*(1-u);
   const g=(.014+.058*b.random())*(1-u*.712)*(1-.78*x);
   b.ping(dt,f,g,life,.037+.116*b.random(),.0013);
   b.noise(dt,.023,g*.87,.32,.002);
  }
  b.ping(.057,983*k,.107,.02,.374,.0039);
  b.ping(.081,1533*k,.035,.012,.421,.003);
  b.ping(.145,723*k,.044,.009,.349,.004);
 }else if(surface==='wetclay'){
  // Wet base first, then two inharmonic modes of a small glazed rim.
  b.noise(.001,.104,.84,.162,.009);
  b.ping(.003,249,.31,.023,.19,.004);
  b.ping(.021,f1*k,.411,fade,-.014,.003);
  b.ping(.022,f2*k,.193,.035,.004,.002);
  b.ping(.024,3421*k,.066,.016)
 }else if(surface==='chartcloth'){
  b.noise(.002,.134,.43,.182,.021,13);
  b.noise(.049,.167,.289,.24,.046,12);
  b.ping(.008,f1*k,.211,fade,-.27,.009);
  b.ping(.017,f2*k,.094,.021,-.091,.006);
  // Two coupled, inharmonic resonances of the little brass cap.
  b.ping(.033,1319*k,.061,.047,-.019,.006);
  b.ping(.035,3123*k,.016,.021,.008,.004)
 }else if(surface==='flour'){
  // The flour damps the wooden board under a soft landing.
  b.noise(.001,.122,.139,.157,.008);
  b.ping(.006,f1*k,.282,fade*1.31,-.119,.006);
  b.ping(.008,f2*k,.114,.019,-.082,.004);
  b.noise(.028,.184,.119,.313,.034);
   b.ping(.006,416*k,.193,.032,-.079,.0019);
   b.ping(.008,1136*k,.122,.012,-.104,.0023);
   b.knock(.072,.848*k,.117);
   b.noise(.088,.146,.133,.394,.047)
 }else if(surface==='willow'){
  b.noise(.001,.148,.219,.237,.014,8);
  b.ping(.006,f1*k,.248,.032,.119,.003);
  b.ping(.011,f2*k,.163,.021,.107,.003);
  b.noise(.042,.169,.146,.24,.037,7);
  b.ping(.047,.762*f1,.086,.029,.131,.008);
   for(const t of [.022,.068,.125]){
    b.ping(t,566+352*b.random(),.145,.021,.247,.0022);
    b.noise(t,.024,.09,.562,.003)
   }
 }else if(type==='grain'||type==='soft'){
  b.noise(.002,.119,1.4,tone*.62,.01);
  b.ping(.009,f1*k,.67,.028,.361,.005);
  for(let j=0;j<10;j++){
   const t=b.random()*.108;
   b.ping(t,f2*(.69+b.random()),.11+.12*b.random(),.012,.42)
  }
  if(surface==='snow')b.noise(.061,.158,.91,.47,.018);
  else if(surface==='leaf')b.ping(.044,885*k,.35,.032,.6)
 }else if(surface==='wicker'){
  // Two short cane fibres bend first. Let the air enclosed under
  // the mat carry the release into a small slap on the water.
  b.noise(.001,.146,.47,.184,.032,17);
  b.ping(.004,249*k,.218,.052,-.235,.014);
  b.ping(.007,794*k,.083,.026,-.217,.0062);
  b.noise(.036,.138,.278,.202,.028,19);
  b.ping(.046,372*k,.155,.033,-.134,.017);
  b.ping(.089,618*k,.028,.041,.41,.016);
  b.noise(.106,.143,.183,.112,.027,7);
 }else if(surface==='cloth'){
  // The slack travels outward before the plies meet. Use a short
  // brushed release with two loose folds, not the wooden cleat.
  b.noise(.003,.13,.324,.145,.019,13);
  b.noise(.029,.178,.286,.221,.058,11);
  b.noise(.126,.188,.173,.224,.076,8);
  b.ping(.009,216*k,.291,.029,-.346,.0085);
  b.ping(.018,534*k,.187,.017,-.327,.0058);
  b.ping(.081,271*k,.056,.016,-.102,.014);
 }else if(type==='thread'){
  b.noise(.001,.145,.98,tone,.004,45);b.noise(.04,.12,.732,tone,.019);
  b.ping(.004,f1*k,.67,fade,-.288);
  b.ping(.013,f2*k,.46,fade*.98,.098);
 }else{
  b.noise(0,.062,.71,tone,.0021);
  b.ping(.001,f1*k,.88,fade,type==='foam'?.48:-.024,type==='glass'?.004:.0023);
  b.ping(.001,f2*k,.452,fade*.567,type==='foam'?.33:.012);
  b.ping(.002,f1*3.617*k,.232,fade*.347);
  if(type==='foam')b.noise(.004,.222,.64,.084,.041);
  if(surface==='wetwood'){b.drop(.051,1.29,.347);b.knock(.011,1.18,.633)}
  if(type==='wood')b.ping(.039,f1*k*.78,.25,.027)
 }
 // More pieces contacting the surface, not a repeated reward arpeggio.
 if(rank>0){
  const scatter=Math.min(rank+1,4);
  for(let j=0;j<scatter;j++){
   const t=.041+j*.039+b.random()*.024;
   if(surface==='spring')b.drop(t,.728+.732*b.random(),.088);
   else if(surface==='quay'){b.ping(t,751+.179*f2*b.random(),.097,.018);b.noise(t,.061,.186,.217,.003)}
   else if(type==='water')b.ping(t,641+b.random()*724,.071,.011,.317,.003);
   else if(surface==='wetclay'){
    b.ping(t,f1*(.91+b.random()*.26),.119,.028);
    b.noise(t,.049,.162,.235,.005)
   }
   else if(surface==='chartcloth')b.noise(t,.089,.213,.193,.027,12);
   else if(surface==='floorboard')b.knock(t,.691+.24*b.random(),.117);
   else if(surface==='porcelain'){b.noise(t,.116,.186,.491,.006,17);b.ping(t,f1*(.91+.21*b.random()),.173,.027)}
   else if(surface==='pontoon'){b.knock(t,.701+.21*b.random(),.153);b.drop(t+.027,.741,.085)}
   else if(surface==='flour')b.noise(t,.094,.173,.263,.013);
   else if(surface==='willow'){
    b.ping(t,f1*(.83+.43*b.random()),.063,.017,-.131,.005);
    b.noise(t,.072,.179,.327,.019)
   }
   else if(surface==='wicker'){
    const fold=t+.021*j;
    b.noise(fold,.116,.213,.243,.019,15);
    b.ping(fold+.013,316+b.random()*181,.128,.027,-.156,.009);
    if(j===scatter-1)b.ping(fold+.023,636+b.random()*123,.056,.029,.381,.009)
   }
   else if(surface==='cloth')b.noise(t,.095,.133,.235,.018,12);
   else {b.ping(t,f1*(.87+b.random()*.49),.395,fade*.753,.05);b.noise(t,.051,.375,tone)}
  }
 }
 if(surface==='spring'||surface==='quay')return b.finish(surface==='spring'?.396:.366);
 if(surface==='enamel'||surface==='floorboard')return b.finish(.334);
 if(surface==='porcelain'||surface==='pontoon')return b.finish(surface==='porcelain'?.328:.366);
 if(surface==='flour'||surface==='willow')return b.finish(surface==='flour'?.31:.322);
 return b.finish(surface==='wetclay'?.382:surface==='chartcloth'?.356:type==='water'?.47:surface==='wicker'?.364:surface==='cloth'?.432:type==='glass'?.53:.73)
}

// Keep the furnace continuous between the occasional pops. The mixer
// stitches the last 150 ms into the start like the bundled ambience.
export function kilnAir():Float32Array {
 const b=new Block(5.482,43819);
 let low=0,base=0,draft=0;
 for(let i=0;i<b.data.length;i++){
  low+=.103*(b.random()*2-1-low);base+=.029*(low-base);
  draft+=.00054*(b.random()*2-1-draft);
  b.data[i]=(low-base)*(.57+.43*clamp(.5+draft*18))
 }
 // Low embers crack individually below the steady air drawn into the flue.
 for(let i=0;i<17;i++){
  const t=.259+4.87*b.random(),k=.32+.68*b.random()**2;
  b.noise(t,.019+.028*b.random(),.245*k,.547,.0021);
  b.ping(t+.001,472+726*b.random(),.062*k,.009,-.178,.002);
  if(i%3===0)b.noise(t+.032+.058*b.random(),.033,.093*k,.361,.004)
 }
 return b.finish(.432)
}

// Small wakes pile against a wooden float, then break into short
// rising air pockets. The water under the float stays in the distance.
// Render once per stay. RegionalSound crossfades the last 150 ms.
export function hullWash():Float32Array {
 const b=new Block(8.624,0x6437ae12),p=b.data;
 let near=0,back=0,air=0;
 for(let i=0;i<p.length;i++){
  const x=b.random()*2-1;
  near+=.138*(x-near);back+=.049*(near-back);
  air+=.00048*(x-air);
  p[i]=(.061+.063*clamp(.5+13*air))*(near-back)
 }
 const crests=[.18,1.206,2.149,2.714,4.171,5.971,6.987,7.571];
 for(const rise of crests){
  const height=.426+.432*b.random(),reach=.536+.526*b.random();
  const peak=rise+.14+.18*b.random();
  b.noise(rise,reach,.207*height,.134,peak-rise);
  b.noise(peak-.021,.532,.139*height,.281,.084);
  b.noise(peak+.127,reach*.73,.125*height,.088,.163);
  for(let j=0;j<173;j++){
   const size=b.random(),time=peak-.126+reach*.748*b.random()**1.67;
   const f=391+size**2*2921;
   b.ping(time,f,(.027+.024*b.random())*height,.0024+.0027*b.random(),.361,.0008)
  }
  for(let j=0;j<24;j++){
   const time=peak-.092+b.random()*.474,body=.55+.499*b.random();
   b.ping(time,193+412*b.random(),.071*height*body,.0071*body,.523,.0017);
   if(j%3===0)b.noise(time,.049,.113*height,.386,.0068)
  }
 }
 return b.finish(.304)
}

// The pin rolls smoothly over a dusting of flour. Stone joints under
// the cart interrupt the wood rumble at irregular intervals.
function rolling(cart:boolean):Float32Array {
 const b=new Block(1.163,cart?81497:16193);
 let low=0,base=0;
 for(let i=0;i<b.data.length;i++){
  low+=.105*(b.random()*2-1-low);base+=.037*(low-base);
  b.data[i]=(low-base)*(.44+.099*Math.cos(tau*4*i/b.data.length))
 }
 if(cart){
  for(const t of [.012,.118,.318,.452,.691,.756,.93,1.075]){
   const g=.39+.61*b.random();
   b.noise(t,.066,.352*g,.264,.004);
   b.ping(t,157+69*b.random(),.157*g,.029,-.139,.004);
   b.ping(t+.012,548,.068*g,.017,-.07,.003)
  }
 }else for(let i=0;i<6;i++){
  const t=.011+.188*i+.017*b.random();
  b.noise(t,.201,.17,.318,.064);
  b.ping(t+.027,211+b.random()*33,.073,.046,-.068,.02)
 }
 return b.finish(cart?.391:.369,true)
}

// Each one-shot follows a committed motion, independent of a match.
export function accent(kind:Accent):Float32Array {
 const b=new Block(.712,kind==='loaf'?7823:1283);
 if(kind==='runner'||kind==='bambooSlip'){
  const unroll=kind==='runner';
  // A rib-borne parcel produces two hollow contacts. At the runner
  // the quieter second tick is the pin stopping the sliding sleeve.
  b.noise(.003,.141,.193,unroll?.123:.315,.009,unroll?46:18);
  b.ping(.004,unroll?258:403,.117,.026,-.124);
  b.ping(.005,unroll?924:1136,.074,.017,-.215);
  if(unroll){
   b.noise(.01,.395,.109,.16,.174,14);
   b.knock(.269,1.275,.083);
   b.noise(.283,.109,.158,.61,.003)
  }else{
   b.noise(.037,.201,.149,.163,.057,39);
   b.ping(.197,602,.053,.024,-.047,.003);
   b.ping(.198,1673,.033,.011,.059,.005)
  }
  return b.finish(unroll?.196:.213)
 }
 if(kind==='hollowPrint'||kind==='wetLeaf'){
  const leaf=kind==='wetLeaf';
  // Water running out of a leaf climbs in pitch, while two separate
  // low-pressure bubbles rise inside the deeper footprint.
  b.noise(.001,leaf?.27:.443,.314,leaf?.331:.088,.059,13);
  b.ping(.032,leaf?449:253,.103,.036,.61,.003);
  if(!leaf)b.ping(.127,359,.097,.048,.541,.007);
  for(let i=0;i<(leaf?9:5);i++){
   const u=.076+.031*i+.021*b.random();
   b.noise(u,.061,.08+.102*b.random(),.34,.009);
   b.ping(u,b.random()*438+(leaf?619:387),.073-.004*i,.012,.34,.004)
  }
  return b.finish(leaf?.208:.195)
 }
 if(kind==='hiveWings'){
  b.knock(.002,1.079,.12);
  b.noise(.014,.401,.136,.268,.099,47);
  // A short approach then a retreat. No steady held oscillator.
  let phase=0;
  for(let i=0;i<b.data.length;i++){
   const u=i/b.data.length;
   phase+=tau*(186+41*Math.sin(3.87*u)+8*Math.sin(51*u))/rate;
   const bow=Math.sin(Math.PI*u);
   b.data[i]+=bow*bow*bow*(.037*Math.sin(phase)+.017*Math.sin(2*phase)+.009*Math.sin(4*phase))
  }
  return b.finish(.199)
 }
 if(kind==='waxCap'||kind==='waxDrop'){
  const syrup=kind==='waxDrop';
  b.noise(.007,.071,.206,.254,.003);
  b.knock(.026,.526,.077);
  if(syrup){
   b.noise(.051,.088,.108,.133,.009,14);
   b.ping(.117,294,.137,.015,.826,.002);
   b.ping(.119,531,.051,.009,.486,.001);
   b.noise(.121,.082,.162,.114,.002)
  }else{
   b.ping(.055,881,.071,.018,-.294);
   b.noise(.063,.137,.257,.296,.002,51);
   b.knock(.141,.918,.093)
  }
  return b.finish(.218)
 }
 if(kind==='wetRoll'||kind==='dyePress'){
  const roll=kind==='wetRoll';
  b.noise(.002,.303,.242,roll?.283:.119,.041,roll?32:3);
  if(roll){b.ping(.037,231,.12,.062,.39,.004);b.noise(.117,.171,.179,.312,.021)}
  else{b.knock(.018,.573,.192);b.noise(.13,.128,.211,.314,.058)}
  return b.finish(.223)
 }
 if(kind==='dyePail'){
  b.noise(.004,.284,.46,.23,.063,13);
  b.ping(.034,411,.094,.022,.436);
  for(let j=0;j<7;j++){
   const t=.026+.061*j+.058*b.random();
   b.noise(t,.1,.189,.231,.011);
   b.ping(t+.002,743+696*b.random(),.061-.004*j,.012,.477)
  }
  b.noise(.148,.426,.152,.18,.086,5.71);
  return b.finish(.247)
 }
 if(kind==='dewcap'){
  b.noise(.007,.169,.372,.54,.022,11.8);
  b.knock(.014,1.412,.091);
  b.ping(.037,1551,.048,.029,-.227);
  b.drop(.114,.926,.127);
  b.noise(.13,.207,.07,.156,.042,7);
  return b.finish(.249)
 }
 if(kind==='bellows'){
  // Slipping leather, the first pipe inhaling and its wooden stop.
  b.knock(.004,.862,.114);
  b.noise(.012,.308,.315,.177,.073,6);
  b.ping(.074,688,.092,.086,-.093,.031);
  b.ping(.078,1415,.021,.04,-.092,.03);
  b.noise(.29,.196,.254,.112,.036,19);
  b.ping(.345,584,.073,.061,-.116,.024);
  b.knock(.581,.683,.079);
  return b.finish(.218)
 }
 if(kind==='gate'){
  // The rack releases the tray, wood on oak, then the little slip of water.
  b.noise(.001,.118,.43,.314,.007,18);
  b.knock(.018,.709,.289);
  b.knock(.101,.91,.104);
  b.ping(.107,1521,.076,.051,-.046);
  b.noise(.042,.387,.305,.149,.073,7);
  b.drop(.223,.856,.052);
  return b.finish(.297)
 }
 if(kind==='trickle'){
  b.noise(.001,.421,.46,.209,.027,11);
  for(let j=0;j<17;j++){
   const t=.021+.343*b.random();
   b.ping(t,379+1281*b.random(),.035+.029*b.random(),.016,.472,.003)
  }
  b.drop(.063,.82,.134);b.drop(.209,1.233,.073);
  b.noise(.218,.317,.17,.242,.027);
  return b.finish(.301)
 }
 if(kind==='shutter'){
  // Twin curtains. The closing one strikes the hardwood stop.
  b.noise(.001,.077,.468,.572,.004,21);
  b.ping(.003,2178,.162,.018,-.051);
  b.knock(.011,1.122,.272);
  b.noise(.071,.048,.383,.421,.004);
  b.knock(.084,.931,.273);
  b.ping(.088,893,.128,.029,-.037);
  return b.finish(.316)
 }
 if(kind==='toe'){
  b.knock(.002,.982,.263);
  b.noise(.007,.078,.173,.272,.005);
  b.ping(.009,395,.204,.034,-.073);
  b.knock(.038,1.069,.087);
  return b.finish(.29)
 }
 if(kind==='clasp'){
  // Canvas straightens, the weighted arm returns to its stop, then
  // a smaller steel catch bounces once against it.
  b.noise(.001,.151,.489,.322,.072,13);
  b.ping(.077,185,.09,.027,-.205,.009);
  b.knock(.117,.749,.262);
  b.noise(.159,.059,.299,.79,.0028);
  b.ping(.163,1712,.121,.036,-.014);
  b.ping(.167,2630,.079,.064,.002);
  b.ping(.194,782,.082,.056,.017);
  b.noise(.223,.101,.096,.421,.024);
  return b.finish(.346)
 }
 if(kind==='paddle'){
  // The wooden float meets the lake before the spray falls back.
  b.knock(.012,.503,.127);
  b.noise(.018,.361,.728,.092,.059,7);
  b.noise(.071,.534,.356,.295,.074,13);
  for(let j=0;j<82;j++){
   const q=b.random()**1.72,t=.056+q*.526,f=365+2608*b.random()**2;
   const g=(.043+.072*b.random())*(1-.694*q);
   b.ping(t,f,g,.019-.013*f/3000,.045+.15*b.random(),.0019);
   b.noise(t,.024,g*.88,.43,.004)
  }
  return b.finish(.366)
 }
 if(kind==='loaf'){
  // A wooden peel slides out, lands, and the crust cools.
  b.noise(.001,.292,.65,.168,.098,12);
  b.knock(.202,.716,.142);
  for(let j=0;j<11;j++){
   const t=.219+.438*b.random();
   b.noise(t,.017+b.random()*.022,.071+.088*b.random(),.508,.0027)
  }
 }else{
  // Tied stems stir first. The two ends of the ribbon settle in turn.
  b.noise(.002,.193,.43,.316,.039,14);
  b.ping(.034,364,.063,.032,-.195,.013);
  b.noise(.079,.302,.38,.424,.098,9);
  b.noise(.243,.371,.284,.249,.127,12)
 }
 return b.finish(.361)
}

// The caller supplies actual angular speed, including any run-down.
export function bearing(kind:Drive):Float32Array {
 if(kind==='silkHub'||kind==='reedScoop'){
  const hub=kind==='silkHub',b=new Block(1.286,hub?691813:831042);
  b.noise(.001,1.276,hub?.127:.175,hub?.109:.082,.133,hub?9:4);
  for(let i=0;i<13;i++){
   const t=.009+(i+.58*b.random())*.092;
   b.noise(t,hub?.079:.151,.126,hub?.251:.134,.037,5);
   if(hub){
    if(i%4===1)b.ping(t+.007,697+b.random()*371,.051,.018,-.092,.005)
   }else{
    b.ping(t+.021,319+443*b.random(),.038,.026,.588,.017)
   }
  }
  return b.finish(hub?.202:.211,true)
 }
 if(kind==='cedarSlide'||kind==='loomWheel'){
  const spun=kind==='loomWheel',b=new Block(1.192,spun?375827:430406);
  b.noise(.003,1.18,.189,spun?.181:.104,.125,spun?6.11:7.4);
  for(let j=0;j<9;j++){
   const u=.009+j*.128+.018*b.random();
   b.noise(u,.117,.13,spun?.119:.075,.036,7);
   if(spun&&j%3===1)b.knock(u+.015,.788,.061);
   if(!spun)b.ping(u+.011,237+68*b.random(),.077,.037,-.115,.014)
  }
  return b.finish(spun?.267:.248,true)
 }
 if(kind==='pawl'||kind==='pineChain'){
  const dial=kind==='pawl',b=new Block(1.211,dial?784451:77801);
  const count=dial?10:15;
  b.noise(.003,1.2,.187,dial?.347:.136,.053,dial?13:7);
  for(let j=0;j<count;j++){
   const t=(1.172*j+.19*b.random())/count+.004;
   b.noise(t,dial?.091:.058,.22,dial?.568:.33,.006,13);
   if(dial){
    b.knock(t+.007,1.26+.267*b.random(),.068);
    b.ping(t+.011,1362+345*b.random(),.027,.018,-.16)
   }else{
    b.ping(t+.009,372+38*b.random(),.113,.026,-.087);
    b.ping(t+.011,1836+1274*b.random(),.039,.026,-.126);
    b.ping(t+.024,822+349*b.random(),.047,.013,.068)
   }
  }
  return b.finish(dial?.28:.267,true)
 }
 if(kind==='ratchet'){
  const b=new Block(1.164,761173);
  for(let i=0;i<11;i++){
   const t=.019+.103*i+.004*b.random();
   b.noise(t,.091,.184,.262,.016,27);
   b.knock(t+.014,.843+.092*b.random(),.067);
   b.ping(t+.022,1297+138*b.random(),.022,.014,-.067);
   b.ping(t+.026,168+18*b.random(),.037,.027,.061)
  }
  return b.finish(.289,true)
 }
 if(kind==='lilyPad'){
  const b=new Block(1.179,382397);
  b.noise(.012,1.092,.274,.127,.372,3.69);
  for(let i=0;i<7;i++){
   const t=.046+.139*i+.067*b.random();
   b.noise(t,.156,.089,.522,.036,11);
   b.drop(t+.018,1.002+.484*b.random(),.043+.029*b.random());
   b.ping(t+.041,417+298*b.random(),.029,.023,-.142,.004)
  }
  return b.finish(.292,true)
 }
 if(kind==='rollingPin'||kind==='cartWheel')return rolling(kind==='cartWheel');
 if(kind==='focusRack'||kind==='stringBar'){
  const camera=kind==='focusRack',b=new Block(1.082,camera?73501:36529);
  for(let i=0;i<(camera?12:5);i++){
   const t=.009+i*(camera?.086:.197)+b.random()*(camera?.007:.054);
   if(camera){
    b.noise(t,.094,.093,.172,.018,22);
    b.knock(t,.816+.284*b.random(),.046);
    b.ping(t+.014,1481+b.random()*94,.017,.012,-.052)
   }else{
    b.noise(t,.137,.166,.301,.018,27);
    b.ping(t+.023,478+226*b.random(),.059,.033,-.161,.013);
    b.knock(t+.041,.614,.029)
   }
  }
  return b.finish(.281,true)
 }
 if(kind==='signalArm'||kind==='tiller'){
  const iron=kind==='signalArm',b=new Block(1.071,iron?60317:65053);
  for(let i=0;i<3;i++){
   const t=i*.357,g=.76+b.random()*.24;
   b.noise(t,.353,.206*g,iron?.12:.074,.086,iron?11:4);
   if(iron){
    // Small, uneven detents while the lever turns.
    for(const at of [.009,.231]){
     const j=t+at+.024*b.random();
     b.ping(j,608+107*b.random(),.092*g,.013,-.056);
     b.ping(j+.004,1677,.051*g,.014,.021);
     b.noise(j,.029,.144*g,.443,.0028)
    }
   }else{
    b.knock(t+.014,.61+.092*b.random(),.143*g);
    b.noise(t+.047,.318,.153*g,.219,.091);
    b.ping(t+.063,185+42*b.random(),.104*g,.037,-.071,.012);
    b.ping(t+.159,329,.026*g,.033,-.082,.017)
   }
  }
  return b.finish(iron?.317:.36,true)
 }
 const wood=kind==='wheel';
 const b=new Block(1.071,wood?70901:23143);
 b.noise(0,1.069,.62,wood?.12:.21,.481,wood?6:21);
 const count=wood?7:24;
 for(let j=0;j<count;j++){
  const t=.006+(j+b.random()*.21)*1.02/count;
  if(wood){
   b.noise(t,.104,.26,.16,.018);
   b.ping(t,184+b.random()*42,.068,.029,-.14,.008);
   b.ping(t+.013,491,.023,.016)
  }else{
   b.noise(t,.032,.146,.31,.006);
   b.ping(t,649+b.random()*19,.044,.013,-.034,.003);
   b.ping(t+.002,1317,.018,.008)
  }
 }
 return b.finish(.436,true)
}

// Every figure is a single environmental event. Staggered by the game
// clock, never tied to a reward or replayed after the app went to sleep.
export function nearby(figure:Figure,variant:number):Float32Array {
 const b=new Block(figure==='rain'?1.198:.909,24833+variant*9943);
 const speed=1+.091*variant;
 switch(figure){
  case 'drop':case 'rain':case 'hollow':case 'ripple':case 'splash':{
   const rain=figure==='rain',deep=figure==='hollow',surf=figure==='splash'||figure==='ripple';
   if(surf)b.noise(.001,.751,1.25,.348,.237);
   if(rain){
    // Isolated taps on sloping glass, then one drip from the gutter.
    for(let j=0;j<13;j++){
     const t=.031+.955*b.random(),k=b.random();
     b.noise(t,.028,.054+k*.224,.462,.003);
     b.ping(t,761+1174*k,.046+.115*k,.009,.024);
     b.ping(t+.004,224+384*k,.11,.017,-.037)
    }
    const drip=.312+.482*b.random();
    b.drop(drip,speed*.963,.532);
    b.ping(drip+.007,1810,.114,.053);
    break
   }
   b.drop(.016,(deep?.81:surf?.87:1.45)*speed,surf?.261:.824);
   if(!deep)b.drop(.067+b.random()*.236,(surf?.73:1.053)*speed,.312);
   if(deep){b.ping(.031,279*speed,.173,.133,.038,.009);b.noise(.016,.275,.212,.154,.024);b.ping(.008,1169*speed,.261,.126,.009);b.drop(.247,1.19,.181)}
   if(surf)b.noise(.32,.523,.842,.255,.1);
   break
  }
  case 'hearth':{
    // A coal settles against the left wall of the oven. Single, uneven
    // bursts are deliberately separated by a little ash and draught.
    b.noise(.021,.864,.214,.115,.248,6);
    for(let j=0;j<4;j++){
     const at=.053+.731*b.random()**1.31,air=j===0?1:.185+.467*b.random();
     const f=540+1358*b.random();
     b.noise(at,.009+.027*b.random(),1.07*air,.612,.0021);
     b.ping(at+.0016,f,air*.322,.007,-.174,.0013);
     b.ping(at+.0031,277+133*b.random(),air*.281,.013,-.228,.0012);
     for(let h=0;h<3;h++){
      const t=at+.013+.091*b.random();
      b.noise(t,.008+b.random()*.014,air*.38,.67,.0013)
     }
    }
    break
   }
   case 'embers':{
   for(let j=0;j<6;j++){
    const t=.019+.701*b.random()**1.7;
    b.noise(t,.018+.032*b.random(),.34+.55*b.random(),.48,.0027);
    b.ping(t+.002,287+361*b.random(),.125,.013,-.236)
   }
   b.noise(.011,.847,.241,.12,.183,9);
   break
  }
  case 'roll':case 'wheel':case 'clock':{
   for(const t of figure==='clock'?[0]:[0,.109,.493,.619]){
    b.knock(t,(figure==='clock'?2.8:figure==='wheel'?.78:.564)*speed,.47+b.random()*.47);
    if(figure==='wheel')b.noise(t+.03,.245,.89,.337,.031)
   }break
  }
  case 'canvas':case 'crinkle':case 'sway':case 'reed':case 'mist':{
   const cloth=figure==='canvas',dry=figure==='crinkle',wind=figure==='mist';
   const tone=wind?.109:dry?.762:cloth?.293:.448;
   b.noise(.019,.79,1,tone,wind?.414:.164,dry?53:cloth?14:5);
   b.noise(.153,.59,.94,tone*.91,.23,cloth?21:6);
   if(cloth){b.knock(.184,.837,.74);b.ping(.201,227,.326,.083,-.238);b.ping(.304,344,.165,.073,-.018)}
   if(figure==='reed')b.knock(.073,1.543,.349);
   if(dry)for(let i=0;i<14;i++)b.noise(.071+b.random()*.436,.062,.412,tone,.006);
   break
  }
  case 'glass':case 'tea':case 'chill':{
   const f=figure==='tea'?1113:figure==='glass'?1474:841;
   b.ping(0,f*speed,.328,.157,.003,.007);b.ping(0,2.586*f,.143,.195,.003,.004);
   if(figure==='tea')b.knock(.021,.87,.21);
   if(figure==='chill')b.noise(.006,.354,.32,.27,.014);
   break
  }
 }
 return b.finish(.591)
}
export const textureRate=rate;

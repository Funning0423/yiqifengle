import {Batch,random,tau,type P} from './SailHarbourCraft';
import {SOLE_STATIONS,soleBed,plankLevel} from './SailSole';
import {SAIL_LANDING_SEA_LOCAL as sea} from './SailLanding';

/** Top rim stations read from the fairing on the original 4.2 m hull. The
 * boarding hinge is fixed to the outer rail, so additions sit on its inner side. */
const rim:P[]=[
 [.52,.68,-2.1],[.559,.66,-1.932],[.616,.633,-1.68],[.685,.603,-1.344],
 [.747,.579,-.966],[.786,.565,-.588],[.80,.56,-.21],[.793,.566,.168],
 [.769,.586,.504],[.726,.62,.84],[.668,.663,1.134],[.635,.686,1.26],
 [.597,.711,1.386],[.517,.758,1.596],[.42,.806,1.785],[.313,.848,1.932],
 [.194,.88,2.037],[0,.94,2.1],
];
export function dressBoat(g:Batch,light:Batch,glass:Batch,shade:Batch){
 const rand=random(3884);
 for(const s of [-1,1]){
  const rail=(k:number):P=>[Math.max(0,rim[k][0]-.021)*s,rim[k][1]+.008,rim[k][2]];
  for(let k=1;k<rim.length;k++){
   g.rod(rail(k-1),rail(k),.028,0xf4bb66,6);
   if(k<14){
    const p=(i:number):P=>[(rim[i][0]-.019)*s,rim[i][1]-.095,rim[i][2]];
    g.rod(p(k-1),p(k),.013,0xffdf84,5);
   }
  }
 }
 // Paired, open-backed boarding steps. At x=.40 the existing longitudinal
 // tie passes under the thin ash cap. The leaves never enter the hinge sweep.
 for(const sign of [-1,1]){
  const post=(x:number,lo:number,hi:number,z:number,w:number)=>{
   g.block(sign*x,(lo+hi)*.5,z,w,hi-lo,.031,0x764737);
   g.block(sign*x,hi-.028,z,w+.005,.023,.035,0xb97c42);
  };
  for(const z of [.027,.326]){
   post(.323,.06,.276,z,.034);
   post(.463,.06,.54,z,.034);
   g.rod([sign*.214,.27,z],[sign*.319,.116,z],.017,0x9b633d,5);
   g.rod([sign*.454,.398,z],[sign*.531,.539,z],.019,0x77412e,5);
   g.rod([sign*.471,.54,z],[sign*.626,.578,z],.022,0xab6c36,5);
   g.rod([sign*.311,.238,z],[sign*.45,.164,z],.017,0x75432c,5);
  }
  for(const [a,b,y,h,color] of [[.168,.361,.304,.028,0xc8894c],[.361,.57,.554,.014,0xbf7e44],[.57,.767,.60,.028,0xd99a57]]){
   for(let k=0;k<3;k++){
    const x=a+(b-a)*(k+.5)/3;
    g.block(sign*x,y-h*.5,.176,(b-a)/3-.001,h,.356,k===1?0xae703e:color);
   }
   g.block(sign*(a+.006),y-.0037,.176,.012,.008,.355,0xf6c878);
   for(const z of [.027,.326])g.rod([sign*(a+.026),y-.002,z],[sign*(a+.026),y+.001,z],.006,0x654b3a,6,.005);
  }
  shade.disc(sign*.239,.064,.176,.105,.165,0x2f1410,.52);
 }
 // Cockpit planks conform to the sole and stop before the forward bulkhead.
 for(let k=1;k<SOLE_STATIONS.length;k++){
  const [az,aw]=SOLE_STATIONS[k-1],[bz,bw]=SOLE_STATIONS[k];
  for(let j=0;j<6;j++){
   const a=j/3-1,b=a+.322,c=[0xb9804a,0xc78346,0xae6739,0xc38a52][j%4];
   const i=g.v(a*aw,soleBed(a,az)+.004,az,c,.72+.18*rand());
   g.v(b*aw,soleBed(b,az)+.004,az,c,.89);g.v(b*bw,soleBed(b,bz)+.004,bz,c,.83);
   g.v(a*bw,soleBed(a,bz)+.004,bz,c,.92);g.quad(i,i+1,i+2,i+3);
  }
 }
 for(const [z,y,w,d] of [[-.55,.44,1.449,.298],[-1.72,.44,1.084,.34],[.95,.50,1.28,.238]]){
  g.block(0,y-.018,z,w,.044,d,0xc9874d);
  g.block(0,y+.006,z+d*.414,w,.008,.021,0xf6c37b);
  for(const s of [-1,1])g.rod([w*.424*s,y+.002,z],[w*.424*s,y+.014,z],.019,0x72523b,6,.012);
  const carpet=(x:number,s:number)=>plankLevel(x,s)+.003;
  shade.disc(.022,carpet(.022,z-.061),z-.061,w*.577,.285,0x220e16,.62,false,carpet);
 }
 // Beeswax coils on a cleat, brass collars around the mast, caged stern lamp.
 for(let j=0;j<4;j++){
  const r=.066+.019*j;
  const p=(i:number):P=>[-.263+r*Math.cos(i*tau/14),.454+.004*j,-1.72+.7*r*Math.sin(i*tau/14)];
  for(let k=0;k<14;k++)g.rod(p(k),p(k+1),.011,0xf4d18b,4);
 }
 for(const y of [.532,.568,1.585,1.618,4.185,4.221])g.rod([0,y,.95],[0,y+.025,.95],.066,0xe4a546,9);
 g.rod([.36,1.201,-1.92],[.36,1.23,-1.92],.087,0x6f4428,6);
 g.rod([.36,1.38,-1.92],[.36,1.452,-1.92],.10,0x35505f,6,.027);
 glass.rod([.36,1.219,-1.92],[.36,1.382,-1.92],.077,0xffdb72,6);
 light.disc(.25,.45,-1.714,.297,.165,0xff9e39,.49);
 light.disc(.15,.131,-1.286,.467,.745,0xff9732,.41);
}
export function dressWater(water:Batch,ripples:Batch,glints:Batch,keel:Batch,lamps:P[]){
 const rnd=random(3421);
 // Submerged aquamarine shelf feathering outwards. The terrain depth-tests it.
 water.disc(1,sea+.006,24.42,12,14,0x287d84,.64);
 water.disc(.93,sea+.009,27.14,1.79,6.48,0x041d39,.72);
 for(let i=0;i<157;i++){
  const x=1+(rnd()-.5)*15,z=24+rnd()*13;
  const w=.051+.267*rnd();
  ripples.disc(x,sea+.016,z,w,.018+.029*rnd(),rnd()<.62?0x64c2ce:0x8de7ed,.19+.21*rnd());
 }
 for(const [x,,z] of lamps){
  const side=x<1?-1:1;
  for(let j=0;j<29;j++){
   const u=rnd(),xx=x+side*(.087+rnd()*.526),zz=z-.18+u*2.26;
   glints.disc(xx,sea+.02,zz,.039+.168*rnd(),.017+.019*rnd(),0xffbd53,(1-u)*.74);
  }
 }
 keel.disc(.075,.007,-.127,1.15,2.66,0x03142c,.83);
 keel.disc(.024,.009,-.172,.959,2.25,0x031f35,.64);
 for(const side of [-1,1])for(let k=0;k<13;k++){
  const z=(k-6)*.246,dx=.76-.122*z*z+.06*rnd();
  keel.disc(dx*side,.022,z,.065+.055*rnd(),.145+.075*rnd(),0x71c3cd,.28+.26*rnd());
 }
}

/** At the departure jetty the foam is local to seven piles. Positions are
 * the centres of the original pier supports, in island metres. Avoid a
 * broad alpha-tested streak across the night ocean. */
export function pierEddies(g:Batch,y:number){
 const rnd=random(3912);
 const {sin,cos,PI}=Math;
 g.disc(-1.8,y+.007,11.963,1.23,3.68,0x031f39,.54);
 for(const z of [9.05,10.85,12.65,14.3])for(const x of [-2.42,-1.18]){
  if(z<10&&x>-2)continue;
  g.disc(x,y+.009,z,.45,.484,0x041c2d,.47);
  for(let j=0;j<3;j++){
   const a=rnd()*6.28,m=1.08+PI*.94*rnd(),r=.162+.091*j;
   for(let i=0;i<14;i++){
    const u=i/13,t=a+u*m,f=sin(PI*u),l=r*(1+.086*sin(t*3));
    const k=g.v(x+l*cos(t),y+.016,z+l*sin(t),0xb9f0de,1,f*(.704-.139*j));
    g.v(x+(l+.042*f)*cos(t),y+.017,z+(l+.042*f)*sin(t),0x9bdeda,1,0);
    if(i)g.quad(k-2,k-1,k+1,k);
   }
  }
 }
}

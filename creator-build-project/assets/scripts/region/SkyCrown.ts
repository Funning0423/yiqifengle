/** Adventitious roots and secondary growth on the ancient sky tree.
 * All anchors are in the frame of env_sky_static_palette (#63). This is
 * a single unlit vertex-colour batch, sharing the court's day/night tint.
 * Nothing is attached to or substituted for the wind-driven crown. */
import {mesh,roll,vertex,tau,type Geo} from './GardenMesh';

type P=[number,number,number];
type Knot=[number,number,number,number];
const {sin,cos,hypot,abs,min,max}=Math;
const add=(a:P,b:P,k:number):P=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const normal=(x:number,y:number,z:number):P=>{
 const l=1/(hypot(x,y,z)||1);return [x*l,y*l,z*l];
};
const turn=(a:P,b:P):P=>normal(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);
const mix=(a:number,b:number,t:number)=>{
 const m=1-t;
 return (Math.round(m*(a>>16)+t*(b>>16))<<16)|(Math.round(m*(a>>8&255)+t*(b>>8&255))<<8)|Math.round(m*(a&255)+t*(b&255));
};

// Sweep the pale and dark flutes along the grain. Parallel-transporting the
// frame keeps it stable through the crown forks and the underpass bends.
function rib(g:Geo,knots:Knot[],n:number,shade:number,light:number,phase=0,steps=3){
 const rows:Knot[]=[];
 for(let j=1;j<knots.length;j++){
  const A=knots[max(0,j-2)],B=knots[j-1],C=knots[j],D=knots[min(j+1,knots.length-1)];
  for(let s=0;s<steps;s++){
   const t=s/steps,t2=t*t,t3=t*t2;
   const q:Knot=[0,0,0,0];
   for(let i=0;i<4;i++)q[i]=B[i]+.5*((C[i]-A[i])*t+
    (2*A[i]-5*B[i]+4*C[i]-D[i])*t2+(3*B[i]-A[i]-3*C[i]+D[i])*t3);
   q[3]=max(q[3],.006);rows.push(q);
  }
 }
 rows.push(knots[knots.length-1]);
 let u:P=[1,0,0];const start=g.positions.length/3;
 for(let j=0;j<rows.length;j++){
  const [x,y,z,r]=rows[j],a=rows[max(0,j-1)],b=rows[min(rows.length-1,j+1)],f=j/(rows.length-1);
  const t=normal(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  if(!j&&abs(dot(u,t))>.81)u=[0,0,1];
  const v=turn(t,u);u=turn(v,t);
  for(let i=0;i<n;i++){
   const angle=tau*i/n+.21*sin(f*3+phase),s=sin(angle),c=cos(angle);
   const X=u[0]*c+v[0]*s,Y=u[1]*c+v[1]*s,Z=u[2]*c+v[2]*s;
   const flute=sin(4*angle+phase-.72*f)+.44*sin(6*angle+.4*f);
   const width=r*(1+.061*flute),l=max(0,min(1,.49+.3*X+.4*Y+.12*Z+.069*flute));
   const idx=vertex(g,x+width*X,y+width*Y,z+width*Z,mix(shade,light,l),.952+.071*cos(3*angle+.51*j/steps));
   const next=start+j*n+(i+1)%n;
   if(j)g.indices.push(idx-n,idx,next-n,next-n,idx,next);
  }
 }
 // Close the ends so that even low, oblique views see wood, not a tube.
 for(const j of [0,rows.length-1]){
  const [x,y,z]=rows[j],m=vertex(g,x,y,z,shade),base=start+j*n;
  for(let i=0;i<n;i++)g.indices.push(m,base+i,base+(i+1)%n);
 }
}

type Tone=[number,number,number];
// Dappled dark undersides catch cool reflected light. Only the youngest
// shoots, on top of each larger mass, get the straw-coloured sun.
const cool:Tone=[0x2c6258,0x478e69,0x8abd6f];
const spring:Tone=[0x3c7057,0x66a658,0xa7ce60];
const sun:Tone=[0x548345,0x98bf55,0xd5df72];
const shade:Tone=[0x294e48,0x3e7561,0x76a169];
const fern:Tone=[0x3b7556,0x78ac54,0xc1d865];

export function skyCrown():Geo{
 const g=mesh(),rand=roll(24831);
 // A full lobe has two offset, softly scalloped shoulders and a single
 // crown. The lower pole stays inside the supporting wood or its parent.
 function lobe(x:number,y:number,z:number,w:number,h:number,d:number,c:Tone,n:number,light=1){
  const t=tau*rand(),slope=.48*(rand()-.5),lean=.28*(rand()-.5);
  const lo=vertex(g,x+w*lean,y-.77*h,z,c[0],light*.93);
  const hi=vertex(g,x-w*lean,y+h,z+.12*d,c[2],light);
  for(let i=0;i<n;i++){
   const a=t+tau*i/n,u=cos(a),v=sin(a),s=1+.095*sin(3*a+.9*t)+.063*cos(5*a-t);
   const br=light*(.969+.101*u+.055*v),r=s*(.98+.081*rand());
   const b=vertex(g,x+w*r*u,y+h*(-.198+u*slope+.055*sin(3*a)),z+d*r*v,mix(c[0],c[1],.46+.2*u),br*.96);
   vertex(g,x+w*(u*r*.78-.64*lean),y+h*(.536+u*slope+.128*sin(3*a+t)),z+d*(.071+.762*v*r),mix(c[1],c[2],.13+.1*v),br);
   const q=lo+2+2*((i+1)%n);
   g.indices.push(lo,q,b,b,q,b+1,q,q+1,b+1,b+1,q+1,hi);
  }
 }

 // Folded, blunt blades break just a few of the brightest edges. The
 // central fold is raised, so a spray reads from below and from above.
 function blade(x:number,y:number,z:number,a:number,r:number,fall:number,c:Tone){
  const u=cos(a),v=sin(a),w=r*(.258+.098*rand());
  const p=(f:number,b:number,h:number,col:number,k:number)=>
   vertex(g,x+r*f*u-w*b*v,y+r*(fall*f+h),z+r*f*v+w*b*u,col,k);
  const k=p(0,0,0,c[0],1);
  p(.37,-.81,.08,c[1],.94);p(.43,.05,.24,c[1],1.1);p(.41,.92,.12,c[1],.97);
  p(.78,-.67,.06,c[1],1.04);p(.8,.14,.19,c[2],.98);p(.74,.78,.09,c[1],1.016);p(1,.05,.062,c[2],1.01);
  g.indices.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+5,k+2,k+5,k+3,k+3,k+5,k+6,k+4,k+7,k+5,k+5,k+7,k+6);
 }

 // Linked, unequal rosettes overlap a deep parent instead of individual
 // spheres on a grid. A few clustered blades catch the rim light.
 function spray(x:number,y:number,z:number,w:number,h:number,d:number,tone:Tone,detail=1,brightness=1){
  const a=tau*rand(),n=detail===2?8:detail?6:4;
  lobe(x,y,z,w*.9,h*.85,d*.87,tone,detail?11:8,brightness);
  for(let j=0;j<n;j++){
   const b=a+2.4*j,u=cos(b),v=sin(b),t=j/n,k=.37+.18*rand()-.124*t;
   const r=.764-.33*t,Y=y+h*(-.21+1.23*t),X=x+w*r*u,Z=z+r*d*v;
   const c=j===0?cool:j===n-1&&tone!==shade?sun:tone;
   lobe(X,Y,Z,w*k*1.18,h*k*1.24,d*k,c,detail?7:6,brightness*(.899+.126*t));
   if(detail&&j===n-2){
    for(let i=0;i<4;i++)blade(X,Y+h*k*.23,Z,b+.83*i-.9,w*k*(.76+.47*rand()),.25+.56*rand(),c);
   }
  }
  if(detail===2)for(let i=0;i<3;i++){
   const b=a+.37*i+.14,v=sin(b),u=cos(b);
   lobe(x+u*w*.85,y+h*(.1+.14*i),z+v*d*.87,w*.22,h*.34,d*.24,spring,6,brightness);
  }
 }
 function trail(x:number,y:number,z:number,w:number,h:number,sign:number=1){
  const X=x+w*.37*sign;
  const points:Knot[]=[[x,y,z,w*.069],[X,y-h*.19,z+w*.42,w*.055],
   [X+w*.16*sign,y-h*.49,z+w*.55,w*.047],[X,y-h*.76,z+w*.48,w*.032],
   [X+w*.16*sign,y-h,z+w*.56,w*.02]];
  rib(g,points,4,0x416447,0x8eac56,1,2);
  for(let i=1;i<5;i++){
   const [x,y,z]=points[i],k=(1-.13*i)*w;
   blade(x,y,z,2.47+rand()*.52,k,-.88+rand()*.42,i%2?spring:fern);
   blade(x,y,z,.06+rand()*.51,k*.86,-.68+rand()*.32,i%2?fern:cool);
  }
 }

 // Southern arch. The western shoulder is the silhouette directly above
 // the stair on the final two strides. Wrap the chipped edge in sapwood
 // and rest moss in the trough between it and the older root.
 const root=(p:Knot[],k=0,n=9)=>rib(g,p,n,0x674332,0xcb9d66,k);
 const dark=(p:Knot[],k=0,n=9)=>rib(g,p,n,0x47332e,0xa77550,k);
 root([[-12.21,6.92,-12.49,.46],[-11.42,8.39,-12.04,.58],[-10.37,9.19,-12.66,.55],
  [-9.06,9.21,-13.59,.47],[-7.96,8.51,-14.72,.39],[-6.83,7.31,-15.51,.37],
  [-5.64,6.33,-16.91,.41],[-4.31,5.94,-18.92,.33]],.41,11);
 root([[-11.51,6.97,-12.54,.27],[-10.69,7.67,-12.11,.37],[-9.86,8.39,-12.59,.32],
  [-9.27,8.66,-13.21,.29],[-8.11,8.34,-14.86,.27]],1.3,8);
 dark([[-10.35,6.98,-13.54,.33],[-9.87,6.47,-13.58,.41],[-9.19,5.98,-14.35,.33],
  [-8.13,5.68,-14.78,.26],[-7.29,5.04,-15.6,.21]],1.14);
 spray(-10.68,9.54,-12.98,1.58,.74,1.28,spring,2);
 spray(-9.29,9.61,-13.79,1.32,.71,1.08,sun,2);
 spray(-8.18,8.94,-14.53,1.09,.64,.91,spring,1);
 spray(-7.21,8.14,-15.23,.9,.56,.88,spring,1);
 spray(-6.49,7.52,-16.28,.69,.48,.78,sun,1);
 spray(-9.46,9.02,-13.07,.58,.36,.47,cool,1);
 spray(-9.81,8.87,-12.44,.42,.28,.42,fern,1);
 spray(-10.49,7.74,-12.01,.68,.39,.43,cool,1,.96);
 spray(-9.13,6.01,-14.14,.92,.43,.88,shade,1);
 spray(-8.27,5.75,-14.67,.56,.34,.56,cool,1);
 trail(-10.54,7.74,-11.83,.27,1.43,1);
 trail(-9.76,8.88,-12.34,.29,1.07,-1);
 trail(-8.24,8.82,-13.96,.27,1.04,1);

 // A quieter, lower counter-rhythm over the east arch. Leave both
 // lamp towers and the star paths visible through the original notches.
 root([[6.49,6.82,-20.3,.33],[7.84,6.71,-18.28,.42],[9.52,7.69,-16.69,.46],
  [10.38,8.98,-16.38,.48],[11.88,9.52,-15.89,.45],[13.29,8.54,-15.46,.39],
  [14.25,6.71,-15.84,.37]],.9);
 for(const [x,y,z,s] of [[7.63,7.09,-18.16,1.15],[9.01,7.83,-16.95,1.02],[10.71,9.44,-16.45,1.42],
   [12.52,9.79,-16.17,1.67],[13.64,8.84,-15.9,1.22],[14.27,7.84,-15.34,.92]]){
  spray(x,y,z,s,s*.61,s*.8,x>12.8?cool:spring,1);
 }
 trail(10.86,9.24,-15.99,.35,1.28);trail(13.39,8.68,-15.48,.31,1.74,-1);

 // Old and new roots interlock behind the landing; the front of this
 // growth stays several metres behind the last stair and the traveller.
 root([[-4.81,4.53,-14.45,.31],[-4.35,5.02,-14.74,.39],[-3.62,5.63,-15.8,.34],
  [-3.37,6.55,-16.78,.45],[-3.57,7.12,-18.3,.51],[-3.05,7.79,-19.45,.48],
  [-2.15,8.63,-20.41,.44],[-1.72,9.78,-22.34,.27]],1.2);
 root([[-1.79,3.73,-14.01,.34],[-2.06,4.66,-14.17,.42],[-1.71,5.21,-14.36,.33],
  [-1.27,5.84,-14.83,.29],[-1.06,6.62,-16.17,.36],[-1.48,7.41,-17.69,.31],[-1.73,8.33,-20.02,.26]],.07,8);
 root([[1.35,4.31,-14.46,.21],[1.69,5.04,-14.45,.38],[2.1,5.84,-15.95,.33],
  [2.03,6.62,-16.89,.38],[1.23,7.46,-17.94,.39],[.69,8.47,-19.63,.41],[1.2,9.85,-21.78,.38]],1.36,8);
 root([[2.62,4.53,-14.79,.24],[3.28,5.1,-14.36,.29],[3.44,5.58,-15.42,.34],
  [3.11,6.09,-16.76,.26],[1.98,6.8,-17.96,.23]],2.3,8);
 spray(-5.55,6.24,-16.89,1.12,.57,1.14,cool,1);
 spray(-4.9,6.58,-17.79,1.04,.58,.91,spring,2);
 spray(-4.02,7.01,-18.36,1.15,.61,1.23,sun,1);
 spray(-3.34,7.51,-18.98,.83,.52,.89,spring,1);
 spray(-2.81,5.74,-15.61,.77,.42,.88,fern,1);
 spray(-2.46,5.23,-14.68,.55,.37,.73,cool,1);
 spray(-1.84,5.06,-14.31,.49,.31,.53,sun,1);
 spray(.23,6.64,-15.91,.84,.51,.94,spring,1);
 spray(1.09,6.71,-16.73,.97,.53,1.03,fern,2);
 spray(1.76,7.11,-17.48,.61,.41,.64,sun,1);
 spray(2.74,5.67,-15.37,.72,.44,.76,spring,1);
 spray(3.35,5.39,-14.61,.55,.32,.68,fern,1);
 trail(-3.91,6.84,-17.71,.31,1.52,-1);trail(-2.78,5.64,-15.02,.24,.81,-1);
 trail(.78,6.51,-16.03,.28,.97);

 // Lower shadow around the bole. A small divided limb turns the bands of
 // black on the shaded flank into cool reflected light between the flutes.
 dark([[-4.47,6.94,-19.45,.41],[-3.52,7.82,-19.86,.71],[-2.19,9.81,-21.35,.81],
  [-1.72,13.45,-21.67,.62],[-1.49,16.44,-21.91,.54],[-1.25,19.18,-22.42,.36],
  [-.77,21.07,-23.98,.23]],.45,11);
 root([[.61,7.89,-19.7,.34],[.36,9.52,-20.49,.46],[-.24,12.04,-21.25,.34],
  [.06,14.81,-21.41,.29],[.64,18.21,-21.68,.21],[.77,20.95,-22.44,.17]],.74,8);
 root([[4.46,6.97,-20.07,.34],[3.8,8.53,-21.01,.62],[3.39,10.93,-21.37,.61],
  [3.68,13.44,-21.85,.52],[4.36,16.47,-22.37,.42],[4.16,19.69,-22.54,.31],
  [3.51,21.97,-23.38,.18]],1.87);
 spray(-3.01,8.63,-20.4,1.34,.69,1.17,cool,1);
 spray(-2.51,9.41,-20.74,.76,.47,.71,spring,1);
 spray(-2.13,10.44,-20.84,.65,.48,.73,spring,1);
 spray(3.62,9.41,-20.73,1.42,.79,1.45,cool,1);
 spray(4.43,9.07,-20.54,1.08,.56,1.16,spring,1);
 trail(-2.55,9.18,-20.34,.37,1.46,-1);trail(4.35,9.15,-20.07,.47,1.91);

 // The independent moving crown starts at y=30. The following small
 // branches root in the fixed trunk, and frame the view from below.
 dark([[.18,19.27,-23.46,.74],[-1.17,21.42,-22.89,.99],[-2.73,23.56,-21.87,.86],
  [-4.07,25.48,-20.12,.71],[-6.72,27.07,-18.72,.54],[-8.89,27.52,-17.09,.31],[-10,28.36,-15.96,.17]],.31,12);
 root([[-3.91,25.09,-20.56,.47],[-4.82,26.61,-19.99,.49],[-5.3,27.42,-18.84,.37],
  [-5.72,28.99,-17.92,.24],[-4.96,30.1,-16.37,.14]],.91);
 root([[-6.73,27.02,-18.89,.31],[-8.78,28.06,-18.86,.37],[-10.29,28.05,-18.92,.18],[-12.3,28.97,-18.45,.11]],1.7,7);
 root([[3.85,19.62,-23.83,.56],[4.61,21.33,-23.28,.74],[6.21,23.34,-22.56,.61],
  [8.27,24.39,-21.41,.41],[10.41,25.77,-21.36,.27],[11.15,27.31,-20.04,.15]],1.22,10);
 dark([[6.35,23.26,-22.64,.39],[6.92,24.7,-21.27,.31],[7.06,25.51,-19.39,.24],
   [8.03,26.55,-17.79,.18]],.71,7);
 for(const [x,y,z,w,h,d] of [[-12.5,29.44,-18.24,3.91,1.79,2.87],[-9.48,28.48,-16.05,3.38,1.87,3.52],
  [-6.68,29.62,-15.08,3.93,1.92,3.22],[-4.31,29.95,-15.99,2.42,1.42,2.76],[-7.91,27.51,-17.71,2.17,1.11,2.33],
  [-11.95,28.17,-16.77,1.92,.91,2.28],[-9.54,28.26,-13.87,2.24,1.22,1.71],[-6.18,29.83,-12.76,1.99,1.11,2.18],
  [11.46,27.92,-20.92,3.48,1.84,3.62],[8.41,26.86,-18.13,2.91,1.45,2.94],[10.39,26.13,-19.87,2.31,1.52,2.18],
  [7.48,26,-18.28,1.71,1.11,1.55]]){
  spray(x,y,z,w,h,d,y>29||x>10?cool:spring,2,y>29?.96:1);
 }
 spray(-3.86,25.38,-19.87,1.53,.86,1.48,spring,1);
 spray(-4.76,26.11,-19.23,1.04,.79,1.31,fern,1);
 spray(5.31,22.72,-22.49,1.72,1.08,1.57,spring,1);
 trail(-8.5,27.37,-16.63,.63,2.37);trail(-7.52,27.31,-16.49,.49,1.43);
 trail(8.64,26.36,-17.18,.56,2.16);

 // Reverse view to S6. The imported mesh ends in a sharp point at
 // (2.335,3.883,-26.593). Let a curved rib turn under that point and
 // descend into the far buttress. Leave the walk and camera lane open.
 dark([[4.12,4.94,-25.29,.39],[3.55,4.48,-25.58,.41],[2.76,4.08,-26,.39],
  [2.54,3.92,-26.58,.44],[3.1,3.53,-27.44,.43],[3.91,3.16,-28.36,.37],
  [4.93,2.84,-29.25,.34],[5.91,2.61,-28.7,.21]],1.23,11);
 dark([[1.91,5.16,-21.63,.38],[2.04,4.55,-21.45,.36],[2.21,4.16,-22.51,.37],
  [2.56,4.13,-23.51,.36],[3.13,4.31,-24.35,.34],[3.82,4.69,-25.74,.23]],2.06,9);
 dark([[4.77,3.05,-26.09,.25],[4.46,2.91,-26.71,.38],[4.67,2.35,-26.92,.35],
  [5.15,1.64,-26.67,.31],[5.13,.97,-26.15,.29],[4.93,-.28,-25.62,.49]],1.22);
 spray(2.41,3.93,-26.17,.66,.46,.53,shade,2,.98);
 spray(2.77,3.73,-26.76,.58,.42,.57,cool,1);
 spray(3.25,3.52,-27.53,.72,.39,.62,cool,1);
 spray(3.86,3.21,-28.27,.53,.37,.46,fern,1,.92);
 spray(4.34,2.94,-26.31,.58,.43,.67,cool,1);
 spray(4.79,2.21,-26.41,.48,.33,.47,spring,1);
 spray(2.1,4.07,-22.37,.71,.43,.67,shade,1);
 spray(2.64,4.01,-23.52,.64,.39,.62,cool,1,.97);
 trail(2.25,3.74,-26.07,.18,.67,-1);trail(3.64,3.28,-27.76,.19,.47,1);
 trail(4.37,2.91,-26.14,.23,.63,1);
 // Below the sharp overhang, a spreading toe meets the slope.
 // The turf at these three stations is 51–72 mm above local zero.
 dark([[5.14,1.18,-26.02,.17],[4.86,.69,-25.75,.23],[4.57,.34,-25.28,.22],
  [4.29,.21,-25.17,.16],[4.06,-.14,-25.36,.14]],.38,8);
 spray(4.65,.257,-25.34,.44,.246,.41,cool,1);
 spray(4.31,.19,-25.14,.34,.213,.31,spring,1);
 spray(4.77,.168,-24.96,.27,.179,.35,fern,0);
 spray(4.95,.195,-25.89,.24,.171,.35,cool,0);
 return g;
}


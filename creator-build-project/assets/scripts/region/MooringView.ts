import {gfx,type Mesh} from 'cc';
import {loft,tau,vertex,type Geo} from './GardenMesh';

/** The very end of an under-island spur curls through the grass, towards
 * the basket. Settle only its last five controls, on the already private
 * copy. Neither the old surface used for walking nor its indices change. */
export function easeMooringEdge(source:Mesh,data:Uint8Array):boolean{
 const {vertexBundles,primitives}=source.struct,b=vertexBundles[0],ix=primitives[0]?.indexView;
 if(data.buffer===source.data.buffer||data.byteLength!==source.data.byteLength||
    vertexBundles.length!==1||primitives.length!==1||!b||!ix||
    b.view.count!==22302||b.view.stride!==36||ix.count!==68589||ix.stride!==2||
    b.attributes[0]?.name!==gfx.AttributeName.ATTR_POSITION||b.attributes[0].format!==gfx.Format.RGB32F||
    ix.offset+ix.count*ix.stride>data.byteLength||b.view.offset+b.view.count*36>data.byteLength)return false;
 const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
 const proof=[10286,10285,10296,10297,10296,10298,10298,10296,10299,
              10296,10285,10299,10299,10285,10300,10300,10285,10301];
 for(let j=0;j<proof.length;j++)if(v.getUint16(ix.offset+(35304+j)*2,true)!==proof[j])return false;
 const edits=[
  [10285,-15.195,.036,-31.103,-.090],[10296,-16.211,.439,-31.773,-.140],
  [10298,-14.791,1.513,-34.792,-.215],[10299,-14.244,1.837,-33.661,-.237],
  [10300,-13.199,1.433,-32.998,-.209]
 ];
 for(const [i,x,y,z] of edits){
  const a=b.view.offset+36*i;
  if(!(Math.abs(v.getFloat32(a,true)-x)<.002&&Math.abs(v.getFloat32(a+4,true)-y)<.002&&
       Math.abs(v.getFloat32(a+8,true)-z)<.002&&Math.abs(v.getFloat32(a+24,true)-.1875)<.001))return false;
 }
 for(const [i,,,,y] of edits)v.setFloat32(b.view.offset+36*i+4,y,true);
 return true;
}

const {sin,cos}=Math;
type Sample=(x:number,z:number)=>number;

/** A lip of turf draped between the two offset rims of the original
 * island. The inside edge runs under the existing grass; the moss rolls
 * back into the old ledge. Both batches, lighting and lifetime are shared. */
export function mooringVerge(g:Geo,shade:Geo,height:Sample,dye:Sample){
 const north=height(-14.766,-40.260),west=height(-16.225,-38.481);
 if(!(Math.abs(north+.1284)<.015&&Math.abs(west+.0779)<.015))return;
 // Surveyed from 14103 to 14104, rounding the point towards 14105.
 // x, z, outward unit vector, overhang, crown height, light.
 const rim=[
  [-16.84,-40.006,-.33,-.94,.09,-.172,.84],
  [-16.61,-40.095,-.30,-.95,.34,-.097,.92],
  [-16.32,-40.186,-.30,-.95,.43,-.064,.96],
  [-16.12,-40.249,-.30,-.95,.465,-.032,.98],
  [-15.92,-40.313,-.30,-.95,.418,-.057,.93],
  [-15.69,-40.386,-.30,-.95,.375,-.067,.91],
  [-15.42,-40.472,-.30,-.95,.482,-.02,.98],
  [-15.25,-40.526,-.30,-.95,.508,-.012,1.01],
  [-15.09,-40.577,-.30,-.95,.443,-.05,.97],
  [-14.85,-40.653,-.30,-.95,.295,-.072,.9],
  [-14.61,-40.729,-.30,-.95,.247,-.043,.92],
  [-14.36,-40.808,-.30,-.95,.326,-.005,1.04],
  [-14.16,-40.872,-.25,-.97,.297,-.018,1.02],
  [-14.01,-40.919,-.10,-.99,.212,-.047,.98],
  [-13.92,-40.948,.24,-.97,.133,-.055,.95],
  [-13.87,-40.852,.86,-.51,.157,-.066,.94],
  [-13.80,-40.65,.96,-.28,.144,-.061,.98],
  [-13.71,-40.39,.95,-.31,.105,-.087,.94],
  [-13.65,-40.213,.95,-.31,.036,-.16,.86]
 ];
 for(let j=0;j<rim.length;j++){
  // Narrow the inside of the tight bend so the profile never folds over.
  const [x,z,u,v,w,y,k]=rim[j],inset=.29-.203*Math.exp(-.22*(j-14.38)**2);
  const a=x-inset*u,b=z-inset*v,h=height(a,b);
  const c=dye(a,b),p=vertex(g,a,(Number.isFinite(h)?h:-.14)-.008,b,c);
  const put=(d:number,y:number,c:number,l=1)=>vertex(g,x+u*d,y,z+v*d,c,l);
  put(-.355*inset,y*.37-.085+.043*Math.exp(-.32*(j-14)**2),c,.997);
  put(w*.26,y-.008,0x87bc60,k);
  put(w*.69,y,0xb0d36f,k);
  put(w*.94,y-.041,0x85b85b,k);
  put(w,y-.112,0x518f53,k);
  put(w*.86,y-.194,0x477a58,k);
  put(-.448*inset,y-.29,0x4b7159,k);
  if(j)for(let i=p;i<p+7;i++)g.indices.push(i-8,i,i+1,i-8,i+1,i-7);
 }
 // Flexible cross-sections of the mooring bank. Inner toe, outer edge,
 // crest elevation, depth of the return, inner turf Y and a sun wash.
 const buds:number[][]=[];
 function bank(rows:number[][],bloom:number[]){
  for(let i=0;i<rows.length;i++){
   const [a,b,x,z,y,depth,base,k]=rows[i];
   const h=height(a,b),low=(Number.isFinite(h)?h:base)-.012,dx=x-a,dz=z-b;
   const pt=(f:number,level:number,c:number,l=1)=>vertex(g,a+f*dx,level,b+f*dz,c,l);
   const start=pt(0,low,dye(a,b));
   pt(.31,.35*low+.65*y,dye(a+.31*dx,b+.31*dz),k);
   pt(.61,y,0x94c265,k);
   if(bloom.indexOf(i)>=0)buds.push([a+.61*dx,y,b+.61*dz]);
   pt(.84,y-.013,0xadcc68,k);
   pt(.969,y-.06,0x73a653,k);
   pt(1,y-.15,0x528d58,k);
   pt(.988,y-.43*depth,0x467862,k);
   pt(.923,y-.72*depth,0x638777,k);
   pt(.773,y-depth,0x758d81,k);
   if(i)for(let j=start;j<start+8;j++)g.indices.push(j-9,j,j+1,j-9,j+1,j-8);
  }
 }
 // The stone skirt rises 50 mm above the western lawn. Follow the
 // measured silhouette back to the two mooring pins.
 bank([
  [-25.69,-35.09,-25.81,-35.79,-.155,.38,0,.86],
  [-24.88,-35.56,-25.21,-36.34,-.06,.48,0,.92],
  [-24.11,-35.89,-24.41,-36.75,.01,.50,0,.97],
  [-23.52,-36.23,-23.98,-36.94,.026,.45,0,1],
  [-23.08,-36.43,-23.49,-37.11,-.017,.43,0,.92],
  [-22.39,-36.88,-22.83,-37.57,-.047,.46,0,.87],
  [-21.76,-37.14,-22.02,-38.05,.029,.47,0,.92],
  [-21.26,-37.44,-21.65,-38.39,.065,.51,0,.97],
  [-20.83,-37.65,-21.15,-38.55,.047,.48,0,.98],
  [-20.23,-37.96,-20.53,-38.73,-.023,.42,0,.92],
  [-19.40,-38.44,-19.84,-39.36,-.054,.47,0,.88],
  [-18.84,-38.68,-19.28,-39.61,-.034,.53,0,.91],
  [-18.17,-39.01,-18.61,-39.94,.013,.5,0,.97],
  [-17.79,-39.18,-18.12,-40.27,.038,.55,0,1],
  [-17.4,-39.46,-17.71,-40.32,.016,.48,0,.99],
  [-17,-39.54,-17.32,-40.41,-.017,.48,0,.93],
  [-16.68,-39.67,-16.87,-40.71,-.02,.52,0,.96],
  [-16.41,-39.83,-16.57,-40.63,-.043,.52,0,.92],
  [-16.22,-39.93,-16.36,-40.34,-.158,.4,0,.87]
 ],[7,13,15]);
 // The inner side of the seal falls a full metre near control 184.
 // Roll over the pale triangular cut, then recede into the old bank.
 bank([
  [-12.49,-40.32,-12.51,-40.74,-.153,.5,-.138,.9],
  [-12.1,-40.35,-12.21,-40.99,-.061,.79,-.138,.98],
  [-11.84,-40.22,-11.75,-41.21,-.021,1.28,-.133,.97],
  [-11.52,-40.1,-11.21,-41.29,.029,1.45,-.135,1],
  [-11.28,-39.97,-10.79,-41.26,.046,1.39,-.125,1.03],
  [-11.1,-39.73,-10.49,-41.09,.018,1.40,-.118,.97],
  [-11.05,-39.45,-10.21,-40.67,-.006,1.42,-.102,.93],
  [-11.02,-39.25,-10.16,-40.22,.041,1.46,-.099,.98],
  [-10.99,-38.94,-10.25,-39.84,.058,1.36,-.107,1.03],
  [-10.93,-38.67,-10.29,-39.32,.014,1.33,-.105,.97],
  [-10.87,-38.37,-10.07,-38.93,-.018,1.4,-.103,.94],
  [-10.72,-38.04,-9.89,-38.61,-.044,1.18,-.133,.91],
  [-10.45,-37.79,-9.54,-38.17,.012,1.1,-.12,.97],
  [-10.05,-37.37,-9.16,-37.61,.034,1.08,-.127,1],
  [-9.52,-36.95,-8.99,-37.22,-.019,1.11,-.127,.95],
  [-9.04,-36.45,-8.63,-36.84,-.036,1.14,-.13,.93],
  [-8.84,-35.91,-8.34,-36.53,.018,1.06,-.13,1],
  [-8.31,-35.59,-7.97,-36.26,.009,.93,-.13,.98],
  [-7.97,-35.48,-7.57,-36.08,-.041,.69,-.102,.93],
  [-7.62,-35.52,-7.53,-35.91,-.14,.49,-.102,.92]
 ],[8,13]);
 // A second, disjoint patch of the old seal shows as a bright angular
 // green patch below the same bank.
 bank([
  [-7.4,-35.4,-7.34,-35.99,-.137,.42,0,.94],
  [-6.91,-35.21,-6.86,-35.98,-.02,.54,0,.95],
  [-6.51,-34.9,-6.38,-35.87,.054,.56,0,1],
  [-6.09,-34.42,-5.83,-35.67,.093,.49,0,.99],
  [-5.71,-34.14,-5.4,-35.38,.068,.55,0,.97],
  [-5.21,-33.57,-5,-35.3,.009,.55,0,.93],
  [-4.7,-33.24,-4.56,-35.58,-.045,.46,0,.93],
  [-4.23,-33.09,-4.01,-35.84,-.006,.46,0,.96],
  [-3.85,-33.03,-3.44,-36.1,.054,.57,0,.99],
  [-3.41,-33.02,-2.92,-36.36,.019,.58,0,.97],
  [-3.05,-33.01,-2.41,-36.41,-.14,.57,0,.91]
 ],[3]);
 // Weld the visible height change along 14104 -> 14105 -> 14106.
 // A 3 cm step between the island and its seal used to leave isolated
 // green subpixels along this edge in the nearly horizontal walk lens.
 for(let j=1;j<=17;j++){
  const u=Math.min(1,(j+2)/9),v=Math.max(0,(j-7)/9);
  const x=-13.90507+.562*u+.69168*v,z=-40.95269+1.63555*u+2.04624*v;
  const h=-.15172+.10087*u-.02882*v;
  const pt=(s:number,y:number)=>vertex(g,x+s,y,z-.335*s,dye(x+s,z-.335*s));
  const start=pt(-.149,h-.019);
  pt(-.039,h+.0055-.003*v);pt(.025,h+.005-.0026*v);pt(.107,h-.012);pt(.237,h-.054);
  if(j)for(let i=start;i<start+4;i++)g.indices.push(i-5,i,i+1,i-5,i+1,i-4);
 }
 // Low curved leaves, with rounded ends and a brighter folded midrib.
 function tuft(x:number,y:number,z:number,size:number,turn:number){
  for(let j=0;j<5;j++){
   const a=turn+j*2.4,u=cos(a),v=sin(a),w=size*(.81+.17*cos(3*j+turn));
   const pt=(s:number,t:number,h:number,rgb:number,k=1)=>vertex(g,x+w*(s*u-t*v),y+w*h,z+w*(s*v+t*u),rgb,k);
   const o=pt(0,0,-.09,0x467b4b),c=j%2?0x8cc35e:0x72af61;
   const top=.41+.22*sin(j+turn);
   pt(.41,-.152,top*.85,c,.92);pt(.38,0,top,0xbbdb73);pt(.41,.152,top*.85,c);
   pt(.79,-.114,top-.034,c);pt(.79,0,top+.03,c,1.14);pt(.79,.114,top-.034,c,.96);
   pt(.925,0,top-.118,0xb3d76b);
   g.indices.push(o,o+1,o+2,o,o+2,o+3,o+1,o+4,o+5,o+1,o+5,o+2,
                  o+2,o+5,o+6,o+2,o+6,o+3,o+4,o+7,o+5,o+5,o+7,o+6);
  }
 }
 for(const [i,r] of [[3,.146],[6,.19],[8,.107],[10,.148],[12,.177],[15,.12]]){
  const [x,z,u,v,w,y]=rim[i];tuft(x+.46*w*u,y-.018,z+.46*w*v,r,i);
 }
 // A low cushion of moss under the inside turn, over the exposed
 // rim of the shell. The original stake remains clearly above the bank.
 loft(g,-13.976,-.142,-40.777,[[-.085,.185,.157,0x62894d],
  [.031,.198,.152,0x79ac51],[.062,.143,.123,0x94c55e],
  [.089,.072,.068,0xa6cf66],[.092,0,0,0xb3cf6e]],9,.13);
 tuft(-13.977,-.057,-40.768,.094,1.6);
 // Sparse cinquefoil on the lit crests. Each bloom grows from a sampled
 // crown vertex. The short stem leans slightly towards the sun.
 for(let i=0;i<buds.length;i++){
  const [x,y,z]=buds[i],size=.133+.028*cos(i*2.8);
  tuft(x,y-.007,z,size*1.06,i*.67);
  const dx=size*.11,dz=size*.13;
  loft(g,x,y,z,[[-.014,.006,.006,0x5a8b48],[size,.004,.004,0x92b354,1,dx,dz]],4);
  const pt=(a:number,r:number,h:number,c:number)=>{
   const u=r*cos(a)*size,v=r*sin(a)*size;
   return vertex(g,x+dx+u,y+size+h*size+u*.3-v*.48,z+dz+v,c);
  };
  const o=pt(0,0,.044,0xe6932c);
  for(let j=0;j<5;j++){
   const a=j*tau/5+.8*i;
   const p=pt(a-.59,.15,.014,0xf9bf43);
   pt(a-.31,.272,.098,0xffec8f);pt(a+.27,.281,.075,0xfff0ac);
   const next=j===4?o+1:p+3;
   g.indices.push(o,p,next,p,p+1,p+2,p,p+2,next);
  }
 }
 // The mooring posts are children of the model (untilted). Here their
 // centres have been transferred to the floating island frame at C1.
 function seat(x:number,z:number,y:number,r:number,phase:number){
  const p=vertex(shade,x,y+.006,z,0x1c4945,1,.56);
  for(let row=0;row<2;row++)for(let j=0;j<12;j++){
   const a=tau*j/12,d=row?1:.49;
   const u=x+d*(.046+.293*cos(a)),v=z+d*(.015+.231*sin(a)),h=height(u,v);
   const i=vertex(shade,u,(Number.isFinite(h)?h:y)+.006,v,0x24514c,1,row?0:.38);
   const n=j===11?i-11:i+1;
   if(row)shade.indices.push(i-12,i,n,n,n-12,i-12);
   else shade.indices.push(p,n,i);
  }
  // A sunk, rounded collar of pale beach stone. Keep the mooring rope
  // and the entire lower binding visible above the stone.
  loft(g,x,y,z,[[-.04,r,.87*r,0x6e8061],[.016,r*.98,.86*r,0x90a074],
   [.052,r*.79,.74*r,0xb9b781],[.063,r*.47,.43*r,0xe2d39b],
   [.061,0,0,0xb19e6e]],9,phase);
  const u=x+r*cos(phase),v=z+r*sin(phase),h=height(u,v);
  if(Number.isFinite(h))tuft(u,h-.003,v,.118,phase);
 }
 seat(-14.766,-40.26,north,.177,2.88);
 seat(-16.225,-38.481,west,.134,.92);
}


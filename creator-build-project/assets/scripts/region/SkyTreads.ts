/** Insert the intermediate stone in each existing rise. Call immediately
 * after stair(g) in rootTerrace. Same mesh / colour space / float animation
 * as the repaired stair, with no extra renderer, clock or lifetime to manage.
 */
import {roll,vertex,type Geo} from './GardenMesh';

// Model metres, increasing +Z going downhill. The visible front edges of
// SkyRootTerrace extend past the old env_sky_ruins bevels. Use the caps,
// not the buried shells. Row 8 is the S4 landing. Nothing on its worn
// approach or the narrow east passage is moved by the extra masonry.
export const edge=[-2.116,-2.525,-2.930,-3.335,-3.739,-4.141,-4.545,-4.952,-5.350,-5.904,-6.320,-6.735];
export const east=[2.715,2.702,2.536,2.530,2.529,2.518,2.510,2.515,2.521,2.449,2.410,2.398];
const nose=.009;
export function addHalfTreads(g:Geo):void{
 const grain=roll(85117);
 // Nine landings below S4, the same smaller rise on the three steps above.
 // The first step dies into the sloping turf. The last before S4 meets a
 // worn cap at y=2.968, so a regular half of 3 m would be a little high.
 for(let j=0;j<edge.length;j++){
  const rear=edge[j]-.010,front=(edge[j]+(j?edge[j-1]:-1.711))*.5;
  const top=j===8?2.826666666667:j===0?1/6:(j+.5)/3+.010;
  const low=j?j/3-.019:-.126,left=-2.535,right=east[j]-.005;
  // A continuous stone section across the whole width. A narrow recessed
  // mortar seam is built into the profile and never cuts a slot to daylight.
  const joints=[-1.718+.736*grain(),-.528+.611*grain(),.677+.716*grain()];
  let last=-1;
  function section(x:number,seam:boolean,light:number){
   const y=top-(seam?.0012:0),z=front-(seam?.0026:0);
   const gain=light*(seam?.761:1),k=vertex(g,x,low,rear,0x606e65,gain);
   vertex(g,x,y,rear,0xb0b09d,gain);
   vertex(g,x,y,edge[j]+.032,0xd8d4bb,gain);
   vertex(g,x,y,front-nose,0xf7ebcb,gain);
   vertex(g,x,y-.005,z-.002,0xf1e5c9,gain);
   vertex(g,x,y-.018,z,0xc1b69b,gain);
   vertex(g,x,y-.038,z,0x85917f,gain);
   vertex(g,x,y-.071,z,0xaaa990,gain);
   vertex(g,x,low,z,0x93987e,gain);
   if(last!==-1)for(let i=0;i<9;i++){
    const h=(i+1)%9;
    g.indices.push(last+i,last+h,k+h,last+i,k+h,k+i);
   }
   last=k;
  }
  // The two solid end cheeks sit 4 mm proud of the original inset walls.
  // Faces meet inside the riser and below the next tread, never coplanar.
  function cheek(reverse:boolean){
   const m=vertex(g,reverse?left:right,(top+low)*.5,(rear+front)*.5,reverse?0x889783:0xa5a997);
   for(let i=0;i<9;i++){
    const a=last+i,b=last+(i+1)%9;
    if(reverse)g.indices.push(m,b,a);else g.indices.push(m,a,b);
   }
  }
  const tint=()=>.976+.041*grain();
  let shade=tint();
  section(left,false,shade);cheek(true);
  for(const x of joints){
   section(x-.005,false,shade);section(x,true,1);
   shade=tint();section(x+.005,false,shade);
  }
  section(right,false,shade);cheek(false);
 }
}



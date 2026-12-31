/** High splash rails. The original floor and seated-foot mark are at 60 mm. */
export const SOLE_Y = 0.12;
/** [z, halfWidth]. Inner wall at y=0.12, stern face through the foredeck bulkhead. No side walls. */
export const SOLE_STATIONS: readonly (readonly [number, number])[] = [
 [-2.088, 0.356], [-1.932, 0.400], [-1.680, 0.460], [-1.344, 0.530],
 [-0.966, 0.595], [-0.588, 0.638], [-0.210, 0.654], [0.168, 0.646],
 [0.504, 0.616], [0.840, 0.557], [1.134, 0.460], [1.260, 0.400],
];
export function soleHalfWidth(z: number): number {
 const s = SOLE_STATIONS;
 if (z <= s[0][0]) return s[0][1];
 if (z >= s[s.length - 1][0]) return s[s.length - 1][1];
 for (let i = 1; i < s.length; i++) {
  if (z <= s[i][0]) {
   const a = s[i - 1], b = s[i];
   const u = (z - a[0]) / (b[0] - a[0]);
   return a[1] + (b[1] - a[1]) * u;
  }
 }
 return s[s.length - 1][1];
}
// The hull already carries a solid, upward-facing floor at y=.06. Put
// the inner liner 2.5 mm below it. Plank tops lie at .0615. Side strips
// reach the old .12 sill before the hull wall, including under 4° roll.
export function soleBed(t:number,z:number):number{
 const rim=Math.max(0,3*Math.abs(t)-2,(-.588-z)/.378,(z-.504)/.336);
 return .0575+(SOLE_Y-.0575)*Math.min(1,rim);
}
export function plankLevel(x:number,z:number):number{
 return soleBed(x/soleHalfWidth(z),z)+.004;
}
const columns=7;
export function solePositions(): number[] {
 const pos:number[]=[];
 for(const [z,w] of SOLE_STATIONS)for(let j=0;j<columns;j++){
  const t=j/3-1;pos.push(w*t,soleBed(t,z),z);
 }
 return pos;
}
export function soleIndices(): number[] {
 const idx:number[]=[];
 for(let i=0;i+1<SOLE_STATIONS.length;i++)for(let j=0;j<columns-1;j++){
  const a=i*columns+j,b=a+1,c=a+columns,d=c+1;
  // Same diagonal as the planks so neither cuts through the other.
  idx.push(a,d,b,a,c,d);
 }
 return idx;
}
export function soleNormals(): number[] {
 const p=solePositions(),ids=soleIndices(),n:number[]=p.map(()=>0);
 for(let i=0;i<ids.length;i+=3){
  const a=3*ids[i],b=3*ids[i+1],c=3*ids[i+2];
  const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
  const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
  for(const j of [a,b,c]){n[j]+=y*w-z*v;n[j+1]+=z*u-x*w;n[j+2]+=x*v-y*u;}
 }
 for(let i=0;i<n.length;i+=3){
  const l=Math.hypot(n[i],n[i+1],n[i+2])||1;
  n[i]/=l;n[i+1]/=l;n[i+2]/=l;
 }
 return n;
}
export function soleVertexInside(x:number,y:number,z:number):boolean{
 if(z< -2.089||z>1.261||Math.abs(x)>soleHalfWidth(z)+.001)return false;
 return Math.abs(y-soleBed(x/soleHalfWidth(z),z))<=.001;
}

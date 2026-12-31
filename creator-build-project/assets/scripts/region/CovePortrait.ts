/** Surface contact in native Y-up metres. Each donor points along its own
 * growth axis. Rotate the *donor*, then put its centre back on the ray
 * through the original authored seat. Do not round to a new board/grid.
 * Angles, uniform scale, oriented bounds centre and lower support Y were
 * measured from the indexed geometry of the six pieces.glb models. */
const studies=[
 [-47, 17,.255,-.1129,.2847,-.3116,-.0938],
 [-70, 24,.228,-.1430,.1440,-.4727,-.1341],
 [-27,-14,.241, .0213,.3794,-.1528,-.0224],
 [ -4,  8,.209,-.0186,.2655,-.0204, .0005],
 [-51,-21,.255, .1674,.3327,-.3623,-.0146],
 [-34, 10,.215,-.0182,.3261,-.1912,-.0151],
];
export function portraitSeats(centres:number[][],eye:readonly number[],garden:boolean):number[][][]{
 const yaw=garden?-Math.PI/15:0,co=Math.cos(yaw),sn=Math.sin(yaw);
 const models=studies.map(([pitch,angle,size,cx,cy,cz,floor])=>{
  const a=pitch*Math.PI/360,b=angle*Math.PI/360+yaw*.5;
  const sx=Math.sin(a),sy=Math.sin(b),cxq=Math.cos(a),cyq=Math.cos(b);
  return {size,floor,cy,dx:co*cx+sn*cz,dz:co*cz-sn*cx,q:[cyq*sx,sy*cxq,-sy*sx,cyq*cxq]};
 });
 return centres.map(([x,y,z],i)=>models.map(m=>{
  const k=m.size*(garden?(i%7===0||i%7===6?.887:.94):1);
  const seat=garden?.002:.011,rise=seat+(m.cy-m.floor)*k;
  const back=rise/(eye[1]-y);
  return [x+back*(eye[0]-x)-m.dx*k,y+seat-m.floor*k,z+back*(eye[2]-z)-m.dz*k,...m.q,k];
 }));
}

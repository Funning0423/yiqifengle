/** The palace is viewed from both sides during S1–S4. Its original
 * one-sided cuts (including two absent pediments) are visible from this
 * path. Fit a thin limestone facing to each drum, keeping the broken tops
 * and the six openings of the octagonal-island rotunda. All coordinates
 * are relative to the same animated sky deck as the sundial. */
import {bud,loft,roll,tau,vertex,type Geo} from './GardenMesh';

const {cos,sin}=Math;
const stone=0xe6e4d6,light=0xfff3cf,base=0x809e98,shale=0x567574,trim=0xdcb56f;
type Row=[number,number,number,number?];

function marble(g:Geo,x:number,z:number,rows:Row[],n=20,tilt=0){
 const start=g.positions.length/3;
 for(let j=0;j<rows.length;j++){
  const [y,r,color,k=1]=rows[j];
  for(let i=0;i<n;i++){
   const a=tau*i/n,c=cos(a),s=sin(a);
   const brightness=(.936-.115*c+.071*s+.013*sin(5*a+z))*k;
   const lean=tilt&&j>=rows.length-4?(s*tilt+.039*sin(a*3.5))*r:0;
   const v=vertex(g,x+r*c,y+lean,z+r*s,color,brightness);
   if(!j)continue;
   const w=i+1===n?start+n*j:v+1;
   if(rows[j-1][1])g.indices.push(v-n,v,w-n);
   if(r)g.indices.push(w-n,v,w);
  }
 }
}

function pillar(g:Geo,x:number,z:number,h:number,r:number){
 const tall=h>4,w=r*.736;
 const profile:Row[]=[
  [-.143,r*.954,shale,.73],[.014,r*1.045,base,.93],[.063,r*1.06,base,1.06],
  [.091,r*1.03,0xa6b2a8],[.323,r*1.027,0xc9ccbd],[.357,r*1.025,0xe2d6b0],
  [.409,r*.888,0xffedbd],[.422,r*.86,trim],[.445,r*.844,0x7a977e],
  [.461,r*.817,0xa2b6a0],[.568,w*1.06,stone],[.609,w*1.05,0xcbd5ca],
  [.674,w*1.036,0xcbd1bf],
 ];
 if(tall)profile.push([1.29,w*1.013,stone],[h-1.012,w*.976,0xe0e8dc],
  [h-.619,w*.955,0xb9cec2],[h-.578,w*1.07,base],[h-.558,w*1.092,trim],
  [h-.48,w*1.1,light],[h-.393,r*.998,0xdeddd0],[h-.298,r*1.023,0xabbbaf],
  [h-.263,r*1.033,0xc69960],[h-.208,r*1.043,light],
  [h-.032,r*1.054,stone],[h+.018,r*1.042,light],[h+.042,r*.976,0xc4d0a6],[h+.048,0,0xa8c289]);
 else profile.push([h-.39,w*1.068,0xe1e6d4],[h-.112,w*1.132,0xeae4cc],
  [h-.03,w*1.126,0xb6c79a],[h+.008,w*1.032,0xc8d596],[h+.012,0,0x96ac6a]);
 marble(g,x,z,profile,24,tall?0:-.14);
}

function ivy(g:Geo,x:number,y:number,z:number,r:number,angle:number,seed:number){
 const rand=roll(seed);
 // Few chunky overlapping leaves in the lee of the capital.
 for(let j=0;j<3;j++){
  const a=angle+j*.375,count=3+Math.floor(rand()*6),size=j===1?.117:.086;
  for(let i=0;i<count;i++){
   const t=a+.135*cos(i*2.8+j),v=i*.096,scale=size*(1-.043*i);
   const radial=r+.045*rand(),p=x+radial*cos(t),q=z+radial*sin(t);
   bud(g,p,y-v,q,scale,scale*.894,scale*.86,i%3===0?0x6aa368:i%3===2?0x95b952:0x3b8b66,6);
   if(i===3&&j===0)bud(g,p+.042,y-v+.016,q+.052,.049,.058,.044,0xffec99,6);
  }
 }
}

function pavilion(g:Geo){
 const x=-21,z=0;
 marble(g,x,z,[[-.068,4,shale],[.091,4.06,base],[.192,4.05,stone],[.265,3.93,stone],
  [.4,3.925,base],[.498,4.028,0xbfb8a4],[.61,4.017,light],[.622,0,stone]],36);
 for(let i=0;i<6;i++){
  const a=tau*i/6,X=x+3*cos(a),Z=z+3*sin(a);
  marble(g,X,Z,[[.597,.47,base],[.82,.471,0xbdc2b6],[.964,.459,light],[1.115,.348,trim],
   [1.264,.342,stone],[3.936,.32,0xe6d8bf],[4.4,.314,0xabbbb0],
   [4.62,.431,trim],[4.725,.48,light],[5.08,.477,stone]],14);
 }
 marble(g,x,z,[[4.854,0,0x596f6b],[4.855,3.451,0x688181],[4.99,3.61,trim],[5.09,3.612,light],
  [5.21,3.645,0x79574c],[5.28,3.635,0xf9c878],[5.322,3.563,0x27777b],[5.39,3.514,0x24857f],
  [5.681,3.45,0x38948b],[6.049,3.329,0x439f96],[6.413,3.165,0x409992],
  [6.77,2.905,0x4aada0],[7.201,2.459,0x61bbab],[7.571,1.964,0x67bdab],
  [7.867,1.246,0x6fc3b2],[7.991,.571,0x75d3c3],[8.027,0,0xbce3bd]],36);
 loft(g,x,0,z,[[7.963,.55,.55,0x935739],[8.062,.54,.54,trim],[8.166,.23,.23,light],
  [8.343,.19,.19,0xbd7332],[8.391,.194,.194,light],[8.895,0,0xf3c16c]],12);
 // Tiny bell with an open lip hangs within the repaired bay.
 loft(g,x,0,z,[[2.93,.122,.122,0x99513f],[3.03,.176,.176,0xfbae43],[3.16,.08,.08,0xffec9d],
  [3.167,.643,.643,0x845230],[3.28,.654,.654,0xfbba54],[3.447,.462,.462,0xffdf84],
  [3.996,.378,.378,0xd58e47],[4.18,.177,.177,light],[4.21,.057,.057,shale],[4.86,.042,.042,shale]],20);
}

export function dressArcade(g:Geo){
 // Match the entries in env_sky_ruins, retaining the three low stumps.
 for(const [x,z,h] of [[-5.6,19,5],[5.6,19,5],[-5.6,13,5],[5.6,13,2.455],
    [-5.6,7,2.628],[5.6,7,5],[-5.6,1,5],[5.6,1,1.674]]){
  pillar(g,x,z,h,.623);
  if(h<3)ivy(g,x,h-.037,z,.508,1.525,1131+z);
  else if(z===13||z===19)ivy(g,x,h-.164,z,.692,x>0?2.25:.32,51+z);
 }
 pillar(g,-8.81,22.607,5.66,.702);
 ivy(g,-8.81,5.52,22.607,.774,.54,122);
 pavilion(g);
}


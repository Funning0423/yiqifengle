import type {Vec} from './RegionNodes';
import {pathLength, WALK_SPEED_MPS, type WalkPlan} from './NodeWalker';
import {SKY_PASSAGE} from './SkyPassage';
import {skyPassageDuration} from './SkySteps';

// In model coordinates. The court floor, island and plaza are three
// separate meshes. The west notch clears the lip of the raised seal.
// These are also the corridors reserved in SkyVerge.
export const SKY_APPROACH:Readonly<Record<string,readonly Vec[]>>={
 'S1>S2':[
  [0.2,0.042,30.2],[0.16,0.0445,29.48],[0.015,0.0462,28.91],
  [-0.042,0.0366,28.789],[-0.255,0.0382,28.355],[-0.631,0.0403,27.848],
  [-0.743,0.0197,27.72],[-1.43,0.023,27.014],[-2.473,0.0277,26.111],
  [-2.588,0.0282,26.02],[-2.662,0.0501,25.961],[-3.051,0.0518,25.652],
  [-3.134,0.0306,25.586],[-3.422,0.0318,25.357],[-3.969,0.0344,24.817],
  [-4.217,0.0358,24.505],[-4.307,-0.0418,24.392],[-4.661,-0.0397,23.874],
  [-5.01,-0.0407,23.27],[-5.6,-0.0389,22.578],[-6.43,-0.044,21.59],
  [-6.756,-0.0523,21.052],[-6.933,-0.0577,20.491],[-7,-0.0585,19.81],
  [-7,-0.059,19],
 ],
 'S2>S3':[
  [-7,-0.059,19],[-6.969,-0.0582,19.425],[-6.834,-0.057,19.791],
  [-6.571,-0.052,20.087],[-6.197,-0.0464,20.273],[-5.697,-0.043,20.334],
  [-5.02,-0.0412,20.282],[-4.148,-0.0341,20.074],[-3.269,-0.034,19.767],
  [-2.03,-0.0359,19.21],[-0.515,-0.0381,18.463],[0.59,-0.0395,17.857],
  [1.52,-0.0402,17.119],[2.167,-0.04,16.275],[2.504,-0.0387,15.343],
  [2.927,-0.038,14.298],[3.5,-0.0409,13.332],[4.013,-0.0503,12.494],
  [4.721,-0.075,11.739],[5.143,-0.0874,11.193],[5.347,-0.0877,10.55],
  [5.411,-0.0763,9.868],[5.463,-0.0699,9.496],[5.536,-0.053,9.169],
  [5.796,-0.0339,8.61],[6.2,-0.013,8.2],
 ],
 'S3>S4':[
  [6.2,-0.013,8.2],[6.542,-0.0142,8.126],[6.844,-0.0182,7.892],
  [7.039,-0.047,7.512],[7.095,-0.0562,7.01],[7.099,-0.0719,6.567],
  [7.097,-0.0745,5.62],[7.024,-0.0687,5.02],[6.806,-0.0619,4.551],
  [6.438,-0.0518,4.134],[5.482,-0.0237,3.206],[4.72,0.004,2.455],
  [4.233,0.0116,1.832],[3.948,0.0144,1.202],[3.821,0.0182,0.619],
  [3.755,0.0156,-0.185],[3.638,0.0069,-0.569],[3.416,0.0008,-0.917],
  [3.064,-0.0081,-1.408],[2.813,-0.013,-1.7535],
 ],
};

// The balloon touches down beyond the seal. A saved run that is already
// at S1 must not repeat this short turn.
export const SKY_LANDING_TURN:readonly Vec[]=[
 [-1.4,.03,32.6],[-1.612,.0329,32.396],[-1.687,.0332,32.164],
 [-1.638,.0337,31.901],[-1.475,.0338,31.669],[-1.2,.0335,31.469],
 [-.79,.0334,31.28],[-.365,.0326,31.122],[-.052,.0418,30.923],[.13,.042,30.652],
];

export function skyApproachPlan(from:string,to:string):WalkPlan|null{
 const path=SKY_APPROACH[from+'>'+to];
 if(!path)return null;
 let lengthM=pathLength(path);
 const segments=[{path,duration:lengthM/WALK_SPEED_MPS}];
 // Use the same nine pairs of treads in either direction. Only the
 // second job uses the step clock. Its first sample is the last foothold.
 if(to==='S4'){
  const up=SKY_PASSAGE.segments[0].path.slice(0,10).reverse();
  up[0]=path[path.length-1]; // An uphill boot needs toe room at the first riser.
  const L=pathLength(up);
  lengthM+=L;
  segments.push({path:up,duration:skyPassageDuration(up,L)});
 }
 return {segments,lengthM,fades:0,cut:false};
}


// @ts-nocheck
// Independent small JS reader for native arrays, no node-specific modules or typed-array alignment dependencies.
const fr=Math.fround, sub=(a,b)=>fr(a-b), mul=(a,b)=>fr(a*b), cr=(a,b,c,d)=>sub(mul(a,b),mul(c,d));
export function readRow(inflated,slots){const b=inflated;let off=0;
 const out=slots.map(([nv,ni])=>{
  const bits=new Uint32Array(nv*3),v=new Float32Array(bits.buffer),f=new Uint16Array(ni),n=new Float32Array(v.length);
  for(let axis=0;axis<3;axis++){let prev=0;for(let i=0;i<nv;i++){const q=off+axis*4*nv+i;const z=b[q]|b[q+nv]<<8|b[q+2*nv]<<16|b[q+3*nv]<<24;prev^=z;bits[3*i+axis]=prev;}}
  off+=12*nv;let ix=0;for(let i=0;i<ni;i++){ix=(ix+(b[off+i]|b[off+ni+i]<<8))&65535;f[i]=ix;}off+=2*ni;
  if(ni%3)throw Error('invalid indices');
  const cx=new Float32Array(ni);
  for(let i=0;i<ni;i+=3){let a=3*f[i],bb=3*f[i+1],c=3*f[i+2];const X=sub(v[bb],v[a]),Y=sub(v[bb+1],v[a+1]),Z=sub(v[bb+2],v[a+2]);const x=sub(v[c],v[a]),y=sub(v[c+1],v[a+1]),z=sub(v[c+2],v[a+2]);cx[i]=cr(Y,z,Z,y);cx[i+1]=cr(Z,x,X,z);cx[i+2]=cr(X,y,Y,x);}
  for(let k=0;k<3;k++)for(let i=0;i<ni;i+=3){const a=3*f[i+k];n[a]+=cx[i];n[a+1]+=cx[i+1];n[a+2]+=cx[i+2];}
  for(let a=0;a<n.length;a+=3){const x=n[a],y=n[a+1],z=n[a+2];const l=Math.max(fr(1e-19),fr(Math.sqrt(fr(fr(mul(x,x)+mul(y,y))+mul(z,z)))));n[a]=x/l;n[a+1]=y/l;n[a+2]=z/l;}
  return {positions:v,normals:n,indices:f};
 });if(off!==b.length)throw Error('row byte mismatch');return out;
}


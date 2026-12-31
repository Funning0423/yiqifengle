import {stamps} from './SkySpecialStamps';
export const advancedSky=(s:any):boolean=>s==='r05-sky-02'||s==='r05-sky-03'||s==='r05-sky-04';
export const nativeSky=(s:any):boolean=>s==='r05-sky-01'||advancedSky(s);
export const mainlineSky=(id:any)=>typeof id==='string'&&/^mainline-(09|1[0-2])$/.test(id);
const kinds=[null,'row','column','bomb','color'];
export function variant(t:number,s?:string|null){const k=kinds.indexOf(s||null);if(k<0||t%1||t<0||t>5)throw Error('unrecognised sky piece');return t+6*k;}
// Engraved top of actual piece, not another sprite. Identical rim/bottom; colours multiply original albedo.
export function reliefGeometry(r:any,k:number){
 const h=stamps[k-6],p:number[]=r.positions.slice(),normals=new Array(p.length).fill(0),colors:number[]=[];
 if(h.length!==p.length/3*2)throw Error('sky special seal topology mismatch');
 const color=[[.42,.79,.98],[.98,.64,.29],[.95,.34,.30],[.63,.40,.98]][Math.floor(k/6)-1];
 for(let i=0;i<p.length/3;i++){const a=parseInt(h.slice(i*2,i*2+2),16)/255;
  p[3*i+1]+=.017*a;colors.push(...color.map(c=>1-a*(1-c)),1);}
 const tri=r.indices;for(let j=0;j<tri.length;j+=3){const a=3*tri[j],b=3*tri[j+1],c=3*tri[j+2],
  u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2],x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
  for(const i of [a,b,c]){normals[i]+=v*z-w*y;normals[i+1]+=w*x-u*z;normals[i+2]+=u*y-v*x;}}
 for(let i=0;i<p.length;i+=3){const l=Math.hypot(normals[i],normals[i+1],normals[i+2]);if(!(l>1e-10))throw Error('sky degenerate special vertex');for(let j=0;j<3;j++)normals[i+j]/=l;}
 return {positions:p,indices:tri,normals,uvs:r.uvs,colors};
}
// Each stage has ordered relay descriptors, not a map keyed by cell: the prism can shift onto a later relay.
export function mechanismRows(a:any){
 const out=new Uint8Array(8*16*4),cell=(i:number)=>{if(!Number.isInteger(i)||i<0||i>48)throw Error('bad mechanism cell');return (i%7+8*Math.floor(i/7))*4;};
 for(const i of a.moss)out[cell(i)+2]|=1;
 const mainline=mainlineSky(a.stageId);
 for(const [i,layers] of a.roots){if(mainline?(!Number.isInteger(layers)||layers<1||layers>3):layers!==1)throw Error('unsupported sky roots');out[cell(i)+2]|=2;}
 // Mainline uses the authored stone insets plus physical root strands. There is no relay bank or polarity.
 if(mainline)return out;
 const relays=a.regionPieces,active=relays.findIndex((r:any)=>!r.done);
 if(!Array.isArray(relays)||relays.length!==(a.stageId==='r05-sky-04'?4:3)||![0,1].includes(a.scene.phase))throw Error('sky relay count/phase');
 for(let j=0;j<relays.length;j++){const r=relays[j];cell(r.index);cell(r.partner);
  if(!Number.isInteger(r.type)||r.type<0||r.type>5||![0,1].includes(r.polarity)||![1,2].includes(r.hits)||!Number.isInteger(r.progress)||r.progress<0||r.progress>r.hits)throw Error('bad sky relay');
  // Cell alpha is an integer membership mask (four original relay ordinals), plus
  // the active partner ordinal in the upper nibble. Collocated descriptors stay distinct.
  out[cell(r.index)+3]|=1<<j;
  if(j===active)out[cell(r.partner)+3]|=(j+1)<<4;
  out.set([1+r.index,1+r.partner,1+r.type+8*r.polarity+16*(r.hits-1)+32*r.progress,r.done?3:j===active?2:1],(64+j)*4);}
 out[68*4]=a.scene.phase+1;
 return out;
}

import {Mesh,Vec3} from 'cc';

/** An ivory sash tied over the existing belt. Preserve the original pelvis,
 * ribbon joint, and all three corrective displacements, including the bend
 * at the stool. Nothing outside this skinned part gets a new transport. */
const {PI,cos,sin,abs,min,max,hypot}=Math;
const mix=(x:number,y:number,u:number)=>x+(y-x)*u;
type Thread={
 x:number;y:number;z:number;light:number;
 a:number;b?:number;t?:number;
 next?:number[];advance?:number;easeOut?:number;fall?:number;fold?:number;flare?:number;
};
type Tailor=(u:number,v:number,outer:number)=>Thread;
export function tieLinen(original:Mesh){
 const st=original.struct,b=st.vertexBundles[0],p=st.primitives[0],m=st.morph,part=m?.subMeshMorphs[0];
 if(!part||!m||part.targets.length!==3||part.attributes.join()!=='a_position'||
    b.view.count!==186||b.view.offset!==0||b.view.stride!==68||p.indexView?.count!==1044||
    m.targetNames?.join()!=='bow_sit_drape,ribbon_bend_half,ribbon_bend')return;
 const data=original.data,src=new Float32Array(data.buffer,data.byteOffset,b.view.length/4);
 if(abs(src[138*17]+.027)>.0001||abs(src[184*17]-.057)>.0001)return;
 const delta=part.targets.map(t=>new Float32Array(data.buffer,data.byteOffset+t.displacements[0].offset,558));
 const points:Thread[]=[],idx:number[]=[];
 function quad(a:number,b:number,c:number,d:number){
  idx.push(a,b,c,a,c,d);
 }
 // The fabric is closed along all four hems, so oblique shots can see
 // the reverse and a thin rolled edge without a second draw.
 function band(rows:number,cols:number,cut:Tailor){
  const base=points.length,stride=cols+1,sheet=(rows+1)*stride;
  for(let side=0;side<2;side++){
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const k=points.length;
    points.push(cut(i/rows,j/cols*2-1,side===0?1:-1));
    if(i&&j){
     if(!side)quad(k-stride-1,k-stride,k,k-1);
     else quad(k-1,k,k-stride,k-stride-1);
    }
   }
  }
  const hem=(a:number,b:number)=>quad(a,b,b+sheet,a+sheet);
  for(let i=0;i<rows;i++){
   const k=base+i*stride;
   hem(k,k+stride);hem(k+stride+cols,k+cols);
  }
  for(let j=0;j<cols;j++){
   const k=base+j,n=k+rows*stride;
   hem(k+1,k);hem(n,n+1);
  }
 }
 for(const side of [-1,1]){
  const start=idx.length;
  // The loops turn back under themselves. A single pleat radiates
  // from the pinch; the far side is lit by reflected yellow cloth.
  band(24,8,(u,v,face)=>{
   const a=u*PI,r=sin(a),h=cos(a),flare=.5+side*.5;
   const pleat=cos(v*PI*1.45+.27*side+r*.64),lip=abs(v)**5;
   const x=side*(4+(82-5*flare)*r+(6*v-5*v**4)*r+1.32*face*r);
   const y=1114+(8+5*flare)*r+(9+(20-2*flare)*r-3*r**8)*v-8*h*r+side*2*h-2*h;
   const z=-104-18*sin(2*a)-5.4*r+(7.3-4*r)*h*pleat+v*5*r-1.36*face*h;
   const light=.798+.088*v+.129*r-.266*(1-r)**3-.22*(face<0?1:0)
       -.145*h*pleat-.221*max(0,-h)+.068*lip-.083*r**10;
   return {x,y,z,light,a:side<0?34:86,b:side<0?85:137,t:(1-v)/2,
    // Sitting rolls the belt over the returning segment. Clear only
    // that segment, and keep the gathered centre sewn to the waist.
    easeOut:.010*min(1,max(0,(r-.05)/.31))*min(1,max(0,(.6-h)/.65))};
  });
  // The upper row and every third row after the first bend retain the
  // source bindings. Intermediate rows follow the bend of each tail.
  // The upper row belongs to
  // the waist, all following ones to the original moving ribbon bone.
  const hem=side<0?[[143,145],[142,144],[148,149],[152,153],[156,157],[160,161]]
                  :[[169,167],[168,166],[173,172],[177,176],[181,180],[185,184]];
  band(13,6,(row,v,face)=>{
   const q=Math.round(13*row),f=q===0?0:1+(q-1)/3,k=Math.floor(f),u=f/5;
   const [a,b]=hem[k],t=(v+1)/2,next=hem[min(k+1,5)],advance=f-k;
   const sample=(a:number,b:number,c:number)=>1000*mix(src[a*17+c],src[b*17+c],t);
   const position=(c:number)=>mix(sample(a,b,c),sample(next[0],next[1],c),advance);
   const s=sin(u*PI),curl=cos(v*2.8+.24*side+u*3),lip=abs(v)**6;
   const x=position(0)+side*(3+12*s+5*sin(u*5.3+side)+11*u*u)+(1-u)*4;
   const y=position(1)+(side>0?16*u:0)+u*u*5*v;
   const z=position(2)-9-12*(1-u)**4-3.5*s-3*curl+2*v*s-9*u**3-1.25*face;
   const light=.818+.079*lip-.079*curl+.062*sin(u*5-v)-.32*(1-u)**4-.094*(face<0?1:0);
   // On the stool the free end bends below the seat once it
   // clears the lip. Roll the fabric across its width, keeping the
   // centreline and both hems separate in profile. The neutral
   // and walking tails still use the source-driven sway.
   const q0=max(0,(u-.19)/.81),turn=q0*q0*(3-2*q0);
   const fall=turn*((side>0?58:77)*q0+.6+v*(12.1+1.2*q0)+2.1*curl);
   const fold=turn*(13*q0+21.4*q0*q0*q0+2.15*curl+v*(7.7+1.22*side));
   return {x,y,z,light,a,b,t,next,advance,fall,fold,flare:side*turn*(7.4-7*t)};
  });
  if(side<0)for(let i=start;i<idx.length;i+=3){const b=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=b;}
 }
 // Wrapped centre with one overlapping fold, slightly tilted with
 // respect to the belt. Ends are closed with the same indented caps.
 const k=points.length,steps=16;
 for(let i=0;i<=8;i++)for(let j=0;j<steps;j++){
  const v=i/4-1,a=j*2*PI/steps;
  const r=1-.21*abs(v)**5+.056*sin(4*v+a);
  points.push({x:16.5*cos(a)*r-2*v,y:1115+v*20+2*sin(a),z:-101+28*r*sin(a),
   light:.737+.089*v-.127*cos(a)-.043*cos(v*5+a)-.116*sin(a)+.059*abs(v)**6,a:0,b:26,t:.5-.5*v});
  if(i){
   const n=k+i*steps+j,l=k+i*steps+(j+1)%steps;
   quad(n-steps,n,l,l-steps);
  }
 }
 for(let side=0;side<2;side++){
  const base=k+side*8*steps,mid=points.length;
  points.push({x:0,y:1096+40*side,z:-101,light:.703+.12*side,a:side?0:26});
  for(let j=0;j<steps;j++){
   const n=base+j,l=base+(j+1)%steps;
   idx.push(mid,side?l:n,side?n:l);
  }
 }
 // Repack the original interleaved layout. Each vertex takes the skin
 // record of its row and a weighted sum of its two morph controls.
 const count=points.length,io=count*68,mo=io+idx.length*2,bytes=new Uint8Array(mo+count*36);
 const dest=new Float32Array(bytes.buffer,0,count*17);
 const fields=delta.map((_,i)=>new Float32Array(bytes.buffer,mo+12*count*i,count*3));
 new Uint16Array(bytes.buffer,io,idx.length).set(idx);
 for(let i=0;i<count;i++){
  const {x,y,z,light,a,b=a,t=0,next,advance=0,easeOut=0}=points[i],q=17*i;
  // Byte copy preserves the pair of packed ushort joint fields.
  bytes.set(data.subarray(a*68+24,a*68+56),i*68+24);
  dest[q]=x*.001;dest[q+1]=y*.001;dest[q+2]=z*.001;
  dest[q+14]=min(1,light+.078);dest[q+15]=min(1,light);dest[q+16]=min(1,light-.086);
  for(let l=0;l<3;l++)for(let c=0;c<3;c++){
   const at=(u:number,v:number)=>mix(delta[l][u*3+c],delta[l][v*3+c],t);
   fields[l][i*3+c]=mix(at(a,b),next?at(next[0],next[1]):at(a,b),advance);
  }
  fields[0][i*3]+=(points[i].flare||0)*.001;
  fields[0][i*3+1]-=(points[i].fall||0)*.001;
  fields[0][i*3+2]+=(points[i].fold||0)*.001-easeOut;
 }
 for(let i=0;i<idx.length;i+=3){
  const a=17*idx[i],b=17*idx[i+1],c=17*idx[i+2];
  const x=dest[b]-dest[a],y=dest[b+1]-dest[a+1],z=dest[b+2]-dest[a+2];
  const u=dest[c]-dest[a],v=dest[c+1]-dest[a+1],w=dest[c+2]-dest[a+2];
  for(const j of [a,b,c]){
   dest[j+3]+=y*w-z*v;dest[j+4]+=z*u-x*w;dest[j+5]+=x*v-y*u;
  }
 }
 for(let i=3;i<dest.length;i+=17){
  const scale=1/(hypot(dest[i],dest[i+1],dest[i+2])||1);
  dest[i]*=scale;dest[i+1]*=scale;dest[i+2]*=scale;
 }
 const targets=part.targets.map((target,i)=>({...target,displacements:[{
  offset:fields[i].byteOffset,length:count*12,stride:4,count:count*3
 }]}));
 const mesh=new Mesh();mesh.name=original.name;
 try{
  mesh.reset({struct:{...st,compressed:false,
   minPosition:new Vec3(-.105,.889,-.151),maxPosition:new Vec3(.105,1.174,-.067),
   primitives:[{...p,indexView:{offset:io,length:2*idx.length,count:idx.length,stride:2}}],
   vertexBundles:[{...b,view:{offset:0,length:io,count,stride:68}}],
   morph:{...m,subMeshMorphs:[{...part,targets}]}
  },data:bytes});
  mesh.initialize();return mesh;
 }catch(error){mesh.destroy();throw error}
}

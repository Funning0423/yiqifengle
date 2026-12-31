import {Mesh,MeshRenderer,Node,gfx,isValid} from 'cc';
import {TRANSITION_STAGING} from './TransitionStaging';

/** Only the three slats and the hexagonal threshold of the published
 * island_dock asset. In the source each slat climbs AGAINST the slope.
 * Use the authored foot track as the bearing; leave the whole pier alone.
 * UVs, indices and original shared mesh are never rewritten. */
export function levelGangway(p:Float32Array,n:Float32Array){
 if(p.length!==n.length||p.length%3)return false;
 const ramp=TRANSITION_STAGING.island.dockRamp;
 const start=ramp.z[0],step=(ramp.z[1]-start)/3,grade=(ramp.top[0]-ramp.top[1])/(3*step);
 const theta=Math.atan(grade),s=Math.sin(theta),c=Math.cos(theta);
 const counts=[0,0,0],cap:number[]=[],planks:[number,number][]=[];
 for(let i=0;i<p.length;i+=3){
  const dist=Math.abs(p[i]+1.4),z=p[i+2],y=p[i+1];
  if(Math.abs(dist-.45)<.001&&z>8.043&&z<8.197&&y>=-.060&&y<=.074)cap.push(i);
  if(Math.abs(dist-.33)>.001||z<start||z>=ramp.z[1])continue;
  const j=Math.floor((z-start)/step);
  const dy=y+.0305+.06*j,dz=z-(8.31105+j*step);
  const thick=c*dy-s*dz;
  if(Math.min(Math.abs(thick),Math.abs(thick+.045))>.0015||Math.abs(Math.abs(s*dy+c*dz)-.10556)>.0015)return false;
  counts[j]++;planks.push([i,j]);
 }
 if(cap.length!==60||counts.some(q=>q!==30))return false;
 for(const i of cap){
  p[i+1]-=.069;p[i+2]+=.038;
 }
 const ct=Math.cos(theta*2),st=Math.sin(theta*2);
 for(const [i,j] of planks){
  const dy=p[i+1]+.0305+.06*j,dz=p[i+2]-(8.31105+j*step);
  const depth=c*dy-s*dz<-.021?-.045:0;
  const z=start+step*(j+.5)+Math.sign(s*dy+c*dz)*(step-.009)*.5;
  p[i+1]=ramp.top[0]-(z-start)*grade+c*depth;
  p[i+2]=z+s*depth;
  const y=n[i+1],w=n[i+2];n[i+1]=ct*y-st*w;n[i+2]=st*y+ct*w;
 }
 return true;
}

export function fitIslandDock(dock:Node):null|(()=>void){
 const r=dock.getComponentInChildren(MeshRenderer),src=r?.mesh;
 if(!r||!src)return null;
 let replacement:Mesh|null=null;
 try{
  src.initialize();
  const pn=gfx.AttributeName.ATTR_POSITION,nn=gfx.AttributeName.ATTR_NORMAL;
  const pos=src.readAttribute(0,pn),normal=src.readAttribute(0,nn);
  if(!(pos instanceof Float32Array&&normal instanceof Float32Array))return null;
  const p=pos.slice(),n=normal.slice();
  if(!levelGangway(p,n))return null;
  const data=src.data.slice(),struct=src.struct;
  const bundles=struct.vertexBundles.map(b=>({...b,view:{...b.view},attributes:b.attributes.map(a=>({...a}))}));
  let streams=0;
  for(const b of bundles){
   let at=0;
   for(const a of b.attributes){
    const info=gfx.FormatInfos[a.format],v=a.name===pn?p:a.name===nn?n:null;
    if(v){
     if(info.size!==12||info.count!==3||b.view.count*3!==v.length)return null;
     const d=new DataView(data.buffer,data.byteOffset+b.view.offset,b.view.length);
     for(let k=0;k<b.view.count;k++)
      for(let j=0;j<3;j++)d.setFloat32(k*b.view.stride+at+j*4,v[k*3+j],true);
     streams++;
    }
    at+=info.size;
   }
  }
  if(streams!==2)return null;
  const copy=replacement=new Mesh();copy.reset({struct:{...struct,encoded:false,vertexBundles:bundles},data});
  copy.name='潮声·码头斜板';r.mesh=copy;
  return ()=>{if(isValid(r,true)&&r.mesh===copy)r.mesh=src;if(isValid(copy,true))copy.destroy()};
 }catch(err){
  if(replacement&&r.mesh===replacement)r.mesh=src;
  replacement?.destroy();console.warn('[island] ramp kept original',String(err));return null;
 }
}

import {fillSupport,supportName} from './SeatContact';
import {gfx,Mesh} from 'cc';
import {rollHem} from './SeatedHem';
import {pigment} from './Twill';

/** The pleats use the unposed coordinates, so the light and dark thread
 * never slide as the original corrective shapes bend the fabric. */
const {min,max,sin,cos,atan2,abs,exp}=Math;
function ease(x:number){x=max(0,min(1,x));return x*x*(3-2*x)}
function line(x:number,w:number){return exp(-x*x/(w*w))}

export function warmLinen(p:Float32Array,trial=(globalThis as any).__windApricot===true){
 for(let i=0;i<690;i++){
  const j=i*17,x=p[j],y=p[j+1],nx=p[j+3],ny=p[j+4],nz=p[j+5];
  const belt=i>=170&&i<282;
  const rim=ease((.563-y)/.046),fold=cos(x*78+1.65*y);
  const bias=.48*ny-.29*nx+.31*nz;
  let light=belt ? .834+.127*bias+.085*ease((y-1.105)/.018)
   : .865+.11*bias+.028*ease((bias+.23)*3.37)+.026*fold
     -.053*ease((y-.908)/.18)-.069*rim+.041*line(y-.521,.011);
  if(trial){
   // Four real rings around the waist. Catch the bounced apricot light
   // on the top fold and let the gathered band shade the apron below.
   const t=ease((y-1.098)/.036);
   if(belt){
    const rear=ease((.018-p[j+2])/.078),bow=rear*line(x,.067);
    const roll=.031*sin(49*x+2*p[j+2]+.77*t)+.018*cos(p[j+2]*86-1.34*t);
    light=.793+.139*bias+.102*t+.034*ease((ny-.21)/.51)-.1*bow-.069*(1-ease((ny+.64)/.432))+roll
   }else{
    const upper=ease((y-.93)/.165);
    const tucked=line(y-1.093,.04);
    const pleat=sin(106*x+.91*sin(y*8.33));
    light+=upper*(.042*pleat-.02*fold)-.122*tucked-.024*rim;
   }
  }
  p[j+14]=min(1,light+.052);p[j+15]=min(1,light-.001);p[j+16]=min(1,light-.059);
 }
}
function sunflower(p:Float32Array,j:number,trial=false){
 const x=p[j],y=p[j+1],z=p[j+2],nx=p[j+3],ny=p[j+4],nz=p[j+5];
 const level=ease((1.12-y)/.68);
 const angle=atan2(x/(1.25+.19*level),z-(.014+.024*level));
 const drape=angle+.053*sin(3*angle+.91)*level-.069*level;
 const fall=.5+.5*cos(11*drape-.42*cos(4*drape)+.68*sin(3*drape));
 const broadFold=sin(6*drape-.46*sin(3*drape)-.61*level);
 const pleat=(.036*(2*ease(fall)-1)+.027*broadFold-.019*line(fall,.24))*(.47+.46*level);
 const sky=.71*ny-.36*nx+.33*nz;
 const broad=.57-.45*sin(angle)+.19*cos(angle);
 const light=.84+.069*sky+.062*broad+.064*ease((sky+.08)*3.1)-.012*level;
 const hem=line(y-.426,.006)*.049-.072*ease((.426-y)/.013);
 const pleats=trial?line(y-1.06,.083)*(.023*cos(18*drape+.66)+.012*cos(29*drape)):0;
 const belt=.067*line(y-1.088,.035)+(trial?.069*line(y-1.095,.021)-pleats:0);
 pigment(max(.709,min(1.065,light+pleat+hem-belt)),p,j+14);
}

/** Keep the GLB and its materials immutable. Put the dye in the same
 * vertex stream as the skin. Cocos 3.8 reads attributes from stream 0.
 * All original indices and morphs remain intact in ordinary play.
 * Only the fitting room applies the local chair pose and its transition panels. */
export function sewCotton(source:Mesh){
 source.initialize();
 const s=source.struct,b=s.vertexBundles[0],pr=s.primitives[0];
 const face=pr?.indexView,m=s.morph,part=m?.subMeshMorphs[0];
 if(!m||!part||!b||s.compressed||s.vertexBundles.length!==1||s.primitives.length!==1||
    b.view.offset!==0||b.view.stride!==56||b.view.count!==5707||b.view.length!==319592||
    b.attributes.length!==5||b.attributes[0].name!=='a_position'||b.attributes[1].name!=='a_normal'||
    b.attributes[4].name!=='a_weights'||!face||face.offset!==319592||face.length!==63348||
    m.subMeshMorphs.length!==1||part.targets.length!==15||source.data.byteLength!==382940+15*68484)return null;
 for(const [j,t] of part.targets.entries()){
  const v=t.displacements[0];
  if(t.displacements.length!==1||v.offset!==382940+j*68484||v.length!==68484||v.stride!==4)return null;
 }
 const n=b.view.count,delta=12*n,origin=source.data;
 const trial=(globalThis as any).__windApricot===true;
 const panel=trial?(globalThis as any).__windChairPanels:null;
 if(panel&&(!(panel instanceof Int16Array)||panel.length!==15*n*3))throw Error('Chair panel layout');
 const contact=!!panel;
 const data=new Uint8Array(origin.length+delta+(contact?delta:0)),dst=new Float32Array(data.buffer,0,n*17);
 for(let i=0;i<n;i++){
  data.set(origin.subarray(i*56,i*56+56),i*68);
  sunflower(dst,i*17,trial);
 }
 data.set(origin.subarray(face.offset),face.offset+delta);
 const attr=new gfx.Attribute(gfx.AttributeName.ATTR_COLOR,gfx.Format.RGB32F);
 const bundle={...b,view:{...b.view,length:b.view.length+delta,stride:68},attributes:[...b.attributes,attr]};
 const targets=part.targets.map(t=>({...t,displacements:t.displacements.map(v=>({...v,offset:v.offset+delta}))}));
 if(trial){
  if(m.targetNames?.[0]!=='sit_drape')throw Error('Seated morph order');
  rollHem(new Float32Array(data.buffer,targets[0].displacements[0].offset,n*3));
  if(panel){
   for(let k=0;k<targets.length;k++){
    const dst=new Float32Array(data.buffer,targets[k].displacements[0].offset,n*3),start=k*n*3;
    for(let i=0;i<dst.length;i++)dst[i]+=panel[start+i]*.00002;
   }
   const offset=origin.length+delta,base=targets[0];
   fillSupport(new Float32Array(data.buffer,offset,n*3));
   targets.push({...base,displacements:[{...base.displacements[0],offset}]});
  }
 }
 function initial(values?:number[]){
  if(!contact||!values)return values;
  if(values.length!==15)throw Error('Seat weights layout');
  return [...values,0];
 }
 const struct={...s,compressed:false,encoded:false,vertexBundles:[bundle],
  primitives:[{...pr,indexView:{...face,offset:face.offset+delta}}],
  morph:{...m,weights:initial(m.weights),
   targetNames:contact?[...m.targetNames!,supportName]:m.targetNames,
   subMeshMorphs:[{...part,weights:initial(part.weights),targets}]}};
 const mesh=new Mesh();
 try{
  mesh.name='蒲公英·裙摆';mesh.reset({struct,data});mesh.initialize();return mesh;
 }catch(e){mesh.destroy();throw e;}
}

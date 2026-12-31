import {sandUV} from './CoveFinish';
import type {TideBedOwner} from './TideBedOwner';
import {AssetManager,assetManager,BufferAsset,Material,Mesh,MeshRenderer,Node,utils} from 'cc';
import {readRow} from './TideBedCodec';
import {inflateBytes} from './TidePakoLocal';
import {dims} from './TideBedDimensions';
export const tideBedRow=(r:number,owner:TideBedOwner):Promise<BufferAsset>=>new Promise((yes,no)=>{
 if(!Number.isInteger(r)||r<0||r>=7){no(Error('invalid tide row'));return;}
 assetManager.loadBundle(r<4?'tide_native_beds_north':'tide_native_beds_south',(e,b:AssetManager.Bundle)=>{
 if(!owner.live){no(Error('retired tide owner'));return;}
 if(e||!b){no(e||Error('tide beds subpackage'));return;}
 b.load('r'+r,BufferAsset,(err,a)=>{if(a)owner.receive(a);if(!owner.live||err||!a||!a.validate())no(err||Error('invalid tide row '+r));else yes(a);});});});
export function installRows(rows:BufferAsset[],parent:Node,layer:number,mat:Material,disposers:(()=>void)[]):Node {
 if(rows.length!==7||!mat)throw Error('incomplete tide geometry');
 const root=new Node('native-lossless-contact-beds');parent.addChild(root);root.layer=layer;
 const meshes:Mesh[]=[];disposers.push(()=>{for(const m of meshes)m.destroy();});
 for(let r=0;r<rows.length;r++){const all=readRow(inflateBytes(new Uint8Array(rows[r].buffer())),dims.slice(r*42,r*42+42));all.forEach(({positions:p,normals:n,indices:f},k)=>{
 const i=r*42+k,geo={positions:Array.from(p as Float32Array),normals:Array.from(n as Float32Array),indices:Array.from(f as Uint16Array)};
 const m=utils.createMesh({...geo,uvs:sandUV(geo.positions)},undefined,{calculateBounds:true});meshes.push(m);
 const node=new Node('TideBed_'+('0'+Math.floor(i/6)).slice(-2)+'_'+(i%6));root.addChild(node);node.layer=layer;const mr=node.addComponent(MeshRenderer);mr.mesh=m;mr.sharedMaterials=[mat];
 });} return root;
}

/** World-space meshes for the two mainline gardens. Cocos owns all depth tests.
 * Colours here are sRGB. Material scales and the emissive lookup are linear. */
import {Asset,Material,MeshRenderer,Node,Vec3,gfx,isValid,utils} from 'cc';
import {uiNightWeight} from '../ui/NightTint';

export type XYZ=[number,number,number];
export type Geo={positions:number[];colors:number[];indices:number[];uvs?:number[];normals?:number[]};
export const mesh=():Geo=>({positions:[],colors:[],indices:[]});
export const tau=2*Math.PI;
export function vertex(g:Geo,x:number,y:number,z:number,c:number,k=1,a=1){
 const n=g.positions.length/3;
 g.positions.push(x,y,z);
 g.colors.push(Math.min(1,(c>>16)*k/255),Math.min(1,((c>>8)&255)*k/255),Math.min(1,(c&255)*k/255),a);
 return n;
}
export function roll(seed=452){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
export function ramp(t:number){t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
export function loft(g:Geo,x:number,y:number,z:number,rows:number[][],n=8,angle=.1){
 const p=g.positions.length/3;
 for(let j=0;j<rows.length;j++){
  const [h,w,d,c,l=1,dx=0,dz=0]=rows[j];
  for(let i=0;i<n;i++){
   const a=angle+tau*i/n,cs=Math.cos(a),sn=Math.sin(a);
   vertex(g,x+w*cs+dx,y+h,z+d*sn+dz,c,l*(.915+.105*sn-.12*cs));
   if(!j)continue;
   const m=p+j*n+i,b=p+j*n+(i+1)%n;
   if(rows[j-1][1])g.indices.push(m-n,m,b-n);
   if(w)g.indices.push(b-n,m,b);
  }
 }
}
export function bud(g:Geo,x:number,y:number,z:number,w:number,h:number,d:number,c:number,n=8){
 loft(g,x,y,z,[[-h,0,0,c,.5],[-h*.48,w*.84,d*.84,c,.72],[h*.2,w,d,c,.94],[h*.79,w*.68,d*.68,c,1.12],[h,0,0,c,1.18]],n);
}
export function sparkle(g:Geo,x:number,y:number,z:number,a:number,b:number,c:number,k=1,tilt=0){
 const m=vertex(g,x,y,z,c,1,k);
 for(let j=0;j<8;j++){
  const r=j%2?.25:1,ang=j*tau/8,v=b*r*Math.sin(ang);
  vertex(g,x+a*r*Math.cos(ang),y+tilt*v,z+v,c,1,j%2?.58*k:.15*k);
  g.indices.push(m,m+1+j,m+1+((j+1)&7));
 }
}
export function glow(g:Geo,x:number,y:number,z:number,w:number,d:number,c:number,a:number,tilt=0){
 const m=vertex(g,x,y,z,c,1,a);
 for(let j=0;j<12;j++){
  const ang=j*tau/12,v=d*Math.sin(ang);
  vertex(g,x+w*Math.cos(ang),y+tilt*v,z+v,c,1,0);
  g.indices.push(m,m+1+j,m+1+((j+1)%12));
 }
}
type Tone={mat:Material;day:XYZ;night:XYZ;key:string;value:Vec3};
export class GardenMesh {
 protected readonly group:Node;
 protected readonly assets:Asset[]=[];
 private readonly tones:Tone[]=[];
 private dead=false;
 private weight=-1;
 protected t=0;
 constructor(parent:Node,name:string){
  this.group=new Node(name);this.group.layer=parent.layer;parent.addChild(this.group);
 }
 /** Only this isolated render-only subtree is excluded from the meadow's physical hit list. */
 owns(n:Node|null){return !!n&&n.parent===this.group;}
 protected tone(mat:Material,day:XYZ,night:XYZ,key='colorScale'){
  this.tones.push({mat,day,night,key,value:new Vec3()});
  this.weight=-1;
 }
 protected attach(name:string,g:Geo,m:Material,priority=0){
  const n=new Node(name);n.layer=this.group.layer;n.active=false;this.group.addChild(n);
  const r=n.addComponent(MeshRenderer);
  const buffer=utils.createMesh(g,undefined,{calculateBounds:true});
  this.assets.push(buffer);r.mesh=buffer;r.setSharedMaterial(m,0);r.priority=priority;
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
  r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  n.active=true;return n;
 }
 protected paint(name:string,g:Geo,day:XYZ,night:XYZ,technique=0,priority=0){
  const m=new Material();this.assets.push(m);
  m.initialize({effectName:'builtin-unlit',technique,defines:{USE_VERTEX_COLOR:true,USE_TEXTURE:!!g.uvs},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthTest:true,depthWrite:!technique}}});
  this.tone(m,day,night);
  return {node:this.attach(name,g,m,priority),mat:m};
 }
 protected load(){this.tick(0);}
 tick(dt:number){
  if(this.dead)return;
  this.t+=Math.min(.08,Math.max(0,dt||0));
  const k=uiNightWeight();
  if(k!==this.weight){
   this.weight=k;
   for(const a of this.tones){
    const d=a.day,m=a.night,v=a.value;v.set(d[0]+(m[0]-d[0])*k,d[1]+(m[1]-d[1])*k,d[2]+(m[2]-d[2])*k);
    a.mat.setProperty(a.key,v);
   }
  }
  this.drift(this.t,k);
 }
 protected drift(_elapsed:number,_night:number){}
 dispose(){
  if(this.dead)return;this.dead=true;
  if(isValid(this.group,true)){this.group.active=false;this.group.destroy();}
  for(let i=this.assets.length-1;i>=0;i--)if(isValid(this.assets[i],true))this.assets[i].destroy();
 }
}

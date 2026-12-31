import {Color,Material,Mesh,MeshRenderer,Node,gfx,isValid,utils} from 'cc';
import {bud,loft,mesh,tau,vertex,type Geo} from '../region/GardenMesh';
import {reducedMotion} from '../ui/UiPrefs';

/** A tiny clinker-built dinghy behind the cabin's original glass.
 * Local units are the sign's 280 x 100 design grid. +Z faces the room. */
const {sin,cos,PI}=Math;
function sail(g:Geo,side:number,x:number,bottom:number,height:number,width:number){
 const begin=g.positions.length/3,across=9,up=14;
 for(let j=0;j<=up;j++){
  const v=j/up;
  for(let i=0;i<=across;i++){
   const u=i/across,edge=i===across||j===0;
   const curve=sin(PI*v),billow=Math.sin(PI*u)*(.35+.65*curve);
   const a=x+side*(3+width*u*(1-v*.982)+curve*1.9);
   const b=bottom+v*height+(2*u-2*billow)*(1-v);
   const z=1.17+6.2*billow*(1-v*.81)-u*1.1;
   const warm=side===1;
   const paint=warm?(edge?0xb33925:0xf25431):(edge?0xeda43d:0xffefb5);
   vertex(g,a,b,z,paint,.837+.15*billow+.208*v+.031*u*side);
   if(i&&j){
    const p=begin+j*(across+1)+i;
    g.indices.push(p-across-2,p-across-1,p,p,p-1,p-across-2);
   }
  }
 }
}
function boat(){
 const g=mesh();
 // Waterline, brick-red planks, honey-coloured rim, recessed cockpit.
 loft(g,0,-28,0,[
  [0,23,6,0x562926],[1.6,33,9,0x863829],[7.3,43,11,0xe2532b],
  [12.4,49,12,0xff7135,1,2],[13.3,51,13,0x6e3224,1,2],
  [15.8,51,13,0xffae36,1,2],[17.7,49.8,12,0xffe4a3,1,2],
  [17.3,45,9.2,0xc9792a,1,2],[11,36,6,0x4b2b20],[11,0,0,0x5d3020]
 ],24,0);
 loft(g,2,-14,0,[[0,1.82,1.82,0x693120],[55.8,1.52,1.52,0x82462a],[57,0,0,0xffc443]],9);
 sail(g,-1,2,-6,43,43);sail(g,1,2,-6,36,33.5);
 // A windsock with a doubled edge. It remains legible at a 60-pixel span.
 const a=vertex(g,1,41,1,0xeb4a24),b=vertex(g,-18,37,2,0xff9933),
 c=vertex(g,1,33,1,0xc12e16),d=vertex(g,-4,36,4,0xff6136);
 g.indices.push(a,b,d,b,c,d,c,a,d);
 bud(g,2,42,0,1.93,1.84,1.98,0xffbc31,9);
 return g;
}
function tide(){
 const g=mesh();
 const dash=(x:number,y:number,w:number,r:number,t:number,c:number,z:number)=>{
  for(let i=0;i<=36;i++){
   const u=i/36,p=sin(PI*u)**.65,h=r*p,q=x+w*u,l=y+2.71*sin(u*6.4+t);
   const a=vertex(g,q,l-h,z,c,.68);
   vertex(g,q,l+h*.31,z+1.3,c,1.08);
   vertex(g,q,l+h,z,c,1.33);
   if(i)g.indices.push(a-3,a,a+1,a-3,a+1,a-2,a-2,a+1,a+2,a-2,a+2,a-1);
  }
 };
 dash(-84,-27.3,145,4.8,.9,0x147980,16);
 dash(-62,-33.6,115,2.36,3.01,0x49c6c8,15);
 dash(49,-23.7,38,2.3,4.45,0x14849b,13);
 bud(g,-60,13,-5,15,15,6,0xff9718,19);
 bud(g,-61,15,-2,12,12,5,0xffca39,19);
 const wing=(x:number,y:number,w:number,s:number,t:number)=>{
  for(let i=0;i<=12;i++){
   const u=i/12,p=x+w*u*s,q=y+w*(.57*sin(u*1.82)-.18*u)+t*u;
   const a=vertex(g,p,q,-.7,0x134559);
   vertex(g,p,q+w*.183*(1-u*u),1,0x187079);
   if(i)g.indices.push(a-2,a,a+1,a-2,a+1,a-1);
  }
 };
 for(const side of [-1,1]){wing(58,13,14,side,2.46*side);wing(81,2,8.8,side,1.17*side);}
 return g;
}
export function mountGlassVoyage(host:Node){
 const body=new Node('GlassVoyage'),m=new Material(),parts:Mesh[]=[];
 const still=reducedMotion();
 const dispose=()=>{
  if(isValid(body,true)){body.active=false;body.destroy();}
  for(const p of parts)p.destroy();
  parts.length=0;m.destroy();
 };
 try{
  body.layer=host.layer;host.addChild(body);body.setPosition(0,.001,.033);
  m.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true},states:{
   rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthTest:true,depthWrite:true}
  }});
  const part=(name:string,g:Geo)=>{
   const n=new Node(name);n.layer=body.layer;body.addChild(n);
   const geo=utils.createMesh(g,undefined,{calculateBounds:true});parts.push(geo);
   const r=n.addComponent(MeshRenderer);r.mesh=geo;r.setSharedMaterial(m,0);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
   return n;
  };
  const sea=part('Ripples',tide()),hull=part('LittleSloop',boat());let prev=-1;
  return {dispose,update(t:number,scale:number,alpha:number){
   const ph=still?0:tau*t/3.68,k=.0028*scale;
   body.setScale(k,k,k);
   hull.setRotationFromEuler(8,-11+3*sin(ph*.5),2.6*sin(ph));
   hull.setPosition(2.6*cos(ph),1.52*sin(ph+.48),0);
   sea.setPosition(-1.33*sin(ph),0,0);
   const a=Math.round(255*alpha);
   if(prev!==a){m.setProperty('mainColor',new Color(255,255,255,a));prev=a;}
  }};
 }catch(error){dispose();throw error;}
}

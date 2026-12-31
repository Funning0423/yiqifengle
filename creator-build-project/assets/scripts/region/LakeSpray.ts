import {Color,Material,Mesh,MeshRenderer,Node,utils} from 'cc';
/** World-space drops. Share a single faceted droplet mesh and one material. */
export class LakeSpray{
 private drops:{n:Node,x:number,z:number,t:number,vx:number,vz:number,vy:number}[]=[];
 private mat:Material|null=null;private mesh:Mesh|null=null;private phase=0;
 constructor(private root:Node,private layer:number){}
 get active(){return this.drops.some(d=>d.n.active);}
 spill(x:number,z:number,dx:number,dy:number){
  if(!this.mesh){
   this.mat=new Material();this.mat.initialize({effectName:'builtin-unlit'});
   this.mat.setProperty('mainColor',new Color(197,249,255,255));
   this.mesh=utils.createMesh({positions:[0,1,0,1,0,0,0,0,1,-1,0,0,0,0,-1,0,-1,0],indices:[0,2,1,0,3,2,0,4,3,0,1,4,5,1,2,5,2,3,5,3,4,5,4,1]},undefined,{calculateBounds:true});
   for(let i=0;i<10;i++){
    const n=new Node('LakeDew');n.layer=this.layer;n.active=false;this.root.addChild(n);
    const r=n.addComponent(MeshRenderer);r.mesh=this.mesh;r.setSharedMaterial(this.mat,0);
    this.drops.push({n,x,z,t:0,vx:0,vz:0,vy:0});
   }
  }
  for(let i=0;i<5;i++){
   const d=this.drops[this.phase++%10],a=i*2.4+this.phase*.17;
   d.x=x;d.z=z;d.t=0;d.vx=Math.cos(a)*1.46+dx*.52;d.vz=Math.sin(a)*1.46+dy*.52;d.vy=1.28+(i%3)*.33;
   d.n.setPosition(x,.04,z);d.n.setScale(.023,.045,.023);d.n.active=true;
  }
 }
 tick(dt:number){
  for(const d of this.drops)if(d.n.active){
   const t=d.t+=Math.min(.075,dt),y=.04+t*(d.vy-4.9*t);
   if(y<=0){d.n.active=false;continue;}
   d.n.setPosition(d.x+d.vx*t,y,d.z+d.vz*t);
   const r=.031*(1-t*1.32);d.n.setScale(r,r*(1+.48*Math.abs(d.vy-9.8*t)),r);
  }
 }
 clear(){for(const d of this.drops)d.n.active=false;}
 dispose(){for(const d of this.drops)d.n.destroy();this.mat?.destroy();this.mesh?.destroy();this.drops=[];}
}

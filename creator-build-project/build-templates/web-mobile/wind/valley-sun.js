/* One direct-light field made from the triangles already in the scene.
 * No extra camera, animation callback or per-frame CPU texture uploads.
 * The other end of the canal is transformed out of its local basis first.
 * Moving gates and floating loads receive light but never leave a ghost. */
(function(W){
'use strict';
const {min,max,hypot,round,floor,ceil,sin,cos,abs}=Math;
const n=512,total=n*n,span=44,z0=-32.48;
const {clip}=W;
const coord=(x,y,z,L)=>[(.5+(x+L[0]*y)/span)*n-.5,((z+L[1]*y)-z0)*n/span-.5];
const slope=x=>round(128+min(127,max(-127,Math.sign(x)*Math.sqrt(abs(x))*63)));
function plot(map,p,a,b,c,fields){
 const ax=p[a],ay=p[a+1],az=p[a+2],bx=p[b],by=p[b+1],bz=p[b+2],cx=p[c],cy=p[c+1],cz=p[c+2];
 const x0=max(0,ceil(min(ax,bx,cx))),x1=min(n-1,floor(max(ax,bx,cx)));
 const y0=max(0,ceil(min(ay,by,cy))),y1=min(n-1,floor(max(ay,by,cy)));
 if(x0>x1||y0>y1)return;
 const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-ex*dy;
 if(abs(det)<.00001)return;
 const db=ey/det,dc=-dy/det,dh=db*(bz-az)+dc*(cz-az);
 const du=slope(dh),dv=slope((dx*(cz-az)-ex*(bz-az))/det);
 for(let y=y0;y<=y1;y++){
  const j=y*n,dist=y-ay;
  let v=(x0-ax)*db-dist*ex/det,w=(x0-ax)*dc+dist*dx/det,h=az+v*(bz-az)+w*(cz-az);
  for(let x=x0;x<=x1;x++){
   if(v>=-.00001&&w>=-.00001&&v+w<=1.00001&&h>map[j+x]){
    map[j+x]=h;
    fields[4*(j+x)+2]=du;fields[4*(j+x)+3]=dv
   }
   v+=db;w+=dc;h+=dh
  }
 }
}
function* gather(o){
 const k=o.s.sun,sun=[.694-.298*k,.337+.214*k];
 const map=new Float32Array(total);map.fill(-8);
 const gain=n/span,data=new Uint8Array(4*total);data.fill(128);
 let work=0;
 let p=new Float32Array(0);
 for(const g of o.list){
  if(g.transparent||g.farMountain||g.noSolar||g.animate||g.restOn&&!g.sunFrame)continue;
  const v=g.positions,count=v.length,t=g.indices;
  if(!count||!t.length)continue;
  if(count>p.length)p=new Float32Array(count);
  const f=g.sunFrame,cs=f?cos(f.yaw):1,ss=f?sin(f.yaw):0;
  const r=f?f.origin:[0,0,0];
  for(let j=0;j<count;j+=3){
   const x=v[j]*cs+v[j+2]*ss+r[0],y=v[j+1]+r[1],z=v[j+2]*cs-v[j]*ss+r[2];
   p[j]=(x+sun[0]*y)*gain+n*.5-.5;
   p[j+1]=(z+sun[1]*y-z0)*gain-.5;
   p[j+2]=y
  }
  for(let i=0;i<t.length;i+=3){
   plot(map,p,t[i]*3,t[i+1]*3,t[i+2]*3,data);
   if(++work===5427){yield;work=0}
  }
 }
 for(let j=0;j<total;j++){
  const d=round(65535*clip((map[j]+8)/32)),i=j*4;
  data[i]=d>>8;data[i+1]=d&255;
  if((j&65535)===65535)yield
 }
 return {sun,data}
}
function shade(cc,own,art,water){
 if(!cc.Texture2D||!cc.EffectAsset||!art.summer?.sunField)return null;
 const stock=art.summer.sunField;
 let fx=cc.EffectAsset.get('qf-valley-light');
 if(!fx){
  const def=W.valleyLightEffect();
  fx=new cc.EffectAsset(def.name);
  Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});fx.onLoaded()
 }
 const mat=own(new cc.Material()),tex=own(new cc.Texture2D());
 mat.initialize({effectAsset:fx});
 const F=cc.Texture2D.Filter,mode=cc.Texture2D.WrapMode.CLAMP_TO_EDGE;
 tex.reset({width:n,height:n,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(F.NEAREST,F.NEAREST);tex.setMipFilter(F.NONE);
 tex.setWrapMode(mode,mode);tex.uploadData(stock.data);
 const light=new cc.Vec4(...stock.sun,art.summer.sun,1/n);
 const bind=m=>{m.setProperty('sunField',tex);m.setProperty('afternoon',light)};
 bind(mat);if(art.summer.springsteps&&water)bind(water);
 if(art.summer.boatlift){
  const page=art.summer.paperLight=own(new cc.Material()),expose=new cc.Vec4(1,0,0,0);
  page.initialize({effectAsset:fx});bind(page);
  art.summer.daylight=u=>{
   if(u===expose.x)return;
   expose.x=u;page.setProperty('paperDay',expose)
  }
 }
 return mat
}
W.valleySun=Object.freeze({n,span,z0,coord,plot,gather,shade});
})(window.WindSpace);

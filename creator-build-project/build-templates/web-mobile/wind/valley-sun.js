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
function plot(map,p,a,b,c,fields,scale=n,width=n,base=0){
 const ax=p[a],ay=p[a+1],az=p[a+2],bx=p[b],by=p[b+1],bz=p[b+2],cx=p[c],cy=p[c+1],cz=p[c+2];
 const x0=max(0,ceil(min(ax,bx,cx))),x1=min(scale-1,floor(max(ax,bx,cx)));
 const y0=max(0,ceil(min(ay,by,cy))),y1=min(scale-1,floor(max(ay,by,cy)));
 if(x0>x1||y0>y1)return;
 const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-ex*dy;
 if(abs(det)<.00001)return;
 const db=ey/det,dc=-dy/det,dh=db*(bz-az)+dc*(cz-az);
 const du=fields?slope(dh):0,dv=fields?slope((dx*(cz-az)-ex*(bz-az))/det):0;
 for(let y=y0;y<=y1;y++){
  const j=(base+y)*width,dist=y-ay;
  let v=(x0-ax)*db-dist*ex/det,w=(x0-ax)*dc+dist*dx/det,h=az+v*(bz-az)+w*(cz-az);
  for(let x=x0;x<=x1;x++){
   if(v>=-.00001&&w>=-.00001&&v+w<=1.00001&&h>map[j+x]){
    map[j+x]=h;
    if(fields){fields[4*(j+x)+2]=du;fields[4*(j+x)+3]=dv}
   }
   v+=db;w+=dc;h+=dh
  }
 }
}
// Keep the GPU table at four bytes per sample. Over a broad surface
// the RG channel is an average height, BA is the derivative in X and
// Z. At a silhouette a single derivative is meaningless. Store two
// 12-bit heights and the number of quarter rays that hit the top one.
// A single layer never has a B component under 4 in the near field.
const per=32/65535;
function shadeCell(data,j,a,b,c,d){
 const lo=min(a,b,c,d),hi=max(a,b,c,d),sum=a+b+c+d;
 if(hi-lo>357){
  const lower=min(max(a,b),max(c,d),max(min(a,b),min(c,d)));
  const upper=sum-lo-hi-lower;
  const left=lower-lo,right=hi-upper,middle=upper-lower;
  // Split at the largest jump, including narrow rails straddling two rays.
  if(max(left,right,middle)>306){
   const k=left>max(middle,right)?3:middle>right?2:1;
   const bottom=k===3?lo:k===2?.5*(lo+lower):(sum-hi)/3;
   const top=(sum-(4-k)*bottom)/k;
   const u=round(bottom*(4095/65535)),v=round(top*(4095/65535));
   data[j]=u>>4;data[j+1]=((u&15)<<4)|(v>>8);
   data[j+2]=k;data[j+3]=v&255;
   return
  }
 }
 const raw=(sum+2)>>2;
 data[j]=raw>>8;data[j+1]=raw&255;
 data[j+2]=max(4,slope((b+d-a-c)*per));
 data[j+3]=slope((c+d-a-b)*per)
}
function* gather(o){
 const k=o.s.sun,sun=[.694-.298*k,.337+.214*k];
 // Two projections of the same sun. Spend the texels on the frame,
 // sill and the playable surface. 384 x 640 fits under the old 512².
 const close=!!(o.s.shelter||o.s.waxValley||o.s.flowerclock||o.s.firclock);
 const width=close?384:n,height=close?640:n,countTexels=width*height;
 const startFar=close?width*width:0;
 const map=new Float32Array(countTexels-startFar);map.fill(-8);
 const detail=close?new Uint16Array(startFar*4):null;
 const data=new Uint8Array(4*countTexels);data.fill(128);
 const upper=data.subarray(startFar*4);
 const views=close?[[width*2,15.6,-10.34,true],[256,span,z0,false]]:[[n,span,z0,false]];
 let work=0;
 let p=new Float32Array(0);
 for(const g of o.list){
  if(g.transparent||g.farMountain||g.noSolar||g.animate||g.restOn&&!g.sunFrame)continue;
  const v=g.positions,count=v.length,t=g.indices;
  if(!count||!t.length)continue;
  if(count>p.length)p=new Float32Array(count);
  const f=g.sunFrame,cs=f?cos(f.yaw):1,ss=f?sin(f.yaw):0;
  const r=f?f.origin:[0,0,0];
  for(const [scale,reach,offset,near]of views){
   const gain=scale/reach;
   let loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;
   for(let j=0;j<count;j+=3){
   const x=v[j]*cs+v[j+2]*ss+r[0],y=v[j+1]+r[1],z=v[j+2]*cs-v[j]*ss+r[2];
    const ax=(x+sun[0]*y)*gain+scale*.5-.5,bz=(z+sun[1]*y-offset)*gain-.5;
    p[j]=ax;p[j+1]=bz;p[j+2]=near?min(65535,max(0,(y+8)/per+.5)):y;
    loX=min(loX,ax);hiX=max(hiX,ax);loZ=min(loZ,bz);hiZ=max(hiZ,bz)
   }
   if(hiX<0||loX>scale-1||hiZ<0||loZ>scale-1)continue;
   for(let i=0;i<t.length;i+=3){
    if(near)plot(detail,p,t[i]*3,t[i+1]*3,t[i+2]*3,null,scale,scale);
    else plot(map,p,t[i]*3,t[i+1]*3,t[i+2]*3,upper,scale,width);
    if(++work>=(near?3531:5427)){yield;work=0}
   }
  }
 }
 if(close){
  const stride=2*width;
  for(let y=0;y<width;y++){
   const row=2*y*stride;
   for(let x=0;x<width;x++){
    const j=row+2*x;
    shadeCell(data,4*(y*width+x),detail[j],detail[j+1],detail[j+stride],detail[j+stride+1])
   }
   if(y%36===35)yield
  }
 }
 for(let j=0;j<map.length;j++){
  const d=round(65535*clip((map[j]+8)/32)),i=(startFar+j)*4;
  data[i]=d>>8;data[i+1]=d&255;
  if((j&65535)===65535)yield
 }
 return {sun,data,width,height,close}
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
 tex.reset({width:stock.width,height:stock.height,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(F.NEAREST,F.NEAREST);tex.setMipFilter(F.NONE);
 tex.setWrapMode(mode,mode);tex.uploadData(stock.data);
 const light=new cc.Vec4(...stock.sun,art.summer.sun,stock.close?0:1/n);
 const bind=m=>{m.setProperty('sunField',tex);m.setProperty('afternoon',light)};
 bind(mat);if(art.summer.springsteps&&water)bind(water);
 if(art.summer.sunWire){
  const {a,end,fall,radius}=art.summer.sunWire;
  const [x,z]=stock.sun,du=end[1]-a[1];
  mat.setProperty('cableStart',new cc.Vec4(a[0]+x*a[1],a[2]+z*a[1],a[1],fall));
  mat.setProperty('cableRun',new cc.Vec4(end[0]-a[0]+x*du,end[2]-a[2]+z*du,du,radius))
 }
 if(art.summer.firclock){
  for(const [name,id] of [['cutWood',1],['greenFelt',2]]){
   const board=art.summer[name]=own(new cc.Material());
   board.initialize({effectAsset:fx});bind(board);
   board.setProperty('paperDay',new cc.Vec4(1,0,id,0))
  }
 }
 if(art.summer.bambooyard&&cc.utils?.MeshUtils?.createDynamicMesh){
  const print=art.summer.printSilk=own(new cc.Material());
  print.initialize({effectAsset:fx});bind(print);
  print.setProperty('paperDay',new cc.Vec4(1,0,0,2))
 }
 if(art.summer.shelter){
  const bank=art.summer.wetBank=own(new cc.Material());
  bank.initialize({effectAsset:fx});bind(bank);
  bank.setProperty('paperDay',new cc.Vec4(1,0,3,0));
  const origin=art.summer.elephantbend?W.streamside.delta:[0,0,0];
  bank.setProperty('sunPatch',new cc.Vec4(origin[0],origin[2],0,0));
  const cloth=art.summer.workLight=own(new cc.Material());
  cloth.initialize({effectAsset:fx});bind(cloth);
  cloth.setProperty('paperDay',new cc.Vec4(1,art.summer.elephantbend?4:3,0,0));
  if(art.summer.bambooyard){
   const s=art.summer,axis=new cc.Vec4(),p=W.rainCraft.top;
   const a=W.parasol.label(W.parasol.flat);
   const slopeX=(-2.684-p[0]-a[0])/(p[1]+a[1]),slopeZ=(-3.436-p[2]-a[2])/(p[1]+a[1]);
   let mask=-1,drift=0;
   s.aperture=()=>{
    const silk=s.silk;
    if(mask===silk.pulse&&drift===silk.lean)return;
    mask=silk.pulse;drift=silk.lean;
    const q=W.parasol.label(silk.pose),b=drift*Math.PI/180;
    const h=p[1]+q[1]*cos(b)-q[2]*sin(b),z=p[2]+q[1]*sin(b)+q[2]*cos(b);
    axis.set(p[0]+q[0]+h*slopeX,z+h*slopeZ,silk.turn,silk.opening);
    cloth.setProperty('sunPatch',axis)
   };
   s.aperture()
  }
 }
 if(art.summer.waxValley){
  const lay=art.summer.workLight=own(new cc.Material());
  lay.initialize({effectAsset:fx});bind(lay);
  lay.setProperty('paperDay',new cc.Vec4(1,art.summer.dyebrook?2:1,0,0));
  if(art.summer.dyebrook&&cc.utils?.MeshUtils?.createDynamicMesh){
   const dry=art.summer.handDye=own(new cc.Material());
   dry.initialize({effectAsset:fx});bind(dry);
   dry.setProperty('paperDay',new cc.Vec4(1,0,0,1))
  }
 }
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
W.valleySun=Object.freeze({n,span,z0,coord,plot,shadeCell,gather,shade});
})(window.WindSpace);

/* A small, ring-bound travel sketchbook. Book, tokens, locks and controls are actual geometry in the current Creator lens.
 * The DOM owns the button rectangles, names and keyboard fallback. */
(function(W){
'use strict';
const {Shape,mix,tint,clip,smooth}=W,{sin,cos,PI,min,max,abs}=Math;
const ink=0x205359,canvas=0x186874,gold=0xefa93f,red=0xcb482b;
function facet(g,p,q,r,a,b=a,c=a){g.indices.push(g.v(...p,a),g.v(...q,b),g.v(...r,c))}
// Plane faces +y. Left and right corners are rolled and bound independently.
function sheet(g,x,y,z,w,h,r,c,back,hue){
 const n=9;
 const line=(dx,dz,p,bend)=>[x+dx,y+p+.95*sin((dx/w+.5)*PI)+bend,z+dz];
 const path=(i,p,shrink=0)=>{
  const corner=Math.floor(i/n),a=corner*PI/2+i%n*PI/(2*n-2),
    dx=(corner===0||corner===3?1:-1)*(w/2-r),dz=(corner<2?1:-1)*(h/2-r);
  return line(dx+cos(a)*(r-shrink),dz+sin(a)*(r-shrink),p,0)
 };
 const pivot=line(0,0,0,0);
 for(let i=0;i<4*n;i++){
  const j=(i+1)%(4*n),a=path(i,0),b=path(j,0);
  const dye=p=>mix(c,hue,clip(.47+(p[2]-z)*.83/h+(p[0]-x)*.19/w));
  facet(g,pivot,a,b,c,dye(a),dye(b));
  g.panel(a,b,path(j,-2.5),path(i,-2.5),back,tint(back,.87))
 }
}
function page(w,h){
 const g=new Shape();
 sheet(g,1,-10,4,w+7,h+5,15,0x478683,0x134148,0x24575f);
 for(let j=0;j<3;j++){
  const shift=[2,-.5,1][j];
  sheet(g,shift,-7+2.24*j,2-j*.43,w-2,h-1.2*j,12,0xffdf97,0xcc9d69,0xf6c47f)
 }
 sheet(g,0,0,0,w,h,12,0xfff4d9,0xecbe7c,0xffdb9f);
 // Four little pairs of sewn cord loops at the spine. The binding passes
 // through a shaded eyelet in each leaf. A woven bookmark hangs at the foot.
 const top=-h*.5;
 for(let x of [-w*.323,-w*.135,w*.135,w*.323]){
  for(let dx of [-4.55,4.55]){
   g.ball(x+dx,2,top+13,2.93,.43,3.54,0x825032,12,5);
   const P=t=>[x+dx,1.83+7.7*sin(t*PI),top+13-18.6*t];
   for(let k=0;k<8;k++){
    const a=k/8,b=(k+1)/8;
    const tone=mix(0x672e21,0xcf9255,.14+.77*sin(PI*a));
    g.tube(P(a),P(b),1.54,1.54,tone,7)
   }
  }
 }
 const b=h*.5,l=-w*.314;
 g.panel([l,-5,b-9],[l+21,-5,b-9],[l+20.5,-4,b+27],[l-.5,-4,b+27],0x9a2e23,red);
 facet(g,[l-.5,-4,b+27],[l+10,-4,b+27],[l-1,-3,b+35],red);
 facet(g,[l+10,-4,b+27],[l+20.5,-4,b+27],[l+20,-3,b+35],red);
 g.box(l+9.74,-3,b+20,21,.41,2.77,0xffb944);
 return g
}
function keepsake(w,h){
 const g=new Shape(),low=h/2;
 sheet(g,1,-5,1,w+1,h+2,8,0xffd9a1,0x945736,0xae6c34);
 sheet(g,0,0,0,w,h,8,0xfff7dc,0xe9af64,0xffe5bd);
 // A few pieces of airmail edging on the short ends. Avoid a frame.
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const l=-79+27*i,z=side*(low-5);
  g.panel([l,1.6,z-3],[l+14,1.6,z-3],[l+10,1.6,z+3],[l-4,1.6,z+3],i%2?0xbc6443:0x418b91);
 }
 // One small offset postmark pressed into the top corner.
 const x=w*.5-47,z=-low+52;
 for(let r of [18.6,15.8])g.ring(x,2,z,r,1.08,0xca895c,35);
 for(let i of [-1,0,1]){
  g.patch(14,1,(u,v)=>[x+10-47*u,2.6,z+6*i+2*sin(2*PI*u)+1.2*v,0xb67d51]);
 }
 return g
}
function shade(w,h){
 const g=new Shape();
 // Ambient contact beneath the page with no hard outline.
 g.patch(24,32,(u,v)=>{
  const x=(u-.5)*(w+73),z=(v-.5)*(h+68),
    a=max(abs(x)-w*.5+17,0),b=max(abs(z)-h*.5+17,0);
  return [x,0,z+10,tint(0x081c21,1,.46*(1-smooth(clip((Math.hypot(a,b)-5)/40))))]
 });
 return g
}
function latch(g,x,z){
 for(let j=0;j<10;j++){
  const p=k=>[x+5*cos(PI*k/10),4.5,z-1-6.6*sin(PI*k/10)];
  g.tube(p(j),p(j+1),1.36,1.36,ink,7);
 }
 g.box(x,4,z+4,15,3,10,ink);
 g.ball(x,5.1,z+1,7.57,1.48,2.7,ink);
 g.ball(x,5.5,z+3.7,1.88,1.09,1.8,0xffe4a1,10,5);
 g.box(x,6,z+6,1.72,.48,3.1,0xffe4a1)
}
function twinkle(g,x,y,z,r){
 const p=k=>[x+sin(PI*k*.2)*r*(k%2?.54:1),y,z-cos(PI*k*.2)*r*(k%2?.54:1)];
 for(let i=0;i<10;i++)facet(g,[x,y+r*.5,z],p(i),p(i+1),i%2?0xffba2a:0xffdf48,i%2?0xe98516:0xe48b0a,0xee951d);
}
function pocket(site,index,status){
 const g=new Shape(),piece=W.gem(index%6,null,site),{positions:P,indices:I,colors:C}=piece,locked=status<0;
 // Shade the locked pieces with a little of the paper's tone. Keep the
 // hue and the outline legible before the child knows how to read.
 let xl=9,xh=-9,zl=9,zh=-9;
 for(let j=0;j<P.length;j+=3){xl=min(xl,P[j]);xh=max(xh,P[j]);zl=min(zl,P[j+2]);zh=max(zh,P[j+2])}
 const k=52/max(.6,xh-xl,zh-zl),x0=(xh+xl)*.5,z0=(zh+zl)*.5;
 for(let j=0;j<P.length;j+=3){
   const m=j/3*4,base=C.slice(m,m+4),c=locked?mix(base,0xdad2b3,.31):base;
   g.v((P[j]-x0)*k,P[j+1]*k*.58+4,(P[j+2]-z0)*k,c);
 }
 for(const j of I)g.indices.push(j);
 if(locked){
  const start=g.positions.length;
  latch(g,0,0);
  for(let k=start;k<g.positions.length;k+=3){
   g.positions[k]=g.positions[k]*1.13+26;
   g.positions[k+1]+=16;
   g.positions[k+2]=g.positions[k+2]*1.13+20;
  }
 }
 if(status>0)for(let i=0;i<status;i++)twinkle(g,10+(i-(status-1)*.5)*15,6,47,i===1?8.2:7.1);
 if(status===0){
  g.box(19,5,18,19,5,17,0xe83b1c);
  g.box(19,8,18,21,3,5,0xffbc29);g.box(19,8,18,4,4,18,0xffcd61);
  for(let s of [-1,1])g.ball(19+s*4,9,8,4.8,3,3.2,gold);
 }
 return g
}
function contact(){
 const g=new Shape();g.fade(1,0,6,38,30,0x80481a,.41,30);g.fade(4,.3,9,32,23,0x753010,.21,24);return g
}
function control(name){
 const g=new Shape();
 if(name==='cancel'){
  for(let s of [1,-1]){
   const a=[-8*s,2,-8],b=[8*s,2,8];
   g.tube(a,b,2,2,ink,9);for(let p of [a,b])g.ball(...p,2,1.95,2,ink)
  }
 }else if(name==='pageNext'||name==='pageBack'){
  const sign=name==='pageNext'?1:-1;
  for(let j of [-1,1]){
   const a=[-5*sign,3,10*j],b=[5*sign,3,0];
   g.tube(a,b,2.7,2.7,canvas,9);
   for(let p of [a,b])g.ball(...p,2.67,2.66,2.67,canvas,9,5);
  }
 }else{
  g.box(0,0,0,27,4,18,0xc07a31);
  g.box(0,2.4,0,26,2,17,0xfffdfa);
  facet(g,[-13,3.7,-8],[0,3.8,4],[13,3.7,-8],0x965534);
  facet(g,[-13,3.9,-8],[0,4,2],[13,3.9,-8],0xffd588,0xffce75,0xffe5a2);
  g.ball(0,4.5,1,3.5,1.73,3.62,red);
 }
 return g
}
// Page coordinates are design pixels in the sketchbook's own plane. The
// camera can still be easing when an entry is reopened from the last gift.
class Diary{
 constructor(o,el){
  this.o=o;this.host=el;this.items=[];
  const site=el.dataset.diary;
  const put=(target,label,make,z,kind,dx=0,dy=0,soft=false)=>{
   const a={el:target,mesh:o.put(o.root,'Diary-'+label,make,0,0,0,1,soft?o.soft:o.solid),z,kind,dx,dy};
   this.items.push(a);return a
  };
  const card=el.querySelector('[data-keep]'),w=el.offsetWidth,h=el.offsetHeight;
  put(el,'shade',()=>shade(w,h),1.646,'paper',0,0,true);
  put(el,'leaf',()=>card?keepsake(w,h):page(w,h),1.46,'paper');
  if(card){
   put(card,'rest',contact,1.32,'shadow').size=1.52;
   const icon=put(card,'mail-'+site,()=>pocket(site,+card.dataset.keep,null),1.15,'piece');
   icon.size=1.56;icon.postmark=true;
   const a=el.querySelector('[data-go="journal"]');
   if(a){
    put(a,'cloth-shadow',contact,1.32,'shadow',0,2,true).size=1.06;
    put(a,'return',()=>W.albumGeometry.pocketBook(),1.12,'return').size=32;
   }
  }
  for(const a of el.querySelectorAll('[data-go="pageBack"],[data-go="pageNext"],[data-go="cancel"],[data-mail]')){
   const name=a.dataset.go||'mail';
   put(a,name,()=>control(name),1.23,'command',0,0);
  }
  for(const b of el.querySelectorAll('[data-mark]')){
   const index=+b.dataset.mark,state=+b.dataset.stars,key=site+index;
   put(b,'rest',contact,1.31,'shadow',0,-11,true);
   const token=put(b,key,()=>pocket(site,index,state),1.15,'piece',0,-11);
   token.index=index;
  }
  this.turn=Number(el.dataset.direction)||0;
 }
 measure(b){
  for(const a of this.items){
   const r=a.el.getBoundingClientRect();
   a.x=r.x+r.width*.5-b.left-b.width*.5;a.y=b.height*.5+b.top-r.y-r.height*.5;
   a.mesh.active=r.width>0&&r.height>0;
  }
 }
 input(button,down){
  let active=false;
  for(const a of this.items){
   if(a.kind!=='command'&&a.kind!=='piece'&&a.kind!=='return')continue;
   if(down){a.down=!!button&&a.el===button;active=active||a.down}
   else if(a.down){a.down=false;a.up=performance.now();active=true}
  }
  return active
 }
 draw(t,f,s){
  const still=this.o.still,age=still?2:(t-this.o.clock)/1000;
  const wind=smooth(age/.29);
  let again=age<.41;
  for(const a of this.items){
   let x=a.x+s*a.dx,y=a.y-s*a.dy,z=a.z,roll=0,scale=1;
   if(a.kind==='piece'||a.kind==='shadow'){
    const p=clip((age-.015*(a.index||0))/.28);
    if(p<1)again=true;
    scale=max(.024,smooth(p)+.11*sin(PI*p));
    x+=s*this.turn*(1-p)**2*32;
    if(a.kind==='piece'){
     const q=still?1:clip((t-(a.up||-500))/244);
     scale*=a.down?.84:1+.064*sin(PI*q);
     roll=4*(a.index%2?1:-1)*sin(p*PI)+(a.down?5:0);
     if(q<1)again=true;
    }
   }else if(a.kind==='paper'){
    y-=(1-wind)*s*7;
   }else if(a.down)scale=.77;
   const r=z*s/f*scale*(a.size||1);
   a.mesh.setPosition(x*z/f,y*z/f,-z);
   a.mesh.setRotationFromEuler(a.kind==='return'?65:a.postmark?79:90,0,a.postmark?-8:roll);
   a.mesh.setScale(r,r,r);
  }
  return again
 }
}
W.Diary=Diary;
W.diaryArt={page,pocket,shade,control,keepsake};
})(window.WindSpace);

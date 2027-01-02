/* Bamboo rain shade. The runner moves the ribs; opening is not a
 * uniform scale. The inner note is the five-petal reserve from the
 * laundry, printed once on the open wale coordinates. */
(function(W){
'use strict';
const {sin,cos,PI,min,max,abs,hypot,atan2,sqrt,floor}=Math,T=PI*2,D=180/PI;
const {Shape,mix,tint,clip}=W;
const steam=0xf6eeca,straw=0xdeaa56,chestnut=0x793926,russet=0xbc562f,smoke=0x306462;
const blue=0x22557b,sky=0x629bb0,navy=0x223f58;
const count=18,span=T/count,crown=.127,foot=.092,prop=1.244,joint=1.194,length=3.291,steps=8;
const radial=(a,r,y)=>[sin(a)*r,y,cos(a)*r];
const rib=(order,q)=>span*order+q.turn;
const aim=.53;
const base=36/D,raised=78/D;
// Solve the lower end of a fixed length stay at the sliding ferrule.
// Beyond the pin use equal physical lengths with increasing curvature.
function open(f,turn=0){
 f=clip(f);
 const angle=base+(raised-base)*f;
 const r=crown+joint*sin(angle),h=-joint*cos(angle),w=r-foot;
 const runner=h-sqrt(max(0,prop*prop-w*w));
 const out={runner,pin:[r,h],rows:[[crown,0],[r,h]],turn,angle};
 const rest=(length-joint)/steps;
 for(let i=0;i<steps;i++){
  const t=(i+.5)/steps,flair=(.113+.261*f)*t*t;
  const [x,y]=out.rows[i+1];
  out.rows.push([x+rest*sin(angle-flair),y-rest*cos(angle-flair)])
 }
 return out
}
const flat=open(1);
function point(q,i,j){
 const a=rib(i,q),p=q.rows[j];
 return radial(a,p[0],p[1])
}
// Fixed yarn width on each rib pair leaves a real pleat when closed.
// Each half of the fold is inextensible even at the crown.
function pleat(q,i,j){
 const [r,y]=q.rows[j],mr=flat.rows[j][0],s=sin(span*.5),c=cos(span*.5);
 const dr=s*sqrt(max(0,mr*mr-r*r)),a=rib(i+.5,q);
 const theta=j?atan2(r-q.rows[j-1][0],q.rows[j-1][1]-y):q.angle;
 return radial(a,r*c-dr*cos(theta),y-dr*sin(theta))
}

// Each bamboo pin meets its own seam. The two sides share a vertex
// on that seam and a vertex at the hollow of the pleat. This matters
// when the player rocks the cloth across the bright opening of the shed.
const panels=10;
const stitches=[0,.073,.122,.165,.187,.212,.257,.304,joint/length];
for(let j=1;j<=steps*3;j++)stitches.push((joint+(length-joint)*j/(steps*3))/length);
stitches.push(.928,.951,.968,.981,.991);
stitches.sort((a,b)=>a-b);
const V=stitches.length-1;
function row(v){
 const l=length*v;
 return l<=joint?l/joint:1+steps*(l-joint)/(length-joint)
}
function between(a,b,t){return a.map((x,i)=>x+(b[i]-x)*t)}
function strip(q,i){
 const half=[];
 for(let j=0;j<q.rows.length;j++)half.push([point(q,i,j),pleat(q,i,j),point(q,i+1,j)]);
 return half
}
function thread(gore,u,v){
 const t=row(v),j=min(steps,floor(t)),a=t-j;
 const k=u>=.5?1:0,s=2*u-k;
 return between(between(gore[j][k],gore[j][k+1],s),between(gore[j+1][k],gore[j+1][k+1],s),a)
}
// Locate the centre of the same stamped flower on the cut pattern.
// Keep these material coordinates while the runner and the ribs move.
function anchor(){
 const r=hypot(.674,1.748);
 const a=atan2(.674,1.748),i=floor(a/span),lo=a-i*span;
 const f=sin(lo)/(sin(lo)+sin(span-lo));
 const section=strip(flat,i);
 let l=.01,h=1;
 for(let j=0;j<22;j++){
  const v=(l+h)*.5,p=thread(section,f,v);
  if(hypot(p[0],p[2])<r)l=v;else h=v
 }
 return {i,u:f,v:(l+h)*.5}
}
const mark=anchor();
const label=q=>thread(strip(q,mark.i),mark.u,mark.v);
function linen(i,u,v,p,stamp){
 const l=length*v,j=(i+u)*span;
 const centre=stamp((p[0]-.674)/1.421,(p[2]-1.748)/1.421);
 let c=centre===1?steam:centre===2?0xeea74c:mix(blue,sky,.24+.15*cos(3*j-.3)+.32*v);
 if(v<.17)c=navy;
 if(v>.931)c=navy;
 if(v>.948&&v<.964||v>.99||v<.207&&v>.175)c=steam;
 if(v>.971&&v<.987)c=straw;
 const ridge=2*abs(.5-u);
 const shadow=.922+.067*ridge+.032*cos(j-1.1)+.024*sin(7*j+1.8*l);
 return tint(c,shadow)
}
function sheetIndex(g,stamp){
 const before=g.positions.length/3;
 for(let i=0;i<count;i++){
  const grid=strip(flat,i);
  for(let j=0;j<=V;j++){
   const v=stitches[j];
   for(let k=0;k<panels;k++){
    const u=k/panels,p=thread(grid,u,v);
    g.v(...p,linen(i,u,v,p,stamp))
   }
  }
 }
 const at=(i,j,k)=>before+((i+(k===panels?1:0))%count)*(V+1)*panels+j*panels+k%panels;
 for(let i=0;i<count;i++)for(let j=0;j<V;j++)for(let k=0;k<panels;k++){
  g.quad(at(i,j,k),at(i,j+1,k),at(i,j+1,k+1),at(i,j,k+1))
 }
 return before
}
function slit(buffer,offset,q){
 let cur=offset*3;
 for(let i=0;i<count;i++){
  const grid=strip(q,i);
  for(let j=0;j<=V;j++){
   const v=row(stitches[j]),b=min(steps,floor(v)),h=v-b;
   for(let k=0;k<2;k++){
    const p=between(grid[b][k],grid[b+1][k],h),r=between(grid[b][k+1],grid[b+1][k+1],h);
    for(let l=0;l<panels/2;l++){
     const f=2*l/panels;
     buffer[cur++]=p[0]+f*(r[0]-p[0]);
     buffer[cur++]=p[1]+f*(r[1]-p[1]);
     buffer[cur++]=p[2]+f*(r[2]-p[2])
    }
   }
  }
 }
 return cur/3
}
// A continuous hollow-sawn stave below each seam. The stretcher arm
// turns on the same two pins as the sliding runner and the stave.
// Send only deformed streams while the runner is actually moving.
const flute=7;
const headSize=.035,ribSize=.027;
const ferrule=[[.073,-.14,chestnut],[.112,-.135,straw],[.121,-.098,chestnut],[.121,-.044,chestnut],
 [.117,-.034,straw],[.147,-.03,russet],[.149,-.003,straw],[.146,.033,straw],
 [.119,.04,chestnut],[.118,.072,russet],[.11,.076,straw],[.07,.08,chestnut]];
function weaveTube(g,sides,list){
 const F=g.positions.length/3;
 for(let j=0;j<list.length;j++)for(let k=0;k<sides;k++){
  const a=k*T/sides,h=g.v(0,0,0,tint(list[j],.813+.16*sin(a)+.119*cos(a)));
  if(j>0){
   const l=k+1<sides?h+1:h+1-sides;
   g.quad(h-sides,l-sides,l,h)
  }
 }
 return F
}
function carve(g){
 const start=g.positions.length/3;
 const main=[chestnut,straw,straw,straw,straw,straw,straw,straw,straw,chestnut,russet,straw,chestnut];
 const short=[chestnut,straw,straw,chestnut];
 for(let i=0;i<count;i++){
  weaveTube(g,flute,main);
  weaveTube(g,flute,short)
 }
 weaveTube(g,24,ferrule.map(n=>n[2]));
 bones(g.positions,start,flat);
 return start
}
const trig=Array.from({length:flute},(_,j)=>[cos(T*j/flute),sin(T*j/flute)]);
function bones(out,start,q){
 // The crease between ribs deepens as the runner descends. Give its
 // two sloping faces room for the pin head and the sleeve below it.
 const gap=.0453/(sin(q.angle)**2);
 let k=3*start;
 for(let i=0;i<count;i++){
  const a=rib(i,q),x=sin(a),z=cos(a);
  const ring=(r,h,w,X,Y)=>{
   const b=w/max(1e-6,hypot(X,Y));
   for(let j=0;j<flute;j++){
    const [c,s]=trig[j];
    const n=r-s*b*Y,m=w*c;
    out[k++]=x*n+z*m;out[k++]=h-gap+s*b*X;out[k++]=z*n-x*m
   }
  };
  for(let j=0;j<=steps+1;j++){
   const [r,h]=q.rows[j],[rx,hx]=q.rows[max(0,j-1)],[ry,hy]=q.rows[min(steps+1,j+1)];
   ring(r,h,headSize-(headSize-ribSize)*j/(steps+1),ry-rx,hy-hx)
  }
  const end=q.rows.at(-1),[rx,hx]=q.rows.at(-2),[r,h]=end;
  const ux=r-rx,uy=h-hx;
  ring(r+.116*ux,h+.116*uy,.048,ux,uy);
  ring(r+.296*ux,h+.296*uy,.047,ux,uy);
  ring(r+.413*ux,h+.413*uy,.0001,ux,uy);
  const dx=q.pin[0]-foot,dy=q.pin[1]-q.runner;
  for(let j=0;j<4;j++){
   const t=j===0?0:j===1?.083:j===2?.936:1;
   ring(foot+dx*t,q.runner+t*dy,j===0||j===3?.044:.026,dx,dy)
  }
 }
 for(const [r,y]of ferrule)for(let j=0;j<24;j++){
  const a=j*T/24+q.turn;
  out[k++]=r*sin(a);out[k++]=q.runner-gap+y;out[k++]=r*cos(a)
 }
 return k/3
}

W.parasol=Object.freeze({label,mark,carve,bones,slit,sheetIndex,thread,strip,panels,stitches,open,point,pleat,flat,radial,rib,span,count,steps,length,foot,crown,joint,prop});
})(window.WindSpace);

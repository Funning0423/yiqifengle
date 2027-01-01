/* Back towards the spring. The camera follows a seed, so retain the
 * white flower, the other flower and their rock in a shared transform.
 * Their geometry comes from the actual fifth basin. */
(function(W){
'use strict';
const {sin,cos,PI,abs,max,min,hypot}=Math,T=2*PI;
const {mix,tint,Shape,clip,random}=W,{mount,ease,morning,value,slab}=W.breakfast;
const H=W.flowerHill,A=W.valleyAir,U=W.springBloom;
const side=[-4.672,3.124,-10.053];
const map=p=>p.map((v,i)=>v+side[i]);
const bloom=U.seat(4,0).slice();
bloom[0]+=U.lean[0];bloom[1]+=.328*U.scale+U.length[0];
const wet=W.springRock.bowls[0].y,stone=0xffebba,foam=0xb8e6d6;
function* keep(o){
 const {part}=o;
 const horizon={};
 const flower=morning({ordinal:5},false);
 Object.assign(flower.s,{k:4,docked:[true,true],final:1,reduced:true});
 U.place(flower);
 const anchor=part('时谷 · 山顶水口',false,(n,t)=>{n.setPosition(...side)});
 anchor.holds=horizon;
 anchor.box(1.46,wet-.664,-7.458,.192,.783,1.419,0x70918b);
 const v={docked:[true,true]};
 for(const g of flower.list){
  if(g.name.includes('漂走'))continue;
  if(g.animate){
   const run=g.animate;g.animate=(node,t)=>run(node,0,v)
  }else g.sunFrame={origin:side,yaw:0};
  g.restOn=horizon;
  o.list.push(g)
 }
 yield;
 const tiers=part('时谷 · 钙华阶地');
 for(let j=0;j<5;j++){
  const b=j===0,x=-3.542-j*.074+.471*sin(j*1.97),z=-17.192+j*1.763;
  const y=wet+side[1]-j*.638,w=4.579-j*.483,d=2.574-.331*j;
  const rows=[[0,0,0x6b9d9f],[.872,0,0x82cfc7],[.928,.037,foam],[.953,.081,stone],
    [.977,.063,0xeed8a5],[1,0,0xc7b487],[.964,-.156,0x959e85],[.968,-.326,0x7e9986],[.939,-.654,0x799887],[.985,-.734,0xb4b583],[1.04,-.847,0x748e61],[1.079,-1.286,0x5c8a63],[1.116,-1.427,0x7f9c60],[1.239,-1.604,0x949f62],[1.521,-y-2.811,0x567b6f]];
  tiers.patch(81,rows.length-1,(u,v,i,k)=>{
   const a=T*u,r=rows[k][0]*(1+.083*cos(6*a+.559*j)+.018*sin(17*a-.621*j)+.042*sin(6*a));
   const deep=ease(6,12,k),f=.351*cos(5*a+j)+.33*sin(11*a+.146*k)+.176*cos(23*a-.16*k);
   const radius=r*(1+.139*f*deep),shade=.936+.161*sin(7*a-.573*k)+.147*f;
   const shine=(k!==0?.902+.115*cos(a-.78)+.053*sin(31*a):1)*(1+(shade-1)*deep);
   const colour=k<=1?mix(rows[k][2],0xe6fff1,.153+.101*f):rows[k][2];
   return [x+w*radius*cos(a),y+rows[k][1]+f*deep*.274,z+d*radius*sin(a),tint(colour,shine)]
  });
  const falls=part('时谷 · 远水 '+j,false,(n,t)=>{
   const w=o.s.reduced?1:1+.063*sin(1.827*t+.919*j);
   n.setScale(w,1,1);n.setPosition(x+.227*sin(T*j*.37),y,z+.825*d)
  });
  falls.patch(16,12,(a,f)=>{
   const cut=.593+.118*sin(j*3.94);
   const h=f*f*(j===4?2.282:.798);
   return [(a-.5)*cut*(1+.291*f),.116-h-.041*sin(PI*a),.346*f+.842*sin(f*1.67)+.141*(a-.5),
     mix(0x5db9c5,0xfffee5,.328+.317*sin(50*a+3*f)+.349*(1-1/(1+h+h*h)))]
  });
  if(j%2)yield
 }
 yield* aqueduct(o)
}
// Each arch has two faces and a curved intrados. The last opening
// turns into a spillway on a separate spur west of the mail window.
function* aqueduct(o,upper=false){
 const M=W.hourMail;
 const local=name=>{
  const g=o.part(name);
  if(!upper)return [g,()=>{}];
  const src=new Shape;
  return [src,()=>mount(g,src,...M.offset,1,M.yaw)]
 };
 const [supply,place]=local('时谷 · 水梯伸出的石桥');
 const sandstone=0xd6bd92,shade=0x8b8976,light=0xf7deb0;
 const Z=-24.372,y=6.167,span=3.919,end=-1.763,N=4,start=end-N*span;
 const mid=(end+start)/2,L=span*N;
 const toe=y-2.438;
 for(let j=0;j<=N;j++){
  const x=start+j*span;
  supply.box(x,(y-3.5)*.5,Z,.631,y+3.5,1.013,0xaea894);
  supply.box(x,toe-.143,Z,.761,.229,1.143,sandstone);
  supply.box(x,toe-.043,Z,.837,.064,1.243,light);
  // The recessed pilaster dies into the springing, below the coping.
  const base=-3.46,crown=toe-.239;
  supply.box(x,(base+crown)/2,Z,.471,crown-base,1.092,0xbfb490);
  if(j===N)break;
  const arch=(u,r,z)=>[x+span*.5-r*cos(PI*u),toe+(r+.313)*sin(u*PI),Z+z];
  const R=.5*(span-.631),W=.489;
  supply.patch(24,4,(u,v)=>[...arch(u,R,W*(2*v-1)),
   tint(shade,.927-.231*sin(PI*v)+.126*cos(PI*u))]);
  for(let d of [-1,1]){
   supply.patch(24,3,(u,v)=>{
    const p=arch(u,R,W*d);
    p[1]+=v*(y-.079-p[1]);
    return [...p,tint(mix(0xacaa90,light,v),.913+.082*d-.073*cos(T*u))]
   });
   supply.patch(24,3,(u,v)=>{
    const p=arch(u,R+v*.192,(W+.017)*d);
    return [...p,tint(sandstone,1.073-.125*v-.036*cos(22*PI*u))]
   });
   // A small keystone catches the same sun from the reverse view.
   supply.box(x+span*.5,y-.374,Z+.504*d,.266,.364,.057,light)
  }
  yield
 }
 supply.box(mid,y-.094,Z,L+.836,.287,1.163,sandstone);
 supply.box(mid,y+.031,Z,L+.913,.093,1.279,light);
 for(const d of [-1,1]){
  const trim=d>0?.887:0;
  supply.box(mid-trim*.5,y+.184,Z+d*.448,L+.791-trim,.262,.219,0xb1845d);
  supply.box(mid-trim*.5,y+.316,Z+d*.448,L+.805-trim,.064,.259,0xffdc9c);
  for(let j=0;j<=N*3-(d>0?1:0);j++)supply.box(start+j*span/3,y+.504,Z+d*.48,.086,.418,.097,0x805136);
  supply.box(mid-trim*.5,y+.761,Z+d*.48,L+.181-trim,.102,.108,0x98623b)
 }
 supply.patch(62,3,(u,v)=>[start+L*u,y+.234+.016*sin(u*86+v),Z+(v-.5)*.717,
  mix(0x3d9fa4,0x92e3cd,.576+.291*sin(114*u+v))]);
 place();
 const [head,finish]=local('时谷 · 两端入山的山泉');
 const randomStone=random(12653);
 for(const left of [false,true]){
  const X=left?start-.804:end+.021,Y=left?y+.883:y+.218,
   z0=Z-(left?.866:.232),w=left?6.857:3.219,d=left?6.471:4.228;
  const point=(u,v)=>{
   const a=T*u,q=ease(.12,.646,v),c=cos(a),s=sin(a);
   const r=v*(1+q*(.106*sin(a*4.01)+.086*cos(3*a-2.714*v)+.053*sin(9*a+v)));
   const x=X+w*r*c,z=z0+d*r*s;
   const k=ease(.159,1.058,v+.054*q*cos(5*a+v)+.016*q*sin(11*a));
   const ridge=Y-(Y+2.87)*k+q*(.231*sin(5*a-v)+.143*cos(14*a-3*v));
   const cut=left?0:.48*(1-ease(.32,.693,abs(x-end)))*ease(Z-.522,Z+.078,z);
   const h=ridge-cut;
   const m=value(x*.87,z*.969);
   const rock=mix(0x646c60,0xe8bc8f,clip(.418+.29*m+.159*sin(24*a+2*v)+.147*s));
   const turf=mix(0x377259,0xb7cc59,clip(.321+.442*m-.211*c+.159*sin(7*a+v)));
   return [x,h,z,mix(turf,rock,ease(.194,.621,k+.185*m))]
  };
  yield* head.sheets(74,28,point);
  for(let j=0;j<(left?14:6);j++){
   const a=left?.247+.547*randomStone():-.181+.371*randomStone();
   const [x,h,z]=point(a,.234+.434*randomStone());
   A.copse(head,x,h-.147,z,.863+randomStone()*1.893,j*.891,j%3!==1);
   if(j%3===0)yield
  }
 }
 // A narrow run from the stone lip. Both rock banks share the
 // water's centreline, all the way to the uppermost spring terrace.
 const rill=t=>{
  const curve=ease(.044,.964,t);
  const h=ease(.176,.413,t)*.387+ease(.634,1,t)*.613;
  return [end-.064-.841*curve+.149*sin(PI*t),y+.241-2.898*h-.092*t,Z+.316+5.512*t]
 };
 head.patch(41,29,(u,v)=>{
  const [x,H,z]=rill(u),b=2*v-1,edge=abs(b);
  const grain=.136*sin(22*u+1.13*b)+.074*cos(5*b-27*u);
  const high=ease(.5,.714,edge);
  const drop=ease(.283,1,edge);
  const p=H-.062+.245*ease(.084,.198,edge)+high*.102+grain*ease(.11,.279,edge)-drop*(H+2.262);
  const c=mix(0xd7c291,0x759760,ease(.11,.34,edge+.1*grain));
  return [x+2.698*b+(edge*grain),p,z+edge*grain,
   tint(mix(c,0xa59170,ease(.17,.818,drop+grain)),.933+.906*grain-.208*b)]
 });
 head.patch(19,62,(u,v)=>{
  const [x,h,z]=rill(v);
  const rapid=sin(PI*ease(.139,.436,v))+sin(PI*ease(.601,1,v));
  const bank=.309+.076*sin(4*v)+.093*rapid;
  const q=.381+.283*sin(41*u+v*1.124)+.203*rapid+.14*sin(54*v-4*u);
  return [x+bank*(u*2-1),h+.014*sin(27*u+v*8),z,mix(0x62b1ad,0xfffadc,clip(q))]
 });
 finish();
}
// The shore and the workshop use the same water level, depth and
// glancing sun. Re-project into the workshop's axes at the mail rail.
// The smaller mesh outside the window reuses the ordinary water pass.
function* surface(o,indoors=false){
 const {s,part}=o,M=W.hourMail;
 const sun=[-16,15,-64],position=indoors?M.local(sun):sun;
 s.disturbance={x:0,z:0,t:-21};s.sea=H.lake+(indoors?M.offset[1]:0);
 s.openSea={bank:[s.sea,0,1,-2],sun:[...position,2.569]};
 const water=part(indoors?'报时屋 · 山底湖':'时谷 · 背坡的湖光');water.cove='water';
 // Sample at the actual lake bed. Keep the horizon, concentrating
 // existing vertices in the first few hand spans of shallow water.
 const n=indoors?39:84;
 const run=(t,d)=>{
  const r=abs(t),lip=max(0,(r-.648)/.352);
  return t*20.72+Math.sign(t)*(d-20.72)*lip*lip*lip
 };
 yield* water.sheets(n,n,(u,v)=>{
  const x=indoors?146*u-73:run(2*u-1,73);
  const z=indoors?144*v-80:run(2*v-1,v<.5?80:64);
  const [a,,b]=indoors?M.away([x,s.sea,z]):[x,s.sea,z];
  const bank=H.lake-H.height(a,b);
  return [x,s.sea,z,[clip((1.6+2*bank)/12),.258+.523*value(a*.227,b*.341),.316+.518*ease(.104,2.71,bank),1]]
 })
}
function* lake(o){
 const {s,part,shift}=o;
 yield* surface(o);
 yield* A.mountains(o,-9.861);
 const coast=part('时谷 · 老果园与枞林');
 const f=random(316335);
 const islands=[[-14,-18,10.81,7.817,5.779],[15,-22,16.487,11.469,7.316],
  [8,-15.862,6.826,7.67,4.927],[17.991,-4.282,8.764,6.476,2.876],
  [-24,3.719,8.132,7.172,2.468]];
 for(let j=0;j<islands.length;j++){
  yield;
  const [x,z,w,d,h]=islands[j];
  const bank=(a,u)=>{
   const b=a*T,r=(1+.096*sin(5*b+j)+.17*cos(3*b+u))*u;
   const light=clip(.416+.173*u-.274*cos(b)+.093*sin(9*b+u*3.416)-.124*sin(4*b+1.732*j));
   const y=h*(1-u*u-.074*sin(3*b)*u+.061*sin(7*b-.28)*u)+H.lake;
   const colour=mix(shift(0x376958,0x34685b),shift(0xb7bc62,0xa4c359),light);
   return [x+cos(b)*w*r,y,z+sin(b)*d*r,mix(colour,0xb2aa79,ease(.917,1.02,u))]
  };
  coast.patch(46,18,(a,u)=>bank(a,u*1.145));
  for(let k=0;k<22;k++){
   const t=f(),p=bank(t,.379+f()*.462);p.pop();
   const tree=1.114+f()*2.721;
   if(j>0&&j<3&&p[0]<8)continue;
   if(k%8===0)yield;
   A.copse(coast,...p,tree,f()*21,j!==0&&k%3!==0)
  }
 }
 const grove=part('花钟 · 小径两边的杨树');
 for(let j=0;j<21;j++){
  if(j%6===0)yield;
  const x=(j%2?1:-1)*(5.361+2.573*f()),z=-4.237-f()*5.73;
  const y=H.height(x,z);
  if(y<H.lake-.066||x>0&&z<-7.721)continue;
  A.copse(grove,x,y-.094,z,1.282+1.565*f(),11.781*f(),j%5===2,true)
 }
}
W.hourLake=Object.freeze({keep,lake,surface,aqueduct,bloom,side,map});
})(window.WindSpace);

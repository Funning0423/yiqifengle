/** Removable finish for the imported wicker, the two existing swinging
 * leaves, and the load frame. All points relative to those four meshes.
 * The balloon rig retains every pivot, transform and visibility decision. */
import {Color,Material,Mesh,MeshRenderer,Node,gfx,isValid,utils} from 'cc';
import {mesh,vertex,tau,type Geo} from './GardenMesh';

type P=[number,number,number];
type Part='basket'|'gate'|'rig';
const {sin,cos,abs,max,min,pow}=Math;
const clamp=(t:number)=>max(0,min(1,t));
const tone=(a:number,b:number,t:number)=>{
 t=clamp(t);
 const m=(i:number)=>Math.round(((a>>i)&255)*(1-t)+((b>>i)&255)*t);
 return (m(16)<<16)|(m(8)<<8)|m(0);
};
function strip(g:Geo,i:number,n:number){
 g.indices.push(i-n-1,i-n,i-1,i-1,i-n,i);
}

// Small turned fittings, cord and bell spun between the original tie
// points. Rows meet without separate overlays or coplanar collars.
function spindle(g:Geo,n:number,center:(y:number)=>[number,number],rows:number[][]){
 for(let j=0;j<rows.length;j++){
  const [y,r,c,k=1,phase=0]=rows[j],[x,z]=center(y),s=g.positions.length/3;
  for(let i=0;i<n;i++){
   const a=i*tau/n+phase,b=cos(a),v=sin(a);
   const p=vertex(g,x+r*b,y,z+r*v,c,k*(.92-.159*b+.112*v));
   if(j){
    const q=i===n-1?s:p+1;
    if(rows[j-1][1]>0)g.indices.push(p-n,p,q-n);
    if(r>0)g.indices.push(q-n,p,q);
   }
  }
 }
}

// Keep the original bell anchors. Fit the grab and push surfaces to the
// hand paths on the inclined approach, flat step and inside landing.
function bell(g:Geo,door:boolean,sign:number){
 const axis=(r:number):[number,number]=>door?[-.4,r-.75]:[r*sign,0];
 if(door){
  // Turn a leather pull out from its brass eye to the metal bell.
  // On the inclined gangway the hand rests on the lower part of the arc.
  // On the sky tread the fingers brush the top winding.
  const line=(y:number):[number,number]=>{
   const u=clamp((y-.82)/.149),a=clamp((y-.969)/.032);
   const reach=.084*u*u*(3-2*u)*(1-a*a*(3-2*a));
   const end=clamp((y-1.025)/.024);
   return [-.397+reach,.0427+.0437*(1-u)+.022*u*(1-a)-.050*end];
  };
  spindle(g,12,line,[
   [.778,.009,0x904026],[.805,.014,0xd45038],[.819,.015,0xffbf61],
   [.830,.012,0x813929],[.867,.011,0xe7a755],[.906,.011,0xa74328],
   [.939,.012,0xc76036],[.948,.013,0xfcc05d],[.954,.014,0xb74026],
   [.967,.014,0x983221],[.971,.014,0xf9b95f],[.976,.013,0xab4926],
   [.984,.013,0x9a3821],[.993,.013,0xd57737],[.999,.014,0xffce65],
   [1.005,.014,0xba4c2d],[1.016,.014,0x943925],[1.022,.014,0xf7bc58],
   [1.026,.012,0x843426],[1.049,.013,0x713728],
  ]);
  // A leather-wrapped thumb rest on the inside sits clear of the latch
  // line. Its posts disappear into the original forty-millimetre rail.
  const first=g.positions.length;
  spindle(g,12,x=>[1.036,-.0755+.043*clamp((abs(x+.483)-.039)/.016)],[
   [-.540,.010,0x873d24],[-.523,.012,0x632f28],[-.518,.014,0xedb456],
   [-.513,.014,0xbe592d],[-.453,.014,0xb8522c],[-.448,.014,0xf6bf56],
   [-.443,.012,0x6c3226],[-.426,.010,0x873d24],
  ]);
  for(let i=first;i<g.positions.length;i+=3){
   const t=g.positions[i];g.positions[i]=g.positions[i+1];g.positions[i+1]=t;
  }
 }else{
  const line=(y:number)=>axis(.8364-(y-.802)*.19);
  spindle(g,6,line,[
   [.769,.01,0x8d4234],[.818,.018,0xd05035],[.833,.016,0xffc667],
   [.840,.008,0xbe7634],[.965,.008,0xf3ce82],[1.047,.012,0xfde2a0],
  ]);
 }
 spindle(g,10,()=>axis(.8364),[
  [.57,0,0xb66c34],[.578,.014,0xf6b34f],[.592,.021,0xffdf83],[.607,.011,0xc67836],
  [.613,.009,0x71352a],[.625,.009,0x643125],[.622,.067,0x723822],
  [.628,.079,0xce762f],[.641,.079,0xffdc79],[.649,.068,0xf8a744],
  [.666,.061,0xb75932],[.711,.058,0xe28a38],[.746,.052,0xffc766],
  [.761,.035,0xffe494],[.764,.024,0x9d542e],[.784,.024,0xb63431],
  [.792,.015,0xec6a3d],[.796,0,0xfbc873],
 ]);
}

// A continuous over-under weave. The top edge of one course is exactly
// the bottom of the next. No alpha cutout, atlas magnification or offset
// sheet. Alternate long, bowed fibres rather than dark square tiles.
type Panel=(u:number,y:number,r:number)=>P;
function weave(g:Geo,at:Panel,cols:number,inside:boolean,warm:number,door=false){
 const steps=inside?2:3,rows=inside?10:16;
 const y0=door?.01:0;
 for(let j=0;j<=rows*steps;j++){
  const course=Math.floor(j/steps),lip=j%steps;
  const ys=j/(rows*steps);
  const top=ys>.92?1-.185*(ys-.92)/.08:1;
  const rim=course===0?0xa65a35:course===1?0xcf853e:course===13?0xcc7842:course===14?0xeab862:0xe0a25a;
  const c=inside?tone(0x925639,0xd29047,ys):tone(rim,0xffdb82,.07+.09*sin(1.31*course+warm));
  for(let i=0;i<=cols;i++){
   const u=i/cols,h=clamp(min(i,cols-i)),s=sin(1.36*i+course*2.04+warm);
   const edge=h*min(1,7*ys,7*(1-ys));
   const v=ys+edge*(.0042*sin(i*.91+2.6*ys+warm)+.0019*sin(i*1.7+ys*46));
   // Keep the door comb entirely inside the old 40 mm slab. The hinge
   // plates and the lower basket step retain their original dimensions.
   const bump=(lip===0?0:lip===1?.0054:.0072)*(1+.27*s);
   const depth=(door||inside)?(bump-.0093)*edge:bump*edge;
   const shade=(lip===0?.785:lip===1?.968:1.106)+.058*s;
   const k=(.839+.166*ys+.081*sin(u*2.86+.19)+warm*.026)*top*shade;
   const p=at(u,y0+(1-y0)*v,depth);
   const index=vertex(g,...p,c,k);
   if(i&&j)strip(g,index,cols+1);
  }
 }
}

function rivet(g:Geo,x:number,y:number,z:number,a:number,r:number){
 const u=cos(a),v=sin(a),k=vertex(g,x+.008*u,y+.002,z+.008*v,0xffed9b);
 for(let i=0;i<7;i++){
  const t=tau*i/7;
  vertex(g,x-v*r*cos(t),y+r*sin(t),z+u*r*cos(t),0xe99b51,.89+.23*sin(t));
  g.indices.push(k,k+i+1,k+(i+1)%7+1);
 }
}

function corners(g:Geo,s:number,t:number){
 const a=Math.atan2(t,s),u=cos(a),v=sin(a);
 const Q=(y:number)=>.605+.08*y;
 // Burnished hide folds over the bevel between the two cane faces.
 const widths=[-.051,-.041,.024,.039,.051];
 const rows=[.008,.079,.146,.197,.774,.844,.94,1.008];
 for(let j=0;j<rows.length;j++){
  const y=rows[j],w=j===0||j===rows.length-1?.91:1;
  for(let i=0;i<widths.length;i++){
   const d=widths[i]*w,h=(i===0||i===4?.001:.014)+(j===4?.004:0);
   const c=[0x823e2e,0xd38b4a,0x97422b,0xc1773e,0x703a29][i];
   const index=vertex(g,s*Q(y)-v*d+u*h,y,t*Q(y)+u*d+v*h,c,.84+.15*y+.086*v);
   if(i&&j)strip(g,index,5);
  }
 }
 for(const y of [.119,.931])rivet(g,s*Q(y)+.015*u,y,t*Q(y)+.015*v,a,.017);
}

function wall(g:Geo){
 for(const s of [-1,1]){
  for(const inside of [false,true]){
   const span=(y:number)=>inside?.52+.05*y:.53+.08*y;
   const side=(y:number)=>inside?.62+.06*y:.68+.08*y;
   const sign=inside?-1:1;
   weave(g,(u,y,r)=>[s*(side(y)+sign*r),y,(2*u-1)*span(y)],inside?7:18,inside,s);
   for(const t of [-1,1]){
    weave(g,(u,y,r)=>[s*(.4+(span(y)-.4)*u),y,t*(side(y)+sign*r)],inside?2:3,inside,t);
    weave(g,(u,y,r)=>{
     const d=side(y)-span(y),q=sign*r*.7071;
     return [s*(side(y)-u*d+q),y,t*(span(y)+u*d+q)];
    },inside?2:4,inside,s*t);
   }
  }
  corners(g,s,1);corners(g,s,-1);
  bell(g,false,s);
 }
}
function gate(g:Geo){
 weave(g,(u,y,r)=>[-.8+.8*u,y,r],13,false,.51,true);
 weave(g,(u,y,r)=>[-.8+.8*u,y,-.04-r],6,true,-.42,true);
 bell(g,true,1);
}

// The red pennant is on the -X,+Z diagonal. Its mast is 85 mm from
// the centre of the burner-frame corner. Seat a short forged arm inside
// the two original rails and finish it inside a ferrule around the mast.
// This entire joint shares the original frame transform and colour pass.
function pennantSocket(g:Geo){
 const n=6;
 for(const [d,r,c] of [[.491,.012,0x304153],[.51,.024,0x41586a],[.557,.017,0x3b4955]]){
  const start=g.positions.length/3;
  for(let i=0;i<n;i++){
   const a=tau*i/n,u=cos(a)*r*Math.SQRT1_2;
   const p=vertex(g,-d+u,2.42+sin(a)*r,d+u,c,1+.25*sin(a)-.09*cos(a));
   if(d>.5){
    const q=i+1===n?start:p+1;
    g.indices.push(p-n,p,q-n,q-n,p,q);
   }
  }
 }
 spindle(g,8,()=>[-.56,.56],[
  [2.394,0,0x5e382b],[2.397,.018,0x8e5233],[2.406,.024,0xc97433],
  [2.437,.024,0xd88941],[2.443,.025,0xffca63],[2.45,.019,0xe8ac51],[2.45,0,0x975127],
 ]);
}

// Load-bearing stays keep the authored line and both anchors. A close
// cotton serving and bronze thimbles take the hard square edge off it.
// Only the eight light ties above the burner have a little free bow.
function yoke(g:Geo){
 for(const s of [-1,1])for(const t of [-1,1]){
  spindle(g,8,y=>{
   const w=.62-.12*(y-1.10)/1.32;return [s*w,t*w];
  },[
   [1.099,.032,0x743e2c],[1.148,.034,0xa85130],[1.177,.034,0xcf6842],
   [1.182,.035,0xffc66e],[1.202,.035,0xef9c48],[1.211,.024,0xbe673d],
   [1.258,.026,0xf5c789],[1.276,.025,0xb87745],[1.288,.026,0xf2c27a],
   [1.57,.025,0xe5ad67,1,.18],[1.84,.026,0xf1be77,1,-.11],
   [2.133,.025,0xffd28b,1,.17],[2.236,.024,0xdf9954],
   [2.263,.029,0xac562e],[2.285,.031,0xf2bc68],[2.301,.031,0x9d4330],
   [2.348,.032,0xd45832],[2.361,.032,0xf5b154],[2.386,.028,0x813d2c],
   [2.42,.027,0x463a36],
  ]);
 }
 for(let i=0;i<8;i++){
  const a=tau*i/8,r=i%2?.70710678:.5;
  spindle(g,6,y=>{
   const t=(y-2.42)/.65,d=r+(.6-r)*t-.012*sin(t*Math.PI);
   return [d*cos(a),d*sin(a)];
  },[
   [2.42,.015,0xc98b51],[2.468,.016,0xfdd27f],[2.485,.009,0x975e31],
   [2.67,.0105,0xf5d99b],[2.913,.01,0xffedb1],[3.018,.012,0xd98e49],
   [3.07,.014,0xffcc74],
  ]);
 }
}

// Creator retains RGB16F / RG16F attributes on half-float capable
// devices. readAttribute returns their raw binary16 words there.
function samples(data:unknown){
 if(data instanceof Float32Array)return data;
 if(!(data instanceof Uint16Array))return null;
 const out=new Float32Array(data.length);
 for(let i=0;i<data.length;i++){
  const v=data[i],m=v&1023,e=(v>>10)&31;
  if(e===31)return null;
  out[i]=(v&32768?-1:1)*(e===0?m/16777216:(1024+m)*pow(2,e-25));
 }
 return out;
}

// Keep the real rim, threshold, base, jambs, hinge plates, burner,
// flag and cage, including all their original bevels and cutouts.
// Only the woven chart, the four pendants and the suspension move
// to the profiles above. Reject changes in either layout or shape.
function rebuild(asset:Mesh,part:Part):Geo|null{
 asset.initialize();
 const p=samples(asset.readAttribute(0,gfx.AttributeName.ATTR_POSITION)),
  uv=samples(asset.readAttribute(0,gfx.AttributeName.ATTR_TEX_COORD)),ix=asset.readIndices(0);
 const door=part==='gate',rig=part==='rig',count=rig?663:door?186:972;
 if(!(p instanceof Float32Array)||!(uv instanceof Float32Array)||!ix||
   ix.length!==count||p.length*2!==uv.length*3)return null;
 const g=mesh();
 let panels=0,drops=0,stays=0,bare=0;
 let x0=99,x1=-99,z0=99,z1=-99,y0=99,y1=-99;
 for(let i=0;i<ix.length;i+=3){
  const tri=[ix[i],ix[i+1],ix[i+2]],a=uv[tri[0]*2],b=uv[tri[1]*2],c=uv[tri[2]*2];
  const k=Math.floor(a*16),mapped=max(a,b,c)-min(a,b,c)>.01;
  const yy=[p[3*tri[0]+1],p[3*tri[1]+1],p[3*tri[2]+1]];
  const lo=min(...yy),hi=max(...yy);
  for(const j of tri){
   const x=p[3*j],z=p[3*j+2];x0=min(x0,x);z0=min(z0,z);x1=max(x1,x);z1=max(z1,z);
  }
  y0=min(y0,lo);y1=max(y1,hi);
  if(rig&&(k===1||k===10)){stays++;continue;}
  // Only the opposite +X,-Z prism is bare. Keep the cloth and its own
  // three-sided mast at their exact authored coordinates.
  if(rig&&k===5&&lo>2.41&&hi<2.98&&tri.every(j=>abs(p[3*j]-.56)<.016&&abs(p[3*j+2]+.56)<.016)){
   bare++;continue;
  }
  if(!rig){
   if(mapped&&hi>.003){panels++;continue;}
   if(!mapped&&k>=8&&k<=10){drops++;continue;}
  }
  const first=g.positions.length/3;
  for(const j of tri){
   const x=p[3*j],y=p[3*j+1],z=p[3*j+2],h=clamp((y-1)/.122);
   let colour:number,light=1-.081*x+.068*z;
   if(rig){
    const upper=y>2.423;
    colour=k===14?0xe15034:k===7?0xf5b454:k===6?0xd98a4a:
     upper?(y>2.6?0x6d7976:0x60757a):0x304153;
    if(abs(x)+abs(z)<.28)light*=.93+.135*cos(17*x);
   }else if(k===7&&!mapped){
    colour=tone(0xa45d2f,0xffcf68,clamp(.44+4*(y-lo)));
   }else if(mapped||y<.002){
    colour=y<-.001?0x79422f:0xa76235;
   }else{
    colour=tone(0x72392d,0xb96035,.1+.68*h);
    if(y>1.068)colour=tone(0xa95030,0xe49b5a,h);
    if(k===0&&lo>.998&&hi<1.12)light*=.88;
    if(abs(x)<.71&&abs(z)<.71&&!door)light*=.86;
   }
   vertex(g,x,y,z,colour,light);
  }
  g.indices.push(first,first+1,first+2);
 }
 const bounds=rig?[-.6412,.6412,1.0962,3.072,-.6412,.6412]:
  door?[-.8,0,.01,1.15,-.04,.173]:[-.9364,.9364,-.03,1.12,-.84,.84];
 const measured=[x0,x1,y0,y1,z0,z1];
 if(!measured.every((v,i)=>abs(v-bounds[i])<.002))return null;
 if(panels!==(rig?0:door?4:48)||drops!==(rig?0:door?20:40)||stays!==(rig?104:0))return null;
 if(rig){
  if(bare!==8)return null;
  yoke(g);pennantSocket(g);
 }else if(door)gate(g);else wall(g);
 return g;
}

/** One shared finish, four draws in place of the four original draws.
 * Snapshot AFTER prefab creation, BEFORE boarding. No subtree searches
 * during the ride, so the traveller can never be recoloured. */
export function mountWicker(vehicle:Node){
 const names=['balloon_basket','basket_door_leaf','basket_door_leaf_b','balloon_load_frame'];
 const parts:Part[]=['basket','gate','gate','rig'],list=vehicle.getComponentsInChildren(MeshRenderer);
 const originals:MeshRenderer[]=[],nodes:Node[]=[],meshes:Mesh[]=[];
 let finish:Material|null=null,live=false,dead=false;
 const tint=new Color(248,246,243,255);
 function dispose(){
  if(dead)return;dead=true;
  if(live)for(const r of originals)if(isValid(r,true))r.enabled=true;
  for(const n of nodes)if(isValid(n,true))n.destroy();
  for(const mesh of meshes)mesh.destroy();
  finish?.destroy();finish=null;
 }
 try{
  for(const name of names){
   const r=list.find(m=>m.node.name===name);
   if(!r||!r.enabled||!r.mesh||r.mesh.struct.primitives.length!==1)return null;
   originals.push(r);
  }
  const shapes:Geo[]=[];
  for(let i=0;i<4;i++){
   if(i===2&&originals[2].mesh===originals[1].mesh){shapes.push(shapes[1]);continue;}
   const g=rebuild(originals[i].mesh!,parts[i]);if(!g)return null;
   shapes.push(g);
  }
  finish=new Material();
  finish.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  finish.setProperty('mainColor',tint);
  for(let i=0;i<4;i++){
   const parent=originals[i].node,n=new Node('风铃与藤编');nodes.push(n);
   n.active=false;n.layer=parent.layer;parent.addChild(n);
   const m=shapes[i]===shapes[1]&&i===2?meshes[1]:
    utils.createMesh(shapes[i],undefined,{calculateBounds:true});
   if(!meshes.includes(m))meshes.push(m);
   const r=n.addComponent(MeshRenderer);r.mesh=m;r.setSharedMaterial(finish,0);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  }
  live=true;
  for(const r of originals)r.enabled=false;
  for(const n of nodes)n.active=true;
 }catch(e){
  dispose();console.warn('[BalloonBasket] original wicker retained',String(e));return null;
 }
 function paint(night:boolean,ember:number){
  tint.set((night?209:247)+ember,(night?179:244)+ember,night?183:241,255);
  finish?.setProperty('mainColor',tint);
 }
 return {paint,dispose};
}

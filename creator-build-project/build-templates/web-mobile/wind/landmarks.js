/* Wind landmarks. One world unit per cell, Y up, visitor on the +Z side.
 * Static colours include side light, sky bounce, distance and contact shade.
 * Meshes stay in world space. Only the named motion groups need transforms.
 */
(function(){
'use strict';
const sin=Math.sin, cos=Math.cos, PI=Math.PI, TAU=2*PI;
const rgb=c=>Array.isArray(c)?c:[(c>>16)/255,(c>>8&255)/255,(c&255)/255];
const clamp=x=>Math.max(0,Math.min(1,x));
function mix(a,b,t){a=rgb(a);b=rgb(b);return a.map((x,i)=>x+(b[i]-x)*t);}
const lit=(c,w)=>w<0?mix(c,0x1c2c46,-w):mix(c,0xffedbc,w);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const sub=(a,b)=>add(a,mul(b,-1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>mul(v,1/Math.hypot(...v));
const slide=(p,a,r,y=0)=>[p[0]+r*cos(a),p[1]+y,p[2]+r*sin(a)];
const off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
function atelier(seed){
  const meshes=[];
  let g;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function group(name,motion,pivot,params){
    g={name,positions:[],colors:[],indices:[],doubleSided:true};
    if(motion)Object.assign(g,{motion,pivot},params);
    meshes.push(g);
  }
  function v(a,c){
    const col=rgb(c);
    g.positions.push(a[0],a[1],a[2]);
    g.colors.push(clamp(col[0]),clamp(col[1]),clamp(col[2]),1);
  }
  function tri(a,b,c,ca,cb=ca,cc=ca){
    const n=g.positions.length/3;
    v(a,ca);v(b,cb);v(c,cc);
    g.indices.push(n,n+1,n+2);
  }
  function quad(a,b,c,d,ca,cb=ca,cc=ca,cd=ca){
    const n=g.positions.length/3;
    v(a,ca);v(b,cb);v(c,cc);v(d,cd);
    g.indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  function horizontal(p,w,d,yaw=0){
    const x=[cos(yaw)*w/2,0,sin(yaw)*w/2],z=[-sin(yaw)*d/2,0,cos(yaw)*d/2];
    return [sub(sub(p,x),z),add(sub(p,x),z),add(add(p,x),z),sub(add(p,x),z)];
  }
  function plank(p,w,d,c,yaw=0){
    const a=horizontal(p,w,d,yaw);
    quad(...a,lit(c,.055),lit(c,.08),lit(c,-.045),lit(c,-.09));
  }
  function box(p,w,h,d,c,yaw=0,top=lit(c,.19),bottom=false){
    const low=horizontal(off(p,0,-h/2,0),w,d,yaw),hi=horizontal(off(p,0,h/2,0),w,d,yaw);
    quad(...hi,lit(top,.04),lit(top,.09),top,lit(top,-.05));
    for(let i=0;i<4;i++){
      const j=(i+1)%4, t=i*PI/2-yaw;
      const l=.15*cos(t)-.19+.064*sin(t);
      quad(low[i],low[j],hi[j],hi[i],lit(c,l-.1),lit(c,l-.1),lit(c,l+.05),lit(c,l+.05));
    }
    if(bottom)quad(...low.reverse(),lit(c,-.39));
  }
  // Each profile row is [height, radius, colour, depth radius?, dx?, dz?].
  function lathe(p,profile,n=8,phase=0,cap=true){
    let prev,base;
    for(const [dy,r,c,rz=r,dx=0,dz=0] of profile){
      const ring=[];
      for(let i=0;i<n;i++){
        const a=phase+TAU*i/n;
        ring.push(off(p,dx+r*cos(a),dy,dz+rz*sin(a)));
      }
      if(prev)for(let i=0;i<n;i++){
        const a=phase+TAU*(i+.5)/n,j=(i+1)%n;
        const f=-.18*cos(a)+.07*sin(a)-.07;
        quad(prev[i],ring[i],ring[j],prev[j],lit(base,f-.04),lit(c,f),lit(c,f),lit(base,f-.04));
      }
      prev=ring;base=c;
    }
    if(cap)for(let i=1;i<n-1;i++)tri(prev[0],prev[i+1],prev[i],lit(base,.1),base,lit(base,.12));
    return prev;
  }
  function rod(a,b,r,t,c,n=5,cap=false){
    const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.96?[0,0,1]:[0,1,0])),w=cross(u,axis);
    let prev,tip;
    for(let i=0;i<=n;i++){
      const theta=(i+.5)*TAU/n,d=add(mul(u,cos(theta)),mul(w,sin(theta)));
      const next=add(a,mul(d,r)),end=add(b,mul(d,t));
      if(i){
        const az=i*TAU/n,N=add(mul(u,cos(az)),mul(w,sin(az)));
        const f=.23*N[1]-.14*N[0]+.05*N[2]-.065;
        quad(prev,tip,end,next,lit(c,f-.07),lit(c,f+.04),lit(c,f+.04),lit(c,f-.07));
        if(cap)tri(b,end,tip,lit(c,.19));
      }
      prev=next;tip=end;
    }
  }
  function blob(p,x,y,z,c,n=6,angle=0){
    const lo=[],hi=[],dark=lit(c,-.35),mid=lit(c,-.13),bright=lit(c,.25);
    const top=off(p,-x*.13,y,-z*.08),bot=off(p,0,-y,0);
    for(let i=0;i<n;i++){
      const a=angle+i*TAU/n,r=.89+rand()*.16;
      lo.push(off(p,x*r*cos(a),-y*(.12+.26*rand()),z*r*sin(a)));
      hi.push(off(p,x*r*.78*cos(a+.32),y*(.36+.26*rand()),z*r*.79*sin(a+.32)));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,k=-.12*cos(angle+(i+.5)*TAU/n);
      tri(bot,lo[i],lo[j],dark,lit(mid,k),lit(mid,k));
      quad(lo[i],hi[i],hi[j],lo[j],lit(mid,k),lit(c,k+.06),lit(c,k),lit(mid,k));
      tri(top,hi[j],hi[i],bright,lit(c,k+.06),lit(c,k+.11));
    }
  }
  // Soft-edged contact patches use the adjacent surface colour at their rim.
  function pool(p,x,z,center,edge,n=9,yaw=0,chaos=0){
    const points=[];
    for(let i=0;i<n;i++){
      const a=i*TAU/n,r=1+chaos*(rand()-.5);
      const dx=x*cos(a)*r,dz=z*sin(a)*r;
      points.push(off(p,dx*cos(yaw)-dz*sin(yaw),0,dz*cos(yaw)+dx*sin(yaw)));
    }
    points.forEach((a,i)=>tri(p,points[(i+1)%n],a,center,edge,edge));
  }
  return {meshes,group,rand,tri,quad,plank,box,lathe,rod,blob,pool,horizontal};
}

function buildFalls(){
  const {meshes,group,rand,tri,quad,plank,box,lathe,rod,blob,pool,horizontal}=atelier(76218);
  // One broad shelf of water-worn rock. The far lip follows the bank and the
  // near end rolls down beyond the viewer instead of stopping at the last row.
  group('falls_floor');
  const grit=Array.from({length:110},rand);
  function stone(x,z,jitter=0){
    const edge=Math.max(Math.abs(x)-2,Math.abs(z)-2);
    const wet=clamp((x-1.1+cos(z*2)*.52+.27*sin(z*.6))*.39);
    const temper=.038*sin(1.29*x+z*.8)+jitter;
    const c=lit(mix(0x8da7a5,0x508c95,wet),temper-Math.max(0,edge)*.045);
    const moss=clamp((Math.abs(x)+.38*sin(2.31*z+.84*x)-3.31)*.53);
    return mix(lit(c,.018*(2-x)+.048*sin(z*.77+x*.51)),0x698965,moss*.69);
  }
  const across=22,along=26;
  const shelf=Array.from({length:along+1},(_,j)=>Array.from({length:across+1},(_,i)=>{
    const k=(j*23+i)%grit.length;
    const x=(i-11)*.5+.118*sin(i*1.8+j*2.44)+.11*(grit[k]-.5);
    const z=-4.79+.501*j+.095*cos(x*3.3+j*2.6)+.117*sin(.97*x+.64*j);
    const bank=clamp((z-5.88)*.55)+clamp((Math.abs(x)-4.97)*1.33);
    const y=-bank*(.13+.087*cos(x*3+.84*z));
    return {p:[x,y,z],c:stone(x,z,(grit[(k+37)%110]-.5)*.093)};
  }));
  function stratum(a,b){
    let p=a.p,q=b.p,t=a.c,u=b.c;
    for(const [drop,width,color] of [[.07,1.005,0x829586],[.27,.992,0x456575],[.46,1.01,0x58747a],[1.9,1.046,0x244859]]){
      const project=([x,y,z])=>[x*width,y-drop,z*width];
      const P=project(a.p),Q=project(b.p);
      quad(p,q,Q,P,t,u,lit(color,-.064*cos(q[0])),lit(color,.061*sin(p[2])));
      p=P;q=Q;t=u=color;
    }
  }
  for(let j=0;j<along;j++)for(let i=0;i<across;i++){
    const a=shelf[j][i],b=shelf[j+1][i],c=shelf[j+1][i+1],d=shelf[j][i+1];
    quad(a.p,b.p,c.p,d.p,a.c,b.c,c.c,d.c);
    if(!i)stratum(a,b);if(i===across-1)stratum(c,d);
    if(!j)stratum(d,a);if(j===along-1)stratum(b,c);
  }
  // Small tapering veins in the schist. They branch, peter out and never
  // cross a seat or trace a second, regular grid over the ledge.
  const veins=[
    [[-4.3,-2.81],[-3.39,-2.38],[-2.68,-2.41],[-1.47,-1.48],[-1.3,-1.08]],
    [[-2.68,-2.41],[-2.48,-2.87],[-1.52,-3.54],[-1.27,-4.13]],
    [[4.32,-1.27],[3.55,-1.68],[2.81,-1.57],[2.54,-1.74],[1.58,-1.94],[1.34,-2.33]],
    [[-3.95,.38],[-3.16,.61],[-2.53,.52],[-1.49,.85],[-1.17,1.47]],
    [[4.11,2.5],[3.22,2.39],[2.43,1.84],[1.77,1.5],[.64,1.56]],
    [[2.43,1.84],[2.47,2.93],[2.14,3.6],[1.73,3.81]],
    [[-3.55,5.78],[-3.21,4.8],[-2.04,4.17],[-1.26,4.1],[-.2,3.61],[.35,3.64]]
  ];
  for(const line of veins){
    let prev;
    line.forEach(([x,z],i)=>{
      const w=.031*sin(i*PI/(line.length-1)),c=stone(x,z);
      const points=[[x-w,.003,z+w],[x,.003,z],[x+w,.003,z-w]];
      if(prev)for(let k=0;k<2;k++){
        const tone=k?-.22:.13;
        quad(prev.points[k],points[k],points[k+1],prev.points[k+1],prev.c,c,lit(c,tone),lit(prev.c,tone));
      }
      prev={points,c};
    });
  }
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      const x=side*(3.64+rand()*.88),z=-4.2+rand()*8.7;
      const c=side===1?0x9fd6ce:0xc3c8ad;
      tri([x,.005,z],[x+.19,.005,z-.016],[x+.05,.005,z+.032],c,lit(c,.16),lit(c,-.1));
    }
    // Low cushions of fern and slick stone are rooted outside the path.
    for(let j=0;j<5;j++){
      const x=side*(3.77-j*.284+.15*cos(j)),z=4.19+j*.421+.17*sin(x);
      const k=.36+.205*grit[j+8],dark=side<0?0x487763:0x246561;
      lathe([x,-.11,z],[[0,k,dark,k*.84],[.16,k*.86,0x546f73,k*.61],[.23,k*.58,0x7e995c,k*.42]],8,j);
      for(let i=0;i<8;i++)frond([x,.104,z],2.4*i+j,k*(.53+.64*grit[j*8+i]),k*(.24+.51*grit[i]),.082,mix(dark,0xa8c35f,i*.086));
    }
  }
  // Shallow runnels seen between the wet rocks below the rope rail.
  for(const [x,z,w,d] of [[1.32,4.35,.86,.24],[1.93,4.94,.52,.18],[-1.72,5.16,.59,.21]]){
    const p=[x,.005,z],edge=stone(x,z);
    let last;
    for(let i=0;i<=19;i++){
      const a=TAU*i/19,m=1+.17*sin(3*a+x)+.08*cos(7*a-z);
      const q=off(p,w*m*cos(a),0,d*m*sin(a)-.115*cos(a));
      if(i)tri(p,last,q,0x75aaa8,edge,edge);
      last=q;
    }
    for(let i=0;i<3;i++){
      const k=.27*i-.46;
      tri(off(p,k*w,.002,-k*.19),off(p,(k+.29)*w,.002,-k*.19-.024),off(p,(k+.045)*w,.002,-k*.19+.014),0xa6ddda,0x84bcbc,0xbadbd4);
    }
  }

  // Mossy basalt flanks. The sun strikes only the ledges, leaving a broad
  // blue-violet crevice visible between the two shelves.
  group('falls_gorge');
  quad([-9,-2.52,-13],[-9,-2.52,-3],[9,-2.52,-3],[9,-2.52,-13],0x477c8b,0x195466,0x154960,0x578a9b);
  function crag(x,z,rx,rz,y,green,base,offset){
    const rings=[[],[],[],[],[],[]],n=7;
    for(let i=0;i<n;i++){
      const a=i*TAU/n+.13,r=.9+.19*rand(),u=r*rx*cos(a),v=r*rz*sin(a);
      const ridge=sin(2*a+x)+.54*cos(3*a-z);
      const h=y+(.5-rand())*.29+.136*ridge;
      // The rain cuts further into the soft stone under the moss. Keep the
      // bottom flared so that each buttress continues below the pool.
      const bend=.89+rand()*.11,drop=.09+.18*(.5+.5*sin(3*a+x+z));
      const point=(s,Y,t)=>[x+u*s-offset*t,Y,z+v*s];
      rings[0].push(point(1.07,-2.58,0));
      rings[1].push(point(bend+.106,h*.36-1.02+.11*ridge,.18));
      rings[2].push(point(bend-.052,h*.71-.634+.078*ridge,.64));
      rings[3].push(point(1-.055*ridge,h-drop-.094,1));
      rings[4].push(point(1.016-.044*ridge,h-.063,1));
      rings[5].push(point(.77+.076*ridge,h+.081,1));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=(i+.5)*TAU/n+.13,f=-.175*cos(a)-.06*rand();
      const damp=mix(base,0x377886,.38),cap=lit(green,f+.084);
      const tint=[lit(damp,-.58),lit(damp,f-.24),lit(base,f-.16),
        lit(base,.056+f),lit(mix(green,damp,.24),f-.24),cap];
      for(let k=1;k<rings.length;k++){
        const lo=rings[k-1],hi=rings[k],b=tint[k-1],c=tint[k];
        quad(lo[i],hi[i],hi[j],lo[j],b,c,lit(c,-.062),lit(b,-.034));
      }
      tri([x-offset,y+.146,z],rings[5][j],rings[5][i],lit(green,.16),lit(cap,.062),cap);
    }
  }
  // The narrow rounded lip is recessed behind the falling sheet.
  crag(-.35,-11.8,3.35,1.55,2.9,0x90b07e,0x699394,.11);
  const banks=[
    [-6.2,-10.9,2.6,2.52,4.15,0x719879,0x688491],[-3.77,-10.1,1.59,1.16,3.56,0x90b86c,0x60818b],
    [-3.41,-8.96,.94,1.27,2.7,0x84a55c,0x486b77],[-4.78,-8.41,1.91,1.26,2.25,0x68945f,0x365d6e],
    [-3.51,-7.58,.89,.99,1.43,0x81a15c,0x45646e],[-5.32,-6.68,1.77,1.71,1.15,0x608d51,0x304d5e],
    [-3.27,-6.55,.95,.89,.3,0x91ab64,0x355a65],[-7.36,-6.43,2.15,2.5,1.61,0x488357,0x375267],
    [4.82,-11.5,2.86,2.43,3.83,0x6d9983,0x617a94],[3.45,-10.45,1.45,1.78,3.24,0x70a168,0x4a7088],
    [2.37,-9.5,.92,.98,2.39,0x517d61,0x36596e],[4.32,-8.58,1.36,1.62,2.65,0x58845c,0x34526a],
    [3.57,-7.87,1.17,.94,1.29,0x668f59,0x294d65],[5.51,-7.03,1.95,1.5,1.84,0x426e58,0x28455d],
    [4.06,-6.68,1.2,.8,.63,0x547f5a,0x324e64],[6.91,-5.9,2.1,2.04,.88,0x568960,0x314e60]
  ];
  banks.forEach(b=>crag(...b,(rand()-.5)*.46));
  // A broken sill supports the feeder streams. Keep the clefts open at the lip.
  for(const [x,z,r,h] of [[-2.36,-11.14,.47,3.82],[-1.56,-10.96,.159,3.55],[.32,-11.19,.22,3.63],[1.69,-10.98,.54,3.88],[.88,-12.69,.69,3.68]]){
    lathe([x,h,z],[[-1.71,1.28*r,0x376277,.83],[-.23,r,0x568085,.62],[-.14,.91*r,0x557963,.55],[-.044,.87*r,0x91b675,.51],[0,.56*r,0xa6be77,.29,-.14*r]],7,x);
  }
  // Root the little side chute in the rock, below and to either side of
  // its existing lip. The two shoulders open out towards the plunge pool.
  for(const [x,y,z,w,d,dx] of [[2.14,2.38,-8.98,.56,.61,.11],[1.655,2.507,-9.03,.202,.459,-.048],
    [2.54,2.74,-8.94,.29,.61,.097],[2.86,1.18,-8.07,.387,.44,.22],[-2.86,1.89,-8.18,.348,.52,-.18]]){
    lathe([x,y,z],[[-2.58-y,w*1.36,0x22485d,d*1.19,dx],
      [-1.13,w*.82,0x356278,d*.81,dx],[-.38,w,0x436e75,d],
      [-.16,w*.94,0x4d8169,d*.96],[0,w*.61,0x89a763,d*.72,-.057]],7,x);
  }
  // One submerged basin. Shade the whitewater into the river on a single
  // connected surface, including the side channels exposed by the orbit.
  const ripple=Array.from({length:12},rand);
  function basin(x,z,t){
    const d=z+8.17+.15*sin(x*2.4)+.08*cos(z+x);
    const light=Math.exp(-.124*(x+.36)**2-.42*d*d);
    const right=Math.exp(-1.31*(x-1.86)**2-1.84*(z+7.14)**2);
    const deep=mix(0x1c536a,0x32818a,.48+.28*sin(x*.86+z*.53)+.14*cos(3*d+t));
    const jade=mix(deep,0x55b6b3,clamp(light*1.46+.6*right));
    return [[x,-1.606,z],mix(jade,0xb5ebe0,clamp(.69*light*light+.22*right))];
  }
  let back;
  for(let j=0;j<12;j++){
    const z=[-13,-10.72,-9.34,-8.81,-8.33,-7.86,-7.36,-6.91,-6.37,-5.71,-4.71,-3][j];
    const row=[-9,-5,-3.4,-2.71,-1.87,-1.09,-.34,.41,1.24,1.91,2.54,3.33,5,9].map(x=>basin(x,z,ripple[j]));
    if(back)for(let i=1;i<row.length;i++){
      const a=back[i-1],b=row[i-1],c=row[i],d=back[i];
      quad(a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1]);
    }
    back=row;
  }
  for(const [x,z,r] of [[-1.05,-8.13,1.53],[1.23,-8.01,1.08],[1.89,-7.07,.49]]){
    const curl=(u,v)=>{
      const a=.21+u*2.53,k=r+.074*sin(u*8)+(v-.5)*(.018+.086*sin(PI*u));
      return [x+k*cos(a),-1.557,z+.54*k*sin(a)];
    };
    for(let i=0;i<11;i++)if(i!==3&&i!==9){
      const a=i/11,b=(i+1)/11;
      quad(curl(a,0),curl(b,0),curl(b,1),curl(a,1),0x82d1ca,0xb9ede1,0xd6f6e8,0xa2ded4);
    }
  }
  for(let i=0;i<18;i++){
    const x=-3+rand()*6,z=-8.7+rand()*3.83,w=.12+.67*rand();
    tri([x,-1.585,z],[x+w,-1.585,z-.055],[x+.17,-1.585,z+.045],0x50a6aa,0x9bd8ce,0x76c3bc);
  }
  // Split ribbons share a lip, diverge in the air and flare in the pool.
  // Nonlinear Z displacement keeps water legible even near top-down play.
  group('falls_cataract');
  // Share the crest of each fold and the midribs of the leaves. No new
  // material or moving group is needed for these small curved surfaces.
  function point(g,p,c){
    const i=g.positions.length/3;
    g.positions.push(...p);g.colors.push(...rgb(c),1);
    return i;
  }
  const curtain=meshes[meshes.length-1];
  const streams=[
    {x:-.62,w:1.76,top:3.38,drift:-.19,z:-10.65,deep:0x4a9da7},
    {x:.78,w:.76,top:3.29,drift:.26,z:-10.61,deep:0x46869a},
    {x:-1.8,w:.37,top:3.32,drift:-.31,z:-10.68,deep:0x64a5ae},
    {x:2.05,w:.38,top:2.61,drift:-.18,z:-9.69,deep:0x5a97aa,lip:1.34}
  ];
  function water(s,t,u,front=0){
    const spread=.99-.14*sin(PI*t)+.2*t*t;
    return [s.x+u*s.w*spread+s.drift*t+.039*sin(8*u+3*t),
      s.top-(s.top+1.69)*t*t+.04*cos(9*u)*t+.071*sin(6*u+3*s.x)*(1-t)**3,
      s.z+2.43*t+.11*sin(4*t)+.083*cos(11*u+2*t)+front+(s.lip||0)*(1-t)**1.43];
  }
  for(const s of streams){
    const n=s.w>1?8:s.w>.5?5:3;
    if(!s.lip){
      // Reuse every vertex of the curved lip, including the interior scallops.
      const feed=u=>[s.x+u*s.w*1.09-.117,s.top+.04*cos(4*u),-12.49+.17*sin(4*u+s.x)];
      const seal=(a,b,c=0x3c7f88)=>quad(a,b,[b[0],2.68,b[2]],[a[0],2.68,a[2]],0x3c7f88,c,0x345e74,0x29566c);
      for(let k=0;k<n;k++){
        const u=k/n-.5,v=(k+1)/n-.5;
        quad(feed(u),water(s,0,u),water(s,0,v),feed(v),0x3c7f88,0x5099a0,0x5099a0,0x3c7f88);
        seal(feed(u),feed(v));
      }
      for(const e of [-.5,.5])seal(feed(e),water(s,0,e),0x5099a0);
    }
    if(s.lip){
      // A lower stream runs across the moss shelf before dropping. Its
      // folded lip and tracer relief share the same profile and pool exit.
      const p=[s.x,s.top-.17,s.z+.69];
      lathe(p,[[-.57,.53,0x396478,.71],[-.072,.58,0x48737a,.76],[.045,.51,0x70905d,.72]],9,.47);
      const bank=(u,t)=>[s.x+u*(s.w+.14*t)+.13*t,s.top+.076*t,s.z+.96-2.27*t];
      for(let k=0;k<n;k++){
        const u=k/n-.5,v=(k+1)/n-.5;
        quad(bank(u,1),bank(u,0),bank(v,0),bank(v,1),0x407d86,0x69b8b9,0x63b3b2,0x468a95);
        quad(bank(u,0),water(s,0,u),water(s,0,v),bank(v,0),0x69b8b9,0x76c1c2,0x76c1c2,0x63b3b2);
      }
    }
    // A single colour at every shared edge. Light spreads over the lip,
    // gathers in thin folds, then opens out into pool spray. Retain the
    // original seed sequence for the drifting mist and the forest.
    const flow=Array.from({length:n},rand);
    const crest=s.lip?0x76c1c2:0x5099a0;
    const bands=[[0,crest,crest],[.112,0x68afb7,0xbce3da],[.21,0x93cfd3,0xe5f8e9],
      [.29,0x75bfca,0xc8ece2],[.35,0x67b4c2,0xb3e2df],[.47,s.deep,0xa6dcda],
      [.63,s.deep,0xb1e4df],[.76,0x60abb7,0xa9e1df],[.89,0x75c2cb,0xc7eee3],
      [.949,0xa4dcd8,0xe1f4ea],[1,0xb9e3de,0xeff9eb]];
    let prev;
    for(const [t,shade,sun] of bands){
      const row=[],count=t?2*n:n;
      for(let j=0;j<=count;j++){
        const u=j/count-.5,f=(u+.5)*(n-1),i=Math.floor(f);
        const grain=flow[i]+((flow[i+1]??flow[i])-flow[i])*(f-i);
        const phase=TAU*u*n*.64+.83*sin(4*t+s.x)+s.x;
        const fold=.177*cos(phase)+.083*sin(phase*.53-3.7*t);
        const light=clamp(.285+.39*grain+fold+.139*sin(PI*j/count));
        row.push(point(curtain,water(s,t,u),mix(shade,sun,light)));
      }
      if(prev)for(let j=1;j<prev.length;j++){
        const a=prev[j-1],b=prev[j];
        if(prev.length===row.length)curtain.indices.push(a,row[j-1],row[j],a,row[j],b);
        else{
          // Each of the original feeder edges still shares one complete
          // edge with the sheet. Split only below this contact line.
          const k=2*j;
          curtain.indices.push(a,row[k-2],row[k-1],a,row[k-1],b,b,row[k-1],row[k]);
        }
      }
      prev=row;
    }
  }
  // Shallow tracer relief slides down the face. Translation is small so
  // strands stay over the curved sheet throughout a cycle.
  for(let layer=0;layer<2;layer++){
    group('falls_flow_'+layer,'flow',[0,0,0],{axis:[0,-.88,.46],amplitude:.12,period:1.45+layer*.52,phase:layer*.5});
    for(const s of streams)for(let i=0;i<(s.w>1?8:3);i++){
      const u=rand()*.83-.415,t=.26+rand()*.54,w=(.024+.043*rand())/s.w;
      const span=.11+rand()*.065,bulge=.44*w,at=t+span*.44;
      const a=water(s,t,u,.105),b=water(s,t+span,u,.11);
      const rim=mix(s.deep,0xbce5de,.62);
      quad(a,water(s,at,u-bulge,.116),b,water(s,at,u+bulge,.123),
        rim,0xe4f7ed,0x9fd8d6,0xc7ebe1);
    }
  }
  for(let layer=0;layer<2;layer++){
    group('falls_mist_'+layer,'mist',[0,-.85,-7.92],{axis:[layer?-.87:.87,.42,.2],amplitude:.17+layer*.04,period:5.94+layer*2.36,phase:layer*.38});
    for(let i=0;i<8;i++){
      // Breakers sit in the plunge pool, clustered at each impact point.
      const x=[-2.26,-1.64,-1.23,-.75,-.24,.81,1.22,1.82][i]+.17*rand();
      const y=-1.577+.04*layer+rand()*.052,z=(i===7?-7.47:-8.42)+.34*layer+.33*rand();
      blob([x,y,z],.245+rand()*.367,.182+rand()*.209,.263+rand()*.214,layer?0x8ed6d1:0xc2eee4,5,i*.32);
      const h=-1.18+rand()*.41;
      tri([x,h,z],[x+.031,h+.117,z-.01],[x+.064,h+.031,z+.04],0xc6eee7,0xffffff,0xb8ebed);
    }
  }
  // Basalt parapet with slack braided ropes. In the central opening the rail
  // is kept deliberately low so it never divides the falls into two scenes.
  group('falls_rail');
  function post(x,z,h){
    box([x,.09,z],.32,.18,.32,0x697d79);
    box([x,h*.5+.06,z],.205,h-.08,.205,0x576f71);
    box([x,h-.02,z],.275,.085,.275,0xa7b0a0);
    box([x,h+.044,z],.21,.05,.21,0x7d968a);
  }
  for(const side of [-1,1]){
    for(const z of [-4.25,-1.94,.47,2.88])post(4.35*side,z,.86);
    for(const h of [.39,.695])box([4.35*side,h,-.68],.095,.105,7.12,0x765b45);
    box([side*4.39,.06,-.68],.42,.12,7.65,0x7b8e83);
    box([side*4.01,.1,-4.24],.74,.2,.36,0x69817d);
  }
  const hooks=[-3.39,-1.11,1.13,3.39];
  post(hooks[1],-4.21,.61);post(hooks[2],-4.21,.61);
  for(let i=1;i<hooks.length;i++){
    let last;
    for(let j=0;j<=5;j++){
      const u=j/5,x=hooks[i-1]*(1-u)+hooks[i]*u,at=[x,.49-.134*sin(PI*u),-4.205+.036*sin(PI*u)];
      if(last)rod(last,at,.033,.033,0xb99463,3);
      last=at;
    }
  }
  function lantern(x,z){
    pool([x,.008,z+.055],.64,.31,0x536e73,0x899d96,8,.04,.13);
    lathe([x,0,z],[[.015,.41,0x54706e],[.165,.37,0x96a697],[.205,.245,0x748e84],[.64,.193,0x627776],[.72,.36,0xa4b09f]],6,.52);
    lathe([x,0,z],[[.72,.258,0xed9848],[.86,.248,0xffcd61],[1.12,.224,0xffefae]],6,.52);
    for(let i=0;i<6;i++){
      const a=i*PI/3+.52,p=slide([x,.71,z],a,.254);
      rod(p,slide([x,1.14,z],a,.235),.025,.027,0x6f5238,4);
    }
    lathe([x,0,z],[[1.105,.27,0x405959],[1.135,.46,0x355257],[1.21,.462,0x708879],[1.335,.168,0x95a484],[1.41,.092,0x83947b]],6,.52);
    blob([x,1.448,z],.092,.117,.092,0xc49551,5);
    // Narrow lit inlay on the stone pedestal.
    quad([x-.03,.31,z+.203],[x+.03,.31,z+.203],[x+.025,.55,z+.202],[x-.025,.55,z+.202],0x66534a,0x765641,0xd8a65f,0xdcb774);
  }
  lantern(-3.39,-4.21);lantern(3.39,-4.21);

  group('falls_rainforest');
  for(const [x,y,z,r] of [
    [-4.44,3.7,-10.09,.9],[-5.71,4.2,-10.34,1.23],[-3.01,3.64,-10.61,.68],
    [4.49,3.94,-10.95,1.1],[6.34,3.8,-10.31,1.5],[3.52,3.43,-10.73,.8],
    [-5.39,2.47,-8.37,1.07],[-4.35,2.19,-8.59,.86],[4.75,2.64,-8.42,.92],
    [5.29,1.93,-6.45,.96],[-6.58,1.52,-6.52,1.82]
  ]){
    blob([x,y+.34*r,z],r,.64*r,r*.79,x<0?0x578960:0x407467,6,rand());
    blob([x-.39*r,y+.61*r,z+.12],r*.65,r*.51,r*.64,x<0?0x82ab63:0x629268,5,rand());
  }
  // Rounded fern blades curl back towards the ledge. Lower both sides
  // of the raised vein, so the side view reads as a leaf rather than a
  // stack of disconnected green triangles.
  function frond(p,a,len,h,w,color){
    const g=meshes[meshes.length-1],roll=sin(3*a+p[2]),bow=.17*roll;
    const spine=t=>slide(p,a+bow*t,len*t,h*(.502*t+(.484+.057*roll)*sin(PI*t*.96)));
    const root=point(g,p,lit(color,-.36));
    let prev;
    for(const [t,s] of [[.28,.593],[.65,1],[.912,.596]]){
      const q=spine(t),angle=a+bow*t*1.55,width=w*s;
      const l=slide(q,angle+PI/2,width,-width*(.33+.133*roll));
      const r=slide(q,angle-PI/2,width,-width*(.32-.116*roll));
      const side=.117*cos(angle),glow=.115-.133*cos(PI*t);
      const k=point(g,l,lit(color,glow-.15+side));
      point(g,q,lit(color,glow+.059));
      point(g,r,lit(color,glow-.197-side));
      if(prev===undefined)g.indices.push(root,k,k+1,root,k+1,k+2);
      else for(let j=0;j<2;j++){
        const b=prev+j,c=k+j;
        g.indices.push(b,c,c+1,b,c+1,b+1);
      }
      prev=k;
    }
    const tip=point(g,spine(1),lit(color,.12));
    g.indices.push(prev,tip,prev+1,prev+1,tip,prev+2);
  }
  // Low moss at the rail uses the original five clumps as anchor points.
  // Interpolate a second row of lobes instead of leaving hard pentagons.
  function cushion(p,angle,color){
    const g=meshes[meshes.length-1],base=g.positions.length/3;
    const lumps=Array.from({length:5},()=>[rand()-.5,rand()-.5,rand()-.5]);
    for(const [k,y,r] of [[0,-.29,.89],[1,.013,1],[2,.185,.72]]){
      for(let j=0;j<10;j++){
        const a=j*PI/5+angle,d=lumps[j>>1],e=lumps[(1+(j>>1))%5];
        const f=j%2 ? .5 : 0,warp=r*(1+.169*(d[0]+f*(e[0]-d[0])));
        const q=off(p,.52*warp*cos(a),y+.091*(d[k]+f*(e[k]-d[k])),.82*warp*sin(a));
        point(g,q,lit(color,-.39+.24*k-.095*cos(a)+.035*sin(3*a)));
        if(k){
          const b=base+10*k+j,c=base+10*k+(j+1)%10;
          g.indices.push(b-10,b,c,b-10,c,c-10);
        }
      }
    }
    const tip=point(g,off(p,-.067,.286,-.094),lit(color,.211));
    const foot=point(g,off(p,0,-.38,0),lit(color,-.48));
    for(let j=0;j<10;j++){
      const k=(j+1)%10;
      g.indices.push(base+20+j,tip,base+20+k,base+j,base+k,foot);
    }
  }
  function rosette(p,r,shade,count,flower){
    const spin=rand()*3;
    for(let i=0;i<count;i++){
      const a=spin+2.39*i,u=(i+.42)/count;
      frond(p,a,r*(1.09-.64*u),r*(.33+u*1.17),r*(.13+.07*rand()),mix(shade,0xaabe54,u*.65));
    }
    if(flower){
      const end=off(p,.07*r,.95*r,0);
      rod(p,end,.019*r,.012*r,0x769550,3);
      for(let i=0;i<5;i++){
        const q=slide(end,i*2.4,.07*r,i*.054*r);
        tri(off(q,-.07*r,0,.02),off(q,.07*r,.02,.02),off(q,.045*r,.17*r,0),0xfc7650,0xfa9c4f,0xffda74);
      }
    }
  }
  for(let i=0;i<18;i++){
    const side=i%2?1:-1,x=side*(4.85+.25*rand()),z=-4.28+Math.floor(i/2)*1.13+.31*rand(),r=.58+.21*rand();
    cushion([x,.08,z],i,side<0?0x53805a:0x396b57);
    rosette([x,.18,z],r,side<0?0x237265:0x1c6159,8,i%5===0);
  }
  for(const [x,y,z,r] of [[-3.29,1.42,-7.54,1.13],[-3.48,.42,-6.65,1.28],[-4.41,1.1,-6.38,1.04],[3.85,.73,-6.47,1.25],[3.64,1.34,-7.91,.94],[-2.85,2.68,-9.34,.81]]){
    // Short moss beds socket the exposed leaf fans into the uneven ledges.
    lathe([x,y,z],[[-.67,.48*r,0x365960],[-.096,.37*r,0x426a55],[.032,.23*r,0x618556]],6,z);
    rosette([x,y,z],r,0x285f53,9,false);
  }
  // Front framing is low, and all stems are outside the playable square.
  for(let i=0;i<2;i++){
    const side=i?1:-1;
    group('falls_breeze_'+i,'sway',[side*4.54,.08,3.89],{axis:[0,0,1],amplitude:.028,period:4.87+i*.42,phase:.36*i});
    rosette([side*4.54,.08,3.89],.88,0x155c51,10,true);
    rosette([side*4.21,.03,4.76],.84,0x357361,8,false);
  }
  return meshes;
}

function buildSummit(){
  const {meshes,group,rand,tri,quad,plank,box,lathe,rod,blob,pool,horizontal}=atelier(51649);
  group('summit_floor');
  // Quarter-sawn cedar runs towards the window. Grain follows each board
  // around its knots and stops at the staggered scarf joints. All playable
  // centres remain on the dressed face, including the seams by the rug.
  box([0,-.224,.89],13,.38,14.82,0x603731,0,0x926147);
  function timber(x,z,grain){
    const outside=Math.max(Math.abs(x)-2.7,Math.abs(z)-2.9,0);
    const stripe=clamp(1-Math.abs(x+2.25-.44*z)*.8);
    const sunlight=clamp(.65+.21*cos(x*.78+z*.36)-.13*z-.16*outside);
    return lit(mix(0xb57854,0xe5b47b,sunlight),grain-.045*outside+.065*stripe);
  }
  const grain=Array.from({length:156},()=>[rand(),rand()]);
  const edges=[-6.5,-5.73,-5.08,-4.44,-3.68,-3.18,-2.49,-1.77,-1.19,-.48,.24,.86,1.57,2.23,2.82,3.51,4.28,5.07,5.8,6.5];
  const joints=[[-2.68,2.38],[-1.44,3.23],[-.62,4.33],[-2.38,1.61],[-1.26,4.76]];
  for(let i=1;i<edges.length;i++){
    const x0=edges[i-1],x1=edges[i],width=x1-x0;
    const ends=[-6.52,...joints[(i+1)%5],8.3];
    for(let k=1;k<ends.length;k++){
      const z0=ends[k-1],z1=ends[k],id=3*i+k;
      const [phase,fiber]=grain[id],knot=z0+(.23+.48*phase)*(z1-z0);
      const tone=(phase-.5)*.109,stain=(fiber-.5)*.067;
      const sections=[z0,z0+.024,z0+(knot-z0)*.46,knot-.36,knot,knot+.41,knot+(z1-knot)*.57,z1-.023,z1];
      let prev;
      for(let j=0;j<sections.length;j++){
        const z=sections[j],t=(z-z0)/(z1-z0);
        const bow=.04*sin(3.81*t+i)+.036*cos(z*.86-i)+.08*Math.exp(-8*(z-knot)**2);
        const line=.313+.32*fiber+bow;
        const bands=[0,.027,.18+bow*.52,line-.037,line,line+.031,.852+bow*.25,.976,1];
        const lights=[-.164,.083,.013,stain,-.069,.044,stain,-.019,-.18];
        const row=bands.map((v,h)=>{
          const x=x0+width*v,end=!j||j===sections.length-1;
          const depth=(end||!h||h===bands.length-1)?-.014:0;
          const f=end?-.14:lights[h]+.022*cos(i+z+h*.48);
          return {p:[x,depth,z],c:lit(timber(x,z,tone),f)};
        });
        if(prev)for(let m=1;m<row.length;m++){
          const a=prev[m-1],b=row[m-1],c=row[m],d=prev[m];
          quad(a.p,b.p,c.p,d.p,a.c,b.c,c.c,d.c);
        }
        prev=row;
      }
    }
  }
  for(const side of [-1,1]){
    box([side*5.74,.075,-.52],1.35,.15,11.4,0x734238,0,0x9d6847);
    box([side*5.085,.072,-.52],.078,.17,11.5,0x54312a);
    // Narrow dark floorboards continue past the raised seating ledge.
    for(let i=0;i<11;i++)plank([side*5.75,.155,i-5.5],1.28,.973,0xb48356);
  }

  group('summit_peaks');
  // The near mountains belong to the view through the window; the renderer
  // supplies the sky. Snow lines are folded into the rock, not flat cutouts.
  function mountain(x,z,h,w,depth,cold,warm,snow){
    const peak=[x,h,z],foot=[],ice=[];
    const n=10;
    for(let i=0;i<n;i++){
      const a=i*TAU/n, r=.89+.19*rand();
      const base=[x+cos(a)*w*r,-.66,z+depth*sin(a)*r];
      foot.push(base);
      const t=.24+.14*rand()+(i%2?.135:0);
      ice.push(add(peak,mul(sub(base,peak),t)));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,f=clamp(.42-.53*cos(TAU*(i+.5)/n)+.08*(i%2));
      const ridge=mix(cold,warm,f),shadow=mix(0x94aaca,0xffedda,f);
      const a=ice[i],b=ice[j],u=foot[i],v=foot[j];
      if(snow){
        tri(peak,b,a,mix(shadow,0xfff7e5,.42),shadow,lit(shadow,.1));
        quad(a,b,v,u,lit(ridge,.15),ridge,mix(ridge,0x95b0ba,.62),mix(ridge,0x83a5b3,.5));
      }else tri(peak,v,u,lit(ridge,.1),ridge,lit(ridge,-.11));
    }
  }
  mountain(-4.51,-11.62,2.34,3.79,1.13,0x8894b3,0xe7b7ac,true);
  mountain(3.96,-11.41,2.67,3.84,1.12,0x858fad,0xe6b6a3,true);
  mountain(.15,-10.72,3.08,4.17,1.85,0x657e9c,0xe2af9a,true);
  mountain(-3.48,-9.42,1.22,4.36,.98,0x617e98,0xb4908d,false);
  mountain(4.82,-9.73,1.51,4.54,1.03,0x607b93,0xb59496,false);
  quad([-8,-.14,-10.4],[-8,-.14,-5.82],[8,-.14,-5.82],[8,-.14,-10.4],0xd1c4ba,0x839caa,0x829fa4,0xb8b7ba);
  for(let row=0;row<2;row++){
    let prev;
    for(let i=0;i<=17;i++){
      const x=-7.75+i*.92,z=-8.56+row*.93+rand()*.14;
      const h=.22+.43*sin(.72*x+row*2.3)+.19*rand()+.21*Math.abs(x)-row*.21;
      const p=[x,h,z],color=row?0x4f727b:0x7e929e;
      if(prev)quad([prev[0],-.46,prev[2]],prev,p,[x,-.46,z],lit(color,-.2),lit(color,.08),color,lit(color,-.16));
      prev=p;
      if(Math.abs(x)>1.12){
        const height=.26+.39*rand();
        for(let j=0;j<2;j++){
          const radius=(.35-.09*j)*height;
          const crown=off(p,0,height*(.66+.34*j),0);
          const base=off(p,0,height*(-.075+.34*j),0);
          tri(off(base,-radius,0,0),off(base,0,.04,radius),crown,lit(color,.13),color,lit(color,.12));
          tri(off(base,0,.04,radius),off(base,radius,0,0),crown,lit(color,-.19),lit(color,-.08),color);
        }
      }
    }
  }

  group('summit_cedar_frame');
  const cedar=0x995536,dark=0x663a30,ebony=0x402d2b,gold=0xd8a35c,brass=0xb8874d;
  // Solid lower wall, long open picture window, and two paper screens.
  box([0,.244,-6.03],12.85,.49,.28,0x714136);
  box([0,.495,-5.99],12.86,.134,.49,0x8a4b34,0,0xc68750);
  box([0,.117,-5.832],12.82,.155,.108,dark);
  for(let i=-6;i<=6;i++)box([i*.52,.3,-5.867],.043,.28,.053,0xac6b43);
  for(const side of [-1,1]){
    const a=side>0?3.72:-6.32,b=a+2.6,z=-6.07;
    quad([a,.52,z],[b,.52,z],[b,3.6,z],[a,3.6,z],0xdca872,0xffdb9e,0xffedcc,0xfde0b1);
    for(let i=0;i<=6;i++)box([a+i*.434,2.03,z+.063],.052,3.04,.078,0x995c3b);
    for(let i=0;i<6;i++)box([(a+b)*.5,.83+.477*i,z+.079],2.6,.043,.067,0x885038);
    // Painted cedar posts, pegged corbels and brass shoes at their feet.
    for(const [x,z0] of [[3.73,-5.96],[6.13,-5.97],[5.86,-4.352],[5.86,-2.454]]){
      const sx=side*x;
      box([sx,1.88,z0],.28,3.76,.32,cedar);
      box([sx,.22,z0],.352,.4,.373,ebony);
      box([sx,.41,z0],.348,.055,.374,brass);
      box([sx,3.31,z0],.444,.16,.42,dark,0,cedar,true);
      box([sx,3.43,z0],.605,.12,.5,0xaa6842,0,0xb87249,true);
      box([sx-side*.105,1.85,z0+.161],.018,2.75,.012,0xc38653);
      if(z0<-5.9)rod([sx,2.88,z0],[sx-side*.6,3.52,z0],.098,.12,0x88422e,4);
    }
    box([side*5.88,3.6,-4.124],.27,.32,4.332,0x81412d,0,0xb1683c,true);
    for(let i=0;i<3;i++)box([side*5.86,3.84,-5.41+i*1.439],1.146,.155,.196,dark,0,cedar,true);
  }
  box([0,3.66,-5.95],13.04,.38,.52,0x7f432d,0,0xad6f46,true);
  box([0,3.48,-5.715],12.73,.087,.14,0x593228,0,0x905035,true);
  box([0,3.81,-5.678],12.97,.087,.067,0xc6894a,0,0xc68b52,true);
  // Sculpted warm light behind each seat. Patches end at the rug's boundary.
  pool([-2.22,.005,-4.71],1.81,.72,0xf4c57d,0xc48a5b,9,-.14);
  pool([2.12,.005,-4.72],1.73,.71,0xe8be81,0xb88055,9,.13);
  group('summit_rug');
  plank([0,.01,-4.65],5.11,1.875,0x5e5140);
  plank([0,.014,-4.65],5.015,1.776,0x9b925f);
  for(let i=0;i<3;i++){
    plank([(i-1)*1.653,.018,-4.65],1.626,1.704,0xccad6d);
    for(let k=0;k<7;k++)plank([(i-1)*1.653,.021,-5.396+k*.248],1.6,.018,0xc09d61);
  }
  for(const side of [-1,1]){
    plank([side*2.393,.023,-4.65],.134,1.72,0x365c59);
    for(let j=0;j<8;j++)plank([side*2.394,.025,-5.38+j*.21],.049,.051,0xe4c285,.785);
  }

  group('summit_tea_for_two');
  function cushion(x,y,z,c,trim,yaw){
    pool([x,y+.002,z+.04],.69,.68,0x684334,0xc8a163,9,yaw);
    // Rounded-square folded silk, piped seam and a gently sunken centre.
    function corner(u,h,v){return [x+u*cos(yaw)-v*sin(yaw),y+h,z+u*sin(yaw)+v*cos(yaw)];}
    const corners=[[-.42,-.53],[-.539,-.41],[-.54,.427],[-.44,.54],[.422,.53],[.54,.42],[.533,-.42],[.422,-.534]];
    let prev;
    for(const [r,h,col] of [[.91,.016,lit(c,-.45)],[1,.089,c],[1,.108,trim],[.945,.19,lit(c,.12)]]){
      const ring=corners.map(([u,v])=>corner(u*r,h,v*r));
      if(prev)for(let i=0;i<8;i++){
        const j=(i+1)%8;
        quad(prev[i],prev[j],ring[j],ring[i],lit(col,-.17),lit(col,-.12),col,lit(col,.06));
      }
      prev=ring;
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      tri(prev[i],prev[j],corner(0,.158,0),lit(c,.12),lit(c,.05),lit(c,-.09));
      if(i%2===0){
        const [u,v]=corners[i];
        tri(corner(.47*u,.176,.47*v),corner(.77*u,.193,.71*v),corner(.65*u,.193,.82*v),lit(c,-.06),trim,lit(c,.16));
      }
    }
    plank(corner(0,.168,0),.098,.098,trim,.78+yaw);
  }
  cushion(-1.768,.026,-4.62,0x378180,0xb1bd8c,-.075);
  cushion(1.805,.026,-4.67,0xbb5c47,0xefa875,.082);
  pool([.05,.032,-4.618],1.47,.825,0x5b3528,0xbc985d,12,-.015);
  for(const side of [-1,1]){
    for(const forward of [-1,1]){
      box([side*.946,.24,-4.66+forward*.437],.153,.394,.148,dark);
      box([side*.946,.088,-4.66+forward*.437],.171,.074,.173,ebony);
    }
    box([side*.946,.35,-4.66],.083,.15,.88,0x77352b);
  }
  box([0,.407,-4.66],2.132,.15,1.053,dark);
  box([0,.524,-4.66],2.285,.144,1.23,0x7c3725,0,0xb65133,true);
  box([0,.56,-4.66],2.296,.014,1.236,0xd18b4a);
  plank([0,.599,-4.66],2.169,1.116,0x813928);
  plank([0,.603,-4.66],2.132,1.085,0x984631);
  // Black lacquer serving tray and its four narrow rim pieces.
  box([-.15,.636,-4.666],1.58,.052,.867,0x3d2626,0,0x562c23);
  for(const side of [-1,1]){
    box([-.15+side*.772,.673,-4.666],.04,.049,.865,0x412a29,0,0xd09c50);
    box([-.15,.674,-4.666+side*.414],1.537,.047,.038,0x482824,0,0xc98f48);
  }
  // Glazed iron teapot: crescent handle, flared spout, knob and lid.
  const pot=[-.18,.672,-4.79];
  lathe(pot,[[0,.172,0x20363b],[.07,.295,0x25494a],[.24,.329,0x36605c],[.349,.212,0x49746c],[.36,.168,0xc79657]],10);
  lathe(pot,[[.36,.214,0x283f38],[.399,.203,0x3c6559],[.433,.065,0x608275],[.49,.053,0xc38b4f]],9);
  const spout=[off(pot,.249,.142,.039),off(pot,.399,.234,.055),off(pot,.515,.355,.067),off(pot,.582,.384,.078)];
  for(let i=0;i<3;i++)rod(spout[i],spout[i+1],.116-.025*i,i===2?.076:.092-.025*i,0x385b54,6);
  rod(spout[3],off(spout[3],.016,.016,0),.077,.077,0xc99c59,6,true);
  let last;
  for(let i=0;i<=8;i++){
    const a=PI*i/8,q=off(pot,-.27*cos(a),.322+.443*sin(a),-.044*cos(a));
    if(last)rod(last,q,.032,.032,i>=3&&i<=6?0xbd8a4a:0x46352a,5);
    last=q;
  }
  const cups=[[-.673,.667,-4.488],[.353,.667,-4.443]];
  for(const [i,p] of cups.entries()){
    const glaze=i?0xd89c76:0x65a096;
    lathe(p,[[0,.206,0x844932],[.021,.221,0xd79858]],8);
    lathe(p,[[.021,.097,0x6c4939],[.053,.099,0xf1dbb7],[.105,.147,glaze],[.21,.171,0xffebc8],[.216,.145,0xffefd1],[.183,.132,0x926b3c]],8,0,false);
    pool(off(p,-.001,.189,0),.135,.135,0xaca434,0x647328,8);
    tri(off(p,-.114,.193,-.018),off(p,-.053,.193,-.074),off(p,-.066,.193,-.026),0xf3df8f);
  }
  const plate=[.874,.61,-4.77];
  lathe(plate,[[0,.135,0xb2896b,.223],[.08,.222,0xe0d7b4,.341],[.106,.211,0x77a4a2,.312]],8);
  const sweets=[0xce827d,0xe8deb8,0x8cb06d];
  for(let i=0;i<3;i++)blob(off(plate,.024*(i-1),.169,.156*(i-1)),.098,.095,.094,sweets[i],5,i*.23);
  rod(off(plate,-.034,.157,-.299),off(plate,.059,.158,.339),.014,.014,0xc89654,4);
  for(let i=0;i<2;i++){
    const p=off(cups[i],0,.204,0);
    group('summit_steam_'+i,'steam',p,{axis:[.24,1,.05],amplitude:.051,period:3.3+.72*i,phase:i*.54});
    let left,right;
    for(let k=0;k<=7;k++){
      const t=k/7,a=t*6+i*2,center=off(p,.053*sin(a)+.092*t*t,.484*t,.066*cos(a));
      const w=.006+.022*sin(PI*t);
      const A=off(center,-w,0,-w*.32),B=off(center,w,.002,w*.29);
      if(left)quad(left,right,B,A,0xffefcd,0xfbe9d1,0xf9ebd9,0xfff5e5);
      left=A;right=B;
    }
  }

  // Ribbed, internally lit washi lanterns hang just inside the open frame.
  for(let i=0;i<2;i++){
    const x=i?2.73:-2.81,h=i?2.466:2.205,p=[x,h,-5.651],pivot=[x,3.58,-5.651];
    group('summit_lantern_'+i,'sway',pivot,{axis:[.11,0,1],amplitude:.04-i*.009,period:5.34+i*.68,phase:.23+i*.33});
    rod(pivot,off(p,0,.46,0),.017,.018,dark,4);
    lathe(p,[[-.468,.163,0x633429],[-.414,.197,0xb2623b],[-.327,.308,0xec743d],[-.16,.36,0xffa14c],
      [.051,.377,0xffda77],[.238,.335,0xffb359],[.363,.237,0xef8241],[.407,.147,0xb7482f],[.465,.141,0x653425]],10,.157);
    for(const [y,r] of [[-.316,.316],[-.167,.363],[.049,.382],[.247,.337]]){
      lathe(p,[[y-.009,r,0xa34d32],[y+.007,r,0xcc6936]],10,.157,false);
    }
    // A single tassel below a carved cherrywood disk.
    lathe(p,[[-.498,.146,0x502f28],[-.462,.17,0x85422c]],8);
    rod(off(p,0,-.49,0),off(p,0,-.599,0),.015,.02,gold,4);
    lathe(p,[[-.844,.068,0xa93025],[-.639,.034,0xe8542c],[-.585,.052,0xe1a851]],6);
  }

  group('summit_garden');
  const potBase=[-3.32,.375,-4.58];
  pool([-3.32,.021,-4.59],.758,.51,0x593830,0xb4804f,8);
  box([-3.32,.176,-4.58],1.037,.341,.761,0x734334);
  box([-3.32,.337,-4.58],1.12,.078,.827,0x462c26,0,0x774739);
  lathe(potBase,[[.007,.361,0x2d4650,.178],[.053,.433,0x42626d,.196],[.195,.481,0x417b7c,.243],
                 [.214,.51,0xb58d57,.256],[.25,.51,0x3c6c70,.256],[.26,.466,0x4c4233,.226]],8,.36);
  blob(off(potBase,-.065,.263,0),.345,.079,.186,0x7b984c,6);
  const pineBase=off(potBase,-.145,.28,0);
  const nodes=[[0,0,0],[.162,.233,-.031],[-.008,.427,.035],[-.285,.53,.012],[.148,.632,-.02],[.34,.737,.016],
    [.484,.425,.126],[.656,.476,.165],[-.199,.86,-.02],[-.426,.92,-.06],[.03,1.07,-.062],[.155,1.141,0]];
  const branches=[[0,1,.118,.088],[1,2,.097,.08],[2,3,.069,.039],[2,4,.078,.063],[4,5,.045,.023],
    [1,6,.063,.04],[6,7,.042,.021],[4,8,.057,.052],[8,9,.038,.023],[8,10,.049,.027],[10,11,.032,.016]];
  branches.forEach(([a,b,r,t])=>rod(add(pineBase,nodes[a]),add(pineBase,nodes[b]),r,t,0x5e4233,5));
  for(let i=0;i<4;i++)rod(off(pineBase,0,.103,0),slide(pineBase,i*1.571,.155),.06,.013,0x624535,4);
  for(const [node,r] of [[3,.309],[5,.379],[7,.357],[9,.332],[11,.408]]){
    const end=add(pineBase,nodes[node]);
    blob(off(end,.018,.061,0),r,.154,r*.72,0x255e51,6,node);
    blob(off(end,-r*.28,.155,-.015),r*.77,.112,r*.63,0x528560,6,node+.32);
    blob(off(end,r*.43,.106,.036),r*.55,.094,r*.36,0x427254,5,node-.33);
  }

  const vase=[3.31,.012,-4.815];
  pool([3.32,.022,-4.805],.55,.41,0x643627,0xae734b);
  lathe(vase,[[.02,.167,0x223f52],[.166,.299,0x276170],[.451,.338,0x407985],[.68,.132,0x508793],
    [.757,.103,0x6b9b9c],[.94,.115,0x497883],[.967,.14,0xd2a164],[.992,.106,0x36576a]],9);
  const stem=off(vase,0,.91,0);
  const shoots=[[0,0,0],[-.27,.354,.044],[-.672,.615,-.02],[-.956,.661,.026],[-.62,.863,0],
    [-.125,.657,.065],[.061,.881,.064],[.335,1.13,.041],[.177,.573,-.11],[.419,.701,.016]];
  for(const [a,b,r] of [[0,1,.043],[1,2,.034],[2,3,.021],[2,4,.019],[1,5,.034],[5,6,.023],[6,7,.019],[0,8,.023],[8,9,.019]]){
    rod(add(stem,shoots[a]),add(stem,shoots[b]),r,.014,dark,4);
  }
  function bloom(p,r,angle){
    for(let i=0;i<5;i++){
      const a=angle+i*TAU/5;
      const petal=t=>off(p,r*cos(t),r*sin(t)*.76+.02,-r*sin(t)*.63+.022);
      tri(p,petal(a-.474),petal(a+.474),0xe68d79,0xffedce,0xffc7b1);
    }
  }
  for(const i of [1,2,3,4,5,6,7,8,9]){
    const p=add(stem,shoots[i]);
    bloom(p,.086+.035*rand(),i);
    bloom(off(p,.092,.058,-.061),.063+.037*rand(),i*.52);
  }

  group('summit_sides');
  for(const z of [-1.23,1.36]){
    pool([-4.389,.014,z],.636,1.14,0x613b28,0xa8734f,9);
    box([-4.49,.315,z],.99,.606,1.85,0x783e2c);
    box([-4.49,.643,z],1.08,.116,1.93,0x713527,0x0,0xa35a39);
    for(const h of [.184,.456]){
      box([-3.977,h,z],.048,.238,1.627,0x9d5532);
      box([-3.947,h,z],.045,.065,.304,0x4b3026);
      rod([-3.945,h,z],[-3.906,h,z],.053,.061,brass,6,true);
    }
  }
  // A closed tea caddy with a brass lid and a pair of stacked bowls.
  lathe([-4.39,.711,-1.36],[[0,.226,0x4b2722],[.368,.229,0xaa4132],[.399,.235,0xe3ae64],[.465,.233,0x8a3023]],8);
  for(let i=0;i<2;i++)lathe([-4.49,.711+i*.092,-.77],[[0,.136,0x354b50],[.158,.23,0x90ae9f],[.175,.25,0xffebbe],[.18,.2,0x55887d]],8);
  for(let i=0;i<3;i++)plank([-4.36,.711+.011*i,1.34],.688,.831,lit(0xcca575,i*.09),.067*i);
  cushion(4.409,.027,-.934,0x39696a,0xccaa76,.047);
  cushion(4.424,.229,-.948,0xa65c42,0xf1b775,-.073);
  // Low freestanding andon, placed beyond the reach of the playing area.
  const lamp=[4.948,0,1.952];
  pool(off(lamp,0,.01,0),.693,.86,0xffbc59,0xad7444);
  box(off(lamp,0,.112,0),.69,.215,.69,dark);
  box(off(lamp,0,.598,0),.56,.811,.56,0xffb04e,0,0xffde83);
  box(off(lamp,0,1.04,0),.654,.066,.654,ebony);
  plank(off(lamp,0,1.076,0),.489,.489,0xffdc92);
  for(const side of [-1,1])for(const front of [-1,1])box(off(lamp,side*.285,.603,front*.285),.056,.843,.056,dark);
  return meshes;
}

globalThis.WindLandmarks={falls:buildFalls,summit:buildSummit};
})();

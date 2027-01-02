'use strict';
// Cover all ordinary pieces and all four gameplay emblems independently of
// which types happen to spawn on a level's initial board. Cloud worker only.
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const {min,max,abs,round,floor}=Math;
global.window=globalThis;
require('./landscape.js');require('./souvenirs.js');
const W=global.WindSpace;
require('./album.js');
for(const file of ['tokens-bay','tokens-shore','tokens-mist','tokens-vale','tokens-delta','tokens-valley','tokens-solstice','tokens-postwood','tokens-windcourt','tokens-canal','tokens-bistro','tokens-citrus','tokens-library','tokens-glassbay','tokens-riverlight','tokens-dawnvale','tokens-saltmirror','tokens-orchard','tokens-tide','tokens-atoll','tokens-kitehouse','tokens-airfield','tokens-millrace','tokens-rainlight','tokens-glowwood','tokens-kilnyard','tokens-starcape','tokens-bakehouse','tokens-flowercart','tokens-cloudrail','tokens-steamer','tokens-darkroom','tokens-playhouse','tokens-boatlift','tokens-springsteps','tokens-flowerclock','tokens-firclock','tokens-wax','tokens-shelter'])require('./'+file+'.js');
const regions=['island','beach','meadow','skycity','lakeside','coast','snow','rail',
 'cloud','spring','fjord','oasis','harbor','mossgarden','falls','summit','paddy','lagoon','clocktown','lavender','mirrorice','bamboo','postwood','windcourt','canal','bistro','citrus','library','glassbay','riverlight','dawnvale','saltmirror','cliffmarket','bluegrotto','atoll','kitehouse','airfield','millrace','glasshouse','whitesail','reedbank','glowwood','kilnyard','starcape','bakehouse','flowercart','cloudrail','steamer','darkroom','playhouse','boatlift','springsteps','flowerclock','firclock','beegarden','dyebrook','bambooyard','elephantbend'];
const variants=['row','column','bomb','color'];
const backgrounds=[[249,234,202],[36,47,79]];
const stats={regions:0,models:0,variants:0,icons:0,lightSamples:0,darkSamples:0,maxVertices:0,
  maxVariantVertices:0,minVisiblePixels:Infinity,minMargin:Infinity,minShadeSpread:Infinity,
  minWidth:Infinity,maxWidth:0,maxHeight:0,modelHashes:0,iconHashes:0,
  variantNames:variants,rowOrder:regions,backgrounds,failures:[],warnings:[],rows:[]};
const meshSet=new Map(),iconSet=new Map(),nameSet=new Map();
const digits=x=>+x.toFixed(5);
const issue=(row,key,detail,warn=false)=>stats[warn?'warnings':'failures'].push({region:row.region,k:row.k,name:row.name,key,detail});
const hash=x=>createHash('sha256').update(x).digest('hex');
function shapeId(g){
 return createHash('sha256').update(new Float32Array(g.positions)).update(new Uint32Array(g.indices)).digest('hex');
}
function dimensions(g,row,variant=''){
 const p=g.positions,c=g.colors,f=g.indices,vertices=p.length/3;
 assert(vertices>0&&Number.isInteger(vertices)&&c.length===4*vertices,'empty or inconsistent vertex/color buffers');
 assert(f.length>=3&&f.length%3===0,'invalid triangle buffer');
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<p.length;i++){
  assert(Number.isFinite(p[i]),'non-finite vertex '+i);
  lo[i%3]=min(lo[i%3],p[i]);hi[i%3]=max(hi[i%3],p[i]);
 }
 for(let i=0;i<c.length;i++){
  assert(Number.isFinite(c[i])&&c[i]>=-1e-6&&c[i]<=1.000001,'invalid RGBA '+i+' = '+c[i]);
  if(i%4===3)assert(abs(1-c[i])<1e-6,'non-opaque mesh vertex '+(i>>2));
 }
 for(let i=0;i<f.length;i++)assert(Number.isInteger(f[i])&&f[i]>=0&&f[i]<vertices,'bad vertex index '+i);
 const size=hi.map((v,j)=>v-lo[j]),span=max(size[0],size[2]);
 const limit=variant?.5:.411;
 assert(max(abs(hi[0]),abs(hi[2]),abs(lo[0]),abs(lo[2]))<=limit,'overhung cell '+JSON.stringify({lo,hi}));
 assert(size[1]>.001&&lo[1]>=-1e-5&&lo[1]<=.015&&hi[1]<=(variant?.69:.56),'vertical bounds '+[lo[1],hi[1]]);
 if(variant){
   stats.maxVariantVertices=max(stats.maxVariantVertices,vertices);
   assert(vertices<65536,'special exceeds uint16');
 }else{
   assert(span>=.72&&span<=.821,'body is too small or too large '+span);
   stats.minWidth=min(stats.minWidth,span);stats.maxWidth=max(stats.maxWidth,span);
   stats.maxHeight=max(stats.maxHeight,hi[1]);stats.maxVertices=max(stats.maxVertices,vertices);
   row.dimensions=size.map(digits);row.base=digits(lo[1]);row.vertices=vertices;row.triangles=f.length/3;
   if(vertices>1800)issue(row,'vertexBudget',vertices);
 }
}
function inspectModel(row){
 const {region,k}=row,g=W.gem(k,null,region);
 dimensions(g,row);
 const id=shapeId(g);
 if(meshSet.has(id))issue(row,'sameGeometry',meshSet.get(id));else meshSet.set(id,region+'/'+k);
 row.shape=id.slice(0,16);stats.models++;
 // Preserve the real base on a special piece. Emblem geometry must be new
 // and unique for each special. Its indices must not replace the body.
 const stamps=new Set();
 for(const kind of variants){
  try{
   const special=W.gem(k,kind,region);
   dimensions(special,row,kind);
   for(const prop of ['positions','indices','colors']){
    const a=g[prop],b=special[prop];
    assert(b.length>a.length&&a.every((x,i)=>abs(x-b[i])<=1e-7),'emblem replaced body '+prop);
   }
   const signature=shapeId(special);
   assert(!stamps.has(signature),'identical emblem geometry');
   stamps.add(signature);stats.variants++;
  }catch(e){issue(row,kind,String(e.message))}
 }
}
function pigment(k,r,g,b,region){
 const newer=['canal','bistro','citrus','library','glassbay','riverlight','dawnvale','saltmirror','cliffmarket','bluegrotto','atoll','kitehouse','airfield','millrace','glasshouse','whitesail','reedbank','glowwood'].includes(region);
 if(region==='bakehouse')k=[4,0,4,3,2,0][k];
 else if(region==='cloudrail')k=[4,2,5,1,4,0][k];
 else if(region==='darkroom')k=[4,4,0,2,3,5][k];
 else if(region==='flowerclock')k=[0,3,6,4,2,1][k];
 else if(region==='firclock')k=[4,0,4,1,3,2][k];
 else if(region==='beegarden')k=[4,2,3,1,0,4][k];
 else if(region==='dyebrook')k=[6,3,4,1,2,0][k];
 else if(region==='bambooyard')k=[4,2,6,1,4,0][k];
 else if(region==='elephantbend')k=[4,1,1,0,5,3][k];
 else if(region==='boatlift')k=[0,5,3,4,1,2][k];
 else if(region==='springsteps')k=[0,2,3,4,1,6][k];
 else if(region==='playhouse')k=[4,0,3,1,6,2][k];
 else if(region==='steamer')k=[4,1,4,2,0,3][k];
 else if(region==='flowercart')k=[0,3,0,2,1,4][k];
 else if(region==='starcape')k=[4,3,5,0,1,6][k];
 else if(newer||region==='kilnyard')k=[0,1,4,2,3,6][k];
 const hi=max(r,g,b),lo=min(r,g,b),d=hi-lo;
 if(k===3)return hi>=179&&d<73;
 if(d<29||hi<72)return false;
 const h=((hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360;
 if(k===6)return h>=246&&h<322;
 return [h>=325||h<21,h>=64&&h<165,h>=201&&h<289,false,h>=21&&h<65,h>=156&&h<205][k];
}
const TILE=48,WIDTH=12*TILE,HEIGHT=regions.length*TILE;
const sheet=Buffer.alloc(WIDTH*HEIGHT*3);
// Two swatches, 44px rendered size, 2px padding. Foreground is the exact
// 88px target icon; transparent exterior and its antialiased outline are
// composited separately from the required fully opaque interior.
function swatch(icon,col,row,side){
 const n=icon.size,bg=backgrounds[side],data=icon.data;
 const bx=(6*side+col)*TILE,by=row*TILE;
 let difference=0,weights=0;
 for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){
  const inside=x>=2&&y>=2&&x<46&&y<46,pos=((by+y)*WIDTH+bx+x)*3;
  let dr=0,dg=0,db=0,alpha=0;
  if(inside){
   const u=2*x-4,v=2*y-4;
   for(let k=0;k<4;k++){
    const j=((v+(k>>1))*n+u+(k&1))*4,a=data[j+3]/1020;
    alpha+=a;dr+=a*(data[j]-bg[0]);dg+=a*(data[j+1]-bg[1]);db+=a*(data[j+2]-bg[2])
   }
  }
  sheet[pos]=round(bg[0]+dr);sheet[pos+1]=round(bg[1]+dg);sheet[pos+2]=round(bg[2]+db);
  difference+=max(abs(dr),abs(dg),abs(db));weights+=alpha;
 }
 return round(difference/max(weights,.01))
}
function inspectIcon(row,ordinal){
 const {region,k}=row,image=W.tokenIcon(region,k);
 assert(image&&image.size===88&&image.data.length===image.size**2*4,'missing or malformed icon');
 const {size:n,data}=image,luma=[],id=hash(data);
 assert.equal(hash(W.tokenIcon(region,k).data),id,'unstable icon cache');
 if(iconSet.has(id))issue(row,'sameIcon',iconSet.get(id));else iconSet.set(id,region+'/'+k);
 let margin=n,strokeMargin=n,matched=0,outline=0,weak=0;
 for(let i=0;i<n*n;i++){
  const j=4*i,a=data[j+3];
  if(!a)continue;
  const x=i%n,y=floor(i/n),edge=min(x,y,n-1-x,n-1-y);
  strokeMargin=min(strokeMargin,edge);
  if(a!==255){outline++;if(a!==183)weak++;continue}
  margin=min(margin,edge);
  const r=data[j],g=data[j+1],b=data[j+2];
  luma.push(round(.2126*r+.7152*g+.0722*b));
  if(pigment(k,r,g,b,row.region))matched++;
 }
 const count=luma.length;
 assert(count>=n*n*.035,'opaque area insufficient '+count);
 luma.sort((a,b)=>a-b);
 const spread=luma[floor(count*.9)]-luma[floor(count*.1)],share=matched/count;
 const light=swatch(image,k,ordinal,0),dark=swatch(image,k,ordinal,1);
 stats.minVisiblePixels=min(stats.minVisiblePixels,count);stats.minMargin=min(stats.minMargin,margin);
 stats.minShadeSpread=min(stats.minShadeSpread,spread);
 Object.assign(row,{icon:id.slice(0,16),opaque:count,outline,margin,strokeMargin,shadeSpread:spread,pigment:digits(share),light,dark});
 if(!margin)issue(row,'clippedBody',margin);
 if(!strokeMargin&&margin)issue(row,'clippedOutline',{margin,strokeMargin},true);
 if(weak)issue(row,'unexpectedIconAlpha',weak);
 if(share<.20)issue(row,'lowPigmentCoverage',digits(share),true);
 if(spread<24)issue(row,'lowShading',spread,true);
 if(min(light,dark)<42)issue(row,'lowBackgroundContrast',{light,dark},true);
 stats.icons++;stats.lightSamples++;stats.darkSamples++;
}
for(const [ordinal,region] of regions.entries()){
 const names=W.tokenNames[region];
 if(!names||names.length!==6||new Set(names).size!==6){stats.failures.push({region,key:'registration'});continue}
 stats.regions++;
 for(let k=0;k<6;k++){
  const row={region,k,name:names[k]};stats.rows.push(row);
  if(!row.name||!row.name.trim())issue(row,'missingName','');
  if(nameSet.has(row.name))issue(row,'duplicateName',nameSet.get(row.name),true);
  nameSet.set(row.name,region);
  try{inspectModel(row)}catch(e){issue(row,'model',String(e.stack||e).split('\n').slice(0,3))}
  try{inspectIcon(row,ordinal)}catch(e){issue(row,'icon',String(e.stack||e).split('\n').slice(0,3))}
 }
}
const chart=new Set();
for(const region of regions.slice(5)){
 const m=W.albumGeometry.routeIsland(region,0),n=m.positions.length/3;
 assert(n>100&&n<=4000&&m.colors.length===n*4,region+' chart mesh');
 assert(m.indices.length%3===0&&m.indices.every(i=>Number.isInteger(i)&&i>=0&&i<n),region+' chart indices');
 assert(m.colors.every(Number.isFinite)&&m.positions.every(Number.isFinite),region+' chart attributes');
 const id=shapeId(m);
 assert(!chart.has(id),region+' duplicate destination');chart.add(id);
}
stats.islands=chart.size;
stats.modelHashes=meshSet.size;stats.iconHashes=iconSet.size;
for(const key of ['minWidth','maxWidth','maxHeight'])stats[key]=digits(stats[key]);
if(process.argv.includes('--swatches'))require('node:fs').writeFileSync('icons.rgb',sheet);
console.log(JSON.stringify(stats));

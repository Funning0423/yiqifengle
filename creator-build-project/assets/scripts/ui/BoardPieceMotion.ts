import { Node, Sprite, Color, Graphics, UITransform, isValid } from 'cc';

type Art = { n: Node; x: number; y: number; sx: number; sy: number };
type Flight = { cell: number; from: number; to: number; type: number; special: boolean; art: Art[] };
type Petal = { x: number; y: number; birth: number; phase: number; type: number; count: number };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const valid = (i: number) => Number.isInteger(i) && i >= 0 && i < 49;
const hues = [[255,129,104],[176,225,92],[138,199,255],[255,240,180],[237,181,96],[135,228,209],[255,247,194]];
const live = (n: Node) => isValid(n,true);

/** One view-owned clock, sampled during the existing 180 ms step. No input
 * transforms, tweens, RNG, provider callbacks, animation promises or save state. */
export class BoardPieceMotion {
 private flights: Flight[] = [];
 private petals: Petal[] = [];
 private kind = '';
 private elapsed = 0;
 private pitch = 0;
 private cells: Node[] = [];
 private fx: Graphics | null = null;
 private tail = false;
 private chain = 0;
 private anchor = 24;
 private fresh = false;
 private target: readonly any[] | null = null;
 get board(){return this.target;}
 get active(){return !!this.kind;}

 begin(v: any){
  this.restore();
  this.flights.length=0;
  this.target=null;
  this.elapsed=0;
  this.fresh=true;
  this.kind=v?.kind || '';
  if(this.kind!=='drop')this.clearFx();
  const add=(cell:number,from:number,to:number,t:any)=>{
   if(t&&valid(cell)&&valid(to)&&Number.isInteger(from)&&from >= -49 && from<49)
    this.flights.push({cell,from,to,type:t.type,special:!!t.special,art:[]});
  };
  if(this.kind==='action'){
   this.chain=0;
   this.anchor=valid(v.action?.[2])?v.action[2]:valid(v.action?.[1])?v.action[1]:24;
   if(v.action?.[0]==='swap'){
    for(const m of v.tiles||[])if(valid(m.from)&&v.before?.[m.from]?.id===m.id)add(m.from,m.from,m.to,v.before[m.from]);
   }else add(this.anchor,this.anchor,this.anchor,v.before?.[this.anchor]);
  }else if(this.kind==='clear'){
   this.chain=Math.min(4,this.chain+1);
   for(const m of v.wave?.removed||[])if(v.before?.[m.index]?.id===m.id)add(m.index,m.index,m.index,m);
  }else if(this.kind==='drop'&&v.after?.length===49){
   // Use the destination sprite and carry it FROM its source position. This
   // also covers births above the rim without reparenting the hit cells.
   this.target=v.after;
   for(const m of [...(v.changes?.moved||[]),...(v.changes?.spawned||[])])
    if(v.after[m.to]?.id===m.id&&(m.from<0||v.before?.[m.from]?.id===m.id))add(m.to,m.from,m.to,m);
  }
  if(!this.flights.length){this.cancel();return false;}
  return true;
 }

 // A resize or synchronous repaint can arrive halfway through a frame.
 // Always recapture the newly laid out poses, never accumulate offsets.
 restore(){
  for(const f of this.flights){
   for(const a of f.art)if(live(a.n)){
    a.n.setPosition(a.x,a.y,0);a.n.setScale(a.sx,a.sy,1);
   }
   f.art.length=0;
  }
 }
 bind(cells:Node[],under:Sprite[],over:Sprite[],pitch:number,grid:Node){
  if(!this.active)return;
  if(this.pitch!==pitch)this.clearFx();
  this.pitch=pitch;this.cells=cells;
  for(const f of this.flights){
   const cell=cells[f.cell];
   for(const n of [cell.getChildByName('ProjectPieceArt'),under[f.cell]?.node,over[f.cell]?.node]){
    if(n?.active)f.art.push({n,x:n.position.x,y:n.position.y,sx:n.scale.x,sy:n.scale.y});
   }
   if(this.kind==='clear'&&this.fresh){
    const scale=Math.min(1,16/this.flights.length);
    // Subsample very large blasts spatially instead of turning the board white.
    if(this.flights.length>16&&Math.floor(this.petals.length/scale)>this.flights.indexOf(f))continue;
    this.petals.push({x:cell.position.x,y:cell.position.y+pitch*.08,
     birth:.034+.1*this.delay(f.cell),phase:f.cell*2.39996+this.chain*.61,
     type:f.type,count:this.flights.length>9?3:4+(this.chain>1?1:0)});
   }
  }
  if(this.petals.length&&!this.fx){
   const n=new Node('OrchardPetals');n.layer=grid.layer;grid.addChild(n);
   n.addComponent(UITransform).setContentSize(1,1);this.fx=n.addComponent(Graphics);
  }
  this.fresh=false;this.pose();this.scatter();
 }
 private delay(i:number){
  return Math.min(.18,.025*Math.hypot(i%7-this.anchor%7,Math.floor(i/7)-Math.floor(this.anchor/7)));
 }
 private pose(){
  const t=clamp(this.elapsed/.18),p=this.pitch;
  for(const f of this.flights){
   let dx=0,dy=0,sx=1,sy=1;
   const dst=this.cells[f.to].position;
   if(this.kind==='action'){
    const src=this.cells[f.from].position, x=dst.x-src.x,y=dst.y-src.y;
    const q=ease(clamp(t/.89)), arc=Math.sin(Math.PI*q),wobble=Math.sin(2*Math.PI*t);
    // Opposing curved paths lift the exchanging fruit clear of each other.
    dx=x*q-y*.31*arc;dy=y*q+x*.31*arc;
    const sign=f.from===f.to?0:Math.abs(x)>Math.abs(y)?1:-1;
    const lift=f.from===f.to ? .17 : .055;
    sx=1+lift*arc+sign*.085*wobble;sy=1+lift*arc-sign*.085*wobble;
   }else if(this.kind==='clear'){
    const u=clamp((t-this.delay(f.cell))/.79);
    const pinch=ease(clamp((u-.29)/.7));
    const k=(1+(.13+.014*this.chain)*Math.sin(Math.PI*clamp(u/.57)))*(1-pinch);
    sx=k*(1+.09*Math.sin(u*Math.PI*2));sy=k*(1-.09*Math.sin(u*Math.PI*2));
    dy=p*.095*Math.sin(Math.PI*u);
   }else{
    const d=(f.to-f.from)/7;
    const delay=.015*(f.to%7)+.013*(6-Math.floor(f.to/7));
    const fall=clamp((t-delay)/.625),land=clamp((t-delay-.625)/.225);
    const h=1-fall*fall*(1.25-.25*fall);
    const bounce=Math.sin(Math.PI*land)*Math.exp(-1.45*land);
    dy=p*(d*h+.15*bounce);
    const rim=this.cells[f.to%7].position.y;
    const grow=f.from<0?ease(clamp((rim+.36*p-dst.y-dy)/(.46*p))):1;
    const stretch=.085*Math.sin(fall*Math.PI);
    const squash=.155*Math.sin(land*Math.PI*1.72)*(1-land);
    sx=grow*(1-stretch+squash);sy=grow*(1+stretch-squash);
   }
   for(const a of f.art){
    a.n.setPosition(a.x+dx,a.y+dy,0);
    a.n.setScale(a.sx*Math.max(.001,sx),a.sy*Math.max(.001,sy),1);
   }
  }
 }
 private scatter(){
  const g=this.fx;
  if(!g||!this.petals.length||!live(g.node))return;
  g.clear();
  const time=this.elapsed+(this.tail ? .18 : 0),p=this.pitch;
  if(time>.33){this.clearFx();return;}
  // Two small batches per fruit: tapered fruit-colour chips and warm glints.
  for(const b of this.petals){
   const u=(time-b.birth)/.242;
   if(u<=0||u>=1)continue;
   const e=1-(1-u)**2, size=p*.052*Math.sin(Math.PI*Math.sqrt(u));
   for(let pass=0;pass<2;pass++){
    const rgb=hues[pass===0?b.type:6]||hues[6];
    g.fillColor=new Color(rgb[0],rgb[1],rgb[2],Math.round(239*(1-u*u)));
    for(let k=pass;k<b.count;k+=2){
     const a=b.phase+k*6.283185/b.count,c=Math.cos(a),s=Math.sin(a);
     const reach=p*(.15+e*(.31+.065*(k%3)+this.chain*.018));
     const x=b.x+c*reach,y=b.y+s*reach+p*(.91*u-1.09*u*u);
     if(pass){g.circle(x,y,size*.82);continue;}
     const angle=a+u*3.2,l=Math.cos(angle)*size,r=Math.sin(angle)*size;
     g.moveTo(x+l*1.48,y+r*1.48);g.lineTo(x-r*.75,y+l*.75);
     g.lineTo(x-l*1.48,y-r*1.48);g.lineTo(x+r*.75,y-l*.75);g.close();
    }
    g.fill();
   }
  }
 }
 step(dt:number){
  if(!this.active||!(dt>0))return;
  this.elapsed=Math.min(.18,this.elapsed+dt);this.pose();this.scatter();
 }
 private clearFx(){
  if(this.fx&&this.petals.length&&live(this.fx.node))this.fx.clear();
  this.petals.length=0;this.tail=false;
 }
 finish(){
  this.restore();
  if(this.kind==='clear')this.tail=true;
  else this.clearFx();
  this.kind='';this.flights.length=0;this.target=null;
 }
 cancel(){this.finish();this.clearFx();this.chain=0;}
}

/** A view-local manifest for one authoritative drop. A slot is never a tile ID.
 * The caller supplies the existing presentation clock and the actual GLB seats.
 * No timers, random numbers, input coordinates or gameplay callbacks here. */
type Board=readonly ({id:number,type:number}|null)[];
type Birth={cell:number;id:number;row:number;col:number;depth:number};
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(x:number)=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a:number,b:number,x:number)=>a+(b-a)*x;
const {sin,cos,PI}=Math;

export class NativeFeed {
 private births:(Birth|undefined)[]=new Array(49);
 private lanes=new Uint8Array(7);
 private count=0;
 private u=0;
 constructor(private quiet:()=>boolean,private strandZ=12.06){}
 reset(){this.births.fill(undefined);this.lanes.fill(0);this.u=0;this.count=0;}
 begin(v:any,before:Board,after:Board){
  this.reset();
  if(v.kind!=='drop'||!v.changes?.spawned?.length||this.quiet())return;
  const old=new Set(before.map(t=>t?.id));
  for(const m of v.changes.spawned){
   const i=m.to,t=after[i],depth=(i-m.from)/7;
   if(!t||t.id!==m.id||old.has(m.id)||!Number.isInteger(i)||i<0||i>=49||
      !Number.isInteger(m.from)||m.from>=0||!Number.isInteger(depth)||depth>7||this.births[i])continue;
   const col=i%7;
   this.births[i]={cell:i,id:t.id,col,row:(i-col)/7,depth};
   this.lanes[col]=Math.max(this.lanes[col],depth);
   this.count++;
  }
 }
 sample(x:number){this.u=clamp(x);}
 get active(){return this.count>0;}
 get progress(){return this.u;}
 get gust(){return this.active?sin(PI*this.u)**2:0;}
 lane(col:number){return this.lanes[col];}
 birth(i:number,id:number){const b=this.births[i];return b&&b.id===id?b:undefined;}

 // A thin swash turns up a seam in the sand. The high part stays tiny until
 // it curls in behind the outgoing piece. Neighbours use distinct seams.
 shore(b:Birth,seats:number[][][],type:number,shore:number[]){
  const {row,col,cell}=b,rest=seats[cell][type];
  if(this.u===1)return rest;
  const delay=.045*row+.011*Math.abs(col-3),t=clamp((this.u-delay)/(1-delay));
  const run=ease(t/.94),turn=ease((t-.62)/.38);
  // The actual wave front is a little inshore of the authoring target.
  const q=7.5+(row-7.5)*run,i=Math.min(5,Math.floor(q)),s=col+7*i;
  const p=seats[s][type],next=seats[s+7][type],f=Math.min(1,q-i);
  const water=clamp((q-6)/1.5),out=rest.slice();
  const seam=(col===6?.32:.46)*(1-turn);
  out[0]=mix(mix(p[0],next[0],f),shore[0],water)+.29*seam;
  out[1]=mix(mix(p[1],next[1],f),shore[1]+.09,water)+.113*sin(PI*t)+.032*sin(PI*turn);
  // Pickup follows the oblique strand. Equal world-z would put the
  // crest inside the near tool shelf on the 402x874 lens.
  const pickup=Math.min(this.strandZ+.006*col,shore[2]-.025);
  out[2]=mix(mix(p[2],next[2],f),pickup,water);
  out[7]*=Math.max(.001,ease(t/.15)*(.24+.76*turn));
  return out;
 }

 // Feed from the roots of the real flower border, through the authored
 // bends of the column. The lowest new member leads, just as in fall().
 garden(b:Birth,seats:number[][][],type:number,centres:number[][]){
  const {row,col,cell,depth}=b,rest=seats[cell][type];
  if(this.u===1)return rest;
  const t=ease((this.u-.085-.012*col)/(.91-.012*col));
  const q=row-depth*(1-t),visible=ease((q+1.14)/.66);
  const head=Math.max(-1.12,q),j=Math.max(0,Math.min(5,Math.floor(head))),i=j*7+col;
  const a=centres[i],z=centres[i+7],end=centres[cell],out=rest.slice();
  const swing=sin(PI*t),size=visible*(.36+.64*t);
  for(let k=0;k<3;k++)out[k]=mix(a[k],z[k],head-j)+(rest[k]-end[k])*size;
  // Bend inward at both outside flower beds, never across the bezel.
  const bend=col===0?.047:col===6?-.047:.032*sin((t*2+col*.3)*PI);
  out[0]+=bend*swing;
  out[1]+=.125*swing+.045*(1-t);
  out[7]*=Math.max(.001,size);
  this.roll(out,.49*sin(2*PI*t)*swing);
  return out;
 }

 // On the meadow the lens is very oblique. Follow the same sampled hill
 // and perspective width as the board, instead of adding a world-z pitch.
 meadow(b:Birth,seats:number[][][],type:number){
  const {row,col,cell,depth}=b,rest=seats[cell][type];
  if(this.u===1)return rest;
  const lead=.014*Math.abs(col-2),h=ease((this.u-lead)/(1-lead));
  // Surviving pieces interpolate in metres, not projected rows. Width in
  // onMeadow is proportional to camera depth. Follow the slowest possible
  // old leader (top seat to first surviving row) without moving that ID.
  const far=seats[col][type][7],near=depth===7?far:seats[depth*7+col][type][7];
  const t=h*near/mix(far,near,h);
  const q=row-depth*(1-t),r=Math.max(-.145,q);
  const i=Math.max(0,Math.min(5,Math.floor(r))),j=i*7+col;
  const a=seats[j][type],z=seats[j+7][type],out=rest.slice(),f=r-i;
  const width=mix(a[7],z[7],f),wind=sin(PI*t);
  for(let k=0;k<3;k++)out[k]=mix(a[k],z[k],f);
  out[0]+=width*wind*(.16+.038*sin(col*1.8));
  out[1]+=width*wind*.136;
  out[7]=width*Math.max(.001,ease((q+.72)/.64)*(.56+.44*t));
  this.roll(out,(type===2?1.76:.55)*wind);
  return out;
 }

 // Rotate about the piece's own up axis; the baked forward tilt stays put.
 private roll(p:number[],radians:number){
  const x=p[3],y=p[4],z=p[5],w=p[6],s=sin(.5*radians),c=cos(.5*radians);
  p[3]=c*x-s*z;p[4]=c*y+s*w;p[5]=c*z+s*x;p[6]=c*w-s*y;
 }
}

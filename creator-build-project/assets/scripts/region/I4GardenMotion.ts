import type {NativeFeed} from './NativeFeed';
import {poses,centres} from './I4GardenData';
type Tile={id:number,type:number,special?:string|null};type Board=readonly(Tile|null)[];
type Sink={seat:(slot:number,id:number,type:number,cell:number,p:number[],special:string|null)=>void;off:(slot:number)=>void};
const clamp=(x:number)=>Math.min(1,Math.max(0,x)),E=(t:number)=>{const x=clamp(t);return x*x*(3-2*x);};
const validate=(b:Board)=>{if(!Array.isArray(b)||b.length!==49)throw Error('I4 missing 49 cells');const s=new Set<number>();for(const t of b)if(t){if(s.has(t.id)||!Number.isSafeInteger(t.id)||!Number.isInteger(t.type)||t.type<0||t.type>5)throw Error('I4 invalid authoritative tile');s.add(t.id);}return b;};
function interp(a:number[],b:number[],h:number){const q=a.slice(3,7),r=b.slice(3,7),sign=q.reduce((v,x,i)=>v+x*r[i],0)<0?-1:1,res=q.map((x,i)=>x*(1-h)+sign*r[i]*h),n=Math.hypot(...res);return [0,1,2].map(i=>a[i]+(b[i]-a[i])*h).concat(res.map(x=>x/n),a[7]+(b[7]-a[7])*h);}
function scaled(p:number[],c:number[],s:number,dy:number){const r=p.slice();for(let i=0;i<3;i++)r[i]=c[i]+(r[i]-c[i])*s;r[1]+=dy;r[7]*=s;return r;}
export class GardenMotion{
 private ids=new Map<number,number>();private tracks:Array<{from:number,to:number,t:Tile,mode:string}>=[];
 private target:Board|null=null;private age=0;private duration=0;private kind='';token='';
 constructor(private sink:Sink,private seats:number[][][]=poses,private feed?:NativeFeed){}
 get reachedTarget(){return !!this.token&&this.age>=this.duration;}
 private paint(t:Tile,i:number,p:number[]){this.sink.seat(this.ids.get(t.id)!,t.id,t.type,i,p,t.special||null);}
 sync(b:Board){validate(b);const live=new Set(b.map(t=>t?.id));for(const [id,k]of Array.from(this.ids))if(!live.has(id)){this.ids.delete(id);this.sink.off(k);}
 const used=new Set(this.ids.values());let slot=0;b.forEach((t,i)=>{if(!t)return;if(!this.ids.has(t.id)){while(used.has(slot))slot++;this.ids.set(t.id,slot);used.add(slot++);}this.paint(t,i,this.seats[i][t.type]);});}
 begin(v:any){if(!v||!v.token||this.token||!['action','drop','shuffle','clear'].includes(v.kind))return false;
 const a=validate(v.beforeState?.board),b=validate(v.afterState?.board);this.sync(a);this.kind=v.kind;this.target=b;this.age=0;this.tracks=[];
 if(v.kind==='clear'){a.forEach((t,i)=>{if(t&&!b.some(n=>n?.id===t.id))this.tracks.push({t,from:i,to:i,mode:'clear'});});}
 else{this.sync(b);b.forEach((t,i)=>{if(!t)return;const j=a.findIndex(n=>n?.id===t.id);if(j!==i)this.tracks.push({t,from:j,to:i,mode:j<0?'spawn':v.kind});});}
 this.duration=v.kind==='clear'?.55:v.kind==='drop'?.82:.54;this.token=v.token;this.feed?.begin(v,a,b);this.sample(0);return true;}
 private sample(u:number){this.feed?.sample(u);for(const {t,from,to,mode}of this.tracks){const b=this.seats[to][t.type],end=centres[to],a=from<0?b:this.seats[from][t.type],start=from<0?end:centres[from];let p=b;
 if(mode==='clear')p=scaled(a,start,1-E(u),.022*Math.sin(Math.PI*u));
 else if(mode==='spawn'){
  const birth=this.feed?.birth(to,t.id),x=E((u-.68)/.32);
  p=birth?this.feed!.garden(birth,this.seats,t.type,centres):scaled(b,end,x,.10*(1-x));
 }
 else{const x=mode==='drop'?clamp(u/.67):u,k=E((x-.12)/.76),air=Math.sin(Math.PI*k);let base=interp(a,b,k),c=start.map((v,i)=>v+k*(end[i]-v));
 // Follow the bent authored column rather than drawing a chord across the neighbouring bed.
 if(mode==='drop'&&to%7===from%7&&to>from){const rows=(to-from)/7,z=k*rows,j=Math.min(rows-1,Math.floor(z)),h=z-j,i=from+7*j;base=interp(this.seats[i][t.type],this.seats[i+7][t.type],h);c=centres[i].map((v,n)=>v+h*(centres[i+7][n]-v));}
 const pulse=E(x/.16)*E((1-x)/.16);let rise=mode==='action'?(from<to?.385:.15)*pulse:(from%2===0?.19:.053)*pulse;let size=1-.22*pulse;p=scaled(base,c,size,rise);
 if(mode==='drop'){const col=to%7;const lane=col===0?.056:col===6?-.105:0;p[0]+=lane*.97814760*air;p[2]+=lane*.20791169*air;}}
 this.paint(t,to,p);}}
 tick(dt:number){if(!this.token||!Number.isFinite(dt)||dt<0)return;this.age=Math.min(this.duration,this.age+Math.min(dt,.1));this.sample(this.age/this.duration);}
 finish(t:string){if(!t||t!==this.token||!this.target||!this.reachedTarget)return false;this.sync(this.target);this.cancel();return true;}
 cancel(){this.feed?.reset();this.token='';this.tracks=[];this.target=null;this.age=0;}
}

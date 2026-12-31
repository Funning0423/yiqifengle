import type { Asset } from 'cc';
/** One ref per delivered handle, acquired in the Cocos callback, before any await.
 * A cancelled/replaced owner releases only its own refs, including late arrivals. */
export class TideBedOwner {
 private closed=false;
 private readonly held:Asset[]=[];
 get live():boolean{return !this.closed;}
 receive(a:Asset):void{a.addRef();if(this.closed){a.decRef();}else{this.held.push(a);}}
 close():void{if(this.closed)return;this.closed=true;for(const a of this.held.splice(0))a.decRef();}
}

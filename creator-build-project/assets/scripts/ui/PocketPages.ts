import {Color,Graphics,Node} from 'cc';
import {finishPanel} from './BoardFinish';
import {PopupPanel,PopupStack,pressable,uiNode,makeLabel} from './PopupKit';
import {seatPostcard} from './StoryShelf';
import {reducedMotion} from './UiPrefs';
import type {Book,BookRow,Passage,Stop} from '../world-r2/PocketRoute';

type Run=(id:Stop,act:Passage)=>void;
type Paint=(g:Graphics,alpha:number,night:number)=>void;
const teal=0x22625e,green=0x4a9d78,honey=0xffbd40;
const {min,max,round,sin,cos,PI}=Math;
function ink(c:number,a=1){return new Color(c>>16,(c>>8)&255,c&255,round(255*min(1,a)));}
function at(host:Node,name:string,x:number,y:number,w=0,h=0){
 const n=uiNode(name,host,w,h);n.setPosition(x,y,0);return n;
}
function pen(p:PopupPanel,host:Node,name:string,x:number,y:number,draw:Paint){
 const n=at(host,name,x,y);
 p.tint.shape(n.addComponent(Graphics),(g,night,a)=>draw(g,a,night));return n;
}
function shade(p:PopupPanel,host:Node,x:number,y:number,r:number){
 pen(p,host,'Cast',x,y,(g,a)=>{
  for(let i=0;i<6;i++){
   g.fillColor=ink(0x503825,a*(.022+i*.011));
   g.ellipse(0,0,r*(1-i*.085),r*(.181-i*.019));g.fill();
  }
 });
}
function leaf(stack:PopupStack,detail:boolean){
 const width=664,height=detail?802:922;
 const p=stack.open({name:detail?'ChapterPanel':'JourneyPanel',width,height,title:'',closable:true});
 p.plank.active=false;finishPanel(p);
 p.setLayoutStrategy((w,h,safe)=>{
   const l=safe?.left||0,r=safe?.right||0,top=max(safe?.top||0,safe?.capsule?.bottom||0),b=safe?.bottom||0;
   return {width,height,scale:max(.29,min((w-l-r-32)/width,(h-b-top-58)/height,.632)),offsetX:(l-r)*.5,offsetY:(b-top)*.5};
 },()=>{});
 // The bookmark and the paper share one translucent pane. No line follows the outer edge.
 const page=pen(p,p.body,'Fold',0,0,(g,a,night)=>{
  const w=width*.5,h=height*.5;
  g.fillColor=ink(night>.5?0xffedc6:0xfffbe6,a*.881);
  g.roundRect(-w,-h,width,height,69);g.fill();
  for(let i=0;i<5;i++){
   g.fillColor=ink(0xfff9e2,.037*a);
   g.roundRect(-w,-h+(i*42),width,height-i*42,69);g.fill();
  }
  const tail=-w+87,y=-h+1;
  g.fillColor=ink(0xc9492b,.966*a);
  g.moveTo(tail-15,y);g.lineTo(tail-17,y-48);g.lineTo(tail,y-37);
  g.lineTo(tail+15,y-47);g.lineTo(tail+15,y);g.close();g.fill();
  g.fillColor=ink(0xffc04c,.98*a);g.rect(tail-15.6,y-17,31,5);g.fill();
  for(const x0 of [-187,-62,62,187])for(const x of [x0-8,x0+8]){
   g.fillColor=ink(0x6b3726,a*.95);g.circle(x,h-18,7.1);g.fill();
   g.lineWidth=6;g.strokeColor=ink(0x96613b,a);g.moveTo(x,h-17);g.quadraticCurveTo(x-1,h+31,x+7,h+3);g.stroke();
   g.lineWidth=2.1;g.strokeColor=ink(0xffdb8a,a);g.moveTo(x-1,h-11);g.lineTo(x-.4,h+5);g.stroke();
  }
 });
 page.setSiblingIndex(p.body.getChildByName('Close')!.getSiblingIndex());
 return p;
}
function action(p:PopupPanel,name:string,x:number,y:number,w:number,h:number){
 const root=at(p.body,name,x,p.height*.5-y,w,h),face=at(root,'Face',0,0,w,h);
 return {root,face};
}
function word(p:PopupPanel,root:Node,s:string,x:number,y:number,size:number,w:number,dim=false){
 const l=makeLabel(root,s,x,y,size,{width:w,bold:true,name:'Place'});
 p.tint.label(l,dim?'brown2':'teal');
}
function turn(p:PopupPanel,parent:Node,x:number,y:number,back=false){
 pen(p,parent,'Arrow',x,y,(g,a)=>{
  const k=back?-1:1;g.strokeColor=ink(teal,a);g.lineWidth=8.4;
  g.moveTo(-9*k,20);g.lineTo(11*k,0);g.lineTo(-9*k,-20);g.stroke();
  for(const v of [-20,20]){g.fillColor=ink(teal,a);g.circle(-9*k,v,4.2);g.fill();}
 });
}
function lock(p:PopupPanel,host:Node,x:number,y:number){
 pen(p,host,'Lock',x,y,(g,a)=>{
  g.lineWidth=8;g.strokeColor=ink(0x587466,a);
  g.moveTo(-15,0);g.lineTo(-15,11);g.bezierCurveTo(-15,35,15,35,15,11);g.lineTo(15,0);g.stroke();
  for(let i=0;i<2;i++){
   g.fillColor=ink(i?0x809784:0x586e61,a);g.roundRect(-24,-24+4*i,48,36,9);g.fill();
  }
  g.fillColor=ink(0xfff8cd,a);g.circle(0,0,5);g.fill();g.roundRect(-2,-12,4,12,2);g.fill();
 });
}
function star(g:Graphics,x:number,y:number,r:number,c:Color){
 g.fillColor=c;
 for(let j=0;j<10;j++){
  const t=PI*.5+j*PI*.2,k=j%2?r*.54:r;
  j===0?g.moveTo(x+k*cos(t),y+k*sin(t)):g.lineTo(x+k*cos(t),y+k*sin(t));
 }
 g.close();g.fill();
}
function steps(p:PopupPanel,host:Node,row:BookRow,y:number,gap:number){
 pen(p,host,'Footprints',0,y,(g,a)=>{
  for(let j=0;j<row.stages.length;j++){
   const x=gap*(j-(row.stages.length-1)*.5);
   if(row.stages[j]){
     star(g,x,-1.9,13,ink(0xac6632,a));star(g,x,.7,12.8,ink(honey,a));
     g.fillColor=ink(0xffffd1,a);g.circle(x-1,4,2.6);g.fill();
   }else{
     g.fillColor=ink(row.open?0x799786:0x958978,a*.67);
     g.circle(x,0,6.5);g.fill();g.fillColor=ink(0xfff9db,a*.59);g.circle(x,1.7,3.4);g.fill();
   }
  }
 });
}
function model(p:PopupPanel,host:Node,key:string,x:number,y:number,w:number,dim=false){
 shade(p,host,x+w*.021,y-w*.389,w*.383);
 const n=at(host,'Pin-'+key,x,y,w,w),grip=seatPostcard(p,n,key,w,dim);
 if(!grip){
  if(key==='play'||key==='next')turn(p,n,0,0);
  else if(key==='litStar')pen(p,n,'Star',0,0,(g,a)=>star(g,0,0,w*.37,ink(honey,a)));
  else if(key==='return')turn(p,n,0,0,true);
  else word(p,n,({meadow:'草甸',lake:'湖畔',tide:'海岛',sky:'天空'} as Record<string,string>)[key]||'…',0,0,35,w);
 }
 return grip;
}
/** The large landscape opens one page. Only the golden arrow continues
 * the ongoing trip. A previous region never borrows its meaning. */
export function openPocketBook(stack:PopupStack,book:Book,leafThrough:(id:Stop)=>void,run:Run){
 const p=leaf(stack,false);
 const root=p.body;
 const title=at(root,'Log',-13,p.height/2-77);
 model(p,title,'compass',-64,0,78);
 word(p,title,book.readOnly?'存档保护':book.done+' / '+book.total,45,1,38,175);
 const direct=book.rows.find(r=>r.route==='story');
 const quiet=reducedMotion();
 for(const [i,r]of book.rows.entries()){
  const y=201+i*191,active=r===direct;
  let primary:Node|undefined;
  if(active){
   pen(p,root,'Sunwash',4,p.height/2-y,(g,a)=>{
    for(let j=0;j<8;j++){
     g.fillColor=ink(0xf9cf4c,a*.052);
     g.ellipse(-2,0,305-8*j,93-7.4*j);g.fill();
    }
   });
  }
  const {root:hit,face}=action(p,'Leaf-'+r.id,active?-66:0,y,active?486:618,184);
  const shift=active?66:0;
  const onPress=model(p,face,r.id,-191+shift,-1,181,!r.open);
  const caption=at(face,'Entry',31+shift,0);
  word(p,caption,r.name,0,23,39,222,!r.open);
  steps(p,caption,r,-32,34);
  pressable(hit,face,()=>leafThrough(r.id),{onPress});
  if(active){
   const b=action(p,'Continue-'+r.id,239,y,133,168);primary=b.face;
   const grip=model(p,primary,'play',0,2,95);
   pressable(b.root,b.face,()=>run(r.id,'story'),{onPress:grip});
  }else if(!r.open)lock(p,face,239,0);
  else turn(p,face,239,0);
  if(!quiet){
   let t=-.037*i;
   p.onTick(dt=>{
    if(t>=.46)return;
    t+=dt;const u=min(1,max(0,t/.46)),dy=18*(1-u)**2*cos(u*5.1);
    hit.setPosition(hit.position.x,p.height*.5-y-dy,0);
    if(primary)primary.parent?.setPosition(239,p.height*.5-y-dy,0);
   });
  }
 }
 return p;
}
export function openPocketPage(stack:PopupStack,row:BookRow,readOnly:boolean,run:Run){
 const p=leaf(stack,true),r=row;
 const home=action(p,'ReturnBook',-269,63,118,113);
 if(stack.find('JourneyPanel')){
  p.body.getChildByName('Close')!.active=false;
  turn(p,home.face,0,0,true);
  pressable(home.root,home.face,()=>p.close(),{sound:'back'});
 }
 word(p,p.body,r.name,0,p.height*.5-82,44,371);
 const hero=action(p,'IslandModel-'+r.id,0,281,394,278);
 const turnModel=model(p,hero.face,r.id,0,0,312,false);
 if(r.open&&r.route){
   const target=r.route;
   pressable(hero.root,hero.face,()=>run(r.id,target),{onPress:turnModel});
 }
 steps(p,p.body,r,p.height*.5-465,56);
 if(!r.open||readOnly){
  if(readOnly)lock(p,p.body,0,p.height*.5-560);
  word(p,p.body,readOnly?'存档保护':'通过第 '+r.needed+' 关',0,p.height*.5-(readOnly?646:575),37,480,true);
  // One way back. Show the previous land as a little picture on the
  // path. The required count remains readable to an older companion.
  if(!readOnly){
   const from=r.id==='meadow'?'tide':r.id==='sky'?'meadow':'sky';
   model(p,p.body,from,-116,p.height*.5-706,115);
   pen(p,p.body,'Way',0,p.height*.5-702,(g,a)=>{
    for(let i=0;i<5;i++){const x=(i-2)*21;g.fillColor=ink(teal,.47*a);g.circle(x,8*cos(i*1.1),4);g.fill();}
   });
   lock(p,p.body,109,p.height*.5-701);
  }
 }else{
  const starRow=at(p.body,'Stars',0,p.height*.5-538);
  model(p,starRow,'litStar',-63,0,61);word(p,starRow,r.stars+' / '+r.stages.length*3,28,1,34,143,true);
  const actions:Passage[]=[];
  if(r.route==='story')actions.push('story');
  if(r.bonus)actions.push('challenge');
  if(r.extra)actions.push(r.extra);
  if(!actions.length){
    word(p,p.body,'先完成进行中的挑战',0,p.height*.5-694,35,471,true);
  }
  const space=actions.length===2?268:194;
  actions.forEach((act,i)=>{
   const b=action(p,'Go-'+act,(i-(actions.length-1)/2)*space,669,181,192);
   const key=act==='story'?'play':act==='challenge'?'litStar':act==='oldTide'?'return':'sky';
   const caption=act==='story'?'':act==='challenge'?'挑战':act==='oldTide'?'旧潮汐':'漫游';
   const grip=model(p,b.face,key,0,caption?23:0,caption?107:134);
   if(caption)word(p,b.face,caption,0,-65,34,171);
   pressable(b.root,b.face,()=>run(r.id,act),{onPress:grip});
  });
 }
 return p;
}

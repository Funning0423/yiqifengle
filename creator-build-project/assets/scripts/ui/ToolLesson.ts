import {Color, Graphics, Node, Sprite} from 'cc';
import {GoalModels} from '../region/StageKeepsakes';
import {uiNode, type PopupPanel} from './PopupKit';
import {reducedMotion} from './UiPrefs';

// The diagram is only a passenger on the panel's own clock. It never installs
// an input listener, starts a timer, writes the match state or spends a tool.
type P=[number,number];
type Draw=(g:Graphics,night:number,alpha:number)=>void;
const {cos,sin,PI,abs,max,min}=Math;
const ease=(v:number)=>{v=max(0,min(1,v));return v*v*(3-2*v);};
const col=(c:number,a=1)=>new Color((c>>16)&255,(c>>8)&255,c&255,Math.round(255*max(0,min(1,a))));
const paper=0xfff6d5,walnut=0x70452c,gilt=0xe8b254,jade=0x195860;
const pitch=54,aim=374,hook=64;
function paint(p:PopupPanel,host:Node,name:string,draw:Draw){
 const n=uiNode(name,host);p.tint.shape(n.addComponent(Graphics),draw);return n;
}
function at(p:PopupPanel,n:Node,x:number,y:number){
 const xy=p.at(x,y);n.setPosition(xy[0],xy[1],0);
}
function circle(g:Graphics,x:number,y:number,r:number,c:Color){
 g.fillColor=c;g.circle(x,-y,r);g.fill();
}
function ring(g:Graphics,x:number,y:number,r:number,w:number,c:Color){
 g.strokeColor=c;g.lineWidth=w;g.circle(x,-y,r);g.stroke();
}
function box(g:Graphics,x:number,y:number,w:number,h:number,r:number,c:Color){
 g.fillColor=c;g.roundRect(x-w/2,-y-h/2,w,h,r);g.fill();
}
function line(g:Graphics,path:P[],w:number,c:Color){
 g.strokeColor=c;g.lineWidth=w;g.moveTo(path[0][0],-path[0][1]);
 for(let i=1;i<path.length;i++)g.lineTo(path[i][0],-path[i][1]);g.stroke();
 for(const [x,y] of path)circle(g,x,y,w/2,c);
}
function star(g:Graphics,x:number,y:number,r:number,c:Color){
 g.fillColor=c;
 for(let i=0;i<8;i++){
  const t=PI*i/4,s=i%2?r*.398:r;
  if(i===0)g.moveTo(x+s,-y);else g.lineTo(x+cos(t)*s,-y+sin(t)*s*1.14);
 }
 g.close();g.fill();
}
// Rows and columns are logical board coordinates, including the tapped tile.
function band(kind:string,x:number,z:number){
 const d=max(abs(x),abs(z));
 if(kind==='windBell')return x===0||z===0?d:-1;
 return d<=(kind==='tideBottle'?2:1)?d:-1;
}
function socket(g:Graphics,n:number,a:number){
 // The tool is its own illustration. Keep only its small contact shadow.
 for(let i=0;i<5;i++){
  g.fillColor=col(n>.5?0x134c4c:0x684715,a*.055);
  g.ellipse(0,-54,86-i*8,14-i*1.85);g.fill();
 }
}
function grid(kind:string,g:Graphics,n:number,a:number){
 const night=n>.5,wind=kind==='windBell',tide=kind==='tideBottle';
 const face=col(wind?0x66bfed:tide?0x45d5b9:0xffc14a,a),edge=col(wind?0x2678a6:tide?0x0d907c:0xd68026,a);
 const shade=col(night?0x365d5b:0x45756b,a),frost=col(night?0x517979:0x639084,a);
 const sprout=col(night?0xa1bfb1:0xb0c9ad,a*.75),white=col(0xfff6d3,a);
 box(g,0,0,397,397,36,col(night?0x284c4d:0x38766a,a));
 for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){
  const x=u*pitch,y=v*pitch,which=band(kind,u,v);
  if(which<0){
   box(g,x,y,48,48,11,shade);
   box(g,x,y-2,48,44,10,frost);
   // A pale grain on the resting tile, distinct from a removed tile.
   circle(g,x,y-1,7,sprout);
   continue;
  }
  box(g,x,y,50,50,11,edge);
  box(g,x,y-2,50,46,11,face);
  if(!which){
   circle(g,x,y-2,18,col(0x174853,a));
   circle(g,x,y-2,11,white);circle(g,x,y-2,5,col(0x174853,a));
  }else if(wind){
   const dx=Math.sign(u),dy=Math.sign(v);
   line(g,[[x-6*dx+dy*10,y-6*dy-dx*10-2],[x+6*dx,y+6*dy-2],[x-6*dx-dy*10,y-6*dy+dx*10-2]],5.8,white);
  }else if(tide){
   g.lineWidth=4.5;g.strokeColor=white;g.moveTo(x-14,1-y);
   g.bezierCurveTo(x-5,14-y,x+5,-10-y,x+14,3-y);g.stroke();
  }else star(g,x,y-2,13,white);
 }
}
// One continuous outline, the fingertip at local (0,0). No emoji font.
function hand(g:Graphics,n:number,a:number){
 const outline=col(0x5c3826,a),warm=col(paper,a*(1-.03*n));
 const shape=(x:number,y:number)=>{
  g.moveTo(x-7,2-y);
  g.bezierCurveTo(x-2,10-y,x+8,7-y,x+13,-1-y);
  g.lineTo(x+32,-24-y);
  g.bezierCurveTo(x+32,-15-y,x+43,-14-y,x+49,-22-y);
  g.bezierCurveTo(x+54,-18-y,x+62,-20-y,x+66,-27-y);
  g.bezierCurveTo(x+72,-25-y,x+80,-30-y,x+83,-39-y);
  g.bezierCurveTo(x+90,-55-y,x+80,-63-y,x+83,-72-y);
  g.lineTo(x+51,-94-y);
  g.bezierCurveTo(x+43,-84-y,x+32,-83-y,x+20,-79-y);
  g.lineTo(x+2,-68-y);
  g.bezierCurveTo(x-8,-59-y,x+1,-48-y,x+13,-52-y);
  g.lineTo(x+25,-56-y);g.lineTo(x-6,-14-y);
  g.bezierCurveTo(x-10,-9-y,x-11,-3-y,x-7,2-y);g.close();
 };
 shape(3,7);g.fillColor=col(0x3f2715,a*.29);g.fill();
 shape(0,0);g.fillColor=warm;g.fill();shape(0,0);g.lineWidth=5;g.strokeColor=outline;g.stroke();
 line(g,[[32,24],[40,35]],3.5,col(0xc89462,a));line(g,[[49,22],[55,31]],3.4,col(0xc89462,a));
 line(g,[[66,27],[69,34]],3.2,col(0xc89462,a));
 line(g,[[27,72],[46,78],[57,87]],6,col(0xf4cb87,a));
 line(g,[[56,93],[85,72]],24,outline);line(g,[[56,93],[85,72]],16,col(0x34867d,a));
 circle(g,79,76,4,col(0xffd267,a));
}
// The collecting net, sun seed and shears all accept a target, but only
// the net removes a piece on the first touch. This little board has no
// controller. Its illustrations reuse the three-dimensional goal models.
type LocalTool='tideNet'|'sunSeed'|'starShears';
const examples:Record<LocalTool,string>={tideNet:'mainline-02',sunSeed:'mainline-05',starShears:'mainline-09'};
const catchSites:P[]=[[0,0],[-2,-3],[1,-2],[3,-1],[-3,1],[2,2],[-1,3]];
const briars:P[]=[[-1,-1],[1,0],[-1,1]];
const grass:P[]=[[0,0],[1,-1],[0,1]];
const beyond:P[]=[[-2,0],[1,-2],[2,2]];
const scenery:P[]=[[-3,-2],[0,-3],[2,-3],[-1,-2],[-2,-1],[2,-1],[3,0],[-2,2],[1,2],[3,3],[-3,3]];
function cutGrass(g:Graphics,x:number,y:number,a:number){
 const shadow=col(0x186448,a),fresh=col(0x88c533,a),sun=col(0xd7eb64,a);
 for(let s=0;s<4;s++){
  const t=(s+.5)*PI/2,X=x+cos(t)*22,Y=y+sin(t)*22;
  circle(g,X,Y+1,8.7,shadow);circle(g,X,Y-1,7.5,fresh);circle(g,X-2,Y-4,2.9,sun);
  circle(g,x+cos(t+.39)*21,y+sin(t+.39)*21,4.5,fresh)
 }
}
function briar(g:Graphics,x:number,y:number,s:number,a:number){
 const b:P[]=[[x-19,y+14*s],[x-8,y+10*s],[x+5,y-7*s],[x+19,y-14*s]];
 line(g,b,12,col(0x5b3224,a));line(g,b,7,col(0xb7602d,a));
 line(g,[[x-18,y+12*s],[x-8,y+8*s],[x+4,y-8*s],[x+16,y-13*s]],2.5,col(0xffc96e,a));
 line(g,[[x+9,y-7*s],[x+8,y-17*s]],5,col(0x824422,a));
}
function columnBadge(g:Graphics,a:number){
 ring(g,0,0,23,6,col(0x89502b,a));ring(g,0,0,23,3.4,col(gilt,a));
 for(const s of [-1,1]){
  const arrow:P[]=[[-10,16*s],[0,25*s],[10,16*s]];
  line(g,arrow,9,col(0x6a3e22,a));line(g,arrow,5,col(0xfffaab,a))
 }
}
function localGrid(g:Graphics,kind:LocalTool,n:number,a:number){
 const dusk=n>.5;
 box(g,0,0,397,397,36,col(dusk?0x284c4d:0x397368,a));
 const edge=col(dusk?0x275155:0x376964,a);
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
  const x=i*pitch,y=j*pitch,centre=!x&&!y;
  box(g,x,y,49,49,11,edge);
  box(g,x,y-2,49,45,11,col(centre?0x24898b:dusk?0x476c73:0x60867f,a));
  circle(g,x,y-1,7,col(dusk?0xadcdba:0xd2e4c9,.56*a));
 }
 if(kind==='starShears'){
  // The outer crossed roots are controls: nothing beyond this square changes.
  for(const [i,j] of beyond){
   briar(g,i*pitch,j*pitch,-1,a);briar(g,i*pitch,j*pitch,1,a)
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
   box(g,i*pitch,j*pitch-2,49,45,11,col(0xe0df63,.26*a))
 }
}
// This fallback is also visible while the regional art bundle is loading.
export function localToolBadge(p:PopupPanel,host:Node,kind:string){
 const icon=paint(p,host,'LocalTool-'+kind,(g,_n,a)=>{
  const rim=col(0x784327,a),metal=col(0xffc34f,a),shine=col(paper,a);
  if(kind==='tideNet'){
   line(g,[[14,14],[43,43]],15,rim);line(g,[[14,14],[43,43]],8,metal);
   const x=-10,y=-11;
   circle(g,x,y,40,col(0x267d80,a));ring(g,x,y,40,10,rim);ring(g,x,y,40,6,metal);
   for(let j=-2;j<=2;j++){
    const v=j*12,u=Math.sqrt(36*36-v*v);
    line(g,[[x+v,y-u],[x+v,y+u]],3,shine);line(g,[[x-u,y+v],[x+u,y+v]],3,shine)
   }
   star(g,x,y,18,metal)
  }else if(kind==='sunSeed'){
   for(let j=0;j<10;j++){
    const u=cos(PI*j/5),v=sin(PI*j/5);
    line(g,[[35*u,35*v-13],[45*u,45*v-13]],6,metal)
   }
   circle(g,0,-13,29,metal);circle(g,-3,-17,23,shine);
   line(g,[[0,24],[-3,-8],[13,-17]],6,col(0x679b29,a));
   circle(g,16,-20,10,col(0x9cd62a,a));circle(g,0,27,21,rim);
   line(g,[[-9,17],[-11,27],[-8,34]],5,shine)
  }else{
   for(const d of [-1,1]){
    ring(g,27*d,29,17,12,rim);ring(g,27*d,29,17,7,metal);
    line(g,[[17*d,16],[-25*d,-42]],12,rim);line(g,[[17*d,16],[-25*d,-42]],7,shine)
   }
   star(g,0,-6,17,metal)
  }
 });at(p,icon,0,hook);return icon;
}
function localLesson(p:PopupPanel,kind:LocalTool,stageId:string|undefined){
 const net=kind==='tideNet',sun=kind==='sunSeed',shears=kind==='starShears',still=reducedMotion();
 const id=stageId&&/^mainline-\d\d$/.test(stageId)?stageId:examples[kind];
 const board=paint(p,p.body,'ToolFootprint-'+kind,(g,n,a)=>localGrid(g,kind,n,a));
 at(p,board,0,aim);
 const models=new GoalModels();
 p.root.once(Node.EventType.NODE_DESTROYED,()=>models.dispose());
 // Local coordinates of the mini-board also suit animation: no per-frame
 // textures, mesh rebuilds, scene cameras or touch listeners.
 const actors=uiNode('Keepsakes',p.body);at(p,actors,0,aim);
 function piece(x:number,y:number,type:number,size:number){
  const frame=models.get(id,'type'+type);
  let node:Node;
  if(frame){
   node=uiNode('Sample-'+type,actors,size,size);
   const sprite=node.addComponent(Sprite);sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.trim=false;
   sprite.spriteFrame=frame;p.tint.sprite(sprite,'ui')
  }else{
   node=paint(p,actors,'Sample-'+type,(g,_n,a)=>{
    const ink=col([0xdc3e36,0x87cb4a,0x798eff,0xfff4ca,0xffbd36,0x45e0cf][type],a);
    circle(g,0,1,size*.37,col(walnut,a));circle(g,0,-1,size*.33,ink);star(g,-4,-6,6,col(paper,a))
   })
  }
  node.setPosition(x*pitch,-y*pitch,0);return node
 }
 // The colour and the contour both identify each family. A red piece is
 // never left behind in the net example, including at the edge of the board.
 for(let i=0;i<scenery.length;i++){
  const [x,y]=scenery[i];
  if(sun&&!x)continue;
  piece(x,y,[1,5,2,4,3][i%5],35)
 }
 const focus:Array<{n:Node;x:number;y:number;delay:number}>=[];
 const selected=(x:number,y:number,k:number,delay:number)=>{
  const n=piece(x,y,k,44);
  focus.push({n,x:x*pitch,y:-y*pitch,delay});
 };
 if(net){
  for(const [x,y] of catchSites)selected(x,y,0,Math.hypot(x,y)*.046)
 }else if(sun){
  for(let j=-3;j<=3;j++)selected(0,j,[4,1,3,0,5,2,4][j+3],.107*abs(j))
 }else{
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)piece(i,j,(i+2*j+6)%6,31)
 }
 let remove:Node|undefined,badge:Node|undefined;
 if(shears){
  paint(p,actors,'OneRootRemains',(g,_n,a)=>{
   for(const [i,j] of briars)briar(g,pitch*i,pitch*j,-1,a)
  });
  remove=paint(p,actors,'CutOneLayer',(g,_n,a)=>{
   for(const [i,j] of briars)briar(g,pitch*i,pitch*j,1,a);
   for(const [i,j] of grass)cutGrass(g,pitch*i,pitch*j,a)
  })
 }
 if(sun)badge=paint(p,actors,'NewColumn',(g,_n,a)=>columnBadge(g,a));
 const glow=paint(p,actors,'Affected-'+kind,(g,_n,a)=>{
  if(net){
   for(const [i,j] of catchSites)ring(g,pitch*i,pitch*j,23,3.5,col(0xffe684,a))
  }else if(sun){
   for(let j=-3;j<=3;j++)if(j){
    const s=Math.sign(j);
    line(g,[[-8,j*pitch-12*s],[0,j*pitch-5*s],[8,j*pitch-12*s]],6,col(0x193f4b,a));
    line(g,[[-8,j*pitch-12*s],[0,j*pitch-5*s],[8,j*pitch-12*s]],3.5,col(0xffdf79,a))
   }
  }else{
   g.strokeColor=col(0xffe49b,a);g.lineWidth=5;g.roundRect(-81,-81,162,162,15);g.stroke()
  }
 });
 const glitter=paint(p,actors,'Effect-'+kind,(g,_n,a)=>{
  const burst=(x:number,y:number)=>{
   star(g,x-15,y-14,10,col(0xffe36e,a));star(g,x+14,y+10,6,col(paper,a));
  };
  if(net)for(const [x,y] of catchSites)burst(x*pitch,y*pitch);
  else if(sun)burst(0,0);
  else{
   for(const [x,y] of briars)burst(x*pitch,y*pitch);
   for(const [x,y] of grass)burst(x*pitch,y*pitch)
  }
 });
 const taps=paint(p,p.body,'TouchHalo',(g,_n,a)=>{
  ring(g,0,0,29,5,col(0x713c23,a*.74));ring(g,0,0,26,4,col(0xfff8cc,a));
 });
 const glove=paint(p,p.body,'TapGesture',hand);
 if(still){
  // Keep the changed cells marked without moving the hand over the outcome.
  at(p,taps,0,aim);at(p,glove,17,aim+18);glove.setScale(.66,.66,1);
  return
 }
 let elapsed=0;
 const sync=()=>{
  const t=elapsed,second=sun&&t>2.43;
  const reach=ease((t-.62)/.796),away=ease((t-1.658)/.486);
  const returnToSeed=second?ease((t-2.53)/.491):0,release=second?ease((t-3.28)/.404):0;
  const lift=away-returnToSeed+release;
  const down=1-.184*(sin(PI*ease((t-.227)/.401))+sin(PI*ease((t-1.366)/.386))+sin(PI*ease((t-2.963)/.373)));
  const k=.872*down*ease((t+.021)/.236)*(1-ease((t-(sun?3.521:2.246))/.226));
  const x=44*(1-reach)+83*sin(PI*reach)+3*reach+118*lift;
  const y=hook+33+(aim-hook-30)*reach+68*lift;
  const active=k>.01;
  if(glove.active!==active)glove.active=active;
  if(active){glove.setPosition(x,p.height*.5-y,0);glove.setScale(k,k,1)}
  const first=t<1,pulse=(t-(first?.407:second?3.121:1.534))/.346;
  taps.active=pulse>=0&&pulse<=1;
  if(taps.active){
   const u=.68+.64*ease(pulse);taps.setPosition(first?44:0,p.height*.5-(first?hook+33:aim),0);taps.setScale(u,u,1)
  }
  glow.active=net?t>1.426&&t<2.045:sun?t>3.086&&t<3.76:t>1.339&&t<2.945;
  glitter.active=t>1.776&&t<2.086;
  if(remove)remove.active=t<1.812;
  if(badge){
   badge.active=t>1.613&&t<3.285;
   if(badge.active){const q=ease((t-1.612)/.203),u=.65+.35*q+.168*sin(PI*q);badge.setScale(u,u,1)}
  }
  for(let i=0;i<focus.length;i++){
   const it=focus[i],node=it.n;
   const q=ease((t-(net?1.915:3.248)-it.delay)/(net?.729:.239));
   node.active=q<1;
   if(!node.active)continue;
   const scale=(1-q)*(1+.076*sin(PI*q));
   node.setScale(scale,scale,1);
   if(net)node.setPosition(it.x*(1-q)+(it.x<0?-1:1)*39*sin(PI*q),it.y*(1-q)+(aim-hook)*q+26*sin(PI*q),0)
  }
 };
 sync();
 p.onTick(dt=>{if(!p.alive||p.isClosing)return;elapsed=(elapsed+dt)%(sun?4.701:3.535);sync()});
}

export function toolLesson(p:PopupPanel,kind:string,stageId?:string):Node{
 // Keep the deferred hero below the moving finger, even on a cold load.
 p.plank.active=false;
 const badge=paint(p,p.body,'ToolEnamel',socket);at(p,badge,0,hook);
 const art=uiNode('ToolPortrait',p.body);
 if(kind==='tideNet'||kind==='sunSeed'||kind==='starShears'){
  localLesson(p,kind,stageId);return art
 }
 const gridNode=paint(p,p.body,'ToolFootprint-'+kind,(g,n,a)=>grid(kind,g,n,a));at(p,gridNode,0,aim);
 const still=reducedMotion();
 const taps=paint(p,p.body,'TouchHalo',(g,_n,a)=>{
  ring(g,0,0,29,4,col(0x9d5c2b,a*.68));ring(g,0,0,26,4,col(0xfff9cb,a));
 });
 const strokes:Node[]=[];
 if(!still){
  const range=kind==='windBell'?3:kind==='tideBottle'?2:1;
  for(let k=1;k<=range;k++){
   const layer=paint(p,p.body,'ToolWave-'+k,(g,_n,a)=>{
    const c=col(0xfffce2,a*.45);
    for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){
     if(band(kind,u,v)!==k)continue;
     box(g,u*pitch,v*pitch-2,49,46,11,c);
     star(g,u*pitch+14,v*pitch-17,9,col(0xfffeed,a));
    }
   });
   at(p,layer,0,aim);layer.active=false;strokes.push(layer);
  }
 }
 const glove=paint(p,p.body,'TapGesture',hand);
 const place=(x:number,y:number,s:number)=>{at(p,glove,x,y);glove.setScale(s,s,1);};
 at(p,taps,0,aim);place(12,aim+14,.94);
 if(still)return art;
 let time=0;
 const sync=()=>{
  const t=time,move=ease((t-.66)/.78),away=ease((t-1.83)/.65);
  const press=1-.15*(sin(PI*ease((t-.24)/.37))+sin(PI*ease((t-1.4)/.35)));
  const scale=.96*press*ease((t+.02)/.25)*(1-ease((t-2.52)/.27));
  const x=53*(1-move)+88*sin(PI*move)+5*move+148*away;
  const y=hook+30+(aim-hook-25)*move+84*away;
  glove.active=scale>.01;if(glove.active)place(x,y,scale);
  const first=t<1,pulse=(t-(first?.41:1.53))/.38;
  taps.active=pulse>=0&&pulse<=1;
  if(taps.active){at(p,taps,first?47:0,first?hook+26:aim);const s=.63+ease(pulse)*.72;taps.setScale(s,s,1);}
  for(let j=0;j<strokes.length;j++){const q=t-1.73-j*.13;strokes[j].active=q>=0&&q<.21;}
 };
 sync();p.onTick(dt=>{if(!p.alive||p.isClosing)return;time=(time+dt)%3.41;sync();});
 return art;
}
export function gotIt(p:PopupPanel,button:Node){
 if(button.getChildByName('Face')?.getChildByName('StoryObject'))return;
 const face=button.getChildByName('Face');if(!face)return;
 paint(p,face,'ConfirmMark',(g,_n,a)=>{
  const points:P[]=[[-26,-2],[-8,16],[27,-19]];
  line(g,[[-26,2],[-8,20],[27,-15]],14,col(0x154242,a*.92));
  line(g,points,12,col(0xfff7d5,a));
 });
}

/** Decorations live on the existing pressable face. The panel keeps its
 * hit-test rectangle, input lifetime, result reflow and disabled-state text. */
export function pauseStamp(p:PopupPanel){
 p.plank.setPosition(0,p.height*.5-54,0);p.plank.setScale(.8,.8,1);
 paint(p,p.plank,'PauseStamp',(g,_n,a)=>{
  for(const x of [-15,15]){
   box(g,x,3,18,47,7,col(walnut,a*.74));
   box(g,x,0,18,47,7,col(jade,a));
   box(g,x-2,-3,6,36,3,col(0x498779,a));
  }
 });
}
export function resultStamp(p:PopupPanel,success:boolean){
 paint(p,p.plank,'JourneyStamp',(g,_n,a)=>{
  const c=col(jade,a),shine=col(0xffcd56,a);
  if(success){
   // Enamel trophy with curled handles.
   for(const s of [-1,1])ring(g,23*s,-9,12,6,c);
   line(g,[[0,8],[0,24]],8,c);line(g,[[-18,25],[18,25]],7,c);
   g.moveTo(-25,25);g.lineTo(25,25);
   g.bezierCurveTo(25,-28,-25,-28,-25,25);g.close();g.fillColor=c;g.fill();
   star(g,0,-8,12,shine);
  }else{
   line(g,[[-23,-26],[23,-26]],6,c);line(g,[[-23,26],[23,26]],6,c);
   line(g,[[-18,-23],[-18,-15],[18,16],[18,23]],5,c);
   line(g,[[18,-23],[18,-15],[-18,16],[-18,23]],5,c);
   line(g,[[-9,18],[0,12],[9,18]],6,col(0xc87a26,a));
  }
 });
}
export function resultGlyph(p:PopupPanel,button:Node,h:number,primary:boolean){
 if(button.getChildByName('Face')?.getChildByName('StoryObject'))return;
 if(button.name!=='Next'&&button.name!=='Home'&&button.name!=='Replay')return;
 const face=button.getChildByName('Face');if(!face)return;
 const label=face.getChildByName('Label');if(label)label.active=false;
 let glyph=face.getChildByName('JourneyGlyph');
 if(!glyph)glyph=paint(p,face,'JourneyGlyph',(g,_n,a)=>{
  const c=col(primary?paper:walnut,a);
  if(button.name==='Next'){
   line(g,[[-14,0],[14,0]],5.6,c);line(g,[[2,-12],[14,0],[2,12]],5.6,c);
  }else if(button.name==='Replay'){
   // The open part of the loop leaves room for the return arrow.
   g.moveTo(-10,7);g.bezierCurveTo(0,21,20,6,10,-7);
   g.bezierCurveTo(3,-17,-11,-12,-12,-2);g.lineWidth=5;g.strokeColor=c;g.stroke();
   line(g,[[-9,-15],[-10,-6],[0,-6]],4.6,c);
  }else if(p.options.name==='PausePanel'||p.options.name==='ResultPanel'){
   // The same single elbow when the 3D strip is unavailable.
   line(g,[[-14,-4],[3,-4],[8,-3],[11,0],[13,5],[13,10]],5.4,c);
   line(g,[[-4,-13],[-15,-4],[-4,5]],5.4,c);
  }else{
   line(g,[[-15,-1],[0,-14],[15,-1]],4.7,c);
   line(g,[[-11,-3],[-11,12],[-4,12],[-4,4],[4,4],[4,12],[11,12],[11,-3]],4.1,c);
  }
 });
 glyph.setScale(h/56,h/56,1);
}


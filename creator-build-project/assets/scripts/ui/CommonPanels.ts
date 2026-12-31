import { Color, Graphics, Label, Mask, Node, ScrollView, Sprite, SpriteFrame, UIOpacity, UITransform, isValid } from 'cc';
import { GameAudio } from '../audio/GameAudio';
import { BUILD_SHA, BUILD_VERSION } from '../BuildInfo';
import { ResultChest3D } from '../ResultChest3D';
import {seatBagObject,seatObject} from './StoryShelf';
import { finishAction, finishPanel } from './BoardFinish';
import { gotIt, toolLesson, localToolBadge } from './ToolLesson';
import { BoardArt, HERO_KEYS, TOOL_KEYS, toolDisplaySize } from './BoardArt';
import { CONTENT_BOTTOM, CONTENT_TOP, PopupPanel, PopupStack, makeLabel, measure, pressable, uiNode } from './PopupKit';
import { markToolSeen, musicOn, reducedMotion, setMusicOn, setReducedMotion, setVibrateEnabled, vibrate, vibrateEnabled } from './UiPrefs';
/** Panels shared by the board and the island (INTEGRATION §3 / r2 / r3): settings, about, licence text, bag, first-get
 *  tool intro and the reward claim ("获得"). Layout numbers are the 750-design px of c-popups/src/compose*.py. */
export interface ToolArtSource { frame(kind: string): SpriteFrame | null }
export function buildLabel(): string { return BUILD_VERSION + ' · 构建 ' + BUILD_SHA; }
export const LICENSES: ReadonlyArray<readonly [string, string, string]> = [
  ['霞鹜文楷 LXGW WenKai', 'SIL OFL 1.1', 'licenses/lxgw-wenkai-ofl'],
  ['Fredoka', 'SIL OFL 1.1', 'licenses/fredoka-ofl'],
  ['Babel 辅助代码', 'MIT', 'licenses/babel-helpers-mit'],
];
/** Seen-tool ids written to qfl.ui.seenTools (art names, INTEGRATION §7 example). */
export const SEEN_ID: Record<string, string> = { bomb: 'starlight', windBell: 'windbell', tideBottle: 'tidebottle',
  tideNet: 'tideNet', sunSeed: 'sunSeed', starShears: 'starShears' };
export const INTRO_TEXT: Record<string, readonly [string, string]> = {
  bomb: ['轻点任意一格，', '星光会清掉它和四周一圈（3×3）。'],
  windBell: ['轻点一格，', '风铃声沿着这一行和这一列吹开。'],
  tideBottle: ['轻点一格，', '潮水漫过以它为中心的 5×5。'],
  tideNet: ['点一枚棋子，', '潮汐网会收走棋盘上所有同色棋子。'],
  sunSeed: ['点一枚普通棋子，让它变成竖线棋子。', '再点这枚棋子，就能消掉这一列。'],
  starShears: ['在苔藓或根须附近落剪，', '剪掉周围九格内的苔藓和一层根须，棋子还在。'],
};
function dayNight(): { mode: string; toggle: () => any } | null {
  const g = (globalThis as any).__worldDayNight; if (!g || typeof g.snapshot !== 'function') return null;
  try { return { mode: g.snapshot()?.mode === 'night' ? 'night' : 'day', toggle: () => g.toggle() }; } catch (e) { return null; }
}
function iconRow(p: PopupPanel, icon: string, label: string, y: number, ih = 56) {
  let raised=false;
  if(icon==='popup/icon_sfx'||icon==='popup/icon_music'){
   const item=uiNode(icon==='popup/icon_music'?'AudioMusic':'AudioSound',p.body,ih,ih),a=p.at(-268+ih/2,y);
   item.setPosition(a[0],a[1],0);uiNode('Face',item,ih,ih);
   raised=seatObject(p,item,ih*1.51);
  }
  if(!raised)p.sprite(icon,-268+ih/2,y,undefined,ih);
  p.text(label, -340 + 72 + ih + 18, y, 32, 'brown', { align: 'left', width: 260 });
}
export function toolArt(p: PopupPanel, kind: string, x: number, y: number, w: number, legacy?: ToolArtSource | null, parent?: Node): Sprite | null {
  const key = TOOL_KEYS[kind];
  if (key && BoardArt.shared().frame(key)) { const box = toolDisplaySize(kind, w); return p.sprite(key, x, y, box.width, box.height, 'ui', parent); }
  const f = legacy?.frame(kind); if (!f) return null;
  const pos = p.at(x, y), n = uiNode('ToolArt-' + kind, parent || p.body, w * 0.78, w * 0.78); n.setPosition(pos[0], pos[1], 0);
  const s = n.addComponent(Sprite); s.sizeMode = Sprite.SizeMode.CUSTOM; s.spriteFrame = f; p.tint.sprite(s, 'ui'); return s;
}
// ---------------- settings ----------------
/** System-panels SPEC §2: one control type (switch) — 音乐 · 音效 · 震动 ┆ 夜色 · 减少动态 ┆ 关于. Whole row is the hit area. */
export const SETTINGS_ROWS = ['MusicToggle', 'SfxToggle', 'VibrateToggle', 'NightToggle', 'ReducedMotion'] as const;
export function openSettings(stack: PopupStack, opts: { onClose?: () => void; onAbout?: () => void } = {}): PopupPanel {
  const RH = 112, y0 = 164, gap = 20, ph = 838;
  const p = stack.open({ name: 'SettingsPanel', height: ph, title: '', closable: true, onClose: opts.onClose });
  p.plank.active=false;finishPanel(p);
  p.text('设置',0,66,42,'brown');
  const ys = [y0, y0 + RH, y0 + RH * 2, y0 + RH * 3 + gap, y0 + RH * 4 + gap];
  const row = (i: number, icon: string, label: string, on: boolean, change: (on: boolean) => void, name: string, enabled = true) => {
    const hit = uiNode('Row-' + name, p.body, 600, RH), hp = p.at(0, ys[i]); hit.setPosition(hp[0], hp[1], 0);
    iconRow(p, icon, label, ys[i]);
    const t = p.toggle(236, ys[i], 56, on, change, name);
    if (!enabled) { const op = t.node.addComponent(UIOpacity); op.opacity = 115; t.node.on(Node.EventType.TOUCH_START, (e: any) => { if (e) e.propagationStopped = true; }, null, true); return t; }
    pressable(hit, hit, () => { const v = !t.value(); t.set(v, true); change(v); }, { sound: 'button' });
    return t;
  };
  row(0, 'popup/icon_music', '音乐', musicOn(GameAudio.instance), on => setMusicOn(GameAudio.instance, on), 'MusicToggle');
  row(1, 'popup/icon_sfx', '音效', !(GameAudio.instance?.isSfxMuted() ?? false), on => { GameAudio.instance?.setSfxMuted(!on); }, 'SfxToggle');
  row(2, 'popup/icon_vibrate', '震动', vibrateEnabled(), on => { setVibrateEnabled(on); if (on) vibrate('light'); }, 'VibrateToggle');
  const dn = dayNight();
  row(3, 'popup/icon_moon', '夜色', dn?.mode === 'night', on => { const now = dayNight(); if (!now) return; if ((now.mode === 'night') !== on) { try { now.toggle(); } catch (e) { console.warn('[SETTINGS] day/night', String(e)); } } }, 'NightToggle', !!dn);
  row(4, 'popup/icon_motion', '减少动态', reducedMotion(), on => setReducedMotion(on), 'ReducedMotion');
  const y = ys[4] + RH / 2 + 56;
  const about = uiNode('AboutRow', p.body, 560, 108); const ap = p.at(0, y); about.setPosition(ap[0], ap[1], 0);
  const version = p.text('关于游戏  ›', 0, y, 32, 'teal', { width: 560, name: 'BuildLabel' });
  pressable(about, version.node, () => (opts.onAbout || (() => openAbout(stack)))(), { sound: 'button' });
  return p;
}
// ---------------- about + licences ----------------
export function openAbout(stack: PopupStack): PopupPanel {
  const RH = 72, ph = 354 + LICENSES.length * RH;
  const p = stack.open({ name: 'AboutPanel', height: ph, title: '', closable: true });
  p.plank.active=false;finishPanel(p);
  p.text('咦，起风了', 0, 98, 50, 'brown');
  p.text(buildLabel(), 0, 162, 28, 'brown2', { bold: false, name: 'BuildLabel' });
  let y = 208;
  for (let i = 0; i < LICENSES.length; i++) {
    const cy = y + RH * i + RH / 2; p.text(LICENSES[i][0], -276, cy, 30, 'brown', { align: 'left', width: 338 }); p.text(LICENSES[i][1], 276, cy, 28, 'brown2', { align: 'right', width: 200, bold: false });
  }
  y += LICENSES.length * RH + 62;
  const link = p.text('许可全文  ›', 0, y, 32, 'teal', { name: 'LicenseCaption' });
  const hit=uiNode('LicenseLink',p.body,500,108);hit.setPosition(0,p.at(0,y)[1],0);
  pressable(hit, link.node, () => openLicenses(stack), { sound: 'button' });
  return p;
}
export function openLicenses(stack: PopupStack): PopupPanel {
  const ph = 1040, p = stack.open({ name: 'LicensePanel', height: ph, title: '', closable: true });
  p.plank.active=false;finishPanel(p);
  p.text('许可全文',0,58,40,'brown');
  const w = 560, h = ph - CONTENT_TOP - CONTENT_BOTTOM, view = uiNode('LicenseView', p.body, w, h); const vp = p.at(0, CONTENT_TOP + h / 2); view.setPosition(vp[0], vp[1], 0);
  view.addComponent(Mask);
  const content = uiNode('LicenseContent', view, w, h); content.getComponent(UITransform)!.setAnchorPoint(0.5, 1); content.setPosition(0, h / 2, 0);
  const sv = view.addComponent(ScrollView); sv.content = content; sv.horizontal = false; sv.vertical = true; sv.inertia = true; sv.elastic = true; sv.brake = 0.6;
  const art = BoardArt.shared(); let cursor = 0;
  const add = (text: string, size: number, role: 'brown' | 'brown2') => {
    const lines = Math.max(1, Math.ceil(measure(text, size) / (w - 16)) + (text.split('\n').length - 1)), hh = Math.ceil(lines * size * 1.4) + 8;
    const l = makeLabel(content, text, 0, -cursor - hh / 2, size, { width: w - 8, height: hh, bold: false, lines: Math.max(2, lines) });
    l.overflow = Label.Overflow.RESIZE_HEIGHT; l.horizontalAlign = Label.HorizontalAlign.LEFT; p.tint.label(l, role); cursor += hh + 8;
  };
  const load = (i: number) => {
    if (!isValid(content, true))return;
    if (i >= LICENSES.length) { content.getComponent(UITransform)!.setContentSize(w, Math.max(h, cursor)); return; }
    void art.text(LICENSES[i][2]).then(text => {
      if (!isValid(content, true)) return;
      add(LICENSES[i][0] + ' · ' + LICENSES[i][1], 28, 'brown');
      const paragraphs = (text || '（许可文本暂时无法读取）').replace(/\r/g, '').split(/\n\s*\n/);
      for (let k = 0; k < paragraphs.length; k++) { const t = paragraphs[k].replace(/\n(?!\s)/g, ' ').trim(); if (t) add(t, 27, 'brown2'); }
      cursor += 24; load(i + 1);
    });
  };
  load(0);
  return p;
}
// Small cut-paper illustrations share the popup's lighting and fade. Coordinates
// are local to the object, with positive Y up. Neither a texture nor a render
// target is allocated per collectible.
type Draw = (g:Graphics,night:number,a:number)=>void;
function drawing(p:PopupPanel,host:Node,name:string,x:number,y:number,draw:Draw){
  const n=uiNode(name,host);n.setPosition(x,y,0);
  p.tint.shape(n.addComponent(Graphics),draw);return n;
}
function pigment(rgb:number,a:number,night=0){
  const k=1-.19*night;
  return new Color(Math.round((rgb>>>16)*k),Math.round((rgb>>8&255)*k),Math.round((rgb&255)*(1-.09*night)),Math.round(255*a));
}
function lozenge(g:Graphics,c:Color,x:number,y:number,w:number,h:number){
  g.fillColor=c;g.ellipse(x,y,w,h);g.fill();
}
function leafShape(g:Graphics,c:Color,points:number[]){
  g.fillColor=c;g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.close();g.fill();
}
function glimmer(g:Graphics,x:number,y:number,r:number,a:number){
  leafShape(g,pigment(0xe69b39,a),[x,y+r*1.3,x+r*.27,y+r*.2,x+r,y,x+r*.23,y-r*.22,x,y-r*1.26,x-r*.22,y-r*.26,x-r,y,x-r*.25,y+r*.22]);
  lozenge(g,pigment(0xfffee2,a),x,y,r*.33,r*.53);
}
function rest(p:PopupPanel,host:Node,x:number,y:number,w:number,strength=1){
  return drawing(p,host,'SoftShadow',x,y,(g,n,a)=>{
    for(let j=0;j<4;j++){
      const r=w*(1-j*.16);
      lozenge(g,pigment(0x543b2c,(.043+j*.02)*a*strength,n),0,0,r,r*.16);
    }
  });
}
const CHARM_NAMES:Record<string,string>={
  seaRibbon:'海风缎带',paperPlane:'纸飞机',pairedBells:'双铃铛',cloudCrown:'云朵冠',starBrooch:'星光胸针',
};
function charm(p:PopupPanel,host:Node,id:string,width:number){
  const n=drawing(p,host,'Charm-'+id,0,0,(g,night,a)=>{
    const c=(rgb:number,opacity=1)=>pigment(rgb,opacity*a,night);
    const oval=(x:number,y:number,w:number,h:number,rgb:number)=>lozenge(g,c(rgb),x,y,w,h);
    const facet=(rgb:number,...v:number[])=>leafShape(g,c(rgb),v);
    const pearl=(x:number,y:number,s:number)=>{
      oval(x,y-2,s+1,s+1,0x985a29);oval(x,y,s+1,s+1,0xffcf65);
      oval(x,y,s*.76,s*.76,0x146178);oval(x-1,y+1,s*.63,s*.58,0x1cacb9);
      oval(x-s*.25,y+s*.25,s*.32,s*.28,0xc4fff8);
    };
    const cord=(x:number,y:number,s:number,rgb:number)=>{
      g.strokeColor=c(rgb);g.lineWidth=4;g.circle(x,y,s);g.stroke();
    };
    if(id==='paperPlane'){
      // Folded ivory paper, an ochre edge and a shaded underside.
      facet(0x9a603b,-58,4,57,40,18,-40,-7,-18,-25,-32,-31,-6);
      facet(0xfaaf4d,-58,8,56,43,17,-35,-12,-10,-26,-28,-29,-4);
      facet(0xfdf5d9,-58,8,56,43,-28,-5);
      facet(0x7397a5,-28,-5,56,43,-24,-27);
      facet(0x466980,-24,-27,-15,-4,51,40);
      facet(0xfffef3,-15,-4,56,43,17,-35);
      facet(0xffdb90,-15,-4,17,-35,19,-29);
      facet(0xaacbd0,0,-11,46,35,6,-14);
      facet(0xd76740,10,-26,26,-14,23,-22,15,-31);
      facet(0xec7748,-47,4,-31,16,-20,19,-40,1);
    }else if(id==='pairedBells'){
      cord(0,36,12,0x994831);cord(-1,38,10,0xf19a56);
      for(const d of [-1,1]){
        g.lineWidth=6;g.strokeColor=c(0xaf4730);g.moveTo(0,28);g.quadraticCurveTo(20*d,24,24*d,8);g.stroke();
        const x=d*25,y=d<0?-7:0;
        cord(x,y+17,7,0x996329);
        oval(x,y,23,24,0xad5825);oval(x-1,y+3,21,22,0xe79026);
        oval(x-3,y+7,17,17,0xffce58);oval(x-8,y+12,7,5,0xffefaa);
        facet(0xc57a2b,x-20,y+3,x+20,y+3,x+26,y-16,x-26,y-16);
        facet(0xffcd4e,x-18,y+4,x+12,y+4,x+13,y-13,x-24,y-13);
        oval(x,y-16,26,8,0xf7ad38);oval(x,y-18,23,6,0x763e27);
        oval(x,y-23,6,7,0xbc501e);oval(x-1,y-22,4,4,0xffdc60);
        oval(x-13,y-5,3,8,0xffed92);
      }
      facet(0xb94437,-3,26,-39,39,-37,19,-3,19,40,35,39,16,3,22);
      pearl(0,25,9);
    }else if(id==='cloudCrown'){
      facet(0xb36627,-51,22,-23,4,0,42,22,6,52,23,34,-29,-33,-29);
      facet(0xffca4b,-48,22,-21,8,0,44,23,8,49,22,32,-21,-35,-22);
      facet(0xffeb8b,-22,8,0,44,-5,-16,-35,-15);
      facet(0xe29032,0,44,21,8,35,-18,1,-14);
      for(const d of [-1,1]){
        oval(48*d,24,7,7,0xe8a13a);oval(48*d-2,27,4,4,0xffefaa);
      }
      pearl(0,40,7);
      for(const [x,y,r] of [[-37,-11,16],[-17,-10,22],[11,-7,25],[36,-10,17]]){
        oval(x,y-3,r,r,0x728ba6);oval(x,y+2,r,r,0xb9d8dd);oval(x-2,y+5,r-2,r-4,0xfff9df);
      }
      oval(0,-26,38,10,0xa66736);oval(0,-23,38,10,0xffc954);oval(-3,-21,31,6,0xffe594);
      pearl(0,-21,10);
    }else if(id==='starBrooch'){
      cord(0,1,38,0x8a4b2c);cord(0,3,38,0xeaa13a);
      for(const d of [-1,1]){
        facet(0x225364,d*3,-16,d*24,-15,d*42,-42,d*26,-39,d*16,-53);
        facet(0x3a9392,d*6,-15,d*18,-17,d*28,-39,d*18,-46);
      }
      const points:number[]=[];
      for(let i=0;i<10;i++){const r=i%2?24:52,t=i*Math.PI/5;points.push(Math.sin(t)*r,Math.cos(t)*r+2);}
      leafShape(g,c(0xa8592d),points.map((v,i)=>i%2?v-5:v));
      for(let i=0;i<20;i+=2){
        const j=(i+2)%20;
        facet([0xffbe32,0xffed92,0xe98a2a,0xffca3b,0xea9336,0xffbf37,0xffdc62,0xfffad1,0xfcbd2d,0xfff0a4][i/2],0,2,points[i],points[i+1],points[j],points[j+1]);
      }
      pearl(0,3,14);
    }else{
      // Two folded loops and forked tails, caught by a sea-glass brooch.
      for(const d of [-1,1]){
        facet(0x194e60,d*4,9,d*23,3,d*36,-39,d*23,-32,d*15,-48,d*3,-11);
        facet(0x16918e,d*5,7,d*21,6,d*34,-34,d*23,-28,d*16,-42);
        facet(0x5ecdc6,d*6,3,d*11,2,d*24,-29,d*17,-36);
        g.fillColor=c(0x155469);g.moveTo(0,10);g.bezierCurveTo(d*35,50,d*59,48,d*54,0);
        g.bezierCurveTo(d*54,-23,d*22,-11,0,1);g.close();g.fill();
        g.fillColor=c(d<0?0x25b6b4:0x129f9f);g.moveTo(0,11);g.bezierCurveTo(d*33,48,d*57,47,d*51,1);
        g.bezierCurveTo(d*38,11,d*14,1,0,2);g.close();g.fill();
        g.fillColor=c(0x84e2d4);g.moveTo(d*6,13);g.quadraticCurveTo(d*42,54,d*48,24);
        g.quadraticCurveTo(d*36,34,d*6,13);g.close();g.fill();
        facet(0x93e1cf,d*4,3,d*41,15,d*25,5);
        g.lineWidth=3;g.strokeColor=c(0xf5c367);g.moveTo(d*41,32);g.quadraticCurveTo(d*49,20,d*44,-7);g.stroke();
      }
      pearl(0,7,15);
    }
  });
  n.setScale(width/120,width/120,1);return n;
}
// Use the same silhouette as the equipped piece. A depleted tool has an
// empty, dimmed berth. Only usable stock needs a number.
function toolMini(p:PopupPanel,container:Node,kind:string,slot:number,legacy:ToolArtSource|null,empty=false){
  const dims=toolDisplaySize(kind,slot),w=slot*Math.min(1,slot/Math.max(1,dims.height));
  const icon=toolArt(p,kind,0,0,w,legacy,container);
  if(icon){
    icon.node.setPosition(0,0,0);
    if(empty)p.tint.setBase(icon,[188,203,193],133);
  }else if(kind==='sunSeed'||kind==='tideNet'||kind==='starShears'){
    const badge=localToolBadge(p,container,kind);badge.setPosition(0,0,0);badge.setScale(slot/142,slot/142,1);
  }else{
    const fallback=drawing(p,container,'LocalTool-'+kind,0,0,(g,n,a)=>{
      const c=(v:number)=>pigment(v,a*(empty ? .66:1),n);
      if(kind==='windBell'){
        lozenge(g,c(0xaf7335),0,36,9,11);lozenge(g,c(0x714436),0,-31,9,11);
        g.fillColor=c(0xe99330);g.moveTo(-39,-24);g.bezierCurveTo(-20,-6,-40,34,0,37);g.bezierCurveTo(40,34,20,-6,39,-24);g.close();g.fill();
        lozenge(g,c(0xffc059),0,-22,40,8);lozenge(g,c(0xffdf98),-13,10,7,15);
      }else{
        g.fillColor=c(0xa56244);g.roundRect(-11,27,22,18,4);g.fill();
        g.fillColor=c(0x438e98);g.roundRect(-15,5,30,28,5);g.fill();
        lozenge(g,c(0x296485),0,-9,32,32);lozenge(g,c(0x54c8c4),-1,-5,28,28);
        lozenge(g,c(0xd9fff4),-14,5,6,9);
      }
    });
    fallback.setScale(slot/120,slot/120,1);
  }
}
function swapMark(p:PopupPanel,parent:Node,used:boolean,kind:string){
  return drawing(p,parent,(used?'Equipped-':'SwapIn-')+kind,64,51,(g,n,a)=>{
    lozenge(g,pigment(0x744325,a*.21,n),0,-4,27,26);
    lozenge(g,pigment(0x106054,a,n),0,0,26,26);
    lozenge(g,pigment(used?0x239776:0x157c81,a,n),0,3,25,23);
    g.strokeColor=pigment(0xfff9da,a);g.lineWidth=used?6:4.8;
    if(used){g.moveTo(-13,2);g.lineTo(-4,-7);g.lineTo(14,12);g.stroke();}
    else for(const d of [-1,1]){
      g.moveTo(-14*d,d*7);g.lineTo(12*d,d*7);g.lineTo(5*d,d*14);g.stroke();
    }
  });
}
function chestShelf(p:PopupPanel,chests:any[],y:number,openChest:(level:number)=>void){
  const pages=Math.ceil(chests.length/2),host=uiNode('ChestRows',p.body,636,230);
  host.setPosition(0,p.at(0,y)[1],0);
  let page=0,clock=0;
  const slots=[0,1].map(i=>{
    const hit=uiNode('ChestSlot',host,194,192),face=uiNode('Face',hit);
    rest(p,face,0,-26,69);
    const onPress=seatBagObject(p,face,'chest',168,false,i,23);
    if(!onPress)p.sprite('popup/chest_closed',0,0,158,undefined,'half',face).node.setPosition(0,20,0);
    const light=drawing(p,face,'LatchLight',0,20,(g,_n,a)=>{
      glimmer(g,-66,35,11,a);glimmer(g,60,55,7,a);
      lozenge(g,pigment(0xf6be4e,a),-56,51,4,4);
    });
    const number=makeLabel(face,'',0,-66,36,{width:180,name:'ChestLevel'});p.tint.label(number,'brown');
    const input=pressable(hit,face,()=>{
      const c=chests[page*2+i];
      if(c&&p.alive&&!p.isClosing)p.close(()=>openChest(c.level));
    },{sound:'button',onPress});
    return {hit,number,light,input};
  });
  let dots:Graphics|null=null,prev:Node|null=null,next:Node|null=null;
  const paint=()=>{
    const pair=chests.length-page*2>1;
    for(let i=0;i<slots.length;i++){
      const c=chests[page*2+i],slot=slots[i];slot.input.cancel();slot.hit.active=!!c;
      if(!c){slot.hit.name='ChestSlot';continue;}
      slot.hit.name='OpenChest-'+c.level;slot.hit.setPosition(pair?(i?100:-100):0,0,0);
      slot.number.string=String(Number(c.level)+1).padStart(2,'0');
    }
    if(prev)prev.active=page>0;if(next)next.active=page+1<pages;
    if(dots)p.tint.repaint(dots);
  };
  if(pages>1){
    const arrow=(d:number)=>{
      const b=p.button('secondary','',d*258,y-4,106,106,()=>{
        const target=page+d;if(target<0||target>=pages||p.isClosing)return;
        page=target;paint();
      },{name:d<0?'PrevPage':'NextPage'});
      finishAction(p,b.node,false);
      drawing(p,b.node.getChildByName('Face')!,'Arrow',0,2,(g,n,a)=>{
        g.strokeColor=pigment(0x7a492a,a,n);g.lineWidth=8;
        g.moveTo(-7*d,16);g.lineTo(10*d,0);g.lineTo(-7*d,-16);g.stroke();
      });
      return b.node;
    };
    prev=arrow(-1);next=arrow(1);
    dots=drawing(p,host,'PageDots',0,-108,(g,n,a)=>{
      for(let i=0;i<pages;i++){
        const on=page===i,x=(i-(pages-1)*.5)*25;
        lozenge(g,pigment(on?0x156c67:0x8f7560,(on?1:.46)*a,n),x,0,on?8:5,on?8:5);
      }
    }).getComponent(Graphics);
  }
  paint();
  if(!reducedMotion())p.onTick(dt=>{
    clock+=dt;
    for(let i=0;i<slots.length;i++)if(slots[i].hit.active){
      const k=.85+.15*Math.sin(clock*3.5+i*2.4);slots[i].light.setScale(k,k,1);
    }
  });
}
// ---------------- bag ----------------
const BAG_TOOLS: ReadonlyArray<string> = ['windBell', 'tideBottle', 'tideNet', 'sunSeed', 'starShears'];
export function openBag(stack: PopupStack, journey: any, where: 'island' | 'level', legacy: ToolArtSource | null, openChest?: (level: number) => void,
  loadout?: {inUse:readonly string[]; available:readonly string[]; equip:(kind:string)=>void},
  wearCharm?: (next:string|null)=>boolean): PopupPanel {
  const inv=journey?.inventory||{},tools=inv.tools||{};
  const charms:string[]=Array.isArray(inv.charms)?Array.from(new Set<string>(inv.charms)):[];
  const chests:any[]=where==='level'&&openChest&&Array.isArray(journey?.chests)?journey.chests.filter((c:any)=>c.earned&&!c.opened):[];
  const hasPages=chests.length>2,shelf=chests.length?(hasPages?240:210):0;
  const stocked=BAG_TOOLS.some(kind=>Number(tools[kind])>0);
  const compact=stocked?0:60;
  const height=540-compact+shelf+(charms.length?126:0);
  const p=stack.open({name:'BagPanel',height,title:'',closable:true});
  p.plank.active=false;finishPanel(p);
  // A miniature of the pause-screen satchel takes the place of the old title board.
  const top=p.at(0,16)[1];
  const title=uiNode('BagHandle',p.body,150,126);
  title.setPosition(0,top,0);uiNode('Face',title,150,126);
  if(!seatObject(p,title,164))drawing(p,p.body,'Satchel',0,top,(g,n,a)=>{
    const c=(v:number)=>pigment(v,a,n);
    g.lineWidth=9;g.strokeColor=c(0x694737);g.moveTo(-28,24);g.bezierCurveTo(-26,60,26,60,28,24);g.stroke();
    g.fillColor=c(0x2b5262);g.roundRect(-60,-39,120,71,18);g.fill();
    g.fillColor=c(0x507c88);g.roundRect(-57,-31,114,65,16);g.fill();
    g.fillColor=c(0x6e442c);g.roundRect(-62,-11,124,50,16);g.fill();
    g.fillColor=c(0xbc7842);g.roundRect(-62,-5,124,44,16);g.fill();
    g.fillColor=c(0xd89a55);g.roundRect(-58,19,116,18,9);g.fill();
    g.fillColor=c(0x80502f);g.roundRect(-13,-23,26,38,6);g.fill();
    lozenge(g,c(0xfcc354),0,-8,9,10);lozenge(g,c(0xffedb4),-2,-6,5,5);
  });
  BAG_TOOLS.forEach((kind,i)=>{
    const count=Math.max(0,Number(tools[kind])||0),empty=count===0;
    const live=!empty&&!!loadout?.available.includes(kind),used=!!loadout?.inUse.includes(kind);
    const x=i<3?(i-1)*202:(i-3.5)*204,y=i<3?166-compact*.19:376-compact*.67;
    const holder=uiNode('Tool-'+kind,p.body,194,194);holder.setPosition(x,p.at(0,y)[1],0);
    rest(p,holder,0,-49,69,empty ? .54:1);
    const span=i<2?148:168;
    const onPress=seatBagObject(p,holder,kind,span,empty,0,empty?0:6);
    if(!onPress)toolMini(p,holder,kind,151,legacy,empty);
    if(live)swapMark(p,holder,used,kind);
    if(!empty){
      const amount=makeLabel(holder,String(count),0,-94,39,{width:174,name:'ToolCount'});
      p.tint.label(amount,'teal');
    }
    // Swap remains a single tap. All other pictures are safe to explore,
    // even an empty one. The corner X extends down to design y=104.
    const equip=live&&!used?loadout:undefined;
    const topEdge=Math.max(i===2?108:0,y-(compact?79:82)),bottomEdge=y+(compact?95:122);
    const hit=uiNode((equip?'Equip-':'Review-')+kind,p.body,194,bottomEdge-topEdge);
    hit.setPosition(x,p.at(0,(topEdge+bottomEdge)*.5)[1],0);
    pressable(hit,holder,()=>{
      if(!p.alive||p.isClosing||stack.top()!==p)return;
      if(equip)p.close(()=>equip.equip(kind));
      else openToolIntro(stack,kind,undefined,undefined,true);
    },{sound:'button',onPress});
  });
  if(chests.length&&openChest)chestShelf(p,chests,610-compact,openChest);
  if(charms.length){
    const span=Math.min(119,576/charms.length),cy=p.at(0,555+shelf-compact)[1];
    let selected:string|null=journey?.equippedCharm??null,changing=false;
    const marks=new Map<string,Node>();
    charms.forEach((id,i)=>{
      const x=span*(i-(charms.length-1)*.5),slot=uiNode('Keepsake-'+id,p.body,span,110);
      slot.setPosition(x,cy,0);rest(p,slot,0,-44,span*.38,.72);
      const brooch=charm(p,slot,id,Math.min(108,span*.95));
      brooch.angle=charms.length===1?-4:i%2?-5:4;
      const mark=swapMark(p,slot,true,id);mark.setScale(.72,.72,1);mark.setPosition(37,31,0);
      mark.active=selected===id;marks.set(id,mark);
      // The host owns persistence and the character. A protected or stale
      // save, a failed disk write or a replaced panel cannot move the tick.
      if(!wearCharm||journey?.readOnly)return;
      pressable(slot,brooch,()=>{
        if(changing||!p.alive||p.isClosing)return;
        const next=selected===id?null:id;
        changing=true;
        try{
          if(wearCharm(next)!==true||!p.alive||p.isClosing)return;
          selected=next;
          marks.forEach((stamp,key)=>{if(isValid(stamp,true))stamp.active=key===next;});
        }catch(error){console.warn('[BAG] charm change failed',String(error));}
        finally{changing=false;}
      },{sound:'button'});
    });
  }
  return p;
}
// ---------------- first-get tool intro ----------------
export function openToolIntro(stack: PopupStack, kind: string, done?: () => void, stageId?: string, review = false): PopupPanel | null {
  const lines = INTRO_TEXT[kind]; if (!lines) return null;
  const ph = 792;
  const p = stack.open({ name: 'ToolIntroPanel', height: ph, title: '', dy: -16 });
  finishPanel(p);
  const portrait = toolLesson(p, kind, stageId), hy = 64;
  // A rehearsal uses the same model the child touched. Keep the original
  // first-get art, fallbacks and seen flag exclusive to their own paths.
  const stand=review?uiNode('LessonModel',portrait):null;
  if(stand&&seatBagObject(p,stand,kind,164)){
    const y=p.at(0,hy+14)[1];
    stand.setPosition(0,y,0);
    p.body.getChildByName('ToolEnamel')?.setPosition(0,y,0);
  }else introPortrait(p,kind,portrait,hy);
  const ok = p.button('primary', '', 0, 668, 400, 104, () => {
    if (p.isClosing) return;
    if (!review) markToolSeen(SEEN_ID[kind] || kind);
    p.close(done);
  }, { fontSize: 38, name: 'GotIt' });
  finishAction(p, ok.node, true); gotIt(p, ok.node);
  return p;
}
function introPortrait(p:PopupPanel,kind:string,portrait:Node,hy:number){
  // Install the blocking panel synchronously. Only its picture arrives later; never delay GotIt/input ownership.
  const regional = !HERO_KEYS[kind], art = BoardArt.shared();
  const size = toolDisplaySize(kind, 156);
  const width = regional ? 156 * Math.min(1, 158 / size.height) : 164;
  const fallback = toolArt(p, kind, 0, hy, width, null, portrait);
  if (regional && !fallback) {
    const badge = localToolBadge(p, portrait, kind);
    void art.load('r2').then(() => {
      if (!p.alive || p.isClosing || !isValid(badge, true)) return;
      const slot = toolDisplaySize(kind, 156);
      if (toolArt(p, kind, 0, hy, 156 * Math.min(1, 158 / slot.height), null, portrait)) badge.active = false;
    }).catch(() => { /* The enamel relief remains the usable fallback. */ });
  }
  let hero: Sprite | null = null;
  const release = regional ? () => {} : art.introHero(kind, frame => {
    hero = p.sprite(HERO_KEYS[kind], 0, hy, 182, 182, 'ui', portrait); hero.spriteFrame = frame;
    if (fallback) fallback.node.active = false;
  }, () => p.alive && !p.isClosing);
  const destroy = p.destroy.bind(p);
  p.destroy = () => { if (hero && isValid(hero, true)) hero.spriteFrame = null; release(); destroy(); };
  p.root.on(Node.EventType.NODE_DESTROYED, release);
}
/** Slow rotation driven from the panel update (fx_rays: one turn per 12 s; reduced motion keeps it still). */
export function spin(p: PopupPanel, n: Node, secondsPerTurn: number) {
  if (reducedMotion()) return;
  const update = p.update.bind(p); let a = 0;
  p.update = (dt: number) => { update(dt); if (!isValid(n, true)) return; a = (a + Math.max(0, Math.min(dt, 0.1)) * 360 / secondsPerTurn) % 360; n.setRotationFromEuler(0, 0, -a); };
}
// ---------------- reward claim ("获得") ----------------
export interface RewardItem { kind: string; count: number; label: string; art?: string | null; seal?: string | null }
export function openReward(stack: PopupStack, items: RewardItem[], legacy: ToolArtSource | null, opts: { chest?: boolean; description?: string; done?: () => void } = {}): PopupPanel {
  // Keep the result's three-dimensional chest and its opening animation.
  // Each gain has its own lane above the lid, including during lift-off.
  const hasChest=opts.chest!==false,quiet=reducedMotion();
  const gains:RewardItem[]=items.length?items:[{kind:'seal',seal:'popup/star_full',count:0,label:''}];
  const cols=gains.length===4?2:Math.min(3,gains.length),rows=Math.ceil(gains.length/cols);
  const size=rows===1?(cols===1?208:cols===2?174:150):Math.min(140,Math.floor(630/rows)-68);
  const pitch=size+68,gainEnd=54+rows*pitch,chestY=gainEnd+134;
  const acceptY=gainEnd+(hasChest?345:74),height=acceptY+98;
  const p=stack.open({name:'RewardPanel',height,title:'',onClose:opts.done});
  p.plank.active=false;finishPanel(p);
  let clock=0,chest:ResultChest3D|null=null;
  if(hasChest){
    const y=p.at(0,chestY)[1];
    rest(p,p.body,0,y-94,131,.85);
    const fallback=p.sprite('popup/chest_closed',0,chestY+18,232,undefined,'half');
    const model=chest=new ResultChest3D(p.body,266);
    model.node.setPosition(0,y,0);model.node.active=false;p.tint.sprite(model.sprite,'half');
    void model.load().then(ok=>{
      if(!ok||model!==chest||!p.alive||p.isClosing||!isValid(model.node,true))return;
      model.node.active=true;if(isValid(fallback.node,true))fallback.node.active=false;
      // An unusually late load must not restart the reveal under a collected item.
      model.open(!quiet&&clock<.55);
    });
  }
  const display=gains.map((it,i)=>{
    const row=Math.floor(i/cols),col=i%cols,span=Math.min(cols,gains.length-row*cols);
    const x=(col-(span-1)*.5)*(span===3?206:272);
    const y=54+size*.5+row*pitch;
    const host=uiNode('Gain-'+it.kind,p.body,size,size);
    const iy=p.at(0,y)[1];
    host.setPosition(x,iy,0);
    const lights=drawing(p,host,'TreasureLight',0,0,(g,n,a)=>{
      for(let k=0;k<6;k++){
        const r=size*(.55-k*.054);lozenge(g,pigment(0xffd369,.069*a,n),0,0,r,r);
      }
      glimmer(g,-size*.49,size*.27,size*.073,a);
      glimmer(g,size*.48,size*.36,size*.05,a);
      lozenge(g,pigment(0xf6ac4c,a),-size*.4,size*.44,size*.017,size*.017);
    });
    let name=it.label.replace(/\s*×\s*\d+$/,'');
    if(it.kind==='charm'){
      const key=it.art||'seaRibbon';name=CHARM_NAMES[key]||name;
      charm(p,host,key,size);
    }else if(it.seal){
      const lib=BoardArt.shared(),key=lib.frame(it.seal)?it.seal:'popup/star_full',dim=lib.size(key);
      const w=size*Math.min(1,(dim.width||1)/(dim.height||1));
      p.sprite(key,0,0,w,undefined,'half',host).node.setPosition(0,0,0);
      if(it.seal==='popup/star_full')name='';
    }else toolMini(p,host,it.kind,size,legacy);
    const tag=it.count>0&&(it.kind!=='charm'||it.count>1)?' ×'+it.count:'';
    const text=name+tag;
    const caption=p.text(text,x,y+size*.5+30,span===3?31:38,'teal',
      {width:span===3?196:260,name:i===0?'GainList':'GainName-'+i});
    caption.node.active=quiet&&!!text;host.active=quiet;
    return {host,caption:caption.node,text,x,iy,lights};
  });
  const accept=p.button('primary','',0,acceptY,288,112,()=>p.close(),{name:'Accept'});
  finishAction(p,accept.node,true);gotIt(p,accept.node);
  p.onTick(dt=>{
    clock+=dt;chest?.update(dt);
    if(quiet)return;
    display.forEach(({host,caption,text,x,iy,lights},i)=>{
      const k=Math.max(0,Math.min(1,(clock-(hasChest ? .31 : .04)-i*.055)/.39));
      if(!k)return;
      // The item grows upwards from its own lower edge. No text passes
      // over a moving lid, even while the fallback is still on screen.
      const e=1-Math.pow(1-k,3),scale=.49+.51*e;
      host.active=true;caption.active=!!text&&k>=.48;
      host.setScale(scale,scale,1);
      const sway=Math.sin((clock-i*.33)*2.35);
      host.setPosition(x,iy-size*.4*(1-scale)+3*sway*e,0);
      lights.angle=4*sway;
    });
  });
  const destroy=p.destroy.bind(p);
  const release=()=>{chest?.dispose();chest=null;};
  p.destroy=()=>{release();destroy();};p.root.on(Node.EventType.NODE_DESTROYED,release);
  return p;
}
/** Cream count badge with a dark brown number (INTEGRATION §2 #14). */
export function badge(p: PopupPanel, n: Node, text: string) {
  const r = 22; p.tint.shape(n.addComponent(Graphics), (g, night, a) => {
    g.fillColor = new Color(60, 40, 20, Math.round(70 * a)); g.circle(1, -4, r); g.fill();
    const k = 1 - 0.38 * night; g.fillColor = new Color(Math.round(248 * k), Math.round(242 * k), Math.round(226 * k), Math.round(255 * a)); g.circle(0, 0, r); g.fill();
    g.lineWidth = 3; g.strokeColor = new Color(149, 103, 55, Math.round(255 * a)); g.circle(0, 0, r); g.stroke();
  });
  const l = makeLabel(n, text, 0, 0, 22, { width: 48 }); p.tint.label(l, 'brown');
}
// ---------------- version update (system-panels SPEC §3) ----------------
/** One focus: 「重启更新」; 「稍后」 is a thin text line. No ×, the shade does not close it. */
export const PINWHEEL = { r: 54, glowR: 88, glowBlur: 23, hubR: 7.7, revPerS: 0.5 } as const;
export function openUpdate(stack: PopupStack, apply: () => void, later: () => void): PopupPanel {
  const ph = 554, p = stack.open({ name: 'UpdatePanel', height: ph, title: '', closable: false });
  p.plank.active = false;finishPanel(p);
  const mill = uiNode('Pinwheel', p.body, 200, 200), mp = p.at(0, 119); mill.setPosition(mp[0], mp[1], 0);
  // SPEC §3 (pt × 750/390): blades R28 → 54 px, glow #FFDC8C α59% R46 blur 12 → 88 / 23 px, hub Ø8 #FFF0CB → r 7.7 px.
  // Graphics has no MSAA here, so edges are feathered: each blade is filled, then stroked 1.6 px at half alpha (≈ 1 px AA ramp).
  const BL: number[][] = [[0xE8, 0x80, 0x34], [0x37, 0x7F, 0x6C], [0xF2, 0xB5, 0x44], [0xC9, 0x77, 0x3A]], R = PINWHEEL.r;
  p.tint.shape(mill.addComponent(Graphics), (g, night, a) => {
    const k = 1 - 0.35 * night;
    for (let i = 0; i < 8; i++) { const u = i / 7, rr = PINWHEEL.glowR - PINWHEEL.glowBlur * (1 - u); g.fillColor = new Color(0xFF, 0xDC, 0x8C, Math.round(255 * 0.59 * a / 8)); g.circle(0, 0, rr); g.fill(); }
    for (let i = 0; i < 4; i++) {
      const c = BL[i], q = i * Math.PI / 2, col = (al: number) => new Color(Math.round(c[0] * k), Math.round(c[1] * k), Math.round(c[2] * k), Math.round(255 * al * a));
      const path = () => { g.moveTo(0, 0); g.lineTo(Math.cos(q) * R, Math.sin(q) * R); g.lineTo(Math.cos(q + 0.9) * R * 0.62, Math.sin(q + 0.9) * R * 0.62); g.close(); };
      g.fillColor = col(1); path(); g.fill(); g.lineWidth = 1.6; g.strokeColor = col(0.5); path(); g.stroke();
    }
    g.fillColor = new Color(0xFF, 0xF0, 0xCB, Math.round(255 * a)); g.circle(0, 0, PINWHEEL.hubR); g.fill();
    g.lineWidth = 1.4; g.strokeColor = new Color(0xFF, 0xF0, 0xCB, Math.round(128 * a)); g.circle(0, 0, PINWHEEL.hubR + 0.4); g.stroke();
  });
  p.text('新版本已就绪', 0, 238, 42, 'brown', { name: 'UpdateTitle' });
  const applyNow=p.button('primary', '重启更新', 0, 352, 398, 112, () => p.close(apply), { fontSize: 36, name: 'ApplyUpdate' });
  finishAction(p,applyNow.node,true);
  const hit=uiNode('UpdateLater',p.body,380,108);hit.setPosition(0,p.at(0,468)[1],0);
  const l=p.text('稍后',0,468,34,'brown2');
  pressable(hit, l.node, () => p.close(later), { sound: 'back' });
  let t = 0;
  p.onTick(dt=>{t+=dt;if (!reducedMotion()) mill.angle = -360 * PINWHEEL.revPerS * t;});
  return p;
}

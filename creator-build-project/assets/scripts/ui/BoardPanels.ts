import { Color, Graphics, Label, Node, Sprite, SpriteFrame, UIOpacity, UITransform, isValid } from 'cc';
import { GameAudio } from '../audio/GameAudio';
import { PopupPanel, PopupStack, resetPresses, uiNode, measure, type ArtButtonHandle, type ButtonOptions } from './PopupKit';
import { toolArt, type ToolArtSource } from './CommonPanels';
import {seatObject,seatObjective,seatStar} from './StoryShelf';
import { resultStamp, resultGlyph } from './ToolLesson';
import { chestGlints, finishAction, finishPanel, starLaurel } from './BoardFinish';
import { ResultChest3D } from '../ResultChest3D';
import { BoardArt } from './BoardArt';
import { musicOn, reducedMotion, setMusicOn, vibrate } from './UiPrefs';
/** Board-only panels (c-popups compose.py / compose2.py): pause (layout frozen by PM, only the lite frame and width 680
 *  changed), restart confirmation and the four result pages. */
export interface PauseActions { line: string; resume(): void; restart(): void; bag(): void; settings(onClose: () => void): void; home(): void; canRestart: boolean; canBag: boolean }
export function openPause(stack: PopupStack, a: PauseActions): PopupPanel {
  const ph = 684, p = stack.open({ name: 'PausePanel', height: ph, title: '', scenic:true });
  finishPanel(p);
  // The countdown and repeat arrow already convey pause and resume.
  p.plank.active=false;
  const remaining = /(\d+)\s*步/.exec(a.line);
  if (remaining) {
    const practice=a.line.includes('练习');
    const sand=uiNode('MovesLeft',p.body,84,84),q=p.at(practice?16:-51,76);
    sand.setPosition(q[0],q[1],0);
    if(!seatObjective(p,sand,'beach','sand'))p.sprite('board/icon_moves',practice?16:-51,76,39,63);
    p.text(remaining[1],practice?114:44,76,56,'white',{width:108,name:'PauseLine'});
    if(practice)p.text('练习',-108,76,38,'white',{width:119,name:'PracticeMode'});
  } else p.text(a.line,0,76,38,'white',{width:520,name:'PauseLine'});
  const audioSwitches: ReturnType<PopupPanel['toggle']>[] = [];
  const settings = () => a.settings(() => {
    if (!p.alive || p.isClosing) return;
    const audio = GameAudio.instance;
    // Refresh only the view. set() neither replays SFX nor overwrites the last music volume.
    audioSwitches[0]?.set(musicOn(audio));
    audioSwitches[1]?.set(!(audio?.isSfxMuted() ?? false));
  });
  const tiles: Array<[string, string, () => void, boolean]> = [['popup/tile_restart', '重来', a.restart, a.canRestart], ['popup/tile_bag', '行囊', a.bag, a.canBag], ['popup/tile_settings', '设置', settings, true]];
  for (let i = 0; i < tiles.length; i++) {
    const cx = (i - 1) * 178, t = tiles[i], b = p.button('secondary', '', cx, 228, 150, 150, t[2], { name: 'Tile-' + t[1] });
    const plate = b.node.getChildByName('Face')!.getChildByName('Plate')!; plate.active = false;
    p.sprite(t[0], 0, 0, 150, undefined, 'ui', b.node.getChildByName('Face')!).node.setPosition(0, 0, 0);
    seatObject(p,b.node,150);b.setEnabled(t[3]);
  }
  const audio = GameAudio.instance;
  const rows: Array<[string, string, boolean, (on: boolean) => void]> = [
    ['popup/icon_music', '音乐', musicOn(audio), on => setMusicOn(GameAudio.instance, on)],
    ['popup/icon_sfx', '音效', !(audio?.isSfxMuted() ?? false), on => GameAudio.instance?.setSfxMuted(!on)],
  ];
  for (let i = 0; i < rows.length; i++) {
    const x=i?139:-139,cy=399,r=rows[i];
    const control=p.toggle(x,cy,51,r[2],r[3],i?'SfxToggle':'MusicToggle');
    // The symbol and lever share a single hit target, large enough with a
    // narrow safe area and with no nested listeners to toggle twice.
    control.node.getComponent(UITransform)!.setContentSize(232,114);
    const lever=uiNode('Lever',control.node,127,96);lever.setPosition(48,0,0);
    for(const n of [...control.node.children])if(n!==lever)n.setParent(lever);
    const item=uiNode(i?'AudioSound':'AudioMusic',control.node,89,89);
    item.setPosition(-66,0,0);uiNode('Face',item,89,89);
    if(!seatObject(p,item,88))p.sprite(r[0],x-66,cy,undefined,62);
    audioSwitches.push(control);
  }
  const resume = p.button('primary', '', -135, 578, 242, 120, () => p.close(a.resume), { icon: 'popup/icon_play', iconScale: .53, name: 'Resume' });
  const home = p.button('secondary', '', 135, 578, 242, 120, () => a.home(), { name: 'Home', sound: 'back' });
  finishAction(p, resume.node, true); finishAction(p, home.node, false);
  resultGlyph(p, home.node, 106, false);
  return p;
}
export function openRestartConfirm(stack: PopupStack, restart: () => void): PopupPanel {
  const p = stack.open({ name: 'RestartConfirm', height: 440, title: '重来这一关？', titleArt: 'popup/title_1', dy: 592 + 220 - 812 });
  finishPanel(p);
  p.plank.active=false;
  const symbol=uiNode('RestartSign',p.body,160,160),at=p.at(0,117);
  symbol.setPosition(at[0],at[1],0);
  uiNode('Face',symbol,160,160);
  if(!seatObject(p,symbol,160))p.sprite('popup/tile_restart',0,117,132);
  p.text('重来会清空本局进度',0,231,35,'brown',{width:568,name:'RestartMessage'});
  const stay = p.button('secondary', '取消', -119, 342, 218, 113, () => p.close(), { fontSize: 36, name: 'Stay', sound: 'back' });
  const restartButton = p.button('primary', '重来', 119, 342, 218, 113, () => p.close(restart), { fontSize: 36, name: 'Restart' });
  finishAction(p, stay.node, false); finishAction(p, restartButton.node, true);
  return p;
}
export type ResultKind = 'win' | 'lose' | 'unsaved' | 'readonly';
export interface ResultReward { id: string; label: string; icon: string; iconKind?: 'chest' | 'seal' | 'tool'; tool?: string; state: 'ready' | 'claimed' | 'locked'; claim?: () => void; count?: number }
export interface ResultModel {
  kind: ResultKind; score: number; stars: number | null; movesUsed: number | null; movesLeft: number | null;
  goalsLeft: Array<{ art: string; count: number; key?: string; site?: string; illustration?: () => SpriteFrame | null }>; chestHint: boolean; rewards: ResultReward[];
  unlockHint?: string; hostError?: string; failHint?: string; nextUnavailable?: string; /** L18 (TR9): 「继续」 to the ending instead of 下一关. */ nextLabel?: string; next?: (() => void) | null; replay?: (() => void) | null; retrySave?: (() => void) | null; home: () => void;
}
const TITLES: Record<ResultKind, [string, string]> = { win: ['过关啦', 'popup/title_4'], lose: ['差一点点', 'popup/title_5'], unsaved: ['还没存上', 'r2/title_unsaved'], readonly: ['旅途回顾', 'r2/title_review'] };
/** Steps, saved and the unlock hint are one secondary line under the score. */
function resultSummary(m: ResultModel): string {
  if (m.kind !== 'win') return '';
  const parts: string[] = [];
  // v2 spec: "用了 6 步 · 剩余 22 步"; no 成绩已保存; the unlock hint is its own line shown once the chest is open.
  if (m.movesUsed !== null) parts.push('用了 ' + m.movesUsed + ' 步');
  if (m.movesLeft !== null) parts.push('剩余 ' + m.movesLeft + ' 步');
  return parts.join(' · ');
}
/** b18 (UI设计部 2026-10-25): the lose-panel subtitle (ResultMessage) is the stage failHint on a lost lake board, else the old
 *  line. The result panel lays out at scale 1, so sizes are pt: the relayout draws it at 16 pt on ONE line and steps down 0.5 pt
 *  at a time (min 15 pt) until it fits inner - 4. No wrap, no ellipsis. Hints are capped at 14 字 by the data tests. */
export const LOSE_CAPTION_DEFAULT = '步数用完了，换个顺序试试？';
export const LOSE_CAPTION_PT = { default: 16, min: 15, step: 0.5 } as const;
/** Largest pt in [min, default] (0.5 steps) whose width fits; min when nothing fits. */
export function loseCaptionPt(text: string, width: number, meas: (t: string, size: number) => number): number {
  for (let pt: number = LOSE_CAPTION_PT.default; pt >= LOSE_CAPTION_PT.min; pt -= LOSE_CAPTION_PT.step) if (meas(text, pt) <= width) return pt;
  return LOSE_CAPTION_PT.min;
}
function loseCaption(p: PopupPanel, text: string): Label {
  const l = p.text(text, 0, 336, LOSE_CAPTION_PT.default, 'brown', { bold: false, name: 'ResultMessage' });
  l.enableWrapText = false; l.overflow = Label.Overflow.NONE; return l;
}
export function openResult(stack: PopupStack, m: ResultModel, legacy: ToolArtSource | null): PopupPanel {
  const wideReward = m.kind === 'win' && m.rewards.some(r => r.label.length >= 6);
  // Include the real 88-design-px claim hit area, not just its 64px painted face.
  const rewardsH = m.kind === 'win' && m.rewards.length ? 256 : 0, nextH = m.kind === 'win' && !m.next ? -120 : 0;
  const hostH = m.hostError ? 52 : 0;
  const ph = (m.kind === 'win' ? 808 + rewardsH + nextH : m.kind === 'lose' ? (m.chestHint ? 920 : 808) - (m.replay ? 0 : 120) : m.kind === 'unsaved' ? (m.chestHint ? 880 : 768) : 680) + hostH;
  const p = stack.open({ name: 'ResultPanel', height: ph, scenic: (m.kind==='win'||(m.kind==='lose'&&m.goalsLeft.length>0&&!m.chestHint))&&!m.hostError&&!m.nextUnavailable, title: TITLES[m.kind][0], titleArt: TITLES[m.kind][1] });
  finishPanel(p, true);
  if(m.kind==='lose'&&!p.options.scenic)resultStamp(p,false);
  const groups: Record<string, ResultSection> = {}, actions: ResultAction[] = [], rewards: ResultSection[] = [];
  const section = <T>(name: string, x: number, y: number, build: () => T): T => {
    const before = new Set(p.body.children), value = build(), children = p.body.children.filter(n => !before.has(n));
    const node = uiNode(name, p.body), pos = p.at(x, y); node.setPosition(pos[0], pos[1], 0);
    for (const child of children) { const q = child.position.clone(); node.addChild(child); child.setPosition(q.x - pos[0], q.y - pos[1], q.z); }
    groups[name] = { node, x, y, original: captureResultNodes(node, name !== 'ResultStars') }; return value;
  };
  const button = (kind: 'primary' | 'secondary', label: string, y: number, w: number, h: number, tap: () => void, opts: ButtonOptions) => {
    const handle = p.button(kind, label, 0, y, w, h, tap, opts); actions.push({ handle, y, width: w, height: h, original: captureResultNodes(handle.node, true) }); return handle;
  };
  const starNodes = section('ResultStars', 0, 184, () => stars(p, 184, m.kind === 'lose' ? 0 : m.stars ?? 0));
  starLaurel(p, groups.ResultStars.node, m.kind === 'lose' ? 0 : m.stars ?? 0);
  section('ResultScore', 0, 336, () => m.kind === 'lose'
    ? loseCaption(p, m.failHint || LOSE_CAPTION_DEFAULT)
    : p.text(String(m.score), 0, 336, 64, p.options.scenic?'white':'brown', { name: 'Score' }));
  if (m.kind === 'win') {
    // SPEC v2.2 text list: a win page keeps only 过关啦 / the score / 下一关 / 回小岛 (no step line, hint, names or unlock line).
    let y = 600;
    if (m.rewards.length) {
      const n = m.rewards.length, step = n === 1 ? 0 : n === 2 ? (wideReward ? 280 : 220) : 200;
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * step, name = 'ResultReward-' + i;
        section(name, x, y, () => rewardSlot(p, m.rewards[i], x, y, legacy, wideReward)); rewards.push(groups[name]); }
      y += rewardsH;
    }
    const ready = m.rewards.filter(r => r.state === 'ready' && r.claim);
    if (ready.length) {
      let spent = false;
      // Funning 2026-10-16: no 「全部领取」 button. The chest itself is the tap target (an invisible hit area over it,
      // guided by the pulsing light); one tap claims every ready reward once, later taps are ignored.
      const handle = p.button('primary', '', 0, y, 220, 56, () => {
        if (spent) return;
        spent = true; handle.setEnabled(false); handle.node.active = false;
        (p as any).resultChestTapped?.();
        vibrate('light');
        for (let i = 0; i < ready.length; i++) { const claim = ready[i].claim; if (claim) claim(); }
      }, { name: 'ResultChestTap' });
      (p as any).resultClaimAll = () => { if (!spent && isValid(handle.node, true)) { spent = true; handle.setEnabled(false); handle.node.active = false; for (let i = 0; i < ready.length; i++) { const claim = ready[i].claim; if (claim) claim(); } } };
    }
    // Spec v2 (provisional): leaving before opening claims everything first, no confirmation popup.
    const claimFirst = (go: () => void) => () => { (p as any).resultClaimAll?.(); go(); };
    if (m.next) m = { ...m, next: claimFirst(m.next) };
    const home0 = m.home; m = { ...m, home: claimFirst(home0) };
    if (m.next) { button('primary', m.nextUnavailable ? '草原待就绪' : m.nextLabel || '下一关', y - 24, 480, 104, m.next, { fontSize: 36, name: 'Next' }).setEnabled(!m.nextUnavailable); button('secondary', '回小岛', y + 96, 320, 88, m.home, { icon: 'popup/icon_home', fontSize: 30, name: 'Home', sound: 'back' }); }
    else button('primary', '回小岛', y - 24, 480, 104, m.home, { icon: 'popup/icon_home', fontSize: 36, name: 'Home', sound: 'back' });
  } else if (m.kind === 'lose') {
    section('ResultGoals', 0, 440, () => {
      m.goalsLeft.forEach((goal,i)=>{
        const holder=uiNode('Missed-'+(goal.key||i),p.body,96,96);
        if(!seatObjective(p,holder,goal.site||'',goal.key||'')){
          const sprite=p.sprite(goal.art,0,0,96,96,'ui',holder);
          sprite.node.setPosition(0,0,0);
          try{const frame=goal.illustration?.();if(frame)sprite.spriteFrame=frame;}catch{}
        }
      });
    });
    let by = 688;
    if (m.chestHint) section('ResultChest', 0, 568, () => chestLine(p, 568, '过关后可以打开')); else by = 576;
    if (m.replay) button('primary', '再试一次', by, 480, 104, m.replay, { icon: 'popup/icon_play', fontSize: 36, name: 'Replay' });
    button(m.replay ? 'secondary' : 'primary', '回小岛', m.replay ? by + 120 : by, m.replay ? 320 : 480, m.replay ? 88 : 104, m.home, { icon: 'popup/icon_home', fontSize: 30, name: 'Home', sound: 'back' });
  } else if (m.kind === 'unsaved') {
    section('ResultNotice', 0, 424, () => {
      const n = uiNode('Warn', p.body, 36, 36), wp = p.at(-198, 424); n.setPosition(wp[0], wp[1], 0);
      p.tint.shape(n.addComponent(Graphics), (g, _n, a) => { g.fillColor = new Color(232, 150, 70, Math.round(255 * a)); g.circle(0, 0, 18); g.fill(); });
      p.text('!', -198, 424, 26, 'white', { width: 36, name: 'WarnText' }); p.text('成绩还没存进旅程册', -170, 424, 28, 'brown', { align: 'left', width: 400, bold: false });
    });
    let by = 656; if (m.chestHint) section('ResultChest', 0, 536, () => chestLine(p, 536, '存好后就能打开')); else by = 544;
    button('primary', '重试保存', by, 480, 104, () => m.retrySave?.(), { fontSize: 36, name: 'RetrySave' });
    button('secondary', '返回海岛', by + 120, 320, 88, m.home, { icon: 'popup/icon_home', fontSize: 30, name: 'Home', sound: 'back' });
  } else {
    section('ResultNotice', 0, 424, () => { p.sprite('r2/icon_lock', -228, 424, undefined, 36); p.text('记录暂时不能写入，这局只看不存', -200, 424, 28, 'brown2', { align: 'left', width: 460, bold: false }); });
    button('primary', '返回海岛', 552, 440, 104, m.home, { icon: 'popup/icon_home', fontSize: 36, name: 'Home', sound: 'back' });
  }
  configureResultLayout(p, ph, m, groups, actions, rewards);
  // R1b: a claim repaint that adopted the live chest shows the stars already landed (no second drop-in).
  if (!chestAdopted) dropStars(p, starNodes);
  // R1: the claim repaint replaces an already-open panel; it must not replay the 0.22 s pop-in (92% scale, fade from 0,
  // shade from clear) that showed as a small glowing chest for ~3 frames.
  if (chestAdopted) { chestAdopted = false; p.settleOpen(); }
  return p;
}
type ResultPose = { node: Node; x: number; y: number; sx: number; sy: number; width: number; height: number; font?: number; line?: number; wrap?: boolean; overflow?: number };
type ResultSection = { node: Node; x: number; y: number; original: ResultPose[] };
type ResultAction = { handle: ArtButtonHandle; y: number; width: number; height: number; original: ResultPose[] };
function captureResultNodes(root: Node, descendants: boolean): ResultPose[] {
  const out: ResultPose[] = [];
  const visit = (n: Node) => { const ui = n.getComponent(UITransform), l = n.getComponent(Label);
    out.push({ node: n, x: n.position.x, y: n.position.y, sx: n.scale.x, sy: n.scale.y, width: ui?.width || 0, height: ui?.height || 0, font: l?.fontSize, line: l?.lineHeight, wrap: l?.enableWrapText, overflow: l?.overflow });
    if (descendants) for (const child of n.children) visit(child);
  }; visit(root); return out;
}
function fitResultButton(node: Node, width: number, height: number, font?: number) {
  node.getComponent(UITransform)!.setContentSize(width, height);
  const face = node.getChildByName('Face')!; face.getComponent(UITransform)!.setContentSize(width, height);
  const plate = face.getChildByName('Plate')!; plate.getComponent(UITransform)!.setContentSize(width / plate.scale.x, height / plate.scale.y);
  const label = face.getChildByName('Label')?.getComponent(Label);
  if (label) { if (font) { label.fontSize = font; label.lineHeight = Math.round(font * 1.4); } label.node.getComponent(UITransform)!.setContentSize(width - 40, label.lineHeight); }
}
/** Readable result flow in logical UI units. The title and navigation stay fixed;
 * dense content uses finite, explicit pages instead of making its text smaller.
 * 48-unit buttons and 16-unit text include the 0.92 opening animation allowance.
 * This is not a guarantee about camera projection or physical device pixels. */
function configureResultLayout(p: PopupPanel, _originalHeight: number, m: ResultModel, groups: Record<string, ResultSection>, actions: ResultAction[], rewards: ResultSection[]) {
  type Row = { node: Node; height: number; keepWithNext?: boolean };
  const pool = new Map<string, Node>();
  const original = new Map<Node, ResultPose>();
  const scoreLabel = groups.ResultScore.node.getComponentInChildren(Label)!;
  const scoreText = scoreLabel.string;
  const rewardIcons = rewards.map(g => g.node.children.filter(n => !n.name.startsWith('Claim-') && !n.getComponent(Label)));
  const goalIcons = groups.ResultGoals?.node.children.filter(n => !n.getComponent(Label)) || [];
  // The empty hourglass is the same object the child has been watching
  // next to the board. The still-unfinished items are the only other cue.
  let lastGrain:Node|null=null;
  if(p.options.scenic&&m.kind==='lose'){
    const n=uiNode('LastGrain',p.body,96,96);
    if(seatObjective(p,n,m.goalsLeft[0].site||'beach','lastSand'))lastGrain=n;
    n.active=false;
  }
  const goalCounts = goalIcons.map((_,i)=>p.text(String(m.goalsLeft[i].count),0,0,22,p.options.scenic?'white':'teal',{
    name:'ResultGoalCount-'+i, parent:groups.ResultGoals.node, width:74
  }));
  // All outstanding objects fit in one line at 320–390 pt. At smaller
  // widths use an extra row, never smaller digits or a clipped fourth icon.
  const goalFlow=(inner:number)=>{
    const n=goalIcons.length, cap=Math.max(1,Math.min(4,Math.floor(inner/60)));
    const columns=n===4&&cap===3?2:cap;
    const icon=Math.min(n<3?66:60,Math.floor(inner/Math.min(columns,Math.max(1,n)))-3);
    return {columns,icon,rows:Math.ceil(n/columns),height:icon+34};
  };
  // SPEC v2.1 (2026-10-16 16:35): result panel 9-slice inset 212 source px (the shared frame keeps 276 for other popups),
  // shown ≈ 23 pt; the centre is the asset's own plain paper, no light or colour layer on top.
  const frame = p.body.getChildByName('PanelFrame')!, PANEL_INSET = 212, PANEL_EDGE_PT = 23;
  { const sp = frame.getComponent(Sprite), sf: any = sp?.spriteFrame;
    let own: any = null; if (sf && sf.texture) { own = new SpriteFrame(); own.texture = sf.texture; }
    if (sp && own) { own.insetLeft = own.insetTop = own.insetRight = own.insetBottom = PANEL_INSET; sp.spriteFrame = own; const pd = p.destroy.bind(p); p.destroy = () => { pd(); try { own.destroy?.(); } catch { } }; }
    const k = own ? PANEL_EDGE_PT / (PANEL_INSET * Math.abs(frame.scale.x || 1)) : 0.45; frame.setScale(frame.scale.x * k, frame.scale.y * k, 1); }
  const plateScales = new Map<Node, number>();
  const buttonTextInset = 16;
  let rowGap = 6;
  const buttonTextWidth = (width: number) => width - buttonTextInset;
  for (const g of Object.values(groups)) for (const v of g.original) original.set(v.node, v);
  for (const g of Object.values(groups)) g.node.active = false;
  const getRow = (id: string, height: number): Row => {
    let node = pool.get(id); if (!node) { node = uiNode('ResultFlow-' + id, p.body); pool.set(id, node); }
    node.active = false; return { node, height };
  };
  const add = (row: Row, n: Node, x: number, y = 0) => { row.node.addChild(n); n.active = true; n.setPosition(x, y, 0); };
  const fitArt = (n: Node, w: number, h: number) => {
    const v = original.get(n), ui = n.getComponent(UITransform)!;
    const ow = v ? v.width * v.sx : ui.width * n.scale.x, oh = v ? v.height * v.sy : ui.height * n.scale.y;
    const k = Math.min(w / Math.max(1, ow), h / Math.max(1, oh));
    n.setScale((v?.sx ?? 1) * k, (v?.sy ?? 1) * k, 1);
  };
  /** Soft drop shadow under a wooden button or card: same rounded box, offset down, dark warm brown. */
  const dropShadow = (host: Node, name: string, w: number, h: number, offset: number, radius: number) => {
    let n = host.getChildByName(name);
    if (!n) {
      n = uiNode(name, host, w, h); n.setSiblingIndex(0); const shadowNode = n;
      p.tint.shape(n.addComponent(Graphics), (g, night, alpha) => {
        const ui = shadowNode.getComponent(UITransform)!, off = (shadowNode as any).__offset ?? offset;
        g.fillColor = new Color(Math.round(74 - 30 * night), Math.round(50 - 20 * night), Math.round(30 - 6 * night), Math.round(110 * alpha));
        g.roundRect(-ui.width / 2, -ui.height / 2 - off, ui.width, ui.height, radius); g.fill();
      });
    }
    (n as any).__offset = offset; n.getComponent(UITransform)!.setContentSize(w, h); n.setPosition(0, 0, 0); n.active = true; return n;
  };
  const actionShadow = (n: Node, w: number, h: number) => dropShadow(n, 'ActionShadow', w - 4, h - 2, ACTION_SHADOW, h / 2 - 1);
  const layoutButton = (n: Node, w: number, text?: string, height = 48, artK = 0.45) => {
    const plate = n.getChildByName('Face')!.getChildByName('Plate')!;
    if (!plateScales.has(plate)) plateScales.set(plate, plate.scale.x);
    const artScale = plateScales.get(plate)! * (w < 80 ? 0.25 : artK); plate.setScale(artScale, artScale, 1);
    fitResultButton(n, w, height, 16); n.setScale(1, 1, 1);
    const face = n.getChildByName('Face')!, label = face.getChildByName('Label')?.getComponent(Label);
    const icon = face.getChildByName('Icon'); if (icon) icon.active = false;
    if (label) {
      if (n.name === 'Home') label.string = '退出本关';
      else if (text !== undefined) label.string = text;
      label.node.setScale(1, 1, 1); label.node.setPosition(0, 0, 0);
      label.node.getComponent(UITransform)!.setAnchorPoint(0.5, 0.5);
      label.node.getComponent(UITransform)!.setContentSize(buttonTextWidth(w), 40);
      if (height >= 52 && measure(label.string, 18) <= w - 20) label.fontSize = 18;
      label.horizontalAlign = Label.HorizontalAlign.CENTER; label.lineHeight = 24;
      label.enableWrapText = false; label.overflow = Label.Overflow.CLAMP;
    }
  };
  // Canvas measurement is used where available, with a conservative code-point
  // bound as the fallback (including wide Latin and CJK, rather than .56em Latin).
  let context: any = null;
  try { const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : (globalThis as any).wx?.createCanvas?.(); context = canvas?.getContext?.('2d'); } catch { }
  const textWidth = (text: string, size: number) => {
    const fallback = Array.from(text).reduce((w, ch) => w + (ch === ' ' ? size * 0.5 : size), 0);
    if (!context) return fallback;
    try { context.font = `${size}px Arial`; const measured = context.measureText(text).width; return Math.max(fallback, Number.isFinite(measured) ? measured + 1 : 0); } catch { return fallback; }
  };
  const wrap = (text: string, width: number, size: number) => {
    const lines: string[] = [];
    for (const paragraph of text.split('\n')) {
      let line = '';
      for (const ch of Array.from(paragraph)) { if (line && textWidth(line + ch, size) > width) { lines.push(line); line = ''; } line += ch; }
      lines.push(line);
    }
    return lines;
  };
  let page = 0, pages: Row[][] = [], layoutKey = '', contentTop = 48, available = 0;
  const previous = p.button('secondary', '‹', 0, 0, 48, 48, () => changePage(-1), { name: 'ResultPreviousPage', fontSize: 24 });
  const next = p.button('secondary', '›', 0, 0, 48, 48, () => changePage(1), { name: 'ResultNextPage', fontSize: 24 });
  const counter = p.text('', 0, 0, 16, 'brown2', { width: 100, name: 'ResultPageNumber', bold: false });
  const readableTitle = p.text(TITLES[m.kind][0], 0, 0, 18, 'brown', { width: 160, name: 'ResultReadableTitle' }); readableTitle.node.active = false;
  const spaceNotice = p.text('', 0, 0, 16, 'brown2', { width: 160, name: 'ResultSpaceNotice', bold: false }); spaceNotice.node.active = false;
  const showPage = () => {
    for (const n of pool.values()) n.active = false;
    const rows = pages[page] || []; const used = rows.reduce((sum, row) => sum + row.height + rowGap, -rowGap);
    let y = contentTop + Math.max(0, (available - used) / 2);
    for (const row of rows) { row.node.active = true; row.node.setPosition(0, p.height / 2 - y - row.height / 2, 0); y += row.height + rowGap; }
    previous.node.active = next.node.active = counter.node.active = pages.length > 1;
    previous.setEnabled(page > 0); next.setEnabled(page + 1 < pages.length);
    counter.string = `${page + 1} / ${pages.length}`;
  };
  function changePage(delta: number) {
    const target = Math.max(0, Math.min(pages.length - 1, page + delta));
    if (target === page) return;
    resetPresses(p.root); page = target; showPage();
  }
  let compactViewport = false, shortPhone = false, specCompact = false, padRoom = true;
  // 16 pt inner padding on every phone (shortest 320×568); sub-phone stress viewports under 480 pt tall keep the previous 26/24 (12 when narrow).
  let chestRig: ResultChest3D | null = null;
  let raysNode: Node | null = null, haloNode: Node | null = null;
  let floatNodes: { node: Node; x: number; y: number; phase: number; fromY: number }[] = [];
  let chestPose: { node: Node; flat: Node | null; x: number; y: number; rigY: number; w: number; h: number } | null = null;
  let guideT = 0, riseT = 0, flatScale = { x: 1, y: 1 };
  const builtAt = Date.now();
  /** Badges rise out of the chest's mouth only when this panel is the one shown as the chest opens (tap within the hand-off window). */
  const riseLive = !m.rewards.some(r => (r.iconKind === 'chest' || r.id === 'chest') && r.state === 'claimed') || Date.now() - chestTappedAt < CHEST_HANDOFF_MS;
  let liveScoreY: number | null = null; // R1a: where the score is on screen now (eased), carried through every repaint in the window
  let adoptedScoreY: number | null = null, scoreEase: { node: Node; base: number; delta: number; t: number } | null = null;
  // delta holds the score's previous WORLD y; the offset is re-derived each frame because the panel scale can still change.
  const applyScoreEase = () => { const e = scoreEase; if (!e) return; if (!isValid(e.node, true)) { scoreEase = null; return; }
    const n = e.node, k = scoreEaseAt(e.t); n.setPosition(n.position.x, e.base, n.position.z); if (k >= 1) { scoreEase = null; return; }
    const ps = n.parent ? n.parent.worldScale.y : 1, off = (e.delta - n.worldPosition.y) / Math.max(1e-6, ps);
    n.setPosition(n.position.x, e.base + off * (1 - k), n.position.z); liveScoreY = n.worldPosition.y; };
  // Pulsing light guide on a ready chest; floating rewards rise out of the open chest, then bob gently.
  const baseUpdate = p.update.bind(p);
  p.update = (dt: number) => {
    baseUpdate(dt); const d = Math.max(0, Math.min(dt, 0.1)); guideT += d; riseT = Math.max(riseT + d, (Date.now() - builtAt) / 1000); chestRig?.update(d); if (scoreEase) { scoreEase.t += d; applyScoreEase(); } else if (Date.now() - chestTappedAt < CHEST_HANDOFF_MS) liveScoreY = scoreWorldY(p.root);
    const still = reducedMotion(), wave = Math.sin(guideT * 2 * Math.PI / GUIDE_PERIOD);
    if (guideDiag.pulsing && !still) {
      const sine = 0.5 - 0.5 * Math.cos(guideT * 2 * Math.PI / GUIDE_PERIOD); // sineInOut 0→1→0
      if (haloNode && isValid(haloNode, true)) { const hk = 0.95 + 0.1 * sine; haloNode.setScale(hk, hk, 1); const o = haloNode.getComponent(UIOpacity) || haloNode.addComponent(UIOpacity); o.opacity = Math.round(255 * (0.7 + 0.3 * sine)); }
      if (hintLabel && isValid(hintLabel.node, true)) { const o = hintLabel.node.getComponent(UIOpacity) || hintLabel.node.addComponent(UIOpacity); o.opacity = Math.round(255 * (0.55 + 0.45 * sine)); }
      if (chestPose) {
        const c = 1 + 0.04 * sine;
        // hop: after 3 s idle, every 2.4 s, 420 ms: up 8 (quadOut) then bounceOut down, ±3° wobble.
        const idle = guideT - 3, ph = idle >= 0 ? idle % 2.4 : 9, hop = ph < 0.21 ? 1 - Math.pow(1 - ph / 0.21, 2) : ph < 0.42 ? 1 - bounceOut((ph - 0.21) / 0.21) : 0, rot = ph < 0.42 ? 3 * Math.sin(ph / 0.42 * 2 * Math.PI) : 0;
        const rig = chestPose.node, flat = chestPose.flat;
        if (isValid(rig, true)) { rig.setPosition(chestPose.x, chestPose.rigY + 8 * hop, 0); rig.setScale(c, c, 1); rig.setRotationFromEuler(0, 0, rot); }
        if (flat && isValid(flat, true)) { flat.setPosition(chestPose.x, chestPose.y + 8 * hop, 0); flat.setScale(flatScale.x * c, flatScale.y * c, 1); flat.setRotationFromEuler(0, 0, rot); }
      }
    }
    if (raysNode && isValid(raysNode, true) && raysNode.active && !still) raysNode.setRotationFromEuler(0, 0, -riseT * 18); // 20 s per turn
    for (const f of floatNodes) {
      if (!isValid(f.node, true)) continue;
      // Rise out of the chest only on the panel shown right after the tap; any later panel of an open chest (restore,
      // re-entry) shows them settled. Wall clock too: back from the background mid-rise they are already in place.
      const k = still || !riseLive ? 1 : Math.max(0, Math.min(1, (riseT - f.phase) / 0.42)), e = backOut(k, 1.4), bob = still || k < 1 ? 0 : 3 * Math.sin((riseT - f.phase - 0.42) * Math.PI);
      const sc = 0.3 + 0.7 * e;
      // The plate + icon scale 0.3 → 1; the name keeps its readable 16-unit size throughout.
      for (const c of f.node.children) { if (c.getComponent(Label)) continue; const b = (c as any).__floatBase || ((c as any).__floatBase = { x: c.scale.x, y: c.scale.y }); c.setScale(b.x * sc, b.y * sc, 1); }
      f.node.setPosition(f.x * Math.min(1, e), f.fromY + (f.y - f.fromY) * e + bob, 0); const o = f.node.getComponent(UIOpacity) || f.node.addComponent(UIOpacity); o.opacity = Math.round(255 * Math.min(1, k * 2));
    }
  };
  (p as any).resultChestTapped = () => { guideDiag.pulsing = false; chestTappedAt = Date.now(); tappedScoreY = liveScoreY = scoreWorldY(p.root); chestRig?.open(true); };
  let tappedScoreY: number | null = null; // R1: captured while this panel is live (destroy may run after detach)
  const prevDestroy = p.destroy.bind(p);
  p.destroy = () => {
    // R1: the claim repaints the result (closeResult → openResult). Hand the live 3D rig (lid mid-open) and the score's
    // screen y to the claimed panel instead of disposing it; otherwise the new panel shows the small 2D fallback for the
    // ~3 frames its own rig needs to load, and the score row snaps up.
    disposeChestHandoff();
    if (chestRig && chestRig.ready && Date.now() - chestTappedAt < CHEST_HANDOFF_MS && isValid(chestRig.node, true)) {
      chestRig.node.removeFromParent(); chestHandoff = { rig: chestRig, at: Date.now(), scoreY: liveScoreY ?? tappedScoreY };
    } else chestRig?.dispose();
    chestRig = null; prevDestroy();
  };
  const isChest = (r: ResultReward) => r.iconKind === 'chest' || r.id === 'chest';
  // Chest hero: 240 × 216 when the page has room, never under 96 × 86 (the 3D render keeps its aspect).
  // Spec v2: chest 168 × 130 (compact 120 × 93), halo / hit area 220 (compact 160), rays 280 only once open.
  // ResultChest3D v2.2 camera (36° pitch, 38° azimuth, fov 36, look-at y 0.68): the closed chest spans 60% of the square frame,
  // its centre 2.8% of the frame below the frame centre; the open lid (−118°) reaches 47% of the frame above the chest centre.
  const CHEST_FRAME = { width: 0.60, offsetY: 0.028 }, LID_REACH = 0.47;
  // SPEC v2.1: chest shown 180 wide closed / 176 open (compact 120), hit area 220 (compact 160), glow r120 closed / r150 open
  // (compact r80), rays 300 centred 48 above the chest, only once open. 2D fallback art aspect: closed 380×329, open 380×412.
  const CHEST_W = 180, CHEST_H = 147, CHEST_W_C = 120, CHEST_H_C = 98, HALO = 184, HALO_C = 142, RAY = 300, CHEST_MIN_H = 72;
  const CHEST_OPEN_W = 176 / 180, FLAT_OPEN_ASPECT = 387 / 400, /* chest_v3 fallback art (400 × 327 closed / 400 × 387 open, outline + contact shadow baked in) */ GLOW_R = 74, GLOW_R_OPEN = 78, GLOW_R_C = 50, RAY_LIFT = 48;
  // Glow hugs the chest (radius ≤ 0.45 × chest width): closed centre 4 below the chest centre, open 26 above; peak α 47% (night 59%) / open 59%.
  // SPEC v2.2: the chest sits 8 right of centre so the shadow to its right/back doesn't pull it off-centre visually.
  // UI设计部 condition for look-at 0.68: the chest's visual centre at y ≈ 485 on 390×844 (the row centre lands at 478), so the
  // chest art (3D node, 2D fallback, contact shadow) moves 7 down; the camera stays as it is.
  const CHEST_DX = 8, CHEST_DY = -7, GLOW_DY = -4, GLOW_DY_OPEN = 26, GLOW_A = 0.47, GLOW_A_NIGHT = 0.59, GLOW_A_OPEN = 0.59, BADGE_GLOW_R = 40, BADGE_GLOW_A = 0.43;
  // Bottom actions match the home-screen wooden buttons: 56 high, plate art 0.6, a 5-unit drop shadow, equal widths.
  const ACTION_H = 56, ACTION_ART = 0.6, ACTION_SHADOW = 6, GUIDE_PERIOD = 1.6;
  // Rewards float above the open chest: icon + name, a gentle rise then bob. No card module under the chest.
  // FLOAT_PLATE: the mockup's flat cream plate behind each reward; off (keep the game's art), one switch for the redesign.
  const FLOAT_PLATE = true; // SPEC v2.1 RewardBadge (existing icon on a cream round badge)
  /** R2 (77b76c3 audit): on small screens (height ≤ 700) the floating reward badges sit 14 pt higher (they overlapped the lid on 320×568). */
  const FLOAT_COMPACT_LIFT = 14;
  const FLOAT_ICON = 56, FLOAT_ICON_DENSE = 51, FLOAT_NAME = 0, FLOAT_GAP = 28, FLOAT_STEP = 76, FLOAT_STEP_MANY = 64;
  // Bottom row keeps clear of the panel edge (28 inside a 12-unit panel inset = 40 from a 390-wide screen) and the bottom.
  // SPEC: buttons (drop shadow included) keep 16 pt from the panel's inner edge (the ≈ 23 pt 9-slice border) on the sides and bottom, every size.
  const ACTION_PAD = 26, ACTION_SIDE = ACTION_PAD, ACTION_GAP = 16, ACTION_BOTTOM = ACTION_PAD, ACTION_H_C = 52;
  (p as any).resultDiagnostics = () => ({ floatLift: specCompact ? FLOAT_COMPACT_LIFT : 0, chestOpen: m.rewards.some(r => isChest(r) && r.state === 'claimed'), chest: chestRig ? chestRig.diagnostics() : null, action: { height: specCompact ? ACTION_H_C : ACTION_H, artScale: ACTION_ART, shadow: ACTION_SHADOW, side: ACTION_SIDE, gap: ACTION_GAP, bottom: ACTION_BOTTOM }, float: floatDiag, floatRise: riseLive, guide: guideDiag });
  let floatDiag: { name: string; x: number; y: number; icon: number }[] = []; const guideDiag: any = { pulsing: false, period: GUIDE_PERIOD };
  let hintLabel: Label | null = null;
  const anyReady = () => m.rewards.some(r => r.state === 'ready' && r.claim);
  const hasChest = () => m.rewards.some(isChest);
  /** Items float over the chest once it is open (or on their own when there is no chest).
   *  Funning (Mac, 09a1b8e): a closed chest shows NO reward of any kind above it, not even one already claimed earlier
   *  (a replayed level whose region tool was taken before). They only come out of the chest when it opens. */
  const floating = () => sideRewards().filter(() => !hasChest() || chestOpened());
  const floatBand = (dense: boolean) => floating().length ? (dense ? FLOAT_ICON_DENSE : FLOAT_ICON) + FLOAT_NAME + 12 : 0;
  const chestOpened = () => m.rewards.some(c => isChest(c) && c.state === 'claimed');
  const chestReady = () => m.rewards.some(c => isChest(c) && c.state === 'ready' && !!c.claim);
  const heroHeightFor = (inner: number, r: ResultReward) => {
    const halo = Math.min(inner, specCompact ? HALO_C : HALO), cw = specCompact ? CHEST_W_C : CHEST_W;
    // Keep one stable panel and action row when the chest opens. The closed chest can be
    // full size. Reserve a slightly smaller open lid, leaving room for the rising gifts.
    const band = sideRewards().length && r.state !== 'locked' ? (specCompact ? FLOAT_ICON_DENSE : FLOAT_ICON) + FLOAT_NAME + 12 : 0;
    if (!band) return halo;
    return specCompact ? halo + Math.round(band * 0.6) : Math.round(halo * .88) + band + Math.max(0, Math.round(LID_REACH * cw * .88 / CHEST_FRAME.width - halo * .44));
  };
  const sideRewards = () => m.rewards.filter(r => !isChest(r));
  // Measure the same content used by reflow. Tall phones no longer turn a short
  // result into a near-full-screen panel with a vertically centred empty area.
  const naturalHeight = (w: number) => {
    const roomy = w >= 320, inner = w - (roomy ? 48 : 16), reserve = padRoom ? ACTION_PAD + ACTION_SHADOW + (specCompact ? ACTION_H_C : ACTION_H) + 12 : roomy ? 92 : 68, heights: number[] = [];
    const lines = (text: string, size: number, line?: number) => { const lh = line || Math.ceil(size * 1.35); for (const _ of wrap(text, inner - 4, size)) heights.push(lh); };
    if (m.kind !== 'lose') heights.push(shortPhone ? 44 : 64);
    if (m.kind === 'lose') heights.push(lastGrain?69:Math.ceil(LOSE_CAPTION_PT.default * 1.35)); else lines(scoreText, 34, 46);
    if (m.hostError) { const n = wrap(m.hostError, Math.max(40, inner - 26), 16).slice(0, 2); for (const _ of n) heights.push(22); if (n.length) heights.push(8); }
    if (m.kind === 'win') { /* SPEC v2.2: no step line */ }
    else if (m.kind === 'lose') { const flow=goalFlow(inner); for(let j=0;j<flow.rows;j++)heights.push(flow.height); }
    else lines(m.kind === 'unsaved' ? '成绩还没存进旅程册' : '记录暂时不能写入，这局只看不存', 16);
    if (m.chestHint && m.kind !== 'win') lines(m.kind === 'lose' ? '过关后可以打开宝箱' : '存好后就能打开宝箱', 16);
    const side = sideRewards();
    for (let i = 0; i < m.rewards.length; i++) { const r = m.rewards[i]; if (isChest(r)) { heights.push(heroHeightFor(inner, r)); } }
    if (side.length && !hasChest()) heights.push(floatBand(shortPhone) + 24);
    return contentTop + reserve + heights.reduce((sum, h) => sum + h, 0) + Math.max(0, heights.length - 1) * rowGap;
  };
  p.setLayoutStrategy((width, height, safeInsets) => {
    const number = (v: number | undefined) => Number.isFinite(v) ? Math.max(0, v!) : 0;
    const left = number(safeInsets?.left), right = number(safeInsets?.right), bottom = number(safeInsets?.bottom);
    // Reserve the capsule's whole top band: the result title and pager never
    // overlap the system menu even when its horizontal position is asymmetric.
    const top = Math.max(number(safeInsets?.top), number(safeInsets?.capsule?.bottom));
    // Spec v2: 350-wide panel on a 390 screen (20 each side); narrower screens keep a 12-unit inset.
    const w = Math.min(350, Math.max(1, width - left - right - (width - left - right >= 360 ? 40 : 24)));
    const maxHeight = Math.max(1, height - top - bottom - 24);
    shortPhone = height <= 700 && width >= 360 && width < height; specCompact = height <= 700; padRoom = height >= 480;
    compactViewport = maxHeight < 400 || shortPhone; rowGap = compactViewport ? 1 : 6;
    const h = Math.min(maxHeight, naturalHeight(w));
    return { width: w, height: h, scale: 1, titleY: h / 2 - 23, offsetX: (left - right) / 2, offsetY: (bottom - top) / 2 };
  }, geometry => {
    const key = `${geometry.width}/${geometry.height}/${compactViewport}/${shortPhone}`;
    // Opening animation must not rebuild the pages or reset a held finger.
    if (layoutKey === key) return; layoutKey = key;
    resetPresses(p.root);
    const w = geometry.width, h = geometry.height, roomy = w >= 320, inner = w - (roomy ? 48 : 16), reserve = padRoom ? ACTION_PAD + ACTION_SHADOW + (specCompact ? ACTION_H_C : ACTION_H) + 12 : roomy ? 92 : 68, dense = compactViewport;
    // 216 × 196 safe rectangle, less the 12-unit frame margin on each side.
    const supported = w >= 192 && h >= 172;
    p.body.getChildByName('TitlePlank')!.active = supported;
    for (const a of actions) a.handle.node.active = supported;
    const walkNamed = (n: Node, name: string): Node | null => {
      if (n.name === name) return n;
      for (let i = 0; i < n.children.length; i++) { const f = walkNamed(n.children[i], name); if (f) return f; }
      return null;
    };
    const claimAll = walkNamed(p.root, 'ResultChestTap');
    spaceNotice.node.active = !supported; readableTitle.node.active = false;
    if (!supported) {
      if (claimAll) claimAll.active = false;
      // A bounded host fallback, not another text shrink. Keep the modal guard,
      // cancel every old gesture and require a larger safe rectangle to act.
      for (const n of pool.values()) n.active = false;
      previous.node.active = next.node.active = counter.node.active = false;
      const lines = wrap('空间不足\n请旋转屏幕\n或放大窗口', Math.max(1, inner), 16);
      spaceNotice.string = lines.join('\n'); spaceNotice.fontSize = 16; spaceNotice.lineHeight = 22;
      spaceNotice.enableWrapText = false; spaceNotice.overflow = Label.Overflow.CLAMP;
      spaceNotice.node.getComponent(UITransform)!.setContentSize(Math.max(1, inner), lines.length * 22);
      spaceNotice.node.setPosition(0, 0, 0);
      spaceNotice.node.active = inner >= 16 && lines.length * 22 <= h - 8;
      return;
    }
    available = h - contentTop - reserve;
    // Short pages (SE-class) keep everything on one page: smaller stars, compact cards, the claim button names the chest.
    const tight = !dense && available < 520, snug = !dense && available < 600;
    const rows: Row[] = [];
    const labelRows = (id: string, text: string, size = 16, role: 'brown' | 'brown2' | 'teal' | 'grey' = 'brown') => {
      const lines = wrap(text, inner - 4, size);
      for (let i = 0; i < lines.length; i++) {
        const row = getRow(id + '-' + i, Math.ceil(size * 1.35)); row.keepWithNext = ['Score', 'ResultNotice', 'ResultMessage', 'ResultChestHint'].includes(id) && i + 1 < lines.length;
        let l = row.node.getComponentInChildren(Label);
        if (!l) l = p.text('', 0, 0, size, role, { name: id + (i ? '-continued-' + i : ''), bold: size >= 20, width: inner, parent: row.node });
        l.string = lines[i]; l.fontSize = size; l.lineHeight = Math.ceil(size * 1.35); l.enableWrapText = false; l.overflow = Label.Overflow.CLAMP;
        l.node.getComponent(UITransform)!.setContentSize(inner, l.lineHeight); l.node.setPosition(0, 0, 0); rows.push(row);
      }
    };
    const plank = p.body.getChildByName('TitlePlank')!, plankUI = plank.getComponent(UITransform)!;
    const titleWidth = Math.max(1, w - 112), titleScale = Math.min(0.42, titleWidth / plankUI.width);
    plank.setScale(titleScale, titleScale, 1); plank.setPosition(0, h / 2 - 23, 0);
    const title = plank.getChildByName('Title')!, titleLabel = title.getComponent(Label);
    const replaceTitleArt = !titleLabel && title.getComponent(UITransform)!.height * titleScale < 20;
    title.active = !replaceTitleArt; readableTitle.node.active = replaceTitleArt;
    if (replaceTitleArt) { readableTitle.node.setPosition(0, h / 2 - 23, 0); readableTitle.node.getComponent(UITransform)!.setContentSize(titleWidth, 24); }
    if (m.kind === 'win' || m.kind === 'lose') { title.active = false; readableTitle.node.active = false; }
    if (titleLabel) { titleLabel.fontSize = 18 / titleScale; titleLabel.lineHeight = 22 / titleScale; title.getComponent(UITransform)!.setContentSize(titleWidth / titleScale, 24 / titleScale); }
    counter.node.setPosition(0, h / 2 - 46, 0); counter.node.getComponent(UITransform)!.setContentSize(titleWidth, 20);
    for (const [b, x] of [[previous, -w / 2 + 24], [next, w / 2 - 24]] as const) { layoutButton(b.node, 48); b.node.setPosition(x, h / 2 - 28, 0); }
    for (let i = 0; i < actions.length; i++) {
      const side = padRoom ? ACTION_PAD : roomy ? 26 : 12, span = Math.max(1, w - 2 * side);
      const a = actions[i], width = actions.length === 1 ? Math.min(240, span) : (span - ACTION_GAP) / 2;
      const x = actions.length === 1 ? 0 : (i - 0.5) * (width + ACTION_GAP);
      const bh = specCompact ? ACTION_H_C : ACTION_H;
      layoutButton(a.handle.node, width, undefined, bh, ACTION_ART); actionShadow(a.handle.node, width, bh);
      if (a.handle.enabled()) {
        finishAction(p, a.handle.node, i === 0);
        if (m.kind === 'win' || m.kind === 'lose') resultGlyph(p, a.handle.node, bh, i === 0);
      }
      a.handle.node.setPosition(x, -h / 2 + (padRoom ? ACTION_PAD + ACTION_SHADOW : roomy ? 24 : 12) + bh / 2, 0); // drop shadow included in the 16 pt
    }
    const stars = groups.ResultStars.node, laurel = stars.getChildByName('SeaLaurel')!;
    laurel.active = false;
    if (m.kind !== 'lose' && dense && !shortPhone && textWidth(scoreText, 20) <= inner - 100) {
      const row = getRow('summary', 48); stars.setScale(0.14, 0.14, 1); add(row, stars, -inner / 2 + 45, -4);
      add(row, scoreLabel.node, 50); scoreLabel.fontSize = 20; scoreLabel.lineHeight = 28;
      scoreLabel.node.getComponent(UITransform)!.setContentSize(inner - 100, 28); rows.push(row);
    } else {
      const starH = shortPhone || dense ? 44 : specCompact ? 50 : tight ? 56 : 64;
      const starS = dense && !shortPhone ? .14 : Math.min((starH - 2) / 182, (inner - 12) / 780, .35);
      const row = getRow('stars', starH); stars.setScale(starS, starS, 1); laurel.active = starS >= .20;
      if (m.kind !== 'lose') { add(row, stars, 0, -22 * starS); rows.push(row); }
      scoreLabel.node.active = false;
      if (m.kind==='lose'&&lastGrain) {
        const row=getRow('LastGrain',69);
        lastGrain.setScale(.72,.72,1);lastGrain.setRotationFromEuler(0,0,-9);
        add(row,lastGrain,0,6);rows.push(row);
      } else if (m.kind === 'lose') {
        // One line in pt: 16 → 15 in 0.5 steps against inner - 4; the failHint (or the old line), never scoreText wrapping.
        const text = m.failHint || LOSE_CAPTION_DEFAULT, size = loseCaptionPt(text, inner - 4, textWidth), lh = Math.ceil(LOSE_CAPTION_PT.default * 1.35);
        const row = getRow('ResultMessage-0', lh);
        let l = row.node.getComponentInChildren(Label);
        if (!l) l = p.text('', 0, 0, size, p.options.scenic?'white':'brown', { name: 'ResultMessage', bold: false, width: inner, parent: row.node });
        l.string = text; l.fontSize = size; l.lineHeight = lh; l.enableWrapText = false; l.overflow = Label.Overflow.CLAMP;
        l.node.getComponent(UITransform)!.setContentSize(inner - 4, lh); l.node.setPosition(0, 0, 0); rows.push(row);
      }
      else {
        // 34/46 is the settled score. A number that cannot stay on one page at that size
        // drops to the 16-unit body so the opening scale (0.92) still clears the 14px floor.
        const big = wrap(scoreText, inner - 4, 34);
        const block = big.length * 46 + Math.max(0, big.length - 1) * rowGap;
        const scoreSize = block <= available ? 34 : 16, scoreLine = scoreSize === 34 ? 46 : 22;
        const lines = scoreSize === 34 ? big : wrap(scoreText, inner - 4, scoreSize);
        for (let i = 0; i < lines.length; i++) {
          const scoreRow = getRow('Score-' + i, scoreLine); scoreRow.keepWithNext = i + 1 < lines.length;
          let l = scoreRow.node.getComponentInChildren(Label);
          if (!l) l = p.text('', 0, 0, scoreSize, p.options.scenic?'white':'brown', { name: i ? 'Score-continued-' + i : 'Score', bold: true, width: inner, parent: scoreRow.node });
          l.string = lines[i]; l.fontSize = scoreSize; l.lineHeight = scoreLine; l.enableWrapText = false; l.overflow = Label.Overflow.CLAMP;
          l.node.getComponent(UITransform)!.setContentSize(inner, scoreLine); l.node.setPosition(0, 0, 0); rows.push(scoreRow);
        }
      }
    }
    if (m.hostError) {
      const hostLines = wrap(m.hostError, Math.max(40, inner - 26), 16).slice(0, 2);
      for (let i = 0; i < hostLines.length; i++) {
        const row = getRow('HostError-' + i, 22);
        let l = row.node.getComponentInChildren(Label);
        if (!l) l = p.text('', 0, 0, 16, 'brown', { name: i ? 'ResultHostError-' + i : 'ResultHostError', bold: false, width: inner - 26, parent: row.node });
        l.string = hostLines[i]; l.fontSize = 16; l.lineHeight = 22; l.enableWrapText = false; l.overflow = Label.Overflow.CLAMP;
        l.node.getComponent(UITransform)!.setContentSize(inner - 26, 22); l.node.setPosition(0, 0, 0); rows.push(row);
      }
    }
    if (m.kind === 'win') { /* SPEC v2.2: no step line. Unlock copy stays on the model and is not painted. */ }
    else if (m.kind === 'lose') {
      const flow=goalFlow(inner);
      for(let j=0;j<flow.rows;j++){
        const first=j*flow.columns,count=Math.min(flow.columns,goalIcons.length-first);
        const row=getRow('goal-'+j,flow.height),stride=Math.min(92,inner/count);
        for(let i=first;i<first+count;i++){
          const x=(i-first-(count-1)*.5)*stride;
          const n=goalIcons[i],label=goalCounts[i];
          fitArt(n,flow.icon,flow.icon);add(row,n,x,15);
          label.node.getComponent(UITransform)!.setContentSize(stride-1,30);
          add(row,label.node,x,-flow.icon*.5);
        }
        rows.push(row);
      }
    } else labelRows('ResultNotice', m.kind === 'unsaved' ? '成绩还没存进旅程册' : '记录暂时不能写入，这局只看不存', 16, 'brown2');
    if (m.chestHint && m.kind !== 'win') labelRows('ResultChestHint', m.kind === 'lose' ? '过关后可以打开宝箱' : '存好后就能打开宝箱', 16, 'brown2');
    const fitBox = (n: Node, boxW: number, boxH: number) => {
      const v = original.get(n), ui = n.getComponent(UITransform)!;
      const ow = Math.max(1, v ? v.width * Math.abs(v.sx) : ui.width * Math.abs(n.scale.x));
      const oh = Math.max(1, v ? v.height * Math.abs(v.sy) : ui.height * Math.abs(n.scale.y));
      const sx = v?.sx ?? 1, sy = v?.sy ?? 1;
      n.setScale(sx * (boxW / ow), sy * (boxH / oh), 1);
    };
    /** The chest (or, with no chest, the floating items) is the claim: an invisible hit area, no button art. */
    const placeTap = (row: Row, y: number, tw: number, th: number) => {
      if (!claimAll || !anyReady()) return;
      const face = claimAll.getChildByName('Face')!;
      for (const c of face.children) c.active = false;
      claimAll.getComponent(UITransform)!.setContentSize(tw, th); face.getComponent(UITransform)!.setContentSize(tw, th);
      add(row, claimAll, 0, y); claimAll.setSiblingIndex(row.node.children.length - 1);
    };
    if (claimAll && !anyReady()) claimAll.active = false;
    const floatIcon = dense || specCompact ? FLOAT_ICON_DENSE : FLOAT_ICON;
    floatNodes = []; floatDiag.length = 0;
    /** Reward items hovering in a centred row: icon above, name under it. */
    const placeFloating = (row: Row, baseY: number, mouthY = baseY - 40, fit = Infinity) => {
      const list = floating(); if (!list.length) return;
      if (specCompact) { baseY += FLOAT_COMPACT_LIFT; mouthY += FLOAT_COMPACT_LIFT; } // R2: small screens keep the badges off the open lid
      const colW = Math.min(inner / list.length, list.length > 4 ? FLOAT_STEP_MANY : FLOAT_STEP); const icon = Math.max(16, Math.min(list.length > 4 ? 56 : floatIcon, fit - FLOAT_NAME - 12));
      list.forEach((r, k) => {
        const i = m.rewards.indexOf(r), x = (k - (list.length - 1) / 2) * colW;
        let holder = row.node.getChildByName('ResultFloat-' + i);
        const hh = icon + FLOAT_NAME + 12, iconY = hh / 2 - icon / 2;
        if (!holder) holder = uiNode('ResultFloat-' + i, row.node, colW, hh);
        holder.getComponent(UITransform)!.setContentSize(colW, hh); add(row, holder, x, baseY);
        // Plate: 64 × 64 r20 #FFF8E6, 4-unit base #E2C58C, 18-unit outer glow #FFDC78 α90% (not dimmed at night).
        let plate = holder.getChildByName('ResultFloatPlate');
        if (!plate) {
          plate = uiNode('ResultFloatPlate', holder, icon, icon); const pn = plate;
          pn.addComponent(Graphics); (pn as any).__draw = () => {
            const g = pn.getComponent(Graphics)!, ui = pn.getComponent(UITransform)!, s2 = ui.width / 2; g.clear();
            // RewardBadge: glow r40 #FFE28C peak α43% → 6pt base #C4A06C (night #A0805C) → outer #FFF8E4 → inner #FAECCC Ø60/68.
            const night = !!(pn as any).__night, k2 = s2 / 34;
            { const n = 8, st = 1 - Math.pow(1 - BADGE_GLOW_A, 1 / n); for (let k = 0; k < n; k++) { const r = BADGE_GLOW_R * k2 * (1 - k / n) + s2 * (k / n); g.fillColor = new Color(0xFF, 0xE2, 0x8C, Math.round(255 * st)); g.circle(0, 0, r); g.fill(); } }
            g.fillColor = night ? new Color(0xA0, 0x80, 0x5C, 255) : new Color(0xC4, 0xA0, 0x6C, 255); g.circle(0, -6 * k2, s2); g.fill();
            g.fillColor = new Color(0xFF, 0xF8, 0xE4, 255); g.circle(0, 0, s2); g.fill();
            g.fillColor = new Color(0xFA, 0xEC, 0xCC, 255); g.circle(0, 0, s2 * 60 / 68); g.fill();
          };
        }
        delete (plate as any).__floatBase; plate.setScale(1, 1, 1); plate.getComponent(UITransform)!.setContentSize(icon, icon); plate.setPosition(0, iconY, 0); (plate as any).__night = isNight(); (plate as any).__draw(); plate.active = FLOAT_PLATE;
        // Art style stays the game's own: the existing reward icon with the existing fx_rays glow behind it.
        let glow = holder.getChildByName('ResultFloatGlow');
        if (!glow) { glow = p.sprite('popup/fx_rays', 0, 0, icon * 1.6, icon * 1.6, 'half').node; glow.name = 'ResultFloatGlow'; holder.addChild(glow); glow.setSiblingIndex(0); }
        glow.getComponent(UITransform)!.setContentSize(icon * 1.6, icon * 1.6); glow.setPosition(0, iconY, 0); glow.active = !FLOAT_PLATE && r.state !== 'locked';
        for (const n of rewardIcons[i]) {
          if (n.name === 'stamp_claimed') { n.active = false; continue; }
          delete (n as any).__floatBase; fitArt(n, FLOAT_PLATE ? icon * 54 / 68 : icon, FLOAT_PLATE ? icon * 54 / 68 : icon); holder.addChild(n); n.active = true; n.setPosition(0, iconY, 0);
        }
        let l = holder.getChildByName('ResultRewardState-' + i)?.getComponent(Label);
        if (!l) l = p.text('', 0, 0, 16, r.state === 'locked' ? 'grey' : 'brown', { name: 'ResultRewardState-' + i, parent: holder });
        l.string = ''; l.node.active = false; l.fontSize = 16; l.lineHeight = FLOAT_NAME; // SPEC v2.2: icons only, no names
        l.enableWrapText = false; l.overflow = Label.Overflow.CLAMP;
        l.node.getComponent(UITransform)!.setContentSize(colW - 4, FLOAT_NAME); l.node.setPosition(0, -hh / 2 + FLOAT_NAME / 2, 0);
        // CountBadge (count > 1 only): Ø24 at the badge centre +(24, 26 up); #E88034 face, 2pt #B05C1E base, 2pt #FFF8E4 ring, 14pt bold white.
        let cb = holder.getChildByName('ResultCountBadge-' + i);
        if ((r.count || 0) > 1) {
          const k3 = icon / 68;
          if (!cb) { cb = uiNode('ResultCountBadge-' + i, holder, 24, 24); const g = cb.addComponent(Graphics);
            g.fillColor = new Color(0xFF, 0xF8, 0xE4, 255); g.circle(0, -1, 13); g.fill(); g.fillColor = new Color(0xB0, 0x5C, 0x1E, 255); g.circle(0, -2, 10); g.fill(); g.fillColor = new Color(0xE8, 0x80, 0x34, 255); g.circle(0, 0, 10); g.fill();
            const t = p.text(String(r.count), 0, 0, 14, 'white', { name: 'ResultCount', width: 24, parent: cb }); t.lineHeight = 16; t.node.setPosition(0, 0, 0); }
          delete (cb as any).__floatBase; cb.setScale(k3, k3, 1); cb.setPosition(24 * k3, iconY + 26 * k3, 0); cb.active = true; cb.setSiblingIndex(holder.children.length - 1);
        } else if (cb) cb.active = false;
        holder.setSiblingIndex(row.node.children.length - 1); floatNodes.push({ node: holder, x, y: baseY, phase: k * 0.09, fromY: mouthY }); floatDiag.push({ name: r.label, x, y: baseY, icon });
      });
    };
    for (let i = 0; i < rewards.length; i++) {
      const r = m.rewards[i], claim = rewards[i].original.map(v => v.node).find(n => n.name === 'Claim-' + r.id);
      if (claim) claim.active = false; // the chest is the one claim on this page
      if (!isChest(r)) continue;
      let band = floatBand(dense || specCompact), split = false;
      const usedAbove = rows.reduce((sum, row) => sum + row.height + rowGap, 0);
      const labelled = false; // SPEC v2.2: no reward names
      const cwS = specCompact ? CHEST_W_C : CHEST_W, haloS = specCompact ? HALO_C : HALO;
      // Closed: rewards would hover over the halo's top edge. Open: they must clear the raised lid, which reaches 53% of the
      // square chest frame above the chest centre (result_chest.glb at −118°), so the band starts above it.
      let lap = !band ? 0 : r.state === 'claimed' && !specCompact ? -Math.max(0, Math.round(LID_REACH * cwS / CHEST_FRAME.width - haloS / 2)) : Math.round(band * 0.4);
      const after = 0;
      const room = available - usedAbove - (labelled ? 22 + rowGap : 0) - (band - lap) - after;
      const cw0 = specCompact ? CHEST_W_C : CHEST_W, ch0 = specCompact ? CHEST_H_C : CHEST_H, halo = specCompact ? HALO_C : HALO;
      let chestH = Math.max(Math.min(CHEST_MIN_H, ch0), Math.min(ch0, room * ch0 / halo, inner * ch0 / cw0)), chestW = chestH * cw0 / ch0;
      let raySize = Math.min(inner, Math.max(chestH, room), chestH * RAY / ch0), body = Math.min(Math.max(chestH, room), chestH * halo / ch0, inner);
      let rowH = body + band - lap;
      const budget = Math.max(1, available);
      if (rowH > budget && band && budget - band < Math.min(CHEST_MIN_H, ch0)) { split = true; rowH -= band - lap; band = 0; lap = 0; }
      if (rowH > budget) { body = Math.max(1, budget - band + lap); raySize = Math.min(raySize, body); chestH = Math.min(chestH, body); chestW = Math.min(chestW, body); rowH = body + band - lap; }
      if (labelled) labelRows('ResultRewardLabel-' + i, r.label, 16, 'grey');
      const row = getRow('reward-chest', rowH), chestY = -rowH / 2 + body / 2, art = rewardIcons[i], opened = r.state === 'claimed';
      const flat = art.find(n => n.name !== 'stamp_claimed') || art[0];
      // Warm halo under the chest: the light that invites the tap (pulses while the chest is ready).
      // Glow: closed r120 #FFDE8C α82% (night α94%), open r150 #FFD678 α90%. Not night-tinted: at night the chest is the focus.
      if (!haloNode || !isValid(haloNode, true)) {
        haloNode = uiNode('ResultChestHalo', row.node, chestW, chestH); const hn = haloNode; hn.addComponent(Graphics);
        (hn as any).__draw = (open: boolean, night: boolean) => {
          const g = hn.getComponent(Graphics)!, r0 = hn.getComponent(UITransform)!.width / 2, c = open ? [0xFF, 0xD6, 0x78] : [0xFF, 0xDE, 0x8C], a0 = open ? GLOW_A_OPEN : night ? GLOW_A_NIGHT : GLOW_A; g.clear();
          // 16 stacked discs: the centre reaches the peak α, the edge fades out completely (soft, not an ellipse block).
          const n = p.options.scenic?36:16, step = 1 - Math.pow(1 - a0, 1 / n);
          for (let k = 0; k < n; k++) { const f = 1 - k / n; g.fillColor = new Color(c[0], c[1], c[2], Math.round(255 * step)); g.circle(0, 0, r0 * f); g.fill(); }
        };
      }
      const sk = chestW / (specCompact ? CHEST_W_C : CHEST_W), glowD = 2 * Math.min((p.options.scenic?.878:.45) * chestW, (specCompact ? GLOW_R_C : opened ? GLOW_R_OPEN : GLOW_R) * sk);
      haloNode.getComponent(UITransform)!.setContentSize(glowD, glowD); add(row, haloNode, 0, chestY + (opened ? GLOW_DY_OPEN : GLOW_DY) * sk); (haloNode as any).__draw(opened, isNight());
      if ((r.state === 'ready' || opened) && chestW * 1.26 < inner) chestGlints(haloNode.getComponent(Graphics)!, chestW, !opened);
      // Contact shadow (SPEC v2.2, 3D only; the 2D fallback art has it baked in): soft ellipse #3C2614 α45% day / 30% night,
      // 220 × 60 for a 220-wide chest, offset to the right/back (light from the top-left), feathered edge.
      let floor = row.node.getChildByName('ResultChestFloor');
      if (!floor) { floor = uiNode('ResultChestFloor', row.node, 220, 60); const fl = floor; fl.addComponent(Graphics); (fl as any).__draw = (night: boolean) => {
        const g = fl.getComponent(Graphics)!, n = 10, a0 = night ? 0.30 : 0.45, st = 1 - Math.pow(1 - a0, 1 / n); g.clear();
        for (let k = 0; k < n; k++) { const f = 1 - k / n * 0.6; g.fillColor = new Color(0x3C, 0x26, 0x14, Math.round(255 * st)); g.ellipse(0, 0, 110 * f, 30 * f); g.fill(); } }; }
      (floor as any).__draw(isNight()); floor.setScale(chestW / 220, chestW / 220, 1); add(row, floor, chestW * 0.06, chestY + CHEST_DY * sk - chestH / 2 + chestW * 0.06); floor.active = !!chestRig?.ready;
      if (!raysNode || !isValid(raysNode, true)) { raysNode = p.sprite('popup/fx_rays', 0, 0, raySize, raySize, 'half').node; raysNode.name = 'ResultChestRays'; }
      else raysNode.getComponent(UITransform)!.setContentSize(raySize, raySize);
      const rs = Math.min(RAY * sk, inner, rowH); raysNode.getComponent(UITransform)!.setContentSize(rs, rs); add(row, raysNode, 0, Math.max(-rowH / 2 + rs / 2, Math.min(chestY + RAY_LIFT * sk, rowH / 2 - rs / 2))); raysNode.active = opened && !p.options.scenic; // on the coast the chest lights the air directly
      if (flat) {
        flat.name = 'ResultChestArt';
        // 2D fallback: popup/chest_open once claimed (bottom-aligned with the closed art), popup/chest_closed before.
        const openFrame = opened ? BoardArt.shared().frame('popup/chest_open') : null, sp = flat.getComponent(Sprite);
        if (openFrame && sp) { sp.spriteFrame = openFrame; const ow = chestW * CHEST_OPEN_W, oh = ow * FLAT_OPEN_ASPECT; fitBox(flat, ow, oh); add(row, flat, CHEST_DX * sk, chestY + CHEST_DY * sk - chestH / 2 + oh / 2); }
        else { fitBox(flat, chestW, chestH); add(row, flat, CHEST_DX * sk, chestY + CHEST_DY * sk); }
        if (chestRig?.ready) flat.active = false;
      }
      for (let j = 0; j < art.length; j++) { const n = art[j]; if (n !== flat) n.active = false; } // no stamp: the open lid says it
      const adopted = !chestRig && r.state === 'claimed' ? takeChestHandoff() : null;
      if (adopted) {
        chestRig = adopted.rig; chestAdopted = true; row.node.addChild(chestRig.node); chestRig.node.active = true; adoptedScoreY = adopted.scoreY;
        if (flat) flat.active = false; floor.active = true; // the 3D chest stays on screen: no 2D fallback frames
      } else if (!chestRig) {
        chestRig = new ResultChest3D(row.node, Math.max(chestW, chestH), !!p.options.scenic); chestRig.node.active = false;
        // Claimed: the chest stays open (lid at the end of chest_open) instead of returning to the closed pose.
        if (r.state === 'claimed') chestRig.open(Date.now() - chestTappedAt < 3000); // just tapped: play the lid open; otherwise already open
        const shown = flat;
        const fl0 = floor; void chestRig.load().then(ok => { if (!ok || !chestRig || !isValid(chestRig.node, true)) return; chestRig.node.active = true; if (shown && isValid(shown, true)) shown.active = false; if (fl0 && isValid(fl0, true)) fl0.active = true; });
      } else if (chestRig.node.parent !== row.node) row.node.addChild(chestRig.node);
      // The 1024² RenderTexture is square: show it square (no squash) so the closed chest body spans chestW
      // (it fills 60% of the frame width and sits 15.5% below the frame centre, measured on result_chest.glb).
      const frameSide = chestW / CHEST_FRAME.width, frameY = chestY + CHEST_DY * sk + CHEST_FRAME.offsetY * frameSide;
      chestRig.node.setPosition(CHEST_DX * sk, frameY, 0); chestRig.node.getComponent(UITransform)!.setContentSize(frameSide, frameSide);
      chestPose = { node: chestRig.node, flat: flat || null, x: CHEST_DX * sk, y: chestY + CHEST_DY * sk, rigY: frameY, w: chestW, h: chestH }; if (flat) flatScale = { x: flat.scale.x, y: flat.scale.y };
      guideDiag.pulsing = r.state === 'ready' && anyReady(); guideDiag.chest = { w: chestW, h: chestH, halo: body, hit: Math.max(44, body) };
      // Items hover just above the open lid (lower edge overlaps the chest top by a quarter of the band).
      if (!split) placeFloating(row, rowH / 2 - (floatIcon + FLOAT_NAME + 12) / 2, chestY + chestH * 0.3);
      placeTap(row, chestY, Math.min(inner, Math.max(44, body)), Math.max(44, Math.min(rowH, body)));
      rows.push(row);
      if (split) { const fh = Math.max(1, Math.min(floatBand(true), available)); const fr = getRow('reward-floating', fh); placeFloating(fr, 0, 0, fh); rows.push(fr); }
      // SPEC v2.2: no 点宝箱领取 line; breathing + hop + the glow are the guide.
    }
    if (!hasChest() && sideRewards().length) {
      const fh = Math.max(1, Math.min(floatBand(dense || tight) + 24, available)); const row = getRow('reward-floating', fh); placeFloating(row, 0, -20, fh);
      placeTap(row, 0, inner, row.height); rows.push(row);
    }
    pages = [[]]; let used = 0;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]; let needed = row.height;
      if (row.keepWithNext) for (let j = i + 1; j < rows.length; j++) { needed += rows[j].height + rowGap; if (!rows[j].keepWithNext) break; }
      if (used && used + rowGap + needed > available) { pages.push([]); used = 0; }
      pages[pages.length - 1].push(row); used += row.height + (used ? rowGap : 0);
    }
    page = Math.min(page, pages.length - 1); showPage(); p.tint.update(true);
    if (adoptedScoreY !== null) { const sn = findNamed(p.root, 'Score'); const y = sn ? sn.worldPosition.y : null; // R1: ease the score into its open-state row
      // R1a: always ease when adopted. The claim batch repaints twice (chest, then region reward); the second panel's
      // first layout may run before the panel scale settles, so a |Δ| test here could skip the ease and the score jumped 66 pt.
      if (sn && y !== null) { scoreEase = { node: sn, base: sn.position.y, delta: adoptedScoreY, t: 0 }; liveScoreY = adoptedScoreY; }
      adoptedScoreY = null; }
    if (scoreEase) { scoreEase.base = scoreEase.node.position.y; applyScoreEase(); } // a reflow re-places the row; keep the eased offset
  });
}
/** The host repaints the result after a claim; the next (claimed) panel plays the lid opening when this is recent. */
let chestTappedAt = -1e12;
/** R1: the opening 3D chest carried from the tapped panel into the repainted (claimed) one, plus the score's world y. */
export const CHEST_HANDOFF_MS = 3000, SCORE_EASE_S = 0.20;
let chestAdopted = false;
let chestHandoff: { rig: ResultChest3D; at: number; scoreY: number | null } | null = null;
function disposeChestHandoff() { const h = chestHandoff; chestHandoff = null; try { h?.rig.dispose(); if (h && isValid(h.rig.node, true)) h.rig.node.destroy(); } catch { } }
function takeChestHandoff() { const h = chestHandoff; chestHandoff = null; if (!h) return null; if (Date.now() - h.at > CHEST_HANDOFF_MS || !h.rig.ready || !isValid(h.rig.node, true)) { try { h.rig.dispose(); } catch { } return null; } return h; }
/** cubicOut 0→1 over SCORE_EASE_S (clamped). */
export function scoreEaseAt(t: number) { const x = Math.max(0, Math.min(1, t / SCORE_EASE_S)); return 1 - Math.pow(1 - x, 3); }
function findNamed(n: Node, name: string): Node | null { if (n.name === name && n.activeInHierarchy) return n; for (const c of n.children) { const r = findNamed(c, name); if (r) return r; } return null; }
function scoreWorldY(root: Node): number | null { try { const n = findNamed(root, 'Score'); return n ? n.worldPosition.y : null; } catch { return null; } }
function isNight(): boolean { try { const m = (globalThis as any).__worldDayNight?.snapshot?.()?.mode; return typeof m === 'string' && m.includes('night'); } catch { return false; } }
function bounceOut(t: number) { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
function backOut(t: number, s = 1.70158) { const u = t - 1; return u * u * ((s + 1) * u + s) + 1; }
function chestLine(p: PopupPanel, y: number, text: string) {
  const s = p.sprite('popup/chest_closed', -150, y, 144, undefined, 'half'); s.grayscale = true; p.tint.setBase(s, [255, 255, 255], 153);
  p.text(text, -60, y, 28, 'brown2', { align: 'left', width: 320, bold: false });
}
function rewardSlot(p: PopupPanel, r: ResultReward, x: number, y: number, legacy: ToolArtSource | null, wide = false) {
  if (r.iconKind === 'tool' && r.tool) toolArt(p, r.tool, x, y - 36, 120, legacy);
  else { const s = p.sprite(r.icon, x, y - 36, r.iconKind === 'seal' ? undefined : 150, r.iconKind === 'seal' ? 112 : undefined, r.iconKind === 'chest' ? 'half' : 'ui'); if (r.state === 'locked') s.grayscale = true; }
  const by = y + 112, bw = wide && r.label.length >= 6 ? 248 : 176;
  if (r.state === 'claimed') p.sprite('popup/stamp_claimed', x + 40, y - 32, 112, 112).node.setRotationFromEuler(0, 0, 12);
  p.text(r.label, x, by, 24, r.state === 'locked' ? 'grey' : 'brown2', { bold: false, width: bw });
}
/** Three stars, middle one larger; empty stars dimmed (alpha 0.75). Chest and stars take the half night tint. */
function stars(p: PopupPanel, cy: number, filled: number): Node[] {
  const out: Node[] = [];
  for (let i = 0; i < 3; i++) {
    const big = i === 1, h = big ? 170 : 132, on = i < filled;
    const s = p.sprite(on ? 'popup/star_full' : 'popup/star_empty', (i - 1) * 170, cy - (big ? 26 : 0), undefined, h, 'half');
    if (!on) p.tint.setBase(s, [235, 235, 235], 191);
    if (p.options.scenic && filled>0 && seatStar(p,s.node,on,h)) s.enabled=false;
    s.node.name = 'Star-' + i; out.push(s.node);
  }
  return out;
}
/** Stars drop in one after another, 0.18 s each (reduced motion: shown at once). */
function dropStars(p: PopupPanel, nodes: Node[]) {
  if (reducedMotion()) return;
  const base = nodes.map(n => n.position.y), ops = nodes.map(n => n.addComponent(UIOpacity));
  for (let i = 0; i < ops.length; i++) ops[i].opacity = 0;
  const update = p.update.bind(p); let t = 0;
  p.update = (dt: number) => {
    update(dt); t += Math.max(0, Math.min(dt, 0.1));
    for (let i = 0; i < nodes.length; i++) {
      if (!isValid(nodes[i], true)) continue; const k = Math.max(0, Math.min(1, (t - 0.2 - i * 0.18) / 0.18)), e = 1 - Math.pow(1 - k, 3);
      nodes[i].setPosition(nodes[i].position.x, base[i] + 60 * (1 - e), 0); ops[i].opacity = Math.round(255 * k); const sc = 1.25 - 0.25 * e; nodes[i].setScale(sc, sc, 1);
    }
  };
}

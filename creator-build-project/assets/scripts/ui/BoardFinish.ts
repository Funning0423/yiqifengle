import { Color, Graphics, Label, Node, UITransform } from 'cc';
import { measure, uiNode, type PopupPanel, type TintSet } from './PopupKit';
import {seatObject} from './StoryShelf';
import lakeLevels from '../regional-r05/runtime/lakeside-levels-data.js';

/** The presentation snapshot deliberately omits the regional catalogue. Keep the gameplay
 * snapshot read-only, and look up just the six published lake names in their source table. */
export function boardTitle(a: any): string {
  if (!a) return '';
  const lake = a.region === 'lake' && lakeLevels.find((s: any) => s.id === a.stageId);
  const name = a.name || lake?.name;
  if (!name) return '';
  const number = lake ? 12 + lake.ordinal : a.level != null ? a.level + 1 : a.ordinal ?? 1;
  return String(number).padStart(2, '0') + '  ' + name;
}

/** A single pass per shape. No event targets, textures, materials or clocks are created. */
function ink(rgb: number, a = 1) {
  return new Color(rgb >>> 16, (rgb >>> 8) & 255, rgb & 255, Math.round(255 * Math.min(1, a)));
}
function line(g: Graphics, colour: Color, width: number, x: number, y: number, u: number, v: number) {
  g.strokeColor = colour; g.lineWidth = width; g.moveTo(x, y); g.lineTo(u, v); g.stroke();
}
function glint(g: Graphics, x: number, y: number, r: number, colour: Color) {
  g.fillColor = colour; g.moveTo(x, y + r);
  g.lineTo(x + r * .22, y + r * .22); g.lineTo(x + r * .78, y);
  g.lineTo(x + r * .22, y - r * .22); g.lineTo(x, y - r);
  g.lineTo(x - r * .22, y - r * .22); g.lineTo(x - r * .78, y);
  g.lineTo(x - r * .22, y + r * .22); g.close(); g.fill();
}
function dot(g: Graphics, x: number, y: number, r: number, colour: Color) {
  g.fillColor = colour; g.circle(x, y, r); g.fill();
}
/** Each leaf has one sunlit facet and a pointed, curved tip. */
function leaf(g: Graphics, x: number, y: number, dx: number, dy: number, c: Color, hi: Color) {
  const u = x + dx, v = y + dy;
  g.fillColor = c; g.moveTo(x, y);
  g.bezierCurveTo(x - dy * .4, y + dx * .4, u - dx * .25 - dy * .13, v - dy * .25 + dx * .13, u, v);
  g.bezierCurveTo(u - dx * .25 + dy * .15, v - dy * .25 - dx * .15, x + dy * .38, y - dx * .38, x, y);
  g.close(); g.fill();
  g.fillColor = hi; g.moveTo(x, y);
  g.bezierCurveTo(x - dy * .4, y + dx * .4, u - dx * .25 - dy * .13, v - dy * .25 + dx * .13, u, v);
  g.close(); g.fill();
}
function vignette(g: Graphics, x: number, y: number, k: number, a: number, mint: boolean) {
  const jade = ink(mint ? 0x287e77 : 0xb98131, a), light = ink(mint ? 0x79b7a2 : 0xf5c766, a);
  const s = Math.abs(k);
  leaf(g, x, y, k * 9, s * 16, jade, light);
  leaf(g, x + k * 2, y, k * 19, s * 4, jade, light);
  leaf(g, x, y - s, k * 10, -s * 9, jade, light);
  dot(g, x, y, s * 3.2, ink(0xb98032, a)); dot(g, x, y + s * .9, s * 2.6, ink(0xffdb7f, a));
  dot(g, x - s * .75, y + s * 1.8, s, ink(0xfffae9, a));
}

/** The original sliced plate stays visible at the rim. Paint the inlay in native 411×129
 * art coordinates so the carved top edge stays crisp even for four goals. */
export function paintPlate(g: Graphics, width: number, title: string, night: number) {
  g.clear();
  const a = 1 - night * .08, x = width * .5 - 17, h = title ? 48 : 32;
  g.fillColor = ink(0xfff4d8, .81 * a); g.roundRect(-x, -h, 2 * x - 2, 2 * h, 20); g.fill();
  g.strokeColor = ink(0xfffcdf, .85 * a); g.lineWidth = 2;
  g.roundRect(-x, -h, 2 * x - 2, 2 * h, 20); g.stroke();
  if (!title) return;
  // An enamel strip cut to the upper edge of the wood. The gold rim stops above the artwork.
  const band = (y: number, fill: number) => {
    g.fillColor = ink(fill); g.moveTo(-x, y); g.lineTo(-x, 26);
    g.bezierCurveTo(-x, 41, -x + 9, 48, -x + 22, 48); g.lineTo(x - 24, 48);
    g.bezierCurveTo(x - 10, 48, x - 2, 39, x - 2, 26); g.lineTo(x - 2, y);
    g.bezierCurveTo(.42 * x, y + 6, -.42 * x, y + 6, -x, y); g.close(); g.fill();
  };
  band(0, 0xc5974e); band(3, night > .5 ? 0x195457 : 0x216665);
  g.strokeColor = ink(0x97d2b7, .56 * a); g.lineWidth = 2;
  g.moveTo(-x + 5, 25); g.bezierCurveTo(-x + 5, 36, -x + 12, 44, -x + 23, 44);
  g.lineTo(x - 25, 44); g.bezierCurveTo(x - 12, 44, x - 6, 36, x - 6, 25); g.stroke();
  const label = measure(title, 30) / 2;
  if (label < x - 54) for (const side of [-1, 1]) {
    const tip = (x - 28) * side, start = (label + 19) * side;
    line(g, ink(0xebd598, .78), 1.75, start, 26, tip - side * 11, 26);
    glint(g, tip, 26, 8, ink(0xffdf87)); dot(g, start, 26, 2.2, ink(0xffe5a0));
  }
}
export function paintDivider(g: Graphics, k: number) {
  g.clear(); const c = ink(0xb98236, .76);
  for (const d of [-1, 1]) line(g, c, 2 * k, 0, d * 7 * k, 0, d * 17 * k);
  glint(g, 0, 0, 6 * k, c);
}
export function pauseInlay(face: Node, tint: TintSet) {
  const rim = uiNode('PauseInlay', face, 41, 41);
  tint.shape(rim.addComponent(Graphics), (g, n, a) => {
    g.lineWidth = 1.5; g.strokeColor = ink(0x765328, .67 * a); g.circle(0, 0, 19.2); g.stroke();
    g.lineWidth = 1; g.strokeColor = ink(0xffe9a3, .81 * a); g.circle(0, .3, 17.6); g.stroke();
    glint(g, -12.2, 12.6, 3.3, ink(0xfff9df, a * (1 - .12 * n)));
  });
}
export function finishTool(badge: Node, selection: Graphics, size: number, selected: boolean, available: boolean, count: number) {
  const label = badge.getChildByName('Quantity')!.getComponent(Label)!;
  const text = available ? String(count) : '0', font = Math.max(14, Math.min(16, Math.round(size * .22)));
  const width = Math.max(24, Math.ceil(measure(text, font)) + 11), x = -width / 2;
  badge.setPosition(size * .29, size * .28, 0);
  const g = badge.getComponent(Graphics)!; g.clear();
  g.fillColor = ink(0x21190d, .36); g.roundRect(x, -14, width, 24, 12); g.fill();
  g.fillColor = ink(0xfff4d3); g.roundRect(x, -12, width, 24, 12); g.fill();
  g.fillColor = ink(available ? 0x155c5c : 0x665745); g.roundRect(x + 1.7, -10.3, width - 3.4, 20.6, 10.3); g.fill();
  label.string = text; label.fontSize = font; label.lineHeight = font + 4;
  const r = size * .49; selection.clear();
  selection.fillColor = ink(0x0e4039, available ? .26 : .12);
  selection.ellipse(0, -size * .36, r * .83, r * .24); selection.fill();
  if (!selected) return;
  selection.fillColor = ink(0xffec89, .38); selection.circle(0, -3, r); selection.fill();
  selection.strokeColor = ink(0xffce68); selection.lineWidth = 3.5; selection.circle(0, -3, r); selection.stroke();
  selection.strokeColor = ink(0xfffbc5); selection.lineWidth = 1.25; selection.circle(0, -3, r - 2); selection.stroke();
  glint(selection, -.82 * r, .44 * r, 6, ink(0xfffdc2));
}

/** The input guard, panel geometry and press transform still belong to PopupKit.
 * Only the light on the pane is redrawn. Keep a clear band of scenery at each side. */
export function finishPanel(p: PopupPanel, result = false) {
  const old = p.body.getChildByName('PanelFrame'), title = p.plank.getChildByName('Plank');
  if (old) old.active = false;
  if (title) title.active = false;
  if (p.options.scenic) return;
  const pane = uiNode('CoastalGlass', p.body); pane.setSiblingIndex(1);
  const painter=pane.addComponent(Graphics);
  p.tint.shape(painter, (g, night, a) => {
    const u = result ? 1 : 2, w = p.width / 2, h = p.height / 2;
    if (w < 1 || h < 1) return;
    const r = Math.min(w, h, 37*u);
    const wash = (c: number, weight: number, down: number, grow: number) => {
      const k = grow*u;
      g.fillColor = ink(c, weight * a);
      g.roundRect(-w-k,-h-down*u-k,2*(w+k),2*(h+k),r+k); g.fill();
    };
    // Let the scene pass through the lower half. Soft highlights only at
    // the two tangent points, never a drawn contour around the whole card.
    for(let i=0;i<6;i++)wash(0x163833,.032,6-i*.65,7-i);
    wash(0xeff1d8,.312+night*.14,.85,0);wash(0xfffdf0,.294,-.3,0);
    wash(0xcfe9ee,night*.22,0,0);
    for(let i=0;i<8;i++){
     const t=i/8;
     g.fillColor=ink(0xfffef1,.041*a);
     g.roundRect(-w,-h+2*(h-r)*t,2*w,2*h-2*(h-r)*t,r);g.fill();
    }
    g.fillColor=ink(0xeffdff,.36*a);
    g.moveTo(w-r,-h);g.quadraticCurveTo(w-r*.12,-h,w-.25*u,-h+r);
    g.quadraticCurveTo(w-r*.24,-h+u,w-r,-h+1.63*u);g.close();g.fill();
    // Reflection from the window is broken and fades before the corners.
    g.fillColor=ink(0xffffff,.66*a);
    g.moveTo(-w+r,h);g.lineTo(Math.min(0,w-r),h);
    g.quadraticCurveTo(-w+r,h-2.5*u,-w+r*.46,h-r*.19);
    g.quadraticCurveTo(-w+r*.65,h,-w+r,h);g.close();g.fill();
    if (!result && p.plank.active && p.options.title) {
      g.fillColor=ink(0xfff9e7,a*.95);
      const x=Math.min(w-r,p.plank.getComponent(UITransform)!.width*.5);
      if(x>0){g.roundRect(-x,h-47,2*x,100,49);g.fill();}
    }
  });
  // Cocos can reflow a visible panel without an opacity transition.
  let pw=p.width,ph=p.height;
  p.body.on(Node.EventType.SIZE_CHANGED,()=>{if(pw!==p.width||ph!==p.height){pw=p.width;ph=p.height;p.tint.repaint(painter);}});
}

/** Raised inset glass. No outline or embedded label plate. */
export function finishAction(p: PopupPanel, button: Node, primary: boolean) {
  const face = button.getChildByName('Face');
  if (!face) return;
  const plate=face.getChildByName('Plate'); if (plate) plate.active=false;
  const old=button.getChildByName('ActionShadow');if(old)old.active=false;
  const sculpt=seatObject(p,button,face.getComponent(UITransform)!.height);
  // In the open-air result the little objects cast their own foot shadow.
  // Their hit shapes and selection feedback still live on the original face.
  if(sculpt&&p.options.scenic)return;
  const prior=face.getChildByName('RaisedGlass');
  if(prior){p.tint.repaint(prior.getComponent(Graphics)!);return;}
  const edge = uiNode('RaisedGlass',face);edge.setSiblingIndex(0);
  p.tint.shape(edge.addComponent(Graphics), (g,n,a) => {
    const ui=face.getComponent(UITransform)!, h=ui.height, w=ui.width;
    const u=h/56, x=w*.5-3*u, y=h*.5-4*u;
    if(x<=0||y<=0)return;
    const shape = (colour:number,alpha:number,dy:number,k=0) => {
      g.fillColor=ink(colour,alpha*a);
      g.roundRect(-x+k*u,(-y+dy*u)+k*u,2*(x-k*u),2*(y-k*u),Math.min(x,y)-k*u);g.fill();
    };
    if(sculpt){
      // The controls have the original full hit boxes. Their visual footprints
      // taper away, leaving a cool glint under the forward and return objects.
      const half=Math.min(x,primary?1.93*y:1.69*y);
      for(let i=0;i<8;i++){
        const w=half*(1+.016*i),r=y*(.85+i*.019);
        g.fillColor=ink(0x346052,a*.024);
        g.roundRect(-w,-r-3*u-i*.34*u,2*w,2*r,r);g.fill();
      }
      const glass=(dy:number,h:number,k:number,a0:number)=>{
        g.fillColor=ink(k,a*a0);
        const r=y*h;
        g.roundRect(-half,-r+dy*u,2*half,2*r,r);g.fill();
      };
      glass(-1,1,primary?0x317e74:0x97c3ad,.308);
      glass(.52,.985,primary?0x438d87:0xe9f6e8,primary?.38:.49);
      glass(2.28,.911,primary?0x71bfc0:0xfffff9,.26);
      const s=half-y;
      g.fillColor=ink(0xffffff,.68*a);
      g.moveTo(-s-y*.64,y*.79);g.quadraticCurveTo(-s-y*.48,y+2*u,-s,y+2*u);
      g.lineTo(s,y+2*u);g.quadraticCurveTo(-s,y-u,-s-y*.64,y*.79);g.close();g.fill();
      g.fillColor=ink(0xffffff,.68*a);g.ellipse(half-y*.458,-y*.713,2.44*u,1.14*u);g.fill();
      return;
    }
    shape(0x3f3832,.076,-3,-1);shape(primary?0x135650:0xa57846,.43,-1.4);
    shape(primary?0x227971:0xffefcc,.87,.7);
    shape(primary?0x52c0a9:0xfffef4,primary?.21:.79,1.94,1);
    g.fillColor=ink(0xffffff,a*(.33-.12*n));
    g.moveTo(-x+y,y+2*u);g.lineTo(x-y,y+2*u);
    g.quadraticCurveTo(-x+y,y-u,-x+y*.44,y-3*u);
    g.quadraticCurveTo(-x+y*.62,y+2*u,-x+y,y+2*u);g.close();g.fill();
  });
}

export function pauseDivider(g: Graphics, night: number, a: number) {
  const gold = ink(0xac7233, a * (.7 + .08 * night));
  for (const d of [-1, 1]) {
    line(g, gold, 2, d * 54, 0, d * 232, 0);
    dot(g, d * 235, 0, 3.3, gold);
    leaf(g, d * 13, 0, d * 28, 9, ink(0x468e78, a), ink(0x88ae83, a));
    leaf(g, d * 13, 0, d * 21, -9, ink(0x387565, a), ink(0x6da68a, a));
  }
  glint(g, 0, 0, 12, gold);
}

/** A brass laurel follows the stars as one unit; star animation still owns only the three sprites. */
export function starLaurel(p: PopupPanel, host: Node, filled: number) {
  const n = uiNode('SeaLaurel', host, 780, 168); n.setSiblingIndex(0);
  p.tint.shape(n.addComponent(Graphics), (g, night, alpha) => {
    const a = alpha * (filled ? .95 : .48) * (1 - .06 * night);
    const dark = ink(0xb87c2e, .92 * a), hi = ink(0xf0c266, a);
    for (const d of [-1, 1]) {
      g.lineWidth = 6; g.strokeColor = dark; g.moveTo(255 * d, -46);
      g.bezierCurveTo(304 * d, -48, 350 * d, -12, 375 * d, 49); g.stroke();
      leaf(g, 290 * d, -39, 1 * d, 52, dark, hi); leaf(g, 293 * d, -39, 56 * d, -9, dark, hi);
      leaf(g, 329 * d, -16, -2 * d, 57, dark, hi); leaf(g, 333 * d, -13, 51 * d, 4, dark, hi);
      leaf(g, 363 * d, 27, 21 * d, 52, dark, hi);
      if (filled) { glint(g, d * 266, 55, 19, hi); dot(g, d * 303, 82, 7, dark); }
    }
  });
}

/** Keep the glints on the original halo so the chest pulse, reduced motion and lid hand-off
 * all retain the same timing. The middle stays clear for the real render texture. */
export function chestGlints(g: Graphics, w: number, ready: boolean) {
  const k = w / 180, gold = ink(0xcf8c31, .9), white = ink(0xfff9d4);
  for (const d of [-1, 1]) {
    const x = (ready ? 98 : 88) * d * k, y = (d === -1 ? 32 : 51) * k;
    glint(g, x, y, 11 * k, gold); glint(g, x, y, 7 * k, white);
    glint(g, x - d * 13 * k, y + 16 * k, 5 * k, white);
    dot(g, x + d * 4 * k, y - 19 * k, 2.5 * k, gold);
  }
}

/** Only the released calm-lake guide is condensed. New regions, weather and tool rules
 * continue through the original guide renderer. The highlighted cells include the centre. */
export function knownLakeGuide(a: any): boolean {
  const guide = a?.guide;
  return a?.region === 'lake' && !!lakeLevels.find((s: any) => s.id === a.stageId)
    && guide?.phaseLabel === '无风' && !guide.heldTurns && !guide.tool?.kind
    && guide.tool?.description === '本地区暂无道具。' && guide.targets?.length > 0;
}
export function lakeGuide(p: PopupPanel, targets: { required: number }[]) {
  const counts = targets.map(t => t.required), min = Math.min(...counts), max = Math.max(...counts);
  const goal = min === max ? '每只风铃响满 ' + min + ' 次' : '每只风铃响满 ' + min + ' 到 ' + max + ' 次';
  const diagram = uiNode('ChimeNeighbours', p.body, 150, 150);
  diagram.setPosition(-161, p.height / 2 - 160, 0);
  p.tint.shape(diagram.addComponent(Graphics), (g, _n, a) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const x = i * 47, y = j * 47, active = i * j === 0;
      g.fillColor = ink(active ? 0x237979 : 0xa8824d, (active ? .97 : .14) * a);
      g.roundRect(x - 21, y - 21, 42, 42, 10); g.fill();
      if (active && (i || j)) glint(g, x, y, 10, ink(0xffefab, a));
    }
  });
  p.sprite('board/tool_windbell', -161, 160, 46, 46, 'half');
  p.text(goal, -61, 134, 31, 'teal', { width: 315, align: 'left', name: 'ChimeGoal' });
  p.text('在亮起的五格内消除', -61, 189, 31, 'brown', { width: 315, align: 'left', bold: false, name: 'ChimeRange' });
}



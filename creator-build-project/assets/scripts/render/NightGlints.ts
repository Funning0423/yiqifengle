import { Color, EffectAsset, Material, Mesh, MeshRenderer, Node, Scene, Texture2D, utils, isValid } from 'cc';

/** World-space night accents. The separate, sweeping beam still belongs to IslandAtmosphereFx.
 * Depth-tested additive geometry only, outside the imported GLB and the touch hierarchy. */
type Glint = { node: Node; mat: Material; tint: Color; last: number };
const skyR = 232; // behind the island clouds, inside the 282 m dome
// A few navigational stars near the northern horizon and above it. Angles in
// world degrees from -Z towards +X, elevation and relative luminosity.
const north = [
  [5.54,6.08,.52],[6.28,2.56,.36],[8.43,8.04,.48],[11.03,5.65,.81],
  [11.69,1.96,.36],[13.29,4.40,.54],[14.82,7.62,.65],[17.74,6.44,.83],
  [19.07,4.91,.40],[20.82,7.38,.58],[22.47,5.42,.74],[25.77,6.91,.60],
  [25.13,2.38,.42],[23.31,3.13,.54],[18.17,19.79,.62],[22.48,17.03,.90],
  [17.15,14.87,.57],[19.57,13.51,.77],[26.30,19.45,.67],[27.61,18.24,.56],
  [15.82,9.10,.74],[22.31,10.55,.68],[30.11,12.77,.38],
];

function optics(star: boolean) {
  const n = star ? 24 : 64, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + .5) * 2 / n - 1, v = (y + .5) * 2 / n - 1;
    const r = u*u + v*v, core = Math.exp(-r * 17), i = (y*n + x) * 4;
    const a = star ? Math.exp(-r * 5.6) : .59 * core + .41 * Math.exp(-r * 4);
    data[i] = 255;
    data[i+1] = star ? 255 : Math.round(142 + 65 * core);
    data[i+2] = star ? 255 : Math.round(57 + 70 * core);
    data[i+3] = Math.round(255 * a * Math.max(0, 1-r));
  }
  const t = new Texture2D();
  t.reset({ width:n, height:n, format:Texture2D.PixelFormat.RGBA8888, mipmapLevel:1 });
  t.setFilters(Texture2D.Filter.LINEAR, Texture2D.Filter.LINEAR);
  t.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE, Texture2D.WrapMode.CLAMP_TO_EDGE);
  t.uploadData(data);
  return t;
}

/** Each star is one soft point on a tangent to the sky sphere. Two fixed
 * meshes pulse out of phase. They do not translate or rotate with the lens. */
function skyMesh(group: number) {
  const positions:number[] = [], colors:number[] = [], uvs:number[] = [], indices:number[] = [];
  function point(az:number, el:number, gain:number) {
    const i = positions.length / 3, a = az * Math.PI/180, e = el * Math.PI/180;
    const s = Math.sin(a), c = Math.cos(a), h = Math.sin(e), b = Math.cos(e);
    const r = .47 + .59 * gain;
    for (let k = 0; k < 4; k++) {
      const u = k & 1, v = k >> 1, x = (2*u-1)*r, y = (2*v-1)*r;
      positions.push(s*b*skyR + c*x - s*h*y, h*skyR + b*y, -c*b*skyR + s*x + c*h*y);
      colors.push(i%12===0 ? 1 : .83, .91, i%12===0 ? .78 : 1, gain);
      uvs.push(u,v);
    }
    indices.push(i,i+1,i+2, i+2,i+1,i+3);
  }
  for (let i = group; i < north.length; i += 2) point(north[i][0],north[i][1],north[i][2]);
  // Fixed, staggered directions for the rest of free orbit. Leave the moon's
  // neighbourhood and the principal constellation clear of random stars.
  for (let i = group; i < 320; i += 2) {
    const az = (i * 137.507764) % 360, el = 2.1 + 38 * (i/320) ** 1.48;
    if (az < 38 && el < 23) continue;
    point(az,el,.30 + .39 * ((i * .737168) % 1));
  }
  return utils.createMesh({positions,colors,uvs,indices}, undefined, {calculateBounds:true});
}

export class NightGlints {
  private root:Node;
  private meshes:Mesh[] = []; private textures:Texture2D[] = []; private fx:Glint[] = [];
  private time = 0; private fade = 1; private dead = false;

  constructor(scene:Scene, private lamp:Node|null) {
    const root = this.root = new Node('IslandNightGlints'); root.active = false; scene.addChild(root);
    try {
      if (!EffectAsset.get('builtin-unlit')) return;
      const warm = optics(false); this.textures.push(warm);
      const cold = optics(true); this.textures.push(cold);
      const quad = utils.createMesh({ positions:[-1,-1,0,1,-1,0,-1,1,0,1,1,0],
        uvs:[0,0,1,0,0,1,1,1], indices:[0,1,2,2,1,3] }, undefined, { calculateBounds:true });
      this.meshes.push(quad);
      this.add('HangingLampAura',quad,warm,.62,.70);
      this.add('LanternRoomAura',quad,warm,3.68,2.08);
      this.add('DormerAura',quad,warm,1.18,1.12);
      for (let i = 0; i < 2; i++) {
        const mesh = skyMesh(i); this.meshes.push(mesh);
        this.add('FarStars'+i,mesh,cold,1,1,true);
      }
    } catch (err) { this.dispose(); throw err; }
  }
  private add(name:string, mesh:Mesh, tex:Texture2D, rx:number, ry:number, stars=false) {
    const mat = new Material(), tint = new Color(255,255,255,0), node = new Node(name);
    this.fx.push({node,mat,tint,last:-1});
    node.active = false; this.root.addChild(node); node.setScale(rx,ry,1);
    mat.initialize({effectName:'builtin-unlit',technique:2,defines:{USE_TEXTURE:true,USE_VERTEX_COLOR:stars},
      states:{depthStencilState:{depthTest:true,depthWrite:false}}});
    mat.setProperty('mainTexture',tex); mat.setProperty('mainColor',tint);
    const r = node.addComponent(MeshRenderer); r.mesh = mesh; r.setMaterial(mat,0);
    r.shadowCastingMode = MeshRenderer.ShadowCastingMode.OFF; r.receiveShadow = MeshRenderer.ShadowReceivingMode.OFF;
  }
  private intensity(g:Glint, a:number) {
    const level = Math.max(0,Math.min(255,Math.round(a * this.fade * 255)));
    if (g.last === level) return;
    g.last = level; g.node.active = level > 0;
    if (level) { g.tint.a = level; g.mat.setProperty('mainColor',g.tint); }
  }
  private halo(g:Glint,cam:Node,x:number,y:number,z:number,front:number,near:number,a:number) {
    const p = cam.worldPosition, dx = p.x-x, dy = p.y-y, dz = p.z-z;
    const d = Math.sqrt(dx*dx+dy*dy+dz*dz);
    this.intensity(g,a*Math.max(0,Math.min(1,(d-near)/near)));
    if (!g.node.active) return;
    // Place the scattering plane on the luminous side of the glass, along
    // the live sightline. Its projected centre stays fixed to the source.
    const q = front / d;
    g.node.setWorldPosition(x+dx*q, y+dy*q, z+dz*q);
    g.node.setWorldRotation(cam.worldRotation);
  }
  setIslandFade(f:number) { this.fade = Number.isFinite(f) ? Math.max(0,Math.min(1,f)) : 1; }
  hide() { if (!this.dead && isValid(this.root,true)) this.root.active = false; }
  advance(dt:number,cam:Node|null,room:boolean,outside:boolean,sky:boolean) {
    if (this.dead || this.fx.length !== 5 || !isValid(this.root,true)) return;
    const host = globalThis as any;
    if (!cam || !isValid(cam,true) || this.fade <= 0 || host.__QF_SAIL_HOLD_ISLAND_FX || host.__QF_BALLOON_HOLD_SKY) { this.hide(); return; }
    const t = this.time += Math.min(dt,.1), eye = cam.worldPosition;
    const d2 = eye.x*eye.x + (eye.z+2.65)*(eye.z+2.65);
    const lamp = this.lamp;
    if (room && d2 < 6.76 && lamp && isValid(lamp,true) && lamp.activeInHierarchy) {
      const p = lamp.worldPosition;
      this.halo(this.fx[0],cam,p.x,p.y,p.z,.17,.65,.41 + .013*Math.sin(t*.79));
    } else this.intensity(this.fx[0],0);
    // env_lighthouse_ext: gallery panes below the existing beam at y=8.42,
    // and the front-facing attic window of the adjacent blue roof.
    if (outside && d2 > 9) {
      this.halo(this.fx[1],cam,0,6.90,-2.65,1.82,5,.38);
      const facing = Math.max(0,Math.min(1,(eye.z-.16)/Math.max(1,Math.abs(eye.x-3.16))));
      this.halo(this.fx[2],cam,3.16,3.80,.05,.13,2,.45*facing);
    } else { this.intensity(this.fx[1],0); this.intensity(this.fx[2],0); }
    this.intensity(this.fx[3],sky ? .76+.11*Math.sin(t*1.72) : 0);
    this.intensity(this.fx[4],sky ? .68+.13*Math.sin(t*1.29+2.7) : 0);
    if (!this.root.active) this.root.active = true;
  }
  diagnostics() { return {active:!this.dead && this.root.active, levels:this.fx.map(g=>g.last), fade:this.fade}; }
  dispose() {
    if (this.dead) return; this.dead = true;
    if (isValid(this.root,true)) this.root.destroy();
    for (const g of this.fx) if (isValid(g.mat,true)) g.mat.destroy();
    for (const m of this.meshes) if (isValid(m,true)) m.destroy();
    for (const t of this.textures) if (isValid(t,true)) t.destroy();
    this.fx.length = this.meshes.length = this.textures.length = 0;
  }
}

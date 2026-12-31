/** Three lashed driftwood floats in the island shallows. All transforms
 * come from the existing screen-prop pivots after IslandProps.sync.
 * Nothing here moves a prop, handles a tap or changes the sea material. */
import { Color, Material, Mesh, MeshRenderer, Node, gfx, isValid, utils } from 'cc';
import { mesh, vertex, glow, type Geo } from '../region/GardenMesh';
import { ISLAND_PROPS, PROP_ROLES, type PropRole } from './IslandPropsLayout';

const { sin, cos, exp, min, max, hypot, PI } = Math;
const tau = 2 * PI;
type Point = [number, number, number];
type Batch = { data: Mesh; paint: Material };
type Float = { role: PropRole; pivot: Node; wood: Node; wave: Node };
type Pivots = ReadonlyMap<PropRole, Node>;

function quad(g: Geo, a: number, b: number, c: number, d: number) {
  g.indices.push(a,b,c, a,c,d);
}

function timber() {
  const g = mesh();
  // Long grain runs across the raft. On the settled camera shot the prop
  // foot is just 15 mm above water. Keep the supporting faces at y=0 and
  // round the two projecting ends, leaving the centre free for the prop.
  const lengths = [[-.679,.647],[-.65,.69],[-.677,.659]];
  const hues = [0xcf874b,0xe4a65d,0xd79652];
  const rows = [[-.101,-.018,.599],[-.089,0,.914],[-.051,0,1.068],
    [-.019,0,1.03],[.009,0,1],[.053,0,.972],[.087,0,.91],[.102,-.017,.58]];
  for (let k=0;k<3;k++) {
    const [a,b]=lengths[k], z0=(k-1)*.204, n=18;
    const first=g.positions.length/3;
    for(let j=0;j<rows.length;j++) {
      const [dz,y,l]=rows[j],z=z0+dz;
      for(let i=0;i<=n;i++){
        const x=a+(b-a)*i/n+.014*dz*(1+k);
        // The two soft lobes are part of the plank's diffuse colour.
        // They cannot flicker against the prop or the highly oblique sea.
        const contact=.453*exp(-8.85*x*x-73*z*z)
          +.246*exp(-5.58*(x-.077)**2-21*(z-.03)**2);
        const grain=.029*sin(4.73*x+6.09*j)+.016*cos(7.42*x-14.22*z);
        const value=l*(1+grain-contact-(i===0||i===n ? .129:0));
        const m=vertex(g,x,y,z,hues[k],value);
        if(i&&j)quad(g,m-n-2,m-n-1,m,m-1);
      }
    }
    for (const side of [0,n]) {
      for(let j=1;j<rows.length;j++){
        const p=first+(j-1)*(n+1)+side,q=p+n+1;
        const u=vertex(g,g.positions[p*3],-.108,g.positions[p*3+2],0x7a482f);
        const v=vertex(g,g.positions[q*3],-.108,g.positions[q*3+2],0x754027);
        quad(g,p,q,v,u)
      }
    }
  }
  // Rounded spars, each with two slightly darker end cuts. The outer
  // timbers and lashing are the highest points, clear of each model.
  for(const d of [-1,1]){
    const z=.376*d,y=d>0?-.018:-.004;
    const L=d>0?-.711:-.677,R=d>0 ? .674:.698;
    const rings=[[L-.009,0,0x724537],[L,.829,0xb8733a],[L+.026,1,0xd48a45],
      [L+.061,.997,0xbc723c],[R-.056,1,0xdb9850],[R-.02,.986,0xc88342],
      [R,.847,0xd58847],[R+.003,0,0x814331]];
    const n=12,base=g.positions.length/3;
    for(let j=0;j<rings.length;j++){
      const [x,r,c]=rings[j];
      for(let i=0;i<n;i++){
        const t=tau*i/n,up=cos(t),f=sin(t);
        const p=vertex(g,x,y+.064*r*up,z+.096*r*f,c,.812+.312*up-.109*f);
        if(!j)continue;
        const q=base+j*n+(i+1)%n;
        if(j>1)g.indices.push(p-n,q-n,p);
        if(r)g.indices.push(p,q-n,q)
      }
    }
    for(const side of [-1,1]){
      // Two wraps, then a single rope running along the side. No outline
      // or continuous rail connects these to the neighbouring rafts.
      for(const q of [-1,1]){
        const px=side*.517+.024*q;
        const start=g.positions.length/3;
        for(let i=0;i<=10;i++){
          const a=tau*i/10,u=cos(a),v=sin(a);
          for(let j=0;j<5;j++){
            const b=tau*j/5,high=cos(b);
            const m=vertex(g,px+.021*sin(b)+.016*v,y+(.072+.018*high)*u,z+(.103+.019*high)*v,
              q<0?0xe9ba6c:0xfed58a,.725+.243*high+.099*u-.083*v);
            if(i) {
              const k=start+i*5+(j+1)%5;
              quad(g,m-5,k-5,k,m)
            }
          }
        }
      }
    }
  }
  for(const side of [-1,1]){
    const base=g.positions.length/3;
    const steps=[[-.404,.07],[-.322,.057],[-.264,.021],[.007,.014],[.273,.017],[.341,.053],[.391,.054]];
    for(let i=0;i<steps.length;i++){
      const [z,y]=steps[i];
      for(let j=0;j<6;j++){
        const t=tau*j/6;
        const p=vertex(g,side*(.522+.013*sin(i))+.029*cos(t),y+.021*sin(t),z,
          0xeab763,.824+.239*sin(t)-.127*cos(t));
        if(i){const q=base+i*6+(j+1)%6;quad(g,p-6,q-6,q,p)}
      }
    }
  }
  return g
}

function shallows(){
  const g=mesh();
  // Blue-green occlusion under the wood, a broken amber reflection and
  // two irregular sweeps of clear water. All lie just above the real sea.
  glow(g,.029,0,.058,1.039,.807,0x103345,.569);
  glow(g,.017,0,.211,.892,.544,0x14373e,.521);
  glow(g,.047,0,.532,.658,.161,0x9b6441,.281);
  for(const [x,z,w,d,c,k] of [
    [-.14,.537,.537,.034,0xecab59,.266],[.299,.615,.254,.031,0xe3a24e,.241],
    [-.37,.597,.26,.018,0xf6e7ad,.491],[.152,.687,.203,.019,0xd6f8ef,.412]
  ])glow(g,x,0,z,w,d,c,k);
  for(const [x,z,w,d,a,b,k] of [
    [0,.014,.806,.563,-.22,1.022,.641],[-.055,.004,.776,.601,2.416,3.701,.528],
    [-.102,.064,.698,.448,3.289,4.703,.406],[.031,.006,.872,.66,1.279,2.648,.46]
  ]){
    for(let j=0;j<=13;j++){
      const u=j/13,t=a+(b-a)*u,dz=.019*sin(3*PI*u),l=.04*sin(PI*u);
      for(let i=0;i<3;i++){
        const s=l*(i-1);
        const m=vertex(g,x+(w+s)*cos(t),0,z+(d+s)*sin(t)+dz,0xe3fff3,1,
          i===1?k*sin(PI*u):0);
        if(i&&j)quad(g,m-4,m-3,m,m-1)
      }
    }
  }
  return g
}

export class QuayFloats {
  private readonly root = new Node('QuayFloats');
  private readonly parts: Float[]=[];
  private readonly assets: Array<Mesh | Material>=[];
  private wood!:Batch;
  private wave!:Batch;
  private readonly tone=new Color(255,255,255,255);
  private night=-1;
  private dead=false;

  private constructor(parent:Node) {
    this.root.active=false;
    this.root.layer=parent.layer;
    parent.addChild(this.root);
  }
  static mount(parent:Node,pivots:Pivots):QuayFloats|null{
    if(!PROP_ROLES.every(role=>pivots.has(role)&&isValid(pivots.get(role)!,true)))return null;
    const q=new QuayFloats(parent);
    try{
      q.wood=q.batch(timber(),false);
      q.wave=q.batch(shallows(),true);
      for(const role of PROP_ROLES){
        const pivot=pivots.get(role)!;
        q.parts.push({role,pivot,wood:q.show(q.wood,'Driftwood-'+role),wave:q.show(q.wave,'Shoal-'+role)})
      }
      return q
    }catch(error){
      q.dispose();
      console.warn('[QuayFloats] keeping original props',String(error));
      return null
    }
  }
  private batch(geo:Geo,alpha:boolean):Batch{
    const data=utils.createMesh(geo,undefined,{calculateBounds:true});
    this.assets.push(data);
    const paint=new Material();
    this.assets.push(paint);
    paint.initialize({effectName:'builtin-unlit',technique:alpha?3:0,defines:{USE_VERTEX_COLOR:true},
      states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthTest:true,depthWrite:!alpha}}});
    return {data,paint}
  }
  private show(batch:Batch,name:string){
    const n=new Node(name);n.layer=this.root.layer;this.root.addChild(n);
    const mr=n.addComponent(MeshRenderer);
    mr.mesh=batch.data;mr.setSharedMaterial(batch.paint,0);
    mr.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
    mr.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
    return n
  }
  /** Call once after ALL three pivots are updated. Parent and camera are
   * untouched; their existing entrance, resize and pull are authoritative. */
  sync(nightWeight:number,seconds:number,sea:number=ISLAND_PROPS.seaY){
    if(this.dead||!isValid(this.root,true))return;
    let gap=Infinity;
    for(let j=0;j<this.parts.length;j++){
      const pivot=this.parts[j].pivot;
      if(!isValid(pivot,true)||!pivot.activeInHierarchy){this.root.active=false;return}
      if(j){
        const a=this.parts[j-1].pivot.worldPosition,b=pivot.worldPosition;
        gap=min(gap,hypot(b.x-a.x,b.z-a.z))
      }
    }
    if(!(gap>.001&&Number.isFinite(gap))){this.root.active=false;return}
    const w=min(1,max(0,nightWeight));
    if(w!==this.night){
      this.night=w;
      this.tone.set(255-84*w,255-73*w,255-48*w,255);
      this.wood.paint.setProperty('mainColor',this.tone);
      this.tone.set(255-76*w,255-49*w,255-19*w,255-47*w);
      this.wave.paint.setProperty('mainColor',this.tone)
    }
    for(let i=0;i<this.parts.length;i++){
      const {role,pivot,wood,wave}=this.parts[i],p=pivot.worldPosition,q=pivot.worldRotation;
      const h=pivot.scale.x*ISLAND_PROPS.buttons[role].heightM;
      const visible=h>.001&&p.y>=sea+.006&&p.y<sea+.044+.45*h;
      if(wood.active!==visible)wood.active=visible;
      if(wave.active!==visible)wave.active=visible;
      if(!visible)continue;
      // Camera right projected onto the actual water. The slight difference
      // in heading keeps the three floats from forming a row of UI plates.
      const yaw=Math.atan2(2*(q.y*q.w-q.x*q.z),1-2*(q.y*q.y+q.z*q.z))*180/PI+
        (i===0?4.8:i===1?-2.4:-6.3);
      const x=min(h*(i===0?1.044:i===1 ? .932:.914),gap*.498);
      const z=min(h*(i===0?1.035:i===1 ? .904:.873),gap*.495);
      wood.setWorldPosition(p.x,p.y-.0024,p.z);
      wood.setRotationFromEuler(0,yaw,0);
      wood.setScale(x,h,z);
      // Only the water moves. A button cannot drift outside its anchor.
      const t=seconds*1.697+i*2.08,osc=sin(t);
      wave.setWorldPosition(p.x+.011*x*osc,sea+.006,p.z+.016*z*cos(t*.877));
      wave.setRotationFromEuler(0,yaw,0);
      wave.setScale(x*(1+.018*osc),1,z*(1+.047*cos(t)))
    }
    if(!this.root.active)this.root.active=true
  }
  dispose(){
    if(this.dead)return;
    this.dead=true;
    if(isValid(this.root,true)){this.root.active=false;this.root.destroy()}
    this.parts.length=0;
    for(let i=this.assets.length-1;i>=0;i--){
      const a=this.assets[i];if(isValid(a,true))a.destroy()
    }
    this.assets.length=0
  }
}



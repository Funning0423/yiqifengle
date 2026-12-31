// SailAudio.ts — 帆船段音效组件（Voice Bot r5）。订阅 TransitAudioHooks 的帆船 cue，声音逻辑在 SailAudioCore（纯逻辑、有测试）。
// 素材在 transport_sail 分包（帆船段本来就加载这个分包），第一次收到帆船 cue 时才加载；没加载完的 cue 照样记在时间轴上，
// 加载好后从时间轴位置接着放（还在声音长度内的话）。静音 / 音效关 / 后台：GameAudio.canPlayAmbience() + isSfxMuted()；
// 航行隐藏（时间轴停）：transitHidden()。不改 GameAudio 的 3 个 sfxMuted 闸门。
import { _decorator, Component, AudioSource, AudioClip, assetManager, director, Director, isValid } from 'cc';
import { GameAudio } from './GameAudio';
import { SAIL_AUDIO, SAIL_VOICES, SailAudioCore, sailVoiceOf, type SailVoiceId } from './SailAudioCore';
import { onTransitCue, transitHidden } from '../region/TransitAudioHooks';
const { ccclass } = _decorator;
function qfAudioLog(event: string, data: Record<string, unknown>) { try { if ((globalThis as any).__worldFlowLog) console.info('[QF_AUDIO] ' + JSON.stringify({ event, t: Date.now(), ...data })); } catch { } }
/** The engine may retain a request callback indefinitely. Cancelling this batch severs every component/UI closure.
 * Only staged references are ours; never force-release assets or change the global bundle cache. */
class SailClipBatch {
  private staged = new Map<SailVoiceId, AudioClip>();
  private bundleSeen = false;
  constructor(private owner: {
    alive(): boolean;
    accept(clips: ReadonlyMap<SailVoiceId, AudioClip>): void;
    fail(stage: string, err: unknown): void;
  } | null) {}
  cancel() {
    this.owner = null;
    for (const clip of this.staged.values()) clip.decRef();
    this.staged.clear();
  }
  private live() { return this.owner?.alive() === true; }
  private failed(stage: string, err: unknown) {
    const owner = this.owner; this.cancel(); owner?.fail(stage, err);
  }
  start() {
    try { assetManager.loadBundle(SAIL_AUDIO.bundle, (e, bundle) => {
      if (!this.live() || this.bundleSeen) return; this.bundleSeen = true;
      if (e || !bundle) return this.failed('bundle', e);
      for (const id of SAIL_VOICES) {
        if (!this.live()) break;
        try { bundle.load(SAIL_AUDIO.clips[id], AudioClip, (err, clip) => {
          if (!this.live() || this.staged.has(id)) return;
          if (err || !clip) return this.failed('clip ' + id, err);
          clip.addRef(); this.staged.set(id, clip);
          if (this.staged.size !== SAIL_VOICES.length) return;
          // Each staged ref transfers exactly once; late callbacks cannot see this owner.
          const owner = this.owner!, transfer = this.staged; this.owner = null;
          this.staged = new Map(); // cancel/reentry during the bind cannot release the transferred refs twice
          try { owner.accept(transfer); } finally { transfer.clear(); }
        }); } catch (err) { if (this.live()) this.failed('clip ' + id, err); }
      }
    }); } catch (err) { if (this.live()) this.failed('bundle', err); }
  }
}
@ccclass('SailAudio')
export class SailAudio extends Component {
  static instance: SailAudio | null = null;
  private core: SailAudioCore | null = null; private src: Partial<Record<SailVoiceId, AudioSource>> = {};
  private clips: AudioClip[] = []; private loading = false; private ready = false; private failed = false; private alive = true;
  private request: SailClipBatch | null = null;
  private cancelLoad() { this.request?.cancel(); this.request = null; this.loading = false; }
  private loadWanted = false; private waitS = 0; private elapsedS = 0; private attempts = 0;
  private off: () => void = () => {};
  static ensure() {
    try { const audio = GameAudio.ensure(); if (!audio.node.getComponent(SailAudio)) audio.node.addComponent(SailAudio); }
    catch (e) { console.error('[QF_SAIL] sail audio mount failed', e); }
  }
  onLoad() {
    SailAudio.instance = this;
    const all: any = {};
    for (let i = 0; i < SAIL_VOICES.length; i++) { const s = this.node.addComponent(AudioSource); s.playOnAwake = false; s.volume = 0; this.src[SAIL_VOICES[i]] = s; all[SAIL_VOICES[i]] = s; }
    this.core = new SailAudioCore(all, qfAudioLog);
    this.off = onTransitCue((cue, info) => {
      if (!this.core) return;
      if (String(cue).indexOf('sail-') !== 0 && cue !== 'transit-skip') return;
      this.core.cue(cue, info);
      if (cue === 'transit-skip') { this.loadWanted = false; this.cancelLoad(); return; }
      if (sailVoiceOf(cue)) {
        this.loadWanted = true;
        if (cue === 'sail-board') { this.attempts = 0; this.waitS = 0; }
        this.load();
      }
    });
  }
  onDestroy() {
    this.alive = false; this.cancelLoad(); this.off(); if (SailAudio.instance === this) SailAudio.instance = null;
    this.core?.reset();
    for (let i = 0; i < SAIL_VOICES.length; i++) { const s = this.src[SAIL_VOICES[i]]; try { s?.stop(); if (s) s.clip = null; } catch { } }
    for (let i = 0; i < this.clips.length; i++) { try { this.clips[i].decRef(); } catch { } } this.clips.length = 0;
  }
  diagnostics() { return { ready: this.ready, failed: this.failed, loading: this.loading, ...(this.core ? this.core.diagnostics() : {}) }; }
  private load() {
    if (!this.alive || this.loading || this.ready || !this.loadWanted || this.waitS > 0 || this.attempts >= 3) return;
    this.attempts++; this.elapsedS = 0; this.loading = true; this.failed = false;
    const request = new SailClipBatch({
      alive: () => this.alive && this.request === request && isValid(this.node, true),
      accept: staged => {
        // Hold all four refs before touching sources. A failed source bind must not leak any of them.
        this.clips = SAIL_VOICES.map(id => staged.get(id)!);
        try {
          for (const id of SAIL_VOICES) this.src[id]!.clip = staged.get(id)!;
          this.request = null; this.loading = false; this.ready = true;
          qfAudioLog('sail-audio-loaded', { clips: SAIL_VOICES.length });
        } catch (err) {
          for (const id of SAIL_VOICES) { try { this.src[id]!.clip = null; } catch {} }
          for (const clip of this.clips.splice(0)) clip.decRef();
          this.loadFailed('bind', err);
        }
      },
      fail: (stage, err) => this.loadFailed(stage, err),
    });
    this.request = request; qfAudioLog('sail-audio-load', { bundle: SAIL_AUDIO.bundle, attempt: this.attempts });
    request.start();
  }
  private loadFailed(stage: string, err: unknown) {
    this.cancelLoad(); this.failed = true; this.waitS = this.attempts === 1 ? 1 : 4;
    console.warn('[QF_SAIL] sail audio ' + stage + ' failed: ' + String(err));
  }
  update(dt: number) {
    const core = this.core; if (!core) return;
    const audio: any = GameAudio.instance;
    const audible = this.ready && !!audio && audio.canPlayAmbience() && !(typeof audio.isSfxMuted === 'function' && audio.isSfxMuted());
    core.step(dt, !transitHidden(), audible);
    if (this.ready || !this.loadWanted || transitHidden()) return;
    if (!SAIL_VOICES.some(id => core.active(id))) { this.loadWanted = false; this.cancelLoad(); return; }
    const d = Number.isFinite(dt) ? Math.max(0, Math.min(dt, .25)) : 0;
    if (this.loading) {
      if ((this.elapsedS += d) >= 8) { this.cancelLoad(); this.failed = true; this.waitS = this.attempts === 1 ? 1 : 4; }
    } else { this.waitS = Math.max(0, this.waitS - d); this.load(); }
  }
}
director.once(Director.EVENT_AFTER_SCENE_LAUNCH, () => SailAudio.ensure());
(GameAudio as any).ambienceMounters?.push(() => SailAudio.ensure());

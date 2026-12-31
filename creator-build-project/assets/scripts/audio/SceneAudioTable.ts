// SceneAudioTable.ts — 场景 → BGM / 环境音层。
// BGM 路径和交叉时长只改这里（SceneMusic.setMusic）。每层开或关也只改这里：SceneMusic 发布 globalThis.__sceneAudioBed，
// AmbienceAudio 读 waves/gulls，WindAudio 读 wind，BedLayerAudio 读 birds/insects/highWind。
// 没发布过床时，海浪 / 海鸥 / 风保持旧行为；鸟鸣 / 虫鸣 / 高空风保持关闭。
// 海浪、海鸥、风的文件名仍在各自播放器里，和下面 LAYER_ASSETS 相同。湖声的开关和循环参数在 LakeAmbienceCore，
// 和本表 lakeside 档一致（换那条循环还要改它的时长，不能只改路径）。
// 鸟鸣 / 虫鸣 / 高空风的循环长度在 PENDING_LAYER_ASSETS（接缝是 0.15 s 的开头副本）。BedLayerAudio 用 2 s 等功率交叉开关，
// 循环拼接用等增益重叠，避免咔哒。missing 里的层没有素材，不会出声。标了 NOT_FOR_SHIP 的文件不能写进这张表。
import { acousticSite, PLACES } from './PlaceAudio';
import { requiresLakesideScene, requiresMeadowScene, requiresSkycityScene } from '../world-r2/LevelRegion';

/** 区域过渡时 BGM 等功率交叉的时长（1.5–2.5 s 这一档的中间值）。进房第一次起播仍用 GameAudio.ROOM_FADE_IN_S。 */
export const SCENE_AUDIO_CROSSFADE_S = 2;

export type SceneTrackId = 'island' | 'meadow' | 'skycity' | 'sail' | 'lakeside';
export type AmbientLayerId = 'wind' | 'waves' | 'gulls' | 'birds' | 'insects' | 'highWind' | 'lake';
export type ScenePlace = 'home' | 'island' | 'sail' | 'meadow' | 'lakeside' | 'balloon' | 'skycity' | 'hold';

export type BgmRef = { path: string; bundle: string | null };
/** 正式 BGM。帆船和湖畔用已交付的候选文件，和草原 / 天空之城不是同一首。 */
export const BGM: Record<SceneTrackId, BgmRef> = {
  island: { path: 'audio/bgm_main', bundle: 'audio_bgm_island' },
  meadow: { path: 'audio/bgm_meadow', bundle: 'region_meadow' },
  skycity: { path: 'audio/bgm_skycity', bundle: 'region_skycity' },
  sail: { path: 'audio_amb/bgm_sail', bundle: 'transport_sail' },
  lakeside: { path: 'audio/bgm_lakeside', bundle: 'region_lakeside' },
};

/** 已有环境音层对应的资源（bundle 空 = resources）。草原风不在这里单开：WindAudio 的 wind 层一开就会按离岛曲线响。 */
export const LAYER_ASSETS: { [id: string]: { path: string; bundle: string | null } } = {
  waves: { path: 'audio_amb/amb_waves_loop', bundle: null },
  wind: { path: 'audio_amb/amb_wind_soft_loop', bundle: null },
  windStrong: { path: 'audio_amb/amb_wind_strong_loop', bundle: null },
  gulls: { path: 'audio_sfx/sfx_amb_gull_1', bundle: null },
  lake: { path: 'audio/amb_lake_loop', bundle: 'region_lakeside' },
  birds: { path: 'audio/amb_meadow_birds_loop', bundle: 'region_meadow' },
  insects: { path: 'audio/amb_meadow_insects_loop', bundle: 'region_meadow' },
  highWind: { path: 'audio/amb_sky_air_loop', bundle: 'region_skycity' },
};

/** 帆船 / 湖畔 BGM 的循环和调性（已接进 BGM）。sail：C 大调 6/8，35.56 s。lakeside：湖畔「风起」v2（F 大调 4/4，3.6 s 一小节），57.6 s。 */
export const BGM_CANDIDATES: { [id: string]: BgmRef & { loopS: number; key: string } } = {
  sail: { path: 'audio_amb/bgm_sail', bundle: 'transport_sail', loopS: 35.5556, key: 'C major 6/8, dotted-quarter 54' },
  lakeside: { path: 'audio/bgm_lakeside', bundle: 'region_lakeside', loopS: 57.6, key: 'F major 4/4, 3.6 s bars (lakeside fengqi v2)' },
};

/** 循环长度。鸟鸣 / 虫鸣 / 高空风由 BedLayerAudio 播放；每个文件在 loopS 之后带 0.15 s 自己开头的副本（和 amb_lake_loop 同一种格式）。
 *  meadowWind 不接到 wind 层：WindAudio 的 wind 是离岛曲线，不是草原微风。 */
export const PENDING_LAYER_ASSETS: { [id: string]: { path: string; bundle: string | null; loopS: number | null } } = {
  birds: { path: 'audio/amb_meadow_birds_loop', bundle: 'region_meadow', loopS: 30.0 },
  insects: { path: 'audio/amb_meadow_insects_loop', bundle: 'region_meadow', loopS: 19.25 },
  highWind: { path: 'audio/amb_sky_air_loop', bundle: 'region_skycity', loopS: 32.0 },
  meadowWind: { path: 'audio_amb/amb_wind_soft_loop', bundle: null, loopS: null },
  shoreReal: { path: 'audio/amb_island_shore_loop', bundle: 'audio_bgm_island', loopS: 24.0 },
  seaOpen: { path: 'audio_amb/amb_sea_open_loop', bundle: 'transport_sail', loopS: 24.0 },
};

/** 三层环境音设计（ACNH 方法：底床 / 点缀 / 地标）。vol = 默认音乐滑条下的 AudioSource.volume（再乘 ambienceBedGain）。
 *  interval = 单发随机间隔 [min,max] 秒（开头到开头）。地标按距离：nearM 以内满音量，farM 以外静音，中间按 1/d 衰减；anchor 是场景 GLB 里的节点名。
 *  详细说明：docs/audio/scene-sound-design.md。 */
export type LayerClip = { path: string; bundle: string | null };
export type AmbBed = { id: string; clip: LayerClip; loopS: number | null; vol: number };
export type AmbScatter = { id: string; clips: LayerClip[]; vol: number; interval: [number, number]; pan: [number, number] };
export type AmbLandmark = { id: string; anchor: string; clips: LayerClip[]; loopS: number | null; vol: number; nearM: number; farM: number; interval?: [number, number] };
export type AmbDesign = { bed: AmbBed[]; scatter: AmbScatter[]; landmarks: AmbLandmark[] };
const R = (path: string, bundle: string | null): LayerClip => ({ path, bundle });
const GULLS = [R('audio_sfx/sfx_amb_gull_1', null), R('audio_sfx/sfx_amb_gull_2', null), R('audio_sfx/sfx_amb_gull_3', null)];
const BIRD_CALLS = [R('audio/sfx_meadow_bird_1', 'region_meadow'), R('audio/sfx_meadow_bird_2', 'region_meadow'), R('audio/sfx_meadow_bird_3', 'region_meadow')];
export const SCENE_AMBIENCE_DESIGN: { [place: string]: AmbDesign } = {
  home: { bed: [], scatter: [], landmarks: [] },
  island: {
    bed: [{ id: 'shore', clip: R('audio/amb_island_shore_loop', 'audio_bgm_island'), loopS: 24.0, vol: 0.7 }],
    scatter: [{ id: 'gulls', clips: GULLS, vol: 0.6, interval: [8, 20], pan: [-0.5, 0.5] }],
    landmarks: [
      { id: 'dock-lap', anchor: 'dock (IslandProps)', clips: [R('audio/amb_island_dock_lap_loop', 'audio_bgm_island')], loopS: 12.0, vol: 0.5, nearM: 2, farM: 12 },
      { id: 'lighthouse', anchor: 'GULL_FX.lighthouse', clips: [], loopS: null, vol: 0, nearM: 0, farM: 0 },
    ],
  },
  sail: {
    bed: [{ id: 'sea-open', clip: R('audio_amb/amb_sea_open_loop', 'transport_sail'), loopS: 24.0, vol: 0.8 }],
    scatter: [{ id: 'gulls-far', clips: [GULLS[1], GULLS[2]], vol: 0.38, interval: [5, 8], pan: [-0.5, 0.5] }],
    landmarks: [],
  },
  meadow: {
    bed: [
      { id: 'birds-bed', clip: R('audio/amb_meadow_birds_loop', 'region_meadow'), loopS: 30.0, vol: 0.8 },
      { id: 'insects', clip: R('audio/amb_meadow_insects_loop', 'region_meadow'), loopS: 19.25, vol: 0.5 },
      { id: 'breeze', clip: R('audio_amb/amb_wind_soft_loop', null), loopS: null, vol: 0.25 },
    ],
    scatter: [{ id: 'bird-calls', clips: BIRD_CALLS, vol: 0.5, interval: [6, 16], pan: [-0.6, 0.6] }],
    landmarks: [
      { id: 'windmill', anchor: 'windmill_sail_hub', clips: [R('audio/sfx_windmill_creak_1', 'region_meadow'), R('audio/sfx_windmill_creak_2', 'region_meadow')], loopS: null, vol: 0.45, nearM: 4, farM: 30, interval: [9, 18] },
      { id: 'river', anchor: 'meadow_river', clips: [R('audio/amb_meadow_river_loop', 'region_meadow')], loopS: 16.0, vol: 0.55, nearM: 3, farM: 25 },
      { id: 'wind-bell', anchor: 'wind_bell', clips: [R('audio/sfx_meadow_windbell_1', 'region_meadow'), R('audio/sfx_meadow_windbell_2', 'region_meadow')], loopS: null, vol: 0.45, nearM: 3, farM: 20, interval: [12, 26] },
    ],
  },
  lakeside: {
    bed: [{ id: 'lake', clip: R('audio/amb_lake_loop', 'region_lakeside'), loopS: 19.0, vol: 0.55 }],
    scatter: [],
    landmarks: [{ id: 'wind-chime', anchor: 'chime (LakesideSceneData)', clips: [], loopS: null, vol: 0, nearM: 0, farM: 0 }],
  },
  balloon: {
    bed: [{ id: 'high-wind', clip: R('audio/amb_sky_air_loop', 'region_skycity'), loopS: 32.0, vol: 0.5 }],
    scatter: [], landmarks: [],
  },
  skycity: {
    bed: [{ id: 'high-wind', clip: R('audio/amb_sky_air_loop', 'region_skycity'), loopS: 32.0, vol: 0.75 }],
    scatter: [],
    landmarks: [
      { id: 'waterfall', anchor: 'env_sky_waterfall_mist', clips: [R('audio/amb_sky_waterfall_loop', 'region_skycity')], loopS: 16.0, vol: 0.55, nearM: 4, farM: 35 },
      { id: 'wind-chime', anchor: 'env_sky_windchime', clips: [R('audio/sfx_sky_chime_1', 'region_skycity'), R('audio/sfx_sky_chime_2', 'region_skycity')], loopS: null, vol: 0.3, nearM: 3, farM: 20, interval: [10, 22] },
      { id: 'pennant', anchor: 'env_sky_pennant', clips: [R('audio_sfx/sfx_apron_flap', null)], loopS: null, vol: 0.18, nearM: 2, farM: 10, interval: [14, 30] },
    ],
  },
};

/** 方案 B（2026-10-18）：湖畔在天空之城之后，主线第 12 关后解锁，从天空之城坐热气球下降过去，只有这一条路。
 *  旅途中的声音用 balloon 档（高空风，没有海鸥 / 海浪），到达时换湖畔档。BGM 用 dip 交接：天空曲 D 小调 → 湖畔曲 F 大调，两首是关系调。
 *  高空风撑过 BGM 的空档，湖声在 dip 开始时淡入。试听：07_transition_skycity_balloon_lakeside_45s。 */
export type TravelRoute = {
  from: ScenePlace; via: ScenePlace; to: ScenePlace; unlock: string;
  bgmHandover: { shape: 'dip' | 'crossfade'; outS: number; inS: number; overlapS: number; toStartsAtBar1: boolean };
  bed: { fadeOut: string; fadeOutAfterS: number; fadeOutS: number; viaVol: number; fadeIn: string; fadeInS: number; toVol: number };
};
export const TRAVEL_ROUTES: { [target: string]: TravelRoute } = {
  lakeside: {
    from: 'skycity', via: 'balloon', to: 'lakeside', unlock: 'main-line level 12 cleared',
    bgmHandover: { shape: 'dip', outS: 4, inS: 4, overlapS: 2, toStartsAtBar1: true },
    bed: { fadeOut: 'highWind', fadeOutAfterS: 6, fadeOutS: 10, viaVol: 0.5, fadeIn: 'lake', fadeInS: 12, toVol: 0.55 },
  },
};

/** 原候选素材目录；以下三个已获用户确认，由 CONFIRMED_LANDMARKS 接入。 */
export const PENDING_CANDIDATES: { [id: string]: { place: ScenePlace; tier: 'scatter' | 'landmark'; clips: LayerClip[]; anchor?: string } } = {
  lakeWaterbirds: { place: 'lakeside', tier: 'scatter', clips: [R('audio/sfx_lake_waterbird_1', 'region_lakeside'), R('audio/sfx_lake_waterbird_2', 'region_lakeside'), R('audio/sfx_lake_waterbird_3', 'region_lakeside'), R('audio/sfx_lake_waterbird_4', 'region_lakeside')] },
  skyGardener: { place: 'skycity', tier: 'landmark', anchor: 'robot gardener', clips: [R('audio/sfx_sky_gardener_water_1', 'region_skycity'), R('audio/sfx_sky_gardener_water_2', 'region_skycity'), R('audio/sfx_sky_gardener_boop_1', 'region_skycity')] },
  skyStarring: { place: 'skycity', tier: 'landmark', anchor: 'starring_spin', clips: [R('audio/amb_sky_starring_loop', 'region_skycity')] },
};

/** Approved landmarks only; the remaining design landmarks are not enabled here.
 *  b15 mix pass (Voice bot): radii follow the real geometry. Ducks swim ~20 m off the L1 path (L0 31 m); the star ring hangs 20 m
 *  above the court (closest walkable point S6 = 20.4 m); the gardener stands 3.9 m from S1. vol puts each landmark at the
 *  nearest walkable point ~8-9 dB under the BGM and 6-9 dB under its bed (file LUFS: birds -28.4, gardener -31.5, ring -31.4).
 *  One-shots start at their distance level (LandmarkAudioCore); the star ring file is 16.0 s + 0.3 s own-start copy, played on two
 *  alternating sources (LandmarkLoopPair) so mp3 encoder padding is never heard. */
/** sr: sample rate of a loop file (its encoder delay is 1105 samples at that rate); loops play on two alternating sources. */
export type LandmarkSpec = AmbLandmark & { place: ScenePlace; sr?: number };
export const CONFIRMED_LANDMARKS: LandmarkSpec[] = [
  { id: 'lakeWaterbirds', place: 'lakeside', anchor: 'LK_duck_i', clips: PENDING_CANDIDATES.lakeWaterbirds.clips, loopS: null, vol: 0.4, nearM: 18, farM: 45, interval: [14, 30] },
  { id: 'skyGardener', place: 'skycity', anchor: 'chr_robot_gardener_mesh', clips: PENDING_CANDIDATES.skyGardener.clips, loopS: null, vol: 0.45, nearM: 3, farM: 18, interval: [18, 40] },
  { id: 'skyStarring', place: 'skycity', anchor: 'env_sky_starring', clips: PENDING_CANDIDATES.skyStarring.clips, loopS: 16, sr: 24000, vol: 0.5, nearM: 21, farM: 42 },
];

/** 地面 → 脚步素材（4 个变体，文件名 _1.._4）。step_* 在 region_island 的是 r4 的合成脚步（r4.1 重录待 Mac 录音确认）；
 *  sand / cloud 是 Voice bot V2 的 CC0 候选（Kenney Impact Sounds 加工）。gain 和 FootstepCore.STEP_GAIN 用同一刻度（文件 100 ms RMS ≈ -24.5 dBFS）。 */
export const FOOTSTEP_SETS: { [surface: string]: { dir: string; bundle: string; gain: number } } = {
  wood: { dir: 'audio_steps/step_wood_', bundle: 'region_island', gain: 0.36 },
  rug: { dir: 'audio_steps/step_rug_', bundle: 'region_island', gain: 0.34 },
  stone: { dir: 'audio_steps/step_stone_', bundle: 'region_island', gain: 0.5 },
  path: { dir: 'audio_steps/step_path_', bundle: 'region_island', gain: 0.36 },
  grass: { dir: 'audio_steps/step_grass_', bundle: 'region_island', gain: 0.36 },
  sand: { dir: 'audio_steps/step_sand_', bundle: 'region_island', gain: 0.34 },
  cloud: { dir: 'audio_steps/step_cloud_', bundle: 'region_skycity', gain: 0.34 },
};
/** 每个地方会出现的地面（第一个是缺省）。dirt 用 path，木桥 / 栈道 / 船甲板用 wood，石阶 / 遗迹用 stone。 */
export const SCENE_GROUND_TYPES: { [place: string]: string[] } = {
  home: ['wood', 'rug'],
  island: ['grass', 'path', 'stone', 'wood', 'sand'],
  sail: ['wood'],
  meadow: ['grass', 'path', 'wood'],
  lakeside: ['grass', 'wood', 'stone', 'path'],
  balloon: ['wood'],
  skycity: ['cloud', 'stone', 'grass'],
};

/** 主线第 13–16 关（湖畔，方案 B：第 12 关后解锁）的棋盘内声音。bgm 为湖畔「风起」v2（Funning 已批），其余复用已有文件。
 *  bgm：bgm_lakeside = 「风起」v2（VSCO-2-CE CC0 竖琴/长笛/单簧管/弦乐 + 公有领域风铃，风铃 -9 dB 只在旋律空隙，F 大调，-17.4 LUFS，57.6 s 无缝循环，生成脚本 tools/audio/sampled/lakeside_bgm_v2_loop.py，loopS 见 BGM_CANDIDATES）。棋盘里不重启曲子：从地图进关保持当前播放位置。
 *  bed：amb_lake_loop，比地图上低（0.55 → 0.40–0.46），让棋盘点击音和曲子在前面。
 *  waterbirds：CONFIRMED_LANDMARKS.lakeWaterbirds 的四个单发，棋盘里没有距离，按固定音量 + 稀疏间隔当点缀层，左右轻摆。
 *  关卡之间只微调（越往后越安静一点），不换素材，保证连续几关听起来是同一个湖。试听：previews/Voice-bot/b15-lakeside-l13-16/。 */
export type BoardMix = { stageId: string; place: ScenePlace; track: SceneTrackId; bedVol: number; birdsVol: number; birdsInterval: [number, number]; birdsPan: [number, number] };
/** chime-v2 复查（Voice bot，10-22）：风铃只作点缀。sfx_sky_chime_1/2 尾音 6.4 → 3.6 s、高频架 -4 dB @3.5 kHz，设计音量 0.4 → 0.3；
 *  星环 0.5 不变（文件 -31.4 LUFS，2–6 kHz 0.0%，最近点约比 BGM 低 20 LU）。湖畔 13–16 关棋盘里没有风铃层。 */
export const LAKESIDE_BOARD_LEVELS: BoardMix[] = [
  { stageId: 'mainline-13', place: 'lakeside', track: 'lakeside', bedVol: 0.46, birdsVol: 0.3, birdsInterval: [18, 34], birdsPan: [-0.5, 0.5] },
  { stageId: 'mainline-14', place: 'lakeside', track: 'lakeside', bedVol: 0.44, birdsVol: 0.3, birdsInterval: [20, 38], birdsPan: [-0.5, 0.5] },
  { stageId: 'mainline-15', place: 'lakeside', track: 'lakeside', bedVol: 0.42, birdsVol: 0.28, birdsInterval: [22, 40], birdsPan: [-0.4, 0.4] },
  { stageId: 'mainline-16', place: 'lakeside', track: 'lakeside', bedVol: 0.40, birdsVol: 0.26, birdsInterval: [24, 44], birdsPan: [-0.4, 0.4] },
];
export function lakesideBoardMix(stageId: string | null | undefined): BoardMix | null {
  for (const m of LAKESIDE_BOARD_LEVELS) if (m.stageId === stageId) return m;
  return null;
}

export type SceneAudioProbe = {
  atlas?: string;
  state?: string | null;
  stable?: string | null;
  boardPresent?: boolean;
  boardProvider?: string | null;
  boardRegion?: string | null;
  boardStageId?: string | null;
  journeyTarget?: string | null;
  journeyPhase?: string | null;
  journeyRegion?: string | null;
};

export type SceneProfile = {
  site?: string;
  place: ScenePlace;
  /** null = 过渡中保持当前曲子（加载页 / 棋盘还没挂上）。 */
  track: SceneTrackId | null;
  /** 这个地方要开的层。只能填 LAYER_ASSETS 里有的 id。 */
  layers: AmbientLayerId[];
  /** 想要、但仓库里没有文件的层（或没有专用 BGM）。 */
  missing: string[];
};

const SEA: AmbientLayerId[] = ['wind', 'waves', 'gulls'];
export const SCENE_PROFILES: { [id: string]: SceneProfile } = {
  // 家里：小岛曲，室内。海鸥 / 海浪 / 风都关。
  home: { place: 'home', track: 'island', layers: [], missing: ['birds', 'insects'] },
  // 小岛 / 出海前的岸上：小岛曲 + 风、海浪、海鸥。
  island: { place: 'island', track: 'island', layers: SEA, missing: ['birds', 'insects'] },
  // 小岛 → 草原的帆船。海上用帆船曲；海鸥和海浪只留在这一段。靠岸再换草原曲。
  sail: { place: 'sail', track: 'sail', layers: SEA, missing: [] },
  // 草原。海鸥必须停。鸟鸣和虫鸣开，不把离岛的 wind 层打开（那条曲线不是草原微风）。
  meadow: { place: 'meadow', track: 'meadow', layers: ['birds', 'insects'], missing: [] },
  // 湖畔（方案 B：天空之城之后坐热气球下降，见 TRAVEL_ROUTES）。自己的曲子，只有湖声。
  lakeside: { place: 'lakeside', track: 'lakeside', layers: ['lake'], missing: [] },
  // 热气球（草原 → 天空之城，以及天空之城 → 湖畔）。曲子用天空之城，环境是高空风。
  balloon: { place: 'balloon', track: 'skycity', layers: ['highWind'], missing: [] },
  skycity: { place: 'skycity', track: 'skycity', layers: ['highWind'], missing: [] },
  hold: { place: 'hold', track: null, layers: [], missing: [] },
};

export type SceneBed = {
  place: string;
  track: SceneTrackId | null;
  waves: boolean;
  gulls: boolean;
  wind: boolean;
  lake: boolean;
  birds: boolean;
  insects: boolean;
  highWind: boolean;
  missing: string[];
};

function has(layers: AmbientLayerId[], id: AmbientLayerId): boolean {
  return layers.indexOf(id) >= 0;
}

/** AmbienceAudio / WindAudio 读 globalThis.__sceneAudioBed。没发布过 = 旧行为（海浪海鸥开着），单测不用先挂 SceneMusic。 */
export function publishSceneBed(p: SceneProfile): SceneBed {
  const bed: SceneBed = {
    place: p.site || p.place, track: p.track,
    waves: has(p.layers, 'waves'), gulls: has(p.layers, 'gulls'), wind: has(p.layers, 'wind'), lake: has(p.layers, 'lake'),
    birds: has(p.layers, 'birds'), insects: has(p.layers, 'insects'), highWind: has(p.layers, 'highWind'),
    missing: p.missing.slice(),
  };
  (globalThis as any).__sceneAudioBed = bed;
  return bed;
}

// Keep the five approved scores. Exact board names select the material
// mix. Without the Web mixer the original beds remain the fallback.
function specific(region?:string|null,stage?:string|null):SceneProfile|null {
  const id=acousticSite(region,stage);
  if(!id)return null;
  const voice=PLACES[id];
  return {...SCENE_PROFILES[voice.track],site:id}
}
function boardProfile(p: SceneAudioProbe): SceneProfile {
  const active=specific(p.boardRegion,p.boardStageId);
  if(active && active.site!=='island')return active;
  const sel = { provider: p.boardProvider || '', stageId: p.boardStageId || '' };
  if (requiresMeadowScene(sel) || p.boardRegion === 'meadow') return SCENE_PROFILES.meadow;
  if (requiresSkycityScene(sel) || p.boardRegion === 'sky' || p.boardRegion === 'skycity') return SCENE_PROFILES.skycity;
  if (requiresLakesideScene(sel) || lakesideBoardMix(sel.stageId) || p.boardRegion === 'lake' || p.boardRegion === 'lakeside') return SCENE_PROFILES.lakeside;
  return active || SCENE_PROFILES.island;
}

function previewJourney(region: string | null | undefined): SceneProfile | null {
  const active=specific(region);
  if(active&&active.site!==active.place)return active;
  if (region === 'meadow') return SCENE_PROFILES.meadow;
  if (region === 'skycity' || region === 'sky') return SCENE_PROFILES.skycity;
  if (region === 'lakeside' || region === 'lake') return SCENE_PROFILES.lakeside;
  return null;
}

function regionProfile(region: string | null | undefined): SceneProfile | null {
  if (region === 'meadow') return SCENE_PROFILES.meadow;
  if (region === 'skycity' || region === 'sky') return SCENE_PROFILES.skycity;
  if (region === 'lakeside' || region === 'lake') return SCENE_PROFILES.lakeside;
  if (region === 'island' || region === 'tide') return SCENE_PROFILES.island;
  return specific(region);
}

function travelProfile(p: SceneAudioProbe): SceneProfile {
  const target = p.journeyTarget || '';
  const phase = p.journeyPhase || '';
  const there = phase === 'arrival' || phase === 'arrived';
  // 帆船 / 热气球的 ride() 全程 phase 停在 ready，到达那一拍才把 target 清掉、phase 改成 arrived。
  if (target === 'skycity' || target === 'sky') return there ? SCENE_PROFILES.skycity : SCENE_PROFILES.balloon;
  if (target === 'lakeside' || target === 'lake') return there ? SCENE_PROFILES.lakeside : SCENE_PROFILES.balloon;
  if (target === 'meadow') return there ? SCENE_PROFILES.meadow : SCENE_PROFILES.sail;
  return regionProfile(p.journeyRegion) || SCENE_PROFILES.island;
}

function placeOfStable(stable: string): SceneProfile | null {
  if (stable === 'home') return SCENE_PROFILES.home;
  if (stable === 'island') return SCENE_PROFILES.island;
  if (stable === 'meadow') return SCENE_PROFILES.meadow;
  if (stable === 'skycity') return SCENE_PROFILES.skycity;
  if (stable === 'lakeside') return SCENE_PROFILES.lakeside;
  if (stable === 'level') return SCENE_PROFILES.hold;
  return null;
}

/**
 * 世界状态 → 档案。
 * hold：曲目先别动（天空之城加载、进关卡、区域还在准备）。
 * region-travel：帆船 / 热气球是一段自己的场景，按目的地切 BGM；海鸥只留在真正的海上。
 * paused：用 stable（后台那一下 hide 会把 state 改成 paused，地方还在 stable 上）。
 * 不要用 journey.target 猜暂停点——行程被取消时 target 还指着没到的地方。
 */
export function resolveSceneAudio(p: SceneAudioProbe): SceneProfile {
  const state = p.state || '';
  const stable = p.stable || '';
  if (state === 'error' || state === 'disposed') return SCENE_PROFILES.hold;
  const view=specific(p.atlas);
  if(view)return view;
  if (state === 'skycity-loading' || state === 'region-loading') return SCENE_PROFILES.hold;
  if (!p.boardPresent && (state === 'level-loading' || state === 'level')) return previewJourney(p.journeyRegion) || SCENE_PROFILES.hold;
  if (state === 'level-loading') return SCENE_PROFILES.hold;
  if (p.boardPresent && (state === 'level' || (state === 'paused' && stable === 'level'))) return boardProfile(p);
  if (state === 'region-travel') return travelProfile(p);
  if (state === 'paused') return placeOfStable(stable) || SCENE_PROFILES.hold;
  if (state === 'home') return SCENE_PROFILES.home;
  if (state === 'meadow') return SCENE_PROFILES.meadow;
  if (state === 'skycity') return SCENE_PROFILES.skycity;
  if (state === 'lakeside') return SCENE_PROFILES.lakeside;
  if (state === 'island') return SCENE_PROFILES.island;
  if (stable === 'skycity') return SCENE_PROFILES.skycity;
  if (stable === 'meadow') return SCENE_PROFILES.meadow;
  if (stable === 'lakeside') return SCENE_PROFILES.lakeside;
  return SCENE_PROFILES.island;
}

function placeRank(place: string): number {
  if (place === 'island') return 1;
  if (place === 'sail') return 2;
  if (place === 'meadow') return 3;
  if (place === 'balloon') return 4;
  if (place === 'skycity') return 5;
  if (place === 'lakeside') return 6;
  return 0;
}

/** Cue name wins over a stale region string. Sail beats are all stamped meadow; balloon beats are stamped meadow-skycity. */
export function transitPlace(cue: string, region: string): string | null {
  if (cue === 'sail-dock') return 'meadow';
  if (cue === 'sail-board' || cue === 'sail-unfurl' || cue === 'sail-cruise-loop-start' || cue === 'sail-cruise-loop-stop') return 'sail';
  if (cue === 'node-walk-start' && (region === 'meadow' || region === 'sail')) return 'sail';
  if (region === 'meadow-skycity') {
    if (cue === 'sky-city-enable' || cue === 'sky-islets-enable' || cue === 'balloon-cloud-exit' || cue === 'balloon-land') return 'skycity';
    if (cue === 'meadow-unload' || cue === 'far-meadow-card-on') return 'meadow';
    return 'balloon';
  }
  if (cue === 'balloon-land' || cue === 'sky-city-enable' || cue === 'sky-islets-enable' || cue === 'balloon-cloud-exit') return 'skycity';
  if (cue === 'balloon-liftoff' || cue === 'balloon-burner' || cue === 'balloon-cloud-enter') return 'balloon';
  if (region === 'skycity' || region === 'sky') return 'skycity';
  if (region === 'lakeside' || region === 'lake') return 'lakeside';
  if (region === 'balloon') return 'balloon';
  if (region === 'sail' || region === 'sea') return 'sail';
  if (region === 'meadow') return 'meadow';
  if (region === 'island' || region === 'tide') return 'island';
  return null;
}

function probeForPlace(place: string, probe: SceneAudioProbe): SceneAudioProbe {
  const next: SceneAudioProbe = {
    state: probe.state, stable: probe.stable, boardPresent: probe.boardPresent, boardProvider: probe.boardProvider,
    boardRegion: probe.boardRegion, boardStageId: probe.boardStageId,
    journeyTarget: probe.journeyTarget, journeyPhase: probe.journeyPhase, journeyRegion: probe.journeyRegion,
  };
  if (place === 'sail') { next.state = 'region-travel'; next.journeyTarget = 'meadow'; next.journeyPhase = 'bridge'; next.journeyRegion = 'island'; return next; }
  if (place === 'balloon') {
    next.state = 'region-travel';
    const keepLake = probe.journeyTarget === 'lakeside' || probe.journeyTarget === 'lake' || probe.journeyRegion === 'lakeside' || probe.journeyRegion === 'lake';
    next.journeyTarget = keepLake ? 'lakeside' : 'skycity';
    next.journeyPhase = 'bridge';
    return next;
  }
  if (place === 'meadow') { next.state = 'meadow'; next.stable = 'meadow'; next.journeyTarget = null; next.journeyPhase = 'arrived'; next.journeyRegion = 'meadow'; return next; }
  if (place === 'skycity') { next.state = 'skycity'; next.stable = 'skycity'; next.journeyTarget = null; next.journeyPhase = 'arrived'; next.journeyRegion = 'skycity'; return next; }
  if (place === 'lakeside') { next.state = 'lakeside'; next.stable = 'lakeside'; next.journeyTarget = null; next.journeyPhase = 'arrived'; next.journeyRegion = 'lakeside'; return next; }
  if (place === 'island') { next.state = 'island'; next.stable = 'island'; next.journeyTarget = null; next.journeyPhase = 'arrived'; next.journeyRegion = 'island'; return next; }
  return probe;
}

/**
 * Latest transit cue (globalThis.__sceneTransitCue). Only moves the bed forward:
 * island may enter the sail, the meadow may enter the balloon, the sky city may descend.
 * A late sail cue cannot pull the sky city back to the seagulls.
 */
export function applyTransitCue(probe: SceneAudioProbe, cue: { cue?: string; region?: string } | null | undefined): SceneAudioProbe {
  if (!cue || !cue.cue) return probe;
  const state = probe.state || '';
  if (state === 'home' || state === 'level' || state === 'level-loading' || state === 'paused' || state === 'skycity-loading' || state === 'region-loading' || state === 'error' || state === 'disposed') return probe;
  const next = transitPlace(cue.cue, cue.region || '');
  if (!next) return probe;
  if (placeRank(next) <= placeRank(resolveSceneAudio(probe).place)) return probe;
  if (state === 'region-travel') {
    const target = probe.journeyTarget || '';
    if (target === 'meadow' && next !== 'sail' && next !== 'meadow') return probe;
    if ((target === 'skycity' || target === 'sky') && next !== 'balloon' && next !== 'skycity') return probe;
    if ((target === 'lakeside' || target === 'lake') && next !== 'balloon' && next !== 'lakeside') return probe;
    if (!target) {
      const region = probe.journeyRegion || '';
      if (region === 'meadow' && next !== 'meadow' && next !== 'sail') return probe;
      if ((region === 'skycity' || region === 'sky') && next !== 'skycity' && next !== 'balloon') return probe;
      if ((region === 'lakeside' || region === 'lake') && next !== 'lakeside' && next !== 'balloon') return probe;
    }
    return probeForPlace(next, probe);
  }
  if (state === 'island' && (next === 'sail' || next === 'meadow')) return probeForPlace(next, probe);
  if (state === 'meadow' && (next === 'balloon' || next === 'skycity')) return probeForPlace(next, probe);
  if (state === 'skycity' && (next === 'balloon' || next === 'lakeside')) return probeForPlace(next, probe);
  return probe;
}

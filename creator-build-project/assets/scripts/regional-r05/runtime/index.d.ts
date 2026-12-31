export type Region = 'tide' | 'meadow' | 'sky' | 'lake' | 'coast' | 'snow' | 'rail' | 'cloud' | 'spring' | 'fjord' | 'oasis' | 'harbor' | 'mossgarden';
export interface BeaconTarget { readonly index: number; readonly type: number | null; readonly cursor: number; readonly total: number; readonly typed: boolean; }
export type Special = 'row' | 'column' | 'bomb' | 'color' | null;
export type Action = ['swap', number, number] | ['activate', number] | ['tool', 'tideAnchor'] | ['tool', 'sunSeed', number] | ['tool', 'prismShift'];
export interface Tile { readonly id: number; readonly type: number; readonly special: Special; }
export interface Piece { readonly index: number; readonly progress: number; readonly done: boolean; readonly shifted: boolean; readonly layers?: number; readonly pollen?: readonly number[]; readonly partner?: number; readonly polarity?: 0 | 1; readonly hits?: number; readonly type?: number; }
export interface RuleCell { readonly index: number; readonly row: number; readonly column: number; }
export interface RuleTarget { readonly cell: RuleCell; readonly progress: number; readonly required: number; readonly done: boolean; readonly current: boolean; readonly instruction: string; readonly phaseMatches: boolean; readonly requiredType?: number | null; readonly pollen?: readonly number[]; readonly partner?: RuleCell; readonly polarity?: 0 | 1; readonly phaseLabel?: string; readonly phase?: string; readonly axis?: string | number; }
export interface RuleGuide { readonly title: string; readonly goalName: string; readonly rule: string; readonly phaseLabel: string; readonly turnRule: string; readonly heldTurns: number; readonly targets: readonly RuleTarget[]; readonly tool: { readonly kind: string | null; readonly charges: number; readonly moveCost: 1; readonly description: string; }; }
export interface Stage { readonly id: string; readonly region: Region; readonly ordinal: number; readonly name: string; readonly contentRevision: string; readonly seedBank: readonly number[]; readonly config: { readonly moves: number; readonly goals: Readonly<Record<string, number>>; }; readonly designIntent: string; readonly intendedBand: string; }
export interface Frame { readonly kind: 'action' | 'clear' | 'drop' | 'tool' | 'scene' | 'shuffle'; readonly [key: string]: unknown; }
export interface Snapshot { readonly schemaVersion: 1; readonly packId: 'regional-r05'; readonly stageId: string; readonly region: Region; readonly seed: number; readonly turn: number; readonly board: readonly Tile[]; readonly moves: number; readonly goals: Readonly<Record<string, number>>; readonly status: 'playing' | 'won' | 'lost'; readonly score: number; readonly moss: readonly number[]; readonly roots: readonly (readonly [number, number])[]; readonly beaconTarget: BeaconTarget | null; readonly beaconRoute: readonly number[]; readonly activeRelay: number | null; readonly pieces: readonly Piece[]; readonly scene: { readonly phase: string | number; readonly clock: number; readonly heldTurns: number; }; readonly tool: { readonly kind: string | null; readonly charges: number; }; readonly frames: readonly Frame[]; readonly guide: RuleGuide; }
export interface Checkpoint { readonly version: 1; readonly packId: 'regional-r05'; readonly stageId: string; readonly contentRevision: string; readonly contentSignature: string; readonly seed: number; readonly actions: readonly Action[]; readonly expectedState: string; }
export interface Session { snapshot(): Snapshot; preview(action: Action): { readonly ok: boolean; readonly token?: string; readonly reason?: string }; commit(token: string): { readonly ok: boolean; readonly snapshot?: Snapshot; readonly reason?: string }; cancelPreview(): void; act(action: Action): boolean; checkpoint(): Checkpoint; legalActions(options?: { tools?: boolean }): Action[]; }
export const packId: 'regional-r05';
/** Historical 18-stage player catalog; do not silently replace it with allStages. */
export const catalog: readonly Stage[];
/** Registered logic rows (not a player-scene admission list). */
export const allStages: readonly Stage[];
export const regionStageCounts: Readonly<Record<Region, number>>;
export const regionPrerequisites: Readonly<Partial<Record<Region, readonly Region[]>>>;
export function regionStages(region: string): Stage[];
export function regionComplete(region: string, records?: Readonly<Record<string, unknown>> | null): boolean;
export const COAST_STAGE_COUNT: 9;
export const coastPlayable: readonly Stage[];
export function coastStages(): readonly Stage[];
export function coastPlayerEntry(opts?: { journalRecord?: { clears?: number; bestMoves?: number | null } | null }): { readonly ok: false; readonly reason: string } | { readonly ok: true; readonly kind: 'coast01-descriptor'; readonly stageId: string; readonly productApproved: false; readonly tappable: false; readonly unlocked: false; readonly inCatalog: boolean; readonly registeredStages: number; readonly specChapterStages: number; readonly [key: string]: unknown };
export function getStage(id: string): Stage | null;
export function createSession(id: string, seed?: number): Session;
export function restore(data: Checkpoint): Session;

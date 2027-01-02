export = WindCampaign;
export as namespace WindCampaign;

declare namespace WindCampaign {
  type Region = 'coast'|'snow'|'rail'|'cloud'|'spring'|'fjord'|'oasis'|'harbor'|'mossgarden'|'falls'|'summit'|'paddy'|'lagoon'|'clocktown'|'lavender'|'mirrorice'|'bamboo'|'postwood'|'windcourt'|'canal'|'bistro'|'citrus'|'library'|'glassbay'|'riverlight'|'dawnvale'|'saltmirror'|'cliffmarket'|'bluegrotto'|'atoll'|'kitehouse'|'airfield'|'millrace'|'glasshouse'|'whitesail'|'reedbank'|'glowwood'|'kilnyard'|'starcape'|'bakehouse'|'flowercart'|'cloudrail'|'steamer'|'darkroom'|'playhouse'|'boatlift'|'springsteps'|'flowerclock'|'firclock'|'beegarden'|'dyebrook'|'bambooyard'|'elephantbend';
  type Status = 'playing'|'won'|'lost';
  type Special = 'row'|'column'|'bomb'|'color'|null;
  type GoalKey = 'parcels'|'deliveries'|'beacons'|'chimes'|'roots'|'moss'|'lines'|'specials'|'type0'|'type1'|'type2'|'type3'|'type4'|'type5';
  type Goals = Readonly<Partial<Record<GoalKey,number>>>;
  type BaseAction = ['swap',number,number] | ['activate',number];
  type Action = BaseAction | ['tool','sunSeed',number] | ['tool','rainVeil'] | ['tool','rainVeil',BaseAction];
  interface Storage {
    getItem(key:string):string|null;
    setItem(key:string,value:string):void;
  }
  interface Options {
    storage?:Storage;
    /** Ignores any supplied storage, unlocks the catalog and stores changes only in this instance. */
    trial?:boolean;
    /** Logical IDs 0–5. Per-region names fall back to default. */
    typeNames?:readonly string[]|Partial<Record<Region|'default',readonly string[]>>;
  }
  interface Chapter {
    readonly id:Region; readonly name:string; readonly short:string; readonly count:number;
    readonly requires:readonly string[]; readonly memento:string;
  }
  interface Stage {
    readonly id:string; readonly name:string; readonly region:Region; readonly ordinal:number;
    readonly contentRevision:string; readonly seedBank:readonly number[];
    readonly config:{
      readonly moves:number; readonly goals:Goals; readonly moss:readonly number[];
      readonly roots:readonly {readonly index:number; readonly layers:number}[];
      readonly beacons?:readonly number[];
      readonly post?:{readonly boxes:readonly {readonly index:number; readonly layers:number}[];readonly route:readonly number[];readonly routes?:readonly (readonly number[])[]};
      readonly starters?:readonly {readonly index:number; readonly special:Special}[];
    };
    readonly rules:{readonly chimes?:readonly {readonly index:number; readonly mate?:number; readonly hits:number}[]};
    readonly tool:{readonly kind:'sunSeed'; readonly charges:number}|null;
    readonly note?:string; readonly failHint:string; readonly intendedBand:string;
  }
  interface Gate {
    readonly unlocked:boolean; readonly requires:readonly string[]; readonly missing:readonly string[];
    readonly precondition:string;
  }
  interface Tool {
    readonly kind:null|'rainVeil'|'sunSeed'; readonly name:string; readonly enabled:boolean;
    readonly charges:number; readonly moveCost:0|1; readonly description:string;
    readonly precondition:string; readonly target:null|'ordinary-tile'|'action';
  }
  interface Objective {
    readonly key:GoalKey; readonly name:string; readonly type:number|null;
    readonly required:number; readonly remaining:number; readonly progress:number;
    readonly done:boolean; readonly index:number|null; readonly cells:readonly number[];
    readonly instruction:string; readonly toast:string;
  }
  interface ScoreRecord {
    readonly contentRevision:string; readonly bestStars:number; readonly bestScore:number;
    readonly bestMoves:number; readonly clears:number;
  }
  interface StageRow extends Gate {
    readonly id:string; readonly stageId:string; readonly region:Region; readonly regionName:string;
    readonly ordinal:number; readonly number:number; readonly name:string; readonly note:string;
    readonly moves:number; readonly seed:number; readonly seedBank:readonly number[];
    readonly goals:Goals; readonly targets:readonly Objective[]; readonly tool:Tool;
    readonly cleared:boolean; readonly stars:number; readonly record:ScoreRecord|null;
    readonly chestOpened:boolean; readonly canResume:boolean;
  }
  interface Grant {
    readonly kind:'challenge-memento'|'stage-postcard'; readonly id:string; readonly name:string;
    readonly region:Region; readonly note?:string; readonly count:1;
  }
  interface RegionRow extends Chapter,Gate {
    readonly cleared:number; readonly complete:boolean; readonly claimed:boolean; readonly reward:Grant;
  }
  interface Tile { readonly id:number; readonly type:number; readonly special:Special; readonly post?:'cart'|'box'; readonly layers?:number; }
  interface IndexedTile extends Tile { readonly index:number; }
  type Board=readonly (Tile|null)[];
  interface Chime {
    readonly index:number; readonly mate?:number; readonly hits:number; readonly progress:number; readonly done:boolean;
  }
  interface Beacon {
    readonly index:number; readonly cursor:number; readonly total:number;
    readonly type:number|null; readonly typed:boolean;
  }
  interface RuleGuide {
    readonly title:string; readonly goalName:string; readonly rule:string; readonly turnRule:string;
    readonly phaseLabel:string; readonly heldTurns:number; readonly toast:string; readonly tool:Tool;
    readonly objectives:readonly Objective[];
    readonly targets:readonly {readonly cell:{index:number;row:number;column:number};
      readonly instruction:string; readonly progress:number; readonly required:number; readonly done:boolean}[];
  }
  interface Snapshot {
    readonly stageId:string; readonly name:string; readonly region:Region; readonly regionName:string;
    readonly ordinal:number; readonly number:number; readonly attemptId:string;
    readonly status:Status; readonly seed:number; readonly turn:number; readonly trial:boolean;
    readonly petals?:number;
    readonly board:readonly Tile[]; readonly moves:number; readonly totalMoves:number; readonly score:number;
    readonly goals:Goals; readonly initialGoals:Goals; readonly targets:readonly Objective[];
    readonly roots:readonly (readonly [number,number])[]; readonly moss:readonly number[];
    readonly postRoute:readonly number[]; readonly postRoutes?:readonly (readonly number[])[];
    readonly regionPieces:readonly Chime[]; readonly pieces:readonly Chime[];
    readonly beaconTarget:Beacon|null; readonly beaconRoute:readonly number[];
    readonly guide:RuleGuide; readonly tool:Tool; readonly note:string; readonly failHint:string;
    readonly precondition:string; readonly scene:{readonly clock:number;readonly phase:string|number;readonly heldTurns:number};
    readonly stars:number; readonly bestStars:number; readonly firstClear:boolean; readonly regionComplete:boolean;
    readonly claimed:boolean; readonly chestOpened:boolean; readonly canClaim:boolean; readonly nextStageId:string|null;
  }
  interface Hit {
    readonly kind:'moss'|'roots'; readonly index:number; readonly before:number; readonly after:number; readonly removed:boolean;
  }
  interface Preview {
    readonly action:BaseAction; readonly cells:readonly number[]; readonly removed:readonly IndexedTile[];
    readonly created:readonly IndexedTile[]; readonly obstacleHits:readonly Hit[]; readonly beaconHit:number|null;
  }
  interface Wave {
    readonly kind:string; readonly removed:readonly IndexedTile[]; readonly created:readonly IndexedTile[];
    readonly effects:readonly {readonly kind:string; readonly index:number; readonly cells:readonly number[]}[];
    readonly obstacleHits:readonly Hit[]; readonly beaconHit:number|null; readonly beaconCursor:number; readonly scoreDelta:number;
    readonly specialTriggered:readonly IndexedTile[];
  }
  interface Move extends Tile { readonly from:number; readonly to:number; }
  interface FrameBase {
    readonly before:Board; readonly after:Board; readonly goalsBefore:Goals; readonly goalsAfter:Goals;
    readonly scoreAfter:number; readonly rootsAfter:readonly (readonly [number,number])[];
    readonly mossAfter:readonly number[]; readonly piecesAfter:readonly Chime[]; readonly beaconTargetAfter:Beacon|null;
  }
  type Frame=FrameBase&(
    {readonly kind:'action';readonly action:BaseAction}|
    {readonly kind:'clear';readonly tiles:readonly IndexedTile[];readonly wave:Wave;
     readonly events:readonly {readonly kind:string;readonly index:number;readonly step?:number; readonly from?:number; readonly remaining?:number}[]}|
    {readonly kind:'post';readonly from:number;readonly to:number;readonly delivered:boolean;readonly events:readonly {readonly kind:string; readonly index:number}[]}|
    {readonly kind:'drop';readonly changes:{readonly moved:readonly Move[];readonly spawned:readonly Move[]}}|
    {readonly kind:'shuffle';readonly changes:{readonly regenerated:boolean;readonly attempts:number;readonly moved:readonly Move[];readonly recolored:readonly {readonly id:number;readonly index:number;readonly type:number;readonly fromType:number}[]}}|
    {readonly kind:'tool';readonly tool:'rainVeil'|'sunSeed';readonly index?:number;readonly tile?:Tile;readonly preview?:Preview;readonly cells?:readonly number[]}|
    {readonly kind:'scene';readonly phaseBefore:string|number;readonly phaseAfter:string|number;readonly heldTurns:number});
  interface Outcome {
    readonly ok:boolean; readonly reason?:string; readonly toast:string;
    readonly before?:Snapshot|null; readonly after:Snapshot|null; readonly frames:readonly Frame[];
    readonly trial?:boolean; readonly resumed?:boolean; readonly preview?:Preview;
    readonly receipt?:{readonly attemptId:string;readonly firstClear:boolean; readonly bestStars:number;readonly stars:number;
      readonly score:number; readonly movesRemaining:number; readonly stageId:string}|null;
    readonly claimed?:boolean; readonly duplicate?:boolean; readonly newlyGranted?:readonly Grant[];
  }
  interface Progress {
    readonly trial:boolean; readonly error:string|null; readonly activeStageId:string|null;
    readonly records:Readonly<Record<string,ScoreRecord>>; readonly revision:number;
    readonly openedChests:readonly string[]; readonly claimedRegions:readonly Region[];
    readonly mainlineComplete:boolean; readonly lakeComplete:boolean;
  }
  interface Game {
    readonly trial:boolean;
    list(region?:Region):readonly StageRow[];
    regions():readonly RegionRow[];
    progress():Progress;
    snapshot():Snapshot|null;
    enter(id:string,settings?:number|{seed?:number;fresh?:boolean}):Outcome;
    resume():Outcome;
    restart():Outcome;
    act(action:Action):Outcome;
    hint():BaseAction|null;
    legalActions(opts:{tools:false}):BaseAction[];
    legalActions(opts?:{tools?:boolean}):Action[];
    claim(regionOrStageId?:string):Outcome;
    next():Outcome;
    reload():Progress;
  }
  const keys:{readonly mainline:string;readonly regional:string;readonly campaign:string};
  const version:1;
  const catalog:readonly Stage[];
  const chapters:readonly Chapter[];
  function getStage(id:string):Stage|null;
  function create(options?:Options):Game;
  function memoryStorage(seed?:Record<string,unknown>):Storage&{removeItem(k:string):void;clear():void};
}

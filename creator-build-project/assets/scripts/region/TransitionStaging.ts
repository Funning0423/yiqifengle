/** Transition staging = 场景设计部 b19 data (scene/b19-transition-spaces 0197512: tools/transition-spaces/stances.json +
 *  STANCES.md), copied here as code constants (no runtime JSON load). Frames as STANCES.md: island = sail-journey world;
 *  meadow = env_meadow local; skycity = env_skycity local; boat = transport_sailboat root (+z bow, +x port); basket =
 *  transport_balloon root (floor top y 0, door wall +Z). Geometry (island_dock, sail_gangway, balloon_step_stool,
 *  sky_mooring_deck) arrives later as its own SHA: TransitionProps draws swappable placeholders ONLY when those named nodes
 *  are absent. Durations live in TRANSITION_DURATIONS (one table, Grok Bot may retune). */
import type {Vec} from '../world-r1/WorldFlowCore';
import {WALK_SPEED_MPS} from './NodeWalker';
export const STAGING_SOURCE='scene/b19-transition-spaces 0197512';
export const TRANSITION_STAGING=Object.freeze({
 /** Segment 1 (island frame). */
 island:{
  /** I4 → … : the baked I4–I6 edge's waypoint, then the dock ramp. */
  toDock:[[0.5,0.002,7.3],[-0.5,0,7.7],[-1.4,0,8.2],[-1.45,-0.18,8.9]] as Vec[],
  i6New:[-1.5,-0.18,9.3] as Vec,i6YawDeg:0,
  dockMid:[-1.5,-0.18,11.6] as Vec,dockBoard:[-1.402,-0.14,12.222] as Vec,dockBoardYawDeg:88.8,
  dockDeck:{x:[-2.5,-1.1],z:[8.9,14.4],top:-0.18},dockRamp:{x:[-1.7,-1.1],z:[8.2,8.9],top:[0,-0.18]},
  /** boat frame, starboard: gunwale → hatch step → floor → sit start; seated root (0,0.06,−0.55). */
  boardBoat:[[-0.70,0.60,0.15],[-0.12,0.33,0.15],[0,0.06,-0.04],[0,0.06,-0.15]] as Vec[],
 },
 /** Segment 2 (boat frame, port) → landing_step (existing SAIL_LANDING_STEP_LOCAL). */
 meadowLanding:{standUpEnd:[0,0.06,-0.056] as Vec,offBoat:[[0.12,0.33,0.15],[0.70,0.60,0.15],[1.30,0.35,0.15]] as Vec[]},
 gangway:{lengthM:0.75,widthM:0.5,hingeIsland:[-0.70,0.56,0.15] as Vec,hingeMeadow:[0.70,0.56,0.15] as Vec,downDegIsland:14,downDegMeadow:-20},
 /** Segments 3 / 4 / 5a basket staging (basket frame). */
 /* two-door (场景设计部 scene/b19-basket-door2 01c4cbe3, DOOR2_HANDOFF.md): enter door A (basket_door, +Z), exit door B
  *  (basket_door_b, −Z); she sits facing B (seatYawDeg 180) and never turns in the basket. p0 = end of boarding = start of exit. */
 basket:{outside:[-0.16,0,1.75] as Vec,outsideYawDeg:170.0,doorOut:[-0.072,0,1.25] as Vec,threshold:[0,0,0.84] as Vec,
  p0:[-0.03,0,-0.395] as Vec,seat:[-0.032,0,0.099] as Vec,seatYawDeg:180,doorHinge:[0.4,0,0.84] as Vec,doorOpenDeg:100,doorS:0.8,
  entryDoorNode:'basket_door',exitDoorNode:'basket_door_b',doorHingeB:[-0.4,0,-0.84] as Vec,thresholdB:[0,0,-0.84] as Vec,doorOutB:[0,0,-1.25] as Vec,stepdownEndB:[-0.03,0,-1.552] as Vec},
 /** Segment 3 (meadow frame): new launch point (old one clips wind_bell_frame / windmill sweep) — NOT applied, flight path is 运镜bot's. */
 meadow:{m4:[3,5.84,-16.4] as Vec,toBasket:[[3,6.322,-20.4],[2.6,6.341,-20.8],[2.74,6.37,-21.31]/* yard_in (door2) */] as Vec[],launch:[3.6,6.60,-23.4] as Vec,basketYawLocalDeg:-16/* world 164 (door2); flight key t=0 is 运镜bot's */,basketObstacleR:1.1},
 /** Segment 4 (skycity frame): mooring deck → inland stand. Basket still touches S0_LOCAL (BalloonFlight);
  *  B5 walks off the rim onto anchor_spawn_girl so board handoff (skycityVisitPose spawn+court) frames her on the deck,
  *  not on soft cloudsea at the balloon rim (Funning/PM sea-landing). tip ggbot/b20-meadow-c-skycity-rt@606f434e FX align.
  *  Basket root y 0.01 (+0.12 m vs flight end key). */
 // The ring is centred on (0,30). Its low eastern opening spans 28°–38°.
 // Take the gap between the posts, then turn across the flat stone court.
 // These points drive both the walking track and its grass verge.
 skycity:{stepDown:[5.192,-.02,42.262] as Vec,deckEdge:[5.107,-.02,41.519] as Vec,
  approach:[[5.116,.023,41.31],[5.19,.036,39.7],[5.02,.021,38.34],[4.76,.011,37.48],[4.566,.004,36.88],
   [4.457,.002,36.45],[4.428,.002,36.13],[4.345,.002,35.77],[4.266,.003,35.615],[4.205,.081,35.493],[4.1615,.081,35.407],
   [3.86,.081,35.10],[3.35,.081,34.87],[2.68,.081,34.68]] as Vec[],
  s1:[1.2,.081,33.8] as Vec,s0New:[-1.40009,.10,32.59992] as Vec,s0YawDeg:-114.77,basketRootY:0.01},
 /** Segment 5a mooring — 场景设计部 FINAL (scene/b19-transition-spaces-on-59aa 3924dab4, transition-anchors.json): option C
  *  alternate point. World (100.191,18.908,122.960) yaw −66.19°; skycity-local (−14.8,0.09,−38.8) yaw 52.65°; gap 1.485 m.
  *  S6 → door-stand straight walk 16.97 m at her NATURAL speed (NodeWalker.WALK_SPEED_MPS); door-stand faces 101.4° (door opens
  *  here) → threshold → in-basket point (faces 113.8°) → backs 0.494 m to the seat facing the EXIT door (no turn); boarding
  *  2.12 m at basketWalkMps 0.8 = 3.56 s; sit 1.2 s overlaps ignition. Hinge (99.584,18.908,123.665), out 100°, 0.8 s each way.
  *  NOTE: the runtime lakeside ride still uses T-03's LakesideBalloon walk/launch knobs (运镜bot) — wire these points there. */
 skyMooring5a:{option:'C' as 'B'|'C'|'pending',provisional:false,pending:false,source:'scene/b19-transition-spaces-on-59aa 3924dab4',
  world:[100.191,18.908,122.960] as Vec,worldYawDeg:-68.19,pos:[-14.8,0.09,-38.8] as Vec,yawDeg:50.65/* door2: world −68.19 (was 52.65 / −66.19) */,gapM:1.485,
  walkWorld:[[83.320,18.852,130.795],[86.386,18.793,129.115],[89.451,18.817,127.435],[92.516,18.818,125.755],[95.582,18.830,124.075],[98.509,18.862,123.596],
  // Ease round the jamb before reaching. Both forefeet rest on the step,
  // with the right fingertips at the raised leather pull on door A.
  [98.992,18.879,123.353]] as Vec[],
  // Lift only on toe-off. Keep the three heights on the same line to stand_point.
  boarding:[[99.084,18.879,123.323],[99.368,18.879,123.230],[99.441,18.895,123.206],[99.475,18.909,123.195]] as Vec[],
  doorStandYawDeg:101.4,threshold:[99.422,18.908,123.299] as Vec,inBasket:[100.523,18.908,122.846] as Vec,inBasketYawDeg:113.8,
  seat:[100.072,18.908,123.047] as Vec,seatBackM:0.494,hinge:[99.584,18.908,123.665] as Vec,doorOpenDeg:100,doorOpenS:0.8,
  walkPathM:17.48,boardPathM:1.61,boardS:2.96/* includes stop and the 0.494 m back-up onto the seat */,walkMps:WALK_SPEED_MPS},
 walkMps:0.9,basketWalkMps:0.8,
});
/** Compression retime (Grok Bot 2026-10-25: caps island→meadow ≤45 s, meadow→skycity ≤50 s, skycity→lakeside ≤40 s).
 *  Flight/sail shot lengths only: consumed by the EXISTING clock remaps (BalloonFlight rideToFlightT, SkyLakeContinuous
 *  liftWarp) — path geometry untouched. Her action beats below stay at natural speed (clips 1.0×, walk speed unchanged).
 *   meadowRideS     meadow→skycity ride clock (was 30). 20 s needs >90°/s camera yaw with the 0–12 s seam cues kept at
 *                   rate 1 (sweep: 20 s 198°/s, 22 s 121°/s, 24 s 80.6°/s) → 24 s is the shortest within the 90°/s cap.
 *   meadowRideTailS rate-1 tail before the end of the ride (touchdown at meadowRideS−1; was 5).
 *   meadowRideRampS smoothstep rate ramp (was 2; 3 keeps the rate C1 step < 0.02/frame at cruise ×3.0; yaw max 80.6°/s).
 *   lakeLiftS       screen seconds of T-03's 18 s hidden lift-off (was 6; 运镜bot sweep: 5 s → 66.9°/s on 390×844).
 *   lakeFlightS     T-03 visible flight, retimed from its 12 s with rate-1 ends (≥ 8 s, Grok Bot). */
export const TRANSITION_RETIME=Object.freeze({meadowRideS:28.5/* Grok Bot 2026-10-25: keeps lens step ≤ 0.6 m/frame (0.582), yaw 46.1°/s */,meadowRideTailS:3,meadowRideRampS:3,lakeLiftS:5,lakeFlightS:8,lakeFlightMinS:8,
 caps:{islandToMeadow:45,meadowToSkycity:60/* sea-landing: B5 walks rim→spawn_girl (~13 s); was 50 */ ,skycityToLakeside:50/* Grok Bot final: option C alt mooring, walk 0.9 m/s */}});
export function skycityToLakesideCap(opt:'B'|'C'|'pending'=TRANSITION_STAGING.skyMooring5a.option):number|null{return opt==='pending'?null:TRANSITION_RETIME.caps.skycityToLakeside;}
/** Her walk S6 → basket door for seg 5a, at her natural speed (never sped up to fit a cap). */
export function lakeWalkS(m=TRANSITION_STAGING.skyMooring5a):number{return Math.round(m.walkPathM/m.walkMps*100)/100;}
export function lakeBoardS(m=TRANSITION_STAGING.skyMooring5a):number{return m.boardS;}
/** Seconds per beat (STANCES.md). One table (Grok Bot may retune). Compress: the pauses after stand_up are dead time → 0;
 *  flight / liftoff come from TRANSITION_RETIME. Action beats unchanged. */
export const TRANSITION_DURATIONS=Object.freeze({
 /* islandToMeadow cap (Grok Bot 2026-10-30): ≤45 s counts seg1+seg2 only (the walk/boarding/off-boat beats below); the sail
  *  ride clock (TransportLeg sailBeats) is NOT part of seg1/seg2 and is not capped — start→board05 end-to-end is measured and reported separately. */
 seg1:{nodeWalkI4toI6:7.473/* b20: = pinned walk:island:I4>I6 (b27fc82d route nudge, waypoint (4.2,4.95): 8.968 m polyline at WALK_SPEED_MPS 1.2, one continuous walk, measured NodeWalker plan; was 7.312 (9d2bdc6f 8.774 m), 6.84, 7.574, 15.6) */,a1DockWalk:3.0,a2Gangway:2.3,sitDown:1.2},
 seg2:{dockSettle:2.0,standUp:1.27,offBoat:2.7,jettyToM1:20.22/* b20 meadow (93ac386e final M1): 24.266 m at WALK_SPEED_MPS 1.2 (jetty 12.019 + to M0 1.759 + sail chord SAIL_M0_LOCAL→SAIL_M1_LOCAL 10.488), was 20.29 (505ceb63), 16.5 */},
 seg3:{toBasket:5.7,doorReach:1.8,intoBasket:2.6,turn180:0/* removed: two-door basket, no in-basket turn */,sitDown:1.2,inflate:3.0,flight:TRANSITION_RETIME.meadowRideS},
 seg4:{settle:1.5,standUp:1.27,pause:0,doorReach:1.8,stepDown:1.73,toPath:15/* deck→spawn_girl ~13 m @0.9; was 7.5 for rim S0 */},
 seg5a:{toBasket:0/* = lakeWalkS() */,doorReach:1.8,intoBasket:0/* = lakeBoardS() */,turn180:0/* removed (Grok Bot): she sits facing in */,sitDown:1.2,inflate:3.0,liftoff:TRANSITION_RETIME.lakeLiftS,flight:TRANSITION_RETIME.lakeFlightS},
 seg5b:{settle:1.5,standUp:1.27,pause:0,doorReach:1.8,stepDown:1.73,walkOut:7.7},
});
/** Plain sum of every beat (no overlap) — kept for comparison with the 59aa0bbc table. */
export function segmentTotals(D=TRANSITION_DURATIONS):Record<string,number>{const o:Record<string,number>={};
 for(const [k,v] of Object.entries(D))o[k]=Math.round(Object.values(v as Record<string,number>).reduce((a,b)=>a+b,0)*100)/100;
 o.meadowToSkycity=Math.round((o.seg3+o.seg4)*100)/100;o.skycityToLakeside=Math.round((o.seg5a+o.seg5b)*100)/100;return o;}
/** B5 deck walk as BalloonTransit plays it: min(table, max(1.5, path / walkMps)) over stepDown → deckEdge → s1 → spawn_girl. */
export function b5ToPathS(cap:number=TRANSITION_DURATIONS.seg4.toPath):number{const K=TRANSITION_STAGING.skycity,p=[K.stepDown,K.deckEdge,...K.approach,K.s1,K.s0New];let L=0;
 for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]);return Math.min(cap,Math.max(1.5,L/TRANSITION_STAGING.walkMps));}
export type Beat={id:string;t0:number;t1:number;overlapsWith?:string};
const r2=(x:number)=>Math.round(x*100)/100;
/** Overlap-aware timeline (what the compressed runtime plays). Overlaps:
 *  · ignition + inflate start with the walk to the basket (seg3 B1, seg5a C1); only the remainder (if the walk + door + step-in
 *    is shorter than the fill) delays liftoff;
 *  · door close runs inside sit_down (closeS 0.6 < sit 1.2) and liftoff starts the frame she is seated;
 *  · settle = the last 1.0 s of the ride clock (BALLOON_DOOR settleT0..T1), already inside the flight (59aa0bbc's table added
 *    it again on top); stand_up + door_reach follow the settle with no pause.
 *  walkS overrides (real path seconds, e.g. T-03 R.walkS for the lakeside mooring) recompute the totals from data. */
export function transitionTimeline(D=TRANSITION_DURATIONS,o:{lakeWalkS?:number;meadowWalkS?:number}={}){
 const seq=(beats:Array<[string,number]>,t=0):Beat[]=>beats.map(([id,d])=>{const b={id,t0:r2(t),t1:r2(t+d)};t+=d;return b;});
 const s1=seq(Object.entries(D.seg1)),s2=seq(Object.entries(D.seg2));
 const m=D.seg3,mw=o.meadowWalkS??m.toBasket,mIn=mw+m.doorReach+m.intoBasket+m.turn180+m.sitDown,mIgn=Math.max(0,m.inflate-mIn);
 const s3=[...seq([['toBasket',mw],['doorReach',m.doorReach],['intoBasket',m.intoBasket],['turn180',m.turn180],['sitDown',m.sitDown],['igniteRemainder',mIgn],['flight',m.flight]]),
  {id:'inflate',t0:0,t1:r2(m.inflate),overlapsWith:'toBasket'},{id:'doorClose',t0:r2(mIn-m.sitDown),t1:r2(mIn-m.sitDown+0.6),overlapsWith:'sitDown'},
  {id:'settle',t0:r2(mIn+mIgn+m.flight-1),t1:r2(mIn+mIgn+m.flight),overlapsWith:'flight'}];
 const k=D.seg4,s4=seq([['standUp',k.standUp],['pause',k.pause],['doorReach',k.doorReach],['stepDown',k.stepDown+1.0/* BalloonTransit walks stepDown+1.0 */],['toPath',b5ToPathS(k.toPath)]]);
 const l=D.seg5a,lw=o.lakeWalkS??(l.toBasket||lakeWalkS()),lb=l.intoBasket||lakeBoardS(),lIn=lw+l.doorReach+lb+l.turn180+l.sitDown,lIgn=Math.max(0,l.inflate-lIn);
 const s5a=[...seq([['toBasket',lw],['doorReach',l.doorReach],['intoBasket',lb],['turn180',l.turn180],['sitDown',l.sitDown],['igniteRemainder',lIgn],['liftoff',l.liftoff],['flight',l.flight]]),
  {id:'inflate',t0:r2(Math.max(0,lIn-l.inflate)),t1:r2(Math.max(0,lIn-l.inflate)+l.inflate),overlapsWith:'sitDown'}];
 const b=D.seg5b,s5b=seq([['settle',b.settle],['standUp',b.standUp],['pause',b.pause],['doorReach',b.doorReach],['stepDown',b.stepDown],['walkOut',b.walkOut]]);
 const end=(x:Beat[])=>Math.max(...x.map(e=>e.t1));
 const tot={seg1:end(s1),seg2:end(s2),seg3:end(s3),seg4:end(s4),seg5a:end(s5a),seg5b:end(s5b)} as Record<string,number>;
 tot.islandToMeadow=r2(tot.seg1+tot.seg2);tot.meadowToSkycity=r2(tot.seg3+tot.seg4);tot.skycityToLakeside=r2(tot.seg5a+tot.seg5b);
 return {beats:{seg1:s1,seg2:s2,seg3:s3,seg4:s4,seg5a:s5a,seg5b:s5b},totals:tot,igniteAfterSit:{meadow:r2(mIgn),lake:r2(lIgn)}};}
/** Her pose while the basket flies (运镜bot occlusion test, segment 6 8.65–19.85 s, and the meadow→skycity leg).
 *  b19: BOTH balloon legs are ridden SEATED: offset = seated controller root in the BASKET ROOT frame (floor top y 0), yaw in
 *  basket frame (0 = facing the door, +Z), clip sit_hold. Lakeside keeps its b15 stand_point-local root (0.032,−0.1,−0.099),
 *  which is the same point (stand_point sits at basket y 0.1). */
export const BASKET_RIDE_POSE=Object.freeze({
 lakeside:{offset:[0.032,-0.1,-0.099] as Vec,frame:'stand_point',clip:'sit_hold',yawDeg:0,eyeHeightM:1.0},
 meadowSkycity:{offset:[0.032,0,-0.099] as Vec,frame:'basket',clip:'sit_hold',yawDeg:0,eyeHeightM:1.0},
});

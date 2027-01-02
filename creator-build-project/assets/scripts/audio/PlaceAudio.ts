// The audible surface is the part of the set the moving piece touches.
// The distant environment is independent (e.g. warm stone beside a spring).
export type Field = 'wash'|'ocean'|'dock'|'lake'|'brook'|'birds'|'insects'|'wind'|'mountain'|'falls'|'sail'|'kilnfire'|'floatlap';
export type Surface = 'sand'|'leaf'|'snow'|'cloud'|'stone'|'wood'|'water'|'ice'|'paper'|'cloth'|'glass'|'wetwood'|'clay'|'moss'|'wicker'|'wetclay'|'chartcloth'|'flour'|'willow'|'porcelain'|'pontoon'|'enamel'|'floorboard'|'quay'|'spring'|'seedbed'|'felt'|'beeswax'|'dampCotton'|'pattern'|'wetReed';
export type Drive = 'wheel'|'scope'|'rollingPin'|'cartWheel'|'signalArm'|'tiller'|'focusRack'|'stringBar'|'ratchet'|'lilyPad'|'pawl'|'pineChain'|'cedarSlide'|'loomWheel'|'silkHub'|'reedScoop';
export type Accent = 'loaf'|'bouquet'|'clasp'|'paddle'|'shutter'|'toe'|'gate'|'trickle'|'dewcap'|'bellows'|'hiveWings'|'dyePail'|'waxCap'|'waxDrop'|'dyePress'|'wetRoll'|'runner'|'bambooSlip'|'hollowPrint'|'wetLeaf';
// Only these mounted sets have a finger-driven prop. A separate, short
// accent is reserved for a visible action and never fired by ambience.
export const PROPS:Partial<Record<string,{drive:Drive;level:number;accent?:Accent}>>={
 kilnyard:{drive:'wheel',level:.156},
 starcape:{drive:'scope',level:.142},
 bakehouse:{drive:'rollingPin',level:.132,accent:'loaf'},
 cloudrail:{drive:'signalArm',level:.124,accent:'clasp'},
 darkroom:{drive:'focusRack',level:.112,accent:'shutter'},
 flowerclock:{drive:'pawl',level:.106,accent:'dewcap'},
 bambooyard:{drive:'silkHub',level:.105,accent:'runner'},
 elephantbend:{drive:'reedScoop',level:.117,accent:'hollowPrint'},
 beegarden:{drive:'cedarSlide',level:.094,accent:'hiveWings'},
 dyebrook:{drive:'loomWheel',level:.116,accent:'dyePail'},
 firclock:{drive:'pineChain',level:.091,accent:'bellows'},
 boatlift:{drive:'ratchet',level:.128,accent:'gate'},
 springsteps:{drive:'lilyPad',level:.138,accent:'trickle'},
 playhouse:{drive:'stringBar',level:.128,accent:'toe'},
 steamer:{drive:'tiller',level:.152,accent:'paddle'},
 flowercart:{drive:'cartWheel',level:.143,accent:'bouquet'},
};
type Visitor = 'gull'|'gull2'|'waterbird'|'heron'|'finch'|'wren'|'unfurl'|'tinkle'|'airbell'|'wing';
export type Figure = 'ripple'|'hollow'|'mist'|'rain'|'sway'|'drop'|'reed'|'roll'|'clock'|'splash'|'canvas'|'chill'|'crinkle'|'glass'|'wheel'|'tea'|'embers'|'hearth'|'none';
type Music = 'island'|'lakeside'|'skycity'|'meadow'|'sail';
export type Layer = [Field,number,number,number?];
export type Voice = { surface:Surface; track:Music; beds:Layer[]; detail:Figure; visitors:Visitor[]; scale:number; echo:number };
function voice(surface:Surface,track:Music,beds:Layer[],detail:Figure,visitors:Visitor[],scale=1,echo=0):Voice{
 return {surface,track,beds,detail,visitors,scale,echo};
}
// Loop gain, shelter cutoff (Hz) and optional speed. Differentiate the
// surface silhouette as well as the distance to the wind and water.
export const PLACES:Record<string,Voice>={
 island:voice('sand','island',[['wash',.14,5650],['wind',.048,1350]],'ripple',['gull','gull2']),
 garden:voice('leaf','island',[['birds',.26,6800],['wash',.061,780]],'reed',['wren'],1.08),
 meadow:voice('leaf','meadow',[['birds',.178,5430],['insects',.13,5200],['wind',.12,1900]],'sway',['finch','wren','tinkle']),
 skycity:voice('cloud','skycity',[['mountain',.32,4400]],'mist',['airbell'],1.09),
 lakeside:voice('water','lakeside',[['lake',.122,3400],['dock',.11,4500]],'ripple',['waterbird','heron'],.97),

 coast:voice('stone','island',[['ocean',.275,6450],['dock',.139,4200]],'splash',['gull2','gull'],1.02),
 snow:voice('snow','skycity',[['mountain',.29,1650,.94]],'chill',['tinkle'],.91),
 rail:voice('wood','meadow',[['wind',.092,1880],['brook',.124,2350]],'roll',['wren'],.86),
 cloud:voice('stone','skycity',[['mountain',.295,3950,1.07]],'mist',['airbell'],1.19),
 spring:voice('stone','lakeside',[['brook',.205,2820],['dock',.138,2900]],'drop',[],.92,.158),
 fjord:voice('wood','sail',[['ocean',.18,2250,.9],['mountain',.21,1870]],'chill',['gull2'],.78),
 oasis:voice('sand','meadow',[['brook',.156,4640],['wind',.088,2170]],'drop',['wren'],.89),
 harbor:voice('clay','island',[['ocean',.214,3870],['wash',.047,2580]],'ripple',['gull','gull2'],1.09,.13),
 mossgarden:voice('moss','meadow',[['brook',.16,2870],['birds',.21,5750]],'reed',['finch'],.98),
 falls:voice('stone','skycity',[['falls',.294,5100],['mountain',.107,2240]],'splash',[],.82,.244),
 summit:voice('wood','skycity',[['mountain',.175,1140],['birds',.109,4810]],'tea',['tinkle'],1.14),
 paddy:voice('water','meadow',[['insects',.166,5420],['brook',.235,2130]],'reed',['heron','wren'],.83),
 lagoon:voice('wetwood','island',[['dock',.206,5720],['wash',.079,4200]],'ripple',['gull2'],1.14),
 clocktown:voice('stone','meadow',[['wind',.093,1570],['birds',.14,4510]],'clock',['wren'],1.064,.183),
 lavender:voice('leaf','meadow',[['insects',.133,6150],['wind',.129,2660]],'sway',['wren','finch'],1.17),
 mirrorice:voice('ice','skycity',[['mountain',.206,1770,.86],['lake',.049,760,.84]],'chill',[],.89,.172),
 bamboo:voice('stone','meadow',[['birds',.224,5730],['wind',.085,2830]],'reed',['wren'],.937),
 postwood:voice('wood','meadow',[['brook',.14,1990],['birds',.224,6100]],'crinkle',['finch'],1.03),
 windcourt:voice('stone','lakeside',[['dock',.176,3460],['wind',.099,2450]],'sway',['waterbird'],1.115),
 canal:voice('stone','lakeside',[['dock',.255,3330]],'hollow',['heron'],.868,.209),
 bistro:voice('wood','skycity',[['mountain',.152,1860],['birds',.117,3320]],'tea',[],.942),
 citrus:voice('clay','meadow',[['birds',.247,6660],['ocean',.115,2300]],'reed',['finch','wren'],.913),
 library:voice('wood','island',[['ocean',.095,700],['wind',.038,1290]],'crinkle',[],.824),
 glassbay:voice('glass','island',[['wind',.098,1620],['ocean',.144,2900]],'glass',['tinkle'],1.046),
 riverlight:voice('wetwood','lakeside',[['dock',.19,3690],['insects',.118,5740]],'ripple',['heron'],.843),
 dawnvale:voice('cloth','skycity',[['mountain',.233,1890],['wind',.061,2290]],'sway',['wing'],.872),
 saltmirror:voice('ice','lakeside',[['dock',.185,4800],['wind',.114,2490]],'ripple',['heron'],1.17),
 cliffmarket:voice('wood','island',[['ocean',.234,3690],['wind',.08,2240]],'sway',['gull2'],1.22),
 bluegrotto:voice('water','lakeside',[['dock',.274,2630,.87],['ocean',.102,1190,.82]],'hollow',[],.74,.58),
 atoll:voice('sand','island',[['wash',.146,5870],['ocean',.074,4810]],'ripple',['gull','gull2'],1.081),
 kitehouse:voice('paper','meadow',[['wind',.077,1510],['ocean',.129,1590]],'crinkle',['wing'],1.02),
 airfield:voice('leaf','meadow',[['wind',.164,2620],['birds',.128,5650]],'sway',['wren','wing'],.906),
 millrace:voice('water','lakeside',[['brook',.26,5050],['dock',.144,2450]],'wheel',['finch'],1.15),
 glasshouse:voice('wetwood','meadow',[['brook',.15,4920,1.067],['wind',.068,1110]],'rain',[],.962,.074),
 kilnyard:voice('wetclay','meadow',[['kilnfire',.094,1480],['wind',.034,957,.882],['ocean',.04,762,.916]],'embers',[],.942),
 starcape:voice('chartcloth','skycity',[['ocean',.188,3370,.861],['wind',.039,1540,.974]],'mist',[],.989),
 bakehouse:voice('flour','island',[['kilnfire',.087,2640,.918],['dock',.018,755,.903],['wind',.006,738,.968]],'hearth',[],.926),
 flowercart:voice('willow','meadow',[['ocean',.076,2180,.923],['wind',.086,2550]],'sway',['finch','wren'],.997),
 cloudrail:voice('porcelain','meadow',[['mountain',.069,2280],['wind',.054,2270],['birds',.031,3640]],'roll',['wren'],.856),
 darkroom:voice('enamel','lakeside',[['floatlap',.081,1840,.966],['birds',.026,2290]],'drop',[],.857),
 flowerclock:voice('seedbed','lakeside',[['lake',.09,3360,.981],['birds',.046,3810,.96],['insects',.046,2980,.951]],'sway',['finch'],1.019,.042),
 bambooyard:voice('pattern','meadow',[['sail',.046,2124,.795],['wind',.06,1607,.935],['brook',.061,1233,.849]],'rain',['finch'],1.029,.081),
 elephantbend:voice('wetReed','lakeside',[['brook',.113,3368,1.124],['floatlap',.078,3642,.806],['insects',.069,3936,.969]],'drop',['waterbird','wing'],.861,.023),
 beegarden:voice('beeswax','meadow',[['insects',.092,2170,1.052],['brook',.067,4823,.889],['birds',.041,2716,1.012]],'sway',['wren'],.928,.027),
 dyebrook:voice('dampCotton','lakeside',[['brook',.137,3287,.948],['sail',.074,1937,1.162],['wind',.036,4621,.871]],'canvas',['heron'],1.067,.052),
 firclock:voice('felt','meadow',[['mountain',.039,916,.86],['birds',.023,1786,.92]],'clock',['wing'],.91,.067),
 boatlift:voice('quay','lakeside',[['floatlap',.129,3610,.929],['dock',.096,2260],['mountain',.033,1960]],'wheel',['waterbird'],.961,.048),
 springsteps:voice('spring','meadow',[['brook',.162,4830,1.047],['wind',.039,2190,.923],['falls',.084,2950,.896]],'drop',['wren'],1.071,.089),
 playhouse:voice('floorboard','island',[['wind',.028,934],['floatlap',.047,1170,.942]],'crinkle',[],.878,.035),
 steamer:voice('pontoon','lakeside',[['floatlap',.163,4490,.973],['dock',.057,2130,1.036]],'ripple',['waterbird'],.943),
 glowwood:voice('moss','meadow',[['brook',.118,2930,.92],['insects',.198,4700,.943],['wind',.052,1750,.897]],'drop',['wing','wren'],.911,.153),
 reedbank:voice('wicker','lakeside',[['lake',.165,4510,1.058],['insects',.081,3670],['wind',.078,2010]],'reed',['heron','wing'],1.036,.097),
 whitesail:voice('cloth','sail',[['sail',.189,3300],['dock',.194,4360]],'canvas',['unfurl','heron'],1.056),
};
export function acousticSite(site?:string|null,stage?:string|null):string {
 if(stage==='mainline-04')return 'garden';
 if(site==='sky')return 'skycity';
 if(site==='lake')return 'lakeside';
 if(site==='tide')return 'island';
 return site&&Object.prototype.hasOwnProperty.call(PLACES,site)?site:'';
}

// Builds data/fields/prokhorovka-1943.yaml: the 29th Tank Corps' attack on Hill 252.2 at Prokhorovka, 12 July 1943, on the
// field map at 10 m a hex. Run from this folder after editing: node make_prokhorovka_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research", after the Warfare History Network,
// History of War, Osprey, HistoryNet and Wikipedia): on the morning of 12 July 1943 the 5th Guards Tank Army attacked out of
// Prokhorovka on a corridor south-west of the town. The 29th Tank Corps' 31st and 32nd Tank Brigades, 127 tanks on 11 July,
// converged on Hill 252.2, held by Peiper's half-track battalion of the Leibstandarte, with Ribbentrop's company of seven
// Panzer IVs in reserve just west of the hill and four Tigers firing from long range; the 25th Tank Brigade (55 tanks) attacked
// south of the railway embankment against the 1st SS Panzergrenadier Regiment. Many T-34s charged into the deep anti-tank ditch
// the Leibstandarte had crossed the day before, which the SS pioneers had bridged at only one narrow place. The hill, the ditch's
// line, the embankment and the state farm are drawn by hand to the accounts' shape, not traced from any map.
import { N, S, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 260, ROWS = 180;                 // 2600 m west to east, about 1560 m north to south
const HILL = [110, 80];                       // Hill 252.2's top
const rail = c => 120 + (c - 130) * 0.35;     // the railway embankment, running south-west from Prokhorovka
function kind(c, r){
  if (Math.abs(r - rail(c)) < 1.2) return "r";                                    // the embankment
  if (c > 40 && c < 62 && r > 40 && r < 62) return "T";                           // the Oktyabrsky state farm, west of the hill
  const d = Math.hypot(c - HILL[0], (r - HILL[1]) * 1.3);
  if (d < 14) return "h";                                                         // the hilltop
  if (d < 40) return "s";                                                         // its long slopes, "like an enormous wave"
  return speckle(c, r, 40) ? "o" : ".";                                           // the steppe: wheat and rye
}
const grid = groundGrid(COLS, ROWS, kind);
// The anti-tank ditch across the east slope (its line ours), with one narrow crossing blasted by the SS pioneers.
const ditch = [];
for (let r = 30; r < Math.floor(rail(156)) - 2; r++) if (r < 88 || r > 90) ditch.push([[155, r], [156, r]]);

const SU = { side: 0, facing: 3 }, SS = { side: 1, facing: 0 };
const T34 = { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "t34_76" };
const T70 = { ...T34, armour: "light", model: "t70" };
// The brigades' tanks as the 29th Tank Corps reported them at 16:00 on 11 July (Combat Report #73, Dupuy Institute): the 32nd
// 60 T-34s, in the first echelon; the 31st 29 T-34s and 38 T-70s, in the second; the 25th 31 T-34s and 36 T-70s, less the 11
// T-70s it left defending east of Storozhevoye.
const units = [
  unit("32nd Tank Brigade (T-34s, 29th Tank Corps)", SU, 60, T34, [16, 200, 84]),
  unit("31st Tank Brigade's T-34s", SU, 29, T34, [8, 212, 76]),
  unit("31st Tank Brigade's T-70s", SU, 38, T70, [10, 212, 92]),
  unit("25th Tank Brigade's T-34s", SU, 31, T34, [8, 210, 154]),
  unit("25th Tank Brigade's T-70s", SU, 25, T70, [7, 210, 162]),
  unit("Tank riders and motor rifles", SU, 400, { quality: "green", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false }, [40, 214, 84]),
  unit("Peiper's half-track battalion on the hill", SS, 400, { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true }, [40, 118, 80]),
  unit("Ribbentrop's 6th Company (Panzer IVs)", SS, 7, { quality: "veteran", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "pz4_h" }, [2, 90, 80]),
  unit("Wittmann's Tigers", SS, 4, { quality: "veteran", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "tiger1" }, [1, 80, 60]),
  unit("Anti-tank guns by the hill", SS, 40, { quality: "veteran", weapon: "at_gun", kit: "none", formation: "at_gun", mounted: false, prone: true, model: "pak40" }, [8, 120, 104]),
  unit("1st SS Panzergrenadier Regiment south of the embankment", SS, 600, { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true }, [30, 110, 160]),
];
led(units, {
  "32nd Tank Brigade (T-34s, 29th Tank Corps)": [["Maj Gen Ivan Kirichenko", "Major General"]],
  "Peiper's half-track battalion on the hill": [["Joachim Peiper", "Sturmbannführer"]],
  "Ribbentrop's 6th Company (Panzer IVs)": [["Rudolf von Ribbentrop", "Obersturmführer"]],
  "Wittmann's Tigers": [["Michael Wittmann", "Untersturmführer"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The attack", at: 1, note: "Morning: the 5th Guards Tank Army's brigades roll out of Prokhorovka toward Hill 252.2 at speed." },
  ],
  ends: { at: 241, why: "by afternoon the attack has spent itself in front of the hill (the length is our estimate)" },
  objective: { at: HILL, side: 0, name: "Hill 252.2", radius: 12 },
  id: "prokhorovka-1943", name: "Prokhorovka, 12 July 1943 (Hill 252.2)", sides: ["Soviets", "Germans"], table: "owens-wwii",
  travel: { map: "prokhorovka-1943", place: "Prokhorovka", within: 4, sides: ["Soviets", "Germans"] },
  weather: "{cond: overcast, wind: breeze, dir: W, ground: {mud: 0, snow: 0}}",
  grid, units, edgeWorks: { ditch }, deep: ["ditch"],
  support: [
    { name: "Soviet guns and rocket launchers", side: 0, kind: "howitzer", tubes: 24 },
    { name: "Leibstandarte's guns", side: 1, kind: "howitzer", tubes: 18 },
  ],
  header: [
    `Hill 252.2, south-west of Prokhorovka, 12 July 1943, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2600 m west to east and 1560 m`,
    "north to south, north at the top: the Oktyabrsky state farm on the west, Hill 252.2 with its long slopes, the deep anti-tank",
    "ditch across the east slope with one narrow crossing, the railway embankment to the south, and the steppe toward Prokhorovka",
    "on the east.",
    "Generated by tools/maps/make_prokhorovka_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The Soviet T-34s and T-70s, Ribbentrop's seven Panzer IVs and the four Tigers are the sources';",
    "every other number is ours. The tanks fire by model (units.yaml vehicles.models): the T-34/76s and T-70s as the 29th Tank Corps",
    "reported them on 11 July (Dupuy Institute), Ribbentrop's company as L/48 Panzer IVs, the guns by the hill as Pak 40s.",
    "",
    "What happened, briefly: on the morning of 12 July the 5th Guards Tank Army counter-attacked the II SS Panzer Corps. The 29th",
    "Tank Corps' brigades charged Hill 252.2; many tanks plunged into the anti-tank ditch, the rest milled on the slope under the",
    "Leibstandarte's guns and grenadiers. The Germans held the hill, but did not take Prokhorovka.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

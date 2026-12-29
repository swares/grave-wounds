// Builds data/fields/bastogne-1944.yaml: the German Christmas attack at Champs and Hemroulle, west of Bastogne, 25 December 1944,
// on the field map at 10 m a hex. Run from this folder after editing: node make_bastogne_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research", after HistoryNet, the Warfare
// History Network, Captain Clarence Thompson's Infantry School monograph, the 502nd's Able Company history and Traces of
// War): before dawn on Christmas Day Kokott threw the 77th Volksgrenadiers at Champs, held by the 502nd Parachute Infantry,
// and the 115th Kampfgruppe of the 15th Panzergrenadier Division, with 18 tanks, through the glider infantry's line between
// Champs and the highway toward Hemroulle, a mile north-west of Bastogne. Champs was fought house to house; west of
// Hemroulle about half the tanks wheeled along a cart path toward the 502nd's command post at Rolle, and tank destroyers
// and bazookas destroyed them. By the end of the day all 18 were wrecks inside the perimeter. The ground is drawn by hand.
import { N, S, speckle, patch, groundGrid, unit, writeField } from "./field_lib.mjs";

const COLS = 240, ROWS = 180;                 // 2400 m west to east, about 1560 m north to south
const CHAMPS = { cx: 50, cy: 60, rx: 12, ry: 10, a: 0.3, b: 1.1 }, HEMROULLE = { cx: 190, cy: 120, rx: 12, ry: 9, a: 1.2, b: 0.4 }, ROLLE = { cx: 120, cy: 22, rx: 7, ry: 6, a: 0, b: 0 };
function kind(c, r){
  if ([CHAMPS, HEMROULLE, ROLLE].some(p => patch(c, r, p))) return "T";           // Champs, Hemroulle, the château at Rolle
  if (Math.abs(r - (60 + (c - 50) * 0.43)) < 1) return ".";                       // the road from Champs to Hemroulle
  if (patch(c, r, { cx: 110, cy: 150, rx: 30, ry: 14, a: 0.8, b: 1.6 })) return "F";   // a wood on the south side (ours)
  return speckle(c, r, 40) ? "o" : ".";                                           // open snow-covered fields and hedges
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [];                                                               // the airborne foxhole line (ours)
for (let r = 40; r < 170; r += 2) trench.push([86 + Math.round((r - 40) * 0.1), r]);

const US = { side: 0, facing: 3 }, DE = { side: 1, facing: 0 };
const PARAS = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const units = [
  unit("A Company and 1st Battalion, 502nd PIR, in Champs", US, 300, PARAS, [12, 46, 60]),
  unit("1st Battalion, 502nd PIR, reserve by Rolle", US, 300, { ...PARAS, prone: false }, [16, 116, 34]),
  unit("401st Glider Infantry in the line to the highway", US, 500, PARAS, [40, 90, 110]),
  unit("Tank destroyers by Hemroulle and Rolle", US, 16, { quality: "veteran", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "m18" }, [4, 160, 90]),
  unit("77th Volksgrenadiers against Champs", DE, 600, { quality: "regular", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false }, [30, 12, 64]),
  unit("115th Kampfgruppe's tanks", DE, 72, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "pz4_h" }, [18, 30, 110]),
  unit("115th Panzergrenadiers with the tanks", DE, 800, { quality: "regular", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false }, [40, 10, 120]),
];

writeField({
  phases: [   // an exchange is about a minute
    { name: "Champs", at: 1, note: "About 3.30 a.m., Christmas Day: after the German guns, the Volksgrenadiers break into Champs, and the fight goes house to house." },
    { name: "The tanks", at: 121, note: "The panzergrenadiers and their 18 tanks break through the glider infantry's line toward Hemroulle; west of it half the tanks wheel toward Rolle (the time is our estimate)." },
  ],
  ends: { at: 331, why: "about 9 a.m.: the penetration destroyed and Champs cleared (Thompson's monograph covers 3.30 to 9.00)" },
  objective: { at: [190, 120], side: 1, name: "Hemroulle and the road into Bastogne", radius: 12 },
  id: "bastogne-1944", name: "Bastogne, 25 December 1944 (Champs and Hemroulle)", sides: ["Americans", "Germans"], table: "owens-wwii",
  travel: { map: "bastogne-1944", place: "Champs", within: 3, sides: ["Americans", "Germans"] },
  weather: "{cond: snow, wind: breeze, dir: N, ground: {mud: 0, snow: 1}}",
  grid, units, hexWorks: { trench },
  support: [
    { name: "The 463rd Parachute Field Artillery's pack howitzers", side: 0, kind: "field", tubes: 12 },
    { name: "German artillery", side: 1, kind: "field", tubes: 24 },
  ],
  header: [
    `The German Christmas attack west of Bastogne, 25 December 1944, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2400 m west to east and 1560 m north`,
    "to south, north at the top: Champs in the north-west, the château at Rolle in the north, Hemroulle in the south-east, the",
    "road between them, snow-covered fields and hedges.",
    "Generated by tools/maps/make_bastogne_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The 18 tanks are the sources'; every other number is ours.",
    "",
    "What happened, briefly: surrounded at Bastogne since 20 December, the 101st Airborne held the crossroads town. On",
    "Christmas morning the Germans attacked Champs and Hemroulle from the west with infantry and 18 tanks; Champs was fought",
    "house to house, the tanks broke through toward Hemroulle and Rolle, and tank destroyers, bazookas and the glider and",
    "parachute infantry destroyed them all.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

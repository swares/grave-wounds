// Builds data/fields/ganjgal-2009.yaml: the ambush in the Ganjgal valley on 8 September 2009, on the field map at 10 m a
// hex. Run from this folder after editing: node make_ganjgal_field.mjs (no packages needed).
//
// Sources (the book chapter, templates/books/late_wars_2/fields/ganjgal-2009.md): just before dawn, under a full moon,
// about 13 to 16 Americans of Embedded Training Team 2-8 and the 10th Mountain Division's trainers, with two platoons of
// the Afghan army (about 60) and a platoon of border police (about 30), left their vehicles about a mile short of the
// village and went in on foot to meet the elders. Cpl Dakota Meyer stayed at the rally point with the gun trucks. The
// Taliban, about 150 by the army's count, sprang the ambush from the hillsides and the village; the four men of the
// leading team, three Marines and a Navy corpsman, were cut off and killed by a wall in the village. Meyer and Staff Sgt
// Juan Rodriguez-Chavez drove in five times in the gun trucks to bring out the wounded and the dead; Capt William
// Swenson led the fight on foot. The fight lasted about six hours. The valley is drawn by hand, not traced from a map;
// the split of the Taliban is ours.
import { wobble, speckle, groundGrid, led, writeField, at } from "./field_lib.mjs";

const COLS = 200, ROWS = 110;                 // 2 km west to east, about 950 m north to south
const E = 0, W = 3, N = 1, S = 4;
const WASH = c => 55 + Math.round(wobble(c / 12, 0.4, 0.9) * 2);          // the wash up the valley floor
const half = c => 14 + Math.round(c / 18);                                 // the valley narrows toward the village at the east end
function kind(c, r){
  const d = Math.abs(r - WASH(c));
  if (c > 160 && d < half(c) - 2) return speckle(c, r, 2) ? "T" : ".";   // the village of Ganjgal and its terraces
  if (d < 2) return ".";                                                   // the wash and the track
  if (d < half(c)) return speckle(c, r, 5) ? "o" : ".";                   // the valley floor, terraced fields and scrub
  if (d < half(c) + 18) return speckle(c, r, 3) ? "r" : "s";              // the steep hillsides
  return speckle(c, r, 2) ? "r" : "h";                                     // the ridges
}
const grid = groundGrid(COLS, ROWS, kind);
for (let c = 6; c <= 20; c++) for (let r = WASH(c) - 4; r <= WASH(c) + 4; r++) grid[r][c] = ".";   // the rally point where the trucks stood

const US = { side: 0, facing: E }, TB = { side: 1, facing: W };
const ETT = { quality: "veteran", weapon: "rifle_assault", kit: "interceptor", formation: "extended", mounted: false, prone: true };
const ANA = { quality: "green", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false, prone: true };
const TALIB = { quality: "regular", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false, prone: true };
const units = [
  at("Johnson's team (three Marines and a corpsman, leading)", US, 4, ETT, 1, [164, WASH(164)], E),
  at("Swenson, Westbrook and the Afghan army platoons", US, 62, { ...ANA, kit: "none" }, 10, [130, WASH(130)], E),
  at("Border police platoon", US, 30, ANA, 6, [112, WASH(112) + 4], E),
  at("Meyer and Rodriguez-Chavez's gun trucks (the rally point)", US, 8, { quality: "veteran", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "apc" }, 2, [12, WASH(12)], E),
  at("Taliban on the northern hillside", TB, 50, TALIB, 10, [120, WASH(120) - half(120) - 6], S),
  at("Taliban on the southern hillside", TB, 50, { ...TALIB, weapon: "machine_gun", formation: "mg" }, 10, [140, WASH(140) + half(140) + 6], N),
  at("Taliban in the village", TB, 50, { ...TALIB, weapon: "rpg" }, 10, [184, WASH(184)], W),
];
led(units, {
  "Johnson's team (three Marines and a corpsman, leading)": [["Michael Johnson", "First Lieutenant"]],
  "Swenson, Westbrook and the Afghan army platoons": [["William Swenson", "Captain"]],
  "Meyer and Rodriguez-Chavez's gun trucks (the rally point)": [["Dakota Meyer", "Corporal"], ["Juan Rodriguez-Chavez", "Staff Sergeant"]],
});

writeField({
  phases: [   // an exchange is about a minute, from the ambush at first light
    { name: "The ambush", at: 1, note: "First light: as the leading team nears the village the Taliban open fire from the hillsides and the houses; the artillery the trainers ask for does not come." },
    { name: "The gun trucks", at: 31, note: "Meyer and Rodriguez-Chavez drive in in a gun truck, the first of five trips under fire (the time is our estimate)." },
    { name: "Helicopters", at: 91, note: "Helicopters come up at last and fire on the hillsides (the time is our estimate).", arrive: ["OH-58 Kiowa helicopters"] },
  ],
  ends: { at: 361, why: "after about six hours the dead and wounded are out and the force pulls back down the valley" },
  objective: { at: [164, WASH(164)], side: 1, name: "the wall by the village where the leading team was cut off", radius: 8 },
  id: "ganjgal-2009", name: "Ganjgal, 8 September 2009", sides: ["Americans and Afghans", "Taliban"], table: "oif-oef-2001-wounds",
  travel: { map: "ganjgal-2009", place: "Ganjgal", within: 1, sides: ["Americans and Afghans", "Taliban"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}",
  grid, units,
  support: [
    { name: "OH-58 Kiowa helicopters", side: 0, kind: "gunship", tubes: 2 },
    { name: "Taliban mortars", side: 1, kind: "mortar", tubes: 2 },
  ],
  header: [
    `The Ganjgal valley on 8 September 2009, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2 km west to east and 950 m`,
    "north to south, north at the top: the rally point at the west end, the valley floor narrowing east to the village of",
    "Ganjgal and its terraces, steep hillsides and ridges above.",
    "Generated by tools/maps/make_ganjgal_field.mjs: edit that file and re-run it rather than this one.",
    "The valley is drawn by hand, not traced from a map. The American and Afghan numbers and the 150 attackers are the",
    "sources'; the attackers' split is ours.",
    "",
    "What happened, briefly: on 8 September 2009 American trainers and Afghan soldiers and police walked into the Ganjgal",
    "valley to meet the village elders and were ambushed from three sides. Four Americans were cut off and killed; Cpl",
    "Dakota Meyer and Capt William Swenson won the Medal of Honor bringing out the wounded and the dead. Five Americans and",
    "eight Afghans died.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

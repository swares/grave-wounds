// Builds data/fields/albany-1965.yaml: the ambush of the 2nd Battalion, 7th Cavalry on the way to LZ Albany, Ia Drang valley,
// 17 November 1965, on the field map at 10 m a hex. Run from this folder after editing: node make_albany_field.mjs (no packages
// needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after the US Army, the Vietnam
// Helicopter Pilots Association, Larry Gwin in The History Reader, HISTORY.com, Texas Tech's Vietnam Archive and Wikipedia):
// on 17 November 1965 the 2nd Battalion, 7th Cavalry, about 400 men under Lieutenant-Colonel Robert McDade, followed the
// 2/5th Cavalry out of LZ X-Ray and marched about three miles toward a clearing called Albany, to be lifted out. The column was
// strung out about 550 yards in the open, dense growth on its right, Alpha Company leading. As the front reached the clearing
// and McDade called his company commanders forward, at 1.15 pm the 8th Battalion, 66th Regiment, a reinforced battalion of more
// than a thousand, with the understrength 1st Battalion, 33rd Regiment, sprang an ambush along the column from all sides, in
// tall elephant grass among anthills. The fighting lasted about six hours, into the dark; 155 Americans were killed and 124
// wounded. The clearing, the grass, the trees and the anthills are drawn by hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField, at } from "./field_lib.mjs";

const COLS = 180, ROWS = 120;                 // 1800 m west to east, about 1040 m north to south
const LZ = [140, 60], TRAIL = c => 62 + Math.round(wobble(c / 14, 0.3, 1.0) * 2);
function kind(c, r){
  if (patch(c, r, { cx: LZ[0], cy: LZ[1], rx: 12, ry: 9 })) return ".";        // the Albany clearing
  if (patch(c, r, { cx: LZ[0] + 6, cy: LZ[1] - 2, rx: 3, ry: 2 })) return "F";   // the clump of trees in the clearing
  if (Math.abs(r - TRAIL(c)) < 2) return speckle(c, r, 3) ? "r" : "o";           // the column's way through the grass, anthills by it
  if (r < TRAIL(c) - 14) return speckle(c, r, 3) ? "o" : "F";                    // the dense growth on the column's right (north)
  return speckle(c, r, 7) ? "r" : "o";                                           // tall elephant grass and anthills
}
const grid = groundGrid(COLS, ROWS, kind);

const US = { side: 0, facing: 0 }, NV = { side: 1, facing: 3 };
const CAV = { quality: "regular", weapon: "rifle_assault", kit: "vietnam_army", formation: "extended", mounted: false };
const PAVN = { quality: "veteran", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false };
const units = [
  at("A Company at the clearing (Gwin)", US, 90, CAV, 10, [LZ[0] - 4, LZ[1]], 0),
  at("Recon platoon and the company commanders with McDade", US, 40, { ...CAV, prone: true }, 4, [LZ[0] - 12, LZ[1] + 2], 0),
  at("C Company in the column", US, 100, CAV, 14, [104, TRAIL(104)], 0),
  at("D Company and the mortars in the column", US, 90, CAV, 14, [80, TRAIL(80)], 0),
  at("Headquarters Company at the tail", US, 80, CAV, 14, [54, TRAIL(54)], 0),
  at("B Company, 2nd Battalion, 7th Cavalry (flown in at dusk)", US, 90, CAV, 10, [LZ[0] + 2, LZ[1] + 6], 0),   // by dark it had landed to reinforce Albany (lzxray.com); its strength and place are ours
  at("8th Battalion, 66th Regiment, north of the column", NV, 450, PAVN, 40, [96, 30], 4),
  at("8th Battalion, 66th Regiment, south of the column", NV, 400, PAVN, 40, [96, 96], 1),
  at("8th Battalion, 66th Regiment, round the clearing", NV, 200, PAVN, 16, [168, 60], 3),
  at("1st Battalion, 33rd Regiment (understrength) at the tail", NV, 200, PAVN, 20, [30, 92], 1),
];
led(units, {
  "Recon platoon and the company commanders with McDade": [["Lt Col Robert McDade", "Lieutenant-Colonel"]],
  "A Company at the clearing (Gwin)": [["Lt Larry Gwin", "Lieutenant"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The ambush", at: 1, note: "1.15 pm: as the front reaches the clearing and McDade calls his company commanders forward, the North Vietnamese strike the column from all sides." },
    { name: "Dusk", at: 301, note: "Evening: the light goes; B Company, 2nd Battalion, 7th Cavalry is flown into the Albany clearing; the fighting goes on in the grass (the time is our estimate).", light: "dusk", arrive: ["B Company, 2nd Battalion, 7th Cavalry (flown in at dusk)"] },
  ],
  ends: { at: 361, why: "about six hours of fighting; the two perimeters hold through the night" },
  objective: { at: LZ, side: 1, name: "the Albany clearing", radius: 10 },
  id: "albany-1965", name: "LZ Albany, Ia Drang, 17 November 1965", sides: ["Americans", "North Vietnamese"], table: "vietnam-1965-70-hospitalized",
  travel: { map: "albany-1965", place: "LZ Albany", within: 1, sides: ["Americans", "North Vietnamese"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}",
  grid, units,
  support: [
    { name: "105-mm howitzers", side: 0, kind: "field", tubes: 12 },
    { name: "Close air support", side: 0, kind: "gunship", tubes: 4 },
    { name: "North Vietnamese mortars", side: 1, kind: "mortar", tubes: 6 },
  ],
  header: [
    `The way to LZ Albany in the Ia Drang valley, 17 November 1965, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1800 m west to east and`,
    "1040 m north to south, north at the top: the Albany clearing on the east with its clump of trees, the column's way through",
    "the tall elephant grass and anthills (scrub and rough), and dense growth on the column's right.",
    "Generated by tools/maps/make_albany_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The battalion's 400 is the sources'; its split between the companies, the guns and every",
    "North Vietnamese number are ours, inside the sources' 'more than a thousand' in the 8th Battalion.",
    "",
    "What happened, briefly: the day after the battle at X-Ray, the 2nd Battalion, 7th Cavalry marched toward a clearing called",
    "Albany to be lifted out. At 1.15 pm, as the head of its 550-yard column reached the clearing, North Vietnamese battalions",
    "struck it from all sides in the elephant grass. In about six hours 155 Americans were killed and 124 wounded.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

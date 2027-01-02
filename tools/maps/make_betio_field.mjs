// Builds data/fields/betio-1943.yaml: the 2nd Marine Division's landing on the north shore of Betio, Tarawa Atoll, 20 November
// 1943, on the field map at 10 m a hex. Run from this folder after editing: node make_betio_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research", after Joseph H. Alexander, "Across the
// Reef" (Marines in World War II), Naval History magazine and History.com): H-hour was put back to 0900 and the first amphibian
// tractor hit the seawall at 0910. About 87 tractors brought some 1,500 Marines across the reef: Schoettel's 3/2 to Red One,
// Amey's 2/2 to Red Two, Crowe's 2/8 to Red Three. The tide was too low for the Higgins boats behind them, which grounded on the
// reef, and their men waded 500 to 600 yards to the shore under fire. A coconut-log and coral seawall stopped most tractors at
// the beach; pillboxes, blockhouses and bombproofs lay inland; four 75-mm guns covered Red One from the Pocket; over 1,000
// rikusentai stood in reserve east of Red Three. Of 5,000 Marines who crossed the reef that day, 1,500 had fallen by night.
// The shore, the reef, the pier, the seawall's line and the strongpoints are drawn by hand, not traced from any map.
import { N, S, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 280, ROWS = 140;                 // 2800 m west to east, about 1210 m north to south
const PIER = 150, REEF = 30;                  // the long central pier; the reef's edge (the wade starts here)
const shore = c => (c < 60 ? 92 : 82);        // the beach line: Red One's cove (the Pocket) set back on the west
function kind(c, r){
  if (c === PIER && r >= REEF && r < shore(c)) return ".";                          // the pier across the reef
  if (r < REEF) return "w";                                                         // the lagoon beyond the reef
  if (r < shore(c)) return "m";                                                     // the reef flat: wading, waist-deep and under fire
  if (r < shore(c) + 3) return ".";                                                 // the narrow beach
  if (r > 132) return ".";                                                          // the south shore
  if (c > 120 && c < 180 && r > 90 && r < 104) return "T";                          // buildings inland of the pier (ours)
  return speckle(c, r, 25) ? "r" : "o";                                             // coconut palms, scrub and shell holes
}
const grid = groundGrid(COLS, ROWS, kind);
// The seawall along the top of the beach (its line ours), high side toward the sea: the Marines shelter behind it.
const bank = [];
for (let c = 0; c < COLS; c++) { const r = shore(c) + 2; bank.push([[c, r], [c, r + 1]]); }
const bunker = [];
for (let c = 20; c < COLS - 20; c += 18) bunker.push([c, shore(c) + 8], [c + 9, shore(c) + 16]);   // pillboxes and bombproofs (our placing)

const US = { side: 0, facing: S }, JA = { side: 1, facing: N };
const MAR = { quality: "regular", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false };
const RIK = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
// The tractor battalions land hard against the seawall (row shore+2, its seaward side, where the bank covers them):
// "the first tractor hit the seawall at 0910"; "behind the seawall most of the Marines were pinned down" (the chapter).
const units = [
  unit("3/2 by tractor (Schoettel's, Red One)", US, 400, MAR, [30, 14, 94]),
  unit("2/2 by tractor (Amey's, Red Two)", US, 500, MAR, [40, 84, 84]),
  unit("2/8 by tractor (Crowe's, Red Three)", US, 600, MAR, [40, 170, 84]),
  unit("Boat waves wading from the reef, Red Two", US, 1000, MAR, [60, 80, REEF + 8]),
  unit("Boat waves wading from the reef, Red Three", US, 1000, MAR, [60, 160, REEF + 8]),
  unit("Rikusentai behind Red One and the Pocket", JA, 300, RIK, [40, 10, 104]),
  unit("75-mm guns in the Pocket", JA, 30, { quality: "veteran", weapon: "at_gun", kit: "none", formation: "at_gun", mounted: false, prone: true }, [4, 56, 98]),
  unit("Rikusentai behind Red Two", JA, 400, RIK, [50, 70, 96]),
  unit("Rikusentai behind Red Three", JA, 400, RIK, [50, 160, 108]),
  unit("Machine guns along the seawall", JA, 40, { ...RIK, weapon: "machine_gun", kit: "none", formation: "mg" }, [10, 120, 88]),
  unit("The reserve east of Red Three", JA, 1000, RIK, [40, 236, 100]),
];
led(units, {
  "2/2 by tractor (Amey's, Red Two)": [["Lt Col Herbert Amey", "Lieutenant Colonel"]],
  "2/8 by tractor (Crowe's, Red Three)": [["Maj Henry Crowe", "Major"]],
  "Boat waves wading from the reef, Red Two": [["Col David M. Shoup", "Colonel"]],
  "Rikusentai behind Red Two": [["Rear Adm Keiji Shibasaki", "Rear Admiral"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The tractors", at: 1, note: "0910: the first amphibian tractors reach the seawall; the boats behind them ground on the reef." },
    { name: "The wade", at: 11, note: "The boat waves climb out on the reef and wade 500 to 600 yards to the shore under fire (the time is our estimate).", arrive: ["Boat waves wading from the reef, Red Two", "Boat waves wading from the reef, Red Three"] },
  ],
  ends: { at: 241, why: "a beachhead held behind the seawall by afternoon, or none (the length is our estimate)" },
  objective: { at: [PIER - 10, 87], side: 0, name: "the beachhead behind the seawall on Red Two", radius: 12 },
  id: "betio-1943", name: "Betio, Tarawa, 20 November 1943", sides: ["Marines", "Japanese"], table: "owens-wwii",
  travel: { map: "betio-1943", place: "Red Beach Two", within: 1, sides: ["Marines", "Japanese"] },
  weather: "{cond: fair, wind: breeze, dir: E, ground: {mud: 0, snow: 0}}",
  grid, units, edgeWorks: { bank }, hexWorks: { bunker },
  support: [
    { name: "Naval gunfire and the destroyers in the lagoon", side: 0, kind: "howitzer", tubes: 12 },
    { name: "Japanese mortars and guns inland", side: 1, kind: "mortar", tubes: 8 },
  ],
  header: [
    `The north shore of Betio, 20 November 1943, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2800 m west to east and 1210 m north to`,
    "south, north at the top: the lagoon, the reef flat 500 m wide (marsh: wading), the long central pier, the narrow beach and the",
    "coconut-log seawall (an earth bank, its high side to the sea), Red One's cove on the west, pillboxes and bombproofs inland",
    "among the palms, and the south shore at the bottom.",
    "Generated by tools/maps/make_betio_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The 1,500 by tractor, the four 75-mm guns and the reserve of over 1,000 are the sources'; every",
    "other number, and the split between the beaches, is ours.",
    "",
    "What happened, briefly: the tractors got the first 1,500 Marines to the seawall; the boats behind them grounded on the reef and",
    "their men waded in under fire. Of 5,000 Marines who crossed the reef that day, 1,500 had fallen by night, but a beachhead",
    "held on Red Two and Red Three. The island fell after 76 hours.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

// Builds data/fields/iwo-jima-1945.yaml: the 28th Marines' drive across the neck of Iwo Jima below Mount Suribachi, 19 February
// 1945, on the field map at 10 m a hex. Run from this folder after editing: node make_iwo_neck_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research", after the Marine Corps' monograph
// "Iwo Jima: Amphibious Epic" (HyperWar), "Closing In" (Marines in World War II), the Naval History and Heritage Command and
// History.com): H-hour was 0900. The 28th Marines landed two battalions in column on Green Beach, at the foot of Suribachi.
// Butterfield's 1/28 led westward with Companies B and C abreast and A guarding the left flank, to clear the path for Johnson's
// 2/28, which landed behind it at 0935, to turn toward the mountain. It was only 700 yards across the neck; the Marines met
// heavy mortar and artillery fire, minefields and obstructions, and the steep terraces of black volcanic sand into which feet
// sank ankle deep. At 1035 a small group of Company B reached the western beach, with Company C soon after; bypassed pillboxes
// and blockhouses fought on. The regiment had nearly 400 casualties cutting across the neck. The ground, the strongpoints and
// the minefields are drawn by hand, not traced from any map.
import { N, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

// West is at the top (up: "W"): rows run west to east, columns south to north, Suribachi on the left.
const COLS = 140, ROWS = 96;                  // 1400 m south to north, about 830 m west to east
const WEST = 6, EAST = 76;                    // the shorelines (rows): 700 yards (640 m) of neck between them
function kind(c, r){
  if (r < WEST || r > EAST + 12) return "w";                                       // the sea on both sides
  if (r > EAST) return "s";                                                       // Green Beach: steep terraces of black sand
  if (r < WEST + 3) return ".";                                                   // the western beach
  if (c < 28) return (c < 16 ? "h" : "s");                                        // Mount Suribachi's northern slopes
  return speckle(c, r, 20) ? "o" : "r";                                           // loose volcanic ash and scrub
}
const grid = groundGrid(COLS, ROWS, kind);
const bunker = [];
for (let r = 16; r < EAST - 6; r += 12) for (let c = 30; c < 130; c += 22) bunker.push([c + (r % 3), r]);   // pillboxes and blockhouses (our placing)
const MINES = [];                                                                  // minefields across the neck (their rows ours)
for (let c = 40; c < 110; c++) if (c % 7 < 4) MINES.push({ at: [c, EAST - 10], kind: "mixed", hidden: true });

const US = { side: 0, facing: N }, JA = { side: 1, facing: 4 };
const MAR = { quality: "regular", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false };
const IJA = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const units = [
  unit("1/28, Companies B and C abreast (Butterfield's)", US, 400, MAR, [40, 50, 78]),
  unit("1/28, Company A on the left flank", US, 180, MAR, [16, 30, 78]),
  unit("2/28 (Johnson's)", US, 800, MAR, [44, 92, 78]),
  unit("Defenders of the neck", JA, 300, IJA, [50, 46, 40]),
  unit("Machine guns in the pillboxes", JA, 40, { ...IJA, weapon: "machine_gun", kit: "none", formation: "mg" }, [8, 60, 30]),
  unit("Suribachi's northern slopes", JA, 200, IJA, [12, 4, 40]),
];
led(units, {
  "1/28, Companies B and C abreast (Butterfield's)": [["Lt Col Jackson B. Butterfield", "Lieutenant Colonel"]],
  "2/28 (Johnson's)": [["Lt Col Chandler W. Johnson", "Lieutenant Colonel"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "H-hour", at: 1, note: "0900: the 28th Marines' first waves come off Green Beach into the ash, 1/28 leading westward." },
    { name: "2/28 lands", at: 36, note: "0935: Johnson's battalion lands behind 1/28, to turn toward Suribachi.", arrive: ["2/28 (Johnson's)"] },
  ],
  ends: { at: 181, why: "the neck crossed, or not, by noon (the length is our estimate; the west beach was reached at 1035)" },
  objective: { at: [70, WEST + 2], side: 0, name: "the western beach", radius: 10 },
  id: "iwo-jima-1945", name: "Iwo Jima, 19 February 1945 (across the neck)", sides: ["Marines", "Japanese"], table: "owens-wwii",
  travel: { map: "iwo-jima-1945", place: "Green Beach", within: 1, sides: ["Marines", "Japanese"] },
  up: "W",
  weather: "{cond: fair, wind: breeze, dir: N, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { bunker }, mines: MINES,
  support: [
    { name: "Naval gunfire", side: 0, kind: "howitzer", tubes: 12 },
    // The Japanese held their fire until 1000, after the first wave was ashore (Naval History and Heritage
    // Command, "Battle of Iwo Jima"; NPS Marines in WWII series: "shortly after 1000"): H-hour 0900 is exchange 1.
    { name: "Mortars and guns on Suribachi", side: 1, kind: "mortar", tubes: 12, opens: 61 },
  ],
  header: [
    `The neck of Iwo Jima below Mount Suribachi, 19 February 1945, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1400 m south to north and`,
    "830 m west to east, west at the top: the sea on both sides, Green Beach's terraces of black sand at the bottom, 700 yards of",
    "loose volcanic ash and scrub across the neck with pillboxes, blockhouses and minefields, the western beach at the top, and",
    "Suribachi's slopes on the left.",
    "Generated by tools/maps/make_iwo_neck_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. Every number is ours: the sources give the battalions and companies, not their strengths.",
    "",
    "What happened, briefly: the 28th Marines landed on Green Beach at 0900 and drove west across the neck to cut off Mount",
    "Suribachi. A small group of Company B, 1/28, reached the western beach at 1035; bypassed pillboxes fought on, and the",
    "regiment had nearly 400 casualties that day. Four days later its men raised the flag on the summit.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

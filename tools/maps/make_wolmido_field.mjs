// Builds data/fields/wolmido-1950.yaml: the 3rd Battalion, 5th Marines' landing on Wolmi-do, Inchon harbour, 15 September
// 1950, on the field map at 10 m a hex. Run from this folder after editing: node make_wolmido_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after Lynn Montross's US Marine
// Operations in Korea vol. II, the United Nations Command, the Marine Corps Heritage book, Korean War Online, The History
// Reader and an article via ProQuest): at 0633 on 15 September 1950 Taplett's 3/5 Marines, with a platoon of M26 Pershings, dozer tanks
// and a flame tank, some 1,250 men in all, landed on Green Beach on the north-west face of Wolmi-do, the island that guarded
// Inchon harbour. Within 22 minutes a flag flew on Radio Hill, the island's highest point; the Marines wheeled right to take
// So-Wolmi-do and blocked the 600-yard causeway to Inchon; by 0800 most of the island was taken, its garrison of about 400
// North Korean marines and gunners dead, wounded or captured. The island, the hill, the causeway and the shore are drawn by
// hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 140, ROWS = 120;                 // 1400 m west to east, about 1040 m north to south
const HILL = [64, 50], SO = [60, 104];       // Radio Hill; So-Wolmi-do to the south
function kind(c, r){
  if (r > 86 && r < 96 && Math.abs(c - 62) < 2) return ".";                      // the causeway out to So-Wolmi-do
  if (r >= 54 && r <= 56 && c > 96) return ".";                                  // the causeway east to Inchon
  if (patch(c, r, { cx: SO[0], cy: SO[1], rx: 14, ry: 9 })) return speckle(c, r, 4) ? "r" : "s";   // So-Wolmi-do
  const island = patch(c, r, { cx: 62, cy: 54, rx: 38, ry: 32, a: 0.8, b: 1.6 });
  if (!island) return c > 96 ? "m" : "w";                                        // tidal mud east toward Inchon; the harbour channel west
  if (Math.hypot(c - HILL[0], (r - HILL[1]) * 1.2) < 8) return "h";              // Radio Hill's top
  if (Math.hypot(c - HILL[0], (r - HILL[1]) * 1.2) < 20) return speckle(c, r, 3) ? "F" : "s";   // its wooded slopes
  if (c > 70 && r > 50 && r < 76) return speckle(c, r, 3) ? "." : "T";           // the buildings by the causeway (ours)
  return speckle(c, r, 5) ? "o" : ".";
}
const grid = groundGrid(COLS, ROWS, kind);
const bunker = [];
for (const [c, r] of [[56, 44], [70, 46], [62, 58], [50, 52], [76, 56], [58, 100], [64, 106]]) bunker.push([c, r]);   // gun emplacements and dugouts (our placing)

const US = { side: 0, facing: 4 }, NK = { side: 1, facing: 1 };
const MAR = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false };
const KPA = { quality: "regular", weapon: "rifle_service", kit: "none", formation: "extended", mounted: false, prone: true };
const units = [
  unit("G Company, 3/5 Marines (first wave)", US, 200, MAR, [16, 36, 37]),
  unit("H Company, 3/5 Marines (first wave)", US, 200, MAR, [16, 54, 35]),
  unit("Pershing tanks, dozers and flame tank", US, 10, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "m26" }, [3, 46, 42]),
  unit("I Company, 3/5 Marines", US, 200, MAR, [16, 38, 46]),
  unit("North Koreans on Radio Hill", NK, 150, KPA, [12, 58, 46]),
  unit("North Korean guns in emplacements", NK, 50, { ...KPA, weapon: "at_gun", formation: "at_gun", model: "zis3" }, [4, 72, 50]),
  unit("North Koreans by the causeway", NK, 100, KPA, [12, 74, 64]),
  unit("North Koreans on So-Wolmi-do", NK, 100, KPA, [12, 54, 102]),
];
led(units, { "H Company, 3/5 Marines (first wave)": [["Lt Col Robert Taplett", "Lieutenant-Colonel"]] });

writeField({
  phases: [   // an exchange is about a minute
    { name: "Green Beach", at: 1, note: "0633: the first waves land on the rocky north-west shore, the tanks behind them." },
    { name: "The third wave", at: 6, note: "I Company and the rest come ashore (the time is our estimate).", arrive: ["I Company, 3/5 Marines"] },
  ],
  ends: { at: 91, why: "by 0800 most of the island is in Marine hands" },
  objective: { at: HILL, side: 0, name: "Radio Hill", radius: 8 },
  id: "wolmido-1950", name: "Wolmi-do, Inchon, 15 September 1950", sides: ["Marines", "North Koreans"], table: "korea-1950-53-hospitalized",
  travel: { map: "wolmido-1950", place: "Wolmi-do", within: 1, sides: ["United Nations", "North Koreans"] },
  weather: "{cond: overcast, wind: breeze, dir: W, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { bunker },
  support: [
    { name: "Naval gunfire (destroyers and cruisers)", side: 0, kind: "howitzer", tubes: 16 },
  ],
  header: [
    `Wolmi-do in Inchon harbour, 15 September 1950, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1400 m west to east and 1040 m north to`,
    "south, north at the top: the island with Radio Hill in the middle, Green Beach on its north-west face, the buildings by",
    "the causeway east to Inchon over the tidal mud, and So-Wolmi-do to the south on its own causeway.",
    "Generated by tools/maps/make_wolmido_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The garrison's 400 is the sources'; its split, the companies' strengths and the guns on call",
    "are ours.",
    "",
    "What happened, briefly: at 0633 on 15 September 1950 the 3rd Battalion, 5th Marines landed on Wolmi-do, the island guarding",
    "Inchon harbour, hours before the main landings on the evening tide. A flag flew on Radio Hill within 22 minutes, and by",
    "0800 most of the island was taken and its 400 defenders dead, wounded or captured.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

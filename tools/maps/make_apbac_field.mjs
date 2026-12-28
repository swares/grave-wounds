// Builds data/fields/apbac-1963.yaml: the ARVN 7th Division against the Viet Cong at Ap Bac in the Mekong Delta, 2 January 1963,
// on the field map at 10 m a hex. Run from this folder after editing: node make_apbac_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after the State Department's
// Foreign Relations of the United States, Wikipedia, Citizendium, The Virtual Wall, Weapons and Warfare, Cambridge University
// Press (Moyar, Triumph Forsaken) and the army's armour history quoted by Find a Grave): the Viet Cong 261st and 514th
// Battalions, about 350 men, had prepared positions along the Cong Luong canal, in a tree line running north and south from
// Tan Thoi through Ap Bac. The 7th Division came at them from the south and west across the flat paddies: Civil Guard task
// forces from the south, the 11th Regiment by helicopter in the north, a reserve by helicopter to the west at 10.20, when the
// gunners along the canal hit 14 of the 15 helicopters and by noon had shot down five; the 4th Mechanised Rifle Squadron's
// M113s, slow to cross the canals, came up in the afternoon. The Viet Cong held until dark and slipped away. The canal, the
// tree line, the hamlet and the paddies are drawn by hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField, at } from "./field_lib.mjs";

const COLS = 200, ROWS = 160;                 // 2000 m west to east, about 1390 m north to south
const CANAL = r => 110 + Math.round(wobble(r / 12, 0.4, 1.2) * 3);   // the Cong Luong canal, north to south
function kind(c, r){
  const d = c - CANAL(r);
  if (patch(c, r, { cx: 104, cy: 124, rx: 10, ry: 7 })) return speckle(c, r, 3) ? "F" : "T";   // Ap Bac hamlet, in the trees
  if (d === 16) return "w";                                                       // the canal, behind the tree line
  if (d > -14 && d < 16) return speckle(c, r, 4) ? "o" : "F";                     // the tree line along it, with the Viet Cong's foxholes
  if (r % 16 === 0) return "r";                                                   // paddy dikes
  return ".";                                                                     // the flat paddies, dry in January
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [];
for (let r = 4; r < ROWS - 4; r += 2) trench.push([CANAL(r) - 10, r]);             // the foxholes along the tree line (their places ours)

const RV = { side: 0, facing: 0 }, VC = { side: 1, facing: 3 };
const ARVN = { quality: "green", weapon: "rifle_assault", kit: "vietnam_army", formation: "extended", mounted: false };
const VIET = { quality: "veteran", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false, prone: true };
const units = [
  at("Civil Guard task force from the south", RV, 400, ARVN, 30, [70, 150], 1),
  at("11th Regiment battalion in the north", RV, 400, ARVN, 30, [70, 10], 4),
  at("The reserve, by helicopter to the west", RV, 300, ARVN, 24, [60, 100], 0),
  at("4th Mechanised Rifle Squadron (M113s)", RV, 130, { ...ARVN, weapon: "machine_gun", kit: "none", formation: "armour", vehicle: "apc" }, 8, [20, 120], 0),
  at("261st Battalion in the tree line", VC, 250, VIET, 50, [CANAL(70), 70], 3),
  at("514th Battalion's men at Ap Bac", VC, 80, VIET, 14, [CANAL(124) - 4, 124], 3),
  at("Viet Cong machine guns along the canal", VC, 20, { ...VIET, weapon: "machine_gun", formation: "mg" }, 2, [CANAL(100) - 8, 100], 3),
];
led(units, {
  "261st Battalion in the tree line": [["Vo Van Dieu", "Commander"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "Pinned in the paddies", at: 1, note: "Morning (est.): the Civil Guard from the south and the 11th Regiment in the north are pinned by fire from the tree line." },
    { name: "The reserve lands", at: 21, note: "10.20: the reserve comes in by helicopter west of Ap Bac; the gunners along the canal hit 14 of the 15 helicopters.", arrive: ["The reserve, by helicopter to the west"] },
    { name: "The M113s", at: 211, note: "Afternoon (est.): the M113s, slow across the canals, come up to rescue the men and aircrews pinned west of Ap Bac.", arrive: ["4th Mechanised Rifle Squadron (M113s)"] },
  ],
  ends: { at: 421, why: "dusk: the tree line still held; the Viet Cong slip away in the night (the length is our estimate)" },
  objective: { at: [CANAL(110) - 6, 110], side: 0, name: "the tree line at Ap Bac", radius: 12 },
  id: "apbac-1963", name: "Ap Bac, 2 January 1963", sides: ["South Vietnamese", "Viet Cong"], table: "vietnam-1965-70-hospitalized",
  travel: { map: "apbac-1963", place: "Ap Bac", within: 1, sides: ["South Vietnamese", "Viet Cong"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 1, snow: 0}}",
  grid, units, hexWorks: { trench },
  support: [
    { name: "ARVN 105-mm howitzers", side: 0, kind: "howitzer", tubes: 6 },
    { name: "Viet Cong 60-mm mortar", side: 1, kind: "mortar", tubes: 1 },
  ],
  header: [
    `Ap Bac in the Mekong Delta, 2 January 1963, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2000 m west to east and 1390 m north to south,`,
    "north at the top: the tree line running north and south with the Cong Luong canal behind it, Ap Bac hamlet in the south,",
    "and the flat paddies, dry in January, crossed by dikes everywhere else.",
    "Generated by tools/maps/make_apbac_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The Viet Cong's 350 and the 13 M113s are the sources'; the government forces' split and the",
    "guns are ours, inside the accounts' 1,400. The helicopters are not on the field: the reserve comes on where it landed.",
    "",
    "What happened, briefly: on 2 January 1963 the ARVN 7th Division, with American advisers, helicopters and M113s, attacked",
    "about 350 Viet Cong dug in along a canal at Ap Bac. The government troops were pinned in the paddies, five helicopters were",
    "shot down and the M113s came up slowly; the Viet Cong held until dark and slipped away. Three American advisers died.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

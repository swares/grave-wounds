// Builds data/fields/tewkesbury-1471.yaml: the battle of Tewkesbury, 4 May 1471, on the field map at 10 m a hex.
// Run from this folder after editing: node make_tewkesbury_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "roses-ii-research", after britishbattles.com, the
// Battlefields Trust, Historic England's battlefield report and englishmonarchs.co.uk): the Lancastrians stood
// south-west of the abbey, in country broken by ditches, hedges and "evil lanes"; Tewkesbury Park, fenced and
// wooded, lay about 400 yards to the Yorkist left, where Edward put 200 mounted spears. Somerset, on the
// Lancastrian right, came round through lanes into the gap between the Yorkist left and the park; Gloucester
// wheeled on him, the spears struck his flank, Wenlock did not move, and Somerset's men broke and fled, many
// across the meadow by the Colnbrook toward the Severn (Bloody Meadow). Drawn by hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 170;                 // 2200 m east to west, about 1470 m north to south
function kind(c, r){
  if (r < 14 && c > 110 && c < 170) return "T";                                   // Tewkesbury and the abbey, north
  if (c < 34 && r < 60) return r % 9 === 0 ? "m" : ".";                           // the meadow down to the Severn (Bloody Meadow), cut by ditches
  if (patch(c, r, { cx: 30, cy: 128, rx: 30, ry: 34, a: 0.3, b: 1.7 })) return "F";   // Tewkesbury Park, its wood
  if ((c % 30 === 0 || r % 26 === 0) && speckle(c, r, 2)) return "o";             // hedges and lanes
  if (speckle(c, r, 22)) return "o";
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

const YORK = { side: 0, facing: N }, LANC = { side: 1, facing: S };
const ARCHERS = { quality: "regular", weapon: "longbow", kit: "jack_sallet", formation: "open", mounted: false };
const BILLS = { quality: "regular", weapon: "bill", kit: "jack_sallet", formation: "close", mounted: false };
const units = [
  unit("Gloucester's archers and guns (the van)", YORK, 600, ARCHERS, [36, 70, 110]),
  unit("Gloucester's battle (the van)", YORK, 1000, BILLS, [36, 70, 114]),
  unit("Edward's archers", YORK, 500, ARCHERS, [36, 110, 110]),
  unit("Edward's battle, with Clarence", YORK, 1200, { ...BILLS, quality: "veteran" }, [36, 110, 114]),
  unit("Hastings's battle (the rear)", YORK, 1500, BILLS, [36, 150, 112]),
  unit("The 200 spears in the park", YORK, 200, { quality: "veteran", weapon: "spear", kit: "full_plate", formation: "close", mounted: true }, [8, 40, 118]),
  unit("Somerset's archers", LANC, 600, ARCHERS, [36, 66, 78]),
  unit("Somerset's battle (the right)", LANC, 1400, BILLS, [36, 66, 74]),
  unit("Wenlock's archers", LANC, 600, ARCHERS, [36, 106, 78]),
  unit("Wenlock's battle (the centre), with the Prince", LANC, 1400, BILLS, [36, 106, 74]),
  unit("Devon's archers", LANC, 500, ARCHERS, [36, 146, 78]),
  unit("Devon's battle (the left)", LANC, 1500, BILLS, [36, 146, 74]),
];
led(units, {
  "Gloucester's battle (the van)": [["Richard, Duke of Gloucester", "Duke"]],
  "Edward's battle, with Clarence": [["Edward IV", "King"], ["George, Duke of Clarence", "Duke"]],
  "Hastings's battle (the rear)": [["William, Lord Hastings", "Lord"]],
  "Somerset's battle (the right)": [["Edmund Beaufort, Duke of Somerset", "Duke"]],
  "Wenlock's battle (the centre), with the Prince": [["John, Lord Wenlock", "Lord"], ["Edward, Prince of Wales", "Prince"]],
  "Devon's battle (the left)": [["John Courtenay, Earl of Devon", "Earl"]],
});

writeField({
  phases: [   // an exchange is about a minute; the armies formed in mid-morning (britishbattles.com), the rest estimates
    { name: "The barrage", at: 1, note: "Mid-morning (est.): Gloucester halts and bombards Somerset's battle with guns and arrows; the Lancastrian guns are fewer and worse." },
    { name: "Somerset's flank attack", at: 31, note: "Somerset leads his battle round through the lanes into the gap between the Yorkist left and the park; Gloucester wheels on him and the 200 spears ride out of the park into his flank. Wenlock does not move (the time is our estimate)." },
    { name: "The rout", at: 91, note: "Somerset's battle breaks; the centre and left collapse under Edward and Hastings, and the fugitives are cut down in the meadow toward the Severn (the time is our estimate)." },
  ],
  ends: { at: 151, why: "the Lancastrian army broken and pursued to the river and the abbey (our estimate)" },
  objective: { at: [122, 70], side: 0, name: "the Lancastrian line", radius: 10 },
  id: "tewkesbury-1471", name: "Tewkesbury, 4 May 1471", sides: ["Yorkists", "Lancastrians"], table: "towton-1461-all-hits",
  travel: { map: "tewkesbury-1471", place: "Tewkesbury", within: 2, sides: ["Yorkists", "Lancastrians"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}",
  grid, units,
  header: [
    `The battle of Tewkesbury, 4 May 1471, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m east to west and 1470 m`,
    "north to south, north at the top: the town and abbey at the top, Tewkesbury Park in the south-west, the meadow",
    "toward the Severn in the north-west.",
    "Generated by tools/maps/make_tewkesbury_field.mjs: edit that file and re-run it rather than this one.",
    "The town, the park, the meadow and the hedges and lanes are drawn by hand, not traced from any map. The",
    "battles' numbers and their split between archers and bills are ours, inside the accounts' totals.",
    "",
    "What happened, briefly: three weeks after Barnet, Queen Margaret's army, trying to reach Wales, was caught",
    "by Edward IV at Tewkesbury. Bombarded by Gloucester's guns and archers, Somerset led the Lancastrian right",
    "round the Yorkist flank, into ground Edward had guarded with 200 spears in the park. Taken in front and",
    "flank, and unsupported by Wenlock, Somerset's men broke; the rest of the Lancastrian line collapsed and was",
    "cut down in the meadow by the river. Prince Edward was killed, and the Lancastrian cause with him.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

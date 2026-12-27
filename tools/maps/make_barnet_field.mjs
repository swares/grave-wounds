// Builds data/fields/barnet-1471.yaml: the battle of Barnet, Easter Sunday 14 April 1471, on the field map at 10 m a hex.
// Run from this folder after editing: node make_barnet_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "roses-ii-research", after britishbattles.com,
// historyofwar.org and the Barnet Battlefield Project): Warwick's army held a ridge across the London road half a
// mile north of Barnet, on Gladmore Heath (now Hadley Green); the ground where the armies lay was boggy. The armies
// were drawn up overlapping: Oxford's battle on the Lancastrian right outflanked Hastings on the Yorkist left, and
// Gloucester on the Yorkist right met no enemy and came uphill on Exeter's flank. Fog over the wet ground limited
// sight to a few yards. The ridge, the road, the boggy ground and the town's edge are drawn by hand, not traced.
import { N, S, wobble, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 160;                 // 2200 m east to west, about 1390 m north to south
const ROAD = r => 112 + Math.round(wobble(r / 6, 0.4, 1.2));   // the London (Great North) road, north to south
const ridge = c => 58 + wobble(c / 6, 1.3, 0.2) * 2;            // the Lancastrian ridge: high ground above this row
function kind(c, r){
  if (Math.abs(c - ROAD(r)) <= 1) return ".";
  if (r > 150 && Math.abs(c - ROAD(r)) < 14) return "T";        // the north edge of Barnet
  if (r < ridge(c) - 8) return "h";                             // the top of the ridge, Hadley Green
  if (r < ridge(c)) return "s";                                 // its forward slope
  if (c > 170 && r > ridge(c) && r < ridge(c) + 30) return "s"; // the falling ground on the east, up which Gloucester came
  if (r > 90 && r < 112 && speckle(c, r, 5)) return "m";        // the boggy ground where the armies lay
  if (speckle(c, r, 30)) return "o";                            // hedges and bushes
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]) ----------
const YORK = { side: 0, facing: N }, LANC = { side: 1, facing: S };
const ARCHERS = { quality: "regular", weapon: "longbow", kit: "jack_sallet", formation: "open", mounted: false };
const BILLS = { quality: "regular", weapon: "bill", kit: "jack_sallet", formation: "close", mounted: false };
const units = [
  // The Yorkists, south, facing north, shifted east of the Lancastrians.
  unit("Hastings's archers", YORK, 800, ARCHERS, [40, 60, 84]),
  unit("Hastings's battle (the left)", YORK, 1800, BILLS, [40, 60, 88]),
  unit("Edward's archers", YORK, 800, ARCHERS, [40, 102, 84]),
  unit("Edward's battle, with Clarence", YORK, 2000, { ...BILLS, quality: "veteran" }, [40, 102, 88]),
  unit("Gloucester's archers", YORK, 600, ARCHERS, [36, 146, 84]),
  unit("Gloucester's battle (the right)", YORK, 1500, BILLS, [36, 146, 88]),
  unit("Edward's reserve", YORK, 500, { ...BILLS, quality: "veteran" }, [16, 114, 104]),
  // The Lancastrians on the ridge, facing south, overlapping the Yorkist left.
  unit("Oxford's archers", LANC, 1000, ARCHERS, [40, 14, 62]),
  unit("Oxford's battle (the right)", LANC, 2000, BILLS, [40, 14, 58]),
  unit("Montagu's archers (the centre)", LANC, 1000, ARCHERS, [40, 56, 62]),
  unit("Montagu's battle (the centre)", LANC, 2500, BILLS, [40, 56, 58]),
  unit("Exeter's archers", LANC, 800, ARCHERS, [36, 98, 62]),
  unit("Exeter's battle (the left)", LANC, 1700, BILLS, [36, 98, 58]),
  unit("Warwick's reserve", LANC, 1000, { ...BILLS, quality: "veteran" }, [20, 66, 40]),
];
led(units, {
  "Hastings's battle (the left)": [["William, Lord Hastings", "Lord"]],
  "Edward's battle, with Clarence": [["Edward IV", "King"], ["George, Duke of Clarence", "Duke"]],
  "Gloucester's battle (the right)": [["Richard, Duke of Gloucester", "Duke"]],
  "Oxford's battle (the right)": [["John de Vere, Earl of Oxford", "Earl"]],
  "Montagu's battle (the centre)": [["John Neville, Marquess Montagu", "Marquess"]],
  "Exeter's battle (the left)": [["Henry Holland, Duke of Exeter", "Duke"]],
  "Warwick's reserve": [["Richard Neville, Earl of Warwick", "Earl"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "Into the fog", at: 1, note: "About 5 a.m.: Edward attacks in the fog before dawn. The lines overlap: Oxford outflanks Hastings, and Gloucester finds no enemy in front of him." },
    { name: "Hastings breaks", at: 41, note: "Hastings's battle breaks and flees into Barnet with Oxford's men after it; in the fog the rest of Edward's army does not see it go (the time is our estimate)." },
    { name: "Oxford's return", at: 121, note: "Oxford rallies his men and comes back behind Warwick's line; his star badge is taken for Edward's sun, his own side shoots at him, and with cries of treason his men leave the field (the time is our estimate)." },
    { name: "The Lancastrian centre breaks", at: 151, note: "Edward commits his reserve; the Lancastrian centre breaks, Montagu is killed, and Warwick is killed trying to reach his horse (the time is our estimate).", weather: { cond: "overcast" } },
  ],
  ends: { at: 181, why: "the Lancastrian army broken, about three hours after the attack began (britishbattles.com)" },
  objective: { at: [76, 52], side: 0, name: "Warwick's ridge", radius: 8 },
  id: "barnet-1471", name: "Barnet, 14 April 1471", sides: ["Yorkists", "Lancastrians"], table: "towton-1461-all-hits",
  travel: { map: "barnet-1471", place: "Barnet", within: 2, sides: ["Yorkists", "Lancastrians"] },
  weather: "{cond: fog, wind: calm, ground: {mud: 1, snow: 0}}",
  grid, units,
  header: [
    `The battle of Barnet, 14 April 1471, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m east to west and 1390 m`,
    "north to south, north at the top: Warwick's ridge on Hadley Green across the north, Barnet at the bottom.",
    "Generated by tools/maps/make_barnet_field.mjs: edit that file and re-run it rather than this one.",
    "The ridge, the road, the boggy ground and the town's edge are drawn by hand, not traced from any map.",
    "The battles' numbers and their split between archers and bills are ours, inside the accounts' totals.",
    "",
    "What happened, briefly: Edward IV, back from exile in March 1471, came out of London to meet Warwick the",
    "Kingmaker, who had restored Henry VI. The armies lay close in the dark; Warwick's guns overshot. At about",
    "5 a.m. on Easter Sunday Edward attacked in thick fog. The lines overlapped: Oxford broke Hastings and chased",
    "him into Barnet, but coming back his star badge was taken for Edward's sun and his own side turned on him.",
    "Edward's reserve broke the Lancastrian centre; Montagu and Warwick were killed.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

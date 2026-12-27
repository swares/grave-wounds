// Builds data/fields/poitiers-1356.yaml: the battle of Poitiers, 19 September 1356, on the field map at 10 m a hex.
// Run from this folder after editing: node make_poitiers_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "hundred-years-ii-research", after Wikipedia,
// historyofwar.org and britishbattles.com): the Anglo-Gascons fought on foot behind a thick thorn hedge with a
// ditch in front, split by a narrow road, among hedges and orchards, with a small rise behind hiding the horses;
// the Miosson's valley, about 100 feet deep, bounded the plateau to the south-west. The French came on in four
// waves: about 300 knights, mounted, under the marshals Clermont and Audrehem, with crossbowmen; the Dauphin's
// division of about 4,000 on foot; the Duke of Orléans's, about 3,000, which left the field; and the King's,
// about 6,000, the largest. The Captal de Buch's 160 mounted Gascons came round behind the French. The hedge,
// the road, the valley and the orchards are drawn by hand, not traced from any map.
import { N, S, wobble, patch, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 170;                 // 2200 m east to west, about 1470 m north to south
const HEDGE_ROW = 80, ROAD_COL = 110;        // the English are south of the hedge
function kind(c, r){
  const valley = r - 120 + c * 0.7;                                          // the Miosson's valley, across the south-west corner
  if (valley > 40 + wobble(c / 5, 0.2, 1.3) * 2) return Math.abs(valley - 52) < 3 ? "m" : "s";   // its slopes, the marshy stream at the bottom
  if (Math.abs(c - ROAD_COL) <= 1 && r < HEDGE_ROW) return ".";              // the road north toward Poitiers
  if (r > HEDGE_ROW + 4 && r < HEDGE_ROW + 30 && speckle(c, r, 6)) return "o";   // orchards and hedges behind the line
  if (patch(c, r, { cx: 112, cy: 128, rx: 26, ry: 9, a: 0.6, b: 1.2 })) return "h";   // the rise that hid the horses
  if (r < HEDGE_ROW && speckle(c, r, 25)) return "o";                         // odd bushes in the fields before the line
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// The hedge and its ditch along the English front, the English side first, open where the road runs through.
const hedge = [], ditch = [];
for (let c = 24; c < 200; c++){
  for (const up of [[c - 1, HEDGE_ROW - 1], [c, HEDGE_ROW - 1]]){
    if (Math.abs(c - ROAD_COL) <= 1 && Math.abs(up[0] - ROAD_COL) <= 1) continue;   // the road's gap
    hedge.push([[c, HEDGE_ROW], up]); ditch.push([[c, HEDGE_ROW], up]);
  }
}

// ---------- the armies (at is [width, first column, front row]) ----------
const EN = { side: 0, facing: N }, FR = { side: 1, facing: S };
const MAA = { quality: "veteran", weapon: "spear", kit: "transitional", formation: "close", mounted: false };
const ARCHERS = { quality: "veteran", weapon: "longbow", kit: "gambeson", formation: "open", mounted: false };
const units = [
  unit("Archers, left", EN, 1000, ARCHERS, [30, 36, 82]),
  unit("Warwick and Oxford's battle", EN, 1000, MAA, [30, 66, 84]),
  unit("The Prince's battle", EN, 1200, MAA, [30, 96, 86]),
  unit("Salisbury's battle", EN, 1000, MAA, [30, 126, 84]),
  unit("Archers, right", EN, 1000, ARCHERS, [30, 156, 82]),
  unit("The Prince's reserve", EN, 400, MAA, [10, 106, 104]),
  unit("The Captal de Buch's Gascons (round the French rear)", { side: 0, facing: 4 }, 160, { ...MAA, mounted: true }, [6, 200, 8]),
  unit("Clermont and Audrehem's mounted knights", FR, 300, { ...MAA, weapon: "sword", mounted: true }, [12, 104, 64]),
  unit("Crossbowmen", FR, 2000, { quality: "regular", weapon: "crossbow", kit: "gambeson", formation: "open", mounted: false }, [50, 84, 58]),
  unit("The Dauphin's division", FR, 4000, { ...MAA, quality: "regular" }, [50, 84, 46]),
  unit("The Duke of Orléans's division", FR, 3000, { ...MAA, quality: "regular" }, [50, 84, 30]),
  unit("King John's division", FR, 6000, { ...MAA, quality: "regular" }, [70, 74, 14]),
];
led(units, {
  "Warwick and Oxford's battle": [["Earl of Warwick", "Earl"], ["Earl of Oxford", "Earl"]],
  "The Prince's battle": [["Edward, the Black Prince", "Prince"], ["Sir John Chandos", "Knight"]],
  "Salisbury's battle": [["Earl of Salisbury", "Earl"]],
  "The Captal de Buch's Gascons (round the French rear)": [["Jean de Grailly, Captal de Buch", "Captal"]],
  "Clermont and Audrehem's mounted knights": [["Jean de Clermont", "Marshal"], ["Arnoul d'Audrehem", "Marshal"]],
  "The Dauphin's division": [["Charles, the Dauphin", "Duke"]],
  "The Duke of Orléans's division": [["Philip, Duke of Orléans", "Duke"]],
  "King John's division": [["John II", "King"], ["Sir William Douglas", "Knight"]],
});

writeField({
  phases: [   // an exchange is about a minute; the accounts give only "early morning" and about seven hours
    { name: "The marshals' charge", at: 1, note: "Early morning (est.): the marshals' mounted knights ride for the gap in the hedge, with the crossbowmen; the archers shoot them down and Salisbury beats off the rest." },
    { name: "The Dauphin's attack", at: 61, note: "The Dauphin's division comes on, on foot, and fights at the hedge until the Prince has committed nearly all his men (the time is our estimate)." },
    { name: "Orléans leaves the field", at: 181, note: "The Dauphin's division breaks; the Duke of Orléans's division leaves the field with most of its men (the time is our estimate)." },
    { name: "The King's division and the Captal", at: 241, note: "King John's division, the largest and fresh, comes on. The Prince's knights mount and break out through the hedge, and the Captal de Buch's Gascons strike the French from behind (the time is our estimate).", arrive: ["The Captal de Buch's Gascons (round the French rear)"] },
  ],
  ends: { at: 421, why: "King John surrenders; the battle lasted about seven hours (historyofwar.org)" },
  objective: { at: [ROAD_COL, HEDGE_ROW + 4], side: 1, name: "the gap in the hedge", radius: 6 },
  id: "poitiers-1356", name: "Poitiers, 19 September 1356", sides: ["Anglo-Gascons", "French"], table: "towton-1461-all-hits",
  travel: { map: "poitiers-1356", place: "Maupertuis (approximate)", within: 2, sides: ["Anglo-Gascons", "French"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}",
  grid, units, edgeWorks: { hedge, ditch },
  header: [
    `The battle of Poitiers, 19 September 1356, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m east to west`,
    "and 1470 m north to south, north (Poitiers) at the top; the Miosson's valley in the south-west corner.",
    "Generated by tools/maps/make_poitiers_field.mjs: edit that file and re-run it rather than this one.",
    "The hedge, its ditch, the road, the orchards, the rise and the valley are drawn by hand to the accounts,",
    "not traced from any map. The English split between archers and men-at-arms is ours (no source read gives",
    "it); the French divisions' numbers are historyofwar.org's.",
    "",
    "What happened, briefly: the Black Prince, heading back to Bordeaux with his plunder, was overtaken south",
    "of Poitiers by King John's much larger army. He drew up on foot behind a thick hedge. On the 19th the",
    "French came on in waves: the marshals' mounted knights were shot down, the Dauphin's division fought a",
    "long melee at the hedge and broke, and the Duke of Orléans's division left the field. When the King's",
    "division came on, the Prince's knights mounted and attacked, and the Captal de Buch's Gascons struck",
    "the French rear. The French army broke, and King John was taken with his son Philip.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

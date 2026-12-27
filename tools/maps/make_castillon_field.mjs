// Builds data/fields/castillon-1453.yaml: the battle of Castillon, 17 July 1453, on the field map at 10 m a hex.
// Run from this folder after editing: node make_castillon_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "hundred-years-ii-research", after Wikipedia,
// longbow-archers.com and britishbattles.com): Jean Bureau laid out the French camp as an artillery park, out of
// range of Castillon's guns, with up to 300 guns of all sizes behind a deep trench and an earthen wall strengthened
// with tree trunks, on a wavy line so the guns could fire along an attacker's flanks; a ditch and palisade on
// three sides and the steep bank of the Lidoire on the fourth. By Drouyn's reading the camp was about 600 m long,
// with 1,000 Breton horse about 1.5 km to the north. Talbot came on with about 1,300, his son Lisle's 3,000
// following piecemeal; after more than an hour the Bretons struck the English right and they broke. The camp's
// outline, the stream and the ground are drawn by hand to that, not traced from any map; the wavy line is not.
//
// Drawn with WEST AT THE TOP, so Talbot comes down the page from Castillon: the Lidoire on the left (south), the
// camp's rear along the bottom (east), the Bretons' side on the right (north).
import { N, S, wobble, speckle, groundGrid, stepHex, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 170;                 // 2200 m south to north (left to right), about 1470 m west to east
const CAMP = { c0: 70, c1: 130, r0: 70, r1: 110 };   // about 600 m by 400 m
const inCamp = (c, r) => c >= CAMP.c0 && c <= CAMP.c1 && r >= CAMP.r0 && r <= CAMP.r1;
const LIDOIRE = r => 60 + wobble(r / 6, 0.9, 0.3) * 1.5;   // the stream's line, south of the camp
function kind(c, r){
  const l = LIDOIRE(r);
  if (Math.abs(c - l) < 2.5) return "m";                       // the Lidoire and its wet bed
  if (c > l && c < l + 8 && r > CAMP.r0 - 10 && r < CAMP.r1 + 10) return "s";   // its steep bank on the camp side
  if (inCamp(c, r)) return ".";
  if (r < 30 && speckle(c, r, 10)) return "o";                 // vines and hedges toward the town
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// The ditch and palisade on the camp's west (top), north (right) and east (bottom) faces, the camp side first;
// the south face is the Lidoire's bank.
const ditch = [], palisade = [];
for (let r = CAMP.r0; r <= CAMP.r1; r++) for (let c = CAMP.c0; c <= CAMP.c1; c++){
  for (let d = 0; d < 6; d++){
    const [x, y] = stepHex([c, r], d);
    if (inCamp(x, y) || x < CAMP.c0) continue;                 // inside, or the stream's side
    ditch.push([[c, r], [x, y]]); palisade.push([[c, r], [x, y]]);
  }
}

// ---------- the armies (at is [width, first column, front row]); on the page "north" (facing N) is west ----------
const EN = { side: 0, facing: S }, FR = { side: 1, facing: N };
const MAA = { quality: "veteran", weapon: "poleaxe", kit: "full_plate", formation: "close", mounted: false };
const ARCHERS = { quality: "veteran", weapon: "longbow", kit: "jack_sallet", formation: "open", mounted: false };
const GUNS = { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false, guns: "smoothbore" };
const units = [
  unit("Talbot's men-at-arms", EN, 500, MAA, [20, 90, 40]),
  unit("Talbot's mounted archers, dismounted", EN, 800, ARCHERS, [40, 80, 46]),
  unit("Lisle's men", EN, 3000, { ...MAA, weapon: "bill", kit: "jack_sallet", quality: "regular" }, [60, 70, 20]),
  unit("Bureau's guns on the west face", FR, 1200, GUNS, [60, 71, 72]),
  unit("Bureau's guns on the north face", { side: 1, facing: 0 }, 900, GUNS, [20, 115, 100]),
  unit("Bureau's guns on the east face", { side: 1, facing: S }, 900, GUNS, [36, 76, 108]),
  unit("French archers and foot in the camp", FR, 3000, { quality: "regular", weapon: "crossbow", kit: "brigandine_sallet", formation: "open", mounted: false }, [36, 76, 80]),
  unit("The Breton horse", { side: 1, facing: 3 }, 1000, { ...MAA, weapon: "spear", mounted: true }, [20, 200, 60]),
];
led(units, {
  "Talbot's men-at-arms": [["John Talbot, Earl of Shrewsbury", "Earl"]],
  "Lisle's men": [["John Talbot, Viscount Lisle", "Viscount"]],
  "Bureau's guns on the west face": [["Jean Bureau", "Master of the Artillery"]],
  "French archers and foot in the camp": [["Jacques de Chabannes", "Lord"]],
  "The Breton horse": [["Peter II, Duke of Brittany", "Duke"]],
});

writeField({
  phases: [   // an exchange is about a minute; no clock times survive
    { name: "Talbot's attack", at: 1, note: "Talbot, told the French are leaving (the dust was their camp followers going), comes on against the camp with the men he has, the only Englishman mounted; the guns open (the time is our estimate)." },
    { name: "Lisle comes up", at: 21, note: "Lisle's men come up piecemeal and are thrown in as they arrive (the time is our estimate).", arrive: ["Lisle's men"] },
    { name: "The Bretons", at: 71, note: "After more than an hour the Breton horse strike the English right, and the English break (the time is our estimate).", arrive: ["The Breton horse"] },
  ],
  ends: { at: 121, why: "the English broken and Talbot killed, a little over an hour after the attack began, with the rout (our estimate)" },
  objective: { at: [100, 90], side: 0, name: "Bureau's camp", radius: 10 },
  id: "castillon-1453", name: "Castillon, 17 July 1453", sides: ["Anglo-Gascons", "French"], table: "dornach-1499-all-hits",
  travel: { map: "castillon-1453", place: "Castillon", within: 3, sides: ["Anglo-Gascons", "French"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}", up: "W",
  grid, units, edgeWorks: { ditch, palisade },
  header: [
    `The battle of Castillon, 17 July 1453, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m south to north and`,
    "1470 m west to east, with WEST AT THE TOP: Castillon up the page, the Lidoire on the left, Bureau's camp in",
    "the middle, the Bretons' side on the right.",
    "Generated by tools/maps/make_castillon_field.mjs: edit that file and re-run it rather than this one.",
    "The camp is drawn as a plain rectangle, about 600 by 400 m (Bureau's wavy line is not drawn), with its",
    "ditch and palisade on three sides and the stream's bank on the fourth; all by hand, after Drouyn's reading",
    "as reported. The split of the 300 guns between the faces and the French foot's numbers are ours.",
    "",
    "What happened, briefly: in 1453 Talbot, sent to hold Gascony, marched from Bordeaux to relieve Castillon,",
    "where Bureau had dug an artillery park with up to 300 guns. Outrunning his army, Talbot beat a French",
    "post at a priory and, told the French were withdrawing, attacked the camp with the men he had. The guns",
    "cut down the attack, and Lisle's men as they came up. After more than an hour the Breton horse fell on",
    "the English flank. Talbot, his horse killed under him, was killed with an axe; Lisle died too. It was the",
    "last battle of the Hundred Years' War.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

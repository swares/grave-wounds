// Builds data/fields/arsuf-1191.yaml: the battle of Arsuf, 7 September 1191, on the field map at 10 m a hex.
// Run from this folder after editing: node make_arsuf_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "arsuf-mansourah-research", after Wikipedia and the
// Warfare History Network): Richard's army marched south from its camp by the Rochetaillée toward Arsuf, the
// last 10 km through a plain 1.5 to 3 km wide between the wooded hills and the sea. It marched in twelve
// corps: the Templars in the van, then the Angevins and Bretons, the Poitevins with Guy of Lusignan, the
// English and Normans round the great standard on its wagon, the French, the Flemings and the barons of
// Outremer, and the Hospitallers in the rear. The foot covered the landward flank, crossbowmen in the outer
// ranks; the baggage and the resting foot marched on the seaward side. Saladin's Bedouin and Nubian foot
// came on first, then his horse archers, his right pressing the Hospitallers at the rear. The plain, the
// forest's edge and the shore are drawn by hand, not traced from any map. Numbers are round figures for play.
//
// Drawn with EAST AT THE TOP, as medieval maps were: the forest across the top, the sea along the bottom,
// north (the rear of the march) on the left and south (Arsuf, the van) on the right.
import { N, S, wobble, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 200;                 // 2200 m north to south (left to right), about 1730 m east to west
function kind(c, r){
  if (r > 186 + wobble(c / 4, 0.3, 1.1)) return "w";                                     // the sea
  if (r < 14 + wobble(c / 6, 1.7, 0.4) * 2) return "F";                                  // the edge of the forest of Arsuf
  if (r < 30 && speckle(c, r, 4)) return "o";                                            // scrub below the wooded hills
  if (c > 206 && r > 60 && r < 120 && speckle(c, r, 3)) return "o";                      // the orchards on Arsuf's northern edge
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]); on the page "north" (facing N) is east ----------
const CR = { side: 0, facing: N }, CR_SEA = { side: 0, facing: S }, AY = { side: 1, facing: S };
const KNIGHTS = { quality: "veteran", weapon: "sword", kit: "hauberk", formation: "close", mounted: true };
const CROSSBOWS = { quality: "regular", weapon: "crossbow", kit: "gambeson", formation: "open", mounted: false };
const SPEARS = { quality: "regular", weapon: "spear", kit: "gambeson", formation: "close", mounted: false };
const HORSE_ARCHERS = { quality: "veteran", weapon: "bow", kit: "leather", formation: "open", mounted: true };
const MAMLUKS = { quality: "veteran", weapon: "spear", kit: "hauberk", formation: "close", mounted: true };
const units = [
  // The column, rear (left) to van (right): knights in the middle, the foot screen to landward (above).
  unit("The Hospitallers (rearguard)", CR, 150, KNIGHTS, [12, 8, 120]),
  unit("Flemings and the barons of Outremer", CR, 100, KNIGHTS, [8, 34, 120]),
  unit("The French (Hugh of Burgundy)", CR, 200, KNIGHTS, [12, 56, 120]),
  unit("The English and Normans, with the standard", CR, 300, KNIGHTS, [14, 84, 120]),
  unit("The Poitevins (Guy of Lusignan)", CR, 100, KNIGHTS, [8, 116, 120]),
  unit("The Angevins and Bretons", CR, 150, KNIGHTS, [10, 140, 120]),
  unit("The Templars (vanguard)", CR, 200, KNIGHTS, [12, 168, 120]),
  unit("Crossbowmen, rear", CR, 1300, CROSSBOWS, [60, 6, 100]),
  unit("Crossbowmen, centre", CR, 1300, CROSSBOWS, [60, 76, 100]),
  unit("Crossbowmen, van", CR, 1300, CROSSBOWS, [60, 146, 100]),
  unit("Spearmen, rear", CR, 1700, SPEARS, [60, 6, 108]),
  unit("Spearmen, centre", CR, 1700, SPEARS, [60, 76, 108]),
  unit("Spearmen, van", CR, 1700, SPEARS, [60, 146, 108]),
  unit("Resting foot with the baggage", CR_SEA, 1000, { ...SPEARS, quality: "green" }, [80, 60, 140]),
  // Saladin's army in the plain between the column and the forest.
  unit("Bedouin and Nubian foot", AY, 2500, { quality: "regular", weapon: "bow", kit: "none", formation: "open", mounted: false }, [120, 40, 78]),
  unit("Al-Adil's Egyptian horse (against the rear)", AY, 6000, HORSE_ARCHERS, [40, 4, 66]),
  unit("Al-Afdal's Syrian horse", AY, 6000, HORSE_ARCHERS, [40, 48, 60]),
  unit("Saladin's horse archers", AY, 8000, HORSE_ARCHERS, [50, 92, 60]),
  unit("Taqi al-Din and 700 of the guard", AY, 700, MAMLUKS, [14, 160, 62]),
  unit("Saladin's mamluks", AY, 2000, MAMLUKS, [20, 110, 34]),
];
// Leaders from the accounts (heroes.field_leaders; Wikipedia; the Warfare History Network). Ranks are their titles.
led(units, {
  "The Hospitallers (rearguard)": [["Garnier de Nablus", "Master of the Hospital"]],
  "The French (Hugh of Burgundy)": [["Hugh III of Burgundy", "Duke"]],
  "The English and Normans, with the standard": [["Richard I", "King"]],
  "The Poitevins (Guy of Lusignan)": [["Guy of Lusignan", "King"]],
  "The Templars (vanguard)": [["Robert de Sablé", "Master of the Temple"]],
  "Flemings and the barons of Outremer": [["James of Avesnes", "Lord"]],
  "Al-Adil's Egyptian horse (against the rear)": [["al-Adil", "Emir"]],
  "Al-Afdal's Syrian horse": [["al-Afdal", "Prince"]],
  "Taqi al-Din and 700 of the guard": [["Taqi al-Din", "Emir"]],
  "Saladin's mamluks": [["Saladin", "Sultan"]],
});

writeField({
  phases: [   // an exchange is about a minute; the accounts give mid-morning and mid-afternoon, no clock times
    { name: "The attack on the column", at: 1, note: "Mid-morning (est.): the Bedouin and Nubian foot come on with trumpets and kettle-drums, then the horse archers; the Hospitallers at the rear are pressed from two sides. Richard holds his knights back." },
    { name: "The Hospitallers charge", at: 241, note: "About mid-afternoon (est.), as the van reaches the orchards north of Arsuf, the Hospitallers' marshal and Baldwin le Carron charge through their own foot, and the Hospitallers and the French follow." },
    { name: "Richard's charges", at: 251, note: "Richard sends in the rest at six trumpet blasts. The first charge breaks Saladin's right; he halts about 1.5 km on, reforms, breaks Taqi al-Din at the second and drives them into the woods at the third (the times are our estimates)." },
  ],
  ends: { at: 361, why: "Saladin's army is driven into the forest, by late afternoon (our estimate: the accounts give no clock times)" },
  objective: { at: [90, 120], side: 1, name: "the column", radius: 10 },   // the crusaders hold their march: Saladin attacks the column
  id: "arsuf-1191", name: "Arsuf, 7 September 1191", sides: ["Crusaders", "Saladin's army"], table: "sidon-1253-all-hits",
  travel: { map: "arsuf-1191", place: "Arsuf", within: 2, sides: ["Crusaders", "Ayyubids"] },
  weather: "{cond: fair, wind: breeze, dir: W, ground: {mud: 0, snow: 0}}", up: "E",
  grid, units,
  header: [
    `The battle of Arsuf, 7 September 1191, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m north to south`,
    "and 1730 m east to west, with EAST AT THE TOP (north on the left), as medieval maps were drawn: the",
    "forest of Arsuf across the top, the sea along the bottom, Arsuf off the right-hand edge.",
    "Generated by tools/maps/make_arsuf_field.mjs: edit that file and re-run it rather than this one.",
    "The plain, the forest's edge, the orchards and the shore are drawn by hand, not traced from any map;",
    "the deployment is our own reading of the order of march, and the numbers are round figures for play.",
    "",
    "What happened, briefly: after taking Acre, Richard marched his army down the coast toward Jaffa,",
    "harassed all the way. On 7 September, on the plain north of Arsuf, Saladin attacked the column in",
    "force, pressing the Hospitallers at the rear. Richard held his knights back while the crossbowmen",
    "kept the horse archers off. In the afternoon, as the van reached Arsuf, the Hospitallers charged",
    "without the signal, and Richard sent in the whole army after them. Three charges drove Saladin's army",
    "into the forest; James of Avesnes was killed in the pursuit. Richard marched on to Jaffa.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

// Builds data/fields/chippawa-1814.yaml: the field of Chippawa, 5 July 1814, on the field map at 10 m a
// hex. Run from this folder after editing: node make_chippawa_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: the fight was on an open, grassy, uneven plain
// between Chippawa Creek to the north and Street's Creek to the south, with the Niagara River and
// the portage road along it on the east and woods to the west (Wikipedia). Riall crossed the
// Chippawa about 15:30 and formed his line in a cleared field by the Niagara; his militia and the
// Six Nations warriors went into the woods. Porter's volunteers and Iroquois charged into the woods
// and were driven back; at 16:30 Brown sent Scott's brigade over the bridge across Street's Creek
// (WarHistory.org). The creeks, the woods and the plain are drawn by hand to that shape, not traced
// from any map, and are approximate; the creeks are drawn closer together than they lay (about two
// miles apart, by most accounts). Numbers are round figures for play, from WarHistory.org's.
import { N, S, wobble, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 160, ROWS = 200;                 // 1600 m east to west, about 1730 m north to south
const BRIDGE = c => c >= 136 && c <= 139;     // the portage road's bridges over both creeks
function kind(c, r){
  if (c >= 148 + wobble(r / 3, 0.6, 1.8)) return "w";                                     // the Niagara River
  if (r < 3 && c > 118) return "T";                                                        // the edge of Chippawa village, over the creek
  if (r >= 3 && r <= 6 + wobble(c / 4, 1.2, 0.3) * 0.5) return BRIDGE(c) ? "." : "w";     // Chippawa Creek
  if (Math.abs(r - (187 + wobble(c / 4, 0.4, 2.0) * 0.6)) <= 1) return BRIDGE(c) ? "." : "m";   // Street's Creek, wet and muddy
  if (r > 189 && c > 100) return ".";                                                      // the American camp
  if (c < 52 + wobble(r / 2, 2.3, 0.9) * 2) return "F";                                    // the woods to the west
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]) ----------
const US = { side: 0, facing: N }, GB = { side: 1, facing: S };
const LINE = { quality: "regular", weapon: "musket_smoothbore", kit: "none", formation: "close", mounted: false };
const SKIRM = { quality: "regular", weapon: "musket_smoothbore", kit: "none", formation: "open", mounted: false };
const HORSE = { quality: "regular", weapon: "saber", kit: "dragoon_helmet", formation: "close", mounted: true };
const GUNS = { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; Wikipedia, WarHistory.org). Brown, who led no one
//   unit, is not on the map; Riall is with the Royal Scots (ours). Scott is with the 9th (ours).
const units = [
  unit("Lincoln militia (in the woods)", GB, 200, { ...SKIRM, quality: "green" }, [8, 30, 92]),
  unit("Six Nations and western warriors", GB, 300, SKIRM, [10, 12, 98]),
  unit("Royal Scots (1/1st Foot)", GB, 500, { ...LINE, quality: "veteran" }, [12, 72, 70]),
  unit("100th Foot", GB, 450, { ...LINE, quality: "veteran" }, [11, 100, 70]),
  unit("8th (King's) Foot", GB, 400, { ...LINE, quality: "veteran" }, [10, 86, 80]),
  unit("Riall's guns", GB, 70, GUNS, [3, 118, 68]),
  unit("19th Light Dragoons", GB, 70, HORSE, [2, 126, 76]),
  unit("Porter's Pennsylvania volunteers", US, 300, { ...SKIRM, quality: "green" }, [10, 20, 140]),
  unit("Seneca and other Iroquois warriors", US, 300, SKIRM, [10, 34, 146]),
  unit("25th Infantry", US, 350, { ...LINE, quality: "veteran" }, [9, 58, 176]),
  unit("11th Infantry", US, 350, { ...LINE, quality: "veteran" }, [9, 76, 176]),
  unit("9th Infantry", US, 300, { ...LINE, quality: "veteran" }, [8, 94, 176]),
  unit("22nd Infantry", US, 300, { ...LINE, quality: "veteran" }, [8, 110, 176]),
  unit("Towson's guns", US, 40, GUNS, [2, 124, 178]),
  unit("21st Infantry (Ripley, too late)", US, 400, LINE, [10, 70, 196]),
];
led(units, {
  "Six Nations and western warriors": [["John Norton", "Captain"]],
  "Royal Scots (1/1st Foot)": [["Phineas Riall", "Major-General"]],
  "Porter's Pennsylvania volunteers": [["Peter B. Porter", "Brigadier-General"]],
  "25th Infantry": [["Thomas Jesup", "Major"]],
  "11th Infantry": [["John B. Campbell", "Colonel"], ["John McNeil", "Major"]],   // Wikipedia, "John B. Campbell" and "John McNeil Jr."
  "9th Infantry": [["Winfield Scott", "Brigadier-General"], ["Henry Leavenworth", "Major"]],   // Leavenworth: Wikipedia, "John McNeil Jr."
  "22nd Infantry": [["Hugh Brady", "Colonel"]],   // "Colonel Brady": Wikipedia, "John McNeil Jr."
  "Towson's guns": [["Nathan Towson", "Captain"]],
  "21st Infantry (Ripley, too late)": [["Eleazer Ripley", "Brigadier-General"]],
});

writeField({
  phases: [   // an exchange is about a minute; times from WarHistory.org, rounded; (est.) marks an estimate
    { name: "The fight in the woods", at: 1, note: "About 16:00 (est.) Porter's volunteers and warriors charge into the woods; a volley from Riall's line stops them and the militia and warriors chase them back." },
    { name: "Scott crosses Street's Creek", at: 31, note: "At 16:30 Brown orders Scott forward. His brigade crosses the bridge and deploys under the British guns; Towson's guns knock out most of them.", arrive: ["25th Infantry", "11th Infantry", "9th Infantry", "22nd Infantry", "Towson's guns"] },
    { name: "These are regulars", at: 51, note: "The lines close. Seeing the grey-clad line come on under fire, Riall reportedly said, \"Why, these are regulars\" (the time is our estimate)." },
    { name: "Volleys at a hundred yards", at: 61, note: "Scott bends his wings forward into a U; for about 25 minutes the lines exchange volleys, and Jesup's 25th threatens Riall's right from the woods (the time is our estimate)." },
    { name: "Riall withdraws", at: 86, note: "Riall orders the withdrawal; his men fall back in good order over the Chippawa bridge and take up its centre span (the time is our estimate)." },
    { name: "Ripley's 21st comes up", at: 121, note: "Ripley's 21st Infantry, sent to strike Riall's rear, arrives too late (the time is our estimate).", arrive: ["21st Infantry (Ripley, too late)"] },
    { name: "Recalled", at: 151, note: "About 18:30 Brown orders the Americans back to camp." },
  ],
  ends: { at: 151, why: "Brown recalls his men about 18:30 (WarHistory.org), from about 16:00" },
  objective: { at: [137, 187], side: 1, name: "the bridge over Street's Creek and the American camp", radius: 6 },
  id: "chippawa-1814", name: "Chippawa, 5 July 1814", sides: ["Americans", "British"], table: "war-1812-all-hits",
  travel: { map: "chippawa-1814", place: "Street's Creek", within: 2, sides: ["Americans", "British"] },
  weather: "{cond: fair, wind: calm, dir: W, ground: {mud: 0, snow: 0}}",
  grid, units,
  header: [
    `The field of Chippawa, 5 July 1814, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1600 m east to west`,
    "and 1730 m north to south, north at the top, the British coming from Chippawa Creek to the north.",
    "Generated by tools/maps/make_chippawa_field.mjs: edit that file and re-run it rather than this one.",
    "The creeks, the woods and the plain are drawn by hand to the shape the accounts give, not traced",
    "from any map; the creeks are drawn closer together than they lay. The deployment is in our own",
    "words, with round numbers for play.",
    "",
    "What happened, briefly: Brown's army crossed the Niagara on 3 July and took Fort Erie. On the",
    "4th Scott drove the British covering force back to Chippawa Creek and camped behind Street's",
    "Creek. On the 5th Riall, thinking the Americans were about 2,000 and mostly militia, crossed the",
    "Chippawa to attack. His militia and the Six Nations warriors drove Porter's volunteers and",
    "Iroquois out of the woods. Scott's brigade, drilled all spring at Buffalo and dressed in grey,",
    "crossed the bridge over Street's Creek under fire and formed line. Riall took it for militia",
    "until it stood. For about 25 minutes the lines traded volleys at a hundred yards; Scott bent his",
    "wings forward, Jesup's 25th threatened the British right, and Riall withdrew in good order over",
    "the Chippawa. The guns: Towson's three with Scott; Riall's three 6-pounders, two 24-pounders",
    "and a howitzer.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

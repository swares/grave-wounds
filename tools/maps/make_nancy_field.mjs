// Builds data/fields/nancy-1477.yaml: the battle of Nancy, 5 January 1477, on the field map at 10 m a hex.
// Run from this folder after editing: node make_nancy_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "swiss-ii-research", after Wikipedia, the Historical
// Dictionary of Switzerland and WarHistory.org): Charles drew up south of Nancy, between the Meurthe and the wood of
// Saurupt, on a heavily wooded slope behind a stream at the narrowest part of the valley, his guns covering the road.
// René's vanguard came on along the river; his main body, the Gewalthut, marched about two hours round the left over
// wooded, snow-covered slopes out of sight and across frozen streams, came out a little behind the Burgundian right
// and, soon after midday, charged downhill when the horns sounded three times; 800 handgunners stayed in reserve.
// The valley, the stream, the woods and the river are drawn by hand, not traced from any map.
import { N, S, wobble, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 180;                 // 2200 m east to west, about 1560 m north to south
const STREAM = c => 84 + Math.round(wobble(c / 7, 0.5, 1.6) * 2);   // the stream before the Burgundian line
function kind(c, r){
  if (c > 200 + wobble(r / 6, 0.3, 1.1)) return "w";                            // the Meurthe, along the east side
  if (c > 194) return "m";                                                       // its wet meadows
  if (Math.abs(r - STREAM(c)) < 1) return "m";                                   // the stream, frozen
  if (c < 60 + wobble(r / 6, 1.7, 0.2) * 3) return r < 40 ? "F" : (speckle(c, r, 2) ? "F" : "s");   // the wood of Saurupt and the wooded slopes to the west
  if (r < STREAM(c) && r > STREAM(c) - 20 && c < 120) return speckle(c, r, 3) ? "F" : "s";   // the wooded slope the Burgundians stood on
  if (r < STREAM(c) && r > STREAM(c) - 14) return "s";
  return speckle(c, r, 24) ? "o" : ".";
}
const grid = groundGrid(COLS, ROWS, kind);

const AL = { side: 0, facing: N }, BU = { side: 1, facing: S };
const PIKES = { quality: "veteran", weapon: "pike", kit: "brigandine_sallet", formation: "close", mounted: false };
const HALBERDS = { quality: "veteran", weapon: "halberd", kit: "jack_sallet", formation: "close", mounted: false };
const HORSE = { quality: "veteran", weapon: "spear", kit: "full_plate", formation: "close", mounted: true };
const units = [
  unit("The vanguard, by the river", AL, 7000, PIKES, [50, 130, 110]),
  unit("René's horse", AL, 2000, HORSE, [20, 172, 116]),
  unit("The Gewalthut (round the left)", { side: 0, facing: 0 }, 8000, HALBERDS, [40, 30, 62]),
  unit("The handgunners (the reserve)", AL, 800, { quality: "regular", weapon: "handgun", kit: "jack_sallet", formation: "open", mounted: false }, [20, 120, 140]),
  unit("Charles's guns", BU, 300, { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false, guns: "smoothbore" }, [15, 120, 80]),
  unit("Burgundian foot", BU, 2500, { ...PIKES, quality: "regular" }, [50, 80, 78]),
  unit("Burgundian archers", BU, 800, { quality: "veteran", weapon: "longbow", kit: "jack_sallet", formation: "open", mounted: false }, [30, 136, 80]),
  unit("Burgundian horse, right", BU, 600, HORSE, [14, 64, 74]),
  unit("Burgundian horse, left", BU, 600, HORSE, [14, 170, 78]),
  unit("Charles and his guard", BU, 300, HORSE, [8, 110, 60]),
];
led(units, {
  "René's horse": [["René II, Duke of Lorraine", "Duke"]],
  "Charles and his guard": [["Charles the Bold", "Duke"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The vanguard", at: 1, note: "Morning (est.): René's vanguard comes up the valley along the river, in the snow, toward the guns; the Gewalthut has gone off round the left through the woods." },
    { name: "The horns", at: 121, note: "Soon after midday the horns sound three times and the Gewalthut charges downhill out of the woods behind the Burgundian right; the guns cannot be brought round to bear.", arrive: ["The Gewalthut (round the left)"] },
    { name: "The rout", at: 151, note: "Charles moves men from his left to stop the Gewalthut, the vanguard comes on, and the Burgundian army breaks toward Nancy; Charles is cut down by a halberdier (the time is our estimate)." },
  ],
  ends: { at: 211, why: "the Burgundian army broken and pursued, in the early afternoon (our estimate)" },
  objective: { at: [104, 74], side: 0, name: "the Burgundian line", radius: 10 },
  id: "nancy-1477", name: "Nancy, 5 January 1477", sides: ["Lorraine and the Swiss", "Burgundians"], table: "dornach-1499-all-hits",
  travel: { map: "nancy-1477", place: "Nancy", within: 3, sides: ["Lorraine and the Swiss", "Burgundians"] },
  weather: "{cond: snow, wind: breeze, dir: N, ground: {mud: 0, snow: 1}}",
  grid, units,
  header: [
    `The battle of Nancy, 5 January 1477, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m east to west and 1560 m north`,
    "to south, north (Nancy) at the top: the Burgundian line on the wooded slope behind the stream, the wood of",
    "Saurupt and the wooded slopes on the west, the Meurthe on the east.",
    "Generated by tools/maps/make_nancy_field.mjs: edit that file and re-run it rather than this one.",
    "All of the ground is drawn by hand, not traced from any map. The divisions' numbers are ours inside the",
    "accounts' totals; the 800 handgunners are Wikipedia's.",
    "",
    "What happened, briefly: Charles the Bold besieged Nancy, retaken by René of Lorraine, from October 1476.",
    "René came to relieve it in January with his Lorrainers and the Swiss. Charles stood south of the town behind",
    "a stream, his guns covering the road. While the vanguard came up the valley, the Swiss main body marched two",
    "hours round through the snowy woods and fell on the Burgundian flank and rear. The Burgundian army broke and",
    "Charles was killed; his body was found two days later.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

// Builds data/fields/murten-1476.yaml: the battle of Murten (Morat), 22 June 1476, on the field map at 10 m a hex.
// Run from this folder after editing: node make_murten_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "swiss-ii-research", after the Swiss National
// Museum's blog, the Region of Fribourg's battlefield panels, EBSCO and the Historical Dictionary of Switzerland):
// Charles besieged Murten and put up a line facing the expected relief, the "Grünhag" (green hedge), a palisade
// with his guns behind it, on the ridge by Salvenach. On 22 June, a feast day on which he expected no fight, the
// Confederates came out of the woods from Ulmiz in the rain, in three columns, the vanguard under Hallwyl first,
// stormed the Grünhag and fell on the camp; the Murten garrison sallied; Romont's Savoyards got away round the lake;
// hundreds drowned in it. The ridge, the woods, the hedge, the camp, the town and the lake shore are drawn by hand,
// not traced from any map.
//
// Drawn with EAST AT THE TOP, so the Swiss come down the page from the woods: north (the lake) is on the left, Murten
// in the bottom-left corner.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 180;                 // 2200 m north to south (left to right), about 1560 m east to west
const HEDGE = c => 62 + Math.round(wobble(c / 8, 0.6, 1.4) * 2);   // the Grünhag's line across the ridge
function kind(c, r){
  if (c + (ROWS - r) * 0.6 < 40) return "w";                                    // Lake Murten, bottom-left
  if (c < 46 && r > 150) return "T";                                            // Murten, by the lake
  if (r < 26 + wobble(c / 6, 1.1, 0.3) * 3) return "F";                         // the woods the Swiss came out of
  if (r > HEDGE(c) - 6 && r < HEDGE(c) + 10) return "h";                        // the ridge the hedge ran along
  if (patch(c, r, { cx: 150, cy: 126, rx: 16, ry: 10, a: 0.7, b: 1.9 })) return "h";   // the hill with Charles's camp
  if (speckle(c, r, 18)) return "o";
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// The Grünhag, "the green hedge": drawn as a hedge and ditch along the ridge, the Burgundian side first. It was
// poorly manned and quickly overrun (Historical Dictionary of Switzerland); as a palisade (no crossing, breach 12)
// the Swiss stalled against it in self-play (project doc "medieval-2-mismatch-study").
const hedge = [], ditch = [];
for (let c = 50; c < 210; c++){
  const r = HEDGE(c), up = HEDGE(c - 1) === r ? [[c - 1, r - 1], [c, r - 1]] : [[c, r - 1]];
  for (const u of up){ hedge.push([[c, r], u]); ditch.push([[c, r], u]); }
}

const SW = { side: 0, facing: S }, BU = { side: 1, facing: N };
const PIKES = { quality: "veteran", weapon: "pike", kit: "brigandine_sallet", formation: "close", mounted: false };
const HALBERDS = { quality: "veteran", weapon: "halberd", kit: "jack_sallet", formation: "close", mounted: false };
const HORSE = { quality: "veteran", weapon: "spear", kit: "full_plate", formation: "close", mounted: true };
const units = [
  unit("Hallwyl's vanguard (pikes and halberds)", SW, 5000, PIKES, [50, 90, 40]),
  unit("The knights with the vanguard (Lorraine, Alsace)", SW, 1500, HORSE, [24, 150, 36]),
  unit("The main body (Waldmann)", SW, 11000, HALBERDS, [80, 70, 30]),
  unit("Hertenstein's rearguard", SW, 6500, PIKES, [60, 80, 8]),
  unit("Bubenberg's garrison of Murten (the sally)", { side: 0, facing: N }, 1500, { ...HALBERDS, quality: "regular" }, [12, 40, 172]),
  unit("Guns behind the Grünhag", BU, 400, { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false, guns: "smoothbore" }, [20, 100, 66]),
  unit("English archers at the Grünhag", BU, 1200, { quality: "veteran", weapon: "longbow", kit: "jack_sallet", formation: "open", mounted: false }, [40, 60, 68]),
  unit("The Grünhag's guard", BU, 1500, { quality: "regular", weapon: "pike", kit: "brigandine_sallet", formation: "close", mounted: false }, [40, 140, 68]),
  unit("Burgundian men-at-arms", BU, 2000, HORSE, [30, 110, 100]),
  unit("Lombard foot in the camps", BU, 4000, { quality: "regular", weapon: "pike", kit: "brigandine_sallet", formation: "close", mounted: false }, [50, 40, 116]),
  unit("Charles and his guard", BU, 1500, { ...HORSE, quality: "veteran" }, [16, 142, 124]),
  unit("Romont's Savoyards (south of the town)", BU, 3000, { quality: "regular", weapon: "pike", kit: "jack_sallet", formation: "close", mounted: false }, [40, 160, 160]),
];
led(units, {
  "Hallwyl's vanguard (pikes and halberds)": [["Hans von Hallwyl", "Captain"]],
  "The knights with the vanguard (Lorraine, Alsace)": [["René II, Duke of Lorraine", "Duke"]],
  "The main body (Waldmann)": [["Hans Waldmann", "Captain"]],
  "Hertenstein's rearguard": [["Kaspar von Hertenstein", "Captain"]],
  "Bubenberg's garrison of Murten (the sally)": [["Adrian von Bubenberg", "Captain"]],
  "Charles and his guard": [["Charles the Bold", "Duke"]],
  "Romont's Savoyards (south of the town)": [["Jacques of Savoy, Count of Romont", "Count"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The Grünhag", at: 1, note: "About noon (est.; the Swiss knelt to pray at noon by one tradition): the Swiss vanguard comes out of the woods in the rain and goes for the Grünhag, under the guns and the archers." },
    { name: "The camp", at: 41, note: "The vanguard and the main body break the Grünhag and fall on the camp before the Burgundians can form; Charles is still arming (the time is our estimate).", arrive: ["Burgundian men-at-arms", "Lombard foot in the camps", "Charles and his guard"] },
    { name: "The sally", at: 61, note: "Bubenberg's garrison sallies from Murten; Romont's Savoyards make off round the lake (the time is our estimate).", arrive: ["Bubenberg's garrison of Murten (the sally)"] },
  ],
  ends: { at: 241, why: "the Burgundians broken and driven into the lake, by afternoon (our estimate)" },
  objective: { at: [150, 126], side: 0, name: "Charles's camp", radius: 10 },
  id: "murten-1476", name: "Murten, 22 June 1476", sides: ["Confederates", "Burgundians"], table: "dornach-1499-all-hits",
  travel: { map: "murten-1476", place: "Murten", within: 3, sides: ["Confederates", "Burgundians"] },
  weather: "{cond: rain, wind: breeze, dir: W, ground: {mud: 1, snow: 0}}", up: "E",
  grid, units, edgeWorks: { hedge, ditch },
  header: [
    `The battle of Murten (Morat), 22 June 1476, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m north to south and 1560 m`,
    "east to west, with EAST AT THE TOP: the woods the Swiss came out of across the top, the Grünhag on the ridge below",
    "them, Charles's camp on its hill, Lake Murten and the town in the bottom-left corner.",
    "Generated by tools/maps/make_murten_field.mjs: edit that file and re-run it rather than this one.",
    "All of the ground is drawn by hand, not traced from any map. The Swiss columns' numbers are the Swiss National",
    "Museum's; the Burgundian corps' numbers are ours inside the accounts' 12,000 to 20,000.",
    "",
    "What happened, briefly: beaten at Grandson in March 1476, Charles the Bold raised a new army and besieged",
    "Murten, held for Bern by Adrian von Bubenberg. He faced the expected relief with a palisade, the Grünhag, and",
    "his guns. On 22 June, a feast day, in the rain, the Confederates came out of the woods, stormed the Grünhag",
    "and fell on the camp before the Burgundians could arm. The garrison sallied; the Burgundians broke, and",
    "hundreds drowned in the lake. About 10,000 Burgundians died, and fewer than 600 Swiss.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

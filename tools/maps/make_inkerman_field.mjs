// Builds data/fields/inkerman-1854.yaml: the field of Inkerman, 5 November 1854, on the field map at 10 m
// a hex. Run from this folder after editing: node make_inkerman_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: the British 2nd Division held Home Ridge, where the
// post road climbed from the Inkerman bridge over the Tchernaya; the road was blocked by a wall, the
// Barrier. A quarter of a mile north and a little east, on the eastern face of Fore Ridge above the
// Tchernaya, stood the empty Sandbag Battery. Shell Hill, where the Russians put their heavy guns, lay
// about three-quarters of a mile north and a little west, with the deep Careenage Ravine on the west
// (britishbattles.com; Warfare History Network). The hillsides were slippery with mud and the morning
// foggy. The ridges, ravines and battery are drawn by hand to that shape, not traced from any map, and
// are approximate; the brushwood is ours. Numbers are round figures for play.
import { N, S, wobble, patch, speckle, stepHex, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 200, ROWS = 160;                 // 2000 m east to west, about 1390 m north to south
const HOME = { cx: 95, cy: 136, rx: 60, ry: 12, a: 0.4, b: 1.2 };     // Home Ridge, the 2nd Division's camp
const FORE = { cx: 140, cy: 100, rx: 22, ry: 9, a: 1.9, b: 0.6 };     // Fore Ridge, with the Sandbag Battery on its eastern face
const SHELL = { cx: 60, cy: 18, rx: 34, ry: 12, a: 0.8, b: 2.2 };     // Shell Hill, the Russian guns
const ROAD = r => 98 + wobble(r / 6, 0.3, 1.5);                        // the post road, from the Inkerman bridge up to Home Ridge
function kind(c, r){
  if (Math.abs(c - (16 + wobble(r / 5, 1.0, 0.4) * 2)) <= 3) return "s";   // the Careenage Ravine's steep sides
  if (c > 186 + wobble(r / 4, 2.1, 0.9)) return "s";                       // the slopes down to the Tchernaya
  if (patch(c, r, HOME) || patch(c, r, FORE) || patch(c, r, SHELL)) return "h";
  if (Math.abs(c - ROAD(r)) > 2 && r > 40 && r < 120 && Math.abs(c - 104) < 10) return "s";   // the Quarry Ravine beside the road, below the Barrier
  if (speckle(c, r, 3)) return "o";                                       // brushwood (our reading)
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// The Barrier: a wall across the post road below Home Ridge (high side south). The Sandbag Battery: an
// earth parapet open at the back, facing north-east over the Tchernaya.
const BARRIER = 118;
const wall = [], bank = [];
for (let c = 96; c <= 101; c++) for (const d of [1, 2]) wall.push([[c, BARRIER + 1], stepHex([c, BARRIER + 1], d)]);   // its north-east and north-west sides
for (let c = 146; c <= 151; c++) for (const d of [1, 2]) bank.push([[c, 98], stepHex([c, 98], d)]);
bank.push([[151, 98], stepHex([151, 98], 0)]);                                                                    // and its east end

// ---------- the armies (at is [width, first column, front row]) ----------
const GB = { side: 0, facing: N }, RU = { side: 1, facing: S };
const LINE = { quality: "veteran", weapon: "rifle_musket", kit: "none", formation: "close", mounted: false };
const RUSS = { quality: "regular", weapon: "musket_smoothbore", kit: "none", formation: "close", mounted: false };
const GUNS = { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; britishbattles.com). Raglan, Menshikov and Dannenberg,
//   who led no one unit, are not on the map.
const units = [
  unit("2nd Division pickets", GB, 300, { ...LINE, formation: "open" }, [20, 80, 92]),
  unit("Adams's brigade (41st and 49th)", GB, 700, LINE, [12, 140, 100]),
  unit("30th, 55th and 95th (Pennefather)", GB, 1400, LINE, [30, 70, 125]),
  unit("47th Foot", GB, 400, LINE, [8, 40, 122]),
  unit("2nd Division guns", GB, 120, GUNS, [6, 92, 142]),
  unit("Buller's brigade (77th and 88th)", GB, 700, LINE, [14, 30, 150]),
  unit("The Guards Brigade", GB, 1350, LINE, [25, 120, 156]),
  unit("Cathcart's 4th Division", GB, 2000, LINE, [30, 150, 150]),
  unit("The two 18-pounders", GB, 40, { ...GUNS, quality: "veteran" }, [1, 100, 134]),
  unit("Bosquet's French (Zouaves and line)", GB, 5000, { ...LINE, quality: "veteran" }, [30, 120, 136]),
  unit("Soimonov's first line", RU, 6000, RUSS, [30, 36, 44]),
  unit("Soimonov's reserve (behind Shell Hill)", RU, 9000, RUSS, [40, 30, 8]),
  unit("Russian guns on Shell Hill", RU, 220, GUNS, [11, 55, 24]),
  unit("Pavlov's column", RU, 15000, RUSS, [40, 130, 30]),
];
led(units, {
  "Adams's brigade (41st and 49th)": [["Henry Adams", "Brigadier"]],
  "30th, 55th and 95th (Pennefather)": [["John Pennefather", "Brigadier"]],
  "Buller's brigade (77th and 88th)": [["George Buller", "Brigadier"]],
  "Cathcart's 4th Division": [["George Cathcart", "Lieutenant-General"]],
  "Bosquet's French (Zouaves and line)": [["Pierre Bosquet", "General of Division"]],
  "Soimonov's first line": [["Fyodor Soimonov", "Lieutenant-General"]],
  "Pavlov's column": [["Pavlov", "Lieutenant-General"]],
});

writeField({
  phases: [   // an exchange is about a minute; times from Warfare History Network and the 1911 Britannica (as quoted), rounded; (est.) marks an estimate
    { name: "Soimonov attacks in the fog", at: 1, note: "About 06:00 Soimonov pushes along the ridge without waiting for Pavlov, in battalion columns behind a few hundred skirmishers. Pennefather sends the whole 2nd Division forward to meet him." },
    { name: "Buller's counter-charge", at: 31, note: "Buller's 77th and 88th come in on the flank; the 49th's volley and their charge drive back the column. Soimonov is killed (the time is our estimate).", arrive: ["Buller's brigade (77th and 88th)"] },
    { name: "Soimonov falls back", at: 121, note: "By 08:00 Soimonov's column, disorganised, falls back to Shell Hill. Raglan, on Home Ridge since 07:30, has ordered up the Guards and the 4th Division.", arrive: ["The Guards Brigade"] },
    { name: "Pavlov's column", at: 151, note: "About 08:30 Pavlov's column, two hours late at the Inkerman bridge, comes up the post road and takes the Sandbag Battery; the Guards retake it, and it changes hands again and again.", arrive: ["Pavlov's column"] },
    { name: "Cathcart", at: 181, note: "Cathcart's 4th Division comes into the line; he leads a flank attack and is killed when the Russians take him in the rear from the crest (the time is our estimate).", arrive: ["Cathcart's 4th Division"] },
    { name: "The 18-pounders", at: 211, note: "About 09:30 two 18-pounders, manhandled up from the siege park, go into action on Home Ridge and begin to silence the guns on Shell Hill.", arrive: ["The two 18-pounders"] },
    { name: "The French come up", at: 241, note: "Bosquet's French, Zouaves and line, come in on the Russian flank and relieve the Guards (the time is our estimate).", arrive: ["Bosquet's French (Zouaves and line)"] },
    { name: "Dannenberg orders the retreat", at: 361, note: "About noon Dannenberg orders the retreat, and the Russian infantry begin to disengage." },
  ],
  ends: { at: 481, why: "the Russians have disengaged everywhere and firing stops about 14:00 (Warfare History Network), from about 06:00" },
  objective: { at: [92, 134], side: 1, name: "Home Ridge", radius: 8 },
  id: "inkerman-1854", name: "Inkerman, 5 November 1854", sides: ["British and French", "Russians"], table: "crimea-1854-56-all-hits",
  travel: { map: "inkerman-1854", place: "Home Ridge", within: 2, sides: ["Allies", "Russians"] },
  weather: "{cond: fog, wind: calm, dir: N, ground: {mud: 1, snow: 0}}",
  grid, units, edgeWorks: { wall, bank },
  header: [
    `The field of Inkerman, 5 November 1854, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2000 m east to`,
    "west and 1390 m north to south, north at the top, the Russians coming from the north.",
    "Generated by tools/maps/make_inkerman_field.mjs: edit that file and re-run it rather than this one.",
    "The ridges, the ravines, the Barrier and the Sandbag Battery are drawn by hand to the shape the",
    "accounts give, not traced from any map; the brushwood is ours. The deployment is in our own",
    "words, with round numbers for play.",
    "",
    "What happened, briefly: before dawn on a Sunday, in fog, two Russian columns set out to break",
    "the British right on the Inkerman ridge: Soimonov's from Sevastopol and Pavlov's across the",
    "Tchernaya. Soimonov attacked alone and was beaten back by the 2nd Division and Buller's brigade,",
    "and killed. Pavlov, late at the bridge, came up the post road; the Sandbag Battery and the",
    "Barrier were taken and retaken in a soldiers' battle of small parties in the fog. The Guards and",
    "Cathcart's division came up and Cathcart was killed. Two 18-pounders brought up from the siege",
    "park began to silence the Russian guns on Shell Hill, and Bosquet's French came in on the flank.",
    "About noon Dannenberg ordered the retreat. The guns: twelve with the 2nd Division and the two",
    "18-pounders; 22 Russian 12-pounders on Shell Hill (round figures).",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

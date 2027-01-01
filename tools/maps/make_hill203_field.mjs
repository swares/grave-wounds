// Builds data/fields/hill203-1904.yaml (the Japanese 7th Division's final assault on 203 Metre Hill, Port Arthur, 5 December
// 1904) and data/fields/hill203-nov30-1904.yaml (the assault of 30 November, when the summit was broken into and retaken), on
// the field map at 10 m a hex, the same ground for both. Run from this folder after editing: node make_hill203_field.mjs
// (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "port-arthur-research"): B. W. Norregaard, The Great
// Siege (1906), ch. XX; N. A. Tretyakov, My Experiences at Nan Shan and Port Arthur (trans. 1911), ch. IX-XII. The hill
// was a redoubt "with two keeps, completely surrounded by wire entanglements", with two upper breastworks, a lower
// circular trench and bomb-proofs of rails and iron plate under earth and stone; the Japanese saps from the west and north
// had come half-way up and the left-flank saps nearly to the lower wire; the 11-inch howitzers had levelled the double
// rows of trenches. On 5 December the 7th Division held the crest by about 14:00 (Tretyakov; Wikipedia, as quoted, has
// the hill overrun at 10:30); counter-attacks failed and the Russians retreated about midnight.
//
// Drawn with SOUTH AT THE TOP (the harbour's side), so the Japanese come up the page from the north: the two keeps on
// the crest across the top, the slopes and the gorges, the wire, and the Japanese saps from the bottom edge.
import { N, S, speckle, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 110, ROWS = 100;                // 1100 m east to west, 1000 m north to south (ours)
const EAST_KEEP = [64, 22], WEST_KEEP = [42, 28];   // the two keeps (their places and the 230 m between them ours)
const crest = (c, r) => patch(c, r, { cx: 53, cy: 25, rx: 24, ry: 11, a: 0.4, b: 1.2 });
const upper = (c, r) => patch(c, r, { cx: 53, cy: 28, rx: 38, ry: 24, a: 1.1, b: 0.3 });
const gorge = (c, r) => Math.abs(c - (14 + Math.round(wobble(r / 6, 0.2, 1.5) * 2))) <= 2 || Math.abs(c - (96 + Math.round(wobble(r / 6, 1.7, 0.6) * 2))) <= 2;
function kind(c, r){
  if (crest(c, r)) return speckle(c, r, 3) ? "x" : "h";                   // the crest, shell-torn by the 11-inch howitzers
  if (gorge(c, r) && r > 30) return "r";                                   // the deep, narrow gorges either side (Norregaard p. 248)
  if (upper(c, r)) return speckle(c, r, 4) ? "x" : "s";                    // the steep upper slopes
  return speckle(c, r, 5) ? "r" : "s";                                     // the lower slopes, rock and earth
}
const grid = groundGrid(COLS, ROWS, kind);

// Works: the two keeps' breastworks (bunker: rails and iron plate under earth and stone), the lower circular trench round
// the crest, the belt of wire round the hill and its lower line, and the Japanese saps up from the north and west.
const bunker = [], trench = [], wire = [], cellar = [];
for (const [kc, kr] of [EAST_KEEP, WEST_KEEP]) for (let dc = -4; dc <= 4; dc++) for (let dr = -1; dr <= 1; dr++) bunker.push([kc + dc, kr + dr]);
for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++){
  const ring = (rx, ry) => { const e = ((c - 53) / rx) ** 2 + ((r - 28) / ry) ** 2; return e >= 1 && e < 1.09 };
  if (ring(28, 14)) trench.push([c, r]);                                 // the lower circular trench (levelled, Norregaard: hexes ours)
  else if (ring(33, 18) && c % 4) wire.push([c, r]);                     // the belt of wire round the hill
  else if (ring(41, 26) && c % 3) wire.push([c, r]);                     // its lower line
}
const keepSet = new Set(bunker.map(h => h.join(",")));
for (const [kc, kr] of [EAST_KEEP, WEST_KEEP]) for (let dc = -3; dc <= 3; dc += 3) if (!keepSet.has(`${kc + dc},${kr - 3}`)) cellar.push([kc + dc, kr - 3]);   // reserve bomb-proofs behind the keeps
for (let r = 60; r < ROWS; r++) for (const c0 of [36, 54, 72]) trench.push([c0 + Math.round(wobble(r / 4, c0, 0.5)), r]);   // three saps from the north (ours)
for (let c = 0; c < 22; c++) trench.push([c, 52 + Math.round(wobble(c / 4, 0.9, 0.2))]);                                    // and one from the west

const JP = { side: 0, facing: N }, RU = { side: 1, facing: S };   // N is up the page
const STORM = { quality: "regular", weapon: "rifle_service", kit: "none", formation: "extended", mounted: false };
const BOMB = { quality: "veteran", weapon: "hand_grenade", kit: "none", formation: "extended", mounted: false };
const HOLD = { quality: "regular", weapon: "rifle_service", kit: "none", formation: "extended", mounted: false, prone: true };
const MG = { quality: "regular", weapon: "machine_gun", kit: "none", formation: "mg", mounted: false, prone: true };
const RESERVE = { ...HOLD, prone: false };
const keeps = () => [   // the garrison in the keeps, the same on both days (strengths ours)
  unit("Riflemen in the east keep (5th East Siberian Rifles)", RU, 300, HOLD, [15, 57, EAST_KEEP[1]]),
  unit("Riflemen in the west keep (5th East Siberian Rifles)", RU, 300, HOLD, [15, 35, WEST_KEEP[1]]),
  unit("Machine guns in the keeps", RU, 16, MG, [4, 51, 26]),
];
const SUPPORT = (who) => [
  { name: "The 11-inch howitzers", side: 0, kind: "howitzer", tubes: 6 },
  { name: "Japanese field guns", side: 0, kind: "field", tubes: 12 },
  { name: who, side: 1, kind: "field", tubes: 6 },
];
const ABOUT = [
  "Generated by tools/maps/make_hill203_field.mjs: edit that file and re-run it rather than this one.",
  "All of it is drawn by hand: the crest and its two keeps across the top (SOUTH AT THE TOP, the harbour's side), the",
  "slopes, the gorges either side, the wire and the Japanese saps from the bottom edge.",
];
function write(spec, header){
  writeField({
    ...spec, objective: { at: [53, 25], side: 0, name: "the crest of 203 Metre Hill", radius: 12 },
    sides: ["Japanese", "Russians"], table: "port-arthur-1904-wounds",
    travel: { map: "port-arthur-1904", place: "203 Metre Hill", within: 1, sides: ["Japanese", "Russians"] },
    weather: "{cond: fair, wind: breeze, dir: N, light: day, ground: {mud: 0, snow: 0}}", up: "S",
    grid, hexWorks: { trench, wire, bunker, cellar },
    header: [`${spec.name}, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1100 m east to west and 1000 m north to south.`, ...ABOUT, ...header],
  });
}

// 5 December: the final assault.
const dec5 = [
  unit("7th Division, storming column from the west saps", JP, 800, STORM, [20, 12, 54]),
  unit("7th Division, storming column from the north saps", JP, 1000, STORM, [26, 40, 62]),
  unit("Bombing parties with the storming columns", JP, 120, BOMB, [10, 50, 57]),
  unit("7th Division, supports in the parallels", JP, 1500, STORM, [34, 36, 84]),
  // The division went in "in steadily-increasing numbers until the whole division was engaged" (Norregaard p. 252):
  // two more waves from the saps, their strengths and times ours (asked and answered, 1 January 2027).
  unit("7th Division, second wave from the saps", JP, 1500, STORM, [16, 16, 68]),
  unit("7th Division, third wave from the saps", JP, 1500, STORM, [30, 74, 80]),
  ...keeps(),
  unit("Sailors' company (reserve)", RU, 150, RESERVE, [10, 74, 12]),
  unit("Companies of the 14th and 27th Regiments (reserve)", RU, 300, RESERVE, [20, 30, 16]),
  unit("9th Company, 5th East Siberian Rifles (coming up)", RU, 138, RESERVE, [12, 46, 8]),
];
led(dec5, { "9th Company, 5th East Siberian Rifles (coming up)": [["Nikolai Tretyakov", "Colonel"]] });
write({
  id: "hill203-1904", name: "203 Metre Hill, Port Arthur, 5 December 1904", units: dec5,
  phases: [   // an exchange is about a minute; times from Tretyakov unless marked; (est.) marks an estimate
    { name: "The assault", at: 1, note: "Morning (est.): after the 11-inch howitzers' fire the 7th Division's columns go up from the saps and parallels." },
    { name: "The second wave", at: 91, note: "More of the 7th Division go up from the saps, sent forward 'in steadily-increasing numbers until the whole division was engaged' (Norregaard; the time and strength are ours).", arrive: ["7th Division, second wave from the saps"] },
    { name: "The 9th Company comes up", at: 121, note: "The 9th Company, 102 rank and file with 36 Medical Corps men, reaches the hill (the time is our estimate).", arrive: ["9th Company, 5th East Siberian Rifles (coming up)"] },
    { name: "The third wave", at: 181, note: "The rest of the division goes up (the time and strength are ours).", arrive: ["7th Division, third wave from the saps"] },
    { name: "The crest taken", at: 241, note: "About 14:00 the Japanese hold the crest; counter-attacks led by Saifoolin, Pokrovski and Irman fail (Tretyakov). Wikipedia, as quoted, has the hill overrun at 10:30." },
  ],
  ends: { at: 301, why: "the crest held by the Japanese by about 14:00 and the counter-attacks beaten off (Tretyakov); from about 10:00 (est.)" },
  support: SUPPORT("Russian batteries (Taiyangkou, Itzeshan, Antzeshan)"),
}, [
  "The 9th Company's strength (102 rank and file, 36 Medical Corps men) is Tretyakov's; every other strength, the guns",
  "on call and the places of the keeps and saps are ours.",
  "",
  "What happened, briefly: after a week of assaults and counter-attacks in which the Japanese twice held the hill for a",
  "short time, the 7th Division stormed 203 Metre Hill on 5 December 1904; by about 14:00 it held the crest and the",
  "Russian counter-attacks failed, and about midnight the garrison retreated. From the summit the Japanese howitzers",
  "could be directed onto the fleet in the harbour. The Japanese lost over 8,000 killed and wounded in the final assault",
  "(Wikipedia, as quoted); Tretyakov put the hill's cost to the Russians at 4,000 men.",
]);

// 30 November: the left breastwork taken about 08:00, the summit broken into about 11:00 and retaken by the reserve.
const nov30 = [
  unit("1st and 15th Regiments, storming from the west saps", JP, 800, STORM, [20, 12, 54]),
  unit("38th Reserve Regiment, storming from the north saps", JP, 1000, STORM, [26, 40, 62]),
  unit("Bombing parties with the storming columns", JP, 120, BOMB, [10, 50, 57]),
  unit("7th Division companies, sent forward", JP, 800, STORM, [24, 40, 84]),
  ...keeps(),
  unit("Sailors' 6th Company (reserve)", RU, 150, RESERVE, [10, 74, 12]),
  unit("Non-combatant companies of the 14th and 16th Regiments (reserve)", RU, 250, RESERVE, [20, 30, 16]),
  unit("Sailors' machine guns on Akasaka-yama", RU, 8, MG, [2, 104, 40]),
];
led(nov30, { "Riflemen in the west keep (5th East Siberian Rifles)": [["Nikolai Tretyakov", "Colonel"]] });
write({
  id: "hill203-nov30-1904", name: "203 Metre Hill, Port Arthur, 30 November 1904", units: nov30,
  phases: [   // an exchange is about a minute; times from Tretyakov unless marked; (est.) marks an estimate
    { name: "The assault", at: 1, note: "About 07:00 (est.): the 1st Division's regiments go up from the saps under the howitzers' fire." },
    { name: "The left breastwork taken", at: 61, note: "About 08:00 the left breastwork's front is taken and a flag raised; it is torn down (Tretyakov). Tokyo had the south-eastern part of the fort taken at 10:00." },
    { name: "The summit broken into", at: 241, note: "About 11:00 the Japanese break onto the summit; the reserve counter-attacks and retakes it (Tretyakov). Once a body of sailors charged with the bayonet and the Japanese fled before it (Norregaard)." },
  ],
  ends: { at: 301, why: "the summit retaken by the reserve after about 11:00 (Tretyakov); the Russians kept the peaks (Norregaard)" },
  support: SUPPORT("Russian batteries (Taiyangkou, Itzeshan, Antzeshan, Laotiehshan)"),
}, [
  "Every strength, the guns on call and the places of the keeps, the saps and the sailors' guns are ours.",
  "",
  "What happened, briefly: the assaults on 203 Metre Hill began on 27 November 1904. The 1st, 15th and 38th Reserve",
  "Regiments bore the brunt, with the 7th Division sent forward in growing numbers (Norregaard). On 30 November the",
  "Japanese took the left breastwork about 08:00 and broke onto the summit about 11:00, and the reserve retook it",
  "(Tretyakov); the fighting went on till the 30th, and the Russians kept the peaks (Norregaard). Two machine guns the",
  "sailors had sited on Akasaka-yama had killed about 400 Japanese in parallel B on the 28th.",
]);
console.log(grid.map(r => r.join("")).join("\n"));

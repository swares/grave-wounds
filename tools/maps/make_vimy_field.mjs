// Builds data/fields/vimy-1917.yaml: the 4th Canadian Division against Hill 145, Vimy Ridge, 9 April 1917, on the field map
// at 10 m a hex. Run from this folder after editing: node make_vimy_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research", after Veterans Affairs Canada,
// the Canadian Encyclopedia, the Canadian War Museum, HISTORY.com and EBSCO): at 5.30 a.m. on Easter Monday, 9 April
// 1917, behind a creeping barrage, the four divisions of the Canadian Corps went up the ridge side by side through wind-
// driven snow and sleet. Most of the ridge was taken by noon; Hill 145, the highest point, held out against the 4th
// Division until the morning of 10 April, and the Pimple at the northern tip until the 12th. The slope, the crest, the
// craters and the trench lines are drawn by hand.
//
// Drawn with EAST AT THE TOP, so the Canadians go up the page to the crest: north (the Pimple's side) is on the left.
import { N, S, speckle, wobble, groundGrid, unit, writeField } from "./field_lib.mjs";

const COLS = 140, ROWS = 150;                 // 1400 m north to south (left to right), about 1300 m west to east
const CREST = c => 30 + Math.round(wobble(c / 8, 0.4, 1.3) * 2);
function kind(c, r){
  if (r < CREST(c)) return "h";                                                   // the crest of Hill 145 and the reverse slope
  if (r < 112) return speckle(c, r, 4) ? "x" : "s";                               // the shell-torn western slope, cratered
  return speckle(c, r, 6) ? "x" : ".";                                            // no man's land and the Canadian line
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [], wire = [], cellar = [];
for (let c = 0; c < COLS; c++){
  if (c % 2) trench.push([c, 96]), trench.push([c, 70]), trench.push([c, CREST(c) + 4]);   // the German front, support and crest lines (ours)
  else cellar.push([c, 96]), cellar.push([c, 70]), cellar.push([c, CREST(c) + 4]);          // deep dugouts between the bays (sources: the enemy "safely hidden in dugouts"; their places ours)
  wire.push([c, 100]);
  if (c % 3) trench.push([c, 120]);                                               // the Canadian jumping-off trench
}
// The 90-metre stretch of trench, machine guns and emplacements on the crest that came through the bombardment unscathed
// (Esprit de Corps): hexes as shell-proof as the deep dugouts (cellar) in place of the crest line's bays there, so the barrage
// leaves its machine gunners as it left them (its place on the crest ours; bunkers until 31 December 2026, when the barrage
// shelled the 30 gunners down to 4 before the infantry came up: the project's ten-mismatches-study).
const STRONG = [56, 65];
for (const list of [trench, cellar]) for (let i = list.length - 1; i >= 0; i--) { const [c, r] = list[i]; if (c >= STRONG[0] && c <= STRONG[1] && r === CREST(c) + 4) list.splice(i, 1); }
for (let c = STRONG[0]; c <= STRONG[1]; c++) cellar.push([c, CREST(c) + 4]);

const CA = { side: 0, facing: N }, GE = { side: 1, facing: S };
const WAVE = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false };
const HOLD = { quality: "regular", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const MG = { quality: "veteran", weapon: "machine_gun", kit: "none", formation: "mg", mounted: false, prone: true };
const units = [
  unit("4th Canadian Division, first wave", CA, 2400, WAVE, [120, 10, 120]),
  unit("4th Canadian Division, second wave", CA, 2000, WAVE, [120, 10, 132]),
  unit("German infantry in the front trench", GE, 600, HOLD, [130, 5, 96]),
  unit("German infantry in the support line", GE, 500, HOLD, [130, 5, 70]),
  unit("Machine guns on Hill 145", GE, 30, MG, [6, 60, CREST(60) + 4]),
  unit("German reserves on the crest", GE, 600, HOLD, [80, 30, 22]),
];

writeField({
  phases: [   // an exchange is about a minute
    { name: "Zero hour", at: 1, note: "5.30 a.m.: the guns open and the first wave goes up behind the creeping barrage, in snow and sleet." },
    { name: "The second wave", at: 31, note: "The second wave follows up the slope (the time is our estimate)." },
  ],
  ends: { at: 391, why: "noon: most of the ridge is taken, but Hill 145 holds until the next morning" },
  objective: { at: [70, 28], side: 0, name: "Hill 145", radius: 10 },
  id: "vimy-1917", name: "Vimy Ridge, 9 April 1917 (Hill 145)", sides: ["Canadians", "Germans"], table: "wwi-1914-18-wounds",
  travel: { map: "vimy-1917", place: "Hill 145", within: 2, sides: ["Canadians", "Germans"] },
  weather: "{cond: snow, wind: breeze, dir: W, ground: {mud: 1, snow: 0}}", up: "E",
  grid, units, hexWorks: { trench, wire, cellar },
  support: [
    { name: "The creeping barrage (field guns)", side: 0, kind: "field", tubes: 60 },
    { name: "Canadian Corps heavy guns", side: 0, kind: "howitzer", tubes: 24 },
    { name: "German field guns", side: 1, kind: "field", tubes: 12 },
  ],
  header: [
    `Vimy Ridge, 9 April 1917, the 4th Canadian Division's front below Hill 145, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1400 m north to`,
    "south and 1300 m west to east, with EAST AT THE TOP: the Canadian line across the bottom, the cratered western slope",
    "and the German trench lines, and the crest of Hill 145 across the top.",
    "Generated by tools/maps/make_vimy_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The waves' and the defenders' numbers and the guns on call are ours. The German lines have",
    "deep dugouts, and a 90-metre stretch of the crest line, untouched by the bombardment, is shell-proof (its place ours).",
    "",
    "What happened, briefly: on Easter Monday 1917 the four divisions of the Canadian Corps, fighting together for the",
    "first time, attacked Vimy Ridge behind a creeping barrage in snow and sleet. Most of the ridge was taken by noon;",
    "Hill 145 held out against the 4th Division until the next morning and the Pimple until the 12th. The Canadians",
    "lost 10,602 men, 3,598 of them killed.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

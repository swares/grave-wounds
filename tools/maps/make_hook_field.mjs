// Builds data/fields/hook-1953.yaml: the Duke of Wellington's Regiment on the Hook, the night of 28-29 May 1953, on the field
// map at 10 m a hex. Run from this folder after editing: node make_hook_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after Wikipedia, Weapons and
// Warfare, WarHistory.org, the ANU Press history of the Samichon and the Huddersfield Examiner): the Dukes relieved the Black
// Watch on the Hook, a ridge on the Commonwealth Division's front that lay across the Chinese route of attack. On the night of
// 28 May 1953, after a bombardment that put over 200 heavy shells onto the Hook between 17:45 and 18:45, the Chinese 133rd
// Division's infantry attacked once it ceased; a second attack was cut down by the guns; another came 30 minutes into 29 May
// and was beaten back; a fourth, on the right flank, was repulsed by the King's with the guns' help. Men trapped in the
// tunnels held out until rescue parties broke through, and the Dukes, clearing the old trench line, secured the Hook at 03:30.
// Centurions of the 1st Royal Tank Regiment fired 504 shells. The ridge, the trenches and the tunnels are drawn by hand,
// not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 140, ROWS = 120;                 // 1400 m west to east, about 1040 m north to south
// The Hook: a ridge that runs north and then bends back east like a hook (its shape ours, after the name).
const onHook = (c, r) => (Math.abs(c - 60 - wobble(r / 9, 0.3, 1.1) * 2) < 6 && r > 34 && r < 96) || (Math.abs(r - 36 - wobble(c / 9, 0.8, 0.4) * 2) < 6 && c > 56 && c < 96);
function kind(c, r){
  if (onHook(c, r)) return speckle(c, r, 4) ? "x" : "h";                           // the shell-torn crest
  if (patch(c, r, { cx: 66, cy: 60, rx: 26, ry: 46 })) return speckle(c, r, 3) ? "x" : "s";   // its slopes, cratered
  if (r < 20) return speckle(c, r, 4) ? "s" : "x";                                // the Chinese hills to the north
  return speckle(c, r, 5) ? "o" : "x";                                            // the valleys, churned by shellfire
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [], cellar = [], wire = [];
for (let r = 38; r < 94; r++) (r % 3 ? trench : cellar).push([60 + Math.round(wobble(r / 9, 0.3, 1.1) * 2), r]);   // the trench and its tunnels
for (let c = 62; c < 94; c++) (c % 3 ? trench : cellar).push([c, 36 + Math.round(wobble(c / 9, 0.8, 0.4) * 2)]);
for (let c = 50; c < 100; c++) wire.push([c, 26]);                                // the wire in front (ours)

const UK = { side: 0, facing: N }, CH = { side: 1, facing: S };
const DUKES = { quality: "regular", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const PVA = { quality: "veteran", weapon: "rifle_service", kit: "none", formation: "extended", mounted: false };
const units = [
  unit("The Dukes' company on the Hook (the bend)", UK, 100, DUKES, [20, 64, 38]),
  unit("Dukes in the tunnels (west)", UK, 10, DUKES, [1, 63, 37]),   // men trapped in the tunnels held out until rescue parties broke through (the sources); the two parties' split and numbers are ours, taken from the company
  unit("Dukes in the tunnels (south)", UK, 10, DUKES, [1, 62, 42]),
  unit("The Dukes' platoons down the ridge", UK, 80, DUKES, [8, 56, 66]),
  unit("Vickers machine guns", UK, 20, { ...DUKES, weapon: "machine_gun", formation: "mg" }, [2, 58, 52]),
  unit("Centurions hull-down behind the ridge", UK, 12, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "centurion3" }, [3, 76, 92]),
  unit("The Dukes' counter-attack company", UK, 120, { ...DUKES, prone: false }, [16, 52, 108]),
  unit("Chinese assault battalion (first attack)", CH, 600, PVA, [40, 50, 12]),
  unit("Chinese assault battalion (second attack)", CH, 600, PVA, [40, 50, 4]),
  unit("Chinese battalion on the right flank", CH, 500, PVA, [30, 104, 10]),
];
led(units, {
  "The Dukes' company on the Hook (the bend)": [["Maj Lewis Kershaw", "Major"]],
  "The Dukes' counter-attack company": [["Lt Col F. R. St P. Bunbury", "Lieutenant-Colonel"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The first assault", at: 1, note: "About 19:00 (est.), after a bombardment of over 200 heavy shells on the Hook between 17:45 and 18:45: the Chinese infantry come on as it ceases." },
    { name: "Sunset", at: 46, note: "19:45 (calculated for the place with the NOAA method (astral)).", light: "dusk" },
    { name: "Dark", at: 77, note: "20:16 (calculated for the place with the NOAA method (astral)).", light: "night" },
    { name: "The second assault", at: 91, note: "A second attack, cut down by the guns (the time is our estimate).", arrive: ["Chinese assault battalion (second attack)"] },
    { name: "After midnight", at: 331, note: "00:30, 29 May: another attack, beaten back; a fourth on the right flank is repulsed by the King's and the guns." },
    { name: "The counter-attack", at: 421, note: "The Dukes go up the old trench line to clear the Chinese out; rescue parties break through to the men trapped in the tunnels (the time is our estimate).", arrive: ["The Dukes' counter-attack company"] },
  ],
  ends: { at: 511, why: "03:30: the Dukes secure the Hook" },
  objective: { at: [64, 38], side: 1, name: "the Hook", radius: 10 },
  id: "hook-1953", name: "The Hook, 28-29 May 1953", sides: ["Commonwealth", "Chinese"], table: "korea-1950-53-hospitalized",
  travel: { map: "hook-1953", place: "The Hook", within: 1, sides: ["United Nations", "Chinese"] },
  weather: "{cond: fair, wind: calm, light: day, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { trench, cellar, wire },
  support: [
    { name: "Commonwealth and US I Corps artillery", side: 0, kind: "howitzer", tubes: 36 },
    { name: "Chinese artillery and mortars", side: 1, kind: "howitzer", tubes: 30 },
  ],
  header: [
    `The Hook, 28-29 May 1953, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1400 m west to east and 1040 m north to south, north at the`,
    "top: the Hook's ridge, running north and bending back east, with its trench, tunnels and wire, the cratered slopes and",
    "valleys round it, and the Chinese hills along the top.",
    "Generated by tools/maps/make_hook_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand: the ridge's shape follows its name. Every number is ours; the Chinese 133rd Division's",
    "estimated 6,500 are the whole division, not those on the field.",
    "",
    "What happened, briefly: on the night of 28 May 1953, after a day of shelling, the Chinese attacked the Hook, held by the",
    "1st Battalion, the Duke of Wellington's Regiment. Attack after attack was beaten back with the help of the guns and the",
    "Centurions; men trapped in the tunnels held out, and at 03:30 on the 29th the Dukes secured the Hook.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

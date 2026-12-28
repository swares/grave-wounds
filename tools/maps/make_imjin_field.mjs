// Builds data/fields/imjin-1951.yaml: the Glosters' last night on Hill 235 (Gloster Hill) at the Imjin River, 24-25 April
// 1951, on the field map at 10 m a hex. Run from this folder after editing: node make_imjin_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after the National Army Museum,
// the Warfare History Network, Wikipedia, the Australian War Memorial and Gloucestershire County Council): by the evening of
// 23 April the Glosters had fallen back to Hill 235, cut off from the rest of the 29th Brigade; A Company came off Castle Hill
// at less than half strength, B Company reached the hill with about 20 riflemen, and by the afternoon of the 24th the battalion
// had about 350 men able to fire a rifle, consolidated along the long, thin crest. The Chinese 63rd Army's attacks went on
// through the night under mortar fire; relief attempts failed 2,000 yards short; at dawn on the 25th mist let the Chinese close
// unseen, and soon after 9.30 Carne let his companies try to fight their way out. The hill, its spurs and the valley are drawn
// by hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 160, ROWS = 120;                 // 1600 m west to east, about 1040 m north to south
const CREST = c => 54 + Math.round(wobble(c / 9, 0.5, 1.2) * 2);   // the long, thin crest, west to east
function kind(c, r){
  const d = Math.abs(r - CREST(c));
  if (c > 36 && c < 124 && d < 4) return speckle(c, r, 5) ? "r" : "h";            // the crest: rock and scrub
  if (c > 24 && c < 136 && d < 18) return speckle(c, r, 4) ? "o" : "s";           // its steep slopes
  if (r > 104 && Math.abs(c - (70 + wobble(r / 6, 0.3, 1.1) * 4)) < 2) return "."; // the track down into Gloster valley
  return speckle(c, r, 6) ? "o" : ".";                                            // the low ground and paddies round the hill
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [];
for (let c = 40; c < 122; c += 2) trench.push([c, CREST(c)]);                      // the companies' weapon pits along the crest (ours)

const GL = { side: 0, facing: N }, CH = { side: 1, facing: S };
const GLOSTERS = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const PVA = { quality: "veteran", weapon: "rifle_service", kit: "none", formation: "extended", mounted: false };
const units = [
  unit("A and B Companies' survivors (west end)", GL, 70, GLOSTERS, [12, 44, CREST(50) + 1]),
  unit("C Company (the crest)", GL, 100, GLOSTERS, [16, 68, CREST(76) + 1]),
  unit("D Company (east end)", GL, 100, GLOSTERS, [16, 96, CREST(104) + 1]),
  unit("Support Company and battalion headquarters", GL, 60, { ...GLOSTERS, prone: false }, [10, 74, CREST(80) + 6]),
  unit("Vickers machine guns", GL, 20, { ...GLOSTERS, weapon: "machine_gun", kit: "ww2_rifleman", formation: "mg" }, [2, 84, CREST(86) + 1]),
  unit("Chinese battalion from the north-west", CH, 700, PVA, [40, 20, 20]),
  unit("Chinese battalion from the north", CH, 700, PVA, [40, 80, 14]),
  unit("Chinese battalion round the east", CH, 600, PVA, [30, 118, 22]),
  unit("Chinese machine guns", CH, 20, { ...PVA, weapon: "machine_gun", formation: "mg", prone: true }, [3, 60, 24]),
];
led(units, {
  "Support Company and battalion headquarters": [["Lt Col James Carne", "Lieutenant-Colonel"]],
  "D Company (east end)": [["Capt Mike Harvey", "Captain"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The night assaults", at: 1, note: "The small hours of 25 April: the Chinese come up the spurs again under mortar fire (the hour is our estimate)." },
    { name: "Dawn mist", at: 151, note: "Dawn: mist lets the Chinese close unseen (the time is our estimate).", light: "dusk" },
  ],
  ends: { at: 211, why: "morning: Carne lets his companies try to fight their way out (the length is our estimate)" },
  objective: { at: [80, CREST(80)], side: 1, name: "the crest of Hill 235", radius: 10 },
  id: "imjin-1951", name: "Gloster Hill (Hill 235), Imjin River, 24-25 April 1951", sides: ["Glosters", "Chinese"], table: "korea-1950-53-hospitalized",
  travel: { map: "imjin-1951", place: "Hill 235 (Gloster Hill)", within: 1, sides: ["United Nations", "Chinese"] },
  weather: "{cond: fair, wind: calm, light: night, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { trench },
  support: [
    { name: "170 Independent Mortar Battery (4.2-inch mortars)", side: 0, kind: "mortar", tubes: 4 },
    { name: "45 Field Regiment (25-pounders)", side: 0, kind: "field", tubes: 8 },
    { name: "Chinese mortars", side: 1, kind: "mortar", tubes: 12 },
  ],
  header: [
    `Hill 235 (Gloster Hill) above the Imjin, 24-25 April 1951, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1600 m west to east and 1040 m`,
    "north to south, north at the top: the hill's long, thin crest across the middle with its steep slopes, the track down into",
    "Gloster valley on the south, and the low ground round it.",
    "Generated by tools/maps/make_imjin_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The Glosters' 350 are the sources'; their split between the companies, the guns on call and",
    "every Chinese number are ours.",
    "",
    "What happened, briefly: on the night of 22 April 1951 the Chinese 63rd Army waded the Imjin against the 29th Brigade. By the",
    "evening of the 23rd the Glosters were cut off on Hill 235; they held it through the 24th and the night after, about 350",
    "strong, while relief attempts failed. On the morning of the 25th Carne let them try to break out: about 46 got through,",
    "and Carne and 459 were captured.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

// Builds data/fields/twosisters-1982.yaml: Two Sisters on the night of 11-12 June 1982, on the field map at 10 m a
// hex. Run from this folder after editing: node make_twosisters_field.mjs (no packages needed).
//
// Sources (the book chapter, templates/books/late_wars_2/fields/twosisters-1982.md): 45 Commando, Royal Marines (Lt Col
// Andrew Whitehead) attacked the two rocky peaks from the west. X Company took the western spine of the southern peak,
// 'Long Toenail', unopposed, met stiff resistance at about 23:00 and was pinned for nearly four hours until the southern
// position was cleared at about 02:45. Y and Z Companies began on the northern peak, 'Summer Days', at about 00:30 and
// took it in about two hours. The 4th Infantry Regiment's C Company (Maj Ricardo Cordón) held the peaks: Mosquera's 1st
// and Pérez-Grandi's 2nd Platoons the northern peak, Llambías-Pravaz's 3rd the southern, with A Company's 1st Platoon
// (Nazer) and the support platoon's mortars and heavy machine guns (Martella) on the saddle; Jaimet's B Company of
// RI 6 was the local reserve toward Mount Longdon. The peaks are drawn by hand to that shape, not traced from a map;
// the platoon strengths are ours inside the 350 and the 600.
import { wobble, speckle, patch, groundGrid, led, writeField, at, frontRow } from "./field_lib.mjs";

const COLS = 220, ROWS = 130;                 // 2.2 km west to east, about 1,130 m north to south
const E = 0, W = 3;
const SOUTH = [70, 88], NORTH = [150, 42];    // Long Toenail and Summer Days
const onLine = (c, r) => {                    // the spine of the ridge from the southern peak to the northern
  const t = Math.max(0, Math.min(1, ((c - SOUTH[0]) * 80 + (r - SOUTH[1]) * -46) / (80 * 80 + 46 * 46)));
  const x = SOUTH[0] + 80 * t, y = SOUTH[1] - 46 * t;
  return Math.hypot(c - x, (r - y) * 1.15);
};
function kind(c, r){
  if (patch(c, r, { cx: SOUTH[0], cy: SOUTH[1], rx: 22, ry: 9, a: 0.6, b: 1.8 })) return speckle(c, r, 2) ? "r" : "h";
  if (patch(c, r, { cx: NORTH[0], cy: NORTH[1], rx: 22, ry: 9, a: 1.3, b: 2.1 })) return speckle(c, r, 2) ? "r" : "h";
  const d = onLine(c, r) + wobble(c / 7, 0.5, 1.3) * 1.5;
  if (d <= 3) return speckle(c, r, 4) ? "r" : "s";
  if (d <= 12) return speckle(c, r, 6) ? "r" : "s";
  return speckle(c, r, 4) ? "m" : ".";
}
const grid = groundGrid(COLS, ROWS, kind);

const UK = { side: 0, facing: E }, AR = { side: 1, facing: W };
const RM = { quality: "veteran", weapon: "rifle_assault", kit: "ww2_rifleman", formation: "extended", mounted: false };
const RI4 = { quality: "green", weapon: "rifle_assault", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const HMG = { quality: "green", weapon: "machine_gun", kit: "ww2_rifleman", formation: "mg", mounted: false, prone: true };
const units = [
  at("X Company, 45 Commando (Long Toenail)", UK, 100, { ...RM, prone: true }, 14, [SOUTH[0] - 26, SOUTH[1]], E),
  at("Z Company (the west of Summer Days)", UK, 100, RM, 14, [NORTH[0] - 52, NORTH[1] - 4], E),
  at("Y Company (the east of Summer Days)", UK, 100, RM, 14, [NORTH[0] - 52, NORTH[1] - 20], E),
  at("45 Commando's machine guns and Milans", UK, 15, { ...RM, weapon: "machine_gun", formation: "mg" }, 3, [SOUTH[0] - 34, SOUTH[1] - 10], E),
  at("3rd Platoon, C Company, RI 4 (Llambías-Pravaz, Long Toenail)", AR, 40, RI4, 8, [SOUTH[0] + 2, SOUTH[1]], W),
  at("Nazer's platoon and the support platoon (the saddle)", AR, 40, RI4, 8, [112, 66], W),
  at("Martella's mortars and heavy machine guns (the saddle)", AR, 15, HMG, 3, [118, 62], W),
  at("1st Platoon (Mosquera, Summer Days)", AR, 40, RI4, 8, [NORTH[0] - 6, NORTH[1] + 2], W),
  at("2nd Platoon (Pérez-Grandi, Summer Days)", AR, 40, RI4, 8, [NORTH[0] + 2, NORTH[1] - 4], W),
  at("B Company, RI 6 (Jaimet, the reserve toward Longdon)", AR, 120, { ...RI4, prone: false }, 14, [NORTH[0] + 40, NORTH[1] - 18], W),
];
led(units, {
  "3rd Platoon, C Company, RI 4 (Llambías-Pravaz, Long Toenail)": [["Marcelo Llambías-Pravaz", "Sub-Lieutenant"]],
  "Nazer's platoon and the support platoon (the saddle)": [["Juan Nazer", "Sub-Lieutenant"]],
  "Martella's mortars and heavy machine guns (the saddle)": [["Luis Carlos Martella", "Lieutenant"]],
  "1st Platoon (Mosquera, Summer Days)": [["Miguel Mosquera-Gutiérrez", "Sub-Lieutenant"]],
  "2nd Platoon (Pérez-Grandi, Summer Days)": [["Jorge Pérez-Grandi", "Sub-Lieutenant"]],
  "B Company, RI 6 (Jaimet, the reserve toward Longdon)": [["Óscar Jaimet", "Major"]],
});

const HELD = units.filter(u => u.side === AR.side && !u.name.includes("reserve"));
const TRENCH = HELD.flatMap(u => frontRow(u));

writeField({
  phases: [   // an exchange is about a minute, from X Company's contact at about 23:00 local (UTC-4)
    { name: "X Company stopped", at: 1, note: "About 23:00: X Company, through the empty western spine, meets stiff resistance on Long Toenail and is pinned; its follow-up troop is driven back by the Argentine guns." },
    { name: "Summer Days", at: 91, note: "About 00:30: Y and Z Companies go up the northern peak; a flare starts the firing." },
    { name: "Long Toenail cleared", at: 226, note: "About 02:45: the southern position is cleared after nearly four hours." },
    { name: "The reserve gives up", at: 346, note: "About 04:45: Jaimet reports that the defenders can no longer hold; a platoon covers the withdrawal." },
  ],
  ends: { at: 391, why: "before dawn the whole of Two Sisters is taken" },
  objective: { at: [NORTH[0], NORTH[1]], side: 0, name: "Summer Days, the northern peak of Two Sisters", radius: 10 },
  id: "twosisters-1982", name: "Two Sisters, 11-12 June 1982", sides: ["British", "Argentines"], table: "falklands-1982-wounds",
  travel: { map: "tumbledown-1982", place: "Two Sisters", within: 1, sides: ["British", "Argentines"] },
  weather: "{cond: fair, wind: breeze, dir: W, light: night, ground: {mud: 1, snow: 0}}",
  grid, units,
  hexWorks: { trench: TRENCH },
  support: [
    { name: "8 Battery, 29 Commando Regiment (105 mm light guns)", side: 0, kind: "field", tubes: 6 },
    { name: "HMS Glamorgan's 4.5-inch guns", side: 0, kind: "field", tubes: 2 },
    { name: "45 Commando's 81 mm mortars", side: 0, kind: "mortar", tubes: 4 },
    { name: "Argentine 105 mm and 155 mm guns round Stanley", side: 1, kind: "field", tubes: 6 },
  ],
  header: [
    `Two Sisters on the night of 11-12 June 1982, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2.2 km west to east and`,
    "1,130 m north to south, north at the top: the southern peak, Long Toenail, lower left, the northern peak, Summer Days,",
    "upper right, the saddle between them, peat and bog round them.",
    "Generated by tools/maps/make_twosisters_field.mjs: edit that file and re-run it rather than this one.",
    "The peaks are drawn by hand to the shape the accounts give, not traced from a map. 45 Commando's 600 and the",
    "Argentine 350 are the sources'; the companies' and platoons' strengths and the guns are ours.",
    "",
    "What happened, briefly: on the night of 11-12 June 1982 45 Commando attacked Two Sisters from the west. X Company",
    "was pinned on the southern peak for nearly four hours; Y and Z took the northern peak in about two. The RI 6",
    "reserve gave up before dawn. HMS Glamorgan, firing in support, was hit by an Exocet at 03:36.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

// Builds data/fields/wireless-1982.yaml: Wireless Ridge on the night of 13-14 June 1982, on the field map at 10 m a hex.
// Run from this folder after editing: node make_wireless_field.mjs (no packages needed).
//
// Sources (the book chapter, templates/books/late_wars_2/fields/wireless-1982.md): the 2nd Battalion, the Parachute
// Regiment (Lt Col David Chaundler) made a 'noisy' attack from the north, after a bombardment by two batteries of 29
// Commando Regiment and with the Blues and Royals' two Scorpions and two Scimitars firing in support. D Company took
// the first hill, 'Rough Diamond', where the Argentine C Company of RI 7 had withdrawn under the bombardment; A and B
// Companies took the next spur; then D Company went east along the ridge, taking the first half after a hard fight
// with a platoon of Argentine paratroopers (Aimar), and the rest when the defenders broke. The Argentines counter-
// attacked at dawn and were driven off. The ridge is drawn by hand to that shape, not traced from a map; the company
// strengths are ours inside the 600 and the 500.
import { wobble, speckle, patch, groundGrid, led, writeField, at, frontRow } from "./field_lib.mjs";

const COLS = 230, ROWS = 120;                 // 2.3 km west to east, about 1,040 m north to south
const E = 0, W = 3, N = 1, S = 4;
const RIDGE = c => 62 + Math.round(wobble(c / 10, 0.2, 0.9) * 2);         // Wireless Ridge, west to east
const ROUGH = [40, 30];                                                    // 'Rough Diamond', the hill to the north-west
function kind(c, r){
  if (Math.abs(c - 70) <= 6 && Math.abs(r - 20) <= 3) return ".";        // firm ground where the light tanks stood (ours)
  if (patch(c, r, { cx: ROUGH[0], cy: ROUGH[1], rx: 16, ry: 9, a: 0.5, b: 1.6 })) return speckle(c, r, 3) ? "r" : "s";
  const d = r - RIDGE(c);
  if (c > 60 && Math.abs(d) <= 3) return speckle(c, r, 3) ? "r" : "h";
  if (c > 60 && Math.abs(d) <= 10) return speckle(c, r, 6) ? "r" : "s";
  if (r > 100) return speckle(c, r, 3) ? "w" : "m";                        // the low ground toward Moody Brook and the harbour
  return speckle(c, r, 4) ? "m" : ".";
}
const grid = groundGrid(COLS, ROWS, kind);

const UK = { side: 0, facing: S }, AR = { side: 1, facing: N };
const PARA = { quality: "veteran", weapon: "rifle_assault", kit: "ww2_rifleman", formation: "extended", mounted: false };
const RI7 = { quality: "green", weapon: "rifle_assault", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const CAR = { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "ifv" };
const units = [
  at("D Company, 2 Para (Neame)", UK, 100, PARA, 14, [ROUGH[0], ROUGH[1] - 10], S),
  at("A Company, 2 Para", UK, 100, PARA, 14, [100, RIDGE(100) - 30], S),
  at("B Company, 2 Para", UK, 100, PARA, 14, [130, RIDGE(130) - 30], S),
  at("The Blues and Royals' Scorpions and Scimitars", UK, 12, CAR, 4, [70, 20], S),
  at("2 Para's machine guns and Milans", UK, 20, { ...PARA, weapon: "machine_gun", formation: "mg" }, 3, [86, 22], S),
  at("C Company, RI 7 (Rough Diamond)", AR, 60, RI7, 10, [ROUGH[0], ROUGH[1] + 4], N),
  at("RI 7 on the western half of the ridge", AR, 120, RI7, 16, [110, RIDGE(110)], N),
  at("Aimar's paratroop platoon (the ridge)", AR, 40, { ...RI7, quality: "regular" }, 8, [150, RIDGE(150)], N),
  at("RI 7 on the eastern half of the ridge", AR, 100, RI7, 14, [190, RIDGE(190)], N),
  at("10th Armoured Cavalry squadron, dismounted (the dawn counter-attack)", AR, 80, { ...RI7, prone: false, quality: "regular" }, 12, [200, RIDGE(200) + 20], N),
];
led(units, {
  "D Company, 2 Para (Neame)": [["Philip Neame", "Major"]],
  "Aimar's paratroop platoon (the ridge)": [["Gustavo Alberto Aimar", "Second Lieutenant"]],
});

const HELD = units.filter(u => u.side === AR.side && !u.name.includes("counter-attack"));
const TRENCH = HELD.flatMap(u => frontRow(u));

writeField({
  phases: [   // an exchange is about a minute, from 21:45 local (UTC-4), when the attack started after thirty minutes' bombardment
    { name: "Rough Diamond", at: 1, note: "21:45: after half an hour's bombardment, D Company goes for Rough Diamond; C Company of RI 7 has pulled back under the shells." },
    { name: "The spur", at: 61, note: "A and B Companies go for the next spur, with the light tanks and machine guns firing over them (the time is our estimate)." },
    { name: "Along the ridge", at: 151, note: "D Company turns east along Wireless Ridge and fights Aimar's paratroopers for the first half (the time is our estimate)." },
    { name: "The counter-attack", at: 481, note: "At dawn the Argentines counter-attack and are driven off by the guns (the time is our estimate).", arrive: ["10th Armoured Cavalry squadron, dismounted (the dawn counter-attack)"] },
  ],
  ends: { at: 541, why: "by the morning of 14 June Wireless Ridge is in 2 Para's hands, and the Argentines fall back on Stanley" },
  objective: { at: [175, RIDGE(175)], side: 0, name: "the eastern half of Wireless Ridge", radius: 12 },
  id: "wireless-1982", name: "Wireless Ridge, 13-14 June 1982", sides: ["British", "Argentines"], table: "falklands-1982-wounds",
  travel: { map: "tumbledown-1982", place: "Wireless Ridge", within: 1, sides: ["British", "Argentines"] },
  weather: "{cond: snow, wind: breeze, dir: W, light: night, ground: {mud: 1, snow: 1}}",
  grid, units,
  hexWorks: { trench: TRENCH },
  support: [
    { name: "7 and 8 Batteries, 29 Commando Regiment (105 mm light guns)", side: 0, kind: "field", tubes: 12, df: true },
    { name: "HMS Ambuscade's 4.5-inch gun", side: 0, kind: "field", tubes: 1 },
    { name: "2 and 3 Para's 81 mm mortars", side: 0, kind: "mortar", tubes: 8 },
    { name: "RI 7's mortars and recoilless rifles", side: 1, kind: "mortar", tubes: 4 },
    { name: "Argentine 155 mm and 105 mm guns round Stanley", side: 1, kind: "field", tubes: 6 },
  ],
  header: [
    `Wireless Ridge on the night of 13-14 June 1982, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2.3 km west to east and`,
    "1,040 m north to south, north at the top: Rough Diamond upper left, Wireless Ridge across the middle, the low ground",
    "toward Moody Brook and the harbour along the bottom.",
    "Generated by tools/maps/make_wireless_field.mjs: edit that file and re-run it rather than this one.",
    "The ridge is drawn by hand, not traced from a map. 2 Para's 600, the four light tanks, the twelve light guns and the",
    "Argentine 500 are the sources'; the companies' and platoons' strengths and the timings but the start are ours.",
    "",
    "What happened, briefly: on the night of 13-14 June 1982 the 2nd Battalion, the Parachute Regiment, with light tanks",
    "and two batteries in support, attacked Wireless Ridge from the north in a 'noisy' attack. D Company took Rough",
    "Diamond, A and B the next spur, and D the ridge itself after a hard fight; a dawn counter-attack was beaten off.",
    "2 Para lost 3 killed and 11 wounded; the Argentines 25 killed, 125 wounded and 37 captured.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

// Builds data/fields/longdon-1982.yaml: Mount Longdon on the night of 11-12 June 1982, on the field map at 10 m a
// hex. Run from this folder after editing: node make_longdon_field.mjs (no packages needed).
//
// Sources (the book chapter, templates/books/late_wars_2/fields/longdon-1982.md): the 3rd Battalion, the Parachute
// Regiment (Lt Col Hew Pike) attacked the long rocky ridge from the west. B Company (Maj Mike Argue) took the western
// slopes and 'Fly Half': 6 Platoon (Shaw) reached the summit unopposed but was fired on from behind; 4 and 5 Platoons,
// pushing along the northern flank, were stopped by a heavy machine gun until Sgt Ian McKay's assault, in which he was
// killed (the Victoria Cross). A Company (Maj David Collett) passed through and cleared 'Full Back', the eastern end.
// B Company of the Argentine 7th Infantry Regiment (Maj Carlos Carrizo-Salvadores) held the ridge: Baldini's 1st
// Platoon on the western slopes, Neirotti's 3rd the southern half, González's 2nd the northern half, marines with a
// heavy machine gun in a bunker in the middle, Castañeda's platoon counter-attacking about 02:00, and Quiroga's
// engineers at 'Full Back'. The ridge is drawn by hand to that shape, not traced from a map; the platoon strengths
// are ours inside the 278 and the 450.
import { wobble, speckle, patch, groundGrid, led, writeField, at, frontRow } from "./field_lib.mjs";

const COLS = 200, ROWS = 110;                 // 2 km west to east, about 950 m north to south
const E = 0, W = 3, N = 1, S = 4;
const CREST = c => 55 + Math.round(wobble(c / 8, 0.3, 1.1) * 1.5);
const FLYHALF = [70, CREST(70)], FULLBACK = [150, CREST(150)];
function kind(c, r){
  const d = r - CREST(c);
  if (c < 20 || c > 185) return speckle(c, r, 4) ? "m" : ".";                                 // peat and bog off the ends
  if (patch(c, r, { cx: FLYHALF[0], cy: FLYHALF[1], rx: 18, ry: 8, a: 0.4, b: 1.7 })) return speckle(c, r, 2) ? "r" : "h";   // Fly Half's crags
  if (patch(c, r, { cx: FULLBACK[0], cy: FULLBACK[1], rx: 16, ry: 7, a: 1.1, b: 2.3 })) return speckle(c, r, 2) ? "r" : "h"; // Full Back
  if (Math.abs(d) <= 3) return speckle(c, r, 3) ? "r" : "h";
  if (Math.abs(d) <= 11) return speckle(c, r, 6) ? "r" : "s";
  return speckle(c, r, 4) ? "m" : ".";
}
const grid = groundGrid(COLS, ROWS, kind);

const UK = { side: 0, facing: E }, AR = { side: 1, facing: W };
const PARA = { quality: "veteran", weapon: "rifle_assault", kit: "ww2_rifleman", formation: "extended", mounted: false };
const GPMG = { quality: "veteran", weapon: "machine_gun", kit: "ww2_rifleman", formation: "mg", mounted: false };
const RI7 = { quality: "green", weapon: "rifle_assault", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const HMG = { quality: "regular", weapon: "machine_gun", kit: "ww2_rifleman", formation: "mg", mounted: false, prone: true, nv: "starlight" };
const units = [
  at("6 Platoon, B Company (Shaw, on Fly Half)", UK, 30, PARA, 6, [FLYHALF[0] - 4, FLYHALF[1]], E),
  at("4 and 5 Platoons, B Company (the northern flank)", UK, 60, { ...PARA, prone: true }, 10, [60, CREST(60) - 9], E),
  at("3 Para's machine guns", UK, 10, GPMG, 2, [52, CREST(52) - 4], E),
  at("A Company (Collett), passing through to Full Back", UK, 100, PARA, 14, [36, CREST(36) - 12], E),
  at("1st Platoon, B Company, RI 7 (Baldini, the western slopes)", AR, 40, RI7, 8, [FLYHALF[0] + 4, FLYHALF[1] + 3], W),
  at("2nd Platoon (González, the northern half)", AR, 40, RI7, 8, [FLYHALF[0] + 12, CREST(82) - 8], W),
  at("The marines' heavy machine gun bunker", AR, 10, HMG, 2, [FLYHALF[0] + 18, FLYHALF[1] - 3], W),
  at("3rd Platoon (Neirotti, the southern half)", AR, 40, RI7, 8, [FLYHALF[0] + 14, FLYHALF[1] + 8], W),
  at("Castañeda's platoon (the counter-attack)", AR, 46, { ...RI7, prone: false }, 8, [FULLBACK[0] - 26, FULLBACK[1] + 2], W),
  at("Quiroga's engineers (Full Back)", AR, 30, RI7, 6, [FULLBACK[0] - 4, FULLBACK[1]], W),
];
led(units, {
  "4 and 5 Platoons, B Company (the northern flank)": [["Ian McKay", "Sergeant"]],
  "6 Platoon, B Company (Shaw, on Fly Half)": [["Jonathan Shaw", "Lieutenant"]],
  "A Company (Collett), passing through to Full Back": [["David Collett", "Major"]],
  "1st Platoon, B Company, RI 7 (Baldini, the western slopes)": [["Juan Baldini", "Sub-Lieutenant"]],
  "3rd Platoon (Neirotti, the southern half)": [["Enrique Neirotti", "Lieutenant"]],
  "Castañeda's platoon (the counter-attack)": [["Raúl Castañeda", "Lieutenant"]],
  "Quiroga's engineers (Full Back)": [["Hugo Quiroga", "Lieutenant"]],
});

// The Argentine works: the marines' bunker, and trenches and sangars under the platoons that held the ridge and on
// along the crest where no unit stands.
const HELD = units.filter(u => u.side === AR.side && !u.name.includes("counter-attack"));
const BUNKERS = HELD.filter(u => /bunker/.test(u.name)).map(u => [...u.pos]);
const isBunker = h => BUNKERS.some(b => b[0] === h[0] && b[1] === h[1]);
const heldCols = new Set(HELD.flatMap(u => frontRow(u).map(h => h[0])));
const TRENCH = [];
for (let c = 70; c <= 160; c++) if (c % 5 !== 0 && !heldCols.has(c)) TRENCH.push([c, CREST(c) - 1]);
for (const u of HELD) TRENCH.push(...frontRow(u));

writeField({
  phases: [   // an exchange is about a minute, from the mine that gave the attack away; local time (UTC-4) estimated: the accounts give 20:15 (local) or 00:15 (UTC) for the start line
    { name: "The mine", at: 1, note: "About 21:00 (our estimate): Cpl Milne steps on a mine short of the western slopes and the silent approach is over; B Company goes in at Fly Half." },
    { name: "McKay", at: 91, note: "4 and 5 Platoons are pinned on the northern flank by the heavy machine gun; Sgt McKay charges it and is killed (the time is our estimate)." },
    { name: "The counter-attack", at: 301, note: "About 02:00 local: Castañeda's platoon counter-attacks from the east.", arrive: ["Castañeda's platoon (the counter-attack)"] },
    { name: "A Company through", at: 421, note: "A Company passes through B and clears Full Back from the west in about 45 minutes (the time is our estimate)." },
  ],
  ends: { at: 601, why: "first light: Full Back is in 3 Para's hands; the battle lasted about twelve hours (the length is our estimate)" },
  objective: { at: [FULLBACK[0], FULLBACK[1]], side: 0, name: "Full Back, the eastern end of Mount Longdon", radius: 10 },
  id: "longdon-1982", name: "Mount Longdon, 11-12 June 1982", sides: ["British", "Argentines"], table: "falklands-1982-wounds",
  travel: { map: "tumbledown-1982", place: "Mount Longdon", within: 1, sides: ["British", "Argentines"] },
  weather: "{cond: fair, wind: breeze, dir: W, light: night, ground: {mud: 1, snow: 0}}",
  grid, units,
  hexWorks: { trench: TRENCH.filter(h => !isBunker(h)), bunker: BUNKERS },
  support: [
    { name: "29 Commando Regiment's 105 mm light guns (a battery)", side: 0, kind: "field", tubes: 6 },
    { name: "HMS Avenger's 4.5-inch gun", side: 0, kind: "field", tubes: 1 },
    { name: "3 Para's 81 mm mortars", side: 0, kind: "mortar", tubes: 4 },
    { name: "RI 7's mortars", side: 1, kind: "mortar", tubes: 4 },
    { name: "Argentine 155 mm and 105 mm guns round Stanley", side: 1, kind: "field", tubes: 6 },
  ],
  header: [
    `Mount Longdon on the night of 11-12 June 1982, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2 km west to east and`,
    "950 m north to south, north at the top: the long rocky ridge across the middle, Fly Half's crags in the west and",
    "Full Back at the eastern end, peat and bog round it.",
    "Generated by tools/maps/make_longdon_field.mjs: edit that file and re-run it rather than this one.",
    "The ridge is drawn by hand to the shape the accounts give, not traced from a map. 3 Para's 450 and the Argentine",
    "278 are the sources'; the platoons' strengths, the guns and every time but the 02:00 counter-attack are ours.",
    "",
    "What happened, briefly: on the night of 11-12 June 1982 the 3rd Battalion, the Parachute Regiment attacked Mount",
    "Longdon from the west. A mine gave the approach away; B Company fought for Fly Half for three hours, and Sgt Ian",
    "McKay was killed charging a heavy machine gun (the Victoria Cross). A Company passed through and cleared Full Back.",
    "The battle lasted about twelve hours; 3 Para lost 23 killed, the Argentines 31 killed, 120 wounded and 50 captured.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

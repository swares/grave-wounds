// Builds data/fields/pavlovs-house-1942.yaml: a German attack across 9th January Square on Pavlov's House, Stalingrad, autumn 1942,
// on the field map at 10 m a hex. Run from this folder after editing: node make_pavlov_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research", after Wikipedia, War History Online,
// We Are The Mighty, Atlas Obscura, the Presidential Library and Wargame Design): a four-storey apartment block in the centre of
// Stalingrad, built at right angles to the Volga embankment, overlooking the wide 9th January Square, held by about 25 men of
// the 42nd Guards Regiment, 13th Guards Rifle Division, under Lieutenant Afanasyev, with Sergeant Pavlov, from late September to
// 25 November 1942. Mines on every approach, wire round the block, machine guns in the windows, an anti-tank rifle on the roof,
// mortars, a trench to Gerhardt's Mill. The Germans attacked several times a day across the square with infantry and tanks. The
// square, the buildings and the defences are drawn by hand; one attack stands for the many.
import { N, S, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 100, ROWS = 80;                  // 1000 m west to east, about 690 m north to south
const HOUSE = { c0: 66, c1: 72, r0: 30, r1: 48 }, MILL = { c0: 70, c1: 78, r0: 60, r1: 70 };
const inBox = (b, c, r) => c >= b.c0 && c <= b.c1 && r >= b.r0 && r <= b.r1;
function kind(c, r){
  if (c > 92) return "w";                                                         // the Volga
  if (inBox(HOUSE, c, r)) return "B";                                             // Pavlov's House: four storeys
  if (inBox(MILL, c, r)) return "x";                                              // Gerhardt's Mill, a burnt-out shell
  if (c >= 30 && c <= 62 && r >= 20 && r <= 60) return ".";                       // 9th January Square: wide and open
  if (c < 28) return (r % 10 < 2) ? "." : "x";                                    // the German-held ruins west of the square
  return (r % 12 < 2 || c % 14 < 2) ? "." : "x";                                  // ruins and streets round the edges
}
const grid = groundGrid(COLS, ROWS, kind);
const wire = [], cellar = [], trench = [];
for (let r = HOUSE.r0 - 2; r <= HOUSE.r1 + 2; r++) wire.push([HOUSE.c0 - 2, r]);
for (let c = HOUSE.c0; c <= HOUSE.c1; c++) for (let r = HOUSE.r0; r <= HOUSE.r1; r++) cellar.push([c, r]);   // the basement under the block
const MINES = [];                                                                 // mines on the approaches (the sources'); the rows are ours
for (let r = 26; r <= 52; r++) MINES.push({ at: [60, r], kind: "mixed", hidden: true });
for (let r = HOUSE.r1 + 1; r < MILL.r0; r++) trench.push([70, r]);                // the trench to the mill

const SU = { side: 0, facing: 3 }, DE = { side: 1, facing: 0 };
const GUARDS = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false, prone: true };
const units = [
  unit("The garrison of the house (Afanasyev, Pavlov)", SU, 15, GUARDS, [4, 68, 38]),
  unit("Machine guns in the windows", SU, 10, { ...GUARDS, weapon: "machine_gun", kit: "none", formation: "mg" }, [2, 66, 42]),
  unit("Anti-tank rifle on the roof", SU, 5, { ...GUARDS, weapon: "at_gun", kit: "none", formation: "at_gun", model: "ptrd" }, [1, 67, 32]),
  unit("Guardsmen at Gerhardt's Mill", SU, 30, GUARDS, [6, 72, 64]),
  unit("German infantry crossing the square", DE, 150, { quality: "regular", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false }, [20, 34, 40]),
  unit("German tanks", DE, 8, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "pz3_l42" }, [2, 36, 22]),
  unit("German machine guns in the ruins", DE, 15, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "mg", mounted: false, prone: true }, [3, 24, 52]),
];
led(units, { "The garrison of the house (Afanasyev, Pavlov)": [["Lt Ivan Afanasyev", "Lieutenant"], ["Sgt Yakov Pavlov", "Sergeant"]] });

writeField({
  phases: [{ name: "Across the square", at: 1, note: "The Germans come across 9th January Square with infantry and tanks; the house opens with machine guns and the anti-tank rifle from basement, windows and roof." }],
  ends: { at: 61, why: "the attack beaten back, as each was (the length is our estimate)" },
  objective: { at: [69, 39], side: 1, name: "Pavlov's House", radius: 4 },
  id: "pavlovs-house-1942", name: "Pavlov's House, Stalingrad, autumn 1942", sides: ["Soviets", "Germans"], table: "owens-wwii",
  travel: { map: "pavlovs-house-1942", place: "Pavlov's House", within: 1, sides: ["Soviets", "Germans"] },
  weather: "{cond: overcast, wind: breeze, dir: W, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { wire, cellar, trench }, mines: MINES,
  support: [{ name: "The garrison's mortars", side: 0, kind: "mortar", tubes: 2 }, { name: "German mortars", side: 1, kind: "mortar", tubes: 4 }],
  header: [
    `Pavlov's House and 9th January Square, Stalingrad, autumn 1942, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1000 m west to east and 690 m north to`,
    "south, north at the top: the German-held ruins on the west, the open square, the four-storey house with its wire and",
    "mined approaches, Gerhardt's Mill to the south-east with the trench to it, and the Volga on the east edge.",
    "Generated by tools/maps/make_pavlov_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The garrison's 25 and its weapons are the sources'; the men at the mill and every German",
    "number are ours. One attack stands for the many of the 58 days.",
    "",
    "What happened, briefly: in late September 1942 Sergeant Yakov Pavlov's patrol took a four-storey apartment block on",
    "9th January Square, a few hundred metres from the Volga. Reinforced to about 25 men under Lieutenant Ivan Afanasyev, with",
    "machine guns, anti-tank rifles and mortars, wire and mines, the garrison held it against attacks several times a day",
    "until it was relieved on 25 November.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

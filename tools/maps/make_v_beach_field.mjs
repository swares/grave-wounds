// Builds data/fields/v-beach-1915.yaml: the landing at V Beach, Cape Helles, Gallipoli, 25 April 1915, on the field map at
// 10 m a hex. Run from this folder after editing: node make_v_beach_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "world-wars-ii-research", after Hamilton's despatch in the
// London Gazette, the Western Front Association, History Hub, the National Army Museum, the Irish Times and the Great War
// Forum's work on Ottoman sources): V Beach lies just west of Sedd el Bahr, a regular amphitheatre between the bluff of the
// village and castle on the east and the one crowned by No. 1 Fort on the west, with wired, trenched slopes between. At
// 6.25 a.m. three companies of the Dublin Fusiliers rowed in in open boats while the collier River Clyde ran aground with
// about 2,000 men, mostly Munsters and Hampshires, coming out of ports cut in her sides. The defenders, the 10th Company of
// the 3rd Battalion, 26th Regiment, shot them down: of the first 200 out of the ship, 21 got ashore. The rest stayed aboard
// until nightfall. The amphitheatre, the wire, the trenches, the fort and the village are drawn by hand.
import { N, S, wobble, groundGrid, unit, writeField } from "./field_lib.mjs";

const COLS = 100, ROWS = 76;                  // 1000 m west to east, about 660 m north to south
const SHORE = c => 64 + Math.round(wobble(c / 5, 0.7, 1.2));
function kind(c, r){
  if (r >= SHORE(c)) return "w";                                                  // the sea
  if (c < 16 && r < 40) return "B";                                               // No. 1 Fort on the western bluff
  if (c > 84 && r < 50) return r < 30 ? "B" : "T";                                // Sedd el Bahr castle and village on the eastern bluff
  if (r >= SHORE(c) - 6) return ".";                                              // the strand
  if (r > SHORE(c) - 10) return "r";                                              // the low sandy bank behind it, the only cover (rough ground: it stops shot)
  if (r > 26) return "s";                                                         // the amphitheatre's slopes
  return "h";                                                                     // the top
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [], wire = [];
for (let c = 18; c < 84; c++){ if (c % 2) trench.push([c, 34 + Math.round(wobble(c / 6, 0.4, 1.5))]); wire.push([c, 48 + Math.round(wobble(c / 7, 1.2, 0.5))]); }

const BR = { side: 0, facing: N }, OT = { side: 1, facing: S };
const FUSILIERS = { quality: "veteran", weapon: "rifle_service", kit: "none", formation: "close", mounted: false };
const DEFENDERS = { quality: "regular", weapon: "rifle_service", kit: "none", formation: "extended", mounted: false, prone: true };
const units = [
  unit("1st Royal Dublin Fusiliers, from the boats", BR, 190, FUSILIERS, [40, 30, 60]),
  unit("Munsters out of the River Clyde's ports, first wave", BR, 21, FUSILIERS, [6, 62, 57]),
  unit("Munsters and Hampshires off the lighters, second attempt", BR, 400, FUSILIERS, [10, 70, 57]),
  unit("10th Company, 3/26th Regiment, in the trenches", OT, 200, DEFENDERS, [60, 22, 34]),
  unit("Riflemen in Sedd el Bahr castle and village", OT, 100, { ...DEFENDERS, prone: false }, [10, 86, 40]),
  unit("Riflemen at No. 1 Fort", OT, 50, { ...DEFENDERS, prone: false }, [8, 4, 36]),
  unit("Ottoman guns above the beach (Maxims or Nordenfelts)", OT, 10, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "mg", mounted: false, prone: true }, [2, 50, 32]),
];

writeField({
  phases: [   // an exchange is about a minute
    { name: "The boats", at: 1, note: "6.25 a.m.: the Dublins' open boats ground on the strand under fire from the castle, the village and the trenched slopes; the River Clyde runs aground." },
    { name: "Out of the ports", at: 6, note: "The first 200 come out of the River Clyde's ports onto the lighters; 21 reach the shore, and only they come on (the time is our estimate).", arrive: ["Munsters out of the River Clyde's ports, first wave"] },
    { name: "The second attempt", at: 61, note: "More men try to get ashore over the lighters and are shot down; the rest stay in the ship until nightfall (the time is our estimate).", arrive: ["Munsters and Hampshires off the lighters, second attempt"] },
  ],
  ends: { at: 181, why: "the survivors pinned under the bank; the landing waits for nightfall (the time is our estimate)" },
  objective: { at: [50, 34], side: 0, name: "the trenches above V Beach", radius: 10 },
  id: "v-beach-1915", name: "V Beach, Gallipoli, 25 April 1915", sides: ["British", "Ottomans"], table: "wwi-1914-18-wounds",
  travel: { map: "v-beach-1915", place: "Sedd el Bahr", within: 2, sides: ["British", "Ottomans"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { trench, wire },
  header: [
    `V Beach, Cape Helles, 25 April 1915, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1000 m west to east and 660 m north to south,`,
    "north at the top: the sea along the bottom, the strand and its low bank, the wired and trenched slopes of the",
    "amphitheatre, No. 1 Fort on the western bluff and Sedd el Bahr's castle and village on the eastern.",
    "Generated by tools/maps/make_v_beach_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The River Clyde cannot stand on the water: her men come on at the bow as they get",
    "ashore. Only those who reached the shore are on the field: the Dublins lost 560 men and 21 officers in the boats",
    "(190 of 750 left), and 21 of the first 200 Munsters got ashore. The Ottoman numbers are ours inside the accounts (one company; British estimates of 400 to 500).",
    "",
    "What happened, briefly: on the first morning of the Gallipoli landings the Dublin Fusiliers rowed in to V Beach and",
    "the collier River Clyde was run aground beside them with the Munsters and Hampshires inside. A company of Ottoman",
    "infantry in trenches and in the ruined castle shot down the boats and the men coming out of the ship. The",
    "survivors sheltered under a low bank all day; the beach was taken only after dark, and Sedd el Bahr next day.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

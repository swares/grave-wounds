// Builds data/fields/nasiriyah-2003.yaml: the Saddam Canal bridge at An Nasiriyah on 23 March 2003, on the field map at
// 10 m a hex. Run from this folder after editing: node make_nasiriyah_field.mjs (no packages needed).
//
// Sources (the book chapter, templates/books/late_wars_2/fields/nasiriyah-2003.md): Task Force Tarawa's 1st Battalion,
// 2nd Marines crossed the Euphrates bridge; its trail company, Company C, went up the four kilometres of the city's main
// road under fire from buildings on both sides, straight to the Saddam Canal bridge, the second objective, seized at
// about 1130Z (14:30 local). An RPG barrage hit two AAVs at the bridge; on the north side the company was fired on from
// the north and east by RPGs, mortars, artillery and four tanks hidden behind a building; A-10s called in for support
// strafed its AAVs by mistake. Eighteen Marines of Company C were killed and eight AAVs disabled. The ground is drawn by
// hand to that shape, not traced from a map; the company's split, the AAVs and every Iraqi number are ours.
import { wobble, speckle, groundGrid, led, writeField, at } from "./field_lib.mjs";

const COLS = 200, ROWS = 120;                 // 2 km west to east, about 1,040 m north to south
const N = 1, S = 4;
const CANAL = c => 84 + Math.round(wobble(c / 14, 0.3, 0.8));            // the Saddam Canal, south of the field's middle
const ROAD = 100;                                                          // the main road north over the bridge
function kind(c, r){
  const k = r - CANAL(c);
  if (Math.abs(c - ROAD) <= 1 && k >= -1 && k <= 2) return ".";         // the bridge
  if (k >= 0 && k <= 2) return "w";
  if (Math.abs(c - ROAD) <= 1) return ".";                                 // the road
  if (r > CANAL(c) + 2) return speckle(c, r, 3) ? "T" : ".";              // the city's edge south of the canal
  if (Math.abs(c - ROAD) < 34 && r < CANAL(c) - 6 && speckle(c, r, 2)) return "T";   // the buildings either side of the road north of the canal
  if (c > 150 && speckle(c, r, 3)) return "T";                             // the houses to the east
  return (c < 50 || r < 20) && speckle(c, r, 6) ? "m" : ".";              // the fields, wet ground off to the west and north
}
const grid = groundGrid(COLS, ROWS, kind);

const US = { side: 0, facing: N }, IQ = { side: 1, facing: S };
const MARINE = { quality: "regular", weapon: "rifle_assault", kit: "pasgt", formation: "extended", mounted: false };
const IRAQI = { quality: "green", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false, prone: true };
const units = [
  at("Company C, 1/2 Marines, north of the bridge", US, 150, { ...MARINE, prone: true }, 20, [ROAD, CANAL(ROAD) - 6], N),
  at("Company C's AAVs", US, 33, { ...MARINE, weapon: "machine_gun", kit: "none", formation: "armour", vehicle: "apc" }, 6, [ROAD + 8, CANAL(ROAD) - 3], N),
  at("Company C's machine guns and mortars", US, 20, { ...MARINE, weapon: "machine_gun", formation: "mg" }, 3, [ROAD - 18, CANAL(ROAD) - 4], N),
  at("Fedayeen and soldiers in the buildings to the north", IQ, 250, IRAQI, 30, [ROAD, 30], S),
  at("Iraqi soldiers in the houses to the east", IQ, 200, IRAQI, 24, [170, 60], 3),
  at("RPG teams", IQ, 30, { ...IRAQI, weapon: "rpg" }, 6, [ROAD + 18, 54], S),
  at("Marine tanks (three M1A1s, refuelled)", US, 12, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", armour: "composite", model: "m1a1" }, 3, [ROAD, CANAL(ROAD) + 8], N),
  at("Four tanks behind a building", IQ, 16, { quality: "green", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank" }, 2, [140, 50], S),
];
led(units, {});

writeField({
  phases: [   // an exchange is about a minute, from Company C's arrival at the bridge, about 1130Z (14:30 local, UTC+3)
    { name: "Over the canal", at: 1, note: "About 14:30 (local): Company C, through Ambush Alley, crosses the Saddam Canal bridge under an RPG barrage; two AAVs are hit." },
    { name: "The A-10s", at: 46, note: "The A-10s called in for support strafe Company C's AAVs by mistake (the time is our estimate)." },
    { name: "The tanks", at: 61, note: "Three of the battalion's tanks, refuelled, join the company at the northern bridge (USMC History Division; the time is our estimate).", arrive: ["Marine tanks (three M1A1s, refuelled)"] },
  ],
  ends: { at: 241, why: "the company holds the north side of the bridge as the rest of the battalion comes up (the length is our estimate)" },
  objective: { at: [ROAD, CANAL(ROAD) - 5], side: 1, name: "the north end of the Saddam Canal bridge", radius: 10 },
  id: "nasiriyah-2003", name: "An Nasiriyah, 23 March 2003", sides: ["Marines", "Iraqis"], table: "oif-oef-2001-wounds",
  travel: { map: "nasiriyah-2003", place: "An Nasiriyah", within: 1, sides: ["Marines", "Iraqis"] },
  weather: "{cond: fair, wind: breeze, dir: N, ground: {mud: 1, snow: 0}}",
  grid, units,
  support: [
    { name: "1st Battalion, 10th Marines (155 mm howitzers)", side: 0, kind: "howitzer", tubes: 6 },
    { name: "Cobra gunships", side: 0, kind: "gunship", tubes: 4 },
    { name: "A-10s", side: 0, kind: "fighter_bomber", tubes: 2 },
    { name: "Iraqi mortars", side: 1, kind: "mortar", tubes: 6 },
    { name: "Iraqi artillery", side: 1, kind: "howitzer", tubes: 6 },
  ],
  header: [
    `The Saddam Canal bridge at An Nasiriyah on 23 March 2003, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2 km west to`,
    "east and 1,040 m north to south, north at the top: the canal across the lower third with the bridge in the middle,",
    "the road north from it between buildings, houses to the east, fields and wet ground between.",
    "Generated by tools/maps/make_nasiriyah_field.mjs: edit that file and re-run it rather than this one.",
    "The ground is drawn by hand, not traced from a map. The four tanks and the three Marine tanks that joined the company",
    "are the sources' (USMC History Division); Company C's split, its AAVs, the Marine tanks' time and every Iraqi number are ours.",
    "",
    "What happened, briefly: on 23 March 2003 Company C, 1st Battalion, 2nd Marines went through An Nasiriyah to the",
    "Saddam Canal bridge and over it, under fire from RPGs, mortars, artillery and tanks from the north and east; A-10s",
    "strafed its AAVs by mistake. Eighteen Marines were killed and eight AAVs disabled, the Marines' bloodiest day of the",
    "invasion.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

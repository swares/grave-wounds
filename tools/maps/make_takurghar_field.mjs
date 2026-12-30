// Builds data/fields/takurghar-2002.yaml: the top of Takur Ghar on the morning of 4 March 2002, on the field map at
// 10 m a hex. Run from this folder after editing: node make_takurghar_field.mjs (no packages needed).
//
// Sources (the book chapter, templates/books/late_wars_2/fields/takurghar-2002.md): at about 05:45 the Ranger quick
// reaction force came in on two MH-47Es. Razor 01 was hit by an RPG and small-arms fire on final approach and crash-
// landed on the slope below the peak; four were killed at once, and the rest of its chalk, Rangers and Air Force
// combat controllers, fought from the wreck, calling in strikes as close as 50 metres. Razor 02 put its ten Rangers
// down about 800 m east; their climb took about two hours. At about 10:30 seven Rangers assaulted the bunkers and took
// the hill in minutes; fire then came from a ridgeline about 400 m behind the helicopter. Al-Qaeda had at least ten
// fighters on the top and about 25 to 35 coming up. The peak is drawn by hand, not traced from a map; the split of the
// al-Qaeda fighters is ours inside those figures.
import { wobble, speckle, patch, groundGrid, led, writeField, at } from "./field_lib.mjs";

const COLS = 150, ROWS = 100;                 // 1.5 km west to east, about 870 m north to south
const W = 3, E = 0;
const PEAK = [60, 48], WRECK = [84, 54], RIDGE = [30, 60];
function kind(c, r){
  if (patch(c, r, { cx: PEAK[0], cy: PEAK[1], rx: 10, ry: 6, a: 0.2, b: 1.4 })) return speckle(c, r, 2) ? "r" : "h";   // the peak, rock and snow
  const d = Math.hypot(c - PEAK[0], (r - PEAK[1]) * 1.3) + wobble(c / 6, 0.7, 1.1) * 2;
  if (d < 40) return speckle(c, r, 3) ? "r" : "s";                         // the steep upper slopes
  return speckle(c, r, 4) ? "o" : "s";                                     // scattered trees lower down
}
const grid = groundGrid(COLS, ROWS, kind);
for (let c = WRECK[0] - 4; c <= WRECK[0] + 4; c++) for (let r = WRECK[1] - 2; r <= WRECK[1] + 2; r++) grid[r][c] = "s";

const US = { side: 0, facing: W }, AQ = { side: 1, facing: E };
const RANGER = { quality: "veteran", weapon: "rifle_assault", kit: "interceptor", formation: "extended", mounted: false, prone: true };
const FIGHTER = { quality: "veteran", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false, prone: true };
const units = [
  at("Razor 01's chalk at the wreck (Rangers)", US, 7, RANGER, 2, [WRECK[0], WRECK[1]], W),
  at("The combat controllers with Razor 01", US, 3, { ...RANGER, fac: true }, 1, [WRECK[0] + 2, WRECK[1] + 1], W),
  at("Razor 02's chalk (climbing from the east)", US, 11, { ...RANGER, prone: false }, 2, [140, 60], W),
  at("Al-Qaeda in the bunkers on the peak", AQ, 6, FIGHTER, 2, [PEAK[0], PEAK[1]], E),
  at("Al-Qaeda PKM machine gun (the peak)", AQ, 4, { ...FIGHTER, weapon: "machine_gun", formation: "mg" }, 1, [PEAK[0] - 2, PEAK[1] + 1], E),   // the SEALs were suppressed by fighters with a PKM (Wikipedia); the gun team's strength is ours
  at("Al-Qaeda fighters coming up (the ridgeline behind)", AQ, 25, FIGHTER, 5, [RIDGE[0], RIDGE[1]], E),
];
led(units, {
  "Razor 01's chalk at the wreck (Rangers)": [["Nate Self", "Captain"]],
});

writeField({
  phases: [   // an exchange is about a minute, from Razor 01's crash at about 05:45 local (UTC+4:30)
    { name: "Razor 01", at: 1, note: "About 05:45: Razor 01 is hit on final approach and crash-lands below the peak; four men are killed at once." },
    { name: "Air strikes", at: 31, note: "The combat controllers bring in 500-lb bombs within 50 metres; by 07:00 the Rangers are no longer in danger of being overrun." },
    { name: "Sunrise", at: 34, note: "06:18: the sun up (calculated for the place with the NOAA method (astral); 06:16 at Gardez, trek.zone).", light: "day" },
    { name: "Razor 02's chalk", at: 121, note: "Razor 02's ten Rangers, put down about 800 m east, reach the wreck after a climb of about two hours (the time is our estimate).", arrive: ["Razor 02's chalk (climbing from the east)"] },
    { name: "The bunkers", at: 286, note: "About 10:30: a last air strike on the bunkers, and with two machine guns suppressing, seven Rangers assault them and take the hill in minutes (DoD report).", arrive: ["The last air strike on the bunkers"] },
  ],
  ends: { at: 391, why: "the hill is held under fire from the ridgeline until dark, when four helicopters lift everyone off at about 20:15" },
  objective: { at: [PEAK[0], PEAK[1]], side: 1, name: "the bunkers on the top of Takur Ghar", radius: 6 },
  id: "takurghar-2002", name: "Takur Ghar, 4 March 2002", sides: ["Americans", "Al-Qaeda"], table: "oif-oef-2001-wounds",
  travel: { map: "takurghar-2002", place: "Takur Ghar", within: 1, sides: ["Americans", "Al-Qaeda"] },
  weather: "{cond: fair, wind: breeze, dir: W, light: dusk, ground: {mud: 0, snow: 2}}",   // knee-deep snow on the ground (Washington Post, 24 May 2002); no falling snow in the accounts
  grid, units,
  support: [
    { name: "F-15Es and F-16s", side: 0, kind: "fighter_bomber", tubes: 4 },
    { name: "The last air strike on the bunkers", side: 0, kind: "fighter_bomber", tubes: 2 },   // the combat controller's last strike before the assault (DoD report); two aircraft ours
    { name: "Al-Qaeda mortar", side: 1, kind: "mortar", tubes: 1 },
  ],
  header: [
    `The top of Takur Ghar on the morning of 4 March 2002, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1.5 km west to east`,
    "and 870 m north to south, north at the top: the rocky peak left of the middle, the wreck of Razor 01 below it to the",
    "east, steep snowy slopes round them, scattered trees lower down; a ridgeline to the south-west.",
    "Generated by tools/maps/make_takurghar_field.mjs: edit that file and re-run it rather than this one.",
    "The peak is drawn by hand, not traced from a map; it stands at about 3,190 m (10,469 ft). The chalks' numbers and",
    "the al-Qaeda figures are the sources'; their split is ours.",
    "",
    "What happened, briefly: early on 4 March 2002, in Operation Anaconda, a SEAL team trying to set up on Takur Ghar was",
    "shot off it and lost two men. The Ranger quick reaction force came in at dawn; Razor 01 was shot down on the top,",
    "and its survivors held on by the wreck with air strikes until the second chalk climbed up. At about 10:30 the Rangers",
    "took the bunkers. Seven Americans were killed on the mountain.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

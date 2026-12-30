// Builds data/fields/naktong-1950.yaml: the 1st Provisional Marine Brigade's attack on Obong-ni Ridge in the Naktong Bulge,
// 17 August 1950, on the field map at 10 m a hex. Run from this folder after editing: node make_naktong_field.mjs (no packages
// needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after Lynn Montross's US Marine
// Operations in Korea vol. I, the Warfare History Network, Wikipedia, the Marine Corps History Division and Big Board Gaming's
// historical notes): on the night of 5-6 August 1950 the North Korean 4th Division crossed the Naktong near Yongsan and held a
// bridgehead the 24th Division could not destroy. On 17 August the Marine brigade jumped off at 0800 as the left wing of a
// full-scale attack, the 9th Infantry on its right, its first objective Obong-ni Ridge, the strongpoint of the bridgehead,
// held by the North Korean 18th Regiment. After air and artillery strikes, the 2nd Battalion, 5th Marines' assault companies
// took heavy losses and the attack stalled; at 1600 Newton's 1st Battalion relieved them on the hillsides, Company A for E and
// B for D, and took Hills 102 and 109 just before dusk. Late that day four T-34s came down the main supply route and were
// knocked out by the Marines' Pershings, rocket launchers, recoilless rifles and a Corsair. Drawn with WEST AT THE TOP, so the
// Marines go up the page; the ridge, its hills and the paddies are drawn by hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 140;                 // 2200 m south to north (left to right), about 1210 m east to west
const RIDGE = c => 42 + Math.round(wobble(c / 10, 0.4, 1.3) * 3);   // Obong-ni Ridge's crest, south to north
const MSR = 196;                              // the main supply route across the north end of the ridge
function kind(c, r){
  if (Math.abs(c - MSR - wobble(r / 8, 0.9, 0.2) * 2) < 4) return ".";            // the road and its dry verges
  const d = r - RIDGE(c);
  if (c > 10 && c < 190 && Math.abs(d) < 5) return speckle(c, r, 5) ? "r" : "h";   // the crest and its knobs (Hills 102 to 153)
  if (c > 6 && c < 194 && Math.abs(d) < 22) return speckle(c, r, 4) ? "o" : "s";   // the bare, steep slopes
  return speckle(c, r, 5) ? "." : "m";                                            // rice paddies below
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [];
for (let c = 14; c < 188; c += 2) trench.push([c, RIDGE(c) + 2]);                  // the North Koreans' foxholes along the forward slope (ours)

const US = { side: 0, facing: N }, NK = { side: 1, facing: S };
const MAR = { quality: "veteran", weapon: "rifle_service", kit: "ww2_rifleman", formation: "extended", mounted: false };
const KPA = { quality: "veteran", weapon: "rifle_service", kit: "none", formation: "extended", mounted: false, prone: true };
const units = [
  unit("D Company, 2/5 Marines", US, 180, MAR, [24, 60, 112]),
  unit("E Company, 2/5 Marines", US, 180, MAR, [24, 100, 112]),
  unit("2/5 Marines' machine guns and mortars", US, 40, { ...MAR, weapon: "machine_gun", formation: "mg", prone: true, fac: true }, [4, 90, 124]),   // with the battalion's tactical air control party, Marine doctrine (Naval History, April 2006)
  unit("A Company, 1/5 Marines", US, 180, MAR, [24, 100, 128]),
  unit("B Company, 1/5 Marines", US, 180, MAR, [24, 60, 128]),
  unit("Pershings and recoilless rifles by the road", US, 10, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "m26" }, [3, 194, 100]),
  unit("18th Regiment on the ridge, south (Hills 102, 109)", NK, 450, KPA, [60, 40, RIDGE(70) + 1]),
  unit("18th Regiment on the ridge, north (Hills 117, 143)", NK, 450, KPA, [60, 110, RIDGE(140) + 1]),
  unit("North Korean machine guns", NK, 30, { ...KPA, weapon: "machine_gun", formation: "mg" }, [4, 102, RIDGE(104) + 1]),
  unit("T-34s down the supply route", NK, 16, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "t34_85" }, [2, 199, 10]),
];
led(units, {
  "E Company, 2/5 Marines": [["Lt Col Harold Roise", "Lieutenant-Colonel"]],
  "B Company, 1/5 Marines": [["Lt Col George Newton", "Lieutenant-Colonel"], ["Capt John Tobin", "Captain"], ["Capt Francis Fenton", "Captain"]],
  "A Company, 1/5 Marines": [["Capt John Stevens", "Captain"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "Jump-off", at: 1, note: "0800, after air and artillery strikes: 2/5 Marines' assault companies go up the bare slopes of Obong-ni Ridge." },
    { name: "The relief", at: 481, note: "1600: Newton's 1st Battalion relieves the battered 2nd on the hillsides, A Company for E and B for D.", arrive: ["A Company, 1/5 Marines", "B Company, 1/5 Marines"] },
    { name: "The T-34s", at: 561, note: "Late in the day four T-34s come down the main supply route (the time is our estimate).", arrive: ["T-34s down the supply route"] },
  ],
  ends: { at: 631, why: "dusk: Hills 102 and 109 taken just before it; the rest of the ridge falls next morning" },
  objective: { at: [70, RIDGE(70)], side: 0, name: "Hills 102 and 109 on Obong-ni Ridge", radius: 12 },
  id: "naktong-1950", name: "Obong-ni Ridge, Naktong Bulge, 17 August 1950", sides: ["Marines", "North Koreans"], table: "korea-1950-53-hospitalized",
  travel: { map: "naktong-1950", place: "Obong-ni Ridge", within: 2, sides: ["United Nations", "North Koreans"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}", up: "W",
  grid, units, hexWorks: { trench },
  support: [
    { name: "Marine artillery (105-mm howitzers)", side: 0, kind: "howitzer", tubes: 18 },
    { name: "Corsairs of VMF-214 and VMF-323", side: 0, kind: "fighter_bomber", tubes: 4 },   // MAG-33's two Corsair squadrons, from the escort carriers (Naval History, April 2006); the four on call are ours
    { name: "North Korean mortars", side: 1, kind: "mortar", tubes: 8 },
  ],
  header: [
    `Obong-ni Ridge in the Naktong Bulge, 17 August 1950, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m south to north and 1210 m east to`,
    "west, with WEST AT THE TOP: the paddies across the bottom where the Marines start, the ridge's bare slopes and its crest of",
    "knobs (Hills 102 and 109 on the left, 117 and 143 to the right), and the main supply route across its north end.",
    "Generated by tools/maps/make_naktong_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The four T-34s are the sources'; the companies' strengths and every other number are ours.",
    "",
    "What happened, briefly: on 17 August 1950 the 1st Provisional Marine Brigade attacked the North Korean 4th Division's",
    "bridgehead in the Naktong Bulge. The 2nd Battalion, 5th Marines' assault on Obong-ni Ridge stalled with heavy losses;",
    "the 1st Battalion relieved it at 1600 and took Hills 102 and 109 by dusk, and four T-34s were destroyed on the supply",
    "route. The ridge fell next morning and the bridgehead collapsed.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

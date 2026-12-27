// Builds data/fields/little-bighorn-1876.yaml: one sector of the field of the Little Bighorn, 25 June 1876
// (Custer's fight on the ridge), on the field map at 10 m a hex. Run from this folder after editing: node
// make_little_bighorn_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: Custer's five companies came down Medicine Tail Coulee
// toward the ford below the Miniconjou, Sans Arc and Cheyenne camps; companies E and F fell back up Deep
// Coulee while C, I and L held a high ridge, and they reunited on Battle Ridge. Warriors on Greasy Grass
// Ridge fired on them; Company L fought on Calhoun Hill at the ridge's southern end; Crazy Horse's charge cut
// down C and I as they made for Last Stand Hill at its northern end; men who ran toward Deep Ravine were
// overwhelmed (the NPS brochure, npshistory.com). The ridges, coulees, ravine and river are drawn by hand
// to that shape, not traced from any map, and are approximate. The village, across the river to the west,
// and Reno's fight four miles south are off the map. Custer's movements "have never been determined", the
// NPS says; the deployment is one reading, in our own words, with round numbers for play.
import { N, S, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 200, ROWS = 180;                 // 2000 m east to west, about 1560 m north to south
const RIDGE = r => 120 + (r - 40) * 0.45;     // Battle Ridge, from Last Stand Hill (north) to Calhoun Hill (south-east)
function kind(c, r){
  if (c < 10 + r * 0.08 + wobble(r / 4, 0.7, 1.3)) return "m";                                        // the Little Bighorn and its brushy bottom
  if (patch(c, r, { cx: 122, cy: 40, rx: 10, ry: 7, a: 0.3, b: 1.9 })) return "h";                     // Last Stand Hill
  if (patch(c, r, { cx: 164, cy: 134, rx: 11, ry: 8, a: 1.4, b: 0.6 })) return "h";                    // Calhoun Hill
  if (r > 40 && r < 134 && Math.abs(c - RIDGE(r)) <= 4) return "h";                                     // Battle Ridge
  if (patch(c, r, { cx: 108, cy: 142, rx: 18, ry: 6, a: 2.0, b: 0.2 })) return "h";                    // Greasy Grass Ridge
  const t = (122 - c) / 100;                                                                            // Deep Ravine, from below Last Stand Hill down to the river
  if (t >= 0 && t <= 1 && Math.abs(r - (48 + t * 40 + wobble(t * 9, 0.4, 1.1))) <= 2) return "r";
  if (r > 160 && Math.abs(r - (168 + wobble(c / 6, 1.2, 0.8))) <= 2) return "r";                       // Medicine Tail Coulee, down to the ford
  if (Math.abs(c - (RIDGE(r) - 16)) <= 2 && r > 70 && r < 130) return "r";                             // the coulee west of the ridge, where Company C charged
  return ".";                                                                                           // grass and sage
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]) ----------
const US = { side: 0, facing: S }, NATIONS = { side: 1, facing: N };
const TROOP = { quality: "regular", weapon: "breechloader", kit: "none", formation: "open", mounted: false };   // Springfield carbines (ours: the brochure names no weapons); the revolvers are left out, as the arrow table offers none
const BOWS = { quality: "veteran", weapon: "bow", kit: "none", formation: "open", mounted: true };
const FOOT = { ...BOWS, mounted: false };
const GUNS = { ...FOOT, weapon: "breechloader" };   // warriors with rifles, some of them repeaters
// Leaders from the accounts (heroes.field_leaders; the NPS brochure; Wikipedia). The warriors had war
//   leaders, not ranks: their names are given as leaders with the role "War leader".
const units = [
  unit("Company L (Calhoun) on Calhoun Hill", US, 45, TROOP, [5, 160, 130]),
  unit("Companies C and I (Keogh) on Battle Ridge", US, 80, TROOP, [6, 144, 98]),
  unit("Companies E and F (Yates), with Custer", US, 85, TROOP, [6, 118, 48]),
  unit("Warriors on Greasy Grass Ridge (rifles)", NATIONS, 300, GUNS, [12, 100, 142]),
  unit("Lame White Man's Cheyenne (the coulee)", NATIONS, 200, FOOT, [8, 112, 112]),
  unit("Warriors in Deep Ravine", NATIONS, 300, FOOT, [10, 60, 78]),
  unit("Gall, Crow King and Two Moons (against Calhoun Hill)", NATIONS, 500, BOWS, [15, 150, 166]),
  unit("Crazy Horse and White Bull (round the north)", NATIONS, 500, BOWS, [15, 176, 12]),
];
led(units, {
  "Company L (Calhoun) on Calhoun Hill": [["James Calhoun", "First Lieutenant"]],
  "Companies C and I (Keogh) on Battle Ridge": [["Myles Keogh", "Captain"]],
  "Companies E and F (Yates), with Custer": [["George A. Custer", "Lieutenant-Colonel"], ["George Yates", "Captain"], ["Tom Custer", "Captain"], ["William Cooke", "First Lieutenant"]],
  "Lame White Man's Cheyenne (the coulee)": [["Lame White Man", "War leader"]],
  "Gall, Crow King and Two Moons (against Calhoun Hill)": [["Gall", "War leader"], ["Crow King", "War leader"], ["Two Moons", "War leader"]],
  "Crazy Horse and White Bull (round the north)": [["Crazy Horse", "War leader"], ["White Bull", "War leader"]],
});

writeField({
  phases: [   // an exchange is about a minute; the NPS gives no clock times for Custer's fight, so all are our estimates
    { name: "Back from the ford", at: 1, note: "About 16:00 (est.) companies E and F fall back from Medicine Tail Ford up Deep Coulee; C, I and L hold the high ridge, perhaps to draw Benteen. Warriors take up positions on Greasy Grass Ridge and fire on the ridge." },
    { name: "Lame White Man's charge", at: 16, note: "Company C charges into the coulee, is driven back to the ridge and mostly killed; Lame White Man, who led the attack, falls soon after (the time is our estimate)." },
    { name: "Calhoun Hill", at: 26, note: "Gall, Crow King, Two Moons and others overrun Company L on Calhoun Hill and stampede the horses (the time is our estimate).", arrive: ["Gall, Crow King and Two Moons (against Calhoun Hill)"] },
    { name: "Crazy Horse's charge", at: 36, note: "A charge led by Crazy Horse and White Bull cuts down the men of C and I as they try to reach Last Stand Hill (the time is our estimate).", arrive: ["Crazy Horse and White Bull (round the north)"] },
    { name: "Last Stand Hill", at: 51, note: "Custer and about 41 men shoot their horses for breastworks on the hill; some who run or charge toward Deep Ravine are overwhelmed (the time is our estimate)." },
  ],
  ends: { at: 76, why: "Custer's battalion destroyed, a little over an hour by our estimate (no source read gives clock times), from about 16:00" },
  objective: { at: [122, 40], side: 1, name: "Last Stand Hill", radius: 5 },
  id: "little-bighorn-1876", name: "The Little Bighorn, 25 June 1876 (Custer's fight)", sides: ["US Army", "Lakota, Cheyenne and Arapaho"], table: "indian-wars-1865-71-arrows",
  travel: { map: "little-bighorn-1876", place: "Last Stand Hill", within: 2, sides: ["US Army", "Lakota and Cheyenne"] },
  weather: "{cond: fair, wind: calm, dir: S, ground: {mud: 0, snow: 0}}",
  grid, units,
  // The camps along the river's west bank, just across from the ridge (the NPS): where the bands could get
  // more arrows and cartridges, as their own map edge is far behind them (the project's little-bighorn-study).
  dumps: [{ at: [12, 70], side: 1 }, { at: [16, 160], side: 1 }],
  header: [
    `One sector of the field of the Little Bighorn, 25 June 1876: Custer's fight, at 10 m a hex: ${COLS} x ${ROWS}`,
    "hexes, about 2000 m east to west and 1560 m north to south, north at the top, the river along the west.",
    "Generated by tools/maps/make_little_bighorn_field.mjs: edit that file and re-run it rather than this one.",
    "The ridges, coulees, ravine and river are drawn by hand to the shape the accounts give, not traced from",
    "any map. The village and Reno's fight are off the map. Custer's movements have never been settled;",
    "the deployment is one reading, in our own words, with round numbers for play.",
    "",
    "What happened, briefly: at dawn on 25 June the 7th Cavalry, about 600 men, found the great village of",
    "the Lakota, Cheyenne and Arapaho on the Little Bighorn, about 7,000 people with 1,500 to 2,000",
    "warriors. Custer split the regiment. Reno attacked the south end of the village and was driven back",
    "onto the bluffs. Custer took five companies, about 210 men, north along the bluffs and down Medicine",
    "Tail Coulee toward a ford, sending word for Benteen to 'be quick'. Driven back from the ford, his",
    "companies gathered on Battle Ridge. Warriors coming from the Reno fight and the camps surrounded",
    "them: Calhoun Hill was overrun, Crazy Horse's charge broke Keogh's companies, and on Last Stand Hill",
    "Custer and the last of his men were killed. None of the five companies survived. The weapons are",
    "ours: Springfield carbines for the troopers (their revolvers left out), bows and rifles for the warriors.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

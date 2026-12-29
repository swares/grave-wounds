// Builds data/fields/anloc-1972.yaml: the first North Vietnamese assault on An Loc, 13 April 1972, on the field map at 10 m a hex.
// Run from this folder after editing: node make_anloc_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after Wikipedia, HistoryNet, the US
// Army ("Send Me Some Stukas!"), Texas Tech's Vietnam Archive, James Willbanks via RallyPoint and the University of North Texas
// Press history): in April 1972 the 9th Division was sent against An Loc, capital of Binh Long province, while the 5th took Loc
// Ninh and the 7th cut Highway 13. The ARVN 5th Division under Brigadier General Le Van Hung held the town with about 3,500
// soldiers: its fresh 8th Regiment, flown in on 12 April, the 7th Regiment short a battalion, the 3rd Ranger Group and the local
// forces. On the morning of 13 April, after an artillery barrage, the North Vietnamese attacked from the north-east with about
// forty T-54 and PT-76 tanks, which came down the main north-south street without infantry; an ARVN soldier knocked out one of the
// leading tanks with an M72 LAW, and the defenders went on to kill more. Within hours much of the northern part of the town was
// lost; massive air strikes halted the attack, and the ARVN held the south. The town, its streets and the rubber round it are
// drawn by hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField, at } from "./field_lib.mjs";

const COLS = 140, ROWS = 170;                 // 1400 m west to east, about 1470 m north to south
const STREET = 70;                            // the main north-south street (Highway 13 through the town)
function kind(c, r){
  if (Math.abs(c - STREET) < 2) return ".";                                       // the main street
  if (r % 20 === 0 && c > 24 && c < 116) return ".";                              // cross streets
  if (c > 24 && c < 116 && r > 20 && r < 150) return speckle(c, r, 6) ? "x" : "T";   // the town: houses, shops, rubble
  return speckle(c, r, 4) ? "." : "F";                                            // the rubber plantations round the town
}
const grid = groundGrid(COLS, ROWS, kind);
// The defenders sheltered under the town: "more than 7,000 shells and rockets" in 15 hours drove them and the trapped civilians
// underground (HistoryNet), and they came up from their bunkers and foxholes to meet the attacks (Lam Quang Thi, Hell in An Loc,
// University of North Texas Press). Every house and heap of rubble in the town is a cellar; which ones had them is ours.
const cellar = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if ("Tx".includes(kind(c, r))) cellar.push([c, r]);

const RV = { side: 0, facing: N }, NV = { side: 1, facing: S };
const ARVN = { quality: "regular", weapon: "rifle_assault", kit: "vietnam_army", formation: "extended", mounted: false, prone: true };
const PAVN = { quality: "veteran", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false };
const units = [
  at("8th Regiment in the north of the town", RV, 800, ARVN, 40, [56, 36], N),
  at("3rd Ranger Group on the north-east edge", RV, 500, ARVN, 24, [98, 40], N),
  at("7th Regiment in the south", RV, 600, ARVN, 40, [64, 110], N),
  at("Regional and Popular Forces", RV, 400, { ...ARVN, quality: "green" }, 30, [64, 132], N),
  at("Anti-tank teams with M72 LAWs", RV, 60, { ...ARVN, weapon: "rpg" }, 6, [STREET + 3, 70], N),
  // the advisers worked with the USAF forward air controllers overhead, finding the targets and adjusting the strikes
  // (HistoryNet, "An Loc heroes"); their number and place, with the division's headquarters, are ours
  at("US advisers with the 5th Division", RV, 6, { ...ARVN, quality: "veteran", fac: true }, 1, [66, 118], N),
  at("T-54s and PT-76s down the main street", NV, 160, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "tank", model: "t54" }, 3, [STREET, 18], S),   // the PT-76s among them not drawn apart
  at("9th Division regiment from the north-east", NV, 1500, PAVN, 50, [106, 14], S),
  at("9th Division regiment from the north", NV, 1200, PAVN, 44, [40, 10], S),
];
led(units, {
  "7th Regiment in the south": [["Brig Gen Le Van Hung", "Brigadier General"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "The barrage and the tanks", at: 1, note: "Shortly after daybreak, after the barrage: tanks and infantry attack from the north-east, the tanks down the main street without infantry." },
    { name: "Air strikes", at: 181, note: "Massive air strikes on the attackers in the northern half of the town (the time is our estimate).", arrive: ["Tactical air (F-4s, A-7s, A-37s)"] },
  ],
  ends: { at: 361, why: "the attack halted: the North Vietnamese hold much of the north, the ARVN the south (the length is our estimate)" },
  objective: { at: [64, 118], side: 1, name: "the 5th Division's headquarters in the south of the town", radius: 12 },
  id: "anloc-1972", name: "An Loc, 13 April 1972", sides: ["South Vietnamese", "North Vietnamese"], table: "vietnam-1965-70-hospitalized",
  travel: { map: "anloc-1972", place: "An Loc", within: 1, sides: ["South Vietnamese", "North Vietnamese"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { cellar },
  support: [
    // a forward air controller over the town directed F-4s, A-7s, A-37s and Cobra and C-130 gunships (Time, 1972);
    // the B-52 strikes, on the approaches, are left out; the split and the numbers are ours
    { name: "Cobra gunships", side: 0, kind: "gunship", tubes: 8 },
    { name: "Tactical air (F-4s, A-7s, A-37s)", side: 0, kind: "fighter_bomber", tubes: 16 },
    { name: "North Vietnamese artillery and rockets", side: 1, kind: "howitzer", tubes: 40 },
  ],
  header: [
    `An Loc, 13 April 1972, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1400 m west to east and 1470 m north to south, north at the top:`,
    "the town's houses and rubble (buildings) on a grid of streets, the main north-south street through the middle, and the",
    "rubber plantations round it.",
    "Generated by tools/maps/make_anloc_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. The forty tanks and the defenders' 3,500 are the sources'; their split, the guns and the",
    "North Vietnamese infantry are ours. The 5th Division's own guns were destroyed; its support is air power, talked on by its",
    "US advisers.",
    "",
    "What happened, briefly: on 13 April 1972, in the Easter Offensive, the North Vietnamese 9th Division attacked An Loc behind",
    "a barrage with about forty T-54 and PT-76 tanks. The tanks came down the streets without infantry and were knocked out with",
    "M72 LAWs; the attackers took much of the northern part of the town before air strikes halted them, and the ARVN held the",
    "south. The siege went on until June.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

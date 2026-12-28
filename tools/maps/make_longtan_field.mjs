// Builds data/fields/longtan-1966.yaml: D Company, 6 RAR in the Long Tan rubber plantation, 18 August 1966, on the field map
// at 10 m a hex. Run from this folder after editing: node make_longtan_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "korea-vietnam-ii-research", after the Australian War Memorial,
// the Anzac Portal, the Australian Army's Cove, the Shrine of Remembrance, HistoryNet and Wikipedia): D Company, 108 men under
// Major Harry Smith, with a three-man New Zealand artillery observer party, went into the abandoned Long Tan rubber plantation
// east of Nui Dat after the base was mortared. In the afternoon 11 Platoon struck the Viet Cong and was cut off; the company,
// outnumbered at least ten to one, held against massed attacks for three hours in a monsoon downpour, under the guns of the
// task force. Two RAAF Iroquois dropped ammunition under fire; at 6.25 pm 3 Troop's APCs, carrying A Company, attacked from
// the west into D445 Battalion and reached the defenders after last light. The plantation, its tracks and the company's
// positions are drawn by hand, not traced from any map.
import { N, S, wobble, speckle, patch, groundGrid, unit, led, writeField, at } from "./field_lib.mjs";

const COLS = 160, ROWS = 140;                 // 1600 m west to east, about 1210 m north to south
function kind(c, r){
  if (c % 22 === 0 || (r > 60 && r < 62)) return ".";                             // the cart tracks through the rubber
  if (c > 140) return speckle(c, r, 3) ? "F" : "o";                               // the jungle edge to the east
  return speckle(c, r, 6) ? "." : "F";                                            // the rubber trees in their rows, with gaps
}
const grid = groundGrid(COLS, ROWS, kind);

const AU = { side: 0, facing: 0 }, VC = { side: 1, facing: 3 };
const DIGGER = { quality: "veteran", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false, prone: true };
const VIET = { quality: "veteran", weapon: "rifle_assault", kit: "none", formation: "extended", mounted: false };
const units = [
  at("11 Platoon (cut off forward)", AU, 28, DIGGER, 4, [96, 60], 0),
  at("10 Platoon", AU, 28, DIGGER, 4, [80, 48], 0),
  at("12 Platoon", AU, 28, DIGGER, 4, [76, 74], 0),
  at("D Company headquarters, the gunners' observers and the M60s", AU, 24, { ...DIGGER, weapon: "machine_gun", formation: "mg" }, 3, [70, 62], 0),
  at("3 Troop's APCs with A Company", AU, 90, { quality: "regular", weapon: "machine_gun", kit: "none", formation: "armour", mounted: false, vehicle: "apc" }, 6, [10, 70], 0),
  at("275th Regiment battalion (the frontal attacks)", VC, 600, VIET, 30, [128, 60], 3),
  at("275th Regiment battalion round the north", VC, 450, VIET, 24, [110, 18], 4),
  at("275th Regiment battalion round the south", VC, 450, VIET, 24, [110, 110], 1),
  at("D445 Battalion", VC, 300, VIET, 20, [40, 96], 1),
  at("Viet Cong machine guns", VC, 20, { ...VIET, weapon: "machine_gun", formation: "mg", prone: true }, 2, [120, 50], 3),
];
led(units, {
  "D Company headquarters, the gunners' observers and the M60s": [["Maj Harry Smith", "Major"]],
  "11 Platoon (cut off forward)": [["2Lt Gordon Sharp", "Second Lieutenant"], ["Sgt Bob Buick", "Sergeant"]],
  "3 Troop's APCs with A Company": [["Capt Charles Mollison", "Captain"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "Contact", at: 1, note: "Afternoon: 11 Platoon strikes the Viet Cong in the rubber and is cut off; the rain comes down." },
    { name: "Ammunition", at: 76, note: "Two RAAF Iroquois drop ammunition, wrapped in blankets, into the company's position under fire (the time is our estimate)." },
    { name: "The APCs", at: 161, note: "6.25 pm: 3 Troop's APCs, carrying A Company, attack from the west into D445 Battalion.", arrive: ["3 Troop's APCs with A Company"] },
  ],
  ends: { at: 211, why: "after last light the APCs reach D Company and the Viet Cong break off (the length is our estimate)" },
  objective: { at: [80, 60], side: 1, name: "D Company's position", radius: 10 },
  id: "longtan-1966", name: "Long Tan, 18 August 1966", sides: ["Australians", "Viet Cong"], table: "vietnam-1965-70-hospitalized",
  travel: { map: "longtan-1966", place: "Long Tan rubber plantation", within: 1, sides: ["Australians", "Viet Cong"] },
  weather: "{cond: heavy_rain, wind: breeze, dir: S, ground: {mud: 2, snow: 0}}",
  grid, units,
  support: [
    // df: the New Zealand observer called the guns down round the company, on the map, through the rain (the sources): a defensive fire plan
    { name: "1st Field Regiment's 105-mm pack howitzers", side: 0, kind: "howitzer", tubes: 18, df: true },
    { name: "A Battery, US 2/35th Artillery (155-mm)", side: 0, kind: "howitzer", tubes: 6, df: true },
    // unplanned: an encounter battle (DVA Anzac Portal); the mortars fired in the fight, but on what they saw, with no fix on D Company before it
    { name: "Viet Cong mortars", side: 1, kind: "mortar", tubes: 6, unplanned: true },
  ],
  header: [
    `The Long Tan rubber plantation, 18 August 1966, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1600 m west to east and 1210 m north to`,
    "south, north at the top: the rubber trees in their rows (woods, with gaps), the cart tracks through them, and the jungle",
    "edge on the east. A monsoon downpour (heavy rain) and deep mud.",
    "Generated by tools/maps/make_longtan_field.mjs: edit that file and re-run it rather than this one.",
    "All of it is drawn by hand. D Company's 108 and the six 155-mm guns are the sources'; the split between the platoons,",
    "the other guns, the APCs' load and every Viet Cong number are ours, inside the accounts' 700 to 2,500.",
    "",
    "What happened, briefly: on 18 August 1966, two days after the Australian base at Nui Dat was mortared, D Company, 6 RAR,",
    "108 men, ran into the Viet Cong 275th Regiment and D445 Battalion in the Long Tan rubber plantation. Cut off and",
    "outnumbered, it held for three hours in a monsoon downpour under its guns, until APCs with A Company broke through at",
    "last light. 18 Australians were killed; 245 Viet Cong bodies were counted.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

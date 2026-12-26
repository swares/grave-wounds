// Builds data/fields/guilford-1781.yaml: the field of Guilford Courthouse, 15 March 1781, on the field
// map at 10 m a hex. Run from this folder after editing: node make_guilford_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: the British crossed Little Horsepen Creek and
// came up the road across a plantation's open fields, with woodland on both flanks. Greene's first
// line stood behind a rail fence at the edge of the woods; his second line was in heavy woods some
// 350 yards behind it; his third, the Continentals, stood about 550 yards to the right rear on a
// slight rise in the clearing round the courthouse (Wikipedia; the American Battlefield Trust; the
// NPS). The ground is drawn by hand to that shape, not traced from any map, and is approximate; the
// road, which ran from the south-west, is drawn running up the field from the south. The fence is
// drawn as a hedge (cover 10). The deployment is the three lines as most accounts give them, in our
// own words; numbers are round figures for play, from the regimental strengths the accounts give
// (the project's guilford-research doc).
import { N, S, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 200, ROWS = 160;                 // 2000 m east to west, about 1390 m north to south
const FENCE = 100;                            // the first line's rail fence runs along this row
const ROAD = c => Math.abs(c - 99) <= 1;      // the road, a lane through the woods
const RISE = { cx: 62, cy: 22, rx: 30, ry: 9, a: 0.8, b: 1.6 };   // the slight rise the Continentals held
function kind(c, r){
  const y0 = 152 + wobble(c / 3, 0.9, 0.2), y1 = 152 + wobble((c + 1) / 3, 0.9, 0.2);
  if (r >= Math.round(Math.min(y0, y1)) && r <= Math.round(Math.max(y0, y1))) return "m";   // Little Horsepen Creek, unbroken
  if (r < 8 && c > 112 && c < 124) return "r";                                             // Guilford Courthouse and its few buildings
  if (ROAD(c)) return ".";
  const clearing = r < 36 + wobble(c / 2, 1.3, 0.5) && c > 22 + wobble(r, 0.4, 2.1) && c < 150;   // the clearing round the courthouse
  if (clearing) return patch(c, r, RISE) ? "h" : ".";
  const fields = r > FENCE && r < 150 && c > 46 + wobble(r, 2.0, 0.6) && c < 160 + wobble(r, 0.7, 1.4);   // the plantation's fields
  if (fields) return ".";
  return "F";
}
const grid = groundGrid(COLS, ROWS, kind);

// The rail fence along the woods' edge, in front of the militia: rows 99 and 100 (row 99 is odd: its
// southern neighbours are c and c+1).
const hedge = [];
for (let c = 46; c < 160; c++) for (const dc of [0, 1]) hedge.push([[c, FENCE - 1], [c + dc, FENCE]]);

// ---------- the armies (at is [width, first column, front row]) ----------
const US = { side: 0, facing: S }, GB = { side: 1, facing: N };
const RIFLES = { quality: "regular", weapon: "rifle_flintlock", kit: "none", formation: "open", mounted: false };
const MILITIA = { quality: "green", weapon: "rifle_flintlock", kit: "none", formation: "open", mounted: false };
const LINE = { quality: "regular", weapon: "musket_smoothbore", kit: "none", formation: "close", mounted: false };
const HORSE = { quality: "veteran", weapon: "saber", kit: "dragoon_helmet", formation: "close", mounted: true };
const GUNS = { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; the Wikipedia order of battle). Greene and
//   Cornwallis, who led no one unit, are not on the map.
const units = [
  unit("Washington's dragoons", US, 90, HORSE, [3, 10, 90]),
  unit("Lynch's riflemen", US, 200, RIFLES, [10, 18, 97]),
  unit("Kirkwood's Delaware company", US, 80, { ...LINE, quality: "veteran", formation: "open" }, [4, 32, 98]),
  unit("Butler's North Carolina militia", US, 500, MILITIA, [25, 50, 100]),
  unit("Singleton's guns", US, 20, GUNS, [1, 98, 102]),
  unit("Eaton's North Carolina militia", US, 500, MILITIA, [25, 102, 100]),
  unit("Campbell's riflemen", US, 200, RIFLES, [10, 162, 97]),
  unit("Lee's Legion infantry", US, 80, { ...LINE, quality: "veteran", formation: "open" }, [4, 174, 98]),
  unit("Lee's Legion horse", US, 75, HORSE, [3, 182, 90]),
  unit("Stevens's Virginia militia", US, 600, { ...LINE, quality: "green" }, [30, 55, 66]),
  unit("Lawson's Virginia militia", US, 600, { ...LINE, quality: "green" }, [30, 103, 66]),
  unit("Huger's Virginia Continentals", US, 780, LINE, [20, 38, 22]),
  unit("Finley's guns", US, 20, GUNS, [1, 60, 24]),
  unit("1st Maryland", US, 330, { ...LINE, quality: "veteran" }, [9, 63, 22]),
  unit("2nd Maryland", US, 300, { ...LINE, quality: "green" }, [9, 74, 22]),
  unit("Jägers and Guards light infantry", GB, 150, { ...RIFLES, quality: "veteran" }, [6, 44, 138]),
  unit("33rd Foot", GB, 320, { ...LINE, quality: "veteran" }, [9, 58, 140]),
  unit("23rd Fusiliers", GB, 260, { ...LINE, quality: "veteran" }, [8, 74, 140]),
  unit("Macleod's guns", GB, 30, GUNS, [2, 96, 142]),
  unit("71st Highlanders", GB, 240, { ...LINE, quality: "veteran" }, [7, 106, 140]),
  unit("Regiment von Bose", GB, 310, { ...LINE, quality: "veteran" }, [9, 118, 140]),
  unit("1st Guards", GB, 220, { ...LINE, quality: "veteran" }, [7, 132, 145]),
  unit("2nd Guards and the grenadiers", GB, 300, { ...LINE, quality: "veteran" }, [8, 82, 147]),
  unit("Tarleton's Legion dragoons", GB, 160, { ...HORSE, quality: "regular" }, [5, 96, 156]),
];
led(units, {
  "Washington's dragoons": [["William Washington", "Lieutenant-Colonel"]],
  "Lynch's riflemen": [["Charles Lynch", "Colonel"]],
  "Kirkwood's Delaware company": [["Robert Kirkwood", "Captain"]],
  "Butler's North Carolina militia": [["John Butler", "Brigadier-General"]],
  "Singleton's guns": [["Anthony Singleton", "Captain"]],
  "Eaton's North Carolina militia": [["Thomas Eaton", "Brigadier-General"]],
  "Campbell's riflemen": [["William Campbell", "Colonel"]],
  "Lee's Legion horse": [["Henry Lee", "Lieutenant-Colonel"]],
  "Stevens's Virginia militia": [["Edward Stevens", "Brigadier-General"]],
  "Lawson's Virginia militia": [["Robert Lawson", "Brigadier-General"]],
  "Huger's Virginia Continentals": [["Isaac Huger", "Brigadier-General"]],
  "Finley's guns": [["Ebenezer Finley", "Captain"]],
  "1st Maryland": [["Otho Williams", "Colonel"], ["John Gunby", "Colonel"], ["John Eager Howard", "Lieutenant-Colonel"]],
  "2nd Maryland": [["Benjamin Ford", "Lieutenant-Colonel"]],
  "33rd Foot": [["James Webster", "Lieutenant-Colonel"]],
  "71st Highlanders": [["Alexander Leslie", "Major-General"]],
  "Regiment von Bose": [["Johann du Buy", "Major"]],
  "1st Guards": [["Chapple Norton", "Lieutenant-Colonel"]],
  "2nd Guards and the grenadiers": [["Charles O'Hara", "Brigadier-General"], ["James Stuart", "Lieutenant-Colonel"]],
  "Macleod's guns": [["John Macleod", "Lieutenant"]],
  "Tarleton's Legion dragoons": [["Banastre Tarleton", "Lieutenant-Colonel"]],
});

writeField({
  phases: [   // an exchange is about a minute; times from Wikipedia and myrevolutionarywar.com, rounded; (est.) marks an estimate
    { name: "The guns", at: 1, note: "About 13:30 Cornwallis's column comes out of the woods on the road; Singleton's guns open and Macleod's answer." },
    { name: "The British advance across the fields", at: 21, note: "About 13:50 (est.) the British line advances on the fence; at about 150 yards the militia open fire." },
    { name: "The militia fall back", at: 36, note: "The North Carolina militia fire a last volley and fall back through the woods (the time is our estimate)." },
    { name: "The second line, in the woods", at: 46, note: "A hard, broken fight among the trees with the Virginia militia (the time is our estimate)." },
    { name: "The third line", at: 91, note: "About 15:00 (est.) the British come out into the clearing. Webster is thrown back; the 2nd Guards break the 2nd Maryland and take Finley's guns; Washington's dragoons charge them." },
    { name: "Grapeshot into the melee", at: 106, note: "Cornwallis has his guns fire into the struggle, hitting both sides (the time is our estimate)." },
    { name: "Greene withdraws", at: 121, note: "About 15:30 Greene withdraws, covered by his Virginia Continentals." },
  ],
  ends: { at: 121, why: "Greene withdraws about 15:30 (Wikipedia), from 13:30" },
  objective: { at: [70, 22], side: 1, name: "the Continentals' rise by the courthouse", radius: 6 },
  id: "guilford-1781", name: "Guilford Courthouse, 15 March 1781", sides: ["Americans", "British"], table: "revolution-1775-83-all-hits",
  travel: { map: "guilford-1781", place: "Guilford Courthouse", within: 2, sides: ["Americans", "British"] },
  weather: "{cond: fair, wind: calm, dir: NW, ground: {mud: 1, snow: 0}}",
  grid, units, edgeWorks: { hedge },
  header: [
    `The field of Guilford Courthouse, 15 March 1781, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2000 m`,
    "east to west and 1390 m north to south, north at the top, the British coming up from the south.",
    "Generated by tools/maps/make_guilford_field.mjs: edit that file and re-run it rather than this one.",
    "The fields, the fence, the woods, the clearing and its rise, and the creek are drawn by hand to",
    "the shape the accounts give, not traced from any map; the road ran from the south-west and is",
    "drawn running up the field. The deployment is Greene's three lines as most accounts give them,",
    "in our own words, with round numbers for play.",
    "",
    "What happened, briefly: Greene drew up in three lines, as Morgan had at Cowpens: North Carolina",
    "militia behind a rail fence, Virginia militia in the woods behind, and his Continentals in the",
    "clearing by the courthouse. The British crossed Little Horsepen Creek and advanced across the",
    "fields under fire. The North Carolinians fired and fell back; the Virginians fought a long,",
    "broken fight in the woods. In the clearing the 1st Maryland threw back Webster's attack, but",
    "the 2nd Guards broke the 2nd Maryland and took two guns, until Washington's dragoons and the",
    "1st Maryland drove into them. Cornwallis had his guns fire grapeshot into the struggle. Greene",
    "withdrew in good order, leaving Cornwallis the field and a quarter of his army lost. The ground",
    "was soft from the winter rains (the NPS). The guns: two six-pounders in the first line and two",
    "in the third, three British.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

// Builds data/fields/antietam-1862.yaml: one sector of the field of Antietam, 17 September 1862 (the
// Sunken Road), on the field map at 10 m a hex. Run from this folder after editing: node
// make_antietam_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: the Sunken Road was an eroded farm lane between rail
// fences, sunk up to four feet deep in places and about 800 yards long, joining the Hagerstown and
// Boonsboro turnpikes halfway between Sharpsburg and Antietam Creek. A low ridge ran along its front,
// with William Roulette's farm beyond; the Piper farm lay behind it (Wikipedia, "Bloody Lane" and
// "Battle of Antietam"; the Antietam tablets). The lane's bend, the ridge, the farms and the
// cornfield are drawn by hand to that shape, not traced from any map, and are approximate. The lane
// is drawn as a trench (works.yaml): a natural trench, as the accounts call it. The rest of the
// battle (the Cornfield to the north, Burnside's Bridge to the south) is off the map. Numbers are
// round figures for play, from the division strengths in Wikipedia.
import { N, S, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 160, ROWS = 140;                 // 1600 m east to west, about 1210 m north to south
const LANE = c => c <= 75 ? 70 - (c - 30) * 0.12 : 64.6 + (c - 75) * 0.18;   // the lane: rising gently to its bend (east of middle), then running south-east
const RIDGE = { cx: 75, cy: 52, rx: 60, ry: 7, a: 0.9, b: 1.7 };            // the low ridge in front of it
function kind(c, r){
  if (c > 112 && c < 128 && r > 14 && r < 26) return "T";                 // the Roulette farm
  if (c > 60 && c < 74 && r > 112 && r < 122) return "T";                 // the Piper farm
  if (c > 40 && c < 100 && r > 86 && r < 108) return "o";                 // Piper's cornfield, behind the lane
  if (patch(c, r, RIDGE)) return "h";
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [];
for (let c = 30; c <= 125; c++) trench.push([c, Math.round(LANE(c))]);

// ---------- the armies (at is [width, first column, front row]) ----------
const US = { side: 0, facing: S }, CS = { side: 1, facing: N };
const RIFLE = { quality: "regular", weapon: "rifle_musket", kit: "none", formation: "close", mounted: false };
const GUNS = { quality: "regular", weapon: "artillery_acw", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; Wikipedia). Sumner, D.H. Hill and Longstreet, who led
//   no one unit, are not on the map.
const units = [
  unit("Rodes's Alabama brigade (the lane, west)", CS, 850, { ...RIFLE, quality: "veteran" }, [18, 30, 69]),
  unit("G.B. Anderson's North Carolina brigade (the lane, east)", CS, 1200, { ...RIFLE, quality: "veteran" }, [26, 76, 66]),
  unit("Colquitt's and McRae's men and Cobb's Legion", CS, 450, RIFLE, [10, 20, 76]),
  unit("Confederate guns near Piper's", CS, 80, GUNS, [4, 70, 108]),
  unit("R.H. Anderson's division (coming up)", CS, 3400, RIFLE, [30, 45, 124]),
  unit("Weber's brigade", US, 1800, { ...RIFLE, quality: "green" }, [22, 40, 40]),
  unit("Morris's brigade", US, 1800, { ...RIFLE, quality: "green" }, [22, 68, 32]),
  unit("Kimball's brigade", US, 2100, { ...RIFLE, quality: "veteran" }, [24, 46, 24]),
  unit("Meagher's Irish Brigade", US, 1300, { ...RIFLE, quality: "veteran" }, [16, 96, 34]),
  unit("Caldwell's brigade", US, 1000, { ...RIFLE, quality: "veteran" }, [14, 110, 28]),
  unit("Barlow's 61st and 64th New York", US, 350, { ...RIFLE, quality: "veteran" }, [5, 132, 44]),
  unit("Brooke's brigade", US, 1300, RIFLE, [16, 100, 14]),
];
led(units, {
  "Rodes's Alabama brigade (the lane, west)": [["Robert E. Rodes", "Brigadier-General"], ["John B. Gordon", "Colonel"]],
  "G.B. Anderson's North Carolina brigade (the lane, east)": [["George B. Anderson", "Brigadier-General"]],
  "Colquitt's and McRae's men and Cobb's Legion": [["Alfred H. Colquitt", "Colonel"]],
  "R.H. Anderson's division (coming up)": [["Richard H. Anderson", "Major-General"]],
  "Weber's brigade": [["William H. French", "Brigadier-General"], ["Max Weber", "Brigadier-General"]],
  "Morris's brigade": [["Dwight Morris", "Colonel"]],
  "Kimball's brigade": [["Nathan Kimball", "Brigadier-General"]],
  "Meagher's Irish Brigade": [["Israel B. Richardson", "Major-General"], ["Thomas Francis Meagher", "Brigadier-General"]],
  "Caldwell's brigade": [["John C. Caldwell", "Brigadier-General"]],
  "Barlow's 61st and 64th New York": [["Francis C. Barlow", "Colonel"]],
});

writeField({
  phases: [   // an exchange is about a minute; times from Wikipedia and the Antietam tablets, rounded; (est.) marks an estimate
    { name: "French's first attack", at: 1, note: "About 09:30 French's division, having lost touch with Sedgwick, comes over the ridge in front of the lane. Weber's brigade loses more than 450 men in about five minutes." },
    { name: "Morris's brigade", at: 11, note: "Morris's brigade comes up behind Weber; the 108th New York loses nearly half its strength in minutes (the time is our estimate).", arrive: ["Morris's brigade"] },
    { name: "Kimball's veterans", at: 31, note: "Kimball's brigade attacks in its turn and is stopped like the others; by 10:30 French's attack is spent (the time is our estimate).", arrive: ["Kimball's brigade"] },
    { name: "Anderson's division and the Irish Brigade", at: 61, note: "About 10:30 R.H. Anderson's 3,400 come up behind the lane, and Richardson's division arrives on French's left. Meagher's Irish Brigade attacks across open ground and loses 540 men.", arrive: ["R.H. Anderson's division (coming up)", "Meagher's Irish Brigade"] },
    { name: "Caldwell and Barlow", at: 151, note: "About noon Caldwell's brigade goes in, and Barlow takes the 61st and 64th New York round the Confederate right to fire down the lane.", arrive: ["Caldwell's brigade", "Barlow's 61st and 64th New York", "Brooke's brigade"] },
    { name: "The mistaken order", at: 166, note: "Lightfoot of the 6th Alabama misunderstands an order from Rodes and turns his men about; the other regiments take it as meant for them, and the line in the lane breaks (the time is our estimate)." },
    { name: "Richardson halts", at: 211, note: "About 13:00 Richardson pulls his men back to the ridge under the fire of the guns Longstreet has massed; Richardson is mortally wounded." },
  ],
  ends: { at: 211, why: "the fighting at the lane runs from about 09:30 to 13:00 (Wikipedia; the Antietam overview)" },
  objective: { at: [75, 65], side: 0, name: "the Sunken Road", radius: 8 },
  id: "antietam-1862", name: "Antietam, 17 September 1862 (the Sunken Road)", sides: ["Union", "Confederates"], table: "acw-1861-all-hits",
  travel: { map: "antietam-1862", place: "The Sunken Road", within: 2, sides: ["Union", "Confederates"] },
  weather: "{cond: fair, wind: calm, dir: W, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { trench },
  header: [
    `One sector of the field of Antietam, 17 September 1862: the Sunken Road, at 10 m a hex: ${COLS} x ${ROWS}`,
    "hexes, about 1600 m east to west and 1210 m north to south, north at the top, the Union coming from the north.",
    "Generated by tools/maps/make_antietam_field.mjs: edit that file and re-run it rather than this one.",
    "The lane, its bend, the ridge, the farms and the cornfield are drawn by hand to the shape the",
    "accounts give, not traced from any map; the lane is drawn as a trench. The rest of the battle is",
    "off the map. The deployment is in our own words, with round numbers for play.",
    "",
    "What happened, briefly: after the dawn fighting in the Cornfield to the north, French's division",
    "of Sumner's corps lost touch with Sedgwick and veered south into D.H. Hill's division, about",
    "2,500 men in an old farm lane worn deep by wagons. From about 09:30 French sent in his brigades",
    "one after another over the ridge in front of the lane, and each was cut down. R.H. Anderson's",
    "division came up behind the Confederates, and Richardson's division on French's left; the Irish",
    "Brigade lost 540 men. About noon Barlow took two regiments round the Confederate right and fired",
    "down the lane; a misunderstood order in Rodes's brigade turned his men about, and the line broke.",
    "The road, filled with dead, was called Bloody Lane. Richardson halted under massed guns and was",
    "mortally wounded. About 5,600 men fell along its 800 yards.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

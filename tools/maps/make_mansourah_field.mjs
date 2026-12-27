// Builds data/fields/mansourah-1250.yaml: Robert of Artois's fight in the streets of Mansourah, 8 February 1250,
// on the field map at 10 m a hex. Run from this folder after editing: node make_mansourah_field.mjs
// (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "arsuf-mansourah-research", after WarHistory.org,
// historyofwar.org and Wikipedia): before first light the Templars and Robert of Artois's knights, William
// Longsword's English among them, crossed the Ashmum canal by a ford. At sunrise Robert charged the Egyptian camp
// at Gideila, two miles from the town, against orders to wait for the king; Fakhr al-Din was cut down. Robert
// pursued the fugitives into Mansourah. Baybars had the gate opened to draw them in; in the cramped streets they
// were surrounded by the Bahriyya and the townspeople, and of the 600 or so who rode in barely a handful came out.
// The town's wall, gate, streets and the palace are drawn by hand, not traced from any plan (no source read
// describes them), and the numbers on the Egyptian side are ours.
import { N, S, wobble, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 140, ROWS = 140;                 // 1400 m east to west, about 1210 m north to south
const WALL_ROW = 40, GATE_COL = 70;          // the town is south of the wall
const PALACE = { c0: 62, c1: 80, r0: 104, r1: 116 };
function street(c, r){
  if (Math.abs(c - GATE_COL) <= 2) return true;                               // the main street, from the gate to the palace
  if (r >= 84 && r <= 98 && c >= 50 && c <= 92) return true;                  // the square before the palace
  return (c % 14 === 0 || c % 14 === 1) || (r % 12 === 0 || r % 12 === 1);    // the lanes between the blocks
}
function kind(c, r){
  if (c < 10 + wobble(r / 4, 0.8, 0.2)) return "w";                            // the Nile, along the west side
  if (r < WALL_ROW) return r < 6 && c > 100 ? "r" : ".";                       // outside the wall: the road from Gideila, broken ground beyond
  if (c >= PALACE.c0 && c <= PALACE.c1 && r >= PALACE.r0 && r <= PALACE.r1) return "B";   // the sultan's palace
  return street(c, r) ? "." : "T";                                             // houses, yards and lanes
}
const grid = groundGrid(COLS, ROWS, kind);

// The wall along the town's north side, the town side first. Baybars had the gate opened: it is drawn as
// a gap on the main street (a gate in works.yaml is always barred).
const wall = [];
for (let c = 12; c < COLS; c++){
  for (const up of [[c - 1, WALL_ROW - 1], [c, WALL_ROW - 1]]){
    if (up[0] < 12) continue;
    const side = [[c, WALL_ROW], up];
    if (!(Math.abs(c - GATE_COL) <= 1 && Math.abs(up[0] - GATE_COL) <= 1)) wall.push(side);   // the open gateway, three hexes wide
  }
}

// ---------- the forces (at is [width, first column, front row]) ----------
const FR = { side: 0, facing: S }, EG = { side: 1, facing: N };
const KNIGHTS = { quality: "veteran", weapon: "sword", kit: "hauberk", formation: "close", mounted: true };
const units = [
  unit("Robert of Artois's knights", FR, 250, KNIGHTS, [5, 68, 34]),
  unit("The Templars", FR, 290, KNIGHTS, [5, 74, 22]),
  unit("William Longsword's English", FR, 60, KNIGHTS, [3, 62, 22]),
  unit("The Bahriyya (Baybars)", EG, 1000, { quality: "veteran", weapon: "spear", kit: "hauberk", formation: "close", mounted: true }, [30, 56, 86]),
  unit("Rallied men of the camp", EG, 1500, { quality: "regular", weapon: "bow", kit: "leather", formation: "open", mounted: false }, [12, 20, 60]),
  unit("Townsmen, east", EG, 1500, { quality: "green", weapon: "spear", kit: "none", formation: "close", mounted: false }, [12, 100, 60]),
  unit("Townsmen, west", EG, 1000, { quality: "green", weapon: "axe", kit: "none", formation: "close", mounted: false }, [10, 36, 78]),
];
// Leaders from the accounts (heroes.field_leaders). Ranks are their titles.
led(units, {
  "Robert of Artois's knights": [["Robert of Artois", "Count"]],
  "The Templars": [["William of Sonnac", "Master of the Temple"]],
  "William Longsword's English": [["William Longsword", "Lord"]],
  "The Bahriyya (Baybars)": [["Baybars", "Emir"], ["Faris ad-Din Aktai", "Emir"]],
});

writeField({
  phases: [   // an exchange is about a minute; no clock time survives for the fight in the town
    { name: "Into the town", at: 1, note: "After sunrise (est.): Robert, his knights, the Templars and the English ride through the open gate after the fugitives from the camp, thinking the town deserted." },
    { name: "Surrounded", at: 11, note: "The Bahriyya come at them in the streets and the townspeople from every side (the time is our estimate)." },
  ],
  ends: { at: 121, why: "the knights in the town are killed, by mid-morning (our estimate: no clock time survives)" },
  objective: { at: [71, 110], side: 0, name: "the sultan's palace", radius: 8 },
  id: "mansourah-1250", name: "Mansourah, 8 February 1250", sides: ["Crusaders", "Egyptians"], table: "sidon-1253-all-hits",
  travel: { map: "mansourah-1250", place: "Mansourah", within: 1, sides: ["Crusaders", "Egyptians"] },
  weather: "{cond: fair, wind: calm, ground: {mud: 0, snow: 0}}",
  grid, units, edgeWorks: { wall },
  header: [
    `Robert of Artois's fight in Mansourah, 8 February 1250, at 10 m a hex: ${COLS} x ${ROWS} hexes, about`,
    "1400 m east to west and 1210 m north to south, north at the top: the town's north wall and its gate,",
    "the streets and the sultan's palace, with the Nile along the west side.",
    "Generated by tools/maps/make_mansourah_field.mjs: edit that file and re-run it rather than this one.",
    "No source read describes the town: the wall, the gate, the streets and the palace are ours, drawn for",
    "play. The Egyptian forces' numbers are ours too.",
    "",
    "What happened, briefly: the Seventh Crusade was halted before Mansourah by the Ashmum canal for weeks",
    "until a local man showed it a ford. Before first light on 8 February the Templars and Robert of",
    "Artois's knights crossed. At sunrise Robert, against orders to wait for the king, charged the Egyptian",
    "camp, routed it and killed its commander, then pursued into the town. Baybars had the gate opened;",
    "in the narrow streets the knights were surrounded and nearly all killed, Robert and William",
    "Longsword among them; of about 290 Templars, five escaped. King Louis held the bank all day.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

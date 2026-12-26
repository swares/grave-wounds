// Builds data/fields/salamanca-1812.yaml: one sector of the field of Salamanca, 22 July 1812 (Leith's
// attack and Le Marchant's charge), on the field map at 10 m a hex. Run from this folder after
// editing: node make_salamanca_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: the French held a long ridge running west from the
// Greater Arapile; Maucune's division halted on it facing the village of Los Arapiles while Thomières
// marched on west. Leith's 5th Division advanced south past the village under artillery fire;
// Maucune's guns and skirmishers fell back and his foot formed squares behind the crest. Leith's
// men reached the crest soon after 17:00, Bradford's Portuguese struck Maucune's left, and Le
// Marchant's heavy dragoons rode in between Leith and Bradford, broke Maucune's battalions and then
// Brenier's, coming up behind (historyofwar.org; jemimafawr.co.uk; Wikipedia). The whole battle ran
// some 5 km along the ridge; this field holds only this sector, 2.2 km wide. Pakenham's attack on
// Thomières further west, and the fight round the Arapiles to the east, are off the map. The ridge
// and the village are drawn by hand to that shape, not traced from any map, and are approximate;
// numbers are round figures for play, from the division strengths in Wikipedia.
import { N, S, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 140;                 // 2200 m east to west, about 1210 m north to south
const CREST = c => 92 + wobble(c / 6, 0.7, 1.9);   // the line of the ridge's crest
function kind(c, r){
  if (r < 14 + wobble(c, 0.2, 1.1) && c > 160 && c < 196 + wobble(r, 1.3, 0.4)) return "r";   // Los Arapiles, the village, at the north-east corner
  if (r > CREST(c) - 6 && r < CREST(c) + 14) return "h";                                      // the ridge the French held (Monte de Azán, as some accounts call it)
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]) ----------
const ALLY = { side: 0, facing: S }, FR = { side: 1, facing: N };
const LINE = { quality: "regular", weapon: "musket_smoothbore", kit: "none", formation: "close", mounted: false };
const HORSE = { quality: "veteran", weapon: "saber", kit: "dragoon_helmet", formation: "close", mounted: true };
const GUNS = { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; the Wikipedia order of battle). Leith with
//   Greville's brigade is ours (he led the division); Wellington and Marmont, who led no one unit, are
//   not on the map.
const units = [
  unit("Bradford's Portuguese", ALLY, 1900, LINE, [38, 10, 40]),
  unit("Greville's brigade", ALLY, 2300, { ...LINE, quality: "veteran" }, [46, 62, 40]),
  unit("Pringle's brigade", ALLY, 2000, { ...LINE, quality: "veteran" }, [40, 112, 40]),
  unit("Spry's Portuguese (second line)", ALLY, 2000, LINE, [40, 84, 28]),
  unit("5th Division's guns", ALLY, 60, GUNS, [3, 100, 44]),
  unit("Le Marchant's dragoons (5th Dragoon Guards and 4th Dragoons)", ALLY, 700, HORSE, [14, 46, 24]),
  unit("3rd Dragoons (Le Marchant's second line)", ALLY, 300, HORSE, [6, 50, 16]),
  unit("Maucune's guns", FR, 80, GUNS, [4, 90, 86]),
  unit("Arnaud's brigade (15e and 66e)", FR, 2600, LINE, [32, 52, 95]),
  unit("Montfort's brigade (82e and 86e)", FR, 2400, LINE, [30, 98, 95]),
  unit("Brenier's division (coming up)", FR, 4300, LINE, [40, 50, 128]),
];
led(units, {
  "Bradford's Portuguese": [["Thomas Bradford", "Brigadier-General"]],
  "Greville's brigade": [["James Leith", "Lieutenant-General"], ["James Greville", "Lieutenant-Colonel"]],
  "Pringle's brigade": [["William Pringle", "Major-General"]],
  "Spry's Portuguese (second line)": [["William Spry", "Brigadier-General"]],
  "Le Marchant's dragoons (5th Dragoon Guards and 4th Dragoons)": [["John Gaspard Le Marchant", "Major-General"]],
  "3rd Dragoons (Le Marchant's second line)": [["William Ponsonby", "Colonel"]],
  "Arnaud's brigade (15e and 66e)": [["Antoine Maucune", "General of Division"], ["Arnaud", "General of Brigade"]],
  "Montfort's brigade (82e and 86e)": [["Montfort", "General of Brigade"]],
  "Brenier's division (coming up)": [["Antoine Brenier", "General of Division"]],
});

writeField({
  phases: [   // an exchange is about a minute; (est.) marks an estimate
    { name: "Leith advances", at: 1, note: "About 16:40 (est.) Leith's division advances past Los Arapiles in two lines under the fire of Maucune's guns; Pakenham is already rolling up Thomières to the west." },
    { name: "Maucune's squares", at: 11, note: "Maucune's skirmishers and guns fall back, and his foot form squares behind the crest (the time is our estimate)." },
    { name: "Volley and charge", at: 21, note: "Soon after 17:00 Leith's men reach the crest. A French volley wounds Leith; the British fire and charge, and Bradford's Portuguese strike Maucune's left." },
    { name: "Le Marchant charges", at: 26, note: "As Maucune's battalions try to shake out into line, Le Marchant's dragoons ride in between Leith and Bradford and break the 66e, then the 15e (the time is our estimate)." },
    { name: "Brenier comes up", at: 36, note: "Brenier's division, winded from a rapid march and still in column, tries to form and is driven back by the dragoons. Le Marchant is killed late in the fight (the time is our estimate).", arrive: ["Brenier's division (coming up)"] },
  ],
  ends: { at: 61, why: "Maucune's and Brenier's divisions broken within about the hour (our estimate), from about 16:40" },
  objective: { at: [84, 92], side: 0, name: "Maucune's crest", radius: 6 },
  id: "salamanca-1812", name: "Salamanca, 22 July 1812 (Le Marchant's charge)", sides: ["Allies", "French"], table: "peninsular-1808-14-all-hits",
  travel: { map: "salamanca-1812", place: "Los Arapiles", within: 2, sides: ["Allies", "French"] },
  weather: "{cond: fair, wind: calm, dir: N, ground: {mud: 0, snow: 0}}",
  grid, units,
  header: [
    `One sector of the field of Salamanca, 22 July 1812, at 10 m a hex: ${COLS} x ${ROWS} hexes, about`,
    "2200 m east to west and 1210 m north to south, north at the top, the French on the ridge to the south.",
    "Generated by tools/maps/make_salamanca_field.mjs: edit that file and re-run it rather than this one.",
    "The ridge and the village are drawn by hand to the shape the accounts give, not traced from any",
    "map. The battle ran some 5 km along the ridge; this is only the sector of Leith's attack and Le",
    "Marchant's charge. The deployment is in our own words, with round numbers for play.",
    "",
    "What happened, briefly: after a stormy night, Marmont sent his divisions west along the ridge",
    "south of Salamanca to cut Wellington off from the Ciudad Rodrigo road. They strung out. Wellington",
    "saw the gap and attacked. Pakenham's 3rd Division fell on Thomières at the western end and",
    "destroyed his division. Leith's 5th Division advanced on Maucune, who had halted facing the",
    "village of Los Arapiles; Maucune's foot formed squares behind the crest. Leith's men fired and",
    "charged, Bradford's Portuguese struck the French left, and as Maucune's battalions tried to form",
    "line Le Marchant's heavy dragoons rode into them, broke battalion after battalion, and then",
    "broke Brenier's division coming up behind. Le Marchant was killed. Clausel's counter-attack",
    "further east was stopped, and the French army fell back at nightfall. The guns: a battery of",
    "six with the 5th Division and eight with Maucune (our estimate; no count by division was found).",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

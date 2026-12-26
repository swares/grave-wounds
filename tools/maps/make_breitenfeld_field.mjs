// Builds data/fields/breitenfeld-1631.yaml: the field of Breitenfeld, 17 September 1631, on the field
// map at 10 m a hex. Run from this folder after editing: node make_breitenfeld_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: Tilly's army stood along a low ridge, the
// Galgenberg, between Breitenfeld and Göbschelwitz, its guns on the crest; the Swedes and Saxons
// came up from the north across the marshy Loberbach by Podelwitz and drew up on the gentle slope
// below it, the Saxons on the allied left (1911 Britannica; Wikipedia). The ground was treeless and
// rolling, with a small wood where the Walloons made their last stand at sunset (WarHistory.org).
// The villages, the ridge, the brook and the wood are drawn by hand to that shape, not traced from
// any map, and are approximate. The fronts stood some 5 km long; this field is 2.2 km wide, so the
// lines are drawn closer together than they stood. Numbers are disputed; those here are round
// figures for play, the guns among them (the project's breitenfeld-research doc).
import { N, S, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 130;                 // 2200 m east to west, about 1130 m north to south
const RIDGES = [{ cx: 85, cy: 93, rx: 42, ry: 8, a: 0.3, b: 1.1 }, { cx: 152, cy: 95, rx: 38, ry: 8, a: 2.2, b: 0.4 }];   // the Galgenberg: a pair of gentle ridges
const WOOD = { cx: 42, cy: 120, rx: 10, ry: 6, a: 1.7, b: 0.2 };                                                       // the small wood of the Walloons' last stand
function kind(c, r){
  if (r < 8 && c > 92 + wobble(r, 0.4, 1.3) && c < 116 + wobble(r, 2.0, 0.7)) return "r";        // Podelwitz, behind the Swedes
  if (r === Math.round(11 + wobble(c / 4, 1.1, 0.5))) return "m";                                  // the Loberbach, marshy
  if (c < 14 + wobble(r, 0.8, 1.9) && r > 104) return "r";                                         // Breitenfeld, off the Imperial left
  if (c > 204 + wobble(r, 1.5, 0.3) && r > 108) return "r";                                        // Göbschelwitz, off the Imperial right
  if (patch(c, r, WOOD)) return "F";
  if (RIDGES.some(p => patch(c, r, p))) return "h";
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]) ----------
const SWE = { side: 0, facing: S }, IMP = { side: 1, facing: N };
const SHOT = { quality: "regular", weapon: "matchlock_musket", kit: "none", formation: "open", mounted: false };
const PIKE = { quality: "regular", weapon: "pike", kit: "pikeman_1630", formation: "close", mounted: false };
const HORSE = { quality: "veteran", weapon: "sword", kit: "harquebusier_1630", formation: "close", mounted: true };
const CUIRASS = { ...HORSE, kit: "cuirassier_1630" };
const GUNS = { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; Wikipedia, echoesofbattle, WarHistory.org): the King with
//   Banér's horse of the right, which he led into the Imperial flank; Tott with his Finns; Horn with the
//   left; Hepburn with his brigade of the second line; Torstensson with the guns; the Elector with his
//   foot and Arnim with the Saxon horse; Tilly with his tercios; Pappenheim and Fürstenberg with the
//   Imperial wings; Isolani with his Croats. The ranks are ours, as the game words them.
const units = [
  unit("Tott's Finnish horse", SWE, 1000, HORSE, [10, 2, 40]),
  unit("Banér's horse, the right wing", SWE, 4000, HORSE, [26, 14, 40]),
  unit("Commanded musketeers with the right", SWE, 1000, { ...SHOT, quality: "veteran" }, [8, 41, 40]),
  unit("Swedish musketeers, first line", SWE, 4000, { ...SHOT, quality: "veteran" }, [56, 56, 40]),
  unit("Swedish pike, first line", SWE, 2500, { ...PIKE, quality: "veteran" }, [40, 64, 34]),
  unit("Torstensson's guns", SWE, 420, GUNS, [14, 76, 44]),
  unit("Hepburn's brigade (second line)", SWE, 2000, { ...SHOT, quality: "veteran" }, [18, 62, 26]),
  unit("Vitzthum's brigade (second line)", SWE, 2500, SHOT, [22, 84, 26]),
  unit("Horn's horse, the left wing", SWE, 3000, HORSE, [22, 120, 40]),
  unit("Commanded musketeers with the left", SWE, 500, { ...SHOT, quality: "veteran" }, [4, 143, 40]),
  unit("Saxon musketeers", SWE, 6000, { ...SHOT, quality: "green" }, [32, 156, 40]),
  unit("Saxon pike", SWE, 5000, { ...PIKE, quality: "green" }, [32, 156, 29]),
  unit("Saxon guns", SWE, 120, { ...GUNS, quality: "green" }, [6, 168, 43]),
  unit("Saxon horse", SWE, 5000, { ...HORSE, quality: "green" }, [26, 192, 40]),
  unit("Pappenheim's cuirassiers", IMP, 4000, CUIRASS, [30, 10, 92]),
  unit("Imperial guns on the Galgenberg", IMP, 270, GUNS, [14, 78, 88]),
  unit("Tilly's tercios, musketeers", IMP, 9000, { ...SHOT, quality: "veteran" }, [70, 50, 92]),
  unit("Tilly's tercios, pike", IMP, 8000, { ...PIKE, quality: "veteran" }, [50, 60, 100]),
  unit("Walloon tercios", IMP, 3000, { ...PIKE, quality: "veteran" }, [20, 50, 108]),
  unit("Imperial reserve horse", IMP, 2000, CUIRASS, [24, 85, 115]),
  unit("Fürstenberg's horse", IMP, 4000, CUIRASS, [30, 135, 92]),
  unit("Isolani's Croats", IMP, 1000, { ...HORSE, quality: "regular", kit: "none" }, [20, 175, 92]),
];
led(units, {
  "Banér's horse, the right wing": [["Gustavus Adolphus", "King"], ["Johan Banér", "General"]],
  "Tott's Finnish horse": [["Åke Tott", "Colonel"]],
  "Horn's horse, the left wing": [["Gustav Horn", "Field Marshal"]],
  "Hepburn's brigade (second line)": [["John Hepburn", "Colonel"]],
  "Torstensson's guns": [["Lennart Torstensson", "Colonel"]],
  "Saxon musketeers": [["John George I", "Elector"]],
  "Saxon horse": [["Hans Georg von Arnim", "Field Marshal"]],
  "Tilly's tercios, pike": [["Tilly", "General"]],
  "Pappenheim's cuirassiers": [["Pappenheim", "Field Marshal"]],
  "Fürstenberg's horse": [["Egon of Fürstenberg", "General"]],
  "Isolani's Croats": [["Isolani", "Colonel"]],
});

writeField({
  phases: [   // an exchange is about a minute; times from Wikipedia and WarHistory.org, rounded
    { name: "The cannonade", at: 1, note: "About 12:00 the guns open; for about two hours the Swedes fire three to five shots to each Imperial one." },
    { name: "Pappenheim rides round the Swedish right", at: 121, note: "About 14:00 Pappenheim's cuirassiers attack, without orders. Banér's horse and the musketeers beat off seven charges, the last about 16:00." },
    { name: "Fürstenberg and the Croats strike the Saxons", at: 151, note: "About 14:30. The Saxons broke about 16:00, and the Elector rode for Eilenburg." },
    { name: "The tercios wheel on the Swedish left", at: 181, note: "From about 15:00 Tilly's foot advance and turn right into the open flank. Horn turns his wing to face them; the King sends Vitzthum's and Hepburn's brigades." },
    { name: "The King's counter-attack", at: 301, note: "About 17:00 Gustavus leads the right-wing horse into the Imperial flank and takes the guns on the Galgenberg." },
    { name: "Sunset", at: 366, note: "About 18:05 the sun sets (worked out for the place and day): dusk. The Walloons make their last stand by the small wood.", light: "dusk" },
    { name: "Dark", at: 401, note: "By about 18:40 it is dark. The fighting dies away, and Pappenheim draws off towards Halle.", light: "night" },
  ],
  ends: { at: 541, why: "the fighting ends at nightfall about 21:00 (Wikipedia), from 12:00" },
  objective: { at: [84, 88], side: 0, name: "the Imperial guns on the Galgenberg", radius: 4 },
  id: "breitenfeld-1631", name: "Breitenfeld, 17 September 1631", sides: ["Swedes and Saxons", "Imperialists"], table: "thirty-years-war-all-hits",
  travel: { map: "breitenfeld-1631", place: "Breitenfeld", within: 2, sides: ["Sweden", "Empire"] },
  weather: "{cond: fair, wind: strong, dir: SW, ground: {mud: 0, snow: 0}}",
  grid, units,
  header: [
    `The field of Breitenfeld, 17 September 1631 (Gregorian), at 10 m a hex: ${COLS} x ${ROWS} hexes, about`,
    "2200 m east to west and 1300 m north to south, north at the top.",
    "Generated by tools/maps/make_breitenfeld_field.mjs: edit that file and re-run it rather than this one.",
    "The villages, the Galgenberg ridges, the Loberbach and the small wood are drawn by hand to the",
    "shape the accounts give, not traced from any map. The fronts stood some 5 km long; here they",
    "are drawn closer together. The deployment is the outline most accounts share, in our own words,",
    "with round numbers for play.",
    "",
    "What happened, briefly: the Swedes and Saxons crossed the Loberbach and drew up below Tilly's",
    "line on the Galgenberg, the Saxons on the left. After two hours of cannonade Pappenheim's",
    "cuirassiers rode round the Swedish right and were beaten off seven times by Banér's horse",
    "and the musketeers among them. On the other wing Fürstenberg's horse and Isolani's Croats",
    "broke the Saxons, and Tilly's tercios wheeled right into the open Swedish flank. Horn turned",
    "the Swedish left to face them, and the King sent brigades from his second line. Then Gustavus",
    "led his right-wing horse into the Imperial flank, took Tilly's guns and turned them on the",
    "tercios. Tilly was wounded and carried off; four Walloon regiments made a last stand by a",
    "small wood at sunset. The guns: 27 Imperial on the crest, 42 Swedish field guns in front of",
    "their foot and 12 Saxon (round figures; the Swedish regimental guns are left out).",
    "The Düben road's ditches, which Swedish musketeers lined, are not drawn.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

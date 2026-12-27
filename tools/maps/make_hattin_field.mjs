// Builds data/fields/hattin-1187.yaml: the field of Hattin, 4 July 1187, on the field map at 10 m a hex.
// Run from this folder after editing: node make_hattin_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: the Frankish army, out of water since it passed the
// springs of Tur'an the day before, camped on the waterless plateau west of Tiberias surrounded by
// Saladin's army. On the 4th it marched on toward the springs at Hattin, below the twin hilltops called
// the Horns. The plateau had scrub but no trees; the Muslims fired it. The foot broke ranks, climbed the
// Horns and would not come down; Raymond of Tripoli charged twice, got through to the lake and rode
// away; the rest held through several attacks until thirst and the loss of their horses ended it, and
// the king's tent on the Horns fell (the Hattin staff ride, archive.org; Wikipedia; WarHistory.org).
// The Horns, the plateau, the slopes and Hattin village are drawn by hand to that shape, not traced from
// any map, and are approximate. Numbers are round figures for play inside the accounts' ranges, which
// are wide.
import { N, S, wobble, patch, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 160;                 // 2200 m east to west, about 1390 m north to south
const HORNS = [{ cx: 98, cy: 46, rx: 10, ry: 8, a: 0.4, b: 1.6 }, { cx: 126, cy: 48, rx: 11, ry: 8, a: 2.1, b: 0.3 }];
function kind(c, r){
  if (r < 10 && c > 96 && c < 126) return "T";                                        // Hattin village and its springs, below the Horns
  if (HORNS.some(p => patch(c, r, p))) return "h";                                      // the Horns of Hattin
  if (patch(c, r, { cx: 112, cy: 47, rx: 26, ry: 14, a: 1.0, b: 0.8 })) return "s";    // the hill's slopes round the Horns
  if (r < 26 + wobble(c / 5, 0.6, 1.4) * 2) return "s";                                 // the steep fall to Hattin and the valley below
  if (speckle(c, r, 9)) return "o";                                                     // dry scrub on the plateau, set on fire
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]) ----------
const FR = { side: 0, facing: N }, FR_REAR = { side: 0, facing: S }, AY = { side: 1, facing: S }, AY_REAR = { side: 1, facing: N };
const KNIGHTS = { quality: "veteran", weapon: "sword", kit: "hauberk", formation: "close", mounted: true };
const SPEARS = { quality: "regular", weapon: "spear", kit: "gambeson", formation: "close", mounted: false };
const ARCHERS_HORSE = { quality: "veteran", weapon: "bow", kit: "leather", formation: "open", mounted: true };
// Leaders from the accounts (heroes.field_leaders; the staff ride; Wikipedia). Their ranks are their titles.
const units = [
  unit("Raymond's vanguard (knights of Tripoli and Galilee)", FR, 300, KNIGHTS, [10, 124, 66]),
  unit("The king's battle (knights, with the True Cross)", FR, 500, KNIGHTS, [12, 104, 72]),
  unit("Frankish crossbowmen and archers", FR, 3000, { quality: "regular", weapon: "crossbow", kit: "gambeson", formation: "open", mounted: false }, [60, 84, 77]),
  unit("Frankish foot", FR, 7000, { ...SPEARS, quality: "green" }, [60, 84, 81]),
  unit("Turcopoles, left", FR, 1500, { ...ARCHERS_HORSE, quality: "regular" }, [15, 66, 80]),
  unit("Turcopoles, right", FR, 1500, { ...ARCHERS_HORSE, quality: "regular" }, [15, 146, 80]),
  unit("Balian and the military orders (rearguard)", FR_REAR, 400, KNIGHTS, [14, 104, 100]),
  unit("Taqi al-Din's horse archers (barring the way to Hattin)", AY, 7000, ARCHERS_HORSE, [50, 150, 58]),
  unit("Taqi al-Din's heavy horse", AY, 2000, { ...KNIGHTS, weapon: "spear" }, [20, 158, 40]),
  unit("Gökböri's horse archers", AY, 8000, ARCHERS_HORSE, [50, 10, 72]),
  unit("Saladin's horse archers (behind the Franks)", AY_REAR, 9000, ARCHERS_HORSE, [60, 80, 118]),
  unit("Saladin's guard", AY_REAR, 4000, { ...KNIGHTS, weapon: "spear" }, [30, 150, 118]),
];
led(units, {
  "Raymond's vanguard (knights of Tripoli and Galilee)": [["Raymond III of Tripoli", "Count"]],
  "The king's battle (knights, with the True Cross)": [["Guy of Lusignan", "King"], ["Reynald of Châtillon", "Lord"], ["Gerard de Ridefort", "Master of the Temple"]],
  "Balian and the military orders (rearguard)": [["Balian of Ibelin", "Lord"]],
  "Taqi al-Din's horse archers (barring the way to Hattin)": [["Taqi al-Din", "Emir"]],
  "Gökböri's horse archers": [["Gökböri", "Emir"]],
  "Saladin's guard": [["Saladin", "Sultan"], ["al-Afdal", "Prince"]],
});

writeField({
  phases: [   // an exchange is about a minute; no source read gives clock times for the 4th, so all are our estimates
    { name: "Dawn on the plateau", at: 1, note: "About dawn (est.) the Franks, without water since Tur'an, move on toward the springs of Hattin, surrounded. The Muslims hold back as the heat rises and fire the scrub." },
    { name: "The foot break for the Horns", at: 91, note: "The foot, tortured by thirst, smoke and heat, break ranks and climb the Horns, and will not come down to fight (the time is our estimate)." },
    { name: "Raymond's charge", at: 121, note: "Raymond charges twice with his knights; the second charge gets him through to the lake, and he escapes (the time is our estimate)." },
    { name: "The king's tent", at: 181, note: "Guy has his tent pitched on the Horns. The knights hold through several attacks until thirst and the loss of their horses end it; the tent falls and the king is taken (the time is our estimate)." },
  ],
  ends: { at: 361, why: "the king's tent falls, some hours after dawn (our estimate: no source read gives clock times)" },
  objective: { at: [112, 47], side: 1, name: "the Horns of Hattin", radius: 8 },
  id: "hattin-1187", name: "Hattin, 4 July 1187", sides: ["Franks", "Saladin's army"], table: "sidon-1253-all-hits",
  travel: { map: "hattin-1187", place: "The Horns of Hattin", within: 2, sides: ["Kingdom of Jerusalem", "Ayyubids"] },
  weather: "{cond: fair, wind: breeze, dir: W, ground: {mud: 0, snow: 0}}",
  grid, units,
  header: [
    `The field of Hattin, 4 July 1187, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m east to west and`,
    "1390 m north to south, north at the top, the Horns in the north and Hattin village below them.",
    "Generated by tools/maps/make_hattin_field.mjs: edit that file and re-run it rather than this one.",
    "The Horns, the plateau and its scrub, the slopes and the village are drawn by hand to the shape the",
    "accounts give, not traced from any map. The deployment is in our own words, with round numbers for",
    "play inside the accounts' wide ranges; the wind is ours.",
    "",
    "What happened, briefly: in July 1187 Saladin besieged Tiberias. King Guy, urged by the Master of the",
    "Temple against Raymond of Tripoli's advice, marched the whole army of the kingdom from the springs of",
    "Saforie across the waterless plateau. Harassed all the way and short of water, it camped for the",
    "night surrounded. On the 4th it pushed on toward the springs below the Horns of Hattin. The Muslims",
    "fired the scrub. The foot broke and climbed the Horns; Raymond charged twice, got through to the lake and",
    "escaped; the knights held round the king's tent until their horses were gone. The True Cross was",
    "taken and the king captured; Saladin killed Reynald of Châtillon and the knights of the military",
    "orders, and the kingdom lay open.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

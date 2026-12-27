// Builds data/fields/formigny-1450.yaml: the battle of Formigny, 15 April 1450, on the field map at 10 m a hex.
// Run from this folder after editing: node make_formigny_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours (project doc "hundred-years-ii-research", after Wikipedia,
// britishbattles.com and longbow-archers.com): the English, somewhat less than 4,000 of whom 2,900 were archers,
// formed two battles across the Carentan-Bayeux road with their backs to a small tributary of the Aure, with no
// time for the usual stakes; Clermont's 3,000 faced them on the road. In the early afternoon his dismounted men-
// at-arms were repulsed and two cavalry probes at the flanks failed; his two culverins, out of bowshot, drew the
// archers out to take them. Around 7 p.m. Richemont came up from the south with 1,200 horse, across the Aure, and
// the English, turning to meet him, were caught in the open and destroyed. The stream, the road and the fields are
// drawn by hand, not traced from any map.
//
// Drawn with WEST AT THE TOP, so Clermont comes down the page from Carentan: the stream behind the English runs
// along the bottom (east), south (where Richemont came from) is on the left.
import { N, S, wobble, speckle, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 220, ROWS = 170;                 // 2200 m north to south (right to left), about 1470 m west to east
const ROAD_COL = 110;
function kind(c, r){
  if (r > 148 + wobble(c / 5, 0.5, 1.7) * 1.5) return r > 152 + wobble(c / 5, 0.5, 1.7) * 1.5 ? "s" : "m";   // the stream's wet bottom, the bank beyond
  if (Math.abs(c - ROAD_COL) <= 1) return ".";                                 // the Carentan-Bayeux road
  if (r > 136 && c > 92 && c < 128) return "T";                                // the edge of Formigny village, by the stream (ours)
  if (speckle(c, r, 18)) return "o";                                            // hedges and orchards
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]); on the page "north" (facing N) is west ----------
const EN = { side: 0, facing: N }, FR = { side: 1, facing: S };
const ARCHERS = { quality: "veteran", weapon: "longbow", kit: "jack_sallet", formation: "open", mounted: false };
const MAA = { quality: "veteran", weapon: "poleaxe", kit: "full_plate", formation: "close", mounted: false };
const HORSE = { quality: "veteran", weapon: "spear", kit: "full_plate", formation: "close", mounted: true };
const units = [
  unit("English archers, south of the road", EN, 1450, ARCHERS, [44, 62, 100]),
  unit("English archers, north of the road", EN, 1450, ARCHERS, [44, 114, 100]),
  unit("Kyriell's battle", EN, 500, MAA, [20, 76, 108]),
  unit("Gough's battle", EN, 500, MAA, [20, 124, 108]),
  unit("Clermont's two culverins", FR, 20, { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false, guns: "smoothbore" }, [1, 112, 52]),
  unit("Clermont's dismounted men-at-arms", FR, 1500, { ...MAA, quality: "regular" }, [40, 90, 44]),
  unit("Clermont's archers and crossbowmen", FR, 700, { quality: "regular", weapon: "crossbow", kit: "jack_sallet", formation: "open", mounted: false }, [30, 95, 50]),
  unit("French horse, south flank", FR, 400, HORSE, [10, 46, 40]),
  unit("French horse, north flank", FR, 400, HORSE, [10, 164, 40]),
  unit("Richemont's Breton horse", { side: 1, facing: 0 }, 1200, HORSE, [20, 50, 128]),
  unit("Richemont's foot", { side: 1, facing: 0 }, 800, { quality: "regular", weapon: "bill", kit: "jack_sallet", formation: "close", mounted: false }, [16, 40, 150 - 10]),
];
led(units, {
  "Kyriell's battle": [["Sir Thomas Kyriell", "Knight"], ["Robert Vere", "Captain"]],
  "Gough's battle": [["Matthew Gough", "Captain"], ["Henry Norbury", "Captain"]],
  "Clermont's dismounted men-at-arms": [["Jean de Bourbon, Count of Clermont", "Count"]],
  "French horse, north flank": [["Pierre de Brézé", "Lord"]],
  "Richemont's Breton horse": [["Arthur de Richemont", "Constable"]],
});

writeField({
  phases: [   // an exchange is about a minute
    { name: "Clermont's attack", at: 1, note: "Early afternoon (est. 13:00): Clermont's dismounted men-at-arms go in along the road and are repulsed; his horse probe both flanks and fail." },
    { name: "The culverins", at: 61, note: "Clermont's two culverins open fire from beyond bowshot; the archers leave their line to take them (the time is our estimate)." },
    { name: "Richemont", at: 361, note: "Around 7 p.m. Richemont's Bretons come up from the south across the Aure; Kyriell turns to meet them as Clermont attacks again, and the English are caught in the open.", arrive: ["Richemont's Breton horse", "Richemont's foot"] },
  ],
  ends: { at: 451, why: "the English broken into small groups and destroyed, toward dark (our estimate)" },
  objective: { at: [ROAD_COL, 104], side: 1, name: "the English line on the road", radius: 8 },
  id: "formigny-1450", name: "Formigny, 15 April 1450", sides: ["English", "French"], table: "dornach-1499-all-hits",
  travel: { map: "formigny-1450", place: "Formigny", within: 2, sides: ["English", "French"] },
  weather: "{cond: fair, wind: breeze, dir: W, ground: {mud: 0, snow: 0}}", up: "W",
  grid, units,
  header: [
    `The battle of Formigny, 15 April 1450, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 2200 m north to south and`,
    "1470 m west to east, with WEST AT THE TOP: Carentan up the road, the stream behind the English along the",
    "bottom, Richemont's approach from the left (south).",
    "Generated by tools/maps/make_formigny_field.mjs: edit that file and re-run it rather than this one.",
    "The stream, the road, the village's edge and the hedges are drawn by hand, not traced from any map. The",
    "English men-at-arms' and the French divisions' numbers are ours, inside the accounts' totals.",
    "",
    "What happened, briefly: in 1450 Sir Thomas Kyriell landed at Cherbourg to relieve Normandy and marched",
    "for Bayeux. Clermont followed him from Carentan and caught him at Formigny. The English stood across the",
    "road, their backs to a stream. They beat off Clermont's first attacks, then left their line to take his",
    "two culverins. In the evening Richemont's Bretons came up from the south; turning to meet them, the",
    "English were caught in the open, surrounded and destroyed. Normandy was lost to England.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

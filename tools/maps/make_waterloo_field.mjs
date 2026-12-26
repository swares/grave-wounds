// Builds data/fields/waterloo-1815.yaml: one sector of the field of Waterloo, 18 June 1815 (Hougoumont),
// on the field map at 10 m a hex. Run from this folder after editing: node make_waterloo_field.mjs (no
// packages needed).
//
// Sources, all plain fact, and the drawing is ours: Hougoumont was a walled farm and château in front
// of the western end of the allied line. Inside its high wall were the house, barns, stables and a
// chapel, linked by stone walls with wooden gates; a walled formal garden lay on its east side with an
// orchard beyond it, enclosed by a hedge; a small wood lay to the south, facing the French, with
// about 30 yards of open ground between it and the buildings; a hollow way ran behind (Wikipedia,
// "Hougoumont (farmhouse)"; napoleon-series.org). The buildings, walls, gates, garden, orchard, wood
// and lane are drawn by hand to that shape, not traced from any plan, and their sizes are our
// estimate. The rest of the battle, along the ridge to the east, is off the map. Numbers are round
// figures for play: the sources read give units, not strengths, for most of the garrison.
import { N, S, wobble, patch, stepHex, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 120, ROWS = 124;                 // 1200 m east to west, about 1070 m north to south
const FARM = { c0: 38, c1: 49, r0: 52, r1: 58 };      // the château and farm inside the high wall
const GARDEN = { c0: 50, c1: 69, r0: 50, r1: 60 };    // the walled formal garden on its east side
const ORCHARD = { c0: 70, c1: 90, r0: 44, r1: 66 };   // the orchard beyond, inside a hedge
const inBox = (b, c, r) => c >= b.c0 && c <= b.c1 && r >= b.r0 && r <= b.r1;
function kind(c, r){
  if (r < 18 + wobble(c / 3, 0.5, 1.2)) return "h";                                        // the allied ridge
  if (r >= 40 && r <= 41 && c > 30 && c < 100) return "r";                                 // the hollow way behind the orchard
  if (inBox(FARM, c, r)) return (r >= 54 && r <= 56 && c >= 42 && c <= 45) ? "." : "T";     // the buildings round the courtyard
  if (inBox(GARDEN, c, r)) return ".";
  if (inBox(ORCHARD, c, r)) return "o";
  if (r >= 63 && r < 102 + wobble(c / 2, 1.4, 0.2) && c > 22 + wobble(r, 0.3, 1.7) && c < 72 + wobble(r, 2.0, 0.8)) return "F";   // the wood to the south
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);

// Works along the edges of a set of hexes: each pair is [inside hex, outside hex] (inside the high side).
function edges(inside, skip = () => false){
  const out = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++){
    if (!inside(c, r)) continue;
    for (let d = 0; d < 6; d++){
      const [nc, nr] = stepHex([c, r], d);
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS || inside(nc, nr)) continue;
      if (!skip([c, r], [nc, nr])) out.push([[c, r], [nc, nr]]);
    }
  }
  return out;
}
const enclosed = (c, r) => inBox(FARM, c, r) || inBox(GARDEN, c, r);
const NORTH_GATE = ([c, r], [nc, nr]) => r === FARM.r0 && nr < r && (c === 44 || c === 45);   // the north gate, into the courtyard
const SOUTH_GATE = ([c, r], [nc, nr]) => r === FARM.r1 && nr > r && (c === 42 || c === 43);   // the south gate, barricaded
const gate = edges(enclosed, (a, b) => !(NORTH_GATE(a, b) || SOUTH_GATE(a, b)));   // only the two gates
const wall = edges(enclosed, (a, b) => NORTH_GATE(a, b) || SOUTH_GATE(a, b));
const hedge = edges((c, r) => inBox(ORCHARD, c, r));

// ---------- the armies (at is [width, first column, front row]) ----------
const ALLY = { side: 0, facing: S }, FR = { side: 1, facing: N };
const LINE = { quality: "regular", weapon: "musket_smoothbore", kit: "none", formation: "close", mounted: false };
const RIFLES = { quality: "regular", weapon: "rifle_flintlock", kit: "none", formation: "open", mounted: false };
const GUNS = { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; Wikipedia, "Hougoumont (farmhouse)"). Wellington,
//   Napoleon, Reille and Jérôme, who led no one unit here, are not on the map.
const units = [
  unit("Coldstream light company (the farm)", ALLY, 100, { ...LINE, quality: "veteran" }, [4, 42, 56]),
  unit("3rd Guards light company (the garden)", ALLY, 100, { ...LINE, quality: "veteran" }, [8, 56, 59]),
  unit("1st Guards light companies (the orchard)", ALLY, 200, { ...LINE, quality: "veteran" }, [10, 74, 64]),
  unit("1st Battalion, 2nd Nassau (the wood)", ALLY, 800, { ...LINE, formation: "open" }, [20, 30, 74]),
  unit("Hanoverian jägers and landwehr (the wood)", ALLY, 300, RIFLES, [12, 54, 78]),
  unit("Allied guns on the ridge", ALLY, 60, GUNS, [3, 55, 12]),
  unit("Coldstream companies (sent down)", ALLY, 600, { ...LINE, quality: "veteran" }, [15, 38, 30]),
  unit("2nd Battalion, 3rd Guards (sent down)", ALLY, 700, { ...LINE, quality: "veteran" }, [15, 72, 30]),
  unit("Bauduin's brigade (1st Léger, 3rd Ligne)", FR, 3000, { ...LINE, quality: "veteran" }, [30, 28, 106]),
  unit("Soye's brigade (1st and 2nd Ligne)", FR, 3000, LINE, [30, 62, 112]),
  unit("French howitzers", FR, 60, GUNS, [3, 60, 120]),
  unit("Foy's division (coming up)", FR, 4500, LINE, [26, 93, 110]),
];
led(units, {
  "Coldstream light company (the farm)": [["James Macdonell", "Lieutenant-Colonel"], ["Henry Wyndham", "Lieutenant-Colonel"]],
  "3rd Guards light company (the garden)": [["Charles Dashwood", "Lieutenant-Colonel"]],
  "1st Guards light companies (the orchard)": [["Lord Saltoun", "Lieutenant-Colonel"]],
  "Bauduin's brigade (1st Léger, 3rd Ligne)": [["Pierre Bauduin", "General of Brigade"]],
  "Soye's brigade (1st and 2nd Ligne)": [["Soye", "General of Brigade"]],
  "Foy's division (coming up)": [["Maximilien Foy", "General of Division"]],
});

writeField({
  phases: [   // an exchange is about a minute; times from napoleon-series.org and Wikipedia, rounded; (est.) marks an estimate
    { name: "Jérôme attacks the wood", at: 1, note: "About 11:30 Bauduin's brigade drives the Nassauers and Hanoverians out of the wood; the attack on the buildings fails across about 30 yards of open ground. Bauduin is killed." },
    { name: "The north gate", at: 61, note: "The 1st Léger works round the west wall; Sous-Lieutenant Legros breaks the north gate with an axe and about 30 men get in. Macdonell and Sergeant Graham force the gates shut; all inside are killed but a drummer boy. Coldstream companies come down from the ridge (the time is our estimate).", arrive: ["Coldstream companies (sent down)"] },
    { name: "Round the orchard", at: 91, note: "About midday or after (est.) an attack works round through the orchard; Foy's division joins the attacks.", arrive: ["Foy's division (coming up)"] },
    { name: "The 3rd Guards retake the orchard", at: 121, note: "The 2nd Battalion, 3rd Guards comes down and retakes the orchard; the fighting dies down about 14:00.", arrive: ["2nd Battalion, 3rd Guards (sent down)"] },
    { name: "Fire", at: 211, note: "Mid-afternoon Napoleon has the buildings shelled; the château, chapel and great barn catch fire and the wounded inside are dragged out. Wellington orders the post held (about 15:00, est.)." },
    { name: "After La Haye Sainte falls", at: 391, note: "Early evening: attacks on the orchard's south-east corner and east side are driven back (about 18:00, est.)." },
  ],
  ends: { at: 511, why: "Hougoumont held to the end of the battle, about 20:00 (our estimate), from about 11:30" },
  objective: { at: [44, 55], side: 1, name: "the farm of Hougoumont", radius: 5 },
  id: "waterloo-1815", name: "Waterloo, 18 June 1815 (Hougoumont)", sides: ["Allies", "French"], table: "peninsular-1808-14-all-hits",
  travel: { map: "waterloo-1815", place: "Hougoumont", within: 2, sides: ["Allies", "French"] },
  weather: "{cond: overcast, wind: breeze, dir: W, ground: {mud: 1, snow: 0}}",
  grid, units, edgeWorks: { wall, gate, hedge },
  header: [
    `One sector of the field of Waterloo, 18 June 1815: Hougoumont, at 10 m a hex: ${COLS} x ${ROWS} hexes, about`,
    "1200 m east to west and 1070 m north to south, north at the top, the French coming from the south.",
    "Generated by tools/maps/make_waterloo_field.mjs: edit that file and re-run it rather than this one.",
    "The farm, its walls and gates, the garden, the orchard, the wood and the hollow way are drawn by",
    "hand to the shape the accounts give, not traced from any plan; their sizes are our estimate.",
    "The rest of the battle, along the ridge to the east, is off the map. Numbers are round figures.",
    "",
    "What happened, briefly: Wellington's army stood on the ridge of Mont-Saint-Jean, with the walled",
    "farm of Hougoumont in front of its right. The Guards had loopholed its walls on the 17th. About",
    "11:30 (Wellington's despatch says ten) Jérôme's division attacked the wood and drove out the",
    "Nassauers and Hanoverians, but could not cross the open ground to the walls. Working round the",
    "west side, a party broke in at the north gate before the Guards forced it shut. All afternoon",
    "the French sent in more of Reille's corps, about 14,000 men in all; Napoleon had the buildings",
    "set on fire with howitzer shells; Wellington fed in Guards and Germans to hold it, and it held",
    "to the end of the battle. Afterwards he said that the success of the battle turned upon the",
    "closing of the gates. The guns: six allied on the ridge, six French howitzers (our estimate).",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

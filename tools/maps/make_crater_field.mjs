// Builds data/fields/crater-1864.yaml: the field of the Crater, Petersburg, 30 July 1864, on the field map at
// 10 m a hex. Run from this folder after editing: node make_crater_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: the 48th Pennsylvania dug a gallery of about 510 feet
// from the Union lines and packed it with 8,000 pounds of powder under Elliott's Salient, a bulge on high
// ground in the Confederate line. At 04:44 it blew a crater about 170 feet long, 60 to 80 feet wide and 30
// feet deep (the accounts give 130 to 200 feet long), destroying Pegram's battery and parts of the 18th and
// 22nd South Carolina. The attack's object was the high ground at Blandford Church behind (Wikipedia; the
// American Battlefield Trust; beyondthecrater.com). The trenches, the crater, the ravine behind and the
// high ground are drawn by hand to that shape, not traced from any map, and are approximate. The field is
// drawn with west at the top: the Confederates held the west, the Union the east. Numbers are round
// figures for play, from Wikipedia's 8,500 and 6,100.
import { N, S, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 160, ROWS = 120;                 // 1600 m north to south, about 1040 m west to east (west at the top)
const CS_LINE = c => 70 - Math.max(0, 6 - Math.abs(c - 80) * 0.3);   // the Confederate trench, bulging towards the Union at Elliott's Salient
const US_LINE = 84;                                                     // the Union trench, about 130 m off
const CRATER = { cx: 80, cy: 64, rx: 3, ry: 2, a: 0, b: 0 };            // about 52 m by 20 m (our reading of the accounts' figures)
function kind(c, r){
  if (patch(c, r, CRATER)) return "x";                                                   // the crater: a pit of loose, broken earth
  if (patch(c, r, { cx: 80, cy: 14, rx: 50, ry: 12, a: 1.3, b: 0.5 })) return "h";      // the high ground at Blandford Church, the Union's object
  if (Math.abs(r - (44 + wobble(c / 5, 0.8, 1.6))) <= 1) return "m";                    // the ravine behind the Confederate line, where Mahone formed
  return ".";
}
const grid = groundGrid(COLS, ROWS, kind);
const trench = [];
for (let c = 10; c < 150; c++){
  const r = Math.round(CS_LINE(c));
  if (!patch(c, r, CRATER)) trench.push([c, r]);
  trench.push([c, US_LINE]);
}

// ---------- the armies (at is [width, first column, front row]) ----------
const US = { side: 0, facing: N }, CS = { side: 1, facing: S };
const RIFLE = { quality: "veteran", weapon: "rifle_musket", kit: "none", formation: "close", mounted: false };
const GUNS = { quality: "regular", weapon: "artillery_acw", kit: "none", formation: "battery", mounted: false };   // ten crew to a gun
// Leaders from the accounts (heroes.field_leaders; Wikipedia; beyondthecrater.com). Burnside and Ledlie
//   stayed behind the lines; Ledlie is with his division in name only (he spent the day in a bombproof).
//   Lee and Beauregard, who led no one unit, are not on the map.
const units = [
  unit("Ransom's North Carolinians (north of the crater)", CS, 1500, RIFLE, [28, 46, 68]),
  unit("Elliott's South Carolinians (round the crater)", CS, 900, RIFLE, [12, 86, 66]),
  unit("Wise's Virginians (south of the crater)", CS, 1500, RIFLE, [30, 102, 68]),
  unit("Confederate guns on the flanks", CS, 80, GUNS, [4, 30, 66]),
  unit("Weisiger's Virginians (Mahone)", CS, 800, RIFLE, [14, 70, 42]),
  unit("Wright's Georgians (Mahone)", CS, 700, RIFLE, [12, 88, 40]),
  unit("Sanders's Alabamians (Mahone)", CS, 600, RIFLE, [10, 76, 36]),
  unit("Ledlie's 1st Division", US, 1500, { ...RIFLE, quality: "regular" }, [20, 70, 86]),
  unit("Potter's 2nd Division", US, 1500, RIFLE, [20, 94, 90]),
  unit("Willcox's 3rd Division", US, 1300, RIFLE, [18, 46, 90]),
  unit("Ferrero's 4th Division (US Colored Troops)", US, 4200, { ...RIFLE, quality: "regular" }, [30, 64, 96]),
];
led(units, {
  "Ransom's North Carolinians (north of the crater)": [["McAfee", "Colonel"]],
  "Elliott's South Carolinians (round the crater)": [["Stephen Elliott", "Brigadier-General"]],
  "Wise's Virginians (south of the crater)": [["John T. Goode", "Colonel"]],
  "Weisiger's Virginians (Mahone)": [["William Mahone", "Brigadier-General"], ["David Weisiger", "Colonel"]],
  "Wright's Georgians (Mahone)": [["Hall", "Colonel"]],
  "Ledlie's 1st Division": [["James H. Ledlie", "Brigadier-General"]],
  "Potter's 2nd Division": [["Robert Potter", "Brigadier-General"]],
  "Willcox's 3rd Division": [["Orlando Willcox", "Brigadier-General"]],
  "Ferrero's 4th Division (US Colored Troops)": [["Edward Ferrero", "Brigadier-General"]],
});

writeField({
  up: "W",
  phases: [   // an exchange is about a minute; times from Wikipedia and beyondthecrater.com, rounded; (est.) marks an estimate
    { name: "The mine", at: 1, note: "At 04:44 the mine explodes under Elliott's Salient, killing 278 men of the 18th and 22nd South Carolina and burying Pegram's battery. Ledlie's men wait about ten minutes before leaving their trenches." },
    { name: "Into the crater", at: 11, note: "Ledlie's division, leaderless, pours down into the crater instead of round it, and is packed there." },
    { name: "Potter and Willcox", at: 46, note: "The rest of the corps is sent in after it; the Confederates on both sides recover and fire into the Union flanks (the time is our estimate).", arrive: ["Potter's 2nd Division", "Willcox's 3rd Division"] },
    { name: "Ferrero's division", at: 166, note: "Burnside sends in Ferrero's division of US Colored Troops last, against Grant's order to stop the attack (the time is our estimate).", arrive: ["Ferrero's 4th Division (US Colored Troops)"] },
    { name: "Weisiger's counter-attack", at: 256, note: "About 09:00 Mahone's Virginians under Weisiger, with part of Wright's Georgians, attack the crater and the lines north of it.", arrive: ["Weisiger's Virginians (Mahone)"] },
    { name: "Wright's Georgians", at: 376, note: "About 11:00 the rest of Wright's Georgians attack, without breaking the stalemate.", arrive: ["Wright's Georgians (Mahone)"] },
    { name: "Sanders's Alabamians", at: 496, note: "In the early afternoon Sanders's Alabamians make the last attack and retake the crater (about 13:00, est.). Black soldiers trying to surrender are killed.", arrive: ["Sanders's Alabamians (Mahone)"] },
  ],
  ends: { at: 556, why: "Sanders's attack ends the fight in the early afternoon (beyondthecrater.com), about 14:00 by our estimate, from 04:44" },
  objective: { at: [80, 64], side: 0, name: "the crater and the breach", radius: 6 },
  id: "crater-1864", name: "The Crater, 30 July 1864", sides: ["Union", "Confederates"], table: "acw-1861-all-hits",
  travel: { map: "crater-1864", place: "Elliott's Salient", within: 1, sides: ["Union", "Confederates"] },
  weather: "{cond: fair, wind: calm, dir: S, ground: {mud: 0, snow: 0}}",
  grid, units, hexWorks: { trench },
  header: [
    `The field of the Crater, Petersburg, 30 July 1864, at 10 m a hex: ${COLS} x ${ROWS} hexes, about 1600 m`,
    "north to south and 1040 m west to east, drawn with west at the top: the Confederates hold the west.",
    "Generated by tools/maps/make_crater_field.mjs: edit that file and re-run it rather than this one.",
    "The trenches, the crater, the ravine and the high ground are drawn by hand to the shape the",
    "accounts give, not traced from any map. The deployment is in our own words, with round numbers.",
    "",
    "What happened, briefly: in the siege of Petersburg, Lieutenant Colonel Henry Pleasants's 48th",
    "Pennsylvania, miners from the coalfields, dug a gallery of about 510 feet under Elliott's Salient",
    "and packed it with four tons of powder. Ferrero's division of Black troops trained to lead the",
    "attack round the crater, but the day before Meade and Grant had a white division lead instead;",
    "Ledlie's was chosen by lot. At 04:44 the mine blew a great crater in the Confederate line. Ledlie's",
    "men, leaderless, went down into it instead of round it; the rest of the IX Corps followed and",
    "jammed in the breach, and Ferrero's division went in last. Mahone's division came up from the",
    "Confederate right and, in three attacks through the day, retook the crater. Many Black soldiers",
    "were killed as they tried to surrender. Grant called it the saddest affair he had witnessed in",
    "the war. The guns: a few Confederate guns on the flanks (our estimate); the Union guns, which",
    "fired from behind their lines, are left out.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

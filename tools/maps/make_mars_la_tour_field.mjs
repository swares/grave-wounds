// Builds data/fields/mars-la-tour-1870.yaml: one sector of the field of Mars-la-Tour (Vionville), 16 August
// 1870: von Bredow's charge, on the field map at 10 m a hex. Run from this folder after editing: node
// make_mars_la_tour_field.mjs (no packages needed).
//
// Sources, all plain fact, and the drawing is ours: at about 14:00, with Alvensleben's III Corps facing four
// French corps and its infantry spent, Bredow's 12th Cavalry Brigade turned off the road west of Vionville
// into a shallow valley north of the village, trotted about 1,000 m north and formed line about 1,200 m from
// the French guns at 14:20: three squadrons of the 7th Cuirassiers on the left, three of the 16th Uhlans on
// the right, about 750 officers and men (a squadron of each regiment had been left at the Tronville copses).
// From the valley the ground rises about 45 m over a little more than 1,200 m to the crest of the Rezonville
// ridge, the last 500 m gentler; a fold shielded the cuirassiers from fire on their flank. The brigade rode
// through Delabrousse's battery, pushed out several hundred metres in front, then the gun line (Abord's
// battery of Tixier's division, the 8th Regiment's batteries, Lequeux's and Lippman's of the corps reserve,
// Forton's horse batteries), scattered three companies of the 9th Chasseurs à pied on the crest, rode over
// Heintz's battery and broke into the 93rd, which formed squares behind the ridge. Forton's and Valabrègue's
// cavalry, about 3,100 sabres in the hollows behind, struck both flanks; the remnant rode back under the
// infantry's fire along the Roman road and rallied behind Flavigny. It took "little more than half an
// hour". Lost: 16 officers, 363 men and 409 horses of the 750 (stracmark.blogspot.com, "Von Bredow's Death
// Ride", 2022, after the German and French staff histories, Ascoli and others; Wikipedia, "Battle of
// Mars-la-Tour"). The ridge, the valley, the batteries' places and the French infantry's strengths are
// ours, drawn to that description and not traced from any map.
import { N, S, wobble, patch, groundGrid, unit, led, writeField } from "./field_lib.mjs";

const COLS = 200, ROWS = 240;                 // 2000 m east to west, about 2080 m north to south
const CREST = c => 70 + wobble(c / 6, 0.4, 1.6);   // the crest of the Rezonville ridge, where the French guns stand
function kind(c, r){
  if (patch(c, r, { cx: 18, cy: 236, rx: 18, ry: 8, a: 0.6, b: 1.2 })) return "T";                // the north edge of Vionville
  if (r < CREST(c)) return "h";                                                                      // the ridge top and the plateau behind it
  if (r < CREST(c) + 4) return "s";                                                                  // the crest's lip (the last 500 m below it is a gentle rise, drawn open)
  if (c >= 79 && c <= 80 && r > 118 && r < 214) return "d";                                         // the fold between the regiments that hid the cuirassiers from the fire on their right (its place ours)
  if (patch(c, r, { cx: 186, cy: 226, rx: 14, ry: 12, a: 1.1, b: 0.3 })) return "F";               // the edge of the copses toward Flavigny
  return ".";                                                                                        // the valley and the long open rise
}
const grid = groundGrid(COLS, ROWS, kind);

// ---------- the armies (at is [width, first column, front row]) ----------
const DE = { side: 0, facing: N }, FR = { side: 1, facing: S };
const HORSE = { quality: "veteran", weapon: "saber", kit: "none", formation: "close", mounted: true };
const LINE = { quality: "regular", weapon: "breechloader", kit: "none", formation: "open", mounted: false };   // the Chassepot
const GUNS = { quality: "regular", weapon: "artillery_acw", kit: "none", formation: "battery", mounted: false, guns: "rifled" };   // rifled 4-pounders, ten crew to a gun
// Leaders from the accounts (the stracmark account). Alvensleben, Rheinbaben, Canrobert and Bazaine, who led
//   no one unit here, are not on the map. The French infantry's colonels are not named in the account read.
const units = [
  unit("7th Cuirassiers (three squadrons)", DE, 355, { ...HORSE, kit: "cuirassier" }, [12, 62, 214]),
  unit("16th Uhlans (three squadrons)", DE, 395, { ...HORSE, weapon: "lance" }, [13, 92, 214]),
  unit("Delabrousse's battery (7/14th), pushed forward", FR, 60, GUNS, [6, 70, 110]),
  unit("Abord's battery (5/8th, Tixier's division)", FR, 60, GUNS, [6, 52, 72]),
  unit("7th and 12th batteries of the 8th Regiment", FR, 120, GUNS, [12, 66, 72]),
  unit("Lequeux's and Lippman's batteries (13th, corps reserve)", FR, 120, GUNS, [12, 86, 70]),
  unit("Forton's horse batteries (Coillot and Chardin)", FR, 70, GUNS, [8, 106, 72]),
  unit("9th Chasseurs à pied (three companies) on the crest", FR, 300, LINE, [10, 120, 76]),
  unit("75th Regiment (part)", FR, 600, LINE, [12, 136, 78]),
  unit("Heintz's battery (6/14th)", FR, 60, GUNS, [6, 92, 50]),
  unit("93rd Regiment, re-forming behind the ridge", FR, 1500, { ...LINE, formation: "close" }, [24, 60, 40]),
  unit("Infantry on the Roman road (9th, 91st, 94th)", FR, 1600, LINE, [40, 50, 14]),
  unit("Murat's dragoons (1st and 9th Dragoons)", FR, 900, { ...HORSE, quality: "regular", kit: "dragoon_helmet" }, [24, 160, 40]),
  unit("Forton's cuirassiers (7th, a squadron of the 10th)", FR, 600, { ...HORSE, quality: "regular", kit: "cuirassier" }, [16, 166, 14]),
  unit("Valabrègue's dragoons (7th and 12th)", FR, 900, { ...HORSE, quality: "regular", kit: "dragoon_helmet" }, [24, 8, 40]),
  unit("5th Chasseurs à cheval", FR, 450, { ...HORSE, quality: "regular" }, [12, 10, 16]),
];
led(units, {
  "7th Cuirassiers (three squadrons)": [["Friedrich Wilhelm von Bredow", "Major General"], ["Count von Schmettow", "Major"]],
  "16th Uhlans (three squadrons)": [["von Dollen", "Major"]],
  "Delabrousse's battery (7/14th), pushed forward": [["Delabrousse", "Captain"]],
  "Abord's battery (5/8th, Tixier's division)": [["Abord", "Captain"]],
  "Lequeux's and Lippman's batteries (13th, corps reserve)": [["Lequeux", "Captain"], ["Lippman", "Captain"]],
  "Forton's horse batteries (Coillot and Chardin)": [["Coillot", "Captain"], ["Chardin", "Captain"]],
  "Heintz's battery (6/14th)": [["Heintz", "Captain"]],
  "Murat's dragoons (1st and 9th Dragoons)": [["Prince Murat", "General"]],
  "Forton's cuirassiers (7th, a squadron of the 10th)": [["Forton", "General"]],
  "Valabrègue's dragoons (7th and 12th)": [["Valabrègue", "General"]],
});

writeField({
  phases: [   // an exchange is about a minute; the account gives 14:20 for the line and "little more than half an hour" in all
    { name: "The line forms", at: 1, note: "14:20: six squadrons in line in the valley north of Vionville, about 1,200 m from the French guns, the cuirassiers on the left, the uhlans on the right." },
    { name: "Into the guns", at: 6, note: "Up the rise and over the crest: the cuirassiers ride through Delabrousse's battery out in front and then the gun line; the uhlans come under the fire of the 9th Chasseurs and the 75th (the time is our estimate)." },
    { name: "The 93rd's squares", at: 14, note: "Heintz's battery is ridden over before it can fire; the charge spills into the 93rd re-forming behind the ridge, and its battalions form square (the time is our estimate)." },
    { name: "Forton and Valabrègue", at: 18, note: "From the hollows behind the ridge Murat's dragoons strike the uhlans' flank, Valabrègue's dragoons and chasseurs come in from the other side, and Forton sends his cuirassiers after the uhlans (the time is our estimate).",
      arrive: ["Murat's dragoons (1st and 9th Dragoons)", "Forton's cuirassiers (7th, a squadron of the 10th)", "Valabrègue's dragoons (7th and 12th)", "5th Chasseurs à cheval"] },   // waiting in the hollows behind the ridge until then (the accounts); before, they rode out at once and met the charge on the slope (the project's ten-mismatches-study, follow-up 13)
    { name: "Back to Flavigny", at: 28, note: "The remnant rides back under the infantry's fire along the Roman road and rallies behind Flavigny (the time is our estimate)." },
  ],
  ends: { at: 40, why: "The brigade back behind Flavigny, \"little more than half an hour\" after the line formed at 14:20" },
  objective: { at: [86, 66], side: 0, name: "The French gun line", radius: 6 },
  id: "mars-la-tour-1870", name: "Mars-la-Tour, 16 August 1870 (von Bredow's charge)", sides: ["Germans", "French"], table: "franco-prussian-1870-71-wounded",
  travel: { map: "mars-la-tour-1870", place: "Vionville", within: 2, sides: ["Germans", "French"] },
  weather: "{cond: fair, wind: calm, dir: W, ground: {mud: 0, snow: 0}}",
  grid, units,
  header: [
    `One sector of the field of Mars-la-Tour, 16 August 1870: von Bredow's charge, at 10 m a hex: ${COLS} x ${ROWS}`,
    "hexes, about 2000 m east to west and 2080 m north to south, north at the top, Vionville at the bottom",
    "left. Generated by tools/maps/make_mars_la_tour_field.mjs: edit that file and re-run it rather than this one.",
    "The ridge, the valley, the batteries' places and the French infantry's strengths are ours, drawn to the",
    "accounts' description and not traced from any map; the German squadrons and their losses are the accounts'.",
    "",
    "What happened, briefly: on 16 August 1870 Alvensleben's III Corps ran into Bazaine's Army of the Rhine",
    "west of Metz, on its way to Verdun. By 14:00 the corps faced four French corps, its infantry and guns",
    "committed and spent, and Canrobert's VI Corps was coming on against Vionville. Alvensleben sent",
    "Bredow's cavalry brigade to silence the guns. Six squadrons, about 750 men, formed in the valley north",
    "of Vionville, rode up the long rise and through two lines of French guns, scattered the infantry on the",
    "crest and broke into the 93rd behind it, before Forton's and Valabrègue's cavalry, about 3,100 sabres,",
    "struck them from both sides. Some 420 came back. The French advance on Vionville stopped for the day.",
    "Weapons are ours: lances for the uhlans, sabres for the cuirassiers (with their breastplates) and the",
    "French cavalry, the Chassepot for the French infantry, rifled 4-pounders for the batteries.",
  ],
});
console.log(grid.map(r => r.join("")).join("\n"));

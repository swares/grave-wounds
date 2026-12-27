// Builds the travel maps for The Medieval Wars II's Wars of the Roses battles of 1471 and 1485: data/maps/barnet-1471.yaml,
// tewkesbury-1471.yaml and bosworth-1485.yaml, at 1 km a hex. Run from this folder after editing:
// npm ci && node make_roses_travel.mjs
//
// Sources, all plain fact, and the drawing is ours (project doc "roses-ii-research"): Barnet, Edward came out of London on
// Easter Eve, 13 April 1471 and Warwick lay north of High Barnet across the St Albans road; Tewkesbury, Queen Margaret's army, failing
// to cross at Gloucester, came to Tewkesbury on 3 May and Edward caught it there; Bosworth, Henry Tudor came by
// Shrewsbury and Lichfield, and marched to the field from near Merevale; Richard from Leicester (our reading). Towns at their modern places, rivers and roads by hand.
import { buildCampaign } from "./campaign_lib.mjs";

const common = { calendar: "julian", latitude: 52, climate: "maritime", climate_shift: 0, hexKm: 1, water: [], marsh: [], woods: [], hills: [], mountains: [], fords: [] };

buildCampaign({ ...common,
  id: "barnet-1471", script: "make_roses_travel.mjs", title: "The Barnet campaign, April 1471, from London to St Albans", name: "Barnet, 1471 (London to St Albans)",
  start_date: "1471-04-13", bounds: [-0.42, 51.80, -0.02, 51.50], midLat: 51.65,
  header: ["Towns at their modern places; the roads drawn by hand and approximate.", "",
    "What happened, briefly: Edward IV, back from exile and welcomed in London, on Easter Eve 1471 marched",
    "north to Barnet, where Warwick lay across the St Albans road. On Easter Sunday he beat Warwick in the fog.",
    "Numbers below are round figures for play."],
  places: { london: [51.515, -0.092], barnet: [51.653, -0.200], hadley: [51.662, -0.192], stalbans: [51.752, -0.336], enfield: [51.652, -0.081], hatfield: [51.763, -0.226],
    warwick: [51.668, -0.195] },
  names: { london: "London", barnet: "Barnet", hadley: "Hadley Green", stalbans: "St Albans", enfield: "Enfield", hatfield: "Hatfield" },
  notes: { barnet: "The small town on the road north from London; the battle was fought half a mile to a mile north of it, on Hadley Green", london: "Edward's base; he left it on Easter Eve" },
  rivers: { lea: [[51.800, -0.200], [51.760, -0.080], [51.700, -0.040], [51.600, -0.050], [51.510, -0.010]] }, majorRivers: ["lea"], streams: [], bridges: ["enfield"],
  roads: [["london", [51.580, -0.150], "barnet", "hadley", "stalbans"], ["hadley", "hatfield"], ["london", "enfield", "hatfield"]],
  towns: ["london", "barnet", "stalbans", "enfield", "hatfield"], villages: ["hadley"],
  kinds: { hadley: "objective", london: "camp" }, depots: { london: ["Yorkists"], stalbans: ["Lancastrians"] },
  forces: [
    { name: "Edward IV's army", type: "foot", side: "Yorkists", men: 8000, tools: true, at: "barnet" },
    { name: "Warwick's army", type: "foot", side: "Lancastrians", men: 10000, tools: true, at: "warwick" },
  ],
});

buildCampaign({ ...common,
  id: "tewkesbury-1471", script: "make_roses_travel.mjs", title: "The Tewkesbury campaign, May 1471, from Gloucester to Tewkesbury", name: "Tewkesbury, 1471 (Gloucester to Tewkesbury)",
  start_date: "1471-05-03", bounds: [-2.40, 52.10, -1.95, 51.80], midLat: 51.95,
  header: ["Towns at their modern places; the Severn, the Avon and the roads drawn by hand and approximate. The Severn",
    "can be crossed only at Gloucester and Upton.", "",
    "What happened, briefly: Queen Margaret landed at Weymouth to join Warwick. Gloucester shut its gates on",
    "her, and on 3 May her army reached Tewkesbury, with Edward IV close behind. On the 4th he",
    "destroyed it there. Numbers below are round figures for play."],
  places: { tewkesbury: [51.992, -2.160], gloucester: [51.864, -2.244], cheltenham: [51.900, -2.078], upton: [52.064, -2.217], deerhurst: [51.968, -2.190],
    edward: [51.935, -2.110] },
  names: { tewkesbury: "Tewkesbury", gloucester: "Gloucester", cheltenham: "Cheltenham", upton: "Upton-upon-Severn", deerhurst: "Deerhurst" },
  notes: { tewkesbury: "Where the Lancastrians turned to fight on 4 May, south of the abbey", gloucester: "Shut its gates on Queen Margaret's army, so it could not cross the Severn here" },
  rivers: { severn: [[52.100, -2.230], [52.064, -2.217], [51.995, -2.170], [51.950, -2.200], [51.864, -2.250], [51.800, -2.300]], avon: [[52.080, -2.000], [52.030, -2.100], [51.995, -2.160]] },
  majorRivers: ["severn"], streams: [], bridges: ["gloucester", "upton", "tewkesbury"],
  roads: [["gloucester", "deerhurst", "tewkesbury", "upton"], ["cheltenham", "edward", "tewkesbury"], ["gloucester", "cheltenham"]],
  towns: ["tewkesbury", "gloucester", "cheltenham", "upton"], villages: ["deerhurst"],
  kinds: { tewkesbury: "objective" }, depots: { cheltenham: ["Yorkists"], tewkesbury: ["Lancastrians"] },
  forces: [
    { name: "Edward IV's army", type: "foot", side: "Yorkists", men: 5000, tools: true, at: "edward" },
    { name: "Queen Margaret's army", type: "foot", side: "Lancastrians", men: 6000, tools: true, at: "tewkesbury" },
  ],
});

buildCampaign({ ...common,
  id: "bosworth-1485", script: "make_roses_travel.mjs", title: "The Bosworth campaign, August 1485, from Atherstone to Leicester", name: "Bosworth, 1485 (Atherstone to Leicester)",
  start_date: "1485-08-21", bounds: [-1.62, 52.72, -1.08, 52.52], midLat: 52.62,
  header: ["Towns and villages at their modern places, the battlefield after Foard and Curry's reading; the Soar and the",
    "roads drawn by hand and approximate.", "",
    "What happened, briefly: Henry Tudor, landed in Wales in August, came by Shrewsbury and Lichfield toward Merevale;",
    "Richard III came from Leicester to meet him. On 22 August they fought near Market Bosworth, by Fenn Lane,",
    "with the Stanleys looking on until the end. Numbers below are round figures for play."],
  places: { leicester: [52.636, -1.139], atherstone: [52.578, -1.548], bosworth: [52.623, -1.399], field: [52.565, -1.453], suttoncheney: [52.613, -1.389], stokegolding: [52.567, -1.414],
    hinckley: [52.541, -1.372], merevale: [52.575, -1.570] },
  names: { leicester: "Leicester", atherstone: "Atherstone", bosworth: "Market Bosworth", field: "Bosworth battlefield", suttoncheney: "Sutton Cheney", stokegolding: "Stoke Golding",
    hinckley: "Hinckley", merevale: "Merevale" },
  notes: { field: "By Fenn Lane, where the round shot was found: the battlefield, about 3 km south-west of Ambion Hill", leicester: "Where Richard III came from (our reading)" },
  rivers: { soar: [[52.540, -1.200], [52.600, -1.150], [52.700, -1.130]] }, majorRivers: ["soar"], streams: [], bridges: ["leicester"],
  roads: [["atherstone", "merevale", "field", "suttoncheney", [52.630, -1.250], "leicester"], ["atherstone", "field", "stokegolding", "hinckley", "leicester"], ["bosworth", "suttoncheney"]],
  towns: ["leicester", "atherstone", "hinckley", "bosworth"], villages: ["suttoncheney", "stokegolding", "merevale"],
  kinds: { field: "objective", leicester: "camp" }, depots: { atherstone: ["Tudor"], leicester: ["Yorkists"] },
  forces: [
    { name: "Henry Tudor's army", type: "foot", side: "Tudor", men: 5000, tools: true, at: "merevale" },
    { name: "Sir William Stanley's men", type: "foot", side: "Tudor", men: 3000, tools: true, at: "stokegolding" },
    { name: "Richard III's army", type: "foot", side: "Yorkists", men: 8000, tools: true, at: "suttoncheney" },
  ],
});

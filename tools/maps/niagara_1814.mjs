// The Niagara frontier of 1814, shared by the travel maps of the campaign (make_lundys_lane.mjs, make_chippawa.mjs):
// its places, lake shores, river, creeks, escarpment, woods, roads and names. Sources and drawing as
// make_lundys_lane.mjs says: forts, villages and battlefields at their modern sites (a few nudged off the river
// to their own bank at this 1 km scale), the rest drawn by hand and approximate.
export const P = {
  chippawa: [43.058, -79.064], lundys: [43.091, -79.094], falls: [43.079, -79.076], queenston: [43.162, -79.062],
  lewiston: [43.172, -79.030], fortgeorge: [43.248, -79.075], fortniagara: [43.262, -79.050], forterie: [42.903, -78.927],
  blackrock: [42.935, -78.888], stdavids: [43.157, -79.110], schlosser: [43.077, -79.005], decou: [43.115, -79.205],
  streets: [43.036, -79.045], newark: [43.256, -79.088], crossing_q: [43.165, -79.047], crossing_g: [43.250, -79.062],
};

// ---------- the lakes (hand-drawn shores; the map runs past them to its edges) ----------
export const WATER = [
  [[43.32, -79.32], [43.200, -79.320], [43.205, -79.250], [43.225, -79.150], [43.250, -79.085], [43.262, -79.068],
   [43.268, -79.040], [43.272, -78.960], [43.282, -78.870], [43.32, -78.86]],          // Lake Ontario
  [[42.84, -79.32], [42.882, -79.320], [42.870, -79.200], [42.875, -79.060], [42.893, -78.955], [42.898, -78.930],
   [42.890, -78.900], [42.880, -78.870], [42.84, -78.86]],                              // Lake Erie
];

// ---------- the river (impassable but by boat) and creeks ----------
export const RIVERS = {
  niagara: [[42.898, -78.922], [42.940, -78.925], [42.980, -78.968], [43.030, -79.010], [43.055, -79.048], [43.075, -79.066],
            [43.100, -79.062], [43.130, -79.046], "crossing_q", [43.200, -79.052], "crossing_g", [43.266, -79.062]],
  niagara_east: [[42.925, -78.905], [43.000, -78.885], [43.040, -78.930], [43.062, -78.990], [43.072, -79.040]],   // the channel east of Grand Island
  chippawa_creek: [[43.030, -79.320], [43.045, -79.200], [43.050, -79.100], [43.054, -79.055]],
};
export const STREAMS = [
  [[43.190, -79.260], [43.160, -79.230], "decou", [43.140, -79.180]],                     // Twelve Mile Creek country, approximate
  [[43.200, -79.130], [43.230, -79.100], "newark"],                                       // Four Mile Creek, approximate
];
export const FORDS = ["crossing_q", "crossing_g", "forterie"];   // the crossings by boat

// ---------- the Niagara escarpment (hills) and woods (centre, radius km) ----------
export const HILLS = [[[43.150, -79.060], 1.2], [[43.152, -79.100], 1.5], [[43.145, -79.150], 1.8], [[43.140, -79.200], 1.8], [[43.135, -79.260], 1.8],
  [[43.150, -79.020], 1.0]];
export const WOODS = [[[43.100, -79.150], 2.5], [[43.010, -79.120], 3], [[42.960, -79.050], 2.5], [[43.050, -79.250], 2.5], [[43.110, -79.000], 2],
  [[42.990, -78.980], 2]];

// ---------- roads (through places, in order) ----------
export const ROADS = [
  ["forterie", [42.960, -78.950], [43.010, -79.005], "streets", "chippawa", "falls", "lundys", [43.120, -79.070], "queenston", [43.210, -79.072], "fortgeorge", "newark"],  // the Portage road
  ["lundys", [43.100, -79.150], "decou"], ["queenston", "stdavids", "decou"], ["stdavids", [43.200, -79.110], "newark"],
  ["chippawa", [43.066, -79.150], [43.062, -79.300]], ["blackrock", [42.990, -78.900], [43.050, -78.950], "schlosser", [43.110, -79.020], "lewiston", [43.230, -79.040], "fortniagara"], ["queenston", "crossing_q", "lewiston"], ["fortgeorge", "crossing_g", "fortniagara"],
];

export const TOWNS = [];
export const VILLAGES = ["chippawa", "queenston", "lewiston", "stdavids", "newark", "blackrock"];

export const NAMES = { chippawa: "Chippawa", lundys: "Lundy's Lane", falls: "Niagara Falls", queenston: "Queenston", lewiston: "Lewiston",
  fortgeorge: "Fort George", fortniagara: "Fort Niagara", forterie: "Fort Erie", blackrock: "Black Rock", stdavids: "St. Davids",
  schlosser: "Fort Schlosser", decou: "DeCou's (approximate)", streets: "Street's Creek", newark: "Newark (burned)",
  crossing_q: "Queenston crossing", crossing_g: "Fort George crossing" };

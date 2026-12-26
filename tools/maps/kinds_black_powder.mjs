// The black-powder battlefields' common unit kinds (quality, weapon, kit, formation, mounted), shared by their
// generators so each field states only what is its own. A field spreads one over with its changes:
// { ...LINE, quality: "veteran" }. Artillery has ten crew to a gun.
export const THIRTY_YEARS = {
  SHOT: { quality: "regular", weapon: "matchlock_musket", kit: "none", formation: "open", mounted: false },
  PIKE: { quality: "regular", weapon: "pike", kit: "pikeman_1630", formation: "close", mounted: false },
  HORSE: { quality: "veteran", weapon: "sword", kit: "harquebusier_1630", formation: "close", mounted: true },
  CUIRASS: { quality: "veteran", weapon: "sword", kit: "cuirassier_1630", formation: "close", mounted: true },
  GUNS: { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false },
};
export const MUSKET_ERA = {
  LINE: { quality: "regular", weapon: "musket_smoothbore", kit: "none", formation: "close", mounted: false },
  RIFLES: { quality: "regular", weapon: "rifle_flintlock", kit: "none", formation: "open", mounted: false },
  MILITIA: { quality: "green", weapon: "rifle_flintlock", kit: "none", formation: "open", mounted: false },
  HORSE: { quality: "veteran", weapon: "saber", kit: "dragoon_helmet", formation: "close", mounted: true },
  GUNS: { quality: "regular", weapon: "artillery_smoothbore", kit: "none", formation: "battery", mounted: false },
};

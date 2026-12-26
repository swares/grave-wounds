/* Events on the march and in camp (as gravewounds/events.py): EV is data/events.yaml, DZ the
   disease data. The dice are taken in the same order: each man's desertion roll, then
   straggling, then injury (its step and fever day as each is found), then horses; then the
   incident chance, the row and the men it costs. rng() gives 1-100. */
const EV_HORSE_TYPES = ["mounted", "wagons"];
const evEraOf = (EV, period, force) => force.era || (EV.periods || {})[period || ""] || null;
const evActivity = (marched, withdrawing) => (withdrawing ? "withdraw" : marched > 0 ? "march" : "camp");
const evD1e6 = rng => (rng() - 1) * 10000 + (rng() - 1) * 100 + rng();
const evPick = (lo, hi, rng) => lo + (rng() - 1) % (hi - lo + 1);
const evThreshold = rate => Math.floor(rate * 1000000 + 0.5);
function evInjuryCase(EV, DZ, rng){               // his step on d100, and a wound-fever day as any wound's
  const roll = rng(), stepName = EV.injury.find(r => roll <= r.to).step, [lo, hi] = DZ.wounds.fever_after;
  return { d: "wound", inc: 0, step: DZ.steps.indexOf(stepName), peak: 0, shown: 0, chronic: false, inf: "low", fever: evPick(lo, hi, rng), injury: true };
}
function evRate(EV, era, kind, act, conditions = []){   // the era's chance, times the largest condition's (they do not stack), never above 1
  const r = ((EV.eras[era].rates[kind] || {})[act]) || 0, C = EV.conditions || {};
  return Math.min(1, r * Math.max(1, ...conditions.map(c => (C[c] || {})[kind] ?? 1)));
}
function evHorseMarchPct(EV, ftype, men, horses){ // % of speed kept with too few horses (the lowest band under)
  const bands = (EV.horses_march || {})[ftype];
  if (!bands || horses === null || horses === undefined || men <= 0) return 100;
  let pct = 100;
  for (const b of bands) if (horses < b.below * men) pct = Math.min(pct, b.pct);
  return pct;
}
function evDay(EV, DZ, era, ftype, men, act, rng, horses = null, conditions = []){
  const E = EV.eras[era], R = E.rates;
  const out = { desert: 0, straggle: 0, injury: 0, cases: [], horses: 0, incident: null, incident_lost: 0, fatigue: 0 };
  let left = men;
  for (const kind of ["desert", "straggle"]){
    const t = evThreshold(evRate(EV, era, kind, act, conditions));
    let n = 0;
    if (t) for (let i = 0; i < left; i++) if (evD1e6(rng) <= t) n++;
    out[kind] = n; left -= n;
  }
  const ti = evThreshold(evRate(EV, era, "injury", act, conditions));
  if (ti) for (let i = 0; i < left; i++) if (evD1e6(rng) <= ti){ out.injury++; out.cases.push(evInjuryCase(EV, DZ, rng)) }
  if (EV_HORSE_TYPES.includes(ftype) && R.horses){
    const th = evThreshold(evRate(EV, era, "horses", act, conditions)), n = horses === null || horses === undefined ? left : Math.max(0, horses);
    if (th) for (let i = 0; i < n; i++) if (evD1e6(rng) <= th) out.horses++;
  }
  left -= out.injury;
  if (E.incident && rng() <= E.incident){
    const roll = rng(), row = E.incidents.find(r => roll <= r.to);
    const fits = (!row.types || !row.types.length || row.types.includes(ftype)) && men >= (row.min_men ?? 0) && men <= (row.max_men ?? 1e9);
    if (fits && (!row.if_weather?.length || row.if_weather.some(w => conditions.includes(w)))){
      out.incident = row;
      if (row.lose) out.incident_lost = Math.min(Math.max(0, left), evPick(row.lose[0], row.lose[1], rng));
      out.fatigue = row.fatigue || 0;
    }
  }
  return out;
}
function evDayText(r){                            // the night's events in words, for the force's log
  const bits = [];
  for (const [kind, word] of [["desert", "deserted"], ["straggle", "fell out and were lost"], ["injury", "injured"]]) if (r[kind]) bits.push(`${r[kind]} ${r[kind] === 1 ? word.replace("were", "was") : word}`);
  if (r.horses) bits.push(`${r.horses} horse${r.horses !== 1 ? "s" : ""} lost`);
  if (r.incident && !r.incident.quiet) bits.push(r.incident.text.replace(/\.$/, "") + (r.incident_lost ? ` (${r.incident_lost} lost)` : ""));
  return bits;
}
/* Camp events by contact state (as gravewounds/events.py camp): `out` rolled once a week, `near`
   and `in` each day. Dice: the state's chance, then the row, then the men it costs. */
function evCamp(EV, era, state, ftype, men, rng, where = {}){   // where: {wars (the service wars it is in), standing (of the people there), sure (a season's draw: no chance rolled), unpaid (its pay in arrears; undefined: not known), weather (the factors that hold: cold_wet, warm, hot; undefined: not known), when (spring, summer, autumn or winter; undefined: not known)}
  const wars = where.wars || [], standing = where.standing ?? null;
  const out = { row: null, lost: 0, fatigue: 0 }, T = EV.eras[era]?.camp?.[state];
  if (!T || (!where.sure && rng() > (T.chance || 0))) return out;
  const roll = rng(), row = T.rows.find(r => roll <= r.to);
  const fits = (!row.types?.length || row.types.includes(ftype)) && men >= (row.min_men ?? 0) && men <= (row.max_men ?? 1e9)
    && (!row.wars?.length || wars.some(w => row.wars.includes(w)))
    && (!row.if_locals?.length || row.if_locals.includes(standing || EV.locals?.start))
    && (!("if_unpaid" in row) || where.unpaid === undefined || where.unpaid === null || !!where.unpaid === row.if_unpaid)
    && (!row.if_weather?.length || !where.weather || row.if_weather.some(w => where.weather.includes(w)))
    && (!row.if_when?.length || !where.when || row.if_when.includes(where.when));
  if (!fits) return out;
  out.row = row;
  if (row.lose) out.lost = Math.min(Math.max(0, men), evPick(row.lose[0], row.lose[1], rng));
  out.fatigue = row.fatigue || 0;
  return out;
}
function evCampText(r){                          // a camp roll in words for the force's log (null for nothing, or a quiet row)
  if (!r.row || r.row.quiet) return null;
  const lost = r.lost ? ` (${r.lost} lost)` : "";
  return r.row.text.replace(/\.$/, "") + lost;
}
/* A regimental court-martial and its flogging (as gravewounds/events.py trial, flog_case). Dice: the
   accused, the offence, flogged or not, the lashes sentenced, the share given, his back's fever day. */
const evPickWide = (lo, hi, rng) => lo + (evD1e6(rng) - 1) % (hi - lo + 1);   // a range wider than a d100
function evFlogCase(EV, DZ, given, rng){
  const B = EV.flogging.bands, band = B.find(b => given <= b.lashes) || B.at(-1), [lo, hi] = DZ.wounds.fever_after;
  return { d: "wound", inc: 0, step: DZ.steps.indexOf(band.step), peak: 0, shown: 0, chronic: false, inf: band.inf, fever: evPick(lo, hi, rng), flogged: true };
}
function evTrial(EV, DZ, era, men, named, rng){
  const out = { who: null, k: null, offence: null, flogged: false, sentenced: 0, given: 0, case: null, punishment: null }, C = EV.eras[era]?.court_martial;
  if (!C || men <= 0) return out;
  const k = evPickWide(1, men, rng);
  out.who = k <= named ? k - 1 : null;
  out.k = k - 1;   // his place among all the men: past the named men, a follower or another man
  const roll = rng(), off = C.offences.find(o => roll <= o.to);
  out.offence = off.name;
  if (rng() > C.flogged){
    if (C.punishments?.length){ const r = rng(); out.punishment = C.punishments.find(x => r <= x.to) }   // an era without flogging: his punishment
    return out;
  }
  out.flogged = true;
  out.sentenced = evPickWide(off.lashes[0], off.lashes[1], rng);
  out.given = Math.floor((out.sentenced * rng() + 50) / 100);
  out.case = evFlogCase(EV, DZ, out.given, rng);
  return out;
}
function evTrialText(t, who, cm){                 // a trial in words, for the force's log
  if (!t.flogged) return `${who}, tried for ${t.offence}: ${t.punishment?.text || cm.otherwise || "not flogged"}`;
  return `${who}, tried for ${t.offence}: flogged, ${t.given} of ${t.sentenced} lashes`;
}
/* The people of a map's towns and villages (as gravewounds/events.py locals_start, locals_move). */
const EV_WHEN = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
const evWhen = month => EV_WHEN[(month - 1) % 12];   // a month (1-12) -> its time of year, northern hemisphere: a row's if_when
const evLocalsStart = (EV, mapId, side) => EV.locals?.maps?.[mapId]?.[side] || EV.locals?.start || "uneasy";
function evLocalsMove(EV, standing, step){
  const S = EV.locals.steps;
  return S[Math.max(0, Math.min(S.length - 1, S.indexOf(standing) + step))];
}
/* Camp choices (as gravewounds/events.py resolve, halve): an option's own effects, then its check
   (skillCheck, ranks.js; no one to make it is a failure), then each of its rolls. */
const EV_EFFECTS = ["text", "money", "rest", "stress", "lose", "unpaid", "hungry", "locals", "court_martial", "halve", "fatigue"];
const evEffects = x => Object.fromEntries(EV_EFFECTS.filter(k => k in x).map(k => [k, x[k]]));
function evResolve(opt, skill, rng){
  const out = { effects: [evEffects(opt)], check: null }, c = opt.check;
  if (c){
    const roll = rng();
    const k = skill === null || skill === undefined ? { target: 0, roll, success: false, critical: false, fumble: false, margin: null } : skillCheck(skill || 0, c.diff || "ordinary", roll);
    out.check = k;
    out.effects.push(evEffects((k.success ? c.success : c.failure) || {}));
  }
  for (const r of opt.rolls || []) out.effects.push(evEffects((rng() <= r.chance ? r.yes : r.no) || {}));
  return out;
}
/* A season of service's camp events (as gravewounds/events.py season): camp.season.draws[state] rows,
   no chance rolled, a row it already has or one that does not fit drawn again (camp.season.redraws); a row's court-martial tries one of the team; a row's choice is named, for the
   team builder to put to the team. */
const EV_REDRAW_CAP = 20;                         // as events.py REDRAW_CAP
function evSeason(EV, DZ, era, state, team, rng){   // team: {men, named (the first `named` of them named men), wars, unpaid (its pay in arrears), draws (a state's rotation: so many rows), standing (of the people: none, the default), weather (the season's factors), when (its time of year)}
  const { men, named, wars = [] } = team, n = team.draws ?? EV.camp?.season?.draws?.[state] ?? 0, out = [];
  let unpaid = !!team.unpaid, standing = team.standing ?? null;
  const draw = () => evCamp(EV, era, state, "foot", men, rng, { wars, sure: true, unpaid, standing, weather: team.weather, when: team.when });
  for (let k = 0; k < n; k++){
    let r = draw(), again = 0;
    for (let tries = 1; tries < EV_REDRAW_CAP && (!r.row || (!r.row.quiet && again < (EV.camp?.season?.redraws || 0) && out.some(o => o.row === r.row))); tries++){   // one that does not fit: drawn again; a row the season has: up to redraws times
      if (r.row) again++;
      r = draw();
    }
    const row = r.row;
    if (!row || row.quiet) continue;
    if ("unpaid" in row) unpaid = !!row.unpaid;
    if (row.locals) standing = evLocalsMove(EV, standing || EV.locals?.start || "uneasy", row.locals);
    out.push({ row, lost: r.lost, trial: row.court_martial ? evTrial(EV, DZ, era, men, named, rng) : null, choice: row.choice ? { id: row.choice } : null });
  }
  return out;
}
function evHalve(EV, DZ, trial, rng){            // a plea won: half the lashes, his back on the wound track again for them
  const given = Math.floor(trial.given / 2);
  return { ...trial, given, case: evFlogCase(EV, DZ, given, rng) };
}

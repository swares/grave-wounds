/* The travel map's day, with no page: its state (the forces, their routes, camps, health and
   supplies, the weather rolled, the clock), the march, the night, and the one clock for every
   force on the map. Moved here from templates/travel.html unchanged, so the travel map and the
   campaign console run the same day.

   makeTravelDay(DATA, RULES, env) -> every function and value below by name, S (the state) among
   them. DATA is the travel page's data bundle; RULES is makeTravelRules(DATA, ...) (travelrules.js).
   env: {roll100} the game's d100 for weather, finding the way, blisters and the like (by default
   the browser's crypto). Some things are kept in the browser's storage as the other pages keep
   them, and read and written here as there: the travel state (save, restore), the named men,
   their purses and experience, dropped packs, the interpreter.

   It needs the shared rule files loaded first, as on the travel page: purse.js, xp.js, ranks.js
   (with TD set), events.js, measure.js, lethality.js and camp.js (with WK, CAMP_HEX_M, NEIGHBOURS,
   hexDistance, hkey and edgeKey). build.py puts this file into the travel page at its
   TRAVELDAY_JS marker; in Node it is a module (tools/travel/test.js). */
function hhmm(t){                              // hours as 24-hour clock time
  const h = Math.floor(t + 1e-9), mi = Math.round((t - h) * 60);
  return `${String(h + Math.floor(mi / 60)).padStart(2, "0")}:${String(mi % 60).padStart(2, "0")}`;
}
function worstKit(mine){                        // the most worn boots or clothing among the named men: {n, part, w}, or null
  let worst = null;
  for (const [, n] of mine.filter(([, x]) => x.pid)){
    const k = xpKit(n.pid);
    for (const part of ["boots", "clothing"]) if (k[part] >= KTD().worn && (!worst || k[part] > worst.w)) worst = { n, part, w: k[part] };
  }
  return worst;
}
function MEND_WORD(r){                          // what a day's Mend kit came to
  if (r.fumble) return "ruins them";
  return r.success ? "mends them" : "cannot mend them yet";
}
function skillFor(opt, who){                     // the chooser's skill for the option's check, or null (no check, or no one to make it)
  if (!opt.check || !who) return null;
  return who[1].skills?.[opt.check.skill] || 0;
}
function checkText(opt, r){                      // " (Persuade 30, rolled 57)" for an option's check
  if (!r.check) return "";
  const sk = opt.check.skill;
  return ` (${sk[0].toUpperCase() + sk.slice(1)} ${r.check.target}, rolled ${r.check.roll})`;
}
function localsWhy(m){                           // ", +10 for the locals", or "" for none
  if (!m) return "";
  const sign = m > 0 ? "+" : "";
  return `, ${sign}${m} for the locals`;
}
function namesList(xs){ return xs.length < 3 ? xs.join(" and ") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1] }
function surpriseText(s){                        // the odds of surprise, and why, in words
  const name = { base: "base", camp: "camp", dark: "dark", fog: "fog", stealth: `${s.who.stealth}'s Stealth`, watch: `${s.who.watch}'s Watch` };
  const part = ([k, n]) => name[k] + " " + (n > 0 ? "+" : "\u2212") + Math.abs(n);
  return `Surprise: ${s.chance}% (${s.parts.map(part).join(", ")}).`;
}
function fightLabel(n, k){                         // the button for fight k of n on offer
  if (n < 2) return "Set up the fight";
  return k ? "Wait for the camp" : "Attack now";
}
function roughN(n){                               // a force's size as an enemy reckons it, as a number: for a commander weighing it
  if (n < 10) return Math.max(1, n);
  const p = 10 ** Math.floor(Math.log10(n));
  return Math.round(n / p * 2) / 2 * p;
}
function makeTravelDay(DATA, RULES, env = {}){
  const { mapJdn, mapDate, marchWindow, rollWeather, WIND_NAMES, nextGround, nightRest, fatigueAfter, NEIGHBOURS, terrainAt, forceTypes, fordHere, passable, stepHours, plan, advance, hexDistance, campDone, before, laterOf, dzProfile, newHealth, dzStep, healthCounts, sickMarchPct, campHygiene, campCare, weekFactors, nursingOf, contagionOf, freshToday, fieldcraftNeeded, leechBonus, reopenOld, healthWeek, healthDay, neighbours, campLabourDone, fightPlan, lightAt, coldLevel, surpriseChance } = RULES;
  const TER = DATA.terrain, TT = TER.terrain, FT = TER.forces;
  const WXD = DATA.weather, DZ = DATA.disease, WK = DATA.works;
  const roll100 = env.roll100 || (() => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 100));   // a d100 for the weather
  const dayDice = { randint: (a, b) => a + (roll100() - 1) % (b - a + 1) };   // the day's d100 as dice for the Strain checks (d100 and d10), so a seeded day is the same day again
  const SIDE_NAMES = ["east", "north-east", "north-west", "west", "south-west", "south-east"];   // NEIGHBOURS' order, north up
  function sidesAround(m, h){                    // the terrain beyond each side of hex h, for the roller's battle map
    const cols = m.rows[0].length, rows = m.rows.length, around = {};
    NEIGHBOURS[h[1] & 1].forEach(([dc, dr], i) => {
      const n = [h[0] + dc, h[1] + dr];
      if (n[0] >= 0 && n[0] < cols && n[1] >= 0 && n[1] < rows) around[SIDE_NAMES[i]] = terrainAt(m, n).id;
    });
    const ford = [terrainAt(m, h).id, ...Object.values(around)].some(t => t === "ford" || t === "bridge");
    return { around, hex_m: m.hex_km * 1000, ford };
  }
  function sideToward(a, b){                      // which side of hex a faces hex b (north up), or null if the same hex
    const dx = (b[0] + 0.5 * (b[1] & 1)) - (a[0] + 0.5 * (a[1] & 1)), dy = (b[1] - a[1]) * Math.sqrt(3) / 2;
    if (!dx && !dy) return null;
    const turn = Math.round(Math.atan2(-dy, dx) / (Math.PI / 3));
    return SIDE_NAMES[((turn % 6) + 6) % 6];
  }
  function cameFrom(dfd, o){                     // which side of the defenders' hex the attackers come in from
    const side = sideToward(dfd.pos, o.pos);
    if (side) return side;
    return o.cameFrom ? sideToward(dfd.pos, o.cameFrom) : null;   // in the same hex: the way they marched in
  }
  function nearWoods(m, h){
    const cols = m.rows[0].length, rows = m.rows.length;
    return [h.slice(), ...neighbours(h, cols, rows)].some(x => terrainAt(m, x).id === "forest");
  }
  const campPerimeter = (men, ftype) => (12 * campRadius(men, ftype) + 6) * edgeMetres();
  function campHours(m, h, kind, men, ftype, tools, workers = null){   // sized for all the men; the fit `workers` dig
    const c = WK.camps[kind], t = terrainAt(m, h);
    if (c.terrain && !c.terrain.includes(t.id)) return { error: `needs a ${c.terrain.map(x => TT[x].name.toLowerCase()).join(" or ")}` };
    if (c.tools && !tools) return { error: "needs tools (spades and axes)" };
    const woods = nearWoods(m, h);
    let labour = 0;
    if (c.layout){                              // laid out as the battle map would, with a gate wherever a road leaves
      const n = campMapSize(kind, men, ftype), mid = [Math.floor(n / 2), Math.floor(n / 2)];
      const gate = campGates(t.id, { around: sidesAround(m, h).around }, n, n, mid, campRadius(men, ftype));
      labour = worksLabour(campWorks(kind, men, ftype, n, n, null, { gate }).works, !woods);
    }
    const hands = workers === null ? men : workers;
    if (labour && !hands) return { error: "has no fit men to dig" };
    return { hours: c.hours + (labour ? labour / (hands * WK.work_share) : 0), labour, perimeter: campPerimeter(men, ftype), woods };
  }

  const KEY = "gravewounds-travel";
  const S = { mapId: Object.keys(DATA.maps)[0], edits: {}, forces: {}, sel: {}, mode: "plan", paint: "forest", seq: 1, msg: "", wx: {}, plague: {}, fought: [], clock: {}, seen: {}, sieges: {}, dead: {}, cmd: {}, sent: {}, locals: {} };
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify({ mapId: S.mapId, edits: S.edits, forces: S.forces, sel: S.sel, seq: S.seq, paint: S.paint, wx: S.wx, plague: S.plague, fought: S.fought, clock: S.clock, seen: S.seen, sieges: S.sieges, dead: S.dead, cmd: S.cmd, sent: S.sent, locals: S.locals })) }catch(e){} }
  function restore(){ try{ const j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j?.mapId && DATA.maps[j.mapId]) Object.assign(S, j, { plague: j.plague || {}, fought: j.fought || [], clock: j.clock || {}, seen: j.seen || {}, sieges: j.sieges || {}, dead: j.dead || {}, cmd: j.cmd || {}, sent: j.sent || {}, locals: j.locals || {} }) }catch(e){ /* nothing saved, or unreadable: start fresh */ } }
  const baseMap = () => DATA.maps[S.mapId];
  function curMap(){                           // the map with any painting applied
    const b = baseMap();
    return { ...b, rows: S.edits[S.mapId] || b.rows };
  }
  const sameHex = (a, b) => !!(a && b) && a[0] === b[0] && a[1] === b[1];
  function forcesHere(){
    if (!S.forces[S.mapId]) S.forces[S.mapId] = (baseMap().forces || []).map(f => newForce(f.name, f.type, f.side, f.hex, f.men, f.tools, f.era));
    for (const f of S.forces[S.mapId]){
      if (!Number.isFinite(f.men) || f.men < 1) f.men = 10;
      if (typeof f.tools !== "boolean") f.tools = true;
      if (!("camp" in f)) f.camp = null;
      if (!Number.isFinite(f.fatigue) || f.fatigue < 0) f.fatigue = 0;
      if (!Number.isFinite(f.marched) || f.marched < 0) f.marched = 0;
    }
    return S.forces[S.mapId];
  }
  function newForce(name, type, side, hex, men = 10, tools = true, era = null){
    return { id: S.seq++, name, type, side: side || "Side A", men, tools, era: era || null, camp: null, pos: hex.slice(), waypoints: [], path: null, legs: [], index: 0, day: 1, used: 0, marched: 0, fatigue: 0, log: [] };
  }
  const selForce = () => { const fs = forcesHere(); return fs.find(f => f.id === S.sel[S.mapId]) || fs[0] || null };
  const sides = () => [...new Set(forcesHere().map(f => f.side))];
  // ----- the calendar and the weather on this map -----
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];   // Julian Day 0 was a Monday
  const win = day => marchWindow(curMap(), day);
  const hpdOf = day => win(day).hours;
  const hpdList = (day, n = 60) => Array.from({ length: n }, (_, i) => hpdOf(day + i));
  const clock = (used, day) => hhmm(win(day).start + used);
  function dateText(day, short = false){
    const m = curMap(), [y, mo, d] = mapDate(m, day), wd = WEEKDAYS[((mapJdn(m, day) % 7) + 7) % 7];
    return short ? `${d} ${MONTHS[mo - 1].slice(0, 3)}` : `${wd} ${d} ${MONTHS[mo - 1]} ${y}`;
  }
  const wxState = () => S.wx[S.mapId] || (S.wx[S.mapId] = { days: {} });
  function dayWeather(day){                    // rolls, in order, any day not yet rolled
    const X = wxState(), m = curMap();
    for (let n = 1; n <= day; n++){
      if (X.days[n]) continue;
      const prev = X.days[n - 1];
      const w = rollWeather(m, n, prev ? prev.w : null, [roll100(), roll100(), roll100(), roll100(), roll100(), roll100(), roll100()]);
      X.days[n] = { w, ground: nextGround(prev ? prev.ground : null, w) };
    }
    return X.days[day];
  }
  function regroundFrom(day){                  // the ground follows from the weather, day by day
    const X = wxState();
    for (let n = day; X.days[n]; n++){ const prev = X.days[n - 1]; X.days[n].ground = nextGround(prev ? prev.ground : null, X.days[n].w) }
  }
  function rerollDay(day){
    const X = wxState(), prev = X.days[day - 1];
    dayWeather(day);
    X.days[day].w = rollWeather(curMap(), day, prev ? prev.w : null, [roll100(), roll100(), roll100(), roll100(), roll100(), roll100(), roll100()]);
    regroundFrom(day);
  }
  function setDay(day, patch){
    const X = wxState(); dayWeather(day);
    const w = { ...X.days[day].w, ...patch, gm: true };
    if ("high" in patch && w.low > w.high) w.low = w.high;      // keep low <= high
    if ("low" in patch && w.high < w.low) w.high = w.low;
    X.days[day].w = w;
    const mw = WXD.conditions[X.days[day].w.cond].min_wind, ids = WXD.winds.map(x => x.id);
    if (mw && ids.indexOf(X.days[day].w.wind) < ids.indexOf(mw)) X.days[day].w.wind = mw;
    regroundFrom(day);
  }
  const groundOf = day => dayWeather(day).ground;
  function knownGround(day){                    // the ground of `day` and of every later day already rolled
    const X = wxState(), out = [groundOf(day)];
    for (let n = day + 1; X.days[n]; n++) out.push(X.days[n].ground);
    return out;
  }
  const healthOf = f => f.health || (f.health = newHealth());
  const fitOf = f => healthCounts(healthOf(f), f.men);
  const horsesOf = f => (f.horses === null || f.horses === undefined ? f.men : f.horses);   // one a man until the GM or a loss sets it
  const horsePct = f => (DATA.events && EV_HORSE_TYPES.includes(f.type) ? evHorseMarchPct(DATA.events, f.type, f.men, horsesOf(f)) : 100);
  function speedOf(f){                           // % of road speed: fatigue, the sick it must carry, horses it has lost, its load
    const c = fitOf(f);
    return Math.min(WXD.fatigue.levels[f.fatigue || 0].march, sickMarchPct(c.fit, c.carried), horsePct(f), loadPct(f));
  }
  /* Loads (ranks.js; data DATA.loads): a force marches in its era's marching order unless the GM
     changes it. The roads' paces are already those of men in marching order, so a heavier order
     slows it and tires it more than that, and a lighter one does not speed it. Each named man's feet
     take the load's blister chance for the day's marching. */
  const loadEraOf = f => { const e = forceEra(f); return e && DATA.loads?.eras?.[e] ? e : null };
  const loadOrder = f => f.loadOrder || "marching";
  function forceBands(f){                         // [band, the era's usual marching band] for its average man, or null
    const e = loadEraOf(f); if (!e) return null;
    const body = ldBody(e), b = o => ldBand(ldLoadKg(e, o, "light"), body, 50);
    return [b(loadOrder(f)), b("marching")];
  }
  function loadPct(f){
    const fb = forceBands(f); if (!fb) return 100;
    const B = DATA.loads.bands;
    return Math.min(100, Math.round(B[fb[0]].march / B[fb[1]].march * 100));
  }
  function loadOptions(f){                       // the force panel's orders; the chosen one with its band and pace
    const fb = forceBands(f), O = DATA.loads.orders, cur = loadOrder(f);
    const now = `(${DATA.loads.bands[fb[0]].name.toLowerCase()}, ${loadPct(f)}% pace)`;
    return Object.keys(O).map(o => o === cur ? `<option value="${o}" selected>${O[o]} ${now}</option>` : `<option value="${o}">${O[o]}</option>`).join("");
  }
  const marchedKm = f => (f.marched || 0) * FT[f.type].kmh;
  function loadTire(f){                           // fatigue steps the day's march adds for a load heavier than the usual
    const fb = forceBands(f); if (!fb) return 0;
    const km = marchedKm(f);
    return Math.max(0, ldFatigue(fb[0], km) - ldFatigue(fb[1], km));
  }
  function blisters(f){                           // each named man who marched: his load's chance of blistered or hurt feet
    const km = marchedKm(f), e = loadEraOf(f); if (!e || km <= 0) return [];
    const all = readNamed(), out = [];
    for (const [, n] of namedWith(all, f)){
      if (!ableNow(n)) continue;
      n.marchDays = (n.marchDays || 0) + 1;                // feet harden with days on the march
      if ((n.health?.cases || []).some(c => c.feet && c.step >= DZ.steps.indexOf("mending"))) continue;   // still sore
      const kg = ldCarried(e, loadOrder(f), n.kitLoad || "light", n.loadExtra || 0, n.carry || 0), band = ldBand(kg, ldBody(e, n.sex || "m"), n.str ?? 50);
      const shod = DATA.kit && n.pid ? ktBlister(xpKit(n.pid).boots) : 1;     // worn boots: more blisters
      if (roll100() > ldBlister(band, km, n.marchDays - 1) * shod) continue;
      const step = DZ.steps.indexOf("mending"), [lo, hi] = DZ.wounds.fever_after;
      n.health = n.health || newHealth();
      n.health.cases.push({ d: "wound", inc: 0, step, peak: 0, shown: 0, chronic: false, inf: "low", fever: lo + (roll100() - 1) % (hi - lo + 1), injury: true, feet: true });
      out.push(`${n.name}'s feet are blistered raw (${DATA.loads.bands[band].name.toLowerCase()} load)`);
    }
    writeNamed(all);
    return out;
  }
  function packsLost(f){                          // its men lost the packs they dropped before a fight: tonight without blankets or rations
    let all = []; try { all = JSON.parse(localStorage.getItem("gravewounds-packs-lost") || "[]") || [] } catch (e) { all = [] }
    const key = `${S.mapId}:${f.id}`; if (!all.includes(key)) return false;
    try { localStorage.setItem("gravewounds-packs-lost", JSON.stringify(all.filter(k => k !== key))) } catch (e) { /* storage off */ }
    return true;
  }
  function groundText(g){
    const bits = [];
    if (g.snow) bits.push(g.snow >= WXD.ground.deep ? "deep snow" : "snow lying");
    if (g.mud) bits.push(g.mud >= WXD.ground.deep ? "deep mud" : "muddy");
    if (g.flood) bits.push("fords flooded");
    return bits.join(", ") || "dry going";
  }
  const wxLine = d => { const w = d.w, c = WXD.conditions[w.cond], wn = WXD.winds.find(x => x.id === w.wind), from = w.dir && w.wind !== "calm" ? ` from the ${WIND_NAMES[w.dir]}` : ""; return `${c.name}, ${wn.name.toLowerCase()}${from}, ${tempOut(w.low)}\u2013${tempOut(w.high)} ${tempUnit()}` };
  // The night: rest by camp and weather, fatigue for the day, and the next morning.
  /* Languages (ranks.js: lgValue, lgTonguesAt; data DATA.languages.maps and the places' tongues):
     the people where a force stands speak a tongue, or several in mixed country (those the nearest
     place within place_km names, else the map's); foraging where no named man in the force
     gets by in any of them is Hard, and a man who spends `among_days` nights among them has their
     main tongue ticked. */
  const localTongues = f => lgTonguesAt(baseMap(), S.mapId, f.pos);
  const speaksLocal = (n, ts) => !!n.tongues && ts.some(t => lgValue(n.tongues, t) >= (DATA.languages.getting_by ?? 26));
  function tongueNames(ts){                      // "Turkish, Bulgarian or Albanian"
    const n = ts.map(t => DATA.languages.tongues[t].name);
    return n.length > 1 ? n.slice(0, -1).join(", ") + " or " + n.at(-1) : n.join("");
  }
  function interpHere(f){                        // the team's interpreter, if he speaks a local tongue and the team's named men are with this force
    const ts = localTongues(f); if (!ts.length) return null;
    let I = null;
    try { I = JSON.parse(localStorage.getItem("gravewounds-interpreter") || "null") } catch (e) { I = null /* unreadable: none */ }
    return ts.includes(I?.tongue) && namedWith(readNamed(), f).some(([, n]) => n.pid && ableNow(n)) ? I : null;
  }
  function forageTongue(f){                      // [modifier, note]: Hard where no one in the force gets by in a local tongue (or the team's interpreter speaks one)
    const ts = localTongues(f);
    if (!ts.length || interpHere(f) || namedWith(readNamed(), f).some(([, n]) => ableNow(n) && (speaksLocal(n, ts) || !n.tongues))) return [0, ""];
    return [DATA.languages.forage_without ?? -20, `, no one speaking ${tongueNames(ts)}`];
  }
  function foraged(f){                          // a named man's Fieldcraft roll finds fresh food on the day's march
    const [skill, who, pid] = rollerFor([f], "forage", "fieldcraft");
    if (!skill) return false;
    const [mod, why0] = forageTongue(f), lm = localsMod(f), why = why0 + localsWhy(lm), target = Math.max(0, skill + mod + lm);
    const roll = roll100(), ok = roll <= target;
    if (ok) xpTick(pid, "fieldcraft", "foraging on the march");
    if (ok) f.log.unshift(`${dateText(f.day, true)}: ${who} foraged fresh food on the march (Fieldcraft ${target}${why}, rolled ${roll}).`);
    return ok;
  }
  /* Skills that do things (data DATA.uses): billets in a village or town, hunting for the pot, and
     finding the way off the road or in bad weather. The best named man in the force rolls; a skill
     used well is ticked. */
  const USES = () => DATA.uses || {};
  function bestTalk(f, skill, roll = null){                   // [figure, name, pid]: the best named man at a talk skill, capped by the local tongue (or by the interpreter's figure, through him)
    const ts = localTongues(f), I = interpHere(f);
    let best = [0, null, null];
    const all = readNamed(), set = roll ? councilMan(f, roll, all) : null;   // the council's man for this roll, if it set one and he can make it
    for (const [uid, n] of namedWith(all, f)){
      if (!ableNow(n) || (set && uid !== set[0])) continue;
      const raw = n.skills?.[skill] || 0;
      let v = ts.length && n.tongues ? Math.max(...ts.map(t => lgTalk(raw, n.tongues, n.native, t))) : raw;
      if (I && n.pid) v = Math.max(v, Math.min(raw, I.figure));
      if (v > best[0]) best = [v, n.name, n.pid || null];
    }
    return best;
  }
  function billetCheck(f){                       // null if billeted; else why not (a force its army does not feed must find its own)
    const U = USES().billet;
    if (!U || fedByArmy(f) || !namedWith(readNamed(), f).length) return null;
    const [v, who, pid] = bestTalk(f, U.skill, "billet"), lm = localsMod(f), k = skillCheck(v + lm, U.difficulty, roll100());
    if (k.success){ xpTick(pid, U.skill, "finding billets"); f.log.unshift(`${dateText(f.day, true)}: ${who} finds them billets (Persuade ${k.target}${localsWhy(lm)}, rolled ${k.roll}).`); return null }
    return `no one will take them in (${who || "no one"}'s Persuade ${k.target}${localsWhy(lm)}, rolled ${k.roll})`;
  }
  const hostFeeds = (camp, era) => !!camp && camp.kind === "quartered" && (USES().billet?.feeds || []).includes(era);
  function huntNight(f){                         // Hunt for the pot: how many men the game feeds tonight
    const U = USES().hunt;
    if (!U || !f.hunt || !U.terrain.includes(terrainAt(curMap(), f.pos).id)) return 0;
    const [v, who, pid] = rollerFor([f], "hunt", U.skill);
    if (!who) return 0;
    const k = skillCheck(v, U.difficulty, roll100());
    if (!k.success){ f.log.unshift(`${dateText(f.day, true)}: ${who} hunts and finds nothing (Fieldcraft ${k.target}, rolled ${k.roll}).`); return 0 }
    xpTick(pid, U.skill, "hunting for the pot");
    const buffalo = (U.buffalo_maps || []).includes(S.mapId), fed = (buffalo ? U.buffalo : U.deer) * (k.critical ? 2 : 1);
    f.log.unshift(`${dateText(f.day, true)}: ${who} brings in ${k.critical ? "two " : "a "}${buffalo ? "buffalo" : "deer"} (Fieldcraft ${k.target}, rolled ${k.roll}): meat for ${fed} men.`);
    return fed;
  }
  // ----- pack animals and carts (weights.yaml): wheels slow the force off the road and in mud; fodder where they cannot graze -----
  const animalRow = a => (TD.weights?.animals || []).find(x => x.id === a);
  function wheelsToday(f, m, g){                 // the day's pace for wheels in the force: 1, or slower off the road and in mud
    const W = TD.weights || {}, wheels = namedWith(readNamed(), f).some(([, n]) => (n.animals || []).some(a => animalRow(a)?.wheels));
    if (!wheels || !f.path || f.index + 1 >= f.path.length) return 1;
    const next = terrainAt(m, f.path[f.index + 1]).id, road = ["road", "bridge", "village", "town"].includes(next);
    return (road ? 1 : 1 / (W.off_road || 1)) * (g.mud ? 1 / (W.mud || 1) : 1);
  }
  function fodderNight(f, n, p){                 // a night's fodder for his animals where they cannot graze: Days from his purse
    const W = TD.weights || {}, grazes = (W.graze || []).includes(terrainAt(curMap(), f.pos).id);
    const due = (n.animals || []).map(animalRow).filter(a => a && !(grazes && !a.fuel)).reduce((t, a) => t + (a.forage || 0), 0);
    if (!due) return;
    if (purseLeft(p) + 1e-9 < due){ n.log = [`${dateText(f.day, true)}: no money for fodder or fuel; his animals and machines go short.`, ...(n.log || [])].slice(0, 20); return }
    p.ledger.push({ days: -due, what: `Fodder and fuel with ${f.name}` });
  }
  function wayToday(f, m){                       // the day's pace for finding the way: 1, or slower when the guide goes astray
    const U = USES().way;
    if (!U || !f.path || f.index + 1 >= f.path.length) return 1;
    if (f.wayDay === f.day) return f.waySlow || 1;
    f.wayDay = f.day; f.waySlow = 1;
    const cond = dayWeather(f.day).w.cond, next = terrainAt(m, f.path[f.index + 1]).id;
    if (!U.when.includes(cond) && ["road", "bridge", "village", "town"].includes(next)) return 1;   // a road through: no need of a guide
    const [v, who, pid] = rollerFor([f], "way", U.skill);
    if (!who) return 1;
    const k = skillCheck(v, U.hard_in.includes(cond) ? "hard" : U.difficulty, roll100());
    if (k.success){ xpTick(pid, U.skill, "finding the way"); return 1 }
    f.waySlow = U.slow;
    let why = `${who} loses the way (Fieldcraft ${k.target}, rolled ${k.roll}): the day's march is slower`;
    if (k.fumble){ f.used = Math.min(hpdOf(f.day), (f.used || 0) + U.lost_hours); why += `, and an hour is lost going the wrong way` }
    f.log.unshift(`${dateText(f.day, true)}: ${why}.`);
    return U.slow;
  }
  function amongNight(f, n){                     // a night among the people where the force stands: a month of it ticks their main tongue
    const t = localTongues(f)[0];
    if (!t || !n.pid || !n.tongues || n.native === t) return;
    f.among ||= {};
    f.among[n.pid] = (f.among[n.pid] || 0) + 1;
    if (f.among[n.pid] < (DATA.languages.among_days ?? 30)) return;
    f.among[n.pid] = 0;
    xpTick(n.pid, "tongue:" + t, `a month among the ${DATA.languages.tongues[t].name} speakers`);
  }
  function endDay(f){
    const today = dayWeather(f.day), camp = campHere(f);
    const rest = nightRest(camp ? camp.kind : null, today.w);
    const before = f.fatigue || 0, after = fatigueAfter(before, f.marched || 0, today.w, today.ground, rest), L = WXD.fatigue.levels;
    const change = after === before ? "" : ` \u2014 ${L[before].name.toLowerCase()} \u2192 ${L[after].name.toLowerCase()}`;
    const where_ = camp ? WK.camps[camp.kind].name.toLowerCase() : "no camp";
    f.log.unshift(`Night of ${dateText(f.day, true)}: ${WXD.rest_levels[rest]} rest (${where_}; ${WXD.conditions[today.w.cond].name.toLowerCase()}, low ${fmtC(today.w.low)})${change}.`);
    const forage = terrainAt(curMap(), f.pos).forage, campedAll = !!camp && (f.marched || 0) <= 0;
    const found = !f.freshIssued && fieldcraftNeeded(forage, campedAll) && foraged(f);
    const fresh = freshToday(forage, campedAll, !!f.freshIssued, found);
    const before_ = f.noFresh || 0;
    f.noFresh = fresh ? 0 : before_ + 1;              // days without fresh food, for scurvy
    const fed = huntNight(f);
    f.huntFed = fed >= (f.men || 1);                   // the game feeds the whole force tonight
    if (f.huntFed && !fresh) f.noFresh = 0;
    keepNight(f, camp, before_, fed);
    const thirst = supplyNight(f, found, today);
    const lostPacks = packsLost(f);
    if (lostPacks){ f.log.unshift(`${dateText(f.day, true)}: the packs were lost with the field: no blankets or rations tonight.`); f.packsNight = true }
    const sore = blisters(f);
    if (sore.length) f.log.unshift(`${dateText(f.day, true)}: ${sore.join("; ")}.`);
    const nightTire = NIGHT() && (f.nightMarched || 0) >= NIGHT().min_hours ? NIGHT().fatigue : 0;   // a long night march
    if (nightTire) f.log.unshift(`${dateText(f.day, true)}: marched ${Math.round(f.nightMarched * 4) / 4} hours by night.`);
    const tire = eventsNight(f) + campNight(f) + loadTire(f) + (lostPacks ? 1 : 0) + thirst + nightTire;
    healthNight(f, today, camp);
    f.fatigue = Math.min(L.length - 1, after + tire); f.day += 1; f.used = 0; f.marched = 0; f.packsNight = false; f.huntFed = false; f.thirsty = false; f.nightMarched = 0;
  }
  // ----- supplies between fights (ranks.js spDay, spRefill; data DATA.supplies) -----
  function supOf(f){                               // its supplies, full at first; a baggage train's stock too
    if (!DATA.supplies || !f) return null;
    f.sup ||= spStart(forceEra(f));
    if (f.type === "wagons") f.stock ||= spTrainStock();
    return f.sup;
  }
  function waterHere(f, w){                        // rain, or water at or beside its hex
    if (WXD.conditions[w.cond].precip !== "none") return true;
    const m = curMap(), src = DATA.supplies.water.sources;
    return [f.pos, ...neighbours(f.pos, m.rows[0].length, m.rows.length)].some(h => src.includes(terrainAt(m, h).id));
  }
  function supplyNight(f, foraged, today){          // the day's rations, water and medical stores: -> extra fatigue for thirst
    if (!supOf(f) || f.type === "wagons") return 0;
    const r = spDay(forceEra(f), f.sup, { fed: fedByArmy(f), foraged: !!foraged || !!f.huntFed, water: waterHere(f, today.w), high: today.w.high, men: f.men, wounded: f.newWounded || 0, sick: healthOf(f).cases.length });
    const was = !!f.supHungry;
    f.sup = r.sup; f.newWounded = 0; f.supHungry = r.hungry; f.thirsty = r.thirsty;
    if (r.hungry && !was) f.log.unshift(`${dateText(f.day, true)}: its rations are gone: the force goes hungry until it is fed or refilled.`);
    if (r.thirsty) f.log.unshift(`${dateText(f.day, true)}: no water to be had, and not enough carried: a thirsty night.`);
    if (r.short && !f.medShortSaid){ f.log.unshift(`${dateText(f.day, true)}: its medical stores are used up: its sick and wounded are cared for a step worse.`); f.medShortSaid = true }
    if (!r.short) f.medShortSaid = false;
    return r.thirsty ? DATA.supplies.water.thirst_fatigue : 0;
  }
  function depotHere(f){                           // its army's depot: where it started on the map, or a place marked a depot of its side
    const base = (baseMap().forces || []).find(b => b.name === f.name), at = h => h && h[0] === f.pos[0] && h[1] === f.pos[1];
    return at(base?.hex) || (baseMap().places || []).some(p => at(p.hex) && (p.depot || []).includes(f.side));
  }
  function remount(f){                             // at the depot, a horsed force its army feeds is made up to events.yaml remount horses a man: how many it drew
    const per = DATA.events?.remount;
    if (!per || !EV_HORSE_TYPES.includes(f.type) || !fedByArmy(f)) return 0;
    const want = Math.ceil(per * f.men), have = horsesOf(f);
    if (have >= want) return 0;
    f.horses = want;
    return want - have;
  }
  const trainHere = f => (S.forces[S.mapId] || []).find(o => o !== f && o.type === "wagons" && o.side === f.side && o.pos[0] === f.pos[0] && o.pos[1] === f.pos[1] && o.men > 0) || null;
  function refillForce(f, how){                    // at the depot, or from the train with it
    const eid = forceEra(f);
    if (how === "depot"){
      f.sup = spRefill(eid, supOf(f), f.men).sup; f.supHungry = false;
      const issued = DATA.kit && fedByArmy(f) ? namedWith(readNamed(), f).filter(([, n]) => n.pid) : [];   // its army issues new boots and clothing
      for (const [, n] of issued) xpKitSet(n.pid, { boots: 0, clothing: 0 });
      const mounts = remount(f), kit = issued.length ? "; new boots and clothing issued to its named men" : "";
      let drawn = "";
      if (mounts) drawn = mounts === 1 ? "; 1 remount drawn" : "; " + mounts + " remounts drawn";
      f.log.unshift(`${dateText(f.day, true)}: refilled at its depot${kit}${drawn}.`);
      return;
    }
    const t = trainHere(f); if (!t) return;
    supOf(t);
    const r = spRefill(eid, supOf(f), f.men, t.stock);
    f.sup = r.sup; t.stock = r.stock; if (f.sup.rations > 0) f.supHungry = false;
    f.log.unshift(`${dateText(f.day, true)}: drew supplies from ${t.name}.`);
  }
  function rationCost(f){                          // a day's rations for its men bought here, in Days, or null where none are to be had
    if (fedByArmy(f) || !BED_TERRAIN.includes(terrainAt(curMap(), f.pos).id)) return null;
    const k = DATA.keep?.[forceEra(f)] || {}, food = Object.values(k)[0]?.food;
    return food ? food * f.men : null;
  }
  function buyRations(f){                          // a day's rations for every man, paid by its named men from their purses
    const cost = rationCost(f); if (!cost) return;
    const purses = readPurses(), payers = namedWith(readNamed(), f).map(([, n]) => n.pid && purses[n.pid]).filter(Boolean);
    const have = payers.reduce((t, p) => t + Math.max(0, purseLeft(p)), 0);
    if (have + 1e-9 < cost){ S.msg = `${f.name} cannot buy a day's rations here: they cost ${cost.toFixed(1)} Days and its named men have ${have.toFixed(1)}.`; return }
    let left = cost;
    for (const p of payers){ const pay = Math.min(left, Math.max(0, purseLeft(p))); if (pay > 0){ p.ledger.push({ days: -pay, what: `Rations for ${f.name}` }); left -= pay } }
    writePurses(purses);
    f.sup.rations = spR(f.sup.rations + 1); f.supHungry = false;
    f.log.unshift(`${dateText(f.day, true)}: bought a day's rations for its ${f.men} men (${cost.toFixed(1)} Days from its named men's purses).`);
  }
  function supplyHtml(f){                          // the supplies line and its buttons
    const s = supOf(f); if (!s) return "";
    if (f.type === "wagons"){ const t = f.stock; return `Baggage train: ${+t.rations.toFixed(1)} days' rations, ${Math.round(t.ammo * 100)}% of a load of ammunition and ${Math.round(t.medical * 100)}% of a fill of medical stores, each for ${DATA.supplies.train.serves.toLocaleString("en-US")} men.` }
    const bits = [`ammunition ${Math.round(s.ammo * 100)}% of a load`, `rations ${+s.rations.toFixed(1)} day${s.rations === 1 ? "" : "s"}`, `water ${+s.water.toFixed(1)} L a man`, `medical stores ${Math.round(s.med * 100)}%`];
    const btn = (id, label, title) => `<button class="small" id="${id}" title="${esc(title)}">${label}</button>`;
    const acts = [depotHere(f) && btn("btn-sup-depot", "Refill at the depot", "Its army's depot: ammunition, rations and medical stores filled"),
      trainHere(f) && btn("btn-sup-train", "Draw from the train", "Its baggage train in this hex: as much as the train has for a force of its size"),
      rationCost(f) && btn("btn-sup-buy", "Buy a day's rations", `${rationCost(f).toFixed(1)} Days from its named men's purses`)].filter(Boolean).join(" ");
    return `Supplies: ${bits.join(", ")}${hungryNow(f) ? " (hungry)" : ""}. ${acts}`;
  }
  // ----- keep: a force its army does not feed; its named men pay from their purses (purse.js, money.py) -----
  const BED_TERRAIN = ["village", "town"];      // ground with a bed to be had for the night
  function fedByArmy(f){                          // fed from its army's supply, unless shut in a fortress under siege: then from the fortress's stores while they last
    const pl = besiegedIn(f);
    return pl ? storesLeft(pl) > 0 : f.fed !== false;
  }
  function keepLedger(p, f, paid){                  // a night's keep on his ledger: one line a stay with the force
    const last = p.ledger[p.ledger.length - 1], key = `${S.mapId}:${f.id}`;
    if (last?.keep && last.force === key){ last.days -= paid; last.keep += 1 }
    else p.ledger.push({ days: -paid, keep: 1, force: key });
    const e = p.ledger[p.ledger.length - 1];
    e.what = `Keep with ${f.name}, ${e.keep} day${e.keep === 1 ? "" : "s"}`;
  }
  function keepWants(f, n, pk, noFreshBefore){       // what he went without: hunger (no fresh food, and tired) and a bed
    const bits = [];
    if (pk.hungry){
      n.noFresh = (n.noFresh ?? noFreshBefore) + 1;  // he ate nothing: no fresh food for him either
      n.hungry = (n.hungry || 0) + 1;               // and it tires him: the roller adds a step for each day it has not seen
      bits.push("went hungry: no money for food");
    } else n.noFresh = f.noFresh;
    if (pk.rough) bits.push("slept rough: no money for a bed");
    if (!bits.length) return;
    const line = `${dateText(f.day, true)}: ${n.name} ${bits.join("; ")}.`;
    f.log.unshift(line);
    n.log = [line, ...(n.log || [])].slice(0, 20);
  }
  function keepMan(f, n, p, k, ctx){                 // one named man's night's keep: true if he paid anything
    const host = hostFeeds(ctx.camp, p.era), free = host || ctx.meat.left > 0;
    if (!host && ctx.meat.left > 0) ctx.meat.left -= 1;   // the hunt's meat, a man a share
    const pk = payKeep(purseLeft(p), 1, free ? 0 : k.food, ctx.bedHere ? k.bed : 0);
    if (pk.paid) keepLedger(p, f, pk.paid);
    keepWants(f, n, pk, ctx.noFreshBefore);
    const before = p.ledger.length;
    fodderNight(f, n, p);
    return !!pk.paid || p.ledger.length > before;
  }
  function keepNight(f, camp, noFreshBefore, hunted = 0){   // each named man's food (none if the host or the hunt feeds him), and a bed in a village or town unless camped
    const all = readNamed(), mine = namedWith(all, f);
    if (!mine.length) return;
    const purses = readPurses(), bedHere = !camp && BED_TERRAIN.includes(terrainAt(curMap(), f.pos).id);
    let spent = false;
    const meat = { left: hunted };
    for (const [, n] of mine){
      const p = n.pid ? purses[n.pid] : null, k = p ? DATA.keep?.[p.era]?.[p.region] : null;
      if (fedByArmy(f) || !k){ n.noFresh = f.noFresh; continue }   // fed with the force, or no money of his own to count
      spent = keepMan(f, n, p, k, { camp, bedHere, meat, noFreshBefore }) || spent;
    }
    writeNamed(all);
    if (spent) writePurses(purses);
  }
  function keepText(f){                          // the health panel's word on who feeds the force
    if (fedByArmy(f)) return "";
    const purses = readPurses(), mine = namedWith(readNamed(), f);
    const each = mine.map(([, n]) => { const p = n.pid ? purses[n.pid] : null; return p ? `${n.name} ${moneyQ(purseLeft(p), p.era, p.region)}` : null }).filter(Boolean);
    const left = each.length ? " (left: " + each.join(", ") + ")" : "";
    return `Not fed by its army: its named men pay a day's food from their purses, and a bed on nights in a village or town out of camp${left}.`;
  }
  // ----- events on the march and in camp (events.js, gravewounds/events.py) -----
  function forceEra(f){                          // its own era (a map force may name one), or its map's period's
    const base = (baseMap().forces || []).find(b => b.name === f.name);
    return evEraOf(DATA.events || {}, curMap().period || baseMap().period, { era: f.era || base?.era || null });
  }
  const eventsOn = f => f.events !== false;
  const hungryNow = f => (f.shortFood || f.supHungry || (f.hungryUntil ?? -1) >= f.day) && !f.huntFed;   // the GM's word, its rations run out, or a camp event's short days
  const hungerFor = f => { f.hungryUntil = Math.max(f.hungryUntil ?? -1, f.day + (DATA.events?.camp?.hungry_days ?? 2) - 1) };   // a camp event's hunger: a few days short, then fed as before (not the GM's own Short of food)
  const conditionsOf = f => [(hungryNow(f) || f.packsNight) && "hungry", f.unpaid && "unpaid", sacking(f) && "sacking"].filter(Boolean);
  function eventsNight(f){                      // the night's desertion, straggling, injuries, horses and incident -> fatigue steps added
    const EV = DATA.events, era = EV && eventsOn(f) ? forceEra(f) : null;
    if (!era || !EV.eras[era]) return 0;
    const act = evActivity(f.marched || 0, !!f.withdrawing), fit = fitOf(f).fit;
    const horsed = EV_HORSE_TYPES.includes(f.type), before = horsed ? horsePct(f) : 100;
    const r = evDay(EV, DZ, era, f.type, fit, act, roll100, horsed ? horsesOf(f) : null, [...conditionsOf(f), ...weekFactorsFor(f, null, "fair")]);
    const lost = r.desert + r.straggle + r.incident_lost;
    if (horsed){                                 // lost horses come off its count; a mounted deserter rides off on his
      const took = f.type === "mounted" ? r.desert : 0;
      if (r.horses || (took && f.horses !== null && f.horses !== undefined)) f.horses = Math.max(0, horsesOf(f) - r.horses - took);
    }
    if (lost) f.men = Math.max(0, f.men - lost);
    if (r.cases.length) healthOf(f).cases.push(...r.cases);
    const bits = evDayText(r);
    if (horsed && horsePct(f) < before){
      const band = (EV.horses_march[f.type] || []).filter(b => horsesOf(f) < b.below * f.men).sort((a, b) => a.pct - b.pct)[0];
      const why = band ? band.note.split(":")[0] : "";
      bits.push(f.type === "mounted" ? `too few horses: it now marches as foot (${horsePct(f)}% speed)` : `teams short: the wagons slow to ${horsePct(f)}% (${why})`);
    }
    if (f.namedAccidents) bits.push(...namedAccidents(f, era, act));
    if (bits.length) f.log.unshift(`${dateText(f.day, true)}: ${bits.join("; ")}.${r.incident?.hook ? " (" + r.incident.hook + ")" : ""}`);
    return r.fatigue || 0;
  }
  /* Camp events by contact state (events.js evCamp; data DATA.events.camp, each era's `camp`): out of
     contact once a week, near or in contact each night. The map suggests the state; the GM may set it. */
  const CAMP = () => DATA.events?.camp;
  function contactSuggested(f){                  // "in": In the line, or an enemy force within the outposts' reach; "near": within its own day's march; else "out"
    if (f.inLine) return "in";
    if (!placed(f)) return "out";
    const C = CAMP() || {}, contact = SIGHT.contact_km ?? 1;
    let state = "out";
    for (const e of forcesHere()){
      if (e.side === f.side || !placed(e) || e === f) continue;
      const km = hexDistance(f.pos, e.pos) * curMap().hex_km;
      if (km <= contact + 1e-9) return "in";
      const reach = (FT[e.type]?.kmh ?? FT.foot.kmh) * TER.hours_per_day * (C.near_days ?? 1);
      if (km <= reach + 1e-9) state = "near";
    }
    return state;
  }
  const contactOf = f => f.contact || contactSuggested(f);
  const contactName = st => CAMP()?.states?.[st]?.name || st;
  function campNight(f){                         // tonight's camp event, if any -> fatigue steps added
    if (f.choice && f.choice.day < f.day) answerChoice(f, choiceDef(f.choice).default);   // left open a night: its default
    const EV = DATA.events, era = EV && eventsOn(f) ? forceEra(f) : null;
    if (!era || !CAMP() || !EV.eras[era]?.camp) return 0;
    const state = contactOf(f);
    if (state === "out"){                        // a week out of contact: one roll
      f.campWeek = (f.campWeek || 0) + 1;
      if (f.campWeek < (CAMP().week ?? 7)) return 0;
    }
    f.campWeek = 0;
    const r = evCamp(EV, era, state, f.type, fitOf(f).fit, roll100, { wars: DATA.map_wars?.[S.mapId] || [], standing: localsHere(f), unpaid: !!f.unpaid, weather: weekFactorsFor(f, null, "fair"), when: evWhen(mapDate(curMap(), f.day)[1]) });
    if (r.row) campEvent(f, r, state, era);
    return r.fatigue;
  }
  function campEvent(f, r, state, era){          // a camp event's effects on the force and its named men, and its log line
    const row = r.row, text = evCampText(r), hook = row.hook ? " (" + row.hook + ")" : "";
    if (r.lost) f.men = Math.max(0, f.men - r.lost);
    if (row.unpaid !== undefined) f.unpaid = !!row.unpaid;
    if (row.hungry) hungerFor(f);
    if (text) f.log.unshift(`${dateText(f.day, true)}: ${contactName(state).toLowerCase()}: ${text}.${hook}`);
    if ((row.stress || row.rest) && DATA.stress) campStress(f, row);
    if (row.court_martial) courtMartial(f, era);
    if (row.locals) moveLocals(f, row.locals);
    if (row.choice) offerChoice(f, { kind: "row", era, id: row.choice, text: row.text });
  }
  /* The people of the towns and villages (events.js evLocalsStart, evLocalsMove; data DATA.events.locals):
     a force is among those of the nearest town or village within reach; each place keeps a standing
     for each side, moved by camp events and a sack, which adds to Finding billets and Foraging. */
  const LOC = () => DATA.events?.locals;
  const peopled = p => ["town", "village"].includes(p.kind) || !!p.fortress;   // a place people live in: a town, a village or a fortress town
  function localsPlace(f){                       // the nearest town or village within reach, or null
    if (!LOC() || !placed(f)) return null;
    const km = h => hexDistance(f.pos, h) * curMap().hex_km;
    const near = (baseMap().places || []).filter(p => peopled(p) && km(p.hex) <= LOC().reach_km + 1e-9);
    return near.sort((a, b) => km(a.hex) - km(b.hex))[0] || null;
  }
  const todayOf = () => S.clock[S.mapId]?.day ?? Math.max(1, ...forcesHere().map(f => f.day || 1));
  function standingAt(place, side){              // as last moved, then a step back toward the map's start for each mend_days since (time mends it)
    const here = S.locals[S.mapId]?.[place.name], start = evLocalsStart(DATA.events, S.mapId, side), st = here?.[side];
    if (!st) return start;
    const steps = Math.floor((todayOf() - (here.moved?.[side] ?? todayOf())) / (LOC().mend_days || Infinity));
    const toward = Math.sign(LOC().steps.indexOf(start) - LOC().steps.indexOf(st));
    return steps > 0 && toward ? evLocalsMove(DATA.events, st, toward * Math.min(steps, Math.abs(LOC().steps.indexOf(start) - LOC().steps.indexOf(st)))) : st;
  }
  function setStanding(place, side, st){
    S.locals[S.mapId] = S.locals[S.mapId] || {};
    const here = S.locals[S.mapId];
    here[place.name] = here[place.name] || {};
    here[place.name][side] = st;
    here[place.name].moved = { ...here[place.name].moved, [side]: todayOf() };
  }
  const localsHere = f => { const p = localsPlace(f); return p ? standingAt(p, f.side) : evLocalsStart(DATA.events, S.mapId, f.side) };
  const localsMod = f => { const p = localsPlace(f); return p ? LOC().mods[standingAt(p, f.side)] || 0 : 0 };
  function moveLocals(f, step){                  // a camp event moves the people's standing to f's side where it is
    const p = localsPlace(f);
    if (!p) return;
    const was = standingAt(p, f.side), now = evLocalsMove(DATA.events, was, step);
    if (now === was) return;
    setStanding(p, f.side, now);
    f.log.unshift(`${dateText(f.day, true)}: the people of ${p.name} are now ${now} toward ${f.side} (were ${was}).`);
  }
  function stressOn(f, n, kind, why){             // one named man takes a stress event; its results in the force's log
    const era = forceEra(f);
    for (const e of xpStress(n.pid, kind, n.nerve ?? 50, why, [], dayDice).filter(x => !x.held))
      f.log.unshift(`${dateText(f.day, true)}: ${n.name}: ${stName(era, e.result)} (Nerve ${e.target}, rolled ${e.roll}).`);
  }
  function campStress(f, row){                   // the event's Strain (a stress event) or rest for each named man with the force
    for (const [, n] of namedWith(readNamed(), f)){
      if (!n.pid || n.dead || !ableNow(n)) continue;
      if (row.rest) xpStressDo(n.pid, st => stRest(st, row.rest));
      if (row.stress) stressOn(f, n, row.stress, row.text.replace(/\.$/, "").toLowerCase());
    }
  }
  /* A regimental court-martial (events.js evTrial). `mode`: "random" (one of the force's fit men, a
     named man as often as his share), "chooser" (its chooser, from a choice) or "other" (another man).
     A random trial's flogging may be pleaded against (a choice, flogging.plea); then the flogging:
     a named man's back on his wound track (evFlogCase), his stress event, and the watchers'. */
  function courtMartial(f, era, mode = "random"){
    const all = readNamed(), able = namedWith(all, f).filter(([, n]) => ableNow(n)), chooser = chooserOf(f, all);
    let named = able, men = Math.max(fitOf(f).fit, able.length);
    if (mode === "chooser"){ named = chooser ? [chooser] : []; men = 1 }
    if (mode === "other"){ named = []; men = 1 }
    const t = evTrial(DATA.events, DZ, era, men, named.length, roll100);
    if (!t.offence) return;
    const accused = t.who === null ? null : named[t.who][0];
    if (t.flogged && mode === "random" && DATA.events.flogging?.plea){
      const who = accused ? all[accused].name : "a man of the company";
      f.log.unshift(`${dateText(f.day, true)}: ${who}, tried for ${t.offence}: sentenced to ${t.sentenced} lashes.`);
      return offerChoice(f, { kind: "plea", era, trial: t, accused });
    }
    flogNow(f, era, t, accused);
  }
  function flogNow(f, era, t, accused){           // the sentence carried out: the logs, his back, the stress
    const all = readNamed(), man = accused ? all[accused] : null, cm = DATA.events.eras[era].court_martial;
    f.log.unshift(`${dateText(f.day, true)}: ${evTrialText(t, man ? man.name : "a man of the company", cm)}.`);
    if (man) tried(man, t, cm, f);
    writeNamed(all);
    if (t.flogged && DATA.stress) flogStress(f, namedWith(all, f).filter(([, n]) => ableNow(n) || n === man), man);
    else if (t.punishment?.stress && man?.pid && DATA.stress) stressOn(f, man, t.punishment.stress, "punished");   // an era without flogging: his punishment's Strain
  }
  function tried(man, t, cm, f){                  // the accused named man: his own log, and his back on his wound track if flogged
    man.log = [`${dateText(f.day, true)}: ${evTrialText(t, man.name, cm)}.`, ...(man.log || [])].slice(0, 20);
    if (t.punishment?.away){                       // detention: off his force, unable, for so many times 91 days
      man.detained = f.day + 91 * t.punishment.away;
      f.log.unshift(`${dateText(f.day, true)}: ${man.name} goes to detention until ${dateText(man.detained)}.`);
    }
    if (t.punishment?.reduce){                     // reduced: his rank is kept in the team builder, which lowers it a rung when it next opens
      man.reduce = (man.reduce || 0) + 1;
      f.log.unshift(`${dateText(f.day, true)}: ${man.name} is reduced a rank (the team builder lowers it).`);
    }
    if (!t.flogged) return;
    man.health = man.health || newHealth();
    man.health.cases.push(t.case);
  }
  function flogStress(f, named, man){             // the flogged man takes the flogging's stress event, the named men watching theirs
    const FL = DATA.events.flogging || {};
    for (const [, n] of named){
      const kind = n === man ? FL.stress : FL.watched;
      if (kind && n.pid) stressOn(f, n, kind, n === man ? "flogged" : "watched a man flogged");
    }
  }
  /* Camp choices (events.js evResolve, evHalve; data: each era's `choices`, flogging.plea). A choice
     waits on the force (f.choice) for its chooser, the council's leader or else its named man of best
     Command, and stops the clock; one still open at the next night takes its default, as does a force
     with no named man or one the enemy commander moves. */
  function chooserOf(f, all = readNamed()){        // [uid, man] who answers for the force, or null
    const named = namedWith(all, f).filter(([, n]) => ableNow(n)), lead = f.council?.roles?.leader;
    return named.find(([uid]) => uid === lead) || named.toSorted((a, b) => (b[1].skills?.command || 0) - (a[1].skills?.command || 0))[0] || null;
  }
  function pleaderOf(f, ch){                       // [uid, man] who pleads for a flogged man: the named man of best Persuade with the force, never the accused
    const named = namedWith(readNamed(), f).filter(([uid, n]) => ableNow(n) && uid !== ch.accused);
    return named.toSorted((a, b) => (b[1].skills?.persuade || 0) - (a[1].skills?.persuade || 0))[0] || null;
  }
  const choiceDef = ch => (ch.kind === "plea" ? DATA.events.flogging.plea : DATA.events.eras[ch.era].choices[ch.id]);
  const answered = f => !stanceOf(f.side) && !!chooserOf(f);
  function offerChoice(f, ch){
    if (!answered(f)) return answerChoice(f, choiceDef(ch).default, ch);
    f.choice = { ...ch, day: f.day };
    f.log.unshift(`${dateText(f.day, true)}: ${chooserOf(f)[1].name} must choose: ${choiceDef(ch).ask}`);
  }
  function choiceView(f){                          // {text, ask, options: [{id, label, why (not possible: why), default}]}, or null
    const ch = f.choice;
    if (!ch) return null;
    const def = choiceDef(ch), who = chooserOf(f), purse = who?.[1].pid ? readPurses()[who[1].pid] : null;
    const have = purse ? purseLeft(purse) : 0, payer = who ? who[1].name : "no one";
    const options = def.options.map(o => {
      const cost = o.money < 0 ? -o.money : 0;
      const why = cost && have + 1e-9 < cost ? `it costs ${cost} Days and ${payer} has ${Math.floor(have)}` : "";
      return { id: o.id, label: o.label, why, default: o.id === def.default };
    });
    return { text: ch.text || "", ask: def.ask, who: who ? who[1].name : null, options };
  }
  function pickOption(f, ch, id){                  // the option answered, or the default if it is unknown or not possible
    const def = choiceDef(ch), view = f.choice === ch ? choiceView(f) : null;
    const opt = def.options.find(o => o.id === id);
    const closed = opt && view?.options.find(o => o.id === opt.id)?.why;
    return opt && !closed ? opt : def.options.find(o => o.id === def.default);
  }


  function answerChoice(f, id, ch = f.choice){     // the chooser's answer (or the default): its effects, in order -> what came of it [text]
    if (!ch) return [];
    const opt = pickOption(f, ch, id);
    delete f.choice;
    const who = chooserOf(f), maker = ch.kind === "plea" ? pleaderOf(f, ch) : who, r = evResolve(opt, skillFor(opt, maker), roll100), said = [];
    let trial = ch.trial;
    for (const e of r.effects){
      if (e.text) said.push(e.text);
      applyChoice(f, e, who, ch);
      if (e.halve && trial) trial = evHalve(DATA.events, DZ, trial, roll100);
    }
    const speaks = opt.check && maker && maker !== who ? `; ${maker[1].name} speaks for him` : "";
    f.log.unshift(`${dateText(f.day, true)}: ${who ? who[1].name : f.name}: ${opt.label.toLowerCase()}${speaks}${checkText(opt, r)}. ${said.join(" ")}`.trim());
    if (ch.kind === "plea") flogNow(f, ch.era, trial, ch.accused);
    return said;
  }
  function applyChoice(f, e, who, ch){             // one set of a choice's effects on the force, its chooser and its people
    forceEffects(f, e);
    if (who?.[1].pid) chooserEffects(f, e, who[1]);
    if (e.court_martial) courtMartial(f, ch.era, e.court_martial);
  }
  function forceEffects(f, e){                     // a choice's effects on the force and the people where it is
    if (e.lose) f.men = Math.max(0, f.men - e.lose);
    if (e.unpaid !== undefined) f.unpaid = !!e.unpaid;
    if (e.hungry) hungerFor(f);
    if (e.fatigue) f.fatigue = Math.min(WXD.fatigue.levels.length - 1, (f.fatigue || 0) + e.fatigue);
    if (e.locals) moveLocals(f, e.locals);
  }
  function chooserEffects(f, e, n){                // a choice's effects on its chooser: his purse, his rest and Strain
    if (e.money){
      const purses = readPurses(), p = purses[n.pid];
      if (p){ p.ledger = p.ledger || []; p.ledger.push({ days: e.money, what: e.money < 0 ? "Lent or spent in camp" : "Got in camp: repaid, or loot" }); writePurses(purses) }
    }
    if (!DATA.stress) return;
    if (e.rest) xpStressDo(n.pid, st => stRest(st, e.rest));
    if (e.stress) stressOn(f, n, e.stress, "a choice in camp");
  }
  function namedAccidents(f, era, act){          // the GM's option: each named man with the force takes the injury chance too
    const all = readNamed(), t = evThreshold(evRate(DATA.events, era, "injury", act, conditionsOf(f))), out = [];
    if (!t) return out;
    for (const [, n] of namedWith(all, f)){
      if (evD1e6(roll100) > t) continue;
      const c = evInjuryCase(DATA.events, DZ, roll100);
      n.health = n.health || newHealth();
      n.health.cases.push(c);
      out.push(`${n.name} was injured (${DZ.steps[c.step]})`);
      n.log = [`${dateText(f.day, true)}: ${n.name} was injured on the march.`, ...(n.log || [])].slice(0, 20);
    }
    writeNamed(all);
    return out;
  }
  // ----- camp disease (rules in the shared block) -----
  const dzName = did => dzProfile(did).name.toLowerCase();
  const dzShort = did => dzName(did).split(" (")[0];    // "camp fever (typhus)" -> "camp fever"
  const tallyText = (o, verb) => Object.entries(o).map(([did, n]) => `${n} ${verb} (${dzShort(did)})`);
  function nightHardness(w){                    // the night's hardship: the weather and the cold
    const cold = Math.max(0, ...WXD.cold_hardship.filter(c => w.low <= c.low_at_or_below).map(c => c.add));
    return WXD.conditions[w.cond].hardship + cold;
  }
  const nightHard = (w, kind) => nightHardness(w) > WXD.shelter[kind || "none"];   // the night was harder than the shelter: cold and wet for recovery
  function hygieneOf(f, kind){                  // the GM's word, else its camp's; siege lines with no camp made are filthy (terrain.yaml siege.lines_hygiene)
    if (!kind && !f.hygiene && f.siegeFrom?.role === "besieger") return TER.siege?.lines_hygiene || "poor";
    return campHygiene(f.hygiene || null, kind);
  }
  function healthNight(f, today, camp){         // the sick get better or worse; once a week, the outbreak roll
    const kind = camp ? camp.kind : null, hyg = hygieneOf(f, kind);
    const ctx = { care: campCare(kind, f), marched: (f.marched || 0) > 0, wet_cold: nightHard(today.w, kind), filth: hyg === "poor", fresh: (f.noFresh || 0) < DZ.week_days,
      leech: leechBonus(rollerFor([f], "leech", "leechcraft")[0]), low: today.w.low, shelter: WXD.shelter[kind || "none"], hardness: nightHardness(today.w) };
    namedNight(f, ctx, f.day % DZ.week_days === 0 ? weekFactorsFor(f, kind, hyg) : null);
    xpNight(f, ctx.wet_cold);
    const r = healthDay(healthOf(f), { ...ctx, men: f.men, unnursed: nursingOf(healthOf(f), f.men).unnursed }, roll100);
    f.health = r.health;
    const dead = Object.values(r.events.dead).reduce((t, n) => t + n, 0);
    if (dead) f.men = Math.max(0, f.men - dead);
    for (const k of Object.keys(f.health.immune)) f.health.immune[k] = Math.min(f.health.immune[k], f.men);
    const bits = [...tallyText(r.events.shown, "fell ill"), ...tallyText(r.events.dead, "died"), ...tallyText(r.events.healed, "recovered")];
    if (bits.length) f.log.unshift(`Night of ${dateText(f.day, true)}: ${bits.join("; ")}.`);
    if (f.day % DZ.week_days === 0) healthWeekFor(f, kind, hyg);
  }
  // ----- named characters with a force (the roller's fighters): their own course, own Endurance -----
  const NAMED_KEY = "gravewounds-named";        // {uid: {name, endurance, map, force, health, dead, log}}, shared with the roller
  function readNamed(){ try{ return JSON.parse(localStorage.getItem(NAMED_KEY) || "{}") || {} }catch(e){ return {} } }
  function writeNamed(all){ try{ localStorage.setItem(NAMED_KEY, JSON.stringify(all)) }catch(e){ /* storage off: they stay as they were */ } }
  const namedWith = (all, f) => Object.entries(all).filter(([, n]) => n.map === S.mapId && n.force === f.id && !n.dead);
  /* Fords (ranks.js: hzFordRisk, hzSwimTarget, hzSwimStep; data DATA.hazards.fords). A force may risk a
     flooded ford (not with wagons or guns). Crossing one, each named man heavy enough for the water
     (or anyone, in a flood) makes an Agility check (Ride for a horseman); swept off, he swims for the
     bank: near-drowned, or drowned. */
  const hasWagons = f => forceTypes(colType(f)).includes("wagons");
  const riskGround = (f, g) => (f.riskFord && !hasWagons(f) && g && (g.flood || 0) > 0 ? { ...g, flood: 0 } : g);
  function sweptOff(f, n, ford, band){             // he is in the water: minutes to the bank -> his fate
    const B = ford.water.band;
    let step = hzColdShock(n.nerve ?? 50, ford.cold, roll100()).success ? 0 : 1, worst = step;   // cold shock, the first minute
    for (let m = 0; m < B.rounds && step < 4; m++){
      const t = hzSwimTarget(n.end ?? 50, n.swim || "basic", band, n.kitLoad || "light", { current: B.id, minutes: m, cold: ford.cold });
      step = hzSwimStep(step, t, roll100()).step; worst = Math.max(worst, step);
    }
    if (step >= 4) return "drowned";
    return worst >= 3 ? "near-drowned" : "struggled out";
  }
  function fordMan(f, n, ford, e){                // one named man at the ford: a line if he is swept off
    const band = e ? ldBand(ldCarried(e, loadOrder(f), n.kitLoad || "light", n.loadExtra || 0, n.carry || 0), ldBody(e, n.sex || "m"), n.str ?? 50) : 0;
    const mounted = f.type === "mounted", W = ford.water, diff = hzFordRisk(W.depth, W.band.id, band, mounted);
    if (!diff) return null;
    const value = mounted ? (n.ride || n.agi || 50) : (n.agi ?? 50);
    if (skillCheck(value, diff, roll100()).success) return null;
    let fate = sweptOff(f, n, ford, band);
    if (fate === "drowned" && n.pid && fateSpend(n.pid, "spared drowning at a ford")) fate = "near-drowned (fate spent)";   // a player character's fate saves his life, as on a night's checks (lethality.js)
    if (fate === "drowned"){ n.dead = true; markLost(n.pid, "killed") }
    else if (fate.startsWith("near-drowned") && n.pid && DATA.stress) xpStress(n.pid, "near_miss", n.nerve ?? 50, "nearly drowned at a ford", [], dayDice);
    const horse = mounted && hzHorseLost(W.band.id, roll100()) ? ", and his horse is drowned" : "";
    if (horse && (n.animals || []).includes("horse")){ n.animals.splice(n.animals.indexOf("horse"), 1); n.carry = Math.max(0, (n.carry || 0) - (animalRow("horse")?.load || 0)) }
    return `${n.name} is swept off his feet: ${fate}${horse}`;
  }
  function fordAt(h, g, w){                         // this ford's water today, and how cold it is
    const water = (g?.flood || 0) > 0 ? "flooded" : "normal";
    return { water: fordHere(curMap(), h, g), name: DATA.hazards.fords.water[water].name, cold: hzWaterCold(w.high, w.low, water === "flooded") };
  }
  function fordsCrossed(f, from, to, g){
    if (!DATA.hazards) return;
    const fords = f.path.slice(from + 1, to + 1).filter(h => terrainAt(curMap(), h).id === "ford");
    if (!fords.length) return;
    const e = loadEraOf(f), all = readNamed(), w = dayWeather(f.day).w;
    for (const h of fords){
      const ford = fordAt(h, g, w), W = ford.water, cn = DATA.hazards.cold[ford.cold].name, C = cn[0].toLowerCase() + cn.slice(1);
      const lines = namedWith(all, f).filter(([, n]) => ableNow(n) && !n.dead).map(([, n]) => fordMan(f, n, ford, e)).filter(Boolean);
      if (lines.length) f.log.unshift(`${dateText(f.day, true)}: ${ford.name}, ${W.depth} ft deep, the current ${W.current} m/s (${W.band.id}), the water ${C}: ${lines.join("; ")}.`);
    }
    writeNamed(all);
  }
  function strainNight(f, n){                    // combat stress: a day in the line adds Strain; a day out of it, camped, is rest
    if (!DATA.stress || !n.pid) return;
    if (f.inLine){
      const ev = xpStress(n.pid, "line_day", n.nerve ?? 50, undefined, (f.marched || 0) > 0 ? ["moving"] : [], dayDice).filter(e => !e.held);   // on the move in the line: an advance or a withdrawal
      const era = forceEra(f);
      for (const e of ev) f.log.unshift(`${dateText(f.day, true)}: ${n.name}: ${stName(era, e.result)} (Nerve ${e.target}, rolled ${e.roll}).`);
    } else if ((f.marched || 0) <= 0) xpStressDo(n.pid, st => stRest(st, 1));
  }
  const hasCases = n => (n.health?.cases || []).length > 0;
  /* Boots and clothing (ranks.js kt*; data DATA.kit): a day's wear for each named man; on a day the
     force did not march, its best Craft mends the most worn piece among them (Mend kit). */
  function kitNight(f, mine, wetCold){
    const e = forceEra(f), g = groundOf(f.day), wet = (g?.mud || 0) > 0 || WXD.conditions[dayWeather(f.day).w.cond].precip !== "none";
    for (const [, n] of mine){
      if (!n.pid || !ableNow(n)) continue;
      const was = xpKit(n.pid), now = ktDay(e, was, f.marched || 0, wet, wetCold || ktShelterLoss(was.clothing) > 0);
      for (const k of ["boots", "clothing"]) if (ktState(now[k]) !== ktState(was[k]) && ktState(now[k]) !== "good")
        f.log.unshift(`${dateText(f.day, true)}: ${n.name}'s ${k} are ${ktState(now[k]) === "out" ? "worn out" : "wearing thin"}.`);
      xpKitSet(n.pid, now);
    }
    if ((f.marched || 0) <= 0) mendDay(f, mine);
  }
  function mendDay(f, mine){                      // a day out of the march: Mend kit on the most worn boots or clothing among the named men
    const worst = worstKit(mine);
    if (!worst) return;
    const [v, who, pid] = rollerFor([f], "mend", "craft");
    if (!who) return;
    const r = skillCheck(v, "ordinary", roll100()), kit = xpKit(worst.n.pid);
    kit[worst.part] = ktMend(kit[worst.part], r.success, r.fumble);
    xpKitSet(worst.n.pid, kit);
    if (r.success) xpTick(pid, "craft", "mending kit");
    const what = MEND_WORD(r);
    const whose = worst.n.name === who ? `his own ${worst.part}` : `${worst.n.name}'s ${worst.part}`;
    f.log.unshift(`${dateText(f.day, true)}: ${who} works on ${whose} (Craft ${r.target}, rolled ${r.roll}): ${what}.`);
  }
  function awayNight(f, n){                      // a night away for treatment counted off: true while he was away
    if (!n.pid || xpAwayDays(n.pid) <= 0) return false;
    if (xpAwayNight(n.pid)) f.log.unshift(`${dateText(f.day, true)}: ${n.name} is back from treatment.`);
    return true;
  }
  function xpNight(f, wetCold){                 // experience: a night served for each named man; a week nursing ticks the best Leechcraft; drill
    const all = readNamed(), mine = namedWith(all, f).filter(([, n]) => !n.dead);
    if (DATA.kit) kitNight(f, mine, wetCold);
    for (const [, n] of mine){
      if (awayNight(f, n)) continue;                        // away for treatment: no day served with the force
      xpServe(n.pid, 1);                                     // a day served
      if (fedByArmy(f)) xpArmy(n.pid, !!f.unpaid);           // and his army's pay, or arrears
      if (hungryNow(f) || f.packsNight || f.thirsty || wetCold || hasCases(n)) xpMark(n.pid, "hard", 1);   // a hard night: wear (ageing)
      strainNight(f, n);
      if (DATA.languages) amongNight(f, n);
    }
    if ((f.marched || 0) <= 0) f.campWeek = (f.campWeek || 0) + 1;     // drill: days of the week not marching
    if (f.day % DZ.week_days !== 0) return;
    const sick = healthOf(f).cases.length > 0 || mine.some(([, n]) => hasCases(n));
    if (sick){ const [lc, , pid] = rollerFor([f], "leech", "leechcraft", all); if (lc) xpTick(pid, "leechcraft", "nursing the sick") }
    drillWeek(f, all, mine);
    f.campWeek = 0;
  }
  function drillWeek(f, all, mine){             // the week's drill for a force its army feeds: the best Command (or its sergeants) rolls
    const able = mine.filter(([, n]) => n.drill && ableNow(n));
    if (!fedByArmy(f) || !able.length) return;
    const [cmd, who] = rollerFor([f], "drill", "command", all), r = trDrill(f.campWeek || 0, cmd, roll100());
    if (!r) return;
    if (r.success) for (const [, n] of able) xpTick(n.pid, n.drill, "drill in camp");
    const under = cmd > (DATA.training?.drill?.nco ?? 50) ? ` under ${who}` : "";
    const came = r.success ? "the named men's weapon skills are ticked" : "it came to little";
    f.log.unshift(`${dateText(f.day, true)}: a week's drill in camp${under} (${r.target}, rolled ${r.roll}): ${came}.`);
  }
  function clothedCtx(n, ctx){                    // his night with worn clothing: a step or two less shelter, so colder and wetter
    const loss = DATA.kit && n.pid ? ktShelterLoss(xpKit(n.pid).clothing) : 0;
    if (!loss) return ctx;
    const shelter = Math.max(0, ctx.shelter - loss);
    return { ...ctx, shelter, wet_cold: ctx.hardness > shelter };
  }
  function namedNight(f, ctx, factors){          // the day (and on the week's last day, the outbreak roll) for each named man with the force
    const all = readNamed(), mine = namedWith(all, f);
    if (!mine.length) return;
    const fh = healthOf(f), force = nursingOf(fh, f.men, !!f.cleanNurses);
    for (const [, n] of mine){
      const tended = force.nurses > 0 || mine.some(([, o]) => o !== n && nursesNow(o));   // nursed first, if anyone can
      const bits = namedDay(n, clothedCtx(n, ctx), tended ? 0 : 1);
      if (factors && !n.dead) bits.push(...namedWeek(n, factors, contagionOf(fh, f.men), nursesNow(n) ? { ...force, nurses: 1 } : null, n.noFresh ?? f.noFresh ?? 0));
      if (!bits.length) continue;
      const line = `${dateText(f.day, true)}: ${n.name} ${bits.join("; ")}.`;
      f.log.unshift(line);
      n.log = [line, ...(n.log || [])].slice(0, 20);
    }
    writeNamed(all);
  }
  const namedEnd = n => (Number.isFinite(n.endurance) ? n.endurance : DZ.endurance);
  function woundSteps(before, after){             // a wound in camp that got better or worse overnight, short of healing: "his wound is now serious"
    const was = new Map((before.cases || []).filter(c => c.d === "wound").map(c => [c.wid || c, c.step]));
    return (after.cases || []).filter(c => c.d === "wound" && c.inc === 0 && c.step > 0 && was.has(c.wid || c) && was.get(c.wid || c) !== c.step)
      .map(c => `his wound is now ${DZ.steps[c.step]}${c.step > was.get(c.wid || c) ? " (worse)" : ""}`);
  }
  function spareNight(n, night){                  // his night, and again while it kills him: his Fortune first (only for a wound or fever, not at Gritty), then his fate (xp.js, lethality.js)
    let r = night(), spared = 0, lucky = 0;
    const why = x => `spared ${Object.keys(x.events.dead).map(dzShort).join(", ")} on the march`;
    const ofWounds = x => Object.keys(x.events.dead).every(k => k === "wound" || k === "fever");
    while (r.health.dead && ofWounds(r) && fortuneForLife() && fortuneSpend(n.pid, why(r))){ r = night(); lucky += 1 }
    while (r.health.dead && fateSpend(n.pid, why(r))){ r = night(); spared += 1 }
    return { r, lucky, spared };
  }
  function sparedWords(lucky, spared, howMany, dead){   // what his Fortune and fate did, in words, or ""
    const fortune = lucky ? "Fortune (" + lucky + ")" : "";
    if (!spared){
      if (!lucky) return "";
      return dead ? "spent his " + fortune + " in vain" : "would have died, but " + fortune + " spent: he lives";
    }
    const both = lucky ? fortune + " and " : "";
    return dead ? "spent his " + both + "fate (" + spared + ") in vain" : "would have died, but " + both + "fate spent" + howMany + ": he lives";
  }
  function namedDay(n, ctx, unnursed){            // his night: his cases run their course -> what happened, in words
    const before = n.health || newHealth(), night = () => healthDay(before, { ...ctx, men: 1, unnursed }, roll100, namedEnd(n));
    const { r, lucky, spared } = spareNight(n, night);
    n.health = r.health;
    n.rest = (n.rest || 0) + 1;                   // a night with the force: the roller gives him back some blood
    const one = (o, verb) => Object.entries(o).map(([did, k]) => `${verb} (${k > 1 ? k + " " : ""}${dzShort(did)})`);   // a man, not a force
    const bits = [...one(r.events.shown, "fell ill"), ...one(r.events.healed, "recovered"), ...woundSteps(before, r.health)];
    const howMany = spared > 1 ? ` (${spared})` : "";
    const luck = sparedWords(lucky, spared, howMany, r.health.dead);
    if (luck) bits.push(luck);
    if (r.health.dead){
      n.dead = true;
      n.died = Object.keys(r.events.dead)[0];
      markLost(n.pid, ["wound", "fever"].includes(n.died) ? "died of wounds" : "died of disease");
      bits.push(`died (${Object.keys(r.events.dead).map(dzShort).join(", ")})`);
    }
    return bits;
  }
  // his outbreak roll: the camp's contagion, his patients' diseases if he nurses, and scurvy after noFresh days
  function namedWeek(n, factors, extra, nurse, noFresh = 0){
    const w = healthWeek(n.health || newHealth(), 1, factors, roll100, namedEnd(n), { extra, nurse, noFresh });
    n.health = w.health;
    const olds = n.old || [];
    if (w.events.some(x => x.kind === "scurvy")) n.health = reopenOld(n.health, olds);   // his old wounds reopen
    const plural = olds.length > 1 ? "s" : "", reopened = olds.length ? `: ${olds.length} old wound${plural} reopened` : "";
    const said = { caught: x => `caught ${dzShort(x.d)} (not showing yet)`, nursed: x => `caught ${dzShort(x.d)} nursing the sick (not showing yet)`,
      relapse: x => `fell ill with ${dzShort(x.d)} again`, scurvy: () => `fell ill with scurvy${reopened}` };
    return w.events.map(x => said[x.kind](x));
  }
  // A named man nurses the force's sick if the GM set him to and he is not too sick himself.
  const ableNow = n => !n.dead && !(n.pid && xpAwayDays(n.pid) > 0) && ((n.detained ?? -1) <= (S.mapId ? clockNow().day : -1)) && !(n.health?.cases || []).some(c => c.inc === 0 && c.step >= dzStep(DZ.unfit_from));   // not away for treatment of Strain, nor in detention
  const nursesNow = n => !!n.nurse && ableNow(n);
  // The best of a skill (from the roller's sheets) among the named men with these forces who are well enough: [value, name]
  function bestSkill(forces, skill, all = readNamed()){
    let best = [0, null, null];                  // [value, name, purse id (for experience)]
    for (const f of forces)
      for (const [, n] of namedWith(all, f)) if (ableNow(n) && (n.skills?.[skill] || 0) > best[0]) best = [n.skills[skill], n.name, n.pid || null];
    return best;
  }
  /* Camp roles and the evening council (data/council.yaml; the Rules' Camp roles). A force's council
     names who holds each role and, if the GM sets it, who makes a roll instead. That man rolls, even
     with a better man beside him; a force with no roles, or a man who cannot, falls back on the best. */
  const COUNCIL = () => DATA.council || { roles: {}, rolls: {} };
  const councilStarted = f => Object.values(f.council?.roles || {}).some(Boolean);
  function councilMan(f, roll, all = readNamed()){  // [uid, man] the council set for this roll, or null
    const c = f.council;
    if (!c) return null;
    const uid = c.rolls?.[roll] || c.roles?.[COUNCIL().rolls[roll]?.role], n = uid ? all[uid] : null;
    return n && n.map === S.mapId && n.force === f.id && ableNow(n) ? [uid, n] : null;
  }
  function rollerFor(forces, roll, skill, all = readNamed()){   // [value, name, purse id]: the council's man, else the best
    for (const f of forces){
      const m = councilMan(f, roll, all);
      if (m) return [m[1].skills?.[skill] || 0, m[1].name, m[1].pid || null];
    }
    return bestSkill(forces, skill, all);
  }
  function councilAgenda(f, all){                 // role -> {due, urgent, say}: what it has to decide, and whether that reopens a standing order
    const c = clockNow(), low = COUNCIL().low_rations ?? 2, cond = dayWeather(c.day).w.cond;
    const sick = healthOf(f).cases.length + namedWith(all, f).filter(([, n]) => hasCases(n)).length;
    const enemy = Object.values(meetings()).some(p => p.some(o => o.id === f.id));
    const camp = campHere(f), route = marching(f) || (f.path && f.index < f.path.length - 1);
    const rations = f.sup?.rations, water = f.sup?.water;
    const short = (rations !== undefined && rations <= low) || water === 0;
    const stores = rations === undefined ? "no stores counted" : `rations ${+rations.toFixed(1)} days` + (water === undefined ? "" : `, water ${+water.toFixed(1)} litre${+water.toFixed(1) === 1 ? "" : "s"} a man`);
    return {
      leader: { due: true, urgent: enemy, say: orderText(f, c) + (enemy ? "; the enemy is within reach" : "") },
      scout: { due: !!route || !camp, urgent: !!USES().way?.when?.includes(cond), say: (route ? `route to ${where(f.path[f.path.length - 1])}` : "no route") + (camp ? `; in its ${WK.camps[camp.kind].name.toLowerCase()}` : "; no camp") },
      quartermaster: { due: rations !== undefined, urgent: short, say: stores },
      leech: { due: sick > 0, urgent: sick > (f.council?.sick || 0), say: sick ? `${sick} sick or wounded` : "no one sick" },
    };
  }
  function councilView(id){                       // the force's council, read from the saved day
    restore();
    const f = byId(id);
    if (!f || !Array.isArray(f.pos)) return null;
    const all = readNamed(), c = f.council || {}, R = COUNCIL(), ag = councilAgenda(f, all), clk = clockNow();
    const men = namedWith(all, f).filter(([, n]) => ableNow(n)).map(([uid, n]) => ({ uid, name: n.name, skills: n.skills || {} }));
    const able = u => men.some(m => m.uid === u), started = councilStarted(f);
    const roles = Object.entries(R.roles).map(([rid, r]) => {
      const uid = c.roles?.[rid] || null, ok = !!uid && able(uid), a = ag[rid] || {}, standing = !!c.standing?.[rid];
      return { id: rid, name: r.name, decides: r.decides, uid: ok ? uid : null, who: ok ? all[uid].name : null, lost: uid && !ok ? all[uid]?.name || "its man" : null,
        standing, say: a.say || "", urgent: !!a.urgent, due: ok && (!!a.urgent || (!!a.due && !standing)) };
    });
    const rolls = Object.entries(R.rolls).map(([rid, r]) => {
      const uid = c.rolls?.[rid] || null, set = !!uid && able(uid), [value, who] = rollerFor([f], rid, r.skill, all), [bv, bw] = bestSkill([f], r.skill, all);
      return { id: rid, name: r.name, skill: r.skill, role: R.roles[r.role]?.name || r.role, uid: set ? uid : null, who, value, best: bw ? `${bw} ${bv}` : "no one" };
    });
    const needs = started ? roles.filter(r => !r.uid).map(r => (r.lost ? `the ${r.name}, ${r.lost}, cannot serve` : `no one is ${r.name}`)) : [];
    const night = clk.used >= dayEnd(clk.day) - 1e-9;
    return { id, name: f.name, side: f.side, started, roles, rolls, men, day: clk.day, needs,
      held: c.held ?? null, evening: started && night && c.held !== clk.day && roles.some(r => r.due) };
  }
  const councilForces = () => { restore(); const all = readNamed(); return forcesHere().filter(f => Array.isArray(f.pos) && namedWith(all, f).length).map(f => f.id) };
  function councilChange(id, change){              // change(the force's council, its able men's ids): saved
    restore();
    const f = byId(id);
    if (!f) return;
    const c = (f.council ||= { roles: {}, rolls: {}, standing: {} });
    change(c, new Set(namedWith(readNamed(), f).filter(([, n]) => ableNow(n)).map(([u]) => u)), f);
    save();
  }
  const councilRole = (id, role, uid) => councilChange(id, (c, able) => { if (COUNCIL().roles[role] && (!uid || able.has(uid))) c.roles[role] = uid || null });
  const councilRollBy = (id, roll, uid) => councilChange(id, (c, able) => { if (COUNCIL().rolls[roll] && (!uid || able.has(uid))) c.rolls[roll] = uid || null });
  const councilStanding = (id, role, on) => councilChange(id, c => { if (COUNCIL().roles[role]) c.standing[role] = !!on });
  const councilHeld = id => councilChange(id, (c, able, f) => {   // only a council held at evening answers that evening's
    const k = clockNow();
    if (k.used >= dayEnd(k.day) - 1e-9) c.held = k.day;
    c.sick = councilSick(f);
  });
  function councilSick(f){ const all = readNamed(); return healthOf(f).cases.length + namedWith(all, f).filter(([, n]) => hasCases(n)).length }
  function namedLine(f){                        // the force's named men and how they are, for its panel
    const mine = Object.values(readNamed()).filter(n => n.map === S.mapId && n.force === f.id);
    if (!mine.length) return "";
    return mine.map(n => {
      if (n.dead) return `${n.name} (dead)`;
      const shown = (n.health ? n.health.cases : []).filter(c => c.inc === 0 && c.step > 0);
      if (!shown.length) return `${n.name} (well)`;
      const c = shown.reduce((a, b) => (b.step > a.step ? b : a));
      return `${n.name} (${dzShort(c.d)}, ${DZ.steps[c.step]})`;
    }).join("; ");
  }
  function weekFactorsFor(f, kind, hyg){        // this week's factors for the force where it is
    const days = Array.from({ length: DZ.week_days }, (_, i) => f.day - i).filter(dd => dd >= 1).map(dayWeather);
    const camp = campHere(f), sieged = f.siegeFrom ? f.day - f.siegeFrom.day + 1 : 0;   // investing a fortress, or its garrison: camped there since the investment began
    const out = weekFactors({ hygiene: hyg, camped_days: Math.max(camp?.from ? f.day - camp.from.day + 1 : 0, sieged), terrain: terrainAt(curMap(), f.pos).id,
      highs: days.map(x => x.w.high), wet: days.map(x => WXD.conditions[x.w.cond].precip !== "none"), plague: !!S.plague[S.mapId] });
    return deadNear(f) ? [...out, "dead"] : out;
  }
  // The unburied dead (disease.yaml dead): a battle's field for dead_days after it, until the GM marks them buried.
  const deadSites = () => (S.dead[S.mapId] ||= []);
  const deadNear = f => Array.isArray(f.pos) && deadSites().some(x => !x.buried && f.day >= x.day && f.day < x.day + (DZ.dead_days ?? 14) && hexDistance(x.hex, f.pos) <= TER.fight_within);
  function buryDead(i){                            // the GM marks a battle's dead buried -> what came of it
    restore();
    const x = deadSites()[i];
    if (!x) return "No such battlefield.";
    x.buried = true;
    save();
    return `The dead at ${x.place} are buried.`;
  }
  function deadNow(){                              // [{i, place, day}] the battlefields whose dead still lie unburied today
    const c = clockNow();
    return deadSites().map((x, i) => ({ i, ...x })).filter(x => !x.buried && c.day < x.day + (DZ.dead_days ?? 14));
  }
  function healthWeekFor(f, kind, hyg){
    const h = healthOf(f), r = healthWeek(h, f.men, weekFactorsFor(f, kind, hyg), roll100, DZ.endurance, { extra: contagionOf(h, f.men), nurse: nursingOf(h, f.men, !!f.cleanNurses), noFresh: f.noFresh || 0 });
    f.health = r.health;
    const later = " (not showing yet)";
    const said = { caught: e => `${e.n} caught ${dzName(e.d)}${later}`, nursed: e => `${e.n} nursing the sick caught ${dzName(e.d)}${later}`,
      relapse: e => `${e.n} fell ill with ${dzName(e.d)} again`, scurvy: e => `${e.n} fell ill with scurvy (${f.noFresh} days without fresh food)` };
    const bits = r.events.map(e => said[e.kind](e));
    f.log.unshift(`Week to ${dateText(f.day, true)}: ${bits.length ? bits.join("; ") : "no new cases"}.`);
  }
  const fmtH = h => {                           // hours as "2 h 15 min"
    if (h < 1 / 120) return "no time";
    let hh = Math.floor(h + 1e-9), mm = Math.round((h - hh) * 60);
    if (mm === 60){ hh++; mm = 0 }
    if (!hh) return `${mm} min`;
    return mm ? `${hh} h ${mm} min` : `${hh} h`;
  };
  const placeAt = h => (baseMap().places || []).find(p => sameHex(p.hex, h));
  const where = h => { const p = placeAt(h); return p ? p.name : `${terrainAt(curMap(), h).name.toLowerCase()} at ${h[0] + 1},${h[1] + 1}` };

  // Why a force cannot go onto a hex, in words: "Baggage train (baggage wagons) cannot go into forest: ..."
  function refusal(name, type, h, verb){
    const t = terrainAt(curMap(), h), ft = FT[type], who = `${name} (${ft.name.toLowerCase()})`;
    if (t.cost !== null && t.cost !== undefined && !(ft.cannot_enter || []).includes(t.id)) return `${who} cannot ${verb} the ${t.name.toLowerCase()} today: it is flooded after heavy rain.`;
    if (t.cost === null || t.cost === undefined)
      return `${who} cannot ${verb} the ${t.name.toLowerCase()}${t.id === "river" ? ": cross only at a ford or a bridge" : ""}.`;
    const no = (ft.cannot_enter || []).map(x => TT[x].name.toLowerCase());
    return `${who} cannot ${verb} ${t.name.toLowerCase()}: ${ft.name.toLowerCase()} keep out of ${no.length > 1 ? no.slice(0, -1).join(", ") + " and " + no[no.length - 1] : no[0]}.`;
  }
  // Re-plan a force's route from where it stands now, through its remaining waypoints.
  // ----- columns: forces marching together behind a leader -----
  function leaderOf(f){ const L = f?.with ? forcesHere().find(o => o.id === f.with) : null; return L || f }
  function columnOf(f){ const L = leaderOf(f); return [L, ...forcesHere().filter(o => o !== L && o.with === L.id)] }
  const colType = L => { const c = columnOf(L); return c.length > 1 ? c.map(o => [o.type, o.men]) : L.type };
  const colSpeed = L => Math.min(...columnOf(L).map(o => speedOf(o)));
  const colMen = L => columnOf(L).reduce((t, o) => t + o.men, 0);
  const colTools = L => columnOf(L).some(o => o.tools);
  const colFit = L => columnOf(L).reduce((t, o) => t + fitOf(o).fit, 0);
  const colDiggers = L => columnOf(L).reduce((t, o) => { const c = fitOf(o); return t + c.fit - c.nurses }, 0);   // fit men not nursing
  const colName = L => (columnOf(L).length > 1 ? `${L.name}'s column` : L.name);
  function colRefusal(L, h, verb){                // which force in the column cannot go there, and why
    const g = groundOf(L.day), bad = columnOf(L).find(o => !passable(curMap(), h, o.type, g)) || L;
    const msg = refusal(bad.name, bad.type, h, verb);
    return columnOf(L).length > 1 ? `${msg} ${L.name}'s column keeps together.` : msg;
  }
  function joinOptions(f){                       // leaders of other columns on its side within reach
    const mine = columnOf(f);
    return forcesHere().filter(o => !o.with && !mine.includes(o) && o.side === f.side && hexDistance(o.pos, f.pos) <= TER.fight_within);
  }
  function joinColumn(f, target){                // f and any force marching with it close up on target's column
    const L = leaderOf(target), joiners = columnOf(f);
    let at = { day: L.day, used: L.used };
    for (const o of joiners) at = laterOf({ day: o.day, used: o.used }, at);
    const camp = campHere(L);
    for (const o of joiners){
      Object.assign(o, { with: L.id, pos: L.pos.slice(), waypoints: [], path: null, legs: [], index: 0, camp: camp ? { ...camp } : null });
      o.log.unshift(`${dateText(at.day, true)}, ${clock(at.used, at.day)}: closes up and marches with ${L.name}.`);
    }
    for (const o of columnOf(L)) Object.assign(o, { day: at.day, used: at.used });
    L.log.unshift(`${dateText(at.day, true)}, ${clock(at.used, at.day)}: ${namesList(joiners.map(o => o.name))} ${joiners.length > 1 ? "join" : "joins"} the column.`);
    if (!replan(L)){ L.waypoints = []; replan(L); S.msg = `${L.name}'s route was cleared: the column cannot follow it.` }
  }
  function leaveColumn(f){                       // f marches on its own; if it led, the next force leads the rest
    const rest = columnOf(f).filter(o => o !== f);
    if (f.with){ f.with = null; f.log.unshift(`${dateText(f.day, true)}, ${clock(f.used, f.day)}: leaves the column.`); return }
    if (!rest.length) return;
    const next = rest[0];
    next.with = null;
    for (const o of rest.slice(1)) o.with = next.id;
    f.log.unshift(`${dateText(f.day, true)}, ${clock(f.used, f.day)}: leaves the column; ${next.name} leads the rest.`);
  }
  function replan(f){
    const m = curMap();
    if (!f.waypoints.length){ f.path = null; f.legs = []; f.index = 0; f.carried = 0; return true }
    const path = plan(m, f.pos, f.waypoints, colType(f), groundOf(f.day));
    if (!path) return false;
    if (!f.path || !sameHex(f.path[f.index + 1], path[1])) f.carried = 0;   // a new way out: the part-marched hex is lost
    f.path = path; f.index = 0;
    f.legs = []; let at = 0;                   // where each waypoint falls on the path
    for (const w of f.waypoints){
      while (!sameHex(path[at], w)) at++;
      f.legs.push(at);
    }
    return true;
  }
  function addWaypoint(sel, h){                  // a column's route is its leader's
    const m = curMap(), f = leaderOf(sel);
    if (!passable(m, h, colType(f), groundOf(f.day))){ S.msg = colRefusal(f, h, "go into"); return }
    f.waypoints.push(h);
    if (!replan(f)){ f.waypoints.pop(); replan(f); S.msg = `${f.name} cannot reach ${where(h)} from here.`; return }
    f.order = "march";
    S.msg = "";
  }
  function noMarchText(f, col){                 // why a column cannot march at all
    const carry = col.some(o => sickMarchPct(fitOf(o).fit, fitOf(o).carried) === 0);
    return carry ? `${colName(f)} has no fit men to carry its sick. Rest until some recover.` : `${colName(f)} is too spent to march. Rest until next morning.`;
  }
  /* Marching by night (data DATA.uses.night): a force may march on after the day's marching hours,
     slower, with the guide's Fieldcraft once a night to keep the way. */
  const NIGHT = () => USES().night;
  const nightHoursOf = f => (leaderOf(f).nightMarch && NIGHT() ? NIGHT().hours : 0);
  function dayEnd(day){                           // the clock's end of the day: the marching hours, and longer while any column marches on by night
    const extra = forcesHere().filter(f => f.day === day && marching(f)).map(nightHoursOf);
    return hpdOf(day) + Math.max(0, ...extra);
  }
  const isNight = f => f.used >= hpdOf(f.day) - 1e-9;
  function nightWay(f, m){                        // the night's pace for finding the way: 1, or slower when the guide goes astray
    const U = NIGHT();
    if (f.nightWayDay === f.day) return f.nightSlow || 1;
    f.nightWayDay = f.day; f.nightSlow = 1;
    if (!f.path || f.index + 1 >= f.path.length) return 1;
    const next = terrainAt(m, f.path[f.index + 1]).id, road = ["road", "bridge", "village", "town"].includes(next);
    const [v, who, pid] = rollerFor([f], "way", USES().way?.skill || "fieldcraft");
    if (!who){ f.nightSlow = USES().way?.slow || 1.4; return f.nightSlow }
    const k = skillCheck(v, road ? U.road : U.difficulty, roll100());
    if (k.success){ xpTick(pid, "fieldcraft", "finding the way by night"); return 1 }
    f.nightSlow = USES().way?.slow || 1.4;
    let why = `${who} loses the way in the dark (Fieldcraft ${k.target}, rolled ${k.roll}): the night's march is slower`;
    if (k.fumble){ f.used = Math.min(hpdOf(f.day) + nightHoursOf(f), f.used + U.lost_hours); why += `, and ${U.lost_hours} hours go on the wrong road` }
    f.log.unshift(`${dateText(f.day, true)}: ${why}.`);
    return f.nightSlow;
  }
  function march(sel, hours){                    // the whole column marches together, at its slowest, within today's marching hours -> {steps, arrived} or {why}
    const f = leaderOf(sel), col = columnOf(f);
    if (!f.path || f.index >= f.path.length - 1) return { why: `${colName(f)} has no route to march.` };
    const m = curMap(), base = colSpeed(f);
    if (!base) return { why: noMarchText(f, col) };
    const g = riskGround(f, groundOf(f.day)), night = isNight(f);
    const speed = base / (night ? NIGHT().slow * nightWay(f, m) : wayToday(f, m)) / wheelsToday(f, m, g);
    if (f.path.slice(f.index + 1).some(h => !passable(m, h, colType(f), g)) && !replan(f))
      return { why: `${f.name} cannot get through today (${groundText(g)}). Wait, or add a waypoint to go round.` };
    const from = f.index, u0 = f.used;
    const r = advance(m, f.path, f.index, f.used, hours, { hpd: night ? hpdOf(f.day) + nightHoursOf(f) : hpdOf(f.day), ftype: colType(f), ground: g, speed, carried: f.carried || 0 });
    const steps = r.index - from;
    if (steps && f.camp){ f.log.unshift(`${dateText(f.day, true)}: breaks camp (${WK.camps[f.camp.kind].name.toLowerCase()}).`); f.camp = null }
    f.marched = (f.marched || 0) + (r.used - u0);
    if (night) f.nightMarched = (f.nightMarched || 0) + (r.used - u0);
    if (steps) fordsCrossed(f, from, r.index, groundOf(f.day));
    if (steps) f.cameFrom = f.path[r.index - 1].slice();     // the hex it last left: the way it came in
    f.index = r.index; f.used = r.used; f.carried = r.carried; f.pos = f.path[f.index].slice();
    const arrived = f.index >= f.path.length - 1;
    const passed = f.legs.filter(i => i > from && i <= f.index).length;
    if (passed){ f.waypoints = f.waypoints.slice(passed); f.legs = f.legs.slice(passed).map(i => i - f.index); f.path = f.path.slice(f.index); f.index = 0 }
    if (arrived){ f.path = null; f.legs = []; f.waypoints = []; f.index = 0; f.carried = 0; f.order = "halt" }
    for (const o of col.slice(1)) followLeader(o, f, steps);
    return { steps, arrived };
  }
  function followLeader(o, f, steps){            // a force in the column goes where its leader went
    if (steps && o.camp){ o.log.unshift(`${dateText(f.day, true)}: breaks camp (${WK.camps[o.camp.kind].name.toLowerCase()}).`); o.camp = null }
    Object.assign(o, { pos: f.pos.slice(), day: f.day, used: f.used, marched: f.marched });
    if (steps && f.cameFrom) o.cameFrom = f.cameFrom.slice();
  }
  // ----- one clock for every force on the map: orders, then the GM moves the clock on -----
  const CLOCK_STEP = 0.25;                       // hours: how finely the clock watches for forces meeting, at most
  const CLOCK_LEAST = 1 / 60;                     // hours: the finest step it takes
  function nextTick(c){                           // the clock's next step: a quarter hour, or less, to the moment the first marching column enters its next hex
    let dt = CLOCK_STEP;                          // (so a fast column cannot pass through an enemy's reach between two looks)
    const m = curMap();
    for (const f of forcesHere()){
      if (!marching(f) || busy(f, c)) continue;
      const speed = colSpeed(f);
      if (!speed) continue;
      const st = stepHours(m, f.path[f.index], f.path[f.index + 1], colType(f), groundOf(f.day), speed) - (f.carried || 0);
      if (st > 0) dt = Math.min(dt, st);
    }
    return Math.max(CLOCK_LEAST, dt);
  }
  const atOrAfter = (a, b) => !before(a, b);
  const busy = (f, c) => before(c, { day: f.day, used: f.used });   // still making camp or fighting
  function waitUntil(f, t){                      // a force waits where it is until t: its nights pass as nights in place
    while (f.day < t.day) endDay(f);
    if (f.day === t.day && f.used < t.used) f.used = t.used;
  }
  function clockNow(){                           // the map's clock; a saved campaign starts it at its latest force, the rest waiting for it
    if (S.clock[S.mapId]) return S.clock[S.mapId];
    let c = { day: 1, used: 0 };
    for (const f of forcesHere()) c = laterOf({ day: f.day, used: f.used }, c);
    for (const f of forcesHere()) waitUntil(f, c);
    S.clock[S.mapId] = c;
    return c;
  }
  const marching = f => !f.with && f.order === "march" && !!f.path && f.index < f.path.length - 1 && !sacking(leaderOf(f));   // a force sacking a town does not march
  const pairKey = (a, b) => (a.id < b.id ? a.id + "-" + b.id : b.id + "-" + a.id);
  function meetings(){                           // pairs of forces of different sides within fighting reach: {key: [a, b]}
    const fs = forcesHere(), out = {};
    for (const a of fs) for (const b of fs) if (a.id < b.id && a.side !== b.side && hexDistance(a.pos, b.pos) <= TER.fight_within) out[pairKey(a, b)] = [a, b];
    return out;
  }
  // ----- sieges: a fortress place (its `fortress`: the side holding it, breach_days, workers; docs/travel.md, Sieges) -----
  // A force of the fortress's side standing in it is its garrison. Enemy forces within fighting reach invest it, and
  // each evening those with tools that did not march that day work the siege: a day of work (pro rata below `workers`
  // men) towards `breach_days`. Until the breach is practicable no fight is offered between the garrison in it and a
  // force outside it.
  const fortresses = () => (baseMap().places || []).filter(p => p.fortress && Array.isArray(p.hex));
  const siegeOf = pl => ((S.sieges[S.mapId] ||= {})[pl.name] ||= { days: 0 });
  const heldBy = pl => siegeOf(pl).held || pl.fortress.side;   // the side holding it: its own, or the besiegers' once terms were accepted
  const isMine = pl => pl.fortress.by === "mine";   // broken by a mine: the clock is its digging, then it is fired (siege.mine)
  const dug = pl => siegeOf(pl).days >= pl.fortress.breach_days - 1e-9;   // the work done: the guns' breach made, or the mine dug and ready to fire
  const breached = pl => (isMine(pl) ? !!siegeOf(pl).blown && dug(pl) : dug(pl));
  const garrisonOf = pl => forcesHere().filter(f => f.side === heldBy(pl) && Array.isArray(f.pos) && sameHex(f.pos, pl.hex));
  const besiegersOf = pl => forcesHere().filter(f => f.side !== heldBy(pl) && Array.isArray(f.pos) && hexDistance(f.pos, pl.hex) <= TER.fight_within);
  const shutIn = f => fortresses().find(pl => f.side === heldBy(pl) && Array.isArray(f.pos) && sameHex(f.pos, pl.hex) && !breached(pl)) || null;
  const besiegedIn = f => fortresses().find(pl => f.side === heldBy(pl) && Array.isArray(f.pos) && sameHex(f.pos, pl.hex) && besiegersOf(pl).length > 0) || null;   // its garrison while invested
  const storesLeft = pl => siegeOf(pl).stores ?? pl.fortress.stores ?? 0;   // days of food left in the fortress for its garrison
  const walledOff = (a, b) => !!(shutIn(a) || shutIn(b));   // one of them is shut in a fortress whose breach is not yet practicable
  const sallying = (dfd, a) => { const pl = shutIn(a); return !!pl && !!siegeOf(pl).sortie && !shutIn(dfd) };   // a's garrison sallies out against besieger dfd (siege.sortie)
  function siegeState(pl){                        // {name, side, invested (a garrison in it, besiegers at it), by [names], days, of, practicable, stores, terms}
    const g = garrisonOf(pl), by = besiegersOf(pl), s = siegeOf(pl);
    return { name: pl.name, side: heldBy(pl), invested: g.length > 0 && by.length > 0, by: by.map(f => f.name), days: s.days, of: pl.fortress.breach_days, practicable: breached(pl),
      stores: storesLeft(pl), terms: s.terms || null, sortie: !!s.sortie, sack: s.sack ? { until: s.sack.until } : null, taken: !!s.held, mine: isMine(pl), ready: isMine(pl) && dug(pl) && !s.blown, countermine: !!s.countermine };
  }
  // Terms (terrain.yaml siege.terms): the besiegers summon the garrison. Its answer is the players' (the GM relays it) or
  // rolled: d100 at or under the chance (before the breach is practicable, or after; more if it is hungry) accepts.
  // Accepted: the garrison marches out with the honours of war to its side's nearest depot, and the fortress passes to
  // the besiegers. Refused once the breach is practicable: by the custom of war a place so stormed may be sacked, and the
  // garrison is given no quarter in the storm (the field map's no_quarter).
  function termsChance(pl){                       // {chance, parts}
    const T = TER.siege?.terms || {}, hungry = garrisonOf(pl).some(hungryNow);
    const parts = [[breached(pl) ? "the breach is practicable" : "the walls stand", breached(pl) ? T.breach ?? 50 : T.before ?? 5], ...(hungry ? [["the garrison is hungry", T.hungry ?? 25]] : [])];
    return { chance: Math.max(0, Math.min(100, parts.reduce((t, [, n]) => t + n, 0))), parts };
  }
  function summon(name, answer = "roll"){         // the besiegers summon fortress `name` to surrender; answer: roll, accept or refuse -> what came of it
    restore();
    const pl = fortresses().find(p => p.name === name);
    if (!pl) return "No such fortress.";
    const st = siegeState(pl);
    if (!st.invested) return `${pl.name} is not invested: there is no one to summon it.`;
    const c = clockNow(), when = `${dateText(c.day, true)}, ${clock(c.used, c.day)}`, s = siegeOf(pl);
    let yes = answer === "accept", how = answer === "roll" ? "" : " (the garrison's choice)";
    if (answer === "roll"){
      const t = termsChance(pl), roll = roll100();
      yes = roll <= t.chance;
      how = ` (rolled ${roll}, ${t.chance} or less to accept: ${t.parts.map(([w, n]) => `${w} ${n}`).join(", ")})`;
    }
    const g = garrisonOf(pl), by = besiegersOf(pl);
    if (yes){
      s.terms = "accepted"; s.held = by[0].side;
      const depots = (baseMap().places || []).filter(p => p.hex && (p.depot || []).includes(g[0].side)).sort((a, b) => hexDistance(a.hex, pl.hex) - hexDistance(b.hex, pl.hex));
      for (const f of g){
        if (depots.length){ routeOrder(leaderOf(f), depots[0].hex, true); setOrder(leaderOf(f), "march") }
        f.log.unshift(`${when}: ${pl.name} surrenders on terms${how}: the garrison marches out with the honours of war${depots.length ? ` for ${depots[0].name}` : ""}.`);
      }
      S.msg = `${pl.name} surrenders on terms${how}. Its garrison marches out with the honours of war${depots.length ? `, for ${depots[0].name}` : ""}, and the place passes to ${s.held}.`;
    }
    else {
      s.terms = st.practicable ? "refused after the breach" : "refused";
      for (const f of [...g, ...by]) f.log.unshift(`${when}: ${pl.name} is summoned to surrender and refuses${how}.`);
      S.msg = `${pl.name} refuses terms${how}.` + (st.practicable ? " The breach is practicable: by the custom of war a place stormed after refusing may be sacked and its garrison put to the sword (Badajoz was sacked for three days). If it is stormed now, its garrison is given no quarter." : "");
    }
    save();
    return S.msg;
  }
  const noQuarterIn = ids => ids.filter(id => { const f = byId(id), pl = f && fortresses().find(p => sameHex(f.pos, p.hex) && f.side === heldBy(p)); return pl && siegeOf(pl).terms === "refused after the breach" });   // garrison forces stormed after refusing terms
  // Sorties (terrain.yaml siege.sortie_cost): the garrison sallies out. While a sortie is ordered, the besiegers can be fought
  // by it despite the walls (set up from the besieging force, on open ground or the roller); the GM then marks it beaten
  // off or a success, which costs the besiegers sortie_cost days of siege work.
  function sortie(name, what){                     // what: order, beaten, success -> what came of it
    restore();
    const pl = fortresses().find(p => p.name === name);
    if (!pl) return "No such fortress.";
    const s = siegeOf(pl), c = clockNow(), when = `${dateText(c.day, true)}, ${clock(c.used, c.day)}`, cost = TER.siege?.sortie_cost ?? 1;
    if (what === "order"){
      if (!siegeState(pl).invested) return `${pl.name} is not invested: there is no one to sally against.`;
      s.sortie = true;
      S.msg = `The garrison of ${pl.name} sallies out: select a besieging force to set up the fight (on open ground or the roller), then mark how it went.`;
    }
    else {
      delete s.sortie;
      const before = s.days;
      if (what === "success"){ s.days = Math.max(0, Math.round((s.days - cost) * 100) / 100); if (!dug(pl)) delete s.blown }
      const line = what === "success" ? `The sortie from ${pl.name} wrecks the siege works: ${before - s.days} day${before - s.days === 1 ? "" : "s"} of work lost (${s.days} of ${pl.fortress.breach_days} left done).` : `The sortie from ${pl.name} is beaten off.`;
      for (const f of [...garrisonOf(pl), ...besiegersOf(pl)]) f.log.unshift(`${when}: ${line}`);
      S.msg = line;
    }
    save();
    return S.msg;
  }
  // Mines (terrain.yaml siege.mine): a fortress broken `by: mine` has its mine dug on the clock; the GM then fires it:
  // d100 at or under `success` brings the wall down (the breach practicable); else it fell short, and `redig` days
  // (the fortress's, else the mine's) must be dug again. A garrison with tools may countermine: each day the mine is dug
  // it may find the gallery (`countermine` %), and the fight underground costs `found_cost` days of its work.
  function fireMine(name){                         // -> what came of it
    restore();
    const pl = fortresses().find(p => p.name === name);
    if (!pl || !isMine(pl)) return "No mine there.";
    const s = siegeOf(pl), M = TER.siege?.mine || {}, c = clockNow(), when = `${dateText(c.day, true)}, ${clock(c.used, c.day)}`;
    if (!dug(pl)) return `The mine under ${pl.name} is not dug yet (${s.days} of ${pl.fortress.breach_days} days).`;
    if (s.blown) return `The mine under ${pl.name} has already brought the wall down.`;
    const roll = roll100(), need = M.success ?? 50;
    let line;
    if (roll <= need){ s.blown = true; line = `The mine under ${pl.name} is fired (rolled ${roll}, ${need} or less): the wall comes down, and the breach is practicable.` }
    else {
      const back = pl.fortress.redig ?? M.redig ?? 2;
      s.days = Math.max(0, Math.round((s.days - back) * 100) / 100);
      line = `The mine under ${pl.name} is fired (rolled ${roll}, ${need} or less wanted): it falls short and the wall stands; ${back} days must be dug again.`;
    }
    for (const f of [...garrisonOf(pl), ...besiegersOf(pl)]) f.log.unshift(`${when}: ${line}`);
    S.msg = line;
    save();
    return line;
  }
  function countermine(name, on = true){           // the garrison countermines (or stops) -> what came of it
    restore();
    const pl = fortresses().find(p => p.name === name);
    if (!pl || !isMine(pl)) return "No mine there.";
    if (on && !garrisonOf(pl).some(f => f.tools)) return `The garrison of ${pl.name} has no tools to countermine with.`;
    const s = siegeOf(pl);
    if (on) s.countermine = true; else delete s.countermine;
    S.msg = on ? `The garrison of ${pl.name} countermines: listening for the diggers and driving galleries to meet them.` : `The garrison of ${pl.name} stops countermining.`;
    save();
    return S.msg;
  }
  // The storm won (the GM marks it): the fortress passes to the stormers, and what is left of its garrison is taken. Where
  // the era allows a sack (ranks.yaml loot) and the GM sacks it (by default when the garrison refused terms after the
  // breach), the stormers sack it for siege.sack_days: they do not march, desertion and straggling are doubled
  // (events.yaml conditions: sacking), and their named men may roll the sack's loot in the roller; then it is called off.
  const sackEra = f => (DATA.sack_eras || []).includes(forceEra(f));
  const sackOf = f => fortresses().map(pl => siegeOf(pl).sack).find(x => x && x.by.includes(f.id)) || null;
  function sacking(f){ const x = sackOf(f); return !!x && clockNow().day < x.until }
  function stormWon(name, sack = null){            // sack: true, false, or null (the custom: if it refused terms after the breach) -> what came of it
    restore();
    const pl = fortresses().find(p => p.name === name);
    if (!pl) return "No such fortress.";
    const s = siegeOf(pl), by = besiegersOf(pl), g = garrisonOf(pl), c = clockNow(), when = `${dateText(c.day, true)}, ${clock(c.used, c.day)}`;
    if (!by.length) return `No one stands at ${pl.name} to have stormed it.`;
    const taken = g.reduce((t, f) => t + f.men, 0);
    for (const f of g){ f.log.unshift(`${when}: ${pl.name} is stormed: the ${f.men} men left of ${f.name} are taken.`); f.pos = null; f.taken = true }
    s.held = by[0].side; delete s.sortie; delete s.countermine;
    const wants = sack ?? s.terms === "refused after the breach", may = by.some(sackEra);
    let line = `${pl.name} is stormed and taken by ${s.held}${taken ? `: ${taken} of its garrison taken` : ""}.`;
    if (wants && may){
      s.sack = { until: c.day + (TER.siege?.sack_days ?? 3), by: by.map(f => f.id) };
      if (LOC() && peopled(pl)) setStanding(pl, s.held, LOC().steps[0]);   // a sacked town hates its sackers
      for (const f of by) setOrder(leaderOf(f), "halt");
      line += ` It is sacked: for ${TER.siege?.sack_days ?? 3} days ${namesList(by.map(f => f.name))} do not march, and more of them desert and straggle. Their named men may roll the sack's loot in the roller ("A town stormed: the sack"); after it is called off, plunder is the provost's.`;
      for (const f of by) offerSack(f, pl);
    }
    else if (wants) line += " The custom of this war forbids a sack: plunder now is the provost's.";
    for (const f of by) f.log.unshift(`${when}: ${line}`);
    S.msg = line;
    save();
    return line;
  }
  function offerSack(f, pl){                       // the sack's choice for a storming force's named men: join it or keep out (events.yaml choices.sack)
    const era = forceEra(f);
    if (!DATA.events?.eras?.[era]?.choices?.sack || f.choice || !answered(f)) return;   // a force with no named man to choose: nothing to offer
    offerChoice(f, { kind: "row", era, id: "sack", text: `${pl.name} is sacked.` });
  }
  function callOffSack(name){                     // the GM calls the sack off (or it ends) -> what came of it
    restore();
    const pl = fortresses().find(p => p.name === name), s = pl && siegeOf(pl);
    if (!s?.sack) return "No sack there.";
    const by = s.sack.by.map(byId).filter(Boolean), c = clockNow();
    delete s.sack;
    const line = `The sack of ${pl.name} is called off: plunder now is the provost's ("Plunder after the sack is called off").`;
    for (const f of by) f.log.unshift(`${dateText(c.day, true)}: ${line}`);
    S.msg = line;
    save();
    return line;
  }
  function siegeNight(c){                         // each invested fortress's day: its garrison eats a day of its stores, and the siege work goes on; one not invested is repaired, at nightfall -> [text]
    const out = [];
    for (const pl of fortresses()){                // a sack runs its days, then is over
      const s = siegeOf(pl);
      if (s.sack && c.day + 1 >= s.sack.until){
        const line = `The sack of ${pl.name} is over: the officers have their men in hand again, and plunder now is the provost's.`;
        for (const f of s.sack.by.map(byId).filter(Boolean)) f.log.unshift(`${dateText(c.day, true)}: ${line}`);
        out.push(line); delete s.sack;
      }
    }
    const at = new Map();                        // force id -> {place, role}: who invests a fortress, and its garrison, tonight
    for (const pl of fortresses()){
      const g = garrisonOf(pl), by = besiegersOf(pl);
      if (!g.length || !by.length) continue;
      for (const f of g) at.set(f.id, { place: pl.name, role: "garrison" });
      for (const f of by) at.set(f.id, { place: pl.name, role: "besieger" });
    }
    for (const f of forcesHere()){                // camped there, for its disease, from the day the investment began (siege lines)
      const now = at.get(f.id);
      if (!now) delete f.siegeFrom;
      else if (!f.siegeFrom || f.siegeFrom.place !== now.place || f.siegeFrom.role !== now.role) f.siegeFrom = { ...now, day: c.day };
    }
    for (const pl of fortresses()){               // relief: no besiegers at it, its garrison (with tools) takes back siege.repair days of work a day
      const s = siegeOf(pl), g = garrisonOf(pl).filter(f => f.tools);
      if (s.days <= 0 || !g.length || besiegersOf(pl).length || s.held) continue;
      s.days = Math.max(0, Math.round((s.days - (TER.siege?.repair ?? 1)) * 100) / 100);
      if (!dug(pl)) delete s.blown;                // the breach built up again: a new mine is needed
      const line = s.days > 0 ? `The garrison of ${pl.name} repairs its walls: ${s.days} of ${pl.fortress.breach_days} days of siege work left standing.` : `The garrison of ${pl.name} has repaired its walls: the siege works are undone.`;
      out.push(line);
      for (const f of g) f.log.unshift(`${dateText(c.day, true)}: ${line}`);
    }
    for (const pl of fortresses()){
      if (!garrisonOf(pl).length || !besiegersOf(pl).length) continue;
      const left = storesLeft(pl);
      if (left > 0){
        siegeOf(pl).stores = left - 1;
        if (left === 1){ const line = `The stores in ${pl.name} are eaten: its garrison goes on its own rations, then hungry.`; out.push(line); for (const f of garrisonOf(pl)) f.log.unshift(`${dateText(c.day, true)}: ${line}`) }
      }
    }
    for (const pl of fortresses()){
      if (dug(pl) || !garrisonOf(pl).length) continue;
      const by = besiegersOf(pl), F = pl.fortress, s = siegeOf(pl);
      const men = by.filter(f => f.day === c.day && f.tools && !(f.marched > 0)).reduce((t, f) => t + (fitOf(f).fit || f.men), 0);
      const add = Math.min(1, men / F.workers);
      if (!by.length || add <= 0) continue;
      s.days = Math.round((s.days + add) * 100) / 100;
      const goal = isMine(pl) ? "the mine dug" : "a practicable breach";
      let line = dug(pl) ? (isMine(pl) ? `The mine under ${pl.name} is dug after ${s.days} days: it can be fired.` : `The breach at ${pl.name} is practicable after ${s.days} days of siege work: the storm can now be fought.`)
        : `Siege work at ${pl.name}: ${s.days} of ${F.breach_days} days to ${goal}${add < 1 ? ` (${Math.round(add * 100)}%: ${men} men at work, ${F.workers} wanted)` : ""}.`;
      const M = TER.siege?.mine || {};
      if (isMine(pl) && !dug(pl) && s.countermine && roll100() <= (M.countermine ?? 15)){   // the garrison's countermine finds the gallery: a fight underground
        s.days = Math.max(0, Math.round((s.days - (M.found_cost ?? 1)) * 100) / 100);
        line += ` The garrison's countermine breaks into the gallery: a fight underground, and ${M.found_cost ?? 1} day of the mine's work lost (${s.days} done).`;
      }
      out.push(line);
      for (const f of [...garrisonOf(pl), ...by]) f.log.unshift(`${dateText(c.day, true)}: ${line}`);
    }
    return out;
  }
  function nightFalls(c){                        // the night for every force on today's clock; the clock moves to the next morning -> camps finished in the evening, and the sieges' work [text]
    const done = forcesHere().filter(f => f.day === c.day && busy(f, c) && f.camp)
      .map(f => `${f.name} finished its ${WK.camps[f.camp.kind].name.toLowerCase()} at ${clock(f.used, f.day)} the evening before.`)
      .concat(siegeNight(c));
    cmdEvening(c);
    for (const f of forcesHere()) if (f.day === c.day) endDay(f);
    const asked = forcesHere().filter(f => f.choice && f.choice.day === c.day).map(f => `${f.name} must choose: ${choiceDef(f.choice).ask}`);
    c.day += 1; c.used = 0;
    return done.concat(asked);
  }
  function tickClock(c, dt, seen, moved){        // every force for dt hours: marching orders march, the rest wait -> events [text]
    const t = { day: c.day, used: c.used + dt }, wasBusy = forcesHere().filter(f => busy(f, c));
    const events = marchAll(c, dt, moved);
    for (const f of forcesHere()) if (!busy(f, t)) waitUntil(f, t);
    c.used = t.used;
    for (const f of wasBusy) if (!busy(f, c) && f.camp) events.push(`${f.name} has finished its ${WK.camps[f.camp.kind].name.toLowerCase()}.`);
    return events.concat(newMeetings(c, seen));
  }
  function marchAll(c, dt, moved){               // the columns with march orders march dt hours -> events [text]
    const events = [];
    for (const f of forcesHere()){
      if (!marching(f) || busy(f, c)) continue;
      const r = march(f, dt), m = moved[f.id] || (moved[f.id] = { from: { day: c.day, used: c.used }, steps: 0, arrived: false });
      if (r.why){ f.order = "halt"; events.push(r.why); continue }
      m.steps += r.steps; m.arrived = m.arrived || r.arrived;
      if (r.arrived) events.push(`${colName(f)} arrives at ${where(f.pos)}.`);
    }
    return events;
  }
  function newMeetings(c, seen){                 // forces of different sides newly within reach: they halt -> events [text]
    const met = new Map(), events = [];            // force -> the enemies it has just met
    for (const [k, [a, b]] of Object.entries(meetings())){
      if (seen.has(k)) continue;
      seen.add(k);
      for (const [x, y] of [[a, b], [b, a]]){
        if (!met.has(x)) met.set(x, []);
        met.get(x).push(y.name);
      }
    }
    if (!met.size) return events;
    for (const [o, foes] of met){
      leaderOf(o).order = "halt";
      o.log.unshift(`${dateText(c.day, true)}, ${clock(c.used, c.day)}: meets ${namesList(foes)}; halts.`);
    }
    const who = [...met.keys()];
    events.push(`${namesList(who.map(o => o.name))} meet near ${where(who[0].pos)}: they halt.`);
    S.sel[S.mapId] = who[0].id;
    return events;
  }
  function marchLogs(c, moved){                  // one log line a column for the clock's move, not one a step
    for (const [id, mv] of Object.entries(moved)){
      const f = byId(+id); if (!f) continue;
      const span = mv.from.day === c.day ? `${dateText(c.day, true)}, ${clock(mv.from.used, c.day)}\u2013${clock(f.used, f.day)}` : `${dateText(mv.from.day, true)}, ${clock(mv.from.used, mv.from.day)} to ${dateText(f.day, true)}, ${clock(f.used, f.day)}`;
      const what = mv.steps ? `marched ${fmtKm(mv.steps * curMap().hex_km)} to ${where(f.pos)}` : `pressed on towards ${where((f.path || [f.pos])[Math.min((f.path || [f.pos]).length - 1, (f.index || 0) + 1)])}`;
      const line = `${span}: ${what}${mv.arrived ? " \u2014 arrived" : ""}.`;
      f.log.unshift(line);
      for (const o of columnOf(f).slice(1)) o.log.unshift(`With ${f.name}: ${line.replace(/^[^:]*: /, "")}`);
      for (const o of columnOf(f)) o.log = o.log.slice(0, 40);
    }
  }
  const anyAtWork = c => forcesHere().some(f => marching(f) || busy(f, c));
  function passNight(c){                         // at nightfall, any move of the clock is the night
    for (const f of forcesHere()) if (marching(f) && !busy(f, c)) f.log.unshift(`${dateText(c.day, true)}: halts for the night.`);
    const done = nightFalls(c), extra = done.length ? " " + done.join(" ") : "";
    S.msg = `Night passes. ${dateText(c.day)}, ${clock(0, c.day)}: marching from now until ${clock(hpdOf(c.day), c.day)}.${extra}`;
  }
  function clockStep(c, kind, stop, dusk, seen, moved){   // one tick of the clock, never across the end of the day's marching hours -> events
    const toDusk = c.used < dusk - 1e-9 ? dusk - c.used : Infinity;
    const events = tickClock(c, Math.min(nextTick(c), stop - c.used, toDusk), seen, moved);
    return kind === "event" && !events.length && !anyAtWork(c) ? ["Every force has halted."] : events;
  }
  function runClock(c, kind){                    // quarter hour by quarter hour to the stop, or the first event -> events [text]
    const seen = new Set(Object.keys(meetings())), moved = {}, days0 = c.day;
    const end = kind === "hour" ? Math.min(c.used + 1, dayEnd(c.day)) : dayEnd(c.day);
    let events = [];
    while (!events.length){
      const stop = kind === "event" ? dayEnd(c.day) : end, dusk = hpdOf(c.day);
      if (c.used < stop - 1e-9){
        events = clockStep(c, kind, stop, dusk, seen, moved);
        continue;
      }
      if (kind !== "event" || c.day - days0 >= 14) break;
      marchLogs(c, moved);
      for (const k of Object.keys(moved)) delete moved[k];
      events = nightFalls(c);
    }
    marchLogs(c, moved);
    return events;
  }
  function cmdEvening(c){                         // the day's marching done: each commanded column without a camp makes a watched one for the night, if it can finish it in the evening (a night in the open does not mend fatigue)
    const fits = L => { const r = campCost(L, CMD.camp); return !r.error && L.used + r.hours <= hpdOf(L.day) + WK.evening_hours + 1e-9 };
    const inReach = L => forcesHere().some(o => o.side !== L.side && Array.isArray(o.pos) && o.men > 0 && hexDistance(o.pos, L.pos) <= TER.fight_within);   // about to fight: a camp would make it the defender
    for (const L of forcesHere().filter(f => f.day === c.day && stanceOf(f.side) && Array.isArray(f.pos) && f.men > 0 && leaderOf(f) === f)) if (!campHere(L) && fits(L) && !inReach(L)) cmdCamp(L);
  }
  function moveClock(kind){                      // the commanders give their orders, the clock moves on, then what each side's forces now see of the enemy remembered
    const said = command();
    clockMove(kind);
    noteSightings();
    if (said.length) S.msg = `${said.join(" ")} ${S.msg}`.trim();
  }
  // ----- the commander on the march: a side given to it ("attack" or "hold", S.cmd[map][side]) -----
  // Each press of the clock, before it moves, the commander orders each column of its side from what
  // its side has seen (S.seen, the fog of war), never from where the enemy really is. In order:
  // 1) its rations gone: to its side's nearest depot; 2) exhausted or spent: a watched camp, and rest until morning (spent, until it can march; exhausted, two mornings running at most after that);
  // 3) beaten within units.yaml's beaten_days, or the enemy it sees near at least `outnumbered` times
  // its strength: fall back to its nearest depot or camp away from them; 4) attacking: on the nearest
  // enemy it has seen if it is the stronger, else to the map's nearest objective it has not yet reached
  // (seeing nothing, it looks for them objective by objective); 5) holding: to its
  // nearest objective, or where it is, and a watched camp there. Baggage marches with the side's
  // biggest column. The order and the sizes are ours (asked and answered, 24 November 2026).
  const CMD = { outnumbered: 1.5, near_hexes: 6, camp: "watched", rest_nights: 2, ...TER.commander };   // terrain.yaml commander: rest_nights, an exhausted column rests at most so many mornings running, then goes on (one too spent to march rests till it can)
  const stanceOf = side => S.cmd[S.mapId]?.[side] || null;
  function setCommander(side, stance){            // stance: "attack", "hold" or null (the player moves them)
    restore();
    const m = (S.cmd[S.mapId] ||= {});
    if (stance === "attack" || stance === "hold") m[side] = stance; else delete m[side];
    save();
    if (!stance) return `${side} are moved by hand.`;
    return `The commander moves ${side}, ${stance === "attack" ? "attacking" : "holding"}.`;
  }
  function seenFoes(f){                           // what f's side remembers of the enemy, less a force looked for where it was last seen and not there
    const mem = S.seen[S.mapId]?.[f.side] || {}, now = new Set(sightings(f.side).map(e => e.id));
    return Object.entries(mem).map(([id, r]) => ({ id: +id, ...r })).filter(r => now.has(r.id) || hexDist(r.pos, f.pos) > TER.fight_within);
  }
  function strengthNear(f){                       // its column's fit men and its side's other columns' within fighting reach
    return forcesHere().filter(o => o.side === f.side && Array.isArray(o.pos) && o.type !== "wagons" && hexDist(o.pos, f.pos) <= TER.fight_within)
      .reduce((t, o) => t + fitOf(o).fit, 0);
  }
  const nearestOf = (f, hexes) => hexes.slice().sort((a, b) => hexDist(a, f.pos) - hexDist(b, f.pos))[0] || null;
  function depotsOf(side){ return (baseMap().places || []).filter(p => p.hex && (p.depot || []).includes(side)).map(p => p.hex) }
  function objectives(){ return (baseMap().places || []).filter(p => p.hex && p.kind === "objective").map(p => p.hex) }
  function cmdGo(L, hex, why){                     // a route to hex for the column, unless it is going there already -> the line said, or ""
    if (!hex) return "";
    const dest = L.path && L.index < L.path.length - 1 ? L.path[L.path.length - 1] : null;
    if (sameHex(L.pos, hex)){ if (L.order === "march"){ L.waypoints = []; replan(L); L.order = "halt" } return "" }
    if (sameHex(dest, hex) && L.order === "march") return "";
    const was = S.msg;
    S.msg = ""; routeOrder(L, hex, true);
    const refused = S.msg && !L.path; S.msg = was;
    if (!(L.path && L.index < L.path.length - 1)) return "";
    if (refused) return "";
    L.order = "march";
    const line = `The commander sends ${colName(L)} ${why} (${where(hex)}).`;
    L.log.unshift(line);
    return line;
  }
  function cmdHalt(L){ if (L.order === "march"){ L.waypoints = []; replan(L); L.order = "halt" } }
  function cmdCamp(L){                            // a watched camp where it stands, if it has none and one can be made
    if (campHere(L) || !WK.camps[CMD.camp] || campCost(L, CMD.camp).error) return false;
    const was = S.msg; makeCamp(L, CMD.camp); S.msg = was;
    return true;
  }
  function cmdRations(L){                         // 1) its rations gone: back to its depot
    if (!hungryNow(L)) return null;
    const d = nearestOf(L, depotsOf(L.side));
    return d ? cmdGo(L, d, "back for rations to its depot") : null;
  }
  function cmdRest(L){                            // 2) exhausted or spent: a watched camp first (a night in the open does not mend it, weather.yaml fatigue night)
    const lv = WXD.fatigue.levels[L.fatigue || 0];
    if ((L.fatigue || 0) < 3) return null;
    if (!lv.march) L.cmdRested = 0;               // spent: it must rest, and the count of exhausted mornings starts again
    else if ((L.cmdRested || 0) >= CMD.rest_nights) return null;   // exhausted two mornings running: it goes on
    else L.cmdRested = (L.cmdRested || 0) + 1;
    cmdHalt(L); cmdCamp(L); restColumn(L);
    const line = `The commander rests ${colName(L)} in camp: it is ${lv.name.toLowerCase()}.`;
    L.log.unshift(line);
    return line;
  }
  function isBeaten(L, day){
    const days = DATA.units?.morale?.beaten_days ?? 7;
    return L.beatenDay != null && day - L.beatenDay >= 0 && day - L.beatenDay < days;
  }
  function cmdFallBack(L, near, beaten){            // 3) back to its nearest depot or camp away from what it sees
    const far = h => (near.length ? Math.min(...near.map(r => hexDist(r.pos, h))) : Infinity), here = far(L.pos);
    const camps = (baseMap().places || []).filter(p => p.hex && p.kind === "camp").map(p => p.hex);
    const to = nearestOf(L, [...depotsOf(L.side), ...camps].filter(h => !near.length || far(h) > here));
    if (to) return cmdGo(L, to, beaten ? "back, beaten" : "back before a stronger enemy");
    cmdHalt(L);
    return "";
  }
  function cmdAttack(L, foes, mine){               // 4) on the nearest enemy seen if the stronger, else to an objective not yet reached
    const target = foes.slice().sort((a, b) => hexDist(a.pos, L.pos) - hexDist(b.pos, L.pos))[0];
    if (target && (target.est || 1) <= mine){
      if (hexDist(target.pos, L.pos) > TER.fight_within) return cmdGo(L, target.pos, `on ${target.name}, last seen ${target.size}`);
      cmdHalt(L);
      return "";
    }
    const been = new Set(L.cmdBeen || []), left = objectives().filter(h => !been.has(h.join(",")));   // nothing seen: it looks for them, objective by objective
    if (left.some(h => sameHex(h, L.pos))) L.cmdBeen = [...been, L.pos.join(",")];
    const obj = nearestOf(L, left.filter(h => !sameHex(h, L.pos)));
    return obj ? cmdGo(L, obj, "to the nearest objective it has not yet reached") : null;
  }
  function cmdHold(L){                             // 5) to its nearest objective; there (or with none), a watched camp
    const obj = nearestOf(L, objectives());
    return obj && !sameHex(obj, L.pos) ? cmdGo(L, obj, "to hold the nearest objective") : null;
  }
  function commandColumn(L, stance){              // -> the line said, or ""
    const c = clockNow();
    if (L.day > c.day) return "";                 // resting until a later morning
    if ((L.fatigue || 0) < 3) L.cmdRested = 0;
    const need = cmdRations(L) ?? cmdRest(L);
    if (need !== null) return need;
    const foes = seenFoes(L), mine = Math.max(1, strengthNear(L));
    const near = foes.filter(r => hexDist(r.pos, L.pos) <= CMD.near_hexes), theirs = near.reduce((t, r) => t + (r.est || 1), 0);
    const beaten = isBeaten(L, c.day);
    if (beaten || theirs >= CMD.outnumbered * mine) return cmdFallBack(L, near, beaten);
    const go = stance === "attack" ? cmdAttack(L, foes, mine) : cmdHold(L);
    if (go !== null) return go;
    cmdHalt(L);
    if (L.used < dayEnd(L.day) - 1e-9 && cmdCamp(L)) return `The commander has ${colName(L)} make a ${WK.camps[CMD.camp].name.toLowerCase()}.`;
    return "";
  }
  function commandBaggage(L, biggest){            // the baggage keeps with the army's biggest column -> the line said, or ""
    if (!biggest || biggest === L || columnOf(L).includes(biggest)) return "";
    if (hexDist(L.pos, biggest.pos) > TER.fight_within) return cmdGo(L, biggest.pos, `after ${biggest.name}`);
    joinColumn(L, biggest);
    return `The commander has ${L.name} march with ${biggest.name}.`;
  }
  function commandSide(side){                     // -> the lines said for one commanded side
    const cols = forcesHere().filter(f => f.side === side && Array.isArray(f.pos) && f.men > 0 && leaderOf(f) === f);
    const biggest = cols.filter(f => f.type !== "wagons").sort((a, b) => fitOf(b).fit - fitOf(a).fit)[0];
    return cols.map(L => (L.type === "wagons" ? commandBaggage(L, biggest) : commandColumn(L, stanceOf(side)))).filter(Boolean);
  }
  // The commander's fights: a side attacking takes on an enemy force its own columns are in reach of,
  // when they are the stronger by what it has seen of the enemy (the fight's attack now). Holding, or
  // the weaker, it does not attack: next press it falls back by rule 3, or stands. -> {id, k, title, side, on} or null
  function commanderFight(){
    if (!S.mapId || !S.forces[S.mapId]) return null;
    const bold = Object.entries(S.cmd[S.mapId] || {}).filter(([, st]) => st === "attack").map(([sd]) => sd);
    if (!bold.length) return null;
    noteSightings();
    const waiting = new Set((S.sent[S.mapId] = (S.sent[S.mapId] || []).filter(x => !S.fought.includes(x.battle))).map(x => x.defender));   // sent, its result not yet taken in
    for (const x of fightsOnOffer(false)){
      const p = fightOptions(byId(x.id))[0], dfd = byId(p.defender);
      if (waiting.has(dfd.id)) continue;
      for (const side of bold){
        const ours = p.attackers.map(byId).filter(o => o.side === side);
        if (!ours.length || dfd.side === side || ours.length !== p.attackers.length) continue;   // its own fight, not one shared with others
        const mine = ours.reduce((t, o) => t + fitOf(o).fit, 0), seen = S.seen[S.mapId]?.[side]?.[dfd.id];
        if (mine >= (seen?.est ?? roughN(fitOf(dfd).fit || dfd.men))) return { id: x.id, k: 0, title: x.title, side, on: x.map };
      }
    }
    return null;
  }
  function commanderFightSaved(){ restore(); return commanderFight() }   // the console's way in: from the saved day
  function commandView(){                         // the sides on the map and who moves each: [{side, stance}]
    restore();
    if (!S.mapId || !S.forces[S.mapId]) return [];
    return sides().map(side => ({ side, stance: stanceOf(side) }));
  }
  function command(){                             // every commanded side's columns ordered -> the lines said
    if (!S.mapId || !S.forces[S.mapId] || !Object.keys(S.cmd[S.mapId] || {}).length) return [];
    noteSightings();
    return Object.keys(S.cmd[S.mapId]).flatMap(commandSide);
  }
  function clockMove(kind){                      // kind: "hour", "nightfall" or "event"; at nightfall any of them passes the night
    const c = clockNow();
    if (c.used >= dayEnd(c.day) - 1e-9) return passNight(c);
    if (kind === "event" && !anyAtWork(c)){ S.msg = "Nothing will happen: no force is marching or making camp. Give a force a route first."; return }
    const events = runClock(c, kind), now = `${dateText(c.day, true)}, ${clock(c.used, c.day)}`;
    if (events.length){ S.msg = `${now}: ${events.join(" ")}`; return }
    S.msg = c.used >= dayEnd(c.day) - 1e-9 ? `${now}: the day's marching is done; the next move passes the night.` : `${now}.`;
  }
  // ----- setting up a fight: who fights, the camp at the time, surprise, and the handoff to the roller or the field map -----
  function campStatus(dfd, p){                 // the defender's camp at the fight's time: {camp, done (man-hours, null if finished), pct}
    const camp = campHere(dfd);
    if (!camp?.labour) return { camp, done: null, pct: 100 };
    const done = campLabourDone(camp, p.day, p.used, camp.start ? hpdList(camp.start.day) : null);
    if (done >= camp.labour - 1e-6) return { camp, done: null, pct: 100 };
    return { camp, done, pct: Math.floor(100 * done / camp.labour) };
  }
  function planFor(f, wait){                   // a column defends behind its leader, the rest of it beside him
    const p = fightPlan(forcesHere(), leaderOf(f).id, wait), dfd = byId(p.defender);
    return leaderOf(dfd) === dfd ? p : fightPlan(forcesHere(), leaderOf(dfd).id, wait);
  }
  function fightOptions(f){                    // the fights on offer: attack now, and wait for the camp if it is unfinished
    const wait = unwalled(planFor(f, true));
    if (!wait.early) return [wait];
    const now = unwalled(planFor(f, false));
    return campStatus(byId(now.defender), now).done === null ? [now] : [now, wait];
  }
  function unwalled(p){                         // a fight's attackers less any the walls of an unbreached fortress keep from the defender (sieges)
    const dfd = byId(p.defender);
    return { ...p, attackers: p.attackers.filter(id => !walledOff(dfd, byId(id)) || sallying(dfd, byId(id))) };
  }
  function nearFields(dfd){                      // a fortress's battlefield is its storm: not offered for a sortie against its besiegers (fought on open ground)
    const places = baseMap().places || [];
    return Object.entries(DATA.battlefields || {}).filter(([, b]) => {
      const pl = b.map === S.mapId && places.find(x => x.name === b.place);
      return pl && hexDistance(pl.hex, dfd.pos) <= b.within && !(pl.fortress && siegeOf(pl).sortie && dfd.side !== heldBy(pl));
    });
  }
  function surpriseFor(p){                      // this fight's odds: the camp as built, the hour, fog, and the named men's Stealth and Watch
    const dfd = byId(p.defender), st = campStatus(dfd, p), w = win(p.day), t = w.start + p.used, today = dayWeather(p.day);
    const all = readNamed(), [stealth, sneak, sp] = rollerFor(p.attackers.map(byId), "stealth", "stealth", all), [watch, guard, wp] = rollerFor([dfd, ...p.allies.map(byId)], "watch", "watch", all);
    const s = surpriseChance(st.camp && st.done === null ? st.camp.kind : null, t >= w.sunset || t < w.sunrise, today.w.cond === "fog", stealth, watch);
    return { ...s, who: { stealth: sneak, watch: guard }, pid: { stealth: stealth ? sp : null, watch: watch ? wp : null } };
  }
  function rollSurprise(p){                     // rolled once, when the fight is sent
    const s = surpriseFor(p), roll = roll100();
    if (roll <= s.chance) xpTick(s.pid.stealth, "stealth", "surprising the enemy"); else xpTick(s.pid.watch, "watch", "keeping watch");
    return { chance: s.chance, roll, surprised: roll <= s.chance, text: surpriseText(s) };
  }
  function sendFightTo(p, on){                    // the fight p sent to the roller ("roller"), the field map ("field") or a battlefield ("field:<id>") -> the page to open
    const field = on.startsWith("field"), battle = `${S.mapId}:${p.day}:${p.used}:${p.defender}${field ? "" : ":roller"}`;
    (S.sent[S.mapId] ||= []).push({ defender: p.defender, battle });   // waiting for its result: the commander does not send it again
    if (field) return sendField(p, on.slice(6) || null);
    const dfd = byId(p.defender), st = campStatus(dfd, p), m = curMap(), today = dayWeather(p.day);
    const brief = o => ({ id: o.id, name: o.name, side: o.side, men: fitOf(o).fit, type: o.type, fatigue: o.fatigue || 0, km: +(hexDist(o.pos, dfd.pos) * m.hex_km).toFixed(1), from: cameFrom(dfd, o) });   // the sick stay out of it
    const foes = p.attackers.map(byId).map(brief), allies = p.allies.map(byId).map(brief), surprise = rollSurprise(p);
    try{ localStorage.setItem("gravewounds-handoff", JSON.stringify({ from: "travel", mapId: S.mapId, battle: `${S.mapId}:${p.day}:${p.used}:${dfd.id}:roller`, start: { day: p.day, used: p.used }, force: { id: dfd.id, name: dfd.name, side: dfd.side, men: fitOf(dfd).fit, type: dfd.type, fatigue: dfd.fatigue || 0 },
      camp: st.camp ? st.camp.kind : null, campLabour: st.camp ? st.camp.labour || null : null, party: columnOf(dfd).length > 1 ? colType(dfd) : null, done: st.done, built: st.pct, hauled: !nearWoods(m, dfd.pos), foes, allies, place: where(dfd.pos), ground: terrainAt(m, dfd.pos).id, groundSeed: `${S.mapId}:${p.day}:${p.used}:${dfd.id}`, edges: sidesAround(m, dfd.pos), day: dateText(p.day, true), time: clock(p.used, p.day),
      weather: { cond: today.w.cond, wind: today.w.wind, dir: today.w.dir, high: today.w.high, low: today.w.low, ground: today.ground }, surprise })) }catch(e){}
    return "roller.html";
  }
  function sendField(p, battlefield){             // the fight on the field map: on open ground the GM splits each force into units; on a battlefield they stand as drawn up
    const dfd = byId(p.defender), m = curMap(), today = dayWeather(p.day);
    const brief = (o, role) => { const c = campHere(o); return { id: o.id, name: o.name, side: o.side, type: o.type, men: fitOf(o).fit, role, care: campCare(c ? c.kind : null, o), camp: c ? c.kind : null, ammo: supOf(o)?.ammo ?? 1,
      fatigue: o.fatigue || 0, hungry: !!hungryNow(o), beatenDay: o.beatenDay ?? null } };   // its state from the march (field.html forceState)
    const forces = [brief(dfd, "defender"), ...p.allies.map(byId).map(o => brief(o, "ally")), ...p.attackers.map(byId).map(o => brief(o, "attacker"))];
    const st = campStatus(dfd, p), lay = st.camp && WK.camps[st.camp.kind].layout;   // the camp's works, as far as they are built
    const camp = lay ? { kind: st.camp.kind, frac: st.done === null ? null : st.done / (st.camp.labour || 1), hauled: !nearWoods(m, dfd.pos), party: columnOf(dfd).length > 1 ? colType(dfd) : null } : null;
    try{ localStorage.setItem("gravewounds-field-handoff", JSON.stringify({ from: "travel", battle: `${S.mapId}:${p.day}:${p.used}:${dfd.id}`, mapId: S.mapId, map: m.name || S.mapId,
      place: where(dfd.pos), day: dateText(p.day, true), time: clock(p.used, p.day), start: { day: p.day, used: p.used }, forces, camp, battlefield, noQuarter: noQuarterIn([dfd.id, ...p.allies, ...p.attackers]),
      weather: { cond: today.w.cond, wind: today.w.wind, dir: today.w.dir, high: today.w.high, low: today.w.low, ground: today.ground, light: lightAt(m, p.day, win(p.day).start + p.used, today.w.cond), cold: coldLevel(today.w.low) }, surprise: rollSurprise(p) })) }catch(e){ /* storage off: the field map opens without the forces */ }
    return "field.html";
  }
  // ----- a battle fought on the field map, back on the travel map -----
  function battleTime(f, start, hours){          // the force's clock moves on to the battle's end (from its start, if it was behind)
    if (f.day < start.day || (f.day === start.day && f.used < start.used)){ f.day = start.day; f.used = start.used }
    if (f.day !== start.day) return;              // its clock was already past the battle's day
    const end = start.used + hours, ev = WK.evening_hours;
    if (f.used >= end) return;
    let left = end - f.used;
    while (f.used + left > hpdOf(f.day) + ev + 1e-9){ left -= hpdOf(f.day) + ev - f.used; endDay(f) }
    f.used += left;
    f.log.unshift(`The battle ended ${dateText(f.day, true)}, ${clock(f.used, f.day)}.`);
  }
  function fieldSupplies(f, x){                  // after a battle: its ammunition as the units left it; the wounded draw on its medical stores
    if (!supOf(f)) return;
    if (x.ammo !== undefined && x.ammo !== null) f.sup.ammo = x.ammo;
    f.newWounded = (f.newWounded || 0) + x.cases.length;
  }
  function fallBack(f, mapId){                  // the beaten force: halted, two hexes farther from the nearest enemy where the ground lets it
    const m = curMap(), foes = S.forces[mapId].filter(o => o.side !== f.side && Array.isArray(o.pos) && o.men > 0);
    const far = h => Math.min(...foes.map(o => hexDist(o.pos, h)));
    let best = null;
    for (let dc = -2; dc <= 2; dc++) for (let dr = -2; dr <= 2; dr++){
      const h = [f.pos[0] + dc, f.pos[1] + dr];
      if (h[1] < 0 || h[1] >= m.rows.length || h[0] < 0 || h[0] >= m.rows[0].length || hexDist(f.pos, h) > 2 || !passable(m, h, colType(f), groundOf(f.day))) continue;
      if (!best || far(h) > far(best)) best = h;
    }
    f.waypoints = []; f.path = null; f.order = "halt"; f.beatenDay = f.day;   // the field map's beaten: shakier in a fight soon after
    if (best && foes.length && far(best) > far(f.pos)){ f.pos = best; f.log.unshift(`Beaten, it fell back to ${where(best)}.`) }
  }
  function applyFieldResult(){                 // a battle fought on the field map (or a skirmish on the roller): the dead come off, the wounded join the sick
    let r = null;
    try{ r = JSON.parse(localStorage.getItem("gravewounds-field-result") || "null") }catch(e){ r = null /* unreadable: nothing to apply */ }
    if (!r?.forces || !S.forces[r.mapId] || S.fought.includes(r.battle)) return;
    const lines = [];
    for (const [id, x] of Object.entries(r.forces)){
      const f = S.forces[r.mapId].find(o => o.id === +id); if (!f) continue;
      f.men = Math.max(0, f.men - x.lost);
      fieldSupplies(f, x);
      const h = healthOf(f);
      h.cases.push(...x.cases);
      for (const k of Object.keys(h.immune)) h.immune[k] = Math.min(h.immune[k], f.men);
      const taken = x.taken ? `, ${x.taken} taken prisoner` : "";
      const note = `${r.kind === "skirmish" ? "Skirmish" : "Battle"} at ${r.place}: ${x.lost} lost (${x.killed} killed, ${x.left} left on the field, ${x.died} died of wounds${taken}), ${x.cases.length} wounded carried to camp.`;
      f.log.unshift(note);
      if (r.start) battleTime(f, r.start, (r.minutes || 0) / 60);
      lines.push(`${f.name}: ${x.lost} dead, ${x.cases.length} wounded`);
    }
    for (const id of r.beaten || []){             // a skirmish's beaten force falls back from the winners (the roller's result)
      const f = S.forces[r.mapId].find(o => o.id === +id);
      if (f) fallBack(f, r.mapId);
    }
    const at = r.start && Object.keys(r.forces).map(id => S.forces[r.mapId].find(o => o.id === +id)).find(f => f && Array.isArray(f.pos));
    if (at && r.kind !== "skirmish") (S.dead[r.mapId] ||= []).push({ hex: at.pos.slice(), day: r.start.day, place: r.place });   // its dead lie unburied (disease.yaml dead)
    S.fought.push(r.battle);
    S.mapId = r.mapId;
    S.msg = `The ${r.kind || "battle"} at ${r.place} is over. ${lines.join("; ")}.`;
    try{ localStorage.removeItem("gravewounds-field-result") }catch(e){ /* storage off: the result stays applied once, by its battle id */ }
  }
  // For the campaign console: the fights on offer where enemies are within reach, sent from the saved state; a battle's result taken in.
  function fightOffer(f, opts){                     // one fight on offer, set up from force f -> {id, title, options, maps, map, attackers (sides), defenderSide}
    const p = opts[0], dfd = byId(p.defender), st = campStatus(dfd, p), names = ids => namesList(ids.map(id => byId(id).name));
    const built = st.done === null ? "" : " (" + st.pct + "% built)";
    const at = st.camp ? `at its ${WK.camps[st.camp.kind].name.toLowerCase()}${built}` : `at ${where(dfd.pos)}`;
    const when = q => `${dateText(q.day, true)}, ${clock(q.used, q.day)}`;
    const near = nearFields(dfd), allies = p.allies.length ? " (with " + names(p.allies) + ")" : "";
    return {
      id: f.id,
      title: `${names(p.attackers)} against ${dfd.name}${allies} ${at}`,
      options: opts.map((q, k) => ({ label: fightLabel(opts.length, k), when: when(q),
        note: `${q.late.length ? names(q.late) + " will miss it. " : ""}${surpriseText(surpriseFor(q))}` })),
      maps: [["roller", "The wound roller (man by man)"], ["field", "The field map (in units, open ground)"], ...near.map(([id, b]) => ["field:" + id, `${b.name} (the field map, as drawn up)`])],
      map: near.length ? "field:" + near[0][0] : "roller",
      attackers: [...new Set(p.attackers.map(id => byId(id).side))], defenderSide: dfd.side,   // the sides attacking and defending (a commander attacks only with his own)
    };
  }
  function fightsOnOffer(fromSaved = true){       // [{id (the force to set up from), title, options: [{label, when, note}], maps: [[value, name]], map (the default)}]
    if (fromSaved) restore();
    if (!S.mapId || !DATA.maps[S.mapId] || !S.forces[S.mapId]) return [];
    const seen = new Set(), out = [], wx = JSON.stringify(S.wx);
    for (const f of forcesHere().filter(o => leaderOf(o) === o)){
      const opts = fightOptions(f), p = opts[0];
      const key = [p.defender, ...[...p.attackers].sort((x, y) => x - y)].join(":");
      if (!p.attackers.length || seen.has(key)) continue;
      seen.add(key);
      out.push(fightOffer(f, opts));
    }
    if (fromSaved && JSON.stringify(S.wx) !== wx) save();   // a later day's weather rolled for a fight that waits: kept, as the travel map keeps it
    return out;
  }
  function sendFightFor(id, k, on){                // the fight force id sets up (k: 0 attack now / the only one, 1 wait), sent -> the page to open, or null
    restore();
    const f = byId(id), p = f && fightOptions(f)[k];
    if (!p?.attackers.length) return null;
    const page = sendFightTo(p, on);
    save();
    return page;
  }
  function takeBattle(){                          // a battle's result from the field map taken into the travel map now -> what it came to, or null
    restore();
    const before = S.fought.length;
    applyFieldResult();
    if (S.fought.length === before) return null;
    save();
    return S.msg;
  }
  // For the campaign console: a force's orders, given from the saved state as the travel map gives them.
  function orderChoices(id){                      // what force id can be told -> {id, name, led, order, route, places, foes, camps} or null
    restore();
    const f = S.forces[S.mapId] && byId(id);
    if (!f) return null;
    const L = leaderOf(f), key = h => h[0] + "," + h[1], m = curMap(), go = h => passable(m, h, colType(L), groundOf(L.day));
    const places = (baseMap().places || []).filter(p => p.hex && !sameHex(p.hex, L.pos) && go(p.hex)).map(p => [key(p.hex), p.name])
      .sort((a, b) => a[1].localeCompare(b[1]));
    const foes = forcesHere().filter(o => o.side !== L.side && Array.isArray(o.pos)).map(o => [key(o.pos), `${o.name} (${o.side}), at ${where(o.pos)}`]);
    const camps = Object.keys(WK.camps).filter(k => !WK.camps[k].found).map(k => [k, WK.camps[k].name, campText(L, k), !campCost(L, k).error]);
    return { id: f.id, name: f.name, led: L === f ? null : L.name, order: L.order || "halt", routed: !!(L.path && L.index < L.path.length - 1),
      route: (L.waypoints || []).map(where), places, foes, camps };
  }
  function routeText(L){                          // where its route goes, how far, and when it gets there at today's pace
    if (!L.path || L.index >= L.path.length - 1) return `${colName(L)} has no route.`;
    const km = (L.path.length - 1 - L.index) * curMap().hex_km;
    return `${colName(L)} will march to ${where(L.path[L.path.length - 1])}, ${fmtKm(km)} by its road, as the clock moves on.`;
  }
  function routeOrder(L, hex, fresh){              // a new route to hex (fresh), or hex added to it; refused, the route stays as it was
    const keep = L.waypoints.slice();
    if (fresh){ L.waypoints = []; replan(L) }
    addWaypoint(L, hex);
    if (S.msg){ L.waypoints = keep; replan(L) }
    else S.msg = routeText(L);
  }
  function giveOrder(id, what, arg = null){        // what: to (arg "c,r"), via (arg "c,r"), clear, march, halt, camp (arg the kind), rest -> what it came to
    restore();
    const f = S.forces[S.mapId] && byId(id);
    if (!f) return "That force is not on the map.";
    const L = leaderOf(f);
    S.msg = "";
    if (what === "to" || what === "via"){
      const hex = typeof arg === "string" && arg.includes(",") ? arg.split(",").map(Number) : null;
      if (!hex) return "No place given.";
      routeOrder(L, hex, what === "to");
    }
    else if (what === "clear"){ L.waypoints = []; replan(L); L.order = "halt"; S.msg = `${colName(L)}'s route is cleared; it halts.` }
    else if (what === "march" || what === "halt") setOrder(L, what);
    else if (what === "camp"){ makeCamp(L, arg); S.msg ||= `${colName(L)}: ${L.log[0] || "camp made."}` }
    else if (what === "rest") restColumn(L);
    else return `No such order: ${what}.`;
    save();
    return S.msg;
  }
  // For the campaign console: the clock moved on from the saved state, and the forces as a list.
  function marchStep(kind = "event"){            // restore, move the clock as the travel map's button does, save -> {text, met, day, used, night}
    restore();
    if (!S.mapId || !DATA.maps[S.mapId]) return { text: "No map chosen yet: choose one on the travel map.", met: [], day: null, used: null, night: false };
    const before = new Set(Object.keys(meetings()));
    moveClock(kind);
    const met = Object.entries(meetings()).filter(([k]) => !before.has(k)).map(([, pair]) => pair.map(o => o.name));
    save();
    const c = clockNow();
    return { text: S.msg, met, day: c.day, used: c.used, night: c.used >= dayEnd(c.day) - 1e-9 };
  }
  function orderText(f, c = clockNow()){            // what a force is doing at clock c, in words
    const L = leaderOf(f);
    if (L !== f) return `with ${L.name}`;
    if (f.day > c.day) return `resting until ${dateText(f.day, true)}`;
    const ahead = f.day === c.day && f.used > c.used + 1e-6;   // its own clock past the map's (a minute's rounding is not)
    if (ahead && f.camp) return `making a ${WK.camps[f.camp.kind].name.toLowerCase()} until ${clock(f.used, f.day)}`;
    if (ahead) return `busy until ${clock(f.used, f.day)}`;
    if (marching(f)) return `marching to ${where(f.path[f.path.length - 1])}`;
    if (campHere(f)) return `in its ${WK.camps[campHere(f).kind].name.toLowerCase()}`;
    return f.path && f.index < f.path.length - 1 ? `halted, its route to ${where(f.path[f.path.length - 1])} waiting` : "halted";
  }
  function marchSummary(){                        // the map's clock and its forces, from the saved state -> {map, day, date, time, until, night, forces} or null
    restore();
    if (!S.mapId || !DATA.maps[S.mapId] || !S.forces[S.mapId]) return null;
    let c = S.clock[S.mapId];                     // looked at, not moved: a clock not started yet is the latest force's
    if (!c){ c = { day: 1, used: 0 }; for (const f of forcesHere()) c = laterOf({ day: f.day, used: f.used }, c) }
    const L = WXD.fatigue.levels;
    return { map: baseMap().name, day: c.day, date: dateText(c.day), time: clock(c.used, c.day), until: clock(dayEnd(c.day), c.day),
      night: c.used >= dayEnd(c.day) - 1e-9, working: anyAtWork(c), commanded: Object.keys(S.cmd[S.mapId] || {}),
      forces: forcesHere().filter(f => Array.isArray(f.pos)).map(f => ({ id: f.id, name: f.name, side: f.side, men: f.men, fit: fitOf(f).fit, where: where(f.pos), order: orderText(f, c), fatigue: L[f.fatigue || 0].name })) };
  }
  function hexChoice(id, key){                     // a hex force id could be sent to ("c,r") -> where it is, in words, or null (off the map, its own hex, or one it cannot enter)
    restore();
    const f = S.forces[S.mapId] && byId(id), h = typeof key === "string" ? key.split(",").map(Number) : null, m = curMap();
    if (!f || !h || h.length !== 2 || !h.every(Number.isInteger) || h[0] < 0 || h[1] < 0 || h[1] >= m.rows.length || h[0] >= m.rows[0].length) return null;
    const L = leaderOf(f);
    if (sameHex(h, L.pos) || !passable(m, h, colType(L), groundOf(L.day))) return null;
    return where(h);
  }
  // For the campaign console: the maps to choose from, as the travel map lists them, and the choice.
  function mapChoices(){                          // -> {current, groups: [[period, [[id, name], ...]], ...]}: periods in order, oldest map first
    restore();
    const maps = Object.values(DATA.maps), order = DATA.period_order || [];
    const row = m => [m.id, m.name];
    const byStart = (a, b) => String(a.start_date).localeCompare(String(b.start_date));
    const groups = order.map(per => [per, maps.filter(m => m.period === per).sort(byStart).map(row)]).filter(([, ms]) => ms.length);
    const rest = maps.filter(m => !order.includes(m.period)).map(row);
    if (rest.length) groups.push(["Other", rest]);
    let saved = null;                             // the map chosen and saved (none before the first choice)
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null")?.mapId || null } catch { saved = null }
    return { current: saved && DATA.maps[saved] ? saved : null, groups };
  }
  function setMap(id){                            // the campaign's map, as choosing it on the travel map does -> its name, or null if there is no such map
    restore();
    if (!DATA.maps[id]) return null;
    S.mapId = id;
    forcesHere();                                 // a map chosen the first time: its own forces, as drawn
    save();
    return DATA.maps[id].name;
  }
  // ----- fog of war: what a side's forces see of the enemy's (terrain.yaml sight, in km; docs/fog-of-war-research.md) -----
  const SIGHT = DATA.terrain.sight || { km: { foot: 3 }, contact_km: 1 };
  function sightNow(){                            // {cond, light} now: the day's weather if rolled (never rolled here: no dice spent), else fair
    const c = clockNow(), day = wxState().days[c.day], cond = day ? day.w.cond : "fair";
    return { cond, light: lightAt(curMap(), c.day, win(c.day).start + Math.min(c.used, dayEnd(c.day)), cond) };
  }
  const mapSight = () => baseMap().sight || {};   // the map's sides with aircraft up, and their night sights
  function deviceKm(side){                        // km side's night sight lets it see a body of troops at in the dark (0: none)
    const dev = WXD.light?.night_vision?.devices?.[(mapSight().night || {})[side]];
    return dev ? dev.sight * DATA.battle_hex_m * (SIGHT.weather_mass ?? 5) / 1000 : 0;
  }
  function sightOf(f, now = sightNow()){         // km force f sees a body of enemy troops at, now
    let km = SIGHT.km[f.type] ?? SIGHT.km.foot ?? 3;
    const vis = WXD.conditions[now.cond]?.visibility;
    if (vis) km = Math.min(km, vis * DATA.battle_hex_m * (SIGHT.weather_mass ?? 5) / 1000);
    const dark = now.light === "dusk" ? km * (SIGHT.dusk ?? 0.5) : now.light === "moonlit" ? SIGHT.moonlit_km ?? 0.5 : now.light === "night" ? SIGHT.night_km ?? 0.2 : null;
    return dark === null ? km : Math.min(km, Math.max(dark, deviceKm(f.side)));   // night sights see further in the dark, never beyond the day's (or the weather's) sight
  }
  const airUp = (side, now) => now.light === "day" && (SIGHT.air_weather || []).includes(now.cond) && (mapSight().air || []).includes(side);
  const hidden = e => (SIGHT.hidden_in || []).includes(terrainAt(curMap(), e.pos).id);
  function sees(f, e, reach){                     // force f sees enemy force e, f seeing `reach` km
    const km = hexDistance(f.pos, e.pos) * curMap().hex_km, contact = SIGHT.contact_km ?? 1;
    if (km <= contact + 1e-9) return true;        // its outposts find it: any weather, light or cover
    if (hidden(e)) return false;
    return km <= reach + 1e-9;
  }
  const placed = f => Array.isArray(f.pos);
  function sightings(side){                       // the enemy forces side's forces (and its aircraft, by day) see now
    const now = sightNow(), ours = forcesHere().filter(f => f.side === side && placed(f)).map(f => [f, sightOf(f, now)]);
    const air = airUp(side, now) && ours.length > 0;   // its aircraft see every enemy force in the open, anywhere on the map
    return forcesHere().filter(e => e.side !== side && placed(e) && ((air && !hidden(e)) || ours.some(([f, reach]) => sees(f, e, reach))));
  }
  function roughly(n){                            // a force's size as an enemy reckons it: about 500, about 2,000
    if (n < 10) return "fewer than 10";
    const p = 10 ** Math.floor(Math.log10(n));
    return `about ${(Math.round(n / p * 2) / 2 * p).toLocaleString("en-US")}`;
  }
  const report = e => ({ name: e.name, side: e.side, type: e.type, size: roughly(fitOf(e).fit || e.men), est: roughN(fitOf(e).fit || e.men), pos: e.pos.slice() });
  function noteSightings(){                       // each side remembers where it last saw each enemy force, and when
    if (!S.mapId || !S.forces[S.mapId]) return;
    const c = clockNow(), mem = (S.seen[S.mapId] ||= {});
    for (const side of new Set(forcesHere().map(f => f.side))){
      const known = (mem[side] ||= {});
      for (const e of sightings(side)) known[e.id] = { ...report(e), day: c.day, used: c.used };
    }
  }
  // What one player's map shows: his side's forces, and of the enemy only what his side sees now, or
  // where it last saw them. side: his side. -> {mapId, edits, day, when, weather, light, air (its aircraft up), sides, ours,
  // seen, last} or null with no map. Nothing else of the enemy's is in it.
  function fogView(side, mine = []){                 // mine: the ids of the forces his own men are with (he may propose their routes); side null: every force, no fog (a watcher the GM lets see everything)
    restore();
    if (!S.mapId || !DATA.maps[S.mapId] || !S.forces[S.mapId]) return null;
    const c = clockNow(), now = sightNow(), seenNow = side === null ? [] : sightings(side), ids = new Set(seenNow.map(e => e.id));
    const ours = f => ({ id: f.id, mine: mine.includes(f.id), name: f.name, side: f.side, type: f.type, men: f.men, pos: f.pos.slice(), route: f.path && f.index < f.path.length - 1 ? f.path.slice(f.index) : [],
      camp: f.camp ? { hex: f.camp.hex, kind: f.camp.kind } : null, order: orderText(f, c) });
    if (side === null) return { mapId: S.mapId, edits: S.edits[S.mapId] || null, day: c.day, when: `${dateText(c.day, true)}, ${clock(c.used, c.day)}`,
      weather: WXD.conditions[now.cond]?.name || now.cond, light: now.light, air: false, sides: sides(), all: true,
      sieges: fortresses().map(siegeState).filter(x => x.invested).map(x => ({ name: x.name, practicable: x.practicable, ours: false, ...(x.terms ? { terms: x.terms } : {}) })),
      ours: forcesHere().filter(placed).map(ours), seen: [], last: [] };
    const last = Object.entries(S.seen[S.mapId]?.[side] || {}).filter(([id]) => !ids.has(+id))
      .map(([, x]) => ({ name: x.name, side: x.side, type: x.type, size: x.size, pos: x.pos, when: `${dateText(x.day, true)}, ${clock(x.used, x.day)}` }));
    return { mapId: S.mapId, edits: S.edits[S.mapId] || null, day: c.day, when: `${dateText(c.day, true)}, ${clock(c.used, c.day)}`,
      weather: WXD.conditions[now.cond]?.name || now.cond, light: now.light, air: airUp(side, now), sides: sides(),
      sieges: fortresses().map(siegeState).filter(x => x.invested && (x.side === side || forcesHere().some(f => f.side === side && x.by.includes(f.name)))).map(x => ({ name: x.name, practicable: x.practicable, ours: x.side === side, ...(x.terms ? { terms: x.terms } : {}) })),
      ours: forcesHere().filter(f => f.side === side && placed(f)).map(ours), seen: seenNow.map(report), last };
  }
  // What one player sees of the map: his named men (uids) and the forces they are with, nothing of
  // anyone else's. -> {map, day, date, time, men: [{uid, name, dead, force, health, purse}], forces:
  // [{id, name, side, order, where, fit, men, fatigue, route, log}]}, or null with no map yet.
  function seatView(uids, side = null){            // side: the side he commands (every force of it), else the forces his men are with
    restore();
    const all = readNamed(), purses = readPurses(), sum = marchSummary();
    const mine = uids.filter(u => all[u]).map(u => [u, all[u]]);
    const here = new Set(side ? (sum?.forces || []).filter(f => f.side === side).map(f => f.id)
      : mine.filter(([, n]) => !n.dead && n.map === S.mapId && n.force !== null && n.force !== undefined).map(([, n]) => n.force));
    const men = mine.map(([uid, n]) => {
      const f = n.map === S.mapId ? byId(n.force) : null, p = n.pid ? purses[n.pid] : null;
      const shown = (n.health ? n.health.cases : []).filter(c => c.inc === 0 && c.step > 0);
      const health = shown.map(c => `${c.d === "wound" ? "wounds" : dzShort(c.d)}, ${DZ.steps[c.step]}`).join("; ") || "well";
      return { uid, name: n.name, dead: !!n.dead, force: f?.name || null, health: n.dead ? "dead" : health, purse: p ? moneyQ(purseLeft(p), p.era, p.region) : null };
    });
    if (!sum) return { map: null, men, forces: [] };
    const forces = sum.forces.filter(f => here.has(f.id)).map(f => {
      const o = orderChoices(f.id), full = byId(f.id);
      const cv = councilView(f.id);
      const council = cv?.started ? { due: cv.evening, needs: cv.needs, roles: cv.roles.map(r => ({ name: r.name, who: r.who, decides: r.decides, say: r.say, due: r.due, mine: uids.includes(r.uid) })) } : null;
      return { ...f, route: o?.led ? `with ${o.led}` : (o?.route || []).join(" → "), log: (full.log || []).slice(0, 6), council };
    });
    return { map: sum.map, day: sum.day, date: sum.date, time: sum.time, men, forces };
  }
  function restColumn(sel){                     // the whole column stops for the day: its night's rest now, and it waits for the clock to reach the next morning
    const f = leaderOf(sel);
    if (f.day > clockNow().day){ S.msg = `${colName(f)} is already resting until ${dateText(f.day, true)}.`; return }
    columnOf(f).forEach(endDay);
    if (f.waypoints.length) replan(f);
    f.order = "halt";
    S.msg = `${colName(f)} stops for the day and rests; it is ready again ${dateText(f.day, true)}, ${clock(0, f.day)}.`;
  }
  function setOrder(f, order){                   // a column's orders are its leader's
    const L = leaderOf(f);
    if (order === "march" && !(L.path && L.index < L.path.length - 1)){ L.order = "halt"; S.msg = `${colName(L)} has no route: click the map to give it one.`; return }
    L.order = order;
    S.msg = order === "march" ? `${colName(L)} will march on its route as the clock moves on.` : `${colName(L)} halts where it is.`;
  }

  const hexDist = hexDistance;
  const campHere = f => (f.camp && sameHex(f.camp.hex, f.pos) ? f.camp : null);
  // Time to make this camp now. A force already camped here does not pay the set-up hours
  // again when it changes to another kind (the site, fires and watch are done), and cannot
  // make the same kind twice.
  function campCost(sel, kind){                 // a column makes one camp: all its men dig, any tools serve
    const f = leaderOf(sel), r = campHours(curMap(), f.pos, kind, colMen(f), colType(f), colTools(f), colDiggers(f)), old = campHere(f);
    if (r.error) return r;
    if (old && old.kind === kind) return { error: "already has one here", same: true };
    let hours = r.hours;
    if (old && old.kind !== "bivouac") hours = Math.max(0, hours - WK.camps[kind].hours);
    return { ...r, hours, change: !!old };
  }
  function makeCamp(sel, kind){
    const f = leaderOf(sel), col = columnOf(f), r = campCost(f, kind);
    if (r.error){ S.msg = `${colName(f)} cannot make a ${WK.camps[kind].name.toLowerCase()} here: it ${r.error}.`; return }
    const refused = kind === "quartered" && !r.same ? billetCheck(f) : null;
    if (refused){ S.msg = `${colName(f)} cannot take quarters: ${refused}.`; f.log.unshift(`${dateText(f.day, true)}: ${refused}.`); return }
    const ev = WK.evening_hours, came = { day: f.day, used: f.used };
    if (f.used >= hpdOf(f.day) + ev - 1e-9) col.forEach(endDay);
    const d0 = f.day, u0 = f.used;
    let left = r.hours;
    while (f.used + left > hpdOf(f.day) + ev + 1e-9){ left -= hpdOf(f.day) + ev - f.used; col.forEach(endDay) }
    const from = r.change && campHere(f).from ? campHere(f).from : came;   // when it got here and began camping
    const rate = Math.max(1, colDiggers(f)) * WK.work_share;   // the fit men dig: for how far along the works are at any time
    f.used += left; f.camp = { kind, hex: f.pos.slice(), from, start: { day: d0, used: u0 }, labour: r.labour, rate, setup: Math.max(0, r.hours - r.labour / rate) };
    let what = "made a " + WK.camps[kind].name.toLowerCase();
    if (kind === "quartered") what = "took quarters";
    else if (r.change) what = "changed its camp to a " + WK.camps[kind].name.toLowerCase();
    const lab = r.labour ? ", " + Math.round(r.labour) + " man-hours" : "";
    const until = f.day === d0 ? clock(f.used, f.day) : `${dateText(f.day, true)}, ${clock(f.used, f.day)}`;
    f.log.unshift(`${dateText(d0, true)}, ${clock(u0, d0)} to ${until}: ${what} at ${where(f.pos)} (${fmtH(r.hours)}${lab}).`);
    for (const o of col.slice(1)){              // one camp for the column
      Object.assign(o, { camp: { ...f.camp }, day: f.day, used: f.used });
      o.log.unshift(`${dateText(d0, true)}, ${clock(u0, d0)} to ${until}: camps with ${f.name} (${WK.camps[kind].name.toLowerCase()}).`);
    }
    S.msg = "";
  }
  function campOption(f, k, cur){
    const r = campCost(f, k);
    let note = " · " + fmtH(r.hours);
    if (r.same) note = " (made)";
    else if (r.error) note = " (not here)";
    return `<option value="${k}" ${k === cur ? "selected" : ""}>${esc(WK.camps[k].name)}${note}</option>`;
  }
  function timberText(c, r){                      // where a camp's works get their timber, if they need any
    if (!(c.works || []).some(w => (WK.edge_works[w] || WK.hex_works[w]).haul)) return "";
    return r.woods ? ", timber to hand" : ", timber hauled from afar";
  }
  function campText(sel, kind){
    const f = leaderOf(sel), c = WK.camps[kind], r = campCost(f, kind);
    if (r.same) return `${f.name} already has a ${c.name.toLowerCase()} here.`;
    if (r.error) return `${c.desc} Not here: it ${r.error}.`;
    const done = campDone(f.day, f.used, r.hours, hpdList(f.day));
    const until = done.day === f.day ? "" : ` (done ${dateText(done.day, true)}, ${clock(done.used, done.day)})`;
    const fit = colDiggers(f), men = colMen(f) === fit ? `${fit} men` : `${colMen(f)} men (${fit} fit to dig)`;
    return `${c.desc} ${men}: ${fmtH(r.hours)}${until}`
      + (r.labour ? `, ${Math.round(r.labour)} man-hours for a ${Math.round(r.perimeter)} m perimeter${timberText(c, r)}` : "") + ".";
  }
  const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  function byId(id){ return forcesHere().find(o => o.id === id) }

  return { SIDE_NAMES, sidesAround, sideToward, cameFrom, nearWoods, campPerimeter, campHours, KEY, S, save, restore, baseMap, curMap, sameHex, forcesHere, newForce, selForce, sides, MONTHS, WEEKDAYS, win, hpdOf, hpdList, clock, dateText, wxState, dayWeather, regroundFrom, rerollDay, setDay, groundOf, knownGround, healthOf, fitOf, horsesOf, horsePct, speedOf, loadEraOf, loadOrder, forceBands, loadPct, loadOptions, marchedKm, loadTire, blisters, packsLost, groundText, wxLine, localTongues, speaksLocal, tongueNames, interpHere, forageTongue, foraged, USES, bestTalk, billetCheck, hostFeeds, huntNight, animalRow, wheelsToday, fodderNight, wayToday, amongNight, endDay, supOf, waterHere, supplyNight, depotHere, trainHere, refillForce, rationCost, buyRations, supplyHtml, BED_TERRAIN, fedByArmy, keepLedger, keepWants, keepMan, keepNight, keepText, forceEra, eventsOn, hungryNow, conditionsOf, eventsNight, contactSuggested, contactOf, contactName, campNight, courtMartial, chooserOf, choiceView, answerChoice, peopled, localsPlace, standingAt, localsHere, localsMod, moveLocals, namedAccidents, dzName, dzShort, tallyText, nightHardness, nightHard, healthNight, NAMED_KEY, readNamed, writeNamed, namedWith, hasWagons, riskGround, sweptOff, fordMan, fordAt, fordsCrossed, strainNight, hasCases, kitNight, mendDay, awayNight, xpNight, drillWeek, clothedCtx, namedNight, namedEnd, namedDay, namedWeek, ableNow, nursesNow, bestSkill, rollerFor, councilForces, councilView, councilRole, councilRollBy, councilStanding, councilHeld, namedLine, weekFactorsFor, healthWeekFor, fmtH, placeAt, where, refusal, leaderOf, columnOf, colType, colSpeed, colMen, colTools, colFit, colDiggers, colName, colRefusal, joinOptions, joinColumn, leaveColumn, replan, addWaypoint, noMarchText, NIGHT, nightHoursOf, dayEnd, isNight, nightWay, march, followLeader, CLOCK_STEP, CLOCK_LEAST, nextTick, atOrAfter, busy, waitUntil, clockNow, marching, pairKey, meetings, nightFalls, tickClock, marchAll, newMeetings, marchLogs, anyAtWork, passNight, clockStep, runClock, moveClock, setOrder, hexDist, campHere, campCost, makeCamp, campOption, campText, esc, byId, restColumn, marchStep, orderText, marchSummary, campStatus, planFor, fightOptions, nearFields, surpriseFor, rollSurprise, sendFightTo, sendField, battleTime, fieldSupplies, applyFieldResult, fightsOnOffer, sendFightFor, takeBattle, orderChoices, routeText, giveOrder, seatView, hexChoice, mapChoices, setMap, sightOf, airUp, deviceKm, sightings, fortresses, siegeState, siegeNight, walledOff, termsChance, summon, noQuarterIn, sortie, buryDead, deadNow, hygieneOf, fireMine, countermine, stormWon, callOffSack, sacking, noteSightings, fogView, roll100, setCommander, stanceOf, command, seenFoes, CMD, commanderFight, commanderFightSaved, commandView };
}

if (typeof module !== "undefined") module.exports = makeTravelDay;   // Node (the tests); the page has no `module`

"""Camp events by contact state on the travel map, in a headless browser, served as the site is.

    python3 tools/campaign/campevents.py

On the Albuera map (a Peninsula map): a force far from the enemy is out of contact, within an enemy
force's day's march near contact, within the outposts' reach or In the line in contact; the GM's
Contact box overrides the map and its Auto option names the map's suggestion. Out of contact a
camp event comes only once a week; near and in contact each night. Rows that name the Peninsula
come up on its maps and never on another horse-and-musket map (Lundy's Lane). A court-martial on a
force of named men tries one of them; flogged, his back goes on his wound track. The people of a
village stand to each side (an Allied force among friends at Albuera), camp events move them, and
rows that need a standing come only at it. Needs Python's
playwright with Chromium and a built site. Exits non-zero on any failure.
"""
import sys
from playwright.sync_api import sync_playwright
from harness import check, failures, serve

BASE, server = serve()
SEL_MAP = "#sel-map"

PENINSULA_ONLY = """() => DATA.events.eras.horse_musket.camp.out.rows.filter(r => (r.wars || []).includes('peninsula')).map(r => r.text.replace(/\\.$/, ''))"""


def weeks(pg, n, state):
    """n rolls of the force's camp table in `state` (out: each a full week): the log lines they wrote."""
    return pg.evaluate("""([n, state]) => {
      const f = selForce(); f.events = true; f.contact = state; f.log = [];
      for (let i = 0; i < n; i++){ if (state === 'out') f.campWeek = (DATA.events.camp.week || 7) - 1; campNight(f) }
      return f.log }""", [n, state])


with sync_playwright() as p:
    br = p.chromium.launch()
    pg = br.new_page(viewport={"width": 1300, "height": 1000})
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("dialog", lambda d: d.accept())
    pg.goto(BASE + "travel.html"); pg.evaluate("() => localStorage.clear()"); pg.reload()
    pg.select_option(SEL_MAP, "albuera-1811")
    st = pg.evaluate("""() => { const fs = forcesHere().filter(f => Array.isArray(f.pos)), f = fs[0], e = fs.find(x => x.side !== f.side);
      const at = (pos) => { e.pos = pos; return contactSuggested(f) };
      const m = curMap(), far = [0, 0], here = f.pos.slice();
      f.pos = [Math.min(m.rows[0].length - 1, 40), Math.min(m.rows.length - 1, 30)];
      for (const x of fs) if (x.side !== f.side) x.pos = [0, 0];   // every enemy force far off, then one brought nearer
      const out = { far: at([0, 0]), kmFar: hexDist(f.pos, [0, 0]) * m.hex_km };
      out.near = at([f.pos[0] - 10, f.pos[1]]); out.touch = at([f.pos[0] - 1, f.pos[1]]);
      e.pos = [0, 0]; f.inLine = true; out.line = contactSuggested(f); f.inLine = false;
      S.sel[S.mapId] = f.id; return out }""")
    check(st["far"] == "out", f"far from the enemy ({st['kmFar']:.0f} km): out of contact ({st['far']})")
    check(st["near"] == "near", f"an enemy force within its day's march: near contact ({st['near']})")
    check(st["touch"] == "in", f"the enemy within the outposts' reach: in contact ({st['touch']})")
    check(st["line"] == "in", f"In the line: in contact ({st['line']})")

    pg.evaluate("() => render()")
    auto = pg.evaluate("() => document.querySelector('#sel-contact option').textContent")
    check(auto.startswith("Auto (now: ") and "out of contact" in auto, f"the Contact box's Auto names the map's suggestion: {auto}")
    pg.select_option("#sel-contact", "near")
    check(pg.evaluate("() => selForce().contact") == "near" and pg.evaluate("() => contactOf(selForce())") == "near", "the GM sets the force near contact")
    pg.select_option("#sel-contact", "")
    check(pg.evaluate("() => selForce().contact") is None, "Auto clears the GM's setting")

    once = pg.evaluate("""() => { const f = selForce(); f.events = true; f.contact = 'out'; f.campWeek = 0; f.log = [];
      for (let i = 0; i < 6; i++) campNight(f); return { week: f.campWeek, log: f.log.length } }""")
    check(once["week"] == 6 and once["log"] == 0, f"out of contact, six nights roll nothing ({once})")

    lines = weeks(pg, 300, "out")
    rolled = [x for x in lines if ": out of contact: " in x]
    check(len(rolled) > 100 and not any(": near contact: " in x or ": in contact: " in x for x in lines), f"out of contact, a roll a week: {len(rolled)} events in 300 weeks")
    pen = pg.evaluate(PENINSULA_ONLY)
    seen = [t for t in pen if any(t in x for x in lines)]
    check(seen, f"on a Peninsula map its own rows come up ({len(seen)} of {len(pen)} seen)")
    for state in ("near", "in"):
        ls = weeks(pg, 400, state)   # about 30 expected near (10% a night, less the rows that need other people), 40 in
        check(12 < len(ls) < 160, f"{state} contact, a chance each night: {len(ls)} events in 400 nights")

    # A court-martial on a force of three named men: the accused is always one of them; flogged, his
    # back goes on his wound track and the log says so.
    cm = pg.evaluate("""() => { const f = selForce(); f.men = 3; f.log = []; f.health = newHealth();
      const all = {}; for (const k of [1, 2, 3]) all['t' + k] = { name: 'Rifleman ' + k, map: S.mapId, force: f.id };
      localStorage.setItem(NAMED_KEY, JSON.stringify(all));
      const backs = [], own = [];
      for (let i = 0; i < 40; i++){                // each trial on whole men: the backs counted, then healed
        courtMartial(f, 'horse_musket');
        if (f.choice?.kind === 'plea') answerChoice(f, 'stand');   // the sentence stands: the flogging carried out
        const after = readNamed();
        for (const n of Object.values(after)){ backs.push(...(n.health?.cases || []).filter(c => c.flogged)); own.push(...(n.log || [])); n.health = newHealth(); n.log = [] }
        localStorage.setItem(NAMED_KEY, JSON.stringify(after));
      }
      return { log: f.log, backs, own } }""")
    tried = [x for x in cm["log"] if "tried for" in x and "flogged," not in x]   # each trial once: its sentence, or confined
    check(len(tried) == 40 and all("Rifleman" in x for x in tried), f"every trial falls on one of the three named men ({len(tried)} trials)")
    flogged = [x for x in cm["log"] if "tried for" in x and "flogged," in x]
    check(len(cm["backs"]) == len(flogged) > 0, f"each named man flogged has his back on the wound track ({len(cm['backs'])} backs, {len(flogged)} floggings)")
    check(any("lashes" in x for x in cm["own"]), "a flogged man's own log records it")
    check(any("confined" in x for x in tried), "some trials end without a flogging")
    # The locals: an Allied force at a Peninsula village is among friends (+10 to billets and
    # foraging); a camp event moves them; rows that need a standing come only at it.
    loc = pg.evaluate("""() => { const f = forcesHere().find(x => x.side === 'Allies'); S.sel[S.mapId] = f.id;
      const v = baseMap().places.find(p => p.kind === 'village'); f.pos = v.hex.slice(); f.log = []; f.events = true; f.contact = 'out';
      const first = { place: localsPlace(f)?.name, standing: localsHere(f), mod: localsMod(f) };
      moveLocals(f, -1); moveLocals(f, -1);
      const after = { standing: localsHere(f), mod: localsMod(f), log: f.log.slice(), france: standingAt(v, 'France') };
      const c = clockNow(), day0 = c.day, mend = DATA.events.locals.mend_days, mended = [];
      for (const k of [mend - 1, mend, 2 * mend, 5 * mend]){ c.day = day0 + k; mended.push(standingAt(v, 'Allies')) }
      moveLocals(f, -1); const again = [localsHere(f)]; c.day += mend; again.push(localsHere(f)); c.day = day0;
      after.mended = mended; after.again = again; after.franceLater = standingAt(v, 'France');
      const rows = DATA.events.eras.horse_musket.camp.out.rows, text = t => rows.find(r => r.text.startsWith(t)).text.replace(/[.]$/, '');
      const seen = st => { f.log = []; for (let i = 0; i < 400; i++){ S.locals[S.mapId][v.name].Allies = st; f.campWeek = 6; campNight(f) } return f.log.join(' | ') };   // held at st each week
      const hostile = seen('hostile'), good = seen('good');
      return { v: v.name, first, after, hostileHasHosts: hostile.includes(text('Good hosts')), hostileHasBillet: hostile.includes(text('Trouble at a billet')),
               goodHasHosts: good.includes(text('Good hosts')), goodHasBillet: good.includes(text('Trouble at a billet')) } }""")
    check(loc["first"]["place"] == loc["v"] and loc["first"]["standing"] == "good" and loc["first"]["mod"] == 10,
          f"an Allied force at {loc['v']} is among friends: good, +10 to billets and foraging ({loc['first']})")
    check(loc["after"]["standing"] == "hostile" and loc["after"]["mod"] == -10 and any("are now hostile toward Allies" in x for x in loc["after"]["log"]),
          f"two outrages turn the village hostile, -10, and the log says so ({loc['after']['standing']})")
    check(loc["after"]["france"] == "hostile", "the French were hostile there from the start, and stay so")
    check(loc["after"]["mended"] == ["hostile", "uneasy", "good", "good"], f"left alone, the village comes a step back toward good each 28 days (mend_days), and stops there ({loc['after']['mended']})")
    check(loc["after"]["again"] == ["uneasy", "good"], f"a new outrage moves it from where time left it, and time mends that too ({loc['after']['again']})")
    check(not loc["hostileHasHosts"] and loc["hostileHasBillet"], "among hostile people: billet trouble, never good hosts")
    check(loc["goodHasHosts"] and not loc["goodHasBillet"], f"among friends: good hosts, never billet trouble ({loc['goodHasHosts']}, {loc['goodHasBillet']})")
    # Choices: the pay-sergeant's £31 on a force of three named men, its chooser the man of best
    # Command; lending is closed to an empty purse and open to a full one; looking away costs a man
    # and the pay; a choice left open a night takes its default; the clock stops on one; a plea
    # before a flogging; a force the commander moves takes the default without asking.
    ch = pg.evaluate("""() => { const f = selForce(); f.men = 20; f.log = []; f.choice = null; f.unpaid = false; f.health = newHealth();
      const all = {}; for (const k of [1, 2, 3]) all['c' + k] = { name: 'Sergeant ' + k, map: S.mapId, force: f.id, pid: 'p' + k, skills: { command: 10 * k, persuade: 90 } };
      localStorage.setItem(NAMED_KEY, JSON.stringify(all)); localStorage.setItem('gravewounds-purses', '{}');
      const ask = () => { f.choice = { kind: 'row', era: 'horse_musket', id: 'paysergeant', text: 'The pay-sergeant...', day: f.day } };
      ask(); const poor = choiceView(f);
      localStorage.setItem('gravewounds-purses', JSON.stringify({ p3: { name: 'Sergeant 3', era: 'horse_musket', region: 'british_pen', start: 1000, ledger: [] } }));
      const rich = choiceView(f);
      const men0 = f.men; answerChoice(f, 'look'); const look = { men: men0 - f.men, unpaid: f.unpaid, open: !!f.choice, log: f.log[0] };
      ask(); f.choice.day = f.day - 1; f.contact = 'out'; f.campWeek = 0; campNight(f); const skipped = { open: !!f.choice, log: f.log.find(x => x.includes('look away')) };
      ask(); answerChoice(f, 'lend'); const left = JSON.parse(localStorage.getItem('gravewounds-purses')).p3; const lend = { left: 1000 + left.ledger.reduce((a, e) => a + e.days, 0), log: f.log.find(x => x.includes('lend him')) };
      ask(); const c = clockNow(); const said = nightFalls(c); c.day -= 1;
      return { poor, rich, look, skipped, lend, said, who: poor.who } }""")
    check(ch["who"] == "Sergeant 3", f"the chooser is the named man of best Command ({ch['who']})")
    lend_poor = next(o for o in ch["poor"]["options"] if o["id"] == "lend")
    lend_rich = next(o for o in ch["rich"]["options"] if o["id"] == "lend")
    check(lend_poor["why"] and not lend_rich["why"], f"lending £31 is closed to an empty purse and open to 1,000 Days ({lend_poor['why']})")
    check(ch["look"]["men"] == 1 and ch["look"]["unpaid"] and not ch["look"]["open"], f"looking away: a man gone, the pay lost, the choice closed ({ch['look']['log']})")
    check(not ch["skipped"]["open"] and ch["skipped"]["log"], "a choice left open a night takes its default")
    check(ch["lend"]["left"] in (380, 1000) and ch["lend"]["log"], f"lending takes 620 Days, given back if he repays ({ch['lend']['left']} left)")
    check(any("must choose" in x for x in ch["said"]), f"the clock stops on a choice: {ch['said']}")
    plea = pg.evaluate("""() => { const f = selForce(); f.choice = null; f.log = [];
      let tries = 0; while (!f.choice && tries++ < 200){ courtMartial(f, 'horse_musket'); for (const n of Object.values(readNamed())) n.health = newHealth() }
      const offered = f.choice?.kind, sentenced = f.choice?.trial.sentenced, given = f.choice?.trial.given;
      const all = readNamed(), acc = f.choice?.accused;   // talkers: the accused best of all, then c2; the plea is never his own
      for (const [uid, n] of Object.entries(all)) n.skills = { ...(n.skills || {}), persuade: uid === acc ? 99 : uid === (acc === 'c2' ? 'c1' : 'c2') ? 80 : 5 };
      localStorage.setItem(NAMED_KEY, JSON.stringify(all));
      const talker = all[acc === 'c2' ? 'c1' : 'c2'].name;
      answerChoice(f, 'plead');
      return { offered, sentenced, given, talker, accused: acc ? all[acc].name : null, log: f.log.slice(0, 3) } }""")
    check(plea["offered"] == "plea", f"a flogging sentence offers the plea ({plea['offered']})")
    check(any("plead for him" in x and "Persuade" in x for x in plea["log"]) and any("lashes" in x for x in plea["log"]), f"the plea is rolled, then the flogging carried out: {plea['log'][:2]}")
    check(any(f"{plea['talker']} speaks for him (Persuade 60" in x for x in plea["log"]) or (plea["accused"] is None and any("Persuade 60" in x for x in plea["log"])),
          f"the best talker with the force pleads, never the accused ({plea['accused']}): {plea['log'][:1]}")
    ai = pg.evaluate("""() => { const f = selForce(); f.choice = null; f.log = []; (S.cmd[S.mapId] ||= {})[f.side] = 'hold';
      for (let i = 0; i < 60; i++) courtMartial(f, 'horse_musket');
      const out = { open: !!f.choice, flogged: f.log.filter(x => x.includes('flogged,')).length }; delete S.cmd[S.mapId][f.side]; return out }""")
    check(not ai["open"] and ai["flogged"] > 0, f"a force the commander moves is never asked: sentences carried out ({ai['flogged']} floggings)")
    pg.select_option(SEL_MAP, "lundys-lane-1814")
    pg.evaluate("() => { const f = forcesHere()[0]; S.sel[S.mapId] = f.id }")
    other = weeks(pg, 400, "out")
    check(other and not any(t in x for t in pen for x in other), f"on another horse-and-musket map the Peninsula's rows never come ({len(other)} events)")
    pg.select_option(SEL_MAP, "towton-1461")
    pg.evaluate("() => { const f = forcesHere()[0]; S.sel[S.mapId] = f.id }")
    med = weeks(pg, 400, "out")
    tag = pg.evaluate("""() => { const rows = DATA.events.eras.medieval.camp.out.rows, t = w => rows.filter(r => (r.wars || []).some(x => x.startsWith(w))).map(r => r.text.replace(/[.]$/, ''));
      return { roses: t('roses'), henry: t('henry_v'), wars: DATA.map_wars['towton-1461'] } }""")
    check(any(t in x for t in tag["roses"] for x in med) and not any(t in x for t in tag["henry"] for x in med),
          f"on Towton ({tag['wars']}) the medieval camp table brings the Roses' rows, never Normandy's ({len(med)} events)")
    pg.select_option(SEL_MAP, "bull-run-1861")
    acw = pg.evaluate("""() => { const f = forcesHere()[0]; S.sel[S.mapId] = f.id; f.men = 3; f.log = []; f.choice = null;
      const all = {}; for (const k of [1, 2, 3]) all['u' + k] = { name: 'Private ' + k, map: S.mapId, force: f.id, pid: 'pu' + k, skills: { command: 10 * k } };
      localStorage.setItem(NAMED_KEY, JSON.stringify(all));
      for (let i = 0; i < 40; i++) courtMartial(f, 'civil_war');
      const logs = Object.keys(all).map(k => ((readXp()['p' + k] || {}).stressLog || []).filter(x => x.source === 'punished').length);
      return { log: f.log.filter(x => x.includes('tried for')), open: !!f.choice, punished: logs.reduce((a, b) => a + b, 0) } }""")
    check(len(acw["log"]) == 40 and not any("flogged" in x or "lashes" in x for x in acw["log"]) and not acw["open"],
          f"a Civil War court never flogs and asks for no plea: {acw['log'][:1]}")
    check(acw["punished"] > 0, f"its harsher punishments give the man the Strain of being punished ({acw['punished']} times in 40 trials)")
    pg.select_option(SEL_MAP, "mons-1914")
    det = pg.evaluate("""() => { const f = forcesHere().find(x => x.side === forcesHere()[0].side); S.sel[S.mapId] = f.id; f.men = 3; f.log = []; f.choice = null;
      const all = {}; for (const k of [1, 2, 3]) all['w' + k] = { name: 'Private W' + k, map: S.mapId, force: f.id, pid: 'pw' + k, skills: { command: 10 * k } };
      localStorage.setItem(NAMED_KEY, JSON.stringify(all));
      for (let i = 0; i < 60; i++) courtMartial(f, 'wwi');
      const now = readNamed(), held = Object.values(now).filter(n => n.detained > clockNow().day);
      return { held: held.length, able: held.map(n => ableNow(n)), log: f.log.filter(x => x.includes('goes to detention')).slice(0, 1),
               ...(() => { f.log = []; for (let i = 0; i < 80; i++){ courtMartial(f, 'wwi'); const a = readNamed(); for (const n of Object.values(a)) delete n.detained; writeNamed(a) }   // the detained back each time, so all three stay to be tried
                 return { reduced: Object.values(readNamed()).reduce((a, n) => a + (n.reduce || 0), 0), rlog: f.log.filter(x => x.includes('is reduced a rank')).length } })() } }""")
    check(det["held"] > 0 and not any(det["able"]) and det["log"], f"on the Western Front, detention takes a named man off his force, unable until it ends ({det})")
    pg.evaluate("() => { const a = {}; localStorage.setItem(NAMED_KEY, JSON.stringify(a)); const f = forcesHere()[0]; S.sel[S.mapId] = f.id; f.men = 400 }")
    mons = weeks(pg, 600, "in")
    wx = pg.evaluate("() => weekFactorsFor(selForce(), null, 'fair')")
    inc = pg.evaluate("""() => { const n = c => { let k = 0; for (let i = 0; i < 3000; i++){ const r = evDay(DATA.events, DATA.disease, 'korea', 'foot', 10, 'march', roll100, null, c); if (r.incident?.text.startsWith('Bitter cold')) k++ } return k };
      return { mild: n(['hungry']), cold: n(['cold_wet']) } }""")
    check(inc["mild"] == 0 and inc["cold"] > 0, f"a march incident with if_weather comes only in its weather: Korea's frostbite ({inc})")
    check(mons and not any("trench foot" in x or "freezing night" in x for x in mons), f"Mons in August ({wx}): no trench foot or freezing nights in {len(mons)} events")
    check(det["reduced"] > 0 and 0 < det["rlog"] <= det["reduced"], f"and a reduction is kept on his record for the team builder ({det['reduced']} in the records, {det['rlog']} still in the force's log, which keeps only its latest lines)")
    check(not errors, f"no page errors {errors[:3]}")
    br.close()
server.shutdown()
print("all checks passed" if not failures else f"{len(failures)} check(s) failed")
sys.exit(1 if failures else 0)

"""Camp events by contact state on the travel map, in a headless browser, served as the site is.

    python3 tools/campaign/campevents.py

On the Albuera map (a Peninsula map): a force far from the enemy is out of contact, within an enemy
force's day's march near contact, within the outposts' reach or In the line in contact; the GM's
Contact box overrides the map and its Auto option names the map's suggestion. Out of contact a
camp event comes only once a week; near and in contact each night. Rows that name the Peninsula
come up on its maps and never on another horse-and-musket map (Lundy's Lane). A court-martial on a
force of named men tries one of them; flogged, his back goes on his wound track. Needs Python's
playwright with Chromium and a built site. Exits non-zero on any failure.
"""
import sys
from playwright.sync_api import sync_playwright
from harness import check, failures, serve

BASE, server = serve()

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
    pg.select_option("#sel-map", "albuera-1811")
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
    check(len(lines) > 100 and all(": out of contact: " in x for x in lines if "Nerve" not in x and "tried for" not in x), f"out of contact, a roll a week: {len(lines)} events in 300 weeks")
    pen = pg.evaluate(PENINSULA_ONLY)
    seen = [t for t in pen if any(t in x for x in lines)]
    check(seen, f"on a Peninsula map its own rows come up ({len(seen)} of {len(pen)} seen)")
    for state in ("near", "in"):
        ls = weeks(pg, 200, state)
        check(10 < len(ls) < 80, f"{state} contact, a chance each night: {len(ls)} events in 200 nights")

    # A court-martial on a force of three named men: the accused is always one of them; flogged, his
    # back goes on his wound track and the log says so.
    cm = pg.evaluate("""() => { const f = selForce(); f.men = 3; f.log = []; f.health = newHealth();
      const all = {}; for (const k of [1, 2, 3]) all['t' + k] = { name: 'Rifleman ' + k, map: S.mapId, force: f.id };
      localStorage.setItem(NAMED_KEY, JSON.stringify(all));
      const backs = [], own = [];
      for (let i = 0; i < 40; i++){                // each trial on whole men: the backs counted, then healed
        courtMartial(f, 'horse_musket');
        const after = readNamed();
        for (const n of Object.values(after)){ backs.push(...(n.health?.cases || []).filter(c => c.flogged)); own.push(...(n.log || [])); n.health = newHealth(); n.log = [] }
        localStorage.setItem(NAMED_KEY, JSON.stringify(after));
      }
      return { log: f.log, backs, own } }""")
    tried = [x for x in cm["log"] if "tried for" in x]
    check(len(tried) == 40 and all("Rifleman" in x for x in tried), f"every trial falls on one of the three named men ({len(tried)} trials)")
    flogged = [x for x in tried if "flogged," in x]
    check(len(cm["backs"]) == len(flogged) > 0, f"each named man flogged has his back on the wound track ({len(cm['backs'])} backs, {len(flogged)} floggings)")
    check(any("lashes" in x for x in cm["own"]), "a flogged man's own log records it")
    check(any("confined" in x for x in tried), "some trials end without a flogging")
    pg.select_option("#sel-map", "lundys-lane-1814")
    pg.evaluate("() => { const f = forcesHere()[0]; S.sel[S.mapId] = f.id }")
    other = weeks(pg, 400, "out")
    check(other and not any(t in x for t in pen for x in other), f"on another horse-and-musket map the Peninsula's rows never come ({len(other)} events)")
    check(not errors, f"no page errors {errors[:3]}")
    br.close()
server.shutdown()
print("all checks passed" if not failures else f"{len(failures)} check(s) failed")
sys.exit(1 if failures else 0)

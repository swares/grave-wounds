"""Events on the march and in camp (data/events.yaml): each night of the travel map, a force's
fit men each take the era's chances of deserting, straggling and being injured, its horses of
dying or going lame, and the force a chance of an incident, by what it did that day (camp,
march or withdraw). Deserters and stragglers come off its men; the injured join its wound track
(at the step the `injury` table gives, with a wound-fever day as any wound); lost horses are
reported. An incident is a d100 row of the era's table that may cost men or a step of fatigue.
The travel page (templates/events.js) repeats activity, era_of and day exactly, taking the dice
in the same order: each man's desertion roll, then straggling, then injury (with the injury's
step and fever day as each injury is found), then horses; then the incident chance, the row and
the men it costs."""
from __future__ import annotations

from .model import WEATHER, Data

ACTIVITIES = ("camp", "march", "withdraw")
KINDS = ("desert", "straggle", "injury", "horses")
HORSE_TYPES = ("mounted", "wagons")
MILLION = 1_000_000


def era_of(d: Data, period: str | None, force: dict) -> str | None:
    """The era whose events a force rolls: its own `era`, or its map's period's."""
    return force.get("era") or (d.events.get("periods") or {}).get(period or "")


def activity(marched: float, withdrawing: bool) -> str:
    """What the force did that day: withdraw (the GM's tick), march (it marched at all) or camp."""
    return "withdraw" if withdrawing else ("march" if marched > 0 else "camp")


def _d1e6(rng) -> int:
    """1 to 1,000,000 from three d100 (rng() gives 1-100)."""
    return (rng() - 1) * 10000 + (rng() - 1) * 100 + rng()


def _pick(lo: int, hi: int, rng) -> int:
    return lo + (rng() - 1) % (hi - lo + 1)


def _threshold(rate: float) -> int:
    return int(rate * MILLION + 0.5)


def injury_case(d: Data, rng) -> dict:
    """An injured man's case on the wound track: his step on d100 (events.yaml injury), and his
    wound-fever day as any wound's (disease.yaml wounds.fever_after)."""
    roll = rng()
    step_name = next(r["step"] for r in d.events["injury"] if roll <= r["to"])
    lo, hi = d.disease["wounds"]["fever_after"]
    return {"d": "wound", "inc": 0, "step": d.disease["steps"].index(step_name), "peak": 0, "shown": 0, "chronic": False,
            "inf": "low", "fever": _pick(lo, hi, rng), "injury": True}


def rate(d: Data, era: str, kind: str, act: str, conditions=()) -> float:
    """A chance per man per day: the era's for this activity, times the largest multiplier among
    the force's conditions (events.yaml conditions: hungry, unpaid; they do not stack, since a
    starving army is seldom paid), never above 1."""
    r = (d.events["eras"][era]["rates"].get(kind) or {}).get(act, 0)
    C = d.events.get("conditions") or {}
    return min(1.0, r * max([C.get(c, {}).get(kind, 1) for c in conditions] + [1]))


def horse_march_pct(d: Data, ftype: str, men: int, horses: int | None) -> int:
    """% of its speed a mounted force or wagon train keeps with `horses` left for its `men`
    (events.yaml horses_march: the lowest band it falls under); 100 with enough, or for others."""
    bands = (d.events.get("horses_march") or {}).get(ftype)
    if not bands or horses is None or men <= 0:
        return 100
    pct = 100
    for b in bands:
        if horses < b["below"] * men:
            pct = min(pct, b["pct"])
    return pct



def day(d: Data, era: str, ftype: str, men: int, act: str, rng, horses: int | None = None, conditions=()) -> dict:
    """One night's events for a force of `men` fit men of type `ftype`, after a day of `act`,
    with `horses` horses (None: one a man still with it) and the GM's `conditions` (with the weather
    factors that hold: an incident with `if_weather` comes only when one of them is named).
    -> {"desert", "straggle", "injury" (count), "cases" (their wound-track cases), "horses",
        "incident" (the row, or None), "incident_lost", "fatigue"}"""
    E = d.events["eras"][era]
    R = E["rates"]
    conditions = list(conditions)
    out = {"desert": 0, "straggle": 0, "injury": 0, "cases": [], "horses": 0, "incident": None, "incident_lost": 0, "fatigue": 0}
    left = men
    for kind in ("desert", "straggle"):
        t = _threshold(rate(d, era, kind, act, conditions))
        n = 0
        if t:
            for _ in range(left):
                if _d1e6(rng) <= t:
                    n += 1
        out[kind] = n
        left -= n
    t = _threshold(rate(d, era, "injury", act, conditions))
    if t:
        for _ in range(left):
            if _d1e6(rng) <= t:
                out["injury"] += 1
                out["cases"].append(injury_case(d, rng))
    if ftype in HORSE_TYPES and "horses" in R:
        t = _threshold(rate(d, era, "horses", act, conditions))
        if t:
            for _ in range(left if horses is None else max(0, horses)):
                if _d1e6(rng) <= t:
                    out["horses"] += 1
    left -= out["injury"]
    if E.get("incident") and rng() <= E["incident"]:
        roll = rng()
        row = next(r for r in E["incidents"] if roll <= r["to"])
        fits = (not row.get("types") or ftype in row["types"]) and men >= row.get("min_men", 0) and men <= row.get("max_men", 10 ** 9)
        if fits and (not row.get("if_weather") or set(row["if_weather"]) & set(conditions)):
            out["incident"] = row
            if row.get("lose"):
                out["incident_lost"] = min(max(0, left), _pick(row["lose"][0], row["lose"][1], rng))
            out["fatigue"] = row.get("fatigue", 0)
    return out


def day_text(r: dict) -> list[str]:
    """The night's events in words, for the force's log."""
    bits = []
    for kind, word in (("desert", "deserted"), ("straggle", "fell out and were lost"), ("injury", "injured")):
        if r[kind]:
            bits.append(f"{r[kind]} {word.replace('were', 'was') if r[kind] == 1 else word}")
    if r["horses"]:
        bits.append(f"{r['horses']} horse{'s' if r['horses'] != 1 else ''} lost")
    if r["incident"] and not r["incident"].get("quiet"):
        bits.append(r["incident"]["text"].rstrip(".") + (f" ({r['incident_lost']} lost)" if r["incident_lost"] else ""))
    return bits


STATES = ("out", "near", "in")


def wars_of(d: Data, map_id: str | None) -> list:
    """The service wars a map belongs to: each war (data/service) one of whose actions is fought on
    it (`field`); two when both sides' wars are kept (Towton, Bull Run)."""
    if not map_id:
        return []
    return [wid for wid, W in sorted((d.service or {}).items())
            if any(a.get("field") == map_id for a in (W.get("actions") or {}).values())]


def camp(d: Data, era: str, state: str, ftype: str, men: int, rng, wars=(), standing: str | None = None, sure: bool = False,
         unpaid: bool | None = None, weather=None, when: str | None = None) -> dict:
    """One roll of the era's camp table for `state` (out, near or in contact), for a force of `men`
    fit men of type `ftype`, in `wars` (the service wars it is in: none known, empty), among people of
    `standing` (locals.steps; None: the default start), its pay in arrears or not (`unpaid`; None: not
    known, and a row's `if_unpaid` fits either way), its weather (`weather`: the disease track's factors
    that hold, cold_wet, warm, hot; None: not known, and a row's `if_weather` fits either way), its time
    of year (`when`: spring, summer, autumn or winter; None: not known, and a row's `if_when` fits). The caller rolls `out` once a week and
    `near` and `in` each day. Dice: the state's chance (none if `sure`: a season's draw), then the
    row, then the men it costs.
    -> {"row" (the row, or None), "lost", "fatigue"}"""
    out = {"row": None, "lost": 0, "fatigue": 0}
    T = ((d.events.get("eras") or {}).get(era) or {}).get("camp", {}).get(state)
    if not T or (not sure and rng() > T.get("chance", 0)):
        return out
    roll = rng()
    row = next(r for r in T["rows"] if roll <= r["to"])
    fits = ((not row.get("types") or ftype in row["types"]) and men >= row.get("min_men", 0) and men <= row.get("max_men", 10 ** 9)
            and (not row.get("wars") or any(w in row["wars"] for w in wars))
            and (not row.get("if_locals") or (standing or (d.events.get("locals") or {}).get("start")) in row["if_locals"])
            and ("if_unpaid" not in row or unpaid is None or bool(unpaid) == row["if_unpaid"])
            and (not row.get("if_weather") or weather is None or bool(set(row["if_weather"]) & set(weather)))
            and (not row.get("if_when") or when is None or when in row["if_when"]))
    if not fits:
        return out
    out["row"] = row
    if row.get("lose"):
        out["lost"] = min(max(0, men), _pick(row["lose"][0], row["lose"][1], rng))
    out["fatigue"] = row.get("fatigue", 0)
    return out


def camp_text(r: dict) -> str | None:
    """A camp roll in words for the force's log (None for nothing, or a quiet row)."""
    row = r["row"]
    if not row or row.get("quiet"):
        return None
    return row["text"].rstrip(".") + (f" ({r['lost']} lost)" if r["lost"] else "")


def _pick_wide(lo: int, hi: int, rng) -> int:
    """lo to hi on three d100 (1 to 1,000,000): for ranges wider than a d100."""
    return lo + (_d1e6(rng) - 1) % (hi - lo + 1)


def flog_case(d: Data, given: int, rng) -> dict:
    """A flogged man's back on the wound track: the first `flogging` band that holds `given` lashes
    gives its step and infection risk, with a wound-fever day as any wound's."""
    band = next((b for b in d.events["flogging"]["bands"] if given <= b["lashes"]), d.events["flogging"]["bands"][-1])
    lo, hi = d.disease["wounds"]["fever_after"]
    return {"d": "wound", "inc": 0, "step": d.disease["steps"].index(band["step"]), "peak": 0, "shown": 0, "chronic": False,
            "inf": band["inf"], "fever": _pick(lo, hi, rng), "flogged": True}


def trial(d: Data, era: str, men: int, named: int, rng) -> dict:
    """A regimental court-martial on one of a force's `men` fit men, the first `named` of them its named
    men (in their order). Dice: the accused, the offence, flogged or not, then if flogged the lashes
    sentenced, the share given (d100 %) and his back's fever day; if not, and the era lists
    `punishments`, a d100 for his punishment.
    -> {"who" (the accused's index among the named men, or None for another man), "offence",
        "flogged", "sentenced", "given", "case" (his back on the wound track, or None),
        "punishment" (the punishments row, or None)}"""
    out = {"who": None, "k": None, "offence": None, "flogged": False, "sentenced": 0, "given": 0, "case": None, "punishment": None}
    C = ((d.events.get("eras") or {}).get(era) or {}).get("court_martial")
    if not C or men <= 0:
        return out
    k = _pick_wide(1, men, rng)
    out["who"] = k - 1 if k <= named else None
    out["k"] = k - 1   # his place among all the men: past the named men, a follower or another man
    roll = rng()
    off = next(o for o in C["offences"] if roll <= o["to"])
    out["offence"] = off["name"]
    if rng() > C["flogged"]:
        if C.get("punishments"):
            roll = rng()
            out["punishment"] = next(x for x in C["punishments"] if roll <= x["to"])
        return out
    out["flogged"] = True
    out["sentenced"] = _pick_wide(off["lashes"][0], off["lashes"][1], rng)
    out["given"] = (out["sentenced"] * rng() + 50) // 100
    out["case"] = flog_case(d, out["given"], rng)
    return out


def trial_text(t: dict, who: str, era_cm: dict) -> str:
    """A trial in words: '<who>, tried for drunkenness: flogged, 120 of 200 lashes' or '... : confined, ...'."""
    if not t["flogged"]:
        return f"{who}, tried for {t['offence']}: {(t.get('punishment') or {}).get('text') or era_cm.get('otherwise', 'not flogged')}"
    return f"{who}, tried for {t['offence']}: flogged, {t['given']} of {t['sentenced']} lashes"


def locals_start(d: Data, map_id: str | None, side: str) -> str:
    """Where the people of a map's towns and villages start for a side: its figure, else the default."""
    L = d.events.get("locals") or {}
    return ((L.get("maps") or {}).get(map_id or "") or {}).get(side) or L.get("start", "uneasy")


def locals_move(d: Data, standing: str, step: int) -> str:
    """A standing moved `step` steps along locals.steps, held at the ends."""
    S = d.events["locals"]["steps"]
    return S[max(0, min(len(S) - 1, S.index(standing) + step))]


CHOICE_EFFECTS = ("text", "money", "rest", "stress", "lose", "unpaid", "hungry", "locals", "court_martial", "halve", "fatigue")


def _effects(x: dict) -> dict:
    """The effects of an option, a check's outcome or a roll's: only the effect keys."""
    return {k: x[k] for k in CHOICE_EFFECTS if k in x}


def resolve(d: Data, opt: dict, skill: int | None, rng) -> dict:
    """One option of a camp choice played out: its own effects; then its check (the chooser's `skill`
    against its difficulty, None for no one to make it: a failure) adds `success` or `failure`; then
    each of its `rolls` (d100 at or under `chance`) adds `yes` or `no`. Dice: the check's, then each
    roll's, in order. -> {"effects": [effects dicts, in order], "check": the check, or None}"""
    from .checks import check
    out = {"effects": [_effects(opt)], "check": None}
    c = opt.get("check")
    if c:
        roll = rng()
        k = check(d, skill or 0, c.get("diff", "ordinary"), roll) if skill is not None else {"target": 0, "roll": roll, "success": False, "critical": False, "fumble": False, "margin": None}
        out["check"] = k
        out["effects"].append(_effects(c.get("success" if k["success"] else "failure") or {}))
    for r in opt.get("rolls") or []:
        out["effects"].append(_effects(r.get("yes" if rng() <= r["chance"] else "no") or {}))
    return out


REDRAW_CAP = 20   # draws at most for one of a season's rows: one that does not fit is drawn again without counting against camp.season.redraws


def season(d: Data, era: str, state: str, men: int, named: int, rng, wars=(), unpaid: bool = False, draws: int | None = None,
           standing: str | None = None, weather=None, when: str | None = None) -> list[dict]:
    """A season of service's camp events: camp.season.draws[state] rows of the era's `state` table
    (out, near or in contact), no chance rolled, for a team of `men` (the first `named` its named men)
    on foot among people at the default standing, its pay in arrears or not (`unpaid`, carried through
    the draws as their rows pay it or leave it owed), `draws` rows if given (a state's rotation),
    among people of `standing` (None: the default start), moved by the rows as they come, in the
    season's `weather` (its factors) and time of year (`when`). A row the season already has, or one that does not fit it,
    is drawn again, up to camp.season.redraws times. A quiet row, or one that does not fit, gives nothing. A row's court-martial tries one of the men (trial); a row's choice is named, for the
    team builder to put to the team (resolve, when it is answered). Dice, draw by draw: the row and
    the men it costs (camp), then the trial's.
    -> [{"row", "lost", "trial" (or None), "choice" ({"id"}) or None}]"""
    n = ((d.events.get("camp") or {}).get("season") or {}).get("draws", {}).get(state, 0) if draws is None else draws
    out, redraws = [], ((d.events.get("camp") or {}).get("season") or {}).get("redraws", 0)
    for _ in range(n):
        again = 0
        for _ in range(REDRAW_CAP):
            r = camp(d, era, state, "foot", men, rng, wars, standing, sure=True, unpaid=unpaid, weather=weather, when=when)
            row = r["row"]
            if row and (row.get("quiet") or again >= redraws or all(o["row"] is not row for o in out)):
                break
            again += 1 if row else 0
        if not row or row.get("quiet"):
            continue
        unpaid = row.get("unpaid", unpaid)
        if row.get("locals"):
            standing = locals_move(d, standing or (d.events.get("locals") or {}).get("start", "uneasy"), row["locals"])
        out.append({"row": row, "lost": r["lost"], "trial": trial(d, era, men, named, rng) if row.get("court_martial") else None,
                    "choice": {"id": row["choice"]} if row.get("choice") else None})
    return out


def halve(d: Data, trial: dict, rng) -> dict:
    """A plea won: the lashes given halved (rounded down), his back on the wound track again for them."""
    t = dict(trial)
    t["given"] = trial["given"] // 2
    t["case"] = flog_case(d, t["given"], rng)
    return t

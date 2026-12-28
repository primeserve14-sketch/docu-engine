#!/usr/bin/env python3
"""Build word-exact ep01_timeline.json + sync_manifest.json directly from faster-whisper words_clean.json.
ZERO hardcoded trigger frames — raises loudly if any phrase is not matched!
"""
import json
import os
import re

FPS = 30
DATA_DIR = "my-docu-engine/src/episodes/ep01_bnpl_phantom_debt/data"
WORDS = json.load(open(os.path.join(DATA_DIR, "words_clean.json"), encoding="utf-8"))["words"]
DURATION_SEC = 596.036
TOTAL_FRAMES = int(round(DURATION_SEC * FPS))


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9$£€%]+", "", s.lower()).strip()


def find_sec(phrase: str, occ: int = 1, after_sec: float = 0.0) -> float:
    toks = [norm(x) for x in phrase.split() if norm(x)]
    hits = 0
    for i in range(len(WORDS) - len(toks) + 1):
        if WORDS[i]["start"] < after_sec:
            continue
        ok = True
        for j, tk in enumerate(toks):
            if norm(WORDS[i + j]["word"]) != tk:
                ok = False
                break
        if ok:
            hits += 1
            if hits == occ:
                return float(WORDS[i]["start"])
    raise ValueError(f"Phrase NOT FOUND: {phrase!r} (occ={occ}, after={after_sec})")


def fr(sec: float) -> int:
    return max(0, min(TOTAL_FRAMES - 1, int(round(sec * FPS))))


# Track every visual trigger in sync_manifest.json for strict qa_gate.py verification
triggers = []


def trig(tid: str, phrase: str, occ: int = 1, after_sec: float = 0.0) -> int:
    ws = find_sec(phrase, occ=occ, after_sec=after_sec)
    f = fr(ws)
    triggers.append({
        "id": tid,
        "query": phrase,
        "occurrence": occ,
        "wordStartMs": int(round(ws * 1000)),
        "visualStartMs": int(round((f / FPS) * 1000)),
        "driftMs": int(round((f / FPS) * 1000)) - int(round(ws * 1000)),
    })
    return f


# Exact scene start timestamps derived strictly from Whisper speech
s_starts = [
    ("s01_hook", 0.0),
    ("s02_punch_eggs", find_sec("Think about how wild")),
    ("s03_npr_abby", find_sec("A few years ago")),
    ("s04_grocery_doubled", find_sec("According to LendingTree's")),
    ("s05_who_is_tapping", find_sec("And before you assume")),
    ("s06_inflation_squeeze", find_sec("Why? Because grocery")),
    ("s07_pain_of_paying", find_sec("Except there is a quiet")),
    ("s08_stacking_calendar", find_sec("Buy Now Pay Later surgically")),
    ("s09_overspend_bars", find_sec("Every single slice")),
    ("s10_pymnts_stacking", find_sec("And the moment those")),
    ("s11_late_payments_trend", find_sec("Even across the board")),
    ("s12_no_late_fees", find_sec("Most people assume")),
    ("s13_two_pipes", find_sec("The real money machine")),
    ("s14_apr_trap", find_sec("And pipe number 2")),
    ("s15_phantom_punch", find_sec("Now zoom out")),
    ("s16_ny_fed_19t", find_sec("In the third quarter")),
    ("s17_credit_blindspot", find_sec("With Buy Now Pay")),
    ("s18_150b_global", find_sec("Industry estimates put")),
    ("s19_uk_fca_ruling", find_sec("On July 15th")),
    ("s20_fca_before_after", find_sec("From July 15th onward")),
    ("s21_fair_balance", find_sec("Now, to be completely fair")),
    ("s22_lendingtree_reasons", find_sec("In fact, LendingTree's")),
    ("s23_villain_guardrails", find_sec("So the real villain")),
    ("s24_outro_full", find_sec("Because a $25 button")),
]

scenes = []
for idx, (sid, st) in enumerate(s_starts):
    end = s_starts[idx + 1][1] if idx + 1 < len(s_starts) else DURATION_SEC
    scenes.append({
        "id": sid,
        "fromFrame": fr(st),
        "toFrame": TOTAL_FRAMES if idx + 1 == len(s_starts) else fr(end),
        "fromSec": round(st, 3),
        "toSec": round(end, 3),
    })

# Exact sub-beat trigger frames (every single trigger bound to real spoken word!)
T = {
    # S01 Hook
    "s01_split": trig("s01_split", "split your $100"),
    "s01_25": trig("s01_25", "$25", occ=1),
    "s01_zero": trig("s01_zero", "Zero interest"),
    "s01_taps": trig("s01_taps", "2 taps"),
    # S02 Punchline
    "s02_eggs": trig("s02_eggs", "eat those eggs"),
    "s02_weeks": trig("s02_weeks", "6 weeks"),
    # S03 NPR Abby
    "s03_npr": trig("s03_npr", "NPR talked"),
    "s03_insane": trig("s03_insane", "financing her groceries"),
    "s03_alone": trig("s03_alone", "nowhere near alone"),
    # S04 Grocery Doubled
    "s04_29": trig("s04_29", "29%"),
    "s04_14": trig("s04_14", "14%"),
    "s04_doubled": trig("s04_doubled", "more than doubled"),
    # S05 Who Is Tapping
    "s05_genz": trig("s05_genz", "38%"),
    "s05_parents": trig("s05_parents", "34%"),
    "s05_100k": trig("s05_100k", "33%", occ=1),
    # S06 Inflation
    "s06_33": trig("s06_33", "jumped 33%"),
    "s06_oxygen": trig("s06_oxygen", "feels like oxygen"),
    # S07 Pain of Paying
    "s07_pain": trig("s07_pain", "pain of paying"),
    "s07_3000": trig("s07_3000", "$3,000"),
    "s07_brake": trig("s07_brake", "built-in brake pedal"),
    # S08 Stacking Calendar
    "s08_klarna": trig("s08_klarna", "Klarna"),
    "s08_affirm": trig("s08_affirm", "Affirm"),
    "s08_afterpay": trig("s08_afterpay", "Afterpay"),
    "s08_paypal": trig("s08_paypal", "PayPal"),
    # S09 Overspend
    "s09_68": trig("s09_68", "68%"),
    "s09_83": trig("s09_83", "83%"),
    "s09_75": trig("s09_75", "75%"),
    # S10 PYMNTS Stacking
    "s10_63": trig("s10_63", "63%"),
    "s10_3plus": trig("s10_3plus", "3 or more"),
    "s10_pymnts": trig("s10_pymnts", "PYMNTS"),
    "s10_89": trig("s10_89", "89%"),
    # S11 Late Payments Trend
    "s11_47": trig("s11_47", "47%"),
    "s11_41": trig("s11_41", "41%"),
    "s11_34": trig("s11_34", "34%", after_sec=185.0),
    "s11_half": trig("s11_half", "Almost half"),
    # S12 No Late Fees
    "s12_91": trig("s12_91", "91%"),
    # S13 Two Pipes (NO premature reveal of Pipe 2!)
    "s13_pipe1": trig("s13_pipe1", "Pipe number 1"),
    "s13_2pct": trig("s13_2pct", "2 or 3%"),
    "s13_6pct": trig("s13_6pct", "6%"),
    "s13_comm": trig("s13_comm", "sales commission"),
    # S14 APR Trap
    "s14_pipe2": trig("s14_pipe2", "pipe number 2"),
    "s14_longer": trig("s14_longer", "Longer Monthly Financing"),
    "s14_36": trig("s14_36", "36%"),
    "s14_avg": trig("s14_avg", "average American credit card"),
    # S15 Phantom Debt Punchline
    "s15_phantom": trig("s15_phantom", "Phantom Debt"),
    # S16 NY Fed 19.1T
    "s16_19t": trig("s16_19t", "$19.1"),
    "s16_5t": trig("s16_5t", "5 trillion"),
    # S17 Blindspot
    "s17_2000": trig("s17_2000", "$2,000"),
    "s17_600": trig("s17_600", "$600 a month"),
    # S18 $150B & Global Cities
    "s18_150b": trig("s18_150b", "$150 billion"),
    "s18_london": trig("s18_london", "London or Toronto"),
    "s18_toronto": trig("s18_toronto", "Toronto thinking"),
    "s18_aus": trig("s18_aus", "Australia"),
    "s18_uk": trig("s18_uk", "United Kingdom", occ=1),
    # S19 UK FCA Ruling
    "s19_fca": trig("s19_fca", "Financial Conduct Authority"),
    "s19_loophole": trig("s19_loophole", "legal loophole"),
    "s19_refund": trig("s19_refund", "refund shield"),
    # S20 Before/After July 15
    "s20_shut": trig("s20_shut", "slammed shut"),
    "s20_afford": trig("s20_afford", "afford the repayments"),
    "s20_ombuds": trig("s20_ombuds", "ombudsman"),
    "s20_sec75": trig("s20_sec75", "Section 75"),
    # S21 Fair Balance
    "s21_wash": trig("s21_wash", "washing machine"),
    "s21_22": trig("s21_22", "22%"),
    "s21_beat": trig("s21_beat", "beat the bank"),
    # S22 LendingTree Reasons
    "s22_11": trig("s22_11", "11%"),
    "s22_effortless": trig("s22_effortless", "effortless to tap"),
    "s22_predict": trig("s22_predict", "predictable"),
    # S23 3 Guardrails
    "s23_villain": trig("s23_villain", "frictionless stacking"),
    "s23_g1": trig("s23_g1", "First, never finance"),
    "s23_g2": trig("s23_g2", "Second, keep one"),
    "s23_g3": trig("s23_g3", "And third, before"),
    # S24 Outro, Ep 2 Bridge, Rewatch Loop & Comment CTA
    "s24_borrows": trig("s24_borrows", "borrows calm"),
    "s24_500k": trig("s24_500k", "$500,000"),
    "s24_rewatch": trig("s24_rewatch", "Wait, before you click"),
    "s24_comment": trig("s24_comment", "Drop a comment"),
    "s24_sub": trig("s24_sub", "hit subscribe"),
}

# Caption suppression ranges (ONLY during full-screen KineticPunchline takeovers!)
suppress_ranges = [
    {"fromFrame": scenes[1]["fromFrame"], "toFrame": scenes[1]["toFrame"]},      # s02_punch_eggs
    {"fromFrame": scenes[14]["fromFrame"], "toFrame": scenes[14]["toFrame"]},    # s15_phantom_punch
    {"fromFrame": scenes[23]["fromFrame"], "toFrame": T["s24_500k"] - 12},       # s24 opening punchline
]

# 5 balanced restart-safe chunk ranges matching exact scene boundaries
chunk_defs = [
    ("c1", 0, 5),     # s01..s05
    ("c2", 5, 11),    # s06..s11
    ("c3", 11, 18),   # s12..s18
    ("c4", 18, 23),   # s19..s23
    ("c5", 23, 24),   # s24
]
chunks = []
for cid, a, b in chunk_defs:
    f0 = scenes[a]["fromFrame"]
    f1 = scenes[b - 1]["toFrame"]
    chunks.append({"id": cid, "fromFrame": f0, "toFrame": f1, "durationInFrames": f1 - f0})

timeline = {
    "fps": FPS,
    "durationSec": DURATION_SEC,
    "totalFrames": TOTAL_FRAMES,
    "scenes": scenes,
    "triggers": T,
    "suppressRanges": suppress_ranges,
    "chunks": chunks,
}
json.dump(timeline, open(os.path.join(DATA_DIR, "ep01_timeline.json"), "w", encoding="utf-8"), indent=2)
json.dump({"maxAllowedDriftMs": 150, "triggers": triggers}, open(os.path.join(DATA_DIR, "sync_manifest.json"), "w", encoding="utf-8"), indent=2)

max_drift = max(abs(x["driftMs"]) for x in triggers)
print(f"TIMELINE_OK scenes={len(scenes)} triggers={len(triggers)} maxDriftMs={max_drift} totalFrames={TOTAL_FRAMES}")
for ch in chunks:
    print(f"  {ch['id']}: f{ch['fromFrame']}..f{ch['toFrame']} ({ch['durationInFrames']} fr = {ch['durationInFrames']/FPS:.1f}s)")
for s in scenes:
    print(f"  {s['id']:24s} {s['fromSec']:6.2f}s -> {s['toSec']:6.2f}s ({s['toSec']-s['fromSec']:5.1f}s)")

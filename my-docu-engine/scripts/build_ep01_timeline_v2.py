#!/usr/bin/env python3
"""Build word-exact ep01_timeline_v2.json + sync_manifest_v2.json + shifted .srt
directly from words_v2.json + chapter_breaks.json (603.788s, 4 Netflix chapter breaks).
ZERO hardcoded trigger frames — raises loudly if any phrase is missing!
"""
import json
import os
import re

FPS = 30
DATA_DIR = "my-docu-engine/src/episodes/ep01_bnpl_phantom_debt/data"
OUT_DIR = "my-docu-engine/out/episodes/ep01_bnpl_phantom_debt"
WORDS = json.load(open(os.path.join(DATA_DIR, "words_v2.json"), encoding="utf-8"))["words"]
BREAKS_META = json.load(open(os.path.join(DATA_DIR, "chapter_breaks.json"), encoding="utf-8"))
BREAKS = {b["id"]: b for b in BREAKS_META["breaks"]}
DURATION_SEC = float(BREAKS_META["newDurationSec"])
TOTAL_FRAMES = int(round(DURATION_SEC * FPS))


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9$£€%]+", "", s.lower()).strip()


def find_sec(phrase: str, occ: int = 1, after_sec: float = 0.0) -> float:
    toks = [norm(x) for x in phrase.split() if norm(x)]
    hits = 0
    for i in range(len(WORDS) - len(toks) + 1):
        if WORDS[i]["start"] < after_sec:
            continue
        if all(norm(WORDS[i + j]["word"]) == toks[j] for j in range(len(toks))):
            hits += 1
            if hits == occ:
                return float(WORDS[i]["start"])
    raise ValueError(f"Phrase NOT FOUND: {phrase!r} (occ={occ}, after={after_sec})")


def fr(sec: float) -> int:
    return max(0, min(TOTAL_FRAMES - 1, int(round(sec * FPS))))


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


# Exact 31-segment sequence (including 4 Chapter Title Card breaks + 3 surgical splits!)
# Every single boundary is either an exact Whisper phrase start or an exact chapter_breaks.json boundary!
s_starts = [
    ("s01_hook", 0.0),
    ("s02_punch_eggs", find_sec("Think about how wild")),
    ("ch_part01", BREAKS["part01"]["startSec"]),
    ("s03_npr_abby", BREAKS["part01"]["endSec"]),
    ("s04_grocery_doubled", find_sec("According to LendingTree's")),
    ("s05_who_is_tapping", find_sec("And before you assume")),
    ("s06_inflation_squeeze", find_sec("Why? Because grocery")),
    ("s07_pain_of_paying", find_sec("Except there is a quiet")),
    ("s08_stacking_calendar", find_sec("Buy Now Pay Later surgically")),
    ("s09_overspend_bars", find_sec("Every single slice")),
    ("s10_pymnts_stacking", find_sec("And the moment those")),
    ("s11_late_payments_trend", find_sec("Even across the board")),
    ("ch_part02", BREAKS["part02"]["startSec"]),
    ("s12_no_late_fees", BREAKS["part02"]["endSec"]),
    ("s13_two_pipes", find_sec("The real money machine")),
    ("s14_apr_trap", find_sec("And pipe number 2")),
    ("ch_part03", BREAKS["part03"]["startSec"]),
    ("s15_phantom_punch", BREAKS["part03"]["endSec"]),
    ("s16_ny_fed_19t", find_sec("In the third quarter")),
    ("s16b_visible_checklist", find_sec("Banks can see your mortgage")),
    ("s17_credit_blindspot", find_sec("So on paper")),
    ("s18_150b_us", find_sec("Industry estimates put")),
    ("s18b_global_map", find_sec("if you're watching from London")),
    ("s19_uk_fca_ruling", find_sec("On July 15th")),
    ("s20_fca_before_after", find_sec("From July 15th onward")),
    ("ch_part04", BREAKS["part04"]["startSec"]),
    ("s21_fair_balance", BREAKS["part04"]["endSec"]),
    ("s22_lendingtree_reasons", find_sec("In fact, LendingTree's")),
    ("s23a_villain", find_sec("So the real villain")),
    ("s23b_guardrails", find_sec("First, never finance")),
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

scene_map = {s["id"]: s for s in scenes}

# Every single sub-beat trigger bound strictly to Whisper words_v2.json!
T = {
    # S01 Hook (Cold Open — Fix #1)
    "s01_split": trig("s01_split", "split your $100"),
    "s01_25": trig("s01_25", "$25", occ=1),
    "s01_zero": trig("s01_zero", "Zero interest"),
    "s01_taps": trig("s01_taps", "2 taps"),
    # S02 Punchline
    "s02_eggs": trig("s02_eggs", "eat those eggs"),
    "s02_weeks": trig("s02_weeks", "6 weeks"),
    # S03 NPR Abby (Fix #2)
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
    # S10 Stacking Shatter + PYMNTS (Fix #3)
    "s10_slices": trig("s10_slices", "tiny slices"),
    "s10_shatters": trig("s10_shatters", "illusion shatters"),
    "s10_63": trig("s10_63", "63%"),
    "s10_3plus": trig("s10_3plus", "3 or more"),
    "s10_pymnts": trig("s10_pymnts", "PYMNTS"),
    "s10_89": trig("s10_89", "89%"),
    # S11 Late Payments Trend -> Part 02 pivot (Fix #4)
    "s11_47": trig("s11_47", "47%"),
    "s11_41": trig("s11_41", "41%"),
    "s11_34": trig("s11_34", "34%", after_sec=185.0),
    "s11_half": trig("s11_half", "Almost half"),
    # S12 Late Fees Myth
    "s12_91": trig("s12_91", "91%"),
    # S13 Two Pipes w/ Mystery ? Card (Fix #5)
    "s13_pipe1": trig("s13_pipe1", "Pipe number 1"),
    "s13_2pct": trig("s13_2pct", "2 or 3%"),
    "s13_6pct": trig("s13_6pct", "6%"),
    "s13_comm": trig("s13_comm", "sales commission"),
    # S14 APR Trap
    "s14_pipe2": trig("s14_pipe2", "pipe number 2"),
    "s14_longer": trig("s14_longer", "Longer Monthly Financing"),
    "s14_36": trig("s14_36", "36%"),
    "s14_avg": trig("s14_avg", "average American credit card"),
    # S15 Phantom Debt Reveal (Fix #7 — zero naked eyebrow!)
    "s15_econ": trig("s15_econ", "Economists have an"),
    "s15_phantom": trig("s15_phantom", "Phantom Debt"),
    # S16 NY Fed 19.1T (Fix #8 — exits cleanly BEFORE "Banks can see")
    "s16_19t": trig("s16_19t", "$19.1"),
    "s16_5t": trig("s16_5t", "5 trillion"),
    # S16b Visible vs Invisible Loans Checklist (Fix #8)
    "s16b_mort": trig("s16b_mort", "your mortgage"),
    "s16b_car": trig("s16b_car", "car note"),
    "s16b_student": trig("s16b_student", "student loans"),
    "s16b_card": trig("s16b_card", "credit card balances"),
    "s16b_off": trig("s16b_off", "completely off traditional"),
    # S17 Blindspot
    "s17_2000": trig("s17_2000", "$2,000"),
    "s17_600": trig("s17_600", "$600 a month"),
    # S18 US $150B+ -> S18b Animated World Map Arc Sweep (Fix #9)
    "s18_150b": trig("s18_150b", "$150 billion"),
    "s18_london": trig("s18_london", "London or Toronto"),
    "s18_toronto": trig("s18_toronto", "Toronto thinking"),
    "s18_can": trig("s18_can", "Canada"),
    "s18_aus": trig("s18_aus", "Australia"),
    "s18_uk": trig("s18_uk", "United Kingdom", occ=1),
    # S19 UK FCA Ruling (Fix #10)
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
    # S23a Villain -> S23b 3 Guardrails (Fix #11 — zero overlap!)
    "s23_villain": trig("s23_villain", "frictionless stacking"),
    "s23_g1": trig("s23_g1", "First, never finance"),
    "s23_g2": trig("s23_g2", "Second, keep one"),
    "s23_g3": trig("s23_g3", "And third, before"),
    # S24 Outro, Ep 2 Bridge, Rewatch Loop & Comment CTA (Fix #12 & #13!)
    "s24_borrows": trig("s24_borrows", "borrows calm"),
    "s24_500k": trig("s24_500k", "$500,000"),
    "s24_rewatch": trig("s24_rewatch", "Wait, before you click"),
    "s24_hear": trig("s24_hear", "Now, I want to hear"),
    "s24_comment": trig("s24_comment", "Drop a comment"),
    "s24_sub": trig("s24_sub", "hit subscribe"),
}

# Caption suppression ranges: ONLY during 4 Chapter Title Cards + brief 1–2s kinetic hits!
# ZERO suppression during normal narration (Fix #6)!
suppress_ranges = [
    {"fromFrame": scene_map["ch_part01"]["fromFrame"], "toFrame": scene_map["ch_part01"]["toFrame"]},
    {"fromFrame": scene_map["ch_part02"]["fromFrame"], "toFrame": scene_map["ch_part02"]["toFrame"]},
    {"fromFrame": scene_map["ch_part03"]["fromFrame"], "toFrame": scene_map["ch_part03"]["toFrame"]},
    {"fromFrame": scene_map["ch_part04"]["fromFrame"], "toFrame": scene_map["ch_part04"]["toFrame"]},
    {"fromFrame": T["s15_phantom"] - 4, "toFrame": min(scene_map["s15_phantom_punch"]["toFrame"], T["s15_phantom"] + 42)},
    {"fromFrame": T["s24_borrows"] - 4, "toFrame": T["s24_borrows"] + 82},
]

# 8 balanced restart-safe render chunks (each ~65–90s = ~2.5–4 min on 4 CPUs!)
chunk_bounds = [
    ("c1", "s01_hook", "s05_who_is_tapping"),
    ("c2a", "s06_inflation_squeeze", "s08_stacking_calendar"),
    ("c2b", "s09_overspend_bars", "ch_part02"),
    ("c3a", "s12_no_late_fees", "s14_apr_trap"),
    ("c3b", "ch_part03", "s17_credit_blindspot"),
    ("c4a", "s18_150b_us", "ch_part04"),
    ("c4b", "s21_fair_balance", "s23b_guardrails"),
    ("c5", "s24_outro_full", "s24_outro_full"),
]
chunks = []
for cid, sa, sb in chunk_bounds:
    f0 = scene_map[sa]["fromFrame"]
    f1 = scene_map[sb]["toFrame"]
    chunks.append({"id": cid, "fromFrame": f0, "toFrame": f1, "durationInFrames": f1 - f0})

timeline = {
    "fps": FPS,
    "durationSec": DURATION_SEC,
    "totalFrames": TOTAL_FRAMES,
    "scenes": scenes,
    "triggers": T,
    "suppressRanges": suppress_ranges,
    "chapterBreaks": BREAKS_META["breaks"],
    "chunks": chunks,
}
json.dump(timeline, open(os.path.join(DATA_DIR, "ep01_timeline_v2.json"), "w", encoding="utf-8"), indent=2)
json.dump({"maxAllowedDriftMs": 100, "triggers": triggers}, open(os.path.join(DATA_DIR, "sync_manifest_v2.json"), "w", encoding="utf-8"), indent=2)

# Export shifted proofread SRT synced to ep01_vo_with_chapters.mp3!
def fmt_srt(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    hh, rem = divmod(ms, 3600000)
    mm, rem = divmod(rem, 60000)
    ss, mmm = divmod(rem, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{mmm:03d}"

srt_lines = []
buf = []
idx = 1
for i, w in enumerate(WORDS):
    buf.append(w)
    nxt = WORDS[i + 1] if i + 1 < len(WORDS) else None
    gap = nxt["start"] - w["end"] if nxt else 99
    if not nxt or len(buf) >= 6 or gap > 0.62 or re.search(r"[.?!—]$", w["word"]):
        txt = " ".join(x["word"] for x in buf)
        t0 = buf[0]["start"]
        t1 = buf[-1]["end"] + 0.12 if (not nxt or nxt["start"] - buf[-1]["end"] > 0.62) else nxt["start"]
        srt_lines.append(f"{idx}\n{fmt_srt(t0)} --> {fmt_srt(t1)}\n{txt}\n")
        idx += 1
        buf = []
os.makedirs(OUT_DIR, exist_ok=True)
with open(os.path.join(OUT_DIR, "ep01_bnpl_phantom_debt_v2_en.srt"), "w", encoding="utf-8") as f:
    f.write("\n".join(srt_lines))

max_drift = max(abs(x["driftMs"]) for x in triggers)
print(f"TIMELINE_V2_OK scenes={len(scenes)} triggers={len(triggers)} maxDriftMs={max_drift} totalFrames={TOTAL_FRAMES} ({DURATION_SEC:.2f}s) srtCues={idx-1}")
for ch in chunks:
    print(f"  {ch['id']:4s}: f{ch['fromFrame']:5d}..f{ch['toFrame']:5d} ({ch['durationInFrames']:4d} fr = {ch['durationInFrames']/FPS:5.1f}s)")

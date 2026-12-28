import asyncio, os, subprocess
import edge_tts

OUT_DIR = "public/episodes/ep01_bnpl_2min/audio"
os.makedirs(OUT_DIR, exist_ok=True)

SCRIPT = (
    "Right now, you can split a $100 grocery bill into four easy payments of $25. "
    "Zero interest. Zero stress. "
    "Wait — so how did one of these apps just make over a billion dollars in a single quarter? "
    "This used to be for furniture or a new laptop. Not anymore. "
    "According to a December 2026 LendingTree survey, 29% of buy now, pay later users have financed groceries — more than double from just two years ago. "
    "Even 33% of users earning $100,000 or more did it. "
    "Here's the problem. Those tiny payments feel invisible — until four of them hit your checking account in the same week. "
    "Nearly half of users, 47%, paid late in the past year. And 1 in 4 is juggling three or more loans at once. "
    "Worse, most of these loans don't show up clearly on traditional credit reports. "
    "Regulators call it phantom debt — over $150 billion sitting outside the normal system, stacked right on top of $1.28 trillion in American credit card debt. "
    "So how does zero interest print money? Two ways. "
    "First, stores pay a hefty cut just to put that button at checkout. "
    "Second, longer loans charge interest. "
    "Look at Q3 2026 filings: Klarna moved $36.1 billion, with 27% of revenue from interest. "
    "Affirm moved $14.4 billion — and 52% of its revenue came from interest, charging up to 36% APR. "
    "That's way above the 21.19% average U.S. credit card. "
    "And it's not just America. From New York to Toronto to London, checkout lending is everywhere. "
    "In fact, on July 15, 2026, the UK finally stepped in — forcing BNPL lenders under full financial regulation with strict affordability checks. "
    "How do you dodge the trap without swearing off credit forever? Three simple rules. "
    "Never finance things that disappear in a week, like groceries. "
    "Track every active installment in one single calendar. "
    "And always read the APR before clicking pay in four. "
    "Because that $25 button doesn't shrink the price tag — it just moves the pain into next month. "
    "The full ten-minute breakdown is coming next on the channel."
)

with open(os.path.join(OUT_DIR, "VO_SCRIPT.txt"), "w", encoding="utf-8") as f:
    f.write(SCRIPT + "\n")

VOICE = "en-US-AndrewNeural"
RATE = "+6%"
PITCH = "-1Hz"

async def main():
    raw_mp3 = os.path.join(OUT_DIR, "voiceover_raw.mp3")
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(SCRIPT, VOICE, rate=RATE, pitch=PITCH)
            await comm.save(raw_mp3)
            break
        except Exception as e:
            print(f"Retry {attempt+1}: {e}")
            await asyncio.sleep(1.5 * (attempt + 1))

    # Add 0.25s lead-in and 1.2s tail for clean documentary ending
    out_mp3 = os.path.join(OUT_DIR, "voiceover.mp3")
    subprocess.check_call([
        "ffmpeg", "-y", "-v", "error", "-i", raw_mp3,
        "-af", "adelay=250|250,apad=pad_dur=1.2",
        "-ar", "48000", "-ac", "2", "-b:a", "192k", out_mp3
    ])
    os.remove(raw_mp3)
    dur = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", out_mp3
    ], text=True).strip()
    print(f"VO_OK path={out_mp3} dur={float(dur):.2f}s words={len(SCRIPT.split())}")

asyncio.run(main())

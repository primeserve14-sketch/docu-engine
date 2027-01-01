#!/usr/bin/env python3
"""Coldframe Docs — Locked US/UK/Canada Peak Timetable Calculator (IST = UTC+05:30).

Given --start-date YYYY-MM-DD (Day 1), computes exact RFC 3339 UTC + IST timestamps
for the episode's 48-hour release cycle:
  - Day 1 @ 20:00 IST (14:30 UTC): YouTube Long Documentary
  - Day 1 @ 23:00 IST (17:30 UTC): YouTube Short #1 + Instagram Reel #1
  - Day 2 @ 18:30 IST (13:00 UTC): YouTube Short #2 + Instagram Reel #2
  - Day 2 @ 23:30 IST (18:00 UTC): YouTube Short #3 + Instagram Reel #3
  - Day 3 @ 20:00 IST (14:30 UTC): Next episode cycle start
"""
from __future__ import annotations

import argparse
import json
from datetime import date, datetime, time, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30), name="IST")

SLOTS = [
    ("long", "YouTube Long Documentary", 0, 20, 0),
    ("short_01", "YouTube Short #1 + Instagram Reel #1", 0, 23, 0),
    ("short_02", "YouTube Short #2 + Instagram Reel #2", 1, 18, 30),
    ("short_03", "YouTube Short #3 + Instagram Reel #3", 1, 23, 30),
]


def format_utc_rfc3339(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def format_ist_rfc3339(dt: datetime) -> str:
    return dt.astimezone(IST).strftime("%Y-%m-%dT%H:%M:%S+05:30")


def calculate_schedule(start_date_str: str) -> dict:
    try:
        start_day = date.fromisoformat(start_date_str)
    except ValueError as exc:
        raise ValueError(f"Invalid --start-date '{start_date_str}'. Expected YYYY-MM-DD.") from exc

    slots_out = {}
    for key, label, day_offset, hour, minute in SLOTS:
        d = start_day + timedelta(days=day_offset)
        dt_ist = datetime.combine(d, time(hour, minute), tzinfo=IST)
        dt_utc = dt_ist.astimezone(timezone.utc)
        slots_out[key] = {
            "label": label,
            "day": day_offset + 1,
            "ist": format_ist_rfc3339(dt_ist),
            "utc": format_utc_rfc3339(dt_utc),
            "ist_human": dt_ist.strftime("%Y-%m-%d %H:%M IST"),
            "utc_human": dt_utc.strftime("%Y-%m-%d %H:%M UTC"),
        }

    next_day = start_day + timedelta(days=2)
    next_ist = datetime.combine(next_day, time(20, 0), tzinfo=IST)
    next_utc = next_ist.astimezone(timezone.utc)

    return {
        "start_date": start_day.isoformat(),
        "timezone": "Asia/Kolkata (IST = UTC+05:30)",
        "slots": slots_out,
        "next_episode_cycle_start": {
            "day": 3,
            "ist": format_ist_rfc3339(next_ist),
            "utc": format_utc_rfc3339(next_utc),
            "ist_human": next_ist.strftime("%Y-%m-%d %H:%M IST"),
            "utc_human": next_utc.strftime("%Y-%m-%d %H:%M UTC"),
        },
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Compute Coldframe Docs 48-hour US/UK/CA peak release schedule.")
    ap.add_argument("--start-date", required=True, help="Day 1 date in YYYY-MM-DD format (IST)")
    ap.add_argument("--json", action="store_true", help="Print JSON output only")
    ap.add_argument("--write", help="Optional path to save computed schedule JSON")
    args = ap.parse_args()

    sched = calculate_schedule(args.start_date)

    if args.write:
        with open(args.write, "w", encoding="utf-8") as f:
            json.dump(sched, f, indent=2)

    if args.json:
        print(json.dumps(sched, indent=2))
        return

    print(f"Coldframe Docs 48-Hour Peak Schedule (Day 1 = {sched['start_date']}, IST = UTC+05:30)")
    print("-" * 78)
    for key, info in sched["slots"].items():
        print(f"  Day {info['day']} | {info['ist_human']}  ({info['utc']})  ->  {info['label']}")
    nxt = sched["next_episode_cycle_start"]
    print("-" * 78)
    print(f"  Next cycle (Day {nxt['day']}): {nxt['ist_human']}  ({nxt['utc']})")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Fetch high-resolution (>=1280px) Wikimedia Commons documentary proof photos
with strict license filtering (Public Domain / CC0 / CC-BY / CC-BY-SA only)
and auto-generate credits.json for on-screen and description attribution.

Usage:
  python3 scripts/fetch_wikimedia_proof.py "New York Stock Exchange facade" public/episodes/ep01/proof --limit 2
"""
import argparse
import json
import os
import re
import requests

API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "DocuEngineTier1/1.0 (https://github.com/primeserve14-sketch/docu-engine)"}
ALLOWED_LICENSE_RE = re.compile(r"(public domain|pd-|cc0|cc[- ]by)", re.I)


def strip_html(text: str) -> str:
    return re.sub(r"<[^>]+>", "", text or "").strip()


def fetch_query(query: str, out_dir: str, limit: int = 2, min_width: int = 1280) -> list[dict]:
    os.makedirs(out_dir, exist_ok=True)
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {query}",
        "gsrnamespace": 6,
        "gsrlimit": max(8, limit * 4),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
    }
    res = requests.get(API, params=params, headers=HEADERS, timeout=20)
    res.raise_for_status()
    pages = res.json().get("query", {}).get("pages", {})

    saved = []
    for pid, pdata in pages.items():
        if len(saved) >= limit:
            break
        info = (pdata.get("imageinfo") or [{}])[0]
        mime = info.get("mime", "")
        width = int(info.get("width", 0))
        height = int(info.get("height", 0))
        url = info.get("url", "")
        meta = info.get("extmetadata") or {}
        lic = strip_html(meta.get("LicenseShortName", {}).get("value", ""))
        artist = strip_html(meta.get("Artist", {}).get("value", "Unknown"))

        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        if width < min_width or height < 720:
            continue
        if not ALLOWED_LICENSE_RE.search(lic) or "non-commercial" in lic.lower() or "nc" in lic.lower().split("-"):
            continue

        ext = ".jpg" if mime == "image/jpeg" else ".png" if mime == "image/png" else ".webp"
        slug = re.sub(r"[^a-z0-9]+", "_", query.lower()).strip("_")[:28]
        fname = f"{slug}_{pid}{ext}"
        fpath = os.path.join(out_dir, fname)

        img = requests.get(url, headers=HEADERS, timeout=30)
        img.raise_for_status()
        with open(fpath, "wb") as f:
            f.write(img.content)

        entry = {
            "file": fname,
            "query": query,
            "title": pdata.get("title", ""),
            "width": width,
            "height": height,
            "license": lic,
            "author": artist[:120],
            "sourceUrl": info.get("descriptionurl", url),
            "onScreenCredit": "Source: Wikimedia Commons",
        }
        saved.append(entry)
        print(f"SAVED {fname} ({width}x{height}, {lic})")

    credits_path = os.path.join(out_dir, "credits.json")
    existing = json.load(open(credits_path, encoding="utf-8")) if os.path.exists(credits_path) else []
    existing.extend(saved)
    with open(credits_path, "w", encoding="utf-8") as f:
        json.dump(existing, f, ensure_ascii=False, indent=2)
    return saved


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("out_dir")
    ap.add_argument("--limit", type=int, default=2)
    ap.add_argument("--min-width", type=int, default=1280)
    args = ap.parse_args()
    items = fetch_query(args.query, args.out_dir, limit=args.limit, min_width=args.min_width)
    if not items:
        print("NO_MATCHING_LICENSED_IMAGES_FOUND")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Coldframe Docs — Layer 2: Mobile-Friendly Visual Preview Generator.

Builds `<epXX>/PREVIEW_BEFORE_UPLOAD.html` — a dark-editorial dashboard showing:
  - Top QA Critic Badge (PASS / FAIL / PENDING_RENDER + per-video metrics)
  - YouTube Long Preview Card (Thumbnail, Title, Education, IST & EST time,
    expandable full Description + Chapters, Tags, .srt status)
  - 3 YouTube Shorts + 3 Instagram Reels Preview Cards (Cover, Title/Caption,
    Hashtags, exact IST & EST publish time)
  - Embedded visual Contact Sheets for all 4 videos
"""
from __future__ import annotations

import argparse
import html
import json
import os
import re
from datetime import datetime, timedelta, timezone

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
IST = timezone(timedelta(hours=5, minutes=30), name="IST")
EST = timezone(timedelta(hours=-5), name="EST")


def resolve_path(rel_or_abs: str | None) -> str | None:
    if not rel_or_abs:
        return None
    if os.path.isabs(rel_or_abs):
        return rel_or_abs
    return os.path.normpath(os.path.join(REPO_ROOT, rel_or_abs))


def fmt_ist_est(utc_iso: str) -> str:
    if not utc_iso:
        return "Schedule not set yet (run with --start-date YYYY-MM-DD)"
    try:
        dt = datetime.fromisoformat(utc_iso.replace("Z", "+00:00")).astimezone(timezone.utc)
        return f"{dt.astimezone(IST).strftime('%b %d, %Y %H:%M IST')}  •  {dt.astimezone(EST).strftime('%b %d, %Y %I:%M %p EST')}"
    except ValueError:
        return utc_iso


def rel_from_ep(ep_dir: str, repo_rel: str | None) -> str | None:
    if not repo_rel:
        return None
    abs_p = resolve_path(repo_rel)
    if not abs_p or not os.path.isfile(abs_p):
        return None
    return os.path.relpath(abs_p, ep_dir).replace(os.sep, "/")


def load_desc_with_chapters(entry: dict) -> str:
    desc = str(entry.get("description", "")).strip()
    ch_rel = entry.get("chapters_path")
    if ch_rel:
        ch_abs = resolve_path(ch_rel)
        if ch_abs and os.path.isfile(ch_abs):
            with open(ch_abs, "r", encoding="utf-8") as f:
                ch_txt = f.read().strip()
            if ch_txt and "0:00" not in desc:
                desc += f"\n\nCHAPTERS:\n{ch_txt}"
    return desc


def extract_hashtags(text: str) -> list[str]:
    return re.findall(r"#[A-Za-z0-9_]+", text)


def badge_color(status: str) -> str:
    return {"PASS": "#16A34A", "FAIL": "#D9383A", "PENDING_RENDER": "#D8B26E"}.get(status, "#94A3B8")


def generate_preview(manifest_path: str, qa_report_path: str | None = None) -> str:
    abs_manifest = resolve_path(manifest_path)
    if not abs_manifest or not os.path.isfile(abs_manifest):
        raise FileNotFoundError(f"Manifest not found: {manifest_path}")
    ep_dir = os.path.dirname(abs_manifest)

    with open(abs_manifest, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    if qa_report_path is None:
        qa_report_path = os.path.join(ep_dir, "qa_report.json")
    qa = {}
    if os.path.isfile(qa_report_path):
        with open(qa_report_path, "r", encoding="utf-8") as f:
            qa = json.load(f)

    qa_by_key = {v["key"]: v for v in qa.get("videos", [])}
    overall = qa.get("overall_status", "PENDING_RENDER")
    bcol = badge_color(overall)
    ep = html.escape(str(manifest.get("episode", "epXX")).upper())
    series_title = html.escape(str(manifest.get("series_title", "")))

    yt_items = manifest.get("youtube", [])
    long_entry = next((x for x in yt_items if x.get("key") == "long"), {})
    short_entries = [x for x in yt_items if x.get("key") != "long"]
    reel_entries = manifest.get("instagram_reels", [])

    # Build metrics table rows
    metric_rows = []
    for v in qa.get("videos", []):
        st = v.get("status", "PENDING_RENDER")
        sc = badge_color(st)
        lufs = f"{v['integrated_lufs']:.1f}" if v.get("integrated_lufs") is not None else "—"
        tp = f"{v['true_peak_db']:.1f}" if v.get("true_peak_db") is not None else "—"
        dur = f"{v['duration_sec']:.1f}s" if v.get("duration_sec") is not None else "—"
        metric_rows.append(
            f"<tr><td>{html.escape(v['key'])}</td>"
            f"<td><span class='pill' style='background:{sc}22;color:{sc};border-color:{sc}'>{st}</span></td>"
            f"<td>{html.escape(v.get('resolution') or 'pending')}</td>"
            f"<td>{dur}</td><td>{lufs} LUFS</td><td>{tp} dBTP</td>"
            f"<td>{len(v.get('black_frames', []))}</td><td>{len(v.get('frozen_frames', []))}</td>"
            f"<td>{'✓' if v.get('srt_ready') else 'pending'}</td></tr>"
        )

    long_qa = qa_by_key.get("long", {})
    long_thumb = rel_from_ep(ep_dir, long_qa.get("thumbnail_or_cover") or long_entry.get("thumbnail_path"))
    long_thumb_html = (
        f"<img src='{html.escape(long_thumb)}' class='thumb-long' alt='YouTube Thumbnail'>"
        if long_thumb
        else "<div class='thumb-missing'>⚠ No custom thumbnail yet — add <code>ep02_thumbnail.png</code> before upload</div>"
    )
    long_desc = html.escape(load_desc_with_chapters(long_entry))
    long_tags = ", ".join(html.escape(t) for t in long_entry.get("tags", []))
    long_srt_ok = "✓ Ready" if long_qa.get("srt_ready") else "Pending render"

    # Build Shorts cards
    shorts_html = []
    for s in short_entries:
        sk = s.get("key", "")
        sq = qa_by_key.get(sk, {})
        cover = rel_from_ep(ep_dir, sq.get("thumbnail_or_cover"))
        cover_html = (
            f"<img src='{html.escape(cover)}' class='cover-vert' alt='{html.escape(sk)} cover'>"
            if cover
            else "<div class='cover-missing'>Cover extracted on render</div>"
        )
        tags_str = " ".join(f"<span class='tag'>{html.escape(h)}</span>" for h in extract_hashtags(s.get("description", "")))
        shorts_html.append(f"""
        <div class='sub-card'>
          {cover_html}
          <div class='meta'>
            <div class='kicker'>YOUTUBE {html.escape(sk.upper())}</div>
            <h4>{html.escape(s.get('title', ''))}</h4>
            <div class='time'>{html.escape(fmt_ist_est(s.get('publish_at_utc', '')))}</div>
            <p class='caption'>{html.escape(s.get('description', ''))}</p>
            <div class='tags'>{tags_str}</div>
          </div>
        </div>""")

    # Build Instagram Reels cards
    reels_html = []
    for idx, r in enumerate(reel_entries, start=1):
        slot = r.get("slot", f"short_{idx:02d}")
        sq = qa_by_key.get(slot, {})
        cover = rel_from_ep(ep_dir, sq.get("thumbnail_or_cover"))
        cover_html = (
            f"<img src='{html.escape(cover)}' class='cover-vert' alt='Reel {idx} cover'>"
            if cover
            else "<div class='cover-missing'>Cover extracted on render</div>"
        )
        hashtags = " ".join(f"<span class='tag'>{html.escape(h)}</span>" for h in extract_hashtags(r.get("caption", "")))
        reels_html.append(f"""
        <div class='sub-card'>
          {cover_html}
          <div class='meta'>
            <div class='kicker'>INSTAGRAM REEL #{idx}</div>
            <div class='time'>{html.escape(fmt_ist_est(r.get('publish_at_utc', '')))}</div>
            <p class='caption'>{html.escape(r.get('caption', ''))}</p>
            <div class='tags'>{hashtags}</div>
          </div>
        </div>""")

    # Contact Sheets section
    sheets_html = []
    for v in qa.get("videos", []):
        cs = v.get("contact_sheet") or {}
        cs_rel = rel_from_ep(ep_dir, cs.get("path")) if cs else None
        if cs_rel:
            sheets_html.append(
                f"<div class='sheet-card'><h4>{html.escape(v['key'].upper())} ({html.escape(str(cs.get('step_sec')))}s interval • {html.escape(str(cs.get('grid')))})</h4>"
                f"<img src='{html.escape(cs_rel)}' class='sheet-img' alt='{html.escape(v['key'])} contact sheet'></div>"
            )
        else:
            sheets_html.append(
                f"<div class='sheet-card missing'><h4>{html.escape(v['key'].upper())}</h4>"
                f"<p>Contact sheet generated automatically after MP4 render.</p></div>"
            )

    fail_box = ""
    if qa.get("fail_reasons"):
        items = "".join(f"<li>{html.escape(x)}</li>" for x in qa["fail_reasons"])
        fail_box = f"<div class='alert-fail'><strong>UPLOAD HARD-BLOCKED:</strong><ul>{items}</ul></div>"

    html_doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Coldframe Docs {ep} — Preview Before Upload</title>
<style>
  :root {{
    --bg:#0D131C; --card:#131C2A; --border:#27354A; --gold:#D8B26E;
    --red:#D9383A; --text:#F6F7FA; --muted:#94A3B8;
  }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; padding:18px; background:var(--bg); color:var(--text);
         font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; line-height:1.45; }}
  .wrap {{ max-width:1180px; margin:0 auto; }}
  header {{ display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center;
           gap:14px; padding:18px 22px; background:var(--card); border:1px solid var(--border);
           border-radius:16px; margin-bottom:20px; }}
  .brand {{ font-size:13px; letter-spacing:.24em; color:var(--gold); font-weight:700; }}
  h1 {{ margin:4px 0 0; font-size:22px; }}
  .badge {{ padding:8px 16px; border-radius:999px; font-weight:800; font-size:13px;
           letter-spacing:.12em; border:2px solid {bcol}; color:{bcol}; background:{bcol}22; }}
  .alert-fail {{ background:#D9383A22; border:1px solid var(--red); border-radius:12px;
                padding:14px 18px; margin-bottom:18px; }}
  section {{ background:var(--card); border:1px solid var(--border); border-radius:16px;
            padding:20px; margin-bottom:20px; }}
  h2 {{ margin:0 0 14px; font-size:16px; letter-spacing:.14em; color:var(--gold); text-transform:uppercase; }}
  .table-wrap {{ overflow-x:auto; }}
  table {{ width:100%; border-collapse:collapse; font-size:13px; }}
  th,td {{ padding:10px 8px; border-bottom:1px solid var(--border); text-align:left; white-space:nowrap; }}
  th {{ color:var(--muted); font-size:11px; letter-spacing:.1em; text-transform:uppercase; }}
  .pill {{ padding:3px 10px; border-radius:999px; font-size:11px; font-weight:700; border:1px solid; }}
  .long-grid {{ display:grid; grid-template-columns:1.1fr 1.2fr; gap:18px; align-items:start; }}
  @media(max-width:760px) {{ .long-grid {{ grid-template-columns:1fr; }} }}
  .thumb-long {{ width:100%; border-radius:12px; border:1px solid var(--border); }}
  .thumb-missing {{ aspect-ratio:16/9; display:flex; align-items:center; justify-content:center;
                   text-align:center; padding:18px; border:2px dashed var(--gold); border-radius:12px;
                   color:var(--gold); background:#070B12; font-size:14px; }}
  .kicker {{ font-size:11px; letter-spacing:.18em; color:var(--gold); font-weight:700; }}
  .time {{ font-size:12px; color:#EBCB8B; margin:6px 0 10px; font-weight:600; }}
  details {{ margin:12px 0; background:#090E16; border:1px solid var(--border); border-radius:10px; padding:10px 12px; }}
  summary {{ cursor:pointer; font-weight:700; color:var(--gold); }}
  pre {{ white-space:pre-wrap; font-family:inherit; font-size:13px; color:#D7E0EC; margin:10px 0 0; }}
  .card-grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:14px; }}
  .sub-card {{ background:#090E16; border:1px solid var(--border); border-radius:12px; overflow:hidden; display:flex; flex-direction:column; }}
  .cover-vert {{ width:100%; aspect-ratio:9/16; max-height:360px; object-fit:cover; }}
  .cover-missing {{ height:120px; display:flex; align-items:center; justify-content:center;
                   color:var(--muted); border-bottom:1px dashed var(--border); font-size:12px; }}
  .meta {{ padding:12px; }}
  .meta h4 {{ margin:4px 0; font-size:15px; }}
  .caption {{ font-size:13px; color:#CBD5E1; white-space:pre-line; margin:6px 0; }}
  .tags {{ display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }}
  .tag {{ font-size:11px; padding:3px 8px; border-radius:999px; background:#1B273A; color:var(--gold); }}
  .sheet-card {{ background:#090E16; border:1px solid var(--border); border-radius:12px; padding:12px; margin-bottom:12px; }}
  .sheet-card h4 {{ margin:0 0 8px; font-size:13px; color:var(--gold); letter-spacing:.08em; }}
  .sheet-card.missing p {{ color:var(--muted); font-size:13px; margin:0; }}
  .sheet-img {{ width:100%; border-radius:8px; }}
  footer {{ text-align:center; padding:18px; background:#090E16; border:1px solid var(--gold);
           border-radius:14px; color:#EBCB8B; font-size:13px; }}
  code {{ background:#1B273A; padding:2px 6px; border-radius:5px; color:#F6F7FA; }}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <div class="brand">COLDFRAME DOCS • {ep} PRE-UPLOAD APPROVAL</div>
      <h1>{series_title}</h1>
    </div>
    <div class="badge">QA CRITIC: {html.escape(overall)}</div>
  </header>

  {fail_box}

  <section>
    <h2>1. Automated QA Critic Summary</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Video</th><th>Status</th><th>Res</th><th>Dur</th><th>Loudness</th><th>Peak</th><th>Black</th><th>Freeze</th><th>SRT</th></tr></thead>
        <tbody>{''.join(metric_rows) or '<tr><td colspan="9">Run pre_upload_critic.py to populate metrics.</td></tr>'}</tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>2. YouTube Long Documentary Preview</h2>
    <div class="long-grid">
      <div>{long_thumb_html}</div>
      <div>
        <div class="kicker">CATEGORY: EDUCATION (27) • ENGLISH • SRT: {html.escape(long_srt_ok)}</div>
        <h3 style="margin:6px 0 4px;font-size:20px;">{html.escape(long_entry.get('title', ''))}</h3>
        <div class="time">{html.escape(fmt_ist_est(long_entry.get('publish_at_utc', '')))}</div>
        <details open><summary>Full Description &amp; Chapters</summary><pre>{long_desc}</pre></details>
        <div style="font-size:12px;color:var(--muted);"><strong>Tags:</strong> {long_tags}</div>
      </div>
    </div>
  </section>

  <section>
    <h2>3. YouTube Shorts Preview (3)</h2>
    <div class="card-grid">{''.join(shorts_html)}</div>
  </section>

  <section>
    <h2>4. Instagram Reels Preview (3)</h2>
    <div class="card-grid">{''.join(reels_html)}</div>
  </section>

  <section>
    <h2>5. Visual Contact Sheets (Scene-by-Scene Inspection)</h2>
    {''.join(sheets_html)}
  </section>

  <footer>
    <strong>HARD APPROVAL LOCK ACTIVE:</strong> No video uploads until you inspect this page and explicitly run:<br>
    <code>python3 tools/autopublish/run_episode_pipeline.py --ep {html.escape(str(manifest.get('episode', 'ep02')))} --start-date YYYY-MM-DD --upload-yt --queue-ig --approve</code>
  </footer>
</div>
</body>
</html>
"""
    out_path = os.path.join(ep_dir, "PREVIEW_BEFORE_UPLOAD.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html_doc)
    return out_path


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate mobile-friendly PREVIEW_BEFORE_UPLOAD.html.")
    ap.add_argument("--manifest", required=True, help="Path to epXX/publish_manifest.json")
    ap.add_argument("--qa-report", help="Optional override path to qa_report.json")
    ap.add_argument("--dry-run", action="store_true", help="Build preview cleanly allowing pending renders")
    args = ap.parse_args()

    out = generate_preview(args.manifest, qa_report_path=args.qa_report)
    print(f"PREVIEW_OK -> {os.path.relpath(out, REPO_ROOT)}")


if __name__ == "__main__":
    main()

# Coldframe Docs — Episode 1 v11 Cinema Final

- **Full CRF 18 Master (`181.18 MB`, `1920×1080 30fps`, `-14.0 LUFS`, `-1.6 dBFS`):**
  Split byte-for-byte into `.part00` and `.part01` to stay under GitHub's 100 MB single-file limit:
  ```bash
  cat ep01_bnpl_phantom_debt_1080p_v11_cinema_final.mp4.part00 ep01_bnpl_phantom_debt_1080p_v11_cinema_final.mp4.part01 > ep01_bnpl_phantom_debt_1080p_v11_cinema_final.mp4
  sha256sum -c SHA256SUMS.txt
  ```
- **Single-File 1080p Download (`ep01_bnpl_phantom_debt_1080p_v11_singlefile_1080p.mp4`):**
  Direct 1-tap `1920×1080 30fps` download with the exact same `-14.0 LUFS` audio master.
- **QA Artifacts:** `ep01_v11_qa_contact_sheet_3x5.png`, `qa/hero_01..07*.png`, `v11_qa_summary.json`, `v11_manifest.json`.

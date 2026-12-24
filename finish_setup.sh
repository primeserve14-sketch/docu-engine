#!/bin/bash
set -e

echo "1/4: Remotion project aur official skills bana raha hoon..."
npx create-video@latest --yes --blank my-docu-engine
cd my-docu-engine
npx -y skills@latest add remotion-dev/skills -y

echo "2/4: Pro Motion Graphics Skill (haidrrrry) install kar raha hoon..."
git clone https://github.com ./crs_tmp
mkdir -p .claude/skills .opencode/skills
cp -r ./crs_tmp/remotion-motion-graphics .claude/skills/
cp -r ./crs_tmp/remotion-motion-graphics .opencode/skills/
rm -rf ./crs_tmp

echo "3/4: OpenCode AI, Whisper aur Asset Downloader laga raha hoon..."
curl -fsSL https://opencode.ai | bash
export PATH="$HOME/.opencode/bin:$PATH"
echo 'export PATH="$HOME/.opencode/bin:$PATH"' >> ~/.bashrc
pip install -q requests openai-whisper

mkdir -p public/assets/audio public/assets/images public/assets/sfx

cat << 'PYEOF' > fetch_assets.py
import os, sys, requests

SAVE_DIR = "public/assets/images"
os.makedirs(SAVE_DIR, exist_ok=True)
HEADERS = {"User-Agent": "DocuEngineBot/1.0 (https://github.com)"}

def fetch(query, limit=2):
    url = "https://wikimedia.org"
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {query}",
        "gsrnamespace": 6,
        "gsrlimit": limit,
        "prop": "imageinfo",
        "iiprop": "url"
    }
    res = requests.get(url, params=params, headers=HEADERS).json()
    pages = res.get("query", {}).get("pages", {})
    for pid, pdata in pages.items():
        img_url = pdata.get("imageinfo", [{}])[0].get("url", "")
        ext = os.path.splitext(img_url)[1].lower()
        if ext in [".jpg", ".jpeg", ".png", ".webp"]:
            fname = f"{''.join(c if c.isalnum() else '_' for c in query[:20])}_{pid}{ext}"
            with open(os.path.join(SAVE_DIR, fname), "wb") as f:
                f.write(requests.get(img_url, headers=HEADERS).content)
            print("Saved:", fname)

if __name__ == "__main__":
    for q in sys.argv[1:]:
        fetch(q)
PYEOF

cat << 'MDEOF' > CLAUDE.md
# RULES FOR OPENCODE AGENT
- Always follow remotion-motion-graphics skill (spring physics, Ken Burns zoom, dark gradient background, film grain, vignette).
- Never use linear fades.
- Sync word-by-word captions from public/assets/audio/captions.json.
- Target Composition ID: TestShort (1080x1920, 30fps).
MDEOF

echo "4/4: Coldframe Cloud Renderer setup kar raha hoon..."
npx -y github:Razee4315/coldframe setup --public

echo "✅ 85% SETUP 100% COMPLETE!"

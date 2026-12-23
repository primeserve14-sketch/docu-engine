import os, sys, requests

SAVE_DIR = "public/assets/images"
os.makedirs(SAVE_DIR, exist_ok=True)
HEADERS = {"User-Agent": "DocuEngineBot/1.0 (https://github.com; ahmedsahab885@gmail.com) python-requests/2.32"}
API_URL = "https://en.wikipedia.org" + "/w/api.php"

def fetch(title):
    params = {"action": "query", "format": "json", "formatversion": 2, "titles": title, "prop": "pageimages", "piprop": "original"}
    res = requests.get(API_URL, params=params, headers=HEADERS).json()
    for page in res.get("query", {}).get("pages", []):
        img_url = page.get("original", {}).get("source", "").split("?")[0]
        if img_url:
            ext = os.path.splitext(img_url)[1].lower() or ".jpg"
            fname = f"{''.join(c if c.isalnum() else '_' for c in title[:20])}{ext}"
            with open(os.path.join(SAVE_DIR, fname), "wb") as f:
                f.write(requests.get(img_url, headers=HEADERS).content)
            print("✅ Saved:", fname)

if __name__ == "__main__":
    for t in sys.argv[1:]: fetch(t)

"""Generate site images with Google Gemini (free tier model by default). Key from GEMINI_API_KEY env.
Usage: python3 tools/gen_gemini.py [names...]   (writes img/<name>.jpg, overwriting)"""
import base64, json, os, pathlib, subprocess, sys, time, urllib.request, urllib.error

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from gen_images import IMAGES  # noqa: E402  (same prompt list; importing does not run the loop)

MODEL = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-2.5-flash-image")
KEY = os.environ["GEMINI_API_KEY"]
OUT = pathlib.Path(__file__).resolve().parent.parent / "img"
STYLE = (" Photorealistic, natural colours, high detail, editorial food and travel photography. "
         "Absolutely no text, letters, logos or watermarks anywhere in the image.")


def aspect(w, h):
    r = w / h
    return min(["16:9", "4:3", "1:1", "3:4", "4:5", "3:2", "2:3"],
               key=lambda a: abs(r - eval(a.replace(":", "/"))))


def gen(name, w, h, seed, prompt):
    body = {"contents": [{"parts": [{"text": prompt + STYLE}]}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspect(w, h)}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
    try:
        res = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e:
        print("FAIL", name, e.code, e.read().decode()[:300], flush=True); return False
    for part in res["candidates"][0]["content"]["parts"]:
        if "inlineData" in part:
            raw = OUT / f"{name}.png"
            raw.write_bytes(base64.b64decode(part["inlineData"]["data"]))
            dest = OUT / f"{name}.jpg"
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "84", "-Z", str(max(w, h)), str(raw), "--out", str(dest)], capture_output=True)
            raw.unlink()
            print("ok", name, aspect(w, h), dest.stat().st_size, flush=True)
            return True
    print("NOIMAGE", name, json.dumps(res)[:300], flush=True)
    return False


if __name__ == "__main__":
    only = set(sys.argv[1:])
    for spec in IMAGES:
        if only and spec[0] not in only:
            continue
        gen(*spec)
        time.sleep(4)

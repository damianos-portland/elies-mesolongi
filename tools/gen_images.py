"""Generate demo images via Pollinations (free, no key), sequentially, then crop the corner watermark."""
import pathlib, subprocess, time, urllib.parse, urllib.request, sys

OUT = pathlib.Path(__file__).resolve().parent.parent / "img"
OUT.mkdir(parents=True, exist_ok=True)
NEG = " Photorealistic, natural colors, no text, no letters, no watermark, no logo, no people's faces."
MAXD = 1024  # Pollinations caps the long side near 1024px
CROP = 0.06  # fraction of height removed at top and bottom (watermark sits bottom-right)

IMAGES = [
    ("hero", 1920, 1080, 11, "Cinematic wide photograph of an old olive grove at blue hour, gnarled silver-green olive trees in rows, a calm coastal lagoon glowing in the distance under a deep dusk sky, low mist, moody dark tones, western Greece."),
    ("bottle", 900, 1200, 23, "Studio product photograph of a single classic square Dorica olive oil bottle in dark green glass with a long neck and a gold screw cap and a plain cream label, standing on a dark slate stone, a fresh olive branch with green olives beside it, black background, soft rim light, elegant luxury food photography."),
    ("lagoon", 1600, 900, 5, "Wide photograph of a shallow Greek lagoon at sunset, traditional wooden stilt fishermen huts standing in the water, a few flamingos wading, golden pink sky reflected in still water, calm and serene."),
    ("olives", 1200, 1200, 8, "Close-up overhead photograph of dark purple Kalamon olives in brine inside an old wooden barrel, glistening, a few bay leaves and lemon slices, rustic, rich natural light."),
    ("harvest", 1400, 1000, 14, "Photograph of an olive harvest in November, green and purple olives falling onto a green net under an olive tree, wooden crate full of olives, hands in work gloves holding a small rake, soft morning light, documentary style."),
    ("gift", 1200, 1200, 31, "Product photograph of an elegant kraft paper gift box opened to show a dark green olive oil bottle, a small glass jar of dark olives and a small linen bag of sea salt, olive leaves, on a light linen tablecloth, natural daylight, premium Greek food gift."),
    ("tin", 900, 1200, 19, "Product photograph of a rectangular 5 liter metal olive oil tin can with a simple olive green and gold design without any writing, on a rustic wooden kitchen table, olive branch, warm window light."),
    ("pour", 1400, 1000, 3, "Macro photograph of fresh vivid green early harvest olive oil being poured from a bottle into a small white ceramic dish, slice of country bread beside it, golden backlight making the oil glow, shallow depth of field."),
]


def fetch(name, w, h, seed, prompt):
    dest = OUT / f"{name}.jpg"
    if dest.exists():
        print("skip", name); return
    k = MAXD / max(w, h)
    rw, rh = int(w * k), int(h * k / (1 - 2 * CROP))
    url = ("https://image.pollinations.ai/prompt/" + urllib.parse.quote(prompt + NEG)
           + f"?width={rw}&height={rh}&model=flux&nologo=true&seed={seed}")
    for attempt in range(7):
        try:
            urllib.request.urlretrieve(url, dest)
            break
        except Exception as e:
            print("retry", name, e, flush=True); time.sleep(40 + 30 * attempt)
    else:
        print("GAVE UP", name, flush=True); dest.unlink(missing_ok=True); return
    info = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(dest)], capture_output=True, text=True).stdout
    aw = int(info.split("pixelWidth:")[1].split()[0]); ah = int(info.split("pixelHeight:")[1].split()[0])
    nh = int(ah * (1 - 2 * CROP))
    subprocess.run(["sips", "--cropToHeightWidth", str(nh), str(aw), str(dest)], capture_output=True)
    print("ok", name, dest.stat().st_size, flush=True)


if __name__ == "__main__":
    only = set(sys.argv[1:])
    for i, spec in enumerate(IMAGES):
        if only and spec[0] not in only:
            continue
        fetch(*spec)
        time.sleep(16)
    print("done")

"""Genera las fotos de Mistós con Pollinations (gratis, 1 imagen / 45 s).

Uso:
    python tools/gen_photos.py
    python tools/gen_photos.py --only alborea --force   # rehacer una sola

Descarga a assets/img/vestidos/<id>.jpg y las imágenes de portada.
Se puede repetir sin miedo: salta las que ya existen (usa --force para rehacer).
"""
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img")

# Estilo base: solo el vestido, sin modelo, hiperrealista y ostentoso (pedrería).
STYLE = (
    "hyperrealistic luxury couture product photograph of a dress only, no person, no model, no human, "
    "no mannequin, displayed on an invisible ghost mannequin, centered, full length, lavish and ostentatious, "
    "heavily embroidered with crystals, rhinestones and pearls catching the light, "
    "dark charcoal seamless studio backdrop, warm golden rim light, soft deep shadows, "
    "real fabric texture, subtle film grain, 85mm lens, shallow depth of field, high end bridal catalog, "
    "no text, no watermark, vertical portrait"
)

SHOTS = [
    ("vestidos/alborea", 768, 1152, 11,
     "dramatic crimson red flamenco bridal gown, three wide tiers of ruffled organza, long train pooling on the floor, "
     "sweetheart corset bodice fully encrusted with red crystals and gold beading, rich silk and organza texture"),
    ("vestidos/zaida", 768, 1152, 22,
     "old gold hand embroidered mermaid evening gown, metallic gold thread, crystal beadwork and pearls on illusion tulle, "
     "fitted through hips flaring at the knee, shimmering lavish couture embroidery"),
    ("vestidos/triana", 768, 1152, 33,
     "fuchsia pink flamenco ball gown, enormous circular skirt of double chiffon with big ruffles, "
     "off shoulder ruffled sleeves, crystal trimmed bodice, vibrant color, flowing layered fabric, festive and extravagant"),
    ("vestidos/esmeralda", 768, 1152, 44,
     "emerald green evening gown, deep velvet bodice with emerald crystal beading, flowing chiffon skirt, long cathedral train, "
     "an embroidered Manila shawl with long silk fringe draped over the shoulders, luxurious texture"),
    ("vestidos/cali", 768, 1152, 55,
     "champagne satin column gown with an embroidered lace cape overlay on the shoulders, pearl and crystal beading, "
     "soft draping, elegant long silhouette, delicate lace detail"),
    ("vestidos/luna", 768, 1152, 66,
     "copper bronze matte sequin mermaid gown, open back, sleek fitted silhouette, "
     "hand sewn crystals and sequins shimmering under warm light, elegant evening dress"),
    ("vestidos/azahar", 768, 1152, 77,
     "ivory silk crepe A line midi dress, short sleeves, clean waist, minimal elegant silhouette, "
     "delicate pearl trim at the neckline, soft matte silk texture"),
    ("vestidos/faraona", 768, 1152, 88,
     "black crepe evening gown with lavish hand embroidered gold thread and crystal beading at the neckline and bodice, "
     "full skirt, french sleeves, regal ostentatious silhouette"),
    ("vestidos/dukas", 768, 1152, 99,
     "burgundy two piece evening outfit, crepe top with a square neckline trimmed in crystals and a satin godet midi skirt, "
     "rich wine red color, elegant separates, beaded waistband"),
    ("vestidos/rumba", 768, 1152, 111,
     "cherry red two piece flamenco party outfit, cropped top with a tie back and crystal fringe, "
     "flowing chiffon skirt with a side slit and sequin hem, light fabric, festive and showy"),
    ("vestidos/sombra", 768, 1152, 122,
     "black tulle mermaid evening gown heavily beaded with black and silver crystals at the sides, open back, short train, "
     "sheer layered tulle, dramatic dark couture"),
    ("vestidos/aurora", 768, 1152, 133,
     "ivory mikado bridal wedding gown, structured corset bodice encrusted with crystals and pearls, bobbin lace at the neckline, "
     "full skirt with a long train, lace mantilla veil and orange blossom detail, Spanish gypsy bridal couture, opulent"),
    ("hero", 832, 1152, 144,
     "two Spanish women in dramatic evening gowns, one crimson flamenco dress and one gold embroidered gown, "
     "standing in a candlelit Andalusian courtyard at night, wrought iron arch, orange trees in pots, "
     "warm golden light, cinematic, photorealistic, editorial, wide vertical composition"),
    ("entrada-poster", 1024, 576, 155,
     "cinematic film still, elegant guests in evening gowns arriving at a night party through a grand "
     "doorway, warm golden light spilling out, dark surroundings, bokeh, photorealistic, no text"),
]

URL = "https://image.pollinations.ai/prompt/"


def fetch(prompt, width, height, seed, tries=10):
    params = urllib.parse.urlencode({
        "width": width, "height": height, "seed": seed,
        "model": "flux", "nologo": "true", "enhance": "true", "private": "true",
    })
    url = URL + urllib.parse.quote(prompt, safe="") + "?" + params
    last = None
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 mistos"})
            data = urllib.request.urlopen(req, timeout=240).read()
            if len(data) < 2000:
                raise ValueError("respuesta demasiado corta: %d bytes" % len(data))
            return data
        except urllib.error.HTTPError as e:
            last = e
            if e.code == 402:           # 1 imagen / 45 s por IP: esperar de sobra
                wait = 50 + attempt * 15
            else:
                wait = 5 + attempt * 5
        except Exception as e:          # noqa: BLE001
            last = e
            wait = 5 + attempt * 5
        print("   reintento en %ds (%s)" % (wait, last), flush=True)
        time.sleep(wait)
    raise SystemExit("No se pudo generar la imagen: %s" % last)


def main():
    force = "--force" in sys.argv
    only = ""
    if "--only" in sys.argv:
        i = sys.argv.index("--only")
        if i + 1 < len(sys.argv):
            only = sys.argv[i + 1].lower()
    for i, (name, w, h, seed, extra) in enumerate(SHOTS):
        if only and only not in name.lower():
            continue
        path = os.path.join(OUT, *name.split("/")) + ".jpg"
        os.makedirs(os.path.dirname(path), exist_ok=True)
        if os.path.exists(path) and not force:
            print("[%d/%d] %s ya existe, salto" % (i + 1, len(SHOTS), name), flush=True)
            continue
        prompt = extra if name in ("hero", "entrada-poster") else extra + ", " + STYLE
        print("[%d/%d] %s …" % (i + 1, len(SHOTS), name), flush=True)
        t = time.time()
        data = fetch(prompt, w, h, seed)
        with open(path, "wb") as fh:
            fh.write(data)
        print("   ok %d KB en %.0fs" % (len(data) // 1024, time.time() - t), flush=True)
        time.sleep(48)


if __name__ == "__main__":
    main()

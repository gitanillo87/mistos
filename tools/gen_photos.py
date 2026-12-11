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

# Estilo base: solo el vestido, sin modelo, hiperrealista y con el brillo de
# Tolea's (alfombra roja, pedrería a tope, "brillibrilli").
STYLE = (
    "hyperrealistic luxury couture product photograph of one long evening gown only, no person, no model, "
    "no human body, no mannequin, empty dress floating on an invisible support, centered, full length, "
    "red carpet celebrity glamour, densely hand beaded from top to bottom with crystals, rhinestones, "
    "sequins and pearls, brilliant sparkle, ostentatious brillibrilli, Spanish gypsy wedding style, "
    "dark charcoal seamless studio backdrop, warm golden rim light, soft deep shadows, real fabric texture, "
    "85mm lens, shallow depth of field, high end bridal catalog, no text, no watermark, vertical portrait"
)

SHOTS = [
    ("vestidos/alborea", 768, 1152, 11,
     "scarlet red fully beaded mermaid gown, thousands of red crystals and sequins covering the whole dress, "
     "sweetheart corset bodice, illusion tulle, high leg slit, long train pooling on the floor, red carpet glamour"),
    ("vestidos/zaida", 768, 1152, 22,
     "nude illusion tulle mermaid gown completely covered in gold crystals, sequins and pearls, "
     "fitted through hips flaring at the knee, open back, long train, shimmering old gold embroidery"),
    ("vestidos/triana", 768, 1152, 33,
     "fuchsia pink fully sequined trumpet gown, enormous ruffled skirt trimmed with crystals, "
     "off shoulder ruffled sleeves, fitted beaded bodice, vibrant colour, festive and extravagant"),
    ("vestidos/esmeralda", 768, 1152, 44,
     "emerald green fully beaded mermaid gown, deep V neckline, emerald crystals and sequins all over, "
     "high leg slit, long cathedral train, an embroidered Manila shawl with silk fringe on the shoulders"),
    ("vestidos/cali", 768, 1152, 55,
     "champagne nude fully beaded column gown, pearl and crystal overlay on illusion tulle, "
     "lace cape sleeves on the shoulders, soft draping, long elegant silhouette, delicate sparkle"),
    ("vestidos/luna", 768, 1152, 66,
     "bronze copper fully sequined fitted gown, open back, sleek mermaid silhouette, "
     "thousands of sequins and crystals shimmering under warm light, high leg slit"),
    ("vestidos/azahar", 768, 1152, 77,
     "ivory fully beaded midi dress, short sleeves, clean waist, dense pearl and crystal embroidery, "
     "elegant fitted silhouette, soft luminous sparkle"),
    ("vestidos/faraona", 768, 1152, 88,
     "black fully beaded evening gown with silver crystals and sequins, deep V neckline, long sleeves, "
     "full skirt, regal ostentatious silhouette, dramatic sparkle"),
    ("vestidos/dukas", 768, 1152, 99,
     "burgundy two piece evening outfit, crepe top with a square neckline trimmed in crystals, "
     "satin godet midi skirt, beaded waistband, rich wine red colour, elegant separates"),
    ("vestidos/rumba", 768, 1152, 111,
     "cherry red two piece flamenco party outfit, cropped top with a tie back and crystal fringe, "
     "long sequined skirt with a high side slit, light fabric, festive and showy"),
    ("vestidos/sombra", 768, 1152, 122,
     "black sheer tulle mermaid gown covered in black and silver crystals, open back, short train, "
     "layered tulle, dramatic dark couture, intense sparkle"),
    ("vestidos/aurora", 768, 1152, 133,
     "ivory white fully beaded bridal mermaid gown, structured corset encrusted with crystals and pearls, "
     "long train, lace mantilla veil and orange blossom detail, Spanish gypsy bridal couture, opulent"),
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

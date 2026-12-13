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

# Estilo base: el vestido sobre un maniquí sobrio, sin personas, con acabado
# de foto de producto real (nada de escenas ni brillos de fantasía).
STYLE = (
    "hyperrealistic product photograph of a single long evening dress displayed on a simple sober tailor's mannequin, "
    "matte charcoal linen dress form, no head, no arms, no person, no human, centered, full length, "
    "clean minimalist studio, neutral warm grey seamless backdrop, soft diffused daylight, realistic soft shadows, "
    "true to life fabric texture, visible weave and seams, natural colours, 85mm lens, f/8, crisp focus, "
    "professional e-commerce catalogue, no text, no watermark, vertical portrait"
)

SHOTS = [
    ("vestidos/alborea", 768, 1152, 11,
     "crimson red flamenco gown with three tiers of ruffled organza, sweetheart corset bodice with fine crystal beading, "
     "long train pooling on the floor, rich silk and organza texture"),
    ("vestidos/zaida", 768, 1152, 22,
     "old gold mermaid evening gown, hand embroidered gold thread and pearl beading on illusion tulle, "
     "fitted through the hips and flaring at the knee, realistic metallic embroidery"),
    ("vestidos/triana", 768, 1152, 33,
     "fuchsia pink flamenco gown with a full circular skirt of layered chiffon and large ruffles, "
     "off shoulder ruffled sleeves, fine crystal trim on the bodice, vibrant fabric"),
    ("vestidos/esmeralda", 768, 1152, 44,
     "emerald green evening gown with a deep velvet bodice and flowing chiffon skirt, long train, "
     "an embroidered Manila shawl with silk fringe draped over the shoulders"),
    ("vestidos/cali", 768, 1152, 55,
     "champagne satin column gown with an embroidered lace cape overlay on the shoulders, "
     "delicate pearl trim, soft draping, elegant long silhouette"),
    ("vestidos/luna", 768, 1152, 66,
     "copper bronze sequin mermaid gown with an open back, fitted silhouette, fine hand sewn sequins, subtle sheen"),
    ("vestidos/azahar", 768, 1152, 77,
     "ivory silk crepe A line midi dress with short sleeves, clean waist, "
     "delicate pearl trim at the neckline, soft matte silk"),
    ("vestidos/faraona", 768, 1152, 88,
     "black crepe evening gown with hand embroidered gold thread at the neckline and bodice, "
     "full skirt, french sleeves, regal silhouette"),
    ("vestidos/dukas", 768, 1152, 99,
     "burgundy two piece evening outfit, crepe top with a square neckline and a satin godet midi skirt, "
     "beaded waistband, rich wine red colour"),
    ("vestidos/rumba", 768, 1152, 111,
     "cherry red two piece flamenco party outfit, cropped top with a tie back and crystal fringe, "
     "flowing chiffon skirt with a side slit"),
    ("vestidos/sombra", 768, 1152, 122,
     "black tulle mermaid evening gown with beaded embroidery at the sides, open back, short train, layered sheer tulle"),
    ("vestidos/aurora", 768, 1152, 133,
     "ivory mikado bridal wedding gown, structured corset bodice with lace and pearl detail, "
     "full skirt with a long train, lace mantilla veil and orange blossom detail"),
    ("hero", 832, 1152, 144,
     "photorealistic editorial still life of a quiet Andalusian atelier at night, a crimson flamenco wedding gown "
     "on a simple sober tailor's mannequin in the centre, an embroidered Manila shawl with long silk fringe, "
     "red carnations, a Spanish guitar leaning against a wooden chair, candles, whitewashed arches, deep shadows, "
     "warm golden light, no people, no models, realistic, cinematic, vertical composition"),
    ("entrada-poster", 1024, 576, 155,
     "photorealistic cinematic film still of an empty Andalusian patio at night prepared for a gypsy wedding corro, "
     "a circle of wooden chairs and candles on the stone floor, strings of warm bulbs overhead, "
     "a Manila shawl draped over a chair, a Spanish guitar, red carnations, whitewashed walls with arches, "
     "warm golden light, no people, no models, realistic, 16:9 wide composition"),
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

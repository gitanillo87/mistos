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

# Estilo base: vestido espectacular, mucha pedrería, foto de producto realista.
# Sin personas/modelos: vestido vacío colgado en percha (sin cuerpo dentro).
STYLE = (
    "hyperrealistic professional e-commerce product photograph of a single long evening dress hanging on a simple "
    "black velvet padded hanger from a brass hook on a plain studio wall, empty garment with no body inside, "
    "no person, no human, no model, no mannequin, no face, no head, no arms, no skin, "
    "centered full length, front view, extremely showy spectacular glamorous red-carpet evening dress, "
    "densely covered in sparkling rhinestones crystals sequins and pearl beading all over the bodice and the full skirt, "
    "heavy embellished beadwork, dazzling shine, luxurious couture, real fabric texture, "
    "crystals catching soft studio light with brilliant sparkle, "
    "plain warm light grey seamless studio background, soft diffused studio light, gentle natural shadow, "
    "true to life colours, sharp focus, 85mm lens f/8, catalogue photography, no text, no watermark, vertical portrait"
)

SHOTS = [
    ("vestidos/alborea", 768, 1152, 11,
     "crimson red flamenco ball gown, sweetheart corset bodice fully encrusted with red crystals and rhinestones, "
     "voluminous skirt of ruffled organza tiers covered in sequins and beads, long train, dramatic spectacular"),
    ("vestidos/zaida", 768, 1152, 22,
     "old gold mermaid evening gown completely covered in gold crystals sequins and pearls, "
     "fitted silhouette flaring at the knee, open back, long train, dazzling metallic sparkle"),
    ("vestidos/triana", 768, 1152, 33,
     "fuchsia pink flamenco gown with a huge circular skirt of layered ruffles, "
     "entire dress covered in fuchsia crystals and sequins, off shoulder ruffled sleeves, spectacular and festive"),
    ("vestidos/esmeralda", 768, 1152, 44,
     "emerald green mermaid gown fully covered in emerald crystals and sequins, deep V neckline, "
     "fitted beaded skirt with a long train, an embroidered Manila shawl with silk fringe draped over the shoulders"),
    ("vestidos/cali", 768, 1152, 55,
     "champagne nude fully beaded column gown covered in pearls crystals and sequins from top to bottom, "
     "lace cape sleeves, soft draping, long elegant silhouette, luminous sparkle"),
    ("vestidos/luna", 768, 1152, 66,
     "copper bronze fully sequined mermaid gown, thousands of bronze sequins and crystals covering the whole dress, "
     "open back, fitted silhouette, high slit, glamorous"),
    ("vestidos/azahar", 768, 1152, 77,
     "ivory fully beaded A line midi dress, dense pearl and crystal embroidery covering the whole dress, "
     "short sleeves, clean waist, luminous and elegant sparkle"),
    ("vestidos/faraona", 768, 1152, 88,
     "black fully beaded evening gown covered in silver and black crystals and sequins, deep V neckline, "
     "long sleeves, full skirt, regal dramatic sparkle"),
    ("vestidos/dukas", 768, 1152, 99,
     "burgundy wine red two piece evening outfit, top and satin godet skirt both covered in burgundy crystals and beadwork, "
     "square neckline, beaded waistband, rich spectacular colour"),
    ("vestidos/rumba", 768, 1152, 111,
     "cherry red flamenco party gown, fitted crystal beaded bodice and long ruffled skirt covered in sequins, "
     "high side slit, crystal fringe, festive and showy"),
    ("vestidos/sombra", 768, 1152, 122,
     "black sheer tulle mermaid gown entirely covered in black and silver crystals and sequins, "
     "open back, long train, layered tulle, dramatic dark couture sparkle"),
    ("vestidos/aurora", 768, 1152, 133,
     "ivory white bridal mermaid gown fully encrusted with crystals pearls and silver beadwork from bodice to train, "
     "structured corset, long cathedral train, lace mantilla veil detail, opulent gypsy bridal couture"),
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


def faces_in(data):
    """Cuenta caras (Haar). -1 si no se puede comprobar."""
    try:
        import cv2
        import numpy as np
    except Exception:                    # noqa: BLE001
        return -1
    img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_GRAYSCALE)
    if img is None:
        return -1
    total = 0
    for name in ("haarcascade_frontalface_default.xml", "haarcascade_profileface.xml"):
        cas = cv2.CascadeClassifier(cv2.data.haarcascades + name)
        if cas.empty():
            continue
        found = cas.detectMultiScale(img, scaleFactor=1.08, minNeighbors=7, minSize=(30, 30))
        total += len(found)
    return total


_PERSON_NET = None


def person_in(data):
    """Detecta si hay una persona (cuerpo) grande en la imagen. -1 si no se puede."""
    try:
        import cv2
        import numpy as np
    except Exception:                    # noqa: BLE001
        return -1
    proto = os.path.join(ROOT, "shots", "models", "MobileNetSSD_deploy.prototxt")
    model = os.path.join(ROOT, "shots", "models", "mobilenet_iter_73000.caffemodel")
    if not (os.path.exists(proto) and os.path.exists(model)):
        return faces_in(data)
    global _PERSON_NET
    if _PERSON_NET is None:
        _PERSON_NET = cv2.dnn.readNetFromCaffe(proto, model)
    img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        return -1
    h, w = img.shape[:2]
    blob = cv2.dnn.blobFromImage(cv2.resize(img, (300, 300)), 0.007843, (300, 300), 127.5)
    _PERSON_NET.setInput(blob)
    out = _PERSON_NET.forward()
    hits = 0
    for i in range(out.shape[2]):
        conf = float(out[0, 0, i, 2])
        cls = int(out[0, 0, i, 1])
        if conf < 0.45 or cls != 15:     # 15 = person (VOC)
            continue
        box = (out[0, 0, i, 3:7] * np.array([w, h, w, h])).astype(int)
        x1, y1, x2, y2 = [int(v) for v in box]
        area = max(0, x2 - x1) * max(0, y2 - y1)
        if area > 0.04 * w * h:
            hits += 1
    # también suma caras por si el detector de persona no la pilla
    fc = faces_in(data)
    if fc > 0:
        hits = max(hits, fc)
    return hits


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
        data = None
        for attempt in range(3):
            data = fetch(prompt, w, h, seed + attempt * 101)
            faces = faces_in(data)
            people = person_in(data)
            # Rechazar solo si hay cara clara (modelo real). El detector de "person"
            # da falsos positivos con maniquíes, así que no bloquea por sí solo.
            if faces <= 0:
                note = "sin caras"
                if people > 0:
                    note += " (forma humana detectada: puede ser maniquí)"
                print("   " + note, flush=True)
                break
            print("   salen %d caras: se descarta y se reintenta" % faces, flush=True)
            data = None
            time.sleep(50)
        if data is None:
            raise SystemExit("Todas las pruebas traían caras: %s" % name)
        with open(path, "wb") as fh:
            fh.write(data)
        print("   ok %d KB en %.0fs" % (len(data) // 1024, time.time() - t), flush=True)
        time.sleep(48)


if __name__ == "__main__":
    main()

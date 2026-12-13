"""Monta el vídeo de entrada de Mistós a partir de tres fotos.

Uso:
    python tools/make_video.py

Necesita ffmpeg. Si no está en el sistema, instala el que trae la librería:
    python -m pip install imageio-ffmpeg

Salida: assets/video/entrada.mp4 (1280x720, ~8 s, sin audio), que es justo lo
que espera config.video en assets/js/data.js.
"""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SHOTS = [
    "assets/img/entrada-poster.jpg",   # el corro preparado, sin gente
    "assets/img/hero.jpg",             # el atelier, de noche
    "assets/img/vestidos/alborea.jpg", # el vestido en el maniquí
]
OUT = os.path.join(ROOT, "assets", "video", "entrada.mp4")

FPS = 25
CLIP = 3.6      # segundos de cada plano
XFADE = 0.9     # fundido entre planos
FADE_IN = 0.7
FADE_OUT = 1.1


def ffmpeg_bin():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        pass
    from shutil import which
    exe = which("ffmpeg")
    if not exe:
        sys.exit("Falta ffmpeg. Instálalo con: python -m pip install imageio-ffmpeg")
    return exe


def main():
    missing = [s for s in SHOTS if not os.path.exists(os.path.join(ROOT, *s.split("/")))]
    if missing:
        sys.exit("Faltan fotos para el vídeo: " + ", ".join(missing))

    frames = int(CLIP * FPS)
    args = [ffmpeg_bin(), "-y"]
    for shot in SHOTS:
        args += ["-loop", "1", "-t", str(CLIP + 0.4), "-i", os.path.join(ROOT, *shot.split("/"))]

    parts = []
    for i in range(len(SHOTS)):
        parts.append(
            "[%d:v]scale=1980:-2,crop=1980:1114:(iw-1980)/2:(ih-1114)/2,"
            "zoompan=z='min(zoom+0.0007,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            "d=%d:s=1280x720:fps=%d,setsar=1[v%d]" % (i, frames, FPS, i)
        )

    chain = "[v0]"
    for i in range(1, len(SHOTS)):
        offset = CLIP * i - XFADE * i
        label = "[x%d]" % i
        parts.append("%s[v%d]xfade=transition=fade:duration=%.2f:offset=%.2f%s"
                     % (chain, i, XFADE, offset, label))
        chain = label

    total = CLIP * len(SHOTS) - XFADE * (len(SHOTS) - 1)
    parts.append("%sfade=t=in:st=0:d=%.2f,fade=t=out:st=%.2f:d=%.2f,format=yuv420p[v]"
                 % (chain, FADE_IN, total - FADE_OUT, FADE_OUT))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    args += [
        "-filter_complex", ";".join(parts),
        "-map", "[v]",
        "-c:v", "libx264", "-profile:v", "high", "-crf", "25", "-preset", "slow",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
        "-t", "%.2f" % total,
        OUT,
    ]

    print("Montando el vídeo (%.1f s)…" % total, flush=True)
    subprocess.run(args, check=True)
    size = os.path.getsize(OUT)
    print("ok %s · %.1f MB" % (os.path.relpath(OUT, ROOT), size / 1048576), flush=True)


if __name__ == "__main__":
    main()

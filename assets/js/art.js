/* =========================================================
   MISTÓS — ilustraciones vectoriales de vestidos
   Genera un SVG único por pieza (forma + paleta + semilla),
   sin imágenes externas ni pesos extra.
   ========================================================= */
window.Art = (function () {
  "use strict";

  var SHAPES = {
    flared: {
      pieces: [
        "M152,96 C158,120 178,136 200,136 C222,136 242,120 248,96 C260,128 268,162 264,192 " +
        "C260,222 240,248 230,272 L342,566 Q200,598 58,566 L170,272 C160,248 140,222 136,192 " +
        "C132,162 140,128 152,96 Z"
      ],
      ruffles: [
        { d: "M146,340 Q200,356 254,340", o: 0.5 },
        { d: "M124,400 Q200,418 276,400", o: 0.42 },
        { d: "M97,470 Q200,492 303,470", o: 0.34 },
        { d: "M74,536 Q200,560 326,536", o: 0.24 }
      ],
      hem: "M58,566 Q200,598 342,566"
    },
    mermaid: {
      pieces: [
        "M152,96 C158,120 178,136 200,136 C222,136 242,120 248,96 C260,128 268,162 264,192 " +
        "C260,222 240,248 230,272 C254,304 262,342 256,376 C251,404 242,420 236,434 " +
        "C272,480 318,532 344,566 Q200,598 56,566 C82,532 128,480 164,434 " +
        "C158,420 149,404 144,376 C138,342 146,304 170,272 C160,248 140,222 136,192 " +
        "C132,162 140,128 152,96 Z"
      ],
      ruffles: [
        { d: "M156,452 Q200,468 244,452", o: 0.4 },
        { d: "M130,505 Q200,524 270,505", o: 0.34 },
        { d: "M100,552 Q200,574 300,552", o: 0.24 }
      ],
      hem: "M56,566 Q200,598 344,566"
    },
    aline: {
      pieces: [
        "M152,96 C158,120 178,136 200,136 C222,136 242,120 248,96 C260,128 268,162 264,192 " +
        "C260,222 240,248 230,272 L298,566 Q200,594 102,566 L170,272 C160,248 140,222 136,192 " +
        "C132,162 140,128 152,96 Z"
      ],
      cape: "M150,110 C92,180 66,300 80,430 C90,510 120,556 150,580 L250,580 " +
            "C280,556 310,510 320,430 C334,300 308,180 250,110 C232,150 168,150 150,110 Z",
      ruffles: [
        { d: "M150,390 Q200,408 250,390", o: 0.42 },
        { d: "M136,460 Q200,480 264,460", o: 0.34 },
        { d: "M118,530 Q200,552 282,530", o: 0.24 }
      ],
      hem: "M102,566 Q200,594 298,566"
    },
    twopiece: {
      pieces: [
        "M152,96 C158,120 178,136 200,136 C222,136 242,120 248,96 C260,128 268,160 264,190 " +
        "C262,206 250,216 236,220 L164,220 C150,216 138,206 136,190 C132,160 140,128 152,96 Z",
        "M158,252 C186,270 214,270 242,252 L346,566 Q200,598 54,566 Z"
      ],
      band: "M158,252 C186,270 214,270 242,252",
      ruffles: [
        { d: "M147,360 Q200,378 253,360", o: 0.42 },
        { d: "M117,440 Q200,460 283,440", o: 0.34 },
        { d: "M88,510 Q200,532 312,510", o: 0.26 }
      ],
      hem: "M54,566 Q200,598 346,566"
    }
  };

  var GOLD = "#d9b46a";

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sparkle(x, y, s, color, op) {
    return (
      '<path d="M' + x + "," + (y - s) +
      " C" + (x + s * 0.16) + "," + (y - s * 0.16) + " " + (x + s * 0.16) + "," + (y - s * 0.16) + " " + (x + s) + "," + y +
      " C" + (x + s * 0.16) + "," + (y + s * 0.16) + " " + (x + s * 0.16) + "," + (y + s * 0.16) + " " + x + "," + (y + s) +
      " C" + (x - s * 0.16) + "," + (y + s * 0.16) + " " + (x - s * 0.16) + "," + (y + s * 0.16) + " " + (x - s) + "," + y +
      " C" + (x - s * 0.16) + "," + (y - s * 0.16) + " " + (x - s * 0.16) + "," + (y - s * 0.16) + " " + x + "," + (y - s) +
      ' Z" fill="' + color + '" opacity="' + op + '"/>'
    );
  }

  function build(opts) {
    opts = opts || {};
    var shapeName = SHAPES[opts.shape] ? opts.shape : "flared";
    var shape = SHAPES[shapeName];
    var pal = window.MISTOS.palette(opts.palette);
    var uid = opts.uid || "a" + Math.random().toString(36).slice(2, 9);
    var viewBox = opts.viewBox || "0 0 400 620";
    var label = opts.label || "Ilustración de vestido Mistós";
    var rand = rng(hash(opts.seed || uid));
    var i, s, x, y;

    var defs =
      '<defs>' +
        '<linearGradient id="fab-' + uid + '" x1="0.15" y1="0" x2="0.55" y2="1">' +
          '<stop offset="0" stop-color="' + pal.light + '"/>' +
          '<stop offset="0.45" stop-color="' + pal.mid + '"/>' +
          '<stop offset="1" stop-color="' + pal.dark + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="sheen-' + uid + '" x1="0" y1="0" x2="0.9" y2="1">' +
          '<stop offset="0" stop-color="#fff" stop-opacity="0.32"/>' +
          '<stop offset="0.42" stop-color="#fff" stop-opacity="0.04"/>' +
          '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<linearGradient id="cape-' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + pal.glow + '" stop-opacity="0.42"/>' +
          '<stop offset="0.6" stop-color="' + pal.mid + '" stop-opacity="0.22"/>' +
          '<stop offset="1" stop-color="' + pal.dark + '" stop-opacity="0.05"/>' +
        '</linearGradient>' +
        '<linearGradient id="gold-' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + GOLD + '" stop-opacity="0"/>' +
          '<stop offset="0.35" stop-color="' + GOLD + '" stop-opacity="0.55"/>' +
          '<stop offset="0.75" stop-color="' + GOLD + '" stop-opacity="0.4"/>' +
          '<stop offset="1" stop-color="' + GOLD + '" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<radialGradient id="glow-' + uid + '" cx="0.5" cy="0.5" r="0.5">' +
          '<stop offset="0" stop-color="' + pal.glow + '" stop-opacity="0.3"/>' +
          '<stop offset="0.6" stop-color="' + pal.glow + '" stop-opacity="0.08"/>' +
          '<stop offset="1" stop-color="' + pal.glow + '" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<radialGradient id="shadow-' + uid + '" cx="0.5" cy="0.5" r="0.5">' +
          '<stop offset="0" stop-color="#000" stop-opacity="0.55"/>' +
          '<stop offset="1" stop-color="#000" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<filter id="soft-' + uid + '" x="-40%" y="-60%" width="180%" height="220%">' +
          '<feGaussianBlur stdDeviation="7"/>' +
        '</filter>' +
      '</defs>';

    var bg =
      '<ellipse cx="200" cy="250" rx="170" ry="215" fill="url(#glow-' + uid + ')"/>' +
      '<path d="M56,592 L56,214 A144,144 0 0 1 344,214 L344,592" fill="none" stroke="url(#gold-' + uid +
      ')" stroke-width="1.1"/>' +
      '<path d="M70,592 L70,218 A130,130 0 0 1 330,218 L330,592" fill="none" stroke="' + GOLD +
      '" stroke-opacity="0.12" stroke-width="0.8"/>';
    var shadow =
      '<ellipse cx="200" cy="588" rx="148" ry="17" fill="url(#shadow-' + uid + ')" filter="url(#soft-' + uid + ')"/>';

    var cape = shape.cape
      ? '<path d="' + shape.cape + '" fill="url(#cape-' + uid + ')" stroke="' + pal.light +
        '" stroke-opacity="0.18" stroke-width="0.8"/>'
      : "";

    var train = "";
    if (shapeName === "flared") {
      train =
        '<path d="M232,318 C282,404 326,494 368,566 C340,580 296,585 266,579 C288,500 272,400 226,330 Z" ' +
        'fill="url(#cape-' + uid + ')" opacity="0.55"/>';
    }
    if (shapeName === "mermaid") {
      train =
        '<path d="M240,436 C292,500 336,544 372,570 C344,582 300,586 272,580 C296,540 286,486 238,446 Z" ' +
        'fill="url(#cape-' + uid + ')" opacity="0.4"/>';
    }

    var pieces = "";
    for (i = 0; i < shape.pieces.length; i++) {
      pieces += '<path d="' + shape.pieces[i] + '" fill="url(#fab-' + uid + ')"/>';
      pieces += '<path d="' + shape.pieces[i] + '" fill="url(#sheen-' + uid + ')"/>';
    }

    var ruffles = "";
    for (i = 0; i < shape.ruffles.length; i++) {
      var r = shape.ruffles[i];
      ruffles +=
        '<path d="' + r.d + '" fill="none" stroke="' + pal.light + '" stroke-opacity="' + r.o +
        '" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="' + r.d + '" fill="none" stroke="' + pal.dark + '" stroke-opacity="' + (r.o * 0.7) +
        '" stroke-width="1.4" stroke-linecap="round" transform="translate(0,5)"/>';
    }

    var hem =
      '<path d="' + shape.hem + '" fill="none" stroke="' + pal.dark + '" stroke-opacity="0.55" stroke-width="5"/>' +
      '<path d="' + shape.hem + '" fill="none" stroke="' + GOLD + '" stroke-opacity="0.28" stroke-width="1" transform="translate(0,4)"/>';

    var belt = shape.band
      ? '<path d="' + shape.band + '" fill="none" stroke="' + pal.accent + '" stroke-opacity="0.85" stroke-width="5.5" stroke-linecap="round"/>'
      : '<path d="M170,272 Q200,288 230,272" fill="none" stroke="' + pal.accent + '" stroke-opacity="0.8" stroke-width="4" stroke-linecap="round"/>';

    var seams = "";
    if (shapeName !== "twopiece") {
      seams =
        '<path d="M183,152 C179,190 179,232 184,264" fill="none" stroke="' + pal.light + '" stroke-opacity="0.16" stroke-width="1"/>' +
        '<path d="M217,152 C221,190 221,232 216,264" fill="none" stroke="' + pal.light + '" stroke-opacity="0.16" stroke-width="1"/>' +
        '<path d="M200,142 L200,266" fill="none" stroke="' + pal.dark + '" stroke-opacity="0.18" stroke-width="1"/>';
    }

    var sparkles = "";
    for (i = 0; i < 15; i++) {
      x = 26 + rand() * 348;
      y = 46 + rand() * 520;
      s = 1.1 + rand() * 3.4;
      sparkles += sparkle(x, y, s, i % 4 === 0 ? GOLD : pal.accent, (0.22 + rand() * 0.55).toFixed(2));
    }
    for (i = 0; i < 10; i++) {
      x = 70 + rand() * 260;
      y = 430 + rand() * 120;
      sparkles += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' +
        (0.6 + rand() * 1.1).toFixed(2) + '" fill="' + pal.accent + '" opacity="0.5"/>';
    }

    /* plain: solo la prenda, sin fondo, sombras ni brillos. Lo usa el probador
       virtual, que superpone el SVG a la imagen de la cámara. */
    if (opts.plain) {
      bg = "";
      shadow = "";
      sparkles = "";
      seams = "";
    }

    return (
      '<svg class="art-svg" viewBox="' + viewBox + '" role="img" aria-label="' + label +
      '" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      defs + bg + shadow + train + cape + pieces + ruffles + hem + seams + belt +
      '<g class="art__sparkles">' + sparkles + "</g>" +
      "</svg>"
    );
  }

  return { build: build, shapes: Object.keys(SHAPES) };
})();

/* =========================================================
   MISTÓS — probador virtual
   Cámara del dispositivo + vestido superpuesto. Todo ocurre en
   el navegador: no se sube ni se guarda ninguna imagen.
   El vestido es el SVG de Art en modo "plain" (sin fondo).
   ========================================================= */
(function () {
  "use strict";

  var D = window.MISTOS;
  var q = function (sel) { return document.querySelector(sel); };

  var stage, video, dress, placeholder, statusEl, select, startBtn, shotBtn, flipBtn;
  var stream = null;
  var facing = "user";
  var current = null;
  var state = { size: 100, x: 0, y: 0, op: 100 };

  function say(text, isError) {
    if (!statusEl) return;
    statusEl.textContent = text || "";
    statusEl.classList.toggle("is-error", !!isError);
  }

  /* ---------------- vestido ---------------- */

  function buildSelect() {
    var groups = D.categories.map(function (c) {
      var items = D.products.filter(function (p) { return p.category === c.id; });
      if (!items.length) return "";
      return (
        '<optgroup label="' + c.name + '">' +
          items.map(function (p) {
            return '<option value="' + p.id + '">' + p.name + " · " + p.color + "</option>";
          }).join("") +
        "</optgroup>"
      );
    }).join("");
    select.innerHTML = groups;
  }

  function paintDress() {
    if (!current || !dress) return;
    dress.innerHTML = window.Art.build({
      shape: current.shape,
      palette: current.palette,
      seed: current.id,
      plain: true,
      viewBox: "0 0 400 620",
      uid: "try" + current.id + Math.random().toString(36).slice(2, 6),
      label: "Vestido " + current.name
    });
    apply();
  }

  function apply() {
    if (!dress) return;
    dress.style.transform =
      "translate(-50%, -50%) translate(" + state.x + "%, " + state.y + "%) scale(" + (state.size / 100) + ")";
    dress.style.opacity = String(state.op / 100);
  }

  /* ---------------- cámara ---------------- */

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
    }
    if (video) video.srcObject = null;
    if (stage) stage.classList.remove("is-live");
    if (shotBtn) shotBtn.disabled = true;
  }

  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      say("Este navegador no permite la cámara. Abre la web por https:// (o en localhost).", true);
      return;
    }
    say("Pidiendo permiso a la cámara…");
    stopCamera();
    var guard = setTimeout(function () {
      say("Sigue esperando tu permiso. Mira el aviso de la cámara en la barra del navegador.");
    }, 9000);
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    }).then(function (s) {
      clearTimeout(guard);
      stream = s;
      video.srcObject = s;
      var play = video.play();
      if (play && play.catch) play.catch(function () {});
      video.classList.toggle("is-mirror", facing === "user");
      stage.classList.add("is-live");
      shotBtn.disabled = false;
      startBtn.textContent = "Reiniciar cámara";
      if (placeholder) placeholder.hidden = true;
      checkCameras();
      say("Mueve el vestido con los controles hasta que encaje.");
    }).catch(function (err) {
      clearTimeout(guard);
      var name = err && err.name ? err.name : "";
      var msg = "No se ha podido abrir la cámara.";
      if (name === "NotAllowedError" || name === "SecurityError") {
        msg = "Has bloqueado la cámara. Actívala en el candado de la barra de direcciones y vuelve a intentarlo.";
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        msg = "No encuentro ninguna cámara en este dispositivo.";
      } else if (name === "NotReadableError") {
        msg = "Otra aplicación está usando la cámara. Ciérrala y reintenta.";
      }
      say(msg, true);
      if (placeholder) placeholder.hidden = false;
      stage.classList.remove("is-live");
      shotBtn.disabled = true;
    });
  }

  function checkCameras() {
    if (!flipBtn || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    navigator.mediaDevices.enumerateDevices().then(function (list) {
      var cams = list.filter(function (d) { return d.kind === "videoinput"; });
      flipBtn.hidden = cams.length < 2;
    }).catch(function () {});
  }

  /* ---------------- foto ---------------- */

  function takeShot() {
    if (!stream || !video || !current) return;
    var w = video.videoWidth;
    var h = video.videoHeight;
    if (!w || !h) { say("La cámara aún está arrancando. Prueba en un segundo.", true); return; }

    /* Se copia lo que se ve: el marco del escenario, el vídeo recortado como
       object-fit: cover y el vestido en la posición exacta que tiene en pantalla. */
    var sr = stage.getBoundingClientRect();
    var dr = dress.getBoundingClientRect();
    if (!sr.width || !sr.height) return;

    var zoom = Math.max(1, Math.min(2.2, 1200 / sr.width));
    var canvas = document.createElement("canvas");
    canvas.width = Math.round(sr.width * zoom);
    canvas.height = Math.round(sr.height * zoom);
    var cw = canvas.width;
    var ch = canvas.height;
    var ctx = canvas.getContext("2d");

    var cover = Math.max(cw / w, ch / h);
    var vw = w * cover;
    var vh = h * cover;
    var vx = (cw - vw) / 2;
    var vy = (ch - vh) / 2;

    if (facing === "user") {
      ctx.translate(cw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, cw - vx - vw, vy, vw, vh);
    } else {
      ctx.drawImage(video, vx, vy, vw, vh);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    var k = cw / sr.width;
    var cx = (dr.left - sr.left + dr.width / 2) * k;
    var cy = (dr.top - sr.top + dr.height / 2) * k;
    var dw = dr.width * k;
    var dh = dr.height * k;

    var svg = dress.innerHTML.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
    var img = new Image();
    img.onload = function () {
      ctx.globalAlpha = state.op / 100;
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.globalAlpha = 1;

      canvas.toBlob(function (blob) {
        if (!blob) { say("No se ha podido guardar la foto.", true); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "mistos-" + current.id + ".jpg";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        say("Foto guardada. Revísala en tus descargas o en la galería.");
      }, "image/jpeg", 0.92);
    };
    img.onerror = function () { say("No se ha podido componer la foto.", true); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------------- eventos ---------------- */

  function bind() {
    startBtn.addEventListener("click", startCamera);
    shotBtn.addEventListener("click", takeShot);

    if (flipBtn) {
      flipBtn.addEventListener("click", function () {
        facing = facing === "user" ? "environment" : "user";
        startCamera();
      });
    }

    select.addEventListener("change", function () {
      current = D.byId(select.value) || D.products[0];
      paintDress();
      say("Vestido " + current.name + (stream ? "" : " elegido. Activa la cámara para probártelo."));
    });

    var ranges = document.querySelectorAll("[data-tryon-range]");
    ranges.forEach(function (input) {
      var key = input.getAttribute("data-tryon-range");
      var out = input.parentNode.querySelector("output");
      var upd = function () {
        state[key] = Number(input.value);
        if (out) out.textContent = input.value + " %";
        apply();
      };
      input.addEventListener("input", upd);
      upd();
    });

    document.querySelectorAll("[data-tryon-reset]").forEach(function (b) {
      b.addEventListener("click", function () {
        state = { size: 100, x: 0, y: 0, op: 100 };
        document.querySelectorAll("[data-tryon-range]").forEach(function (input) {
          var key = input.getAttribute("data-tryon-range");
          input.value = String(state[key]);
          var out = input.parentNode.querySelector("output");
          if (out) out.textContent = input.value + " %";
        });
        apply();
      });
    });

    window.addEventListener("pagehide", stopCamera);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopCamera();
    });
  }

  /* ---------------- arranque ---------------- */

  function init() {
    stage = q("[data-tryon-stage]");
    video = q("[data-tryon-video]");
    dress = q("[data-tryon-dress]");
    placeholder = q("[data-tryon-placeholder]");
    statusEl = q("[data-tryon-status]");
    select = q("[data-tryon-select]");
    startBtn = q("[data-tryon-start]");
    shotBtn = q("[data-tryon-shot]");
    flipBtn = q("[data-tryon-flip]");
    if (!stage || !video || !dress || !select || !startBtn || !shotBtn) return;

    buildSelect();
    var id = new URLSearchParams(window.location.search).get("id");
    current = (id && D.byId(id)) || D.products[0];
    select.value = current.id;
    paintDress();
    bind();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

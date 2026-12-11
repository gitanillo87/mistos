/* =========================================================
   MISTÓS — entrada cinematográfica de la portada
   Un plano de llegada a la fiesta antes de la web. Se muestra
   una vez por sesión, se puede saltar con un clic y, si el
   vídeo no está o el usuario prefiere menos movimiento, cae en
   una cortinilla dorada en CSS.
   ========================================================= */
(function () {
  "use strict";

  var D = window.MISTOS;
  var CFG = D.config;
  var KEY = "mistos.entrada.v1";
  var root = document.querySelector("[data-entrada]");
  if (!root) return;

  var closed = false;
  var timer = null;

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function seen() {
    try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }

  function remember() {
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
  }

  function unlock() {
    document.body.classList.remove("is-locked");
    root.removeAttribute("aria-modal");
  }

  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    remember();
    root.classList.add("is-out");
    unlock();
    setTimeout(function () {
      if (root.parentNode) root.parentNode.removeChild(root);
    }, 900);
  }

  function fallback() {
    if (closed) return;
    root.classList.add("is-css");
    timer = setTimeout(close, 2800);
  }

  function init() {
    if (!root) return;
    if (seen() || reduced()) {
      root.parentNode.removeChild(root);
      return;
    }

    document.body.classList.add("is-locked");
    root.setAttribute("aria-modal", "true");
    root.hidden = false;

    var video = root.querySelector("video");
    var skip = root.querySelector("[data-entrada-skip]");
    if (skip) skip.addEventListener("click", close);
    root.addEventListener("click", function (e) {
      if (e.target === root || e.target.closest("[data-entrada-skip]")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    if (!video || !CFG.video || !CFG.video.src) {
      fallback();
      return;
    }

    video.src = CFG.video.src;
    if (CFG.video.poster) video.setAttribute("poster", CFG.video.poster);
    video.muted = true;
    video.setAttribute("playsinline", "");
    video.addEventListener("ended", close);
    video.addEventListener("error", fallback);

    var play = video.play();
    if (play && play.catch) play.catch(fallback);

    /* Si a los 3 s no ha empezado a correr, es que el archivo no está. */
    timer = setTimeout(function () {
      if (video.currentTime > 0.2) return;
      if (video.error) return fallback();
      fallback();
    }, 3000);

    /* Tope de seguridad, aunque el vídeo se quede colgado. */
    setTimeout(close, ((CFG.video.seconds || 9) * 1000) + 4000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

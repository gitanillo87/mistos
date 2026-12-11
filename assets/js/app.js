/* =========================================================
   MISTÓS — lógica compartida: bolsa, cajón lateral, avisos,
   ficha rápida, navegación y animaciones.
   ========================================================= */
(function () {
  "use strict";

  var D = window.MISTOS;
  var CFG = D.config;
  var KEY = "mistos.bag.v1";
  var bag = [];
  var lastFocus = null;

  var money = (function () {
    try {
      var f = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      });
      return function (n) { return f.format(n); };
    } catch (e) {
      return function (n) { return n + " €"; };
    }
  })();

  /* ---------------- bolsa ---------------- */

  function loadBag() {
    var raw = null;
    bag = [];
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) return;
    try {
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return;
      arr.forEach(function (it) {
        if (it && D.byId(it.id) && it.size && Number(it.qty) > 0) {
          bag.push({ id: it.id, size: String(it.size), qty: Math.min(10, Math.floor(Number(it.qty))) });
        }
      });
    } catch (e) { bag = []; }
  }

  function saveBag() {
    try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {}
    sync();
  }

  function lineKey(it) { return it.id + "|" + it.size; }

  function count() {
    return bag.reduce(function (n, it) { return n + it.qty; }, 0);
  }

  function subtotal() {
    return bag.reduce(function (n, it) {
      var p = D.byId(it.id);
      return n + (p ? p.price * it.qty : 0);
    }, 0);
  }

  function addToBag(id, size, qty) {
    var p = D.byId(id);
    if (!p) return;
    qty = Math.max(1, Math.floor(qty || 1));
    if (!size) size = p.sizes[0];
    if (p.sizes.indexOf(String(size)) === -1) size = p.sizes[0];
    var found = null;
    bag.forEach(function (it) { if (it.id === id && it.size === String(size)) found = it; });
    if (found) found.qty = Math.min(10, found.qty + qty);
    else bag.push({ id: id, size: String(size), qty: qty });
    saveBag();
    toast(p.name + " · talla " + size + " añadido a la bolsa", "Ver bolsa", openBag);
  }

  function setQty(key, qty) {
    bag.forEach(function (it) {
      if (lineKey(it) === key) it.qty = Math.max(0, Math.min(10, Math.floor(qty)));
    });
    bag = bag.filter(function (it) { return it.qty > 0; });
    saveBag();
  }

  function removeLine(key) {
    bag = bag.filter(function (it) { return lineKey(it) !== key; });
    saveBag();
  }

  function clearBag() {
    bag = [];
    saveBag();
  }

  function sync() {
    var n = count();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = n > 9 ? "9+" : String(n);
      el.hidden = n === 0;
    });
    document.querySelectorAll(".icon-btn[data-open-bag]").forEach(function (el) {
      el.setAttribute("aria-label", n
        ? "Bolsa de la compra, " + n + (n === 1 ? " artículo" : " artículos")
        : "Bolsa de la compra");
    });
    document.querySelectorAll("[data-bag-count-text]").forEach(function (el) {
      el.textContent = n === 1 ? "1 vestido" : n + " vestidos";
    });
    renderDrawer();
    document.dispatchEvent(new CustomEvent("mistos:bag", { detail: { count: n, subtotal: subtotal() } }));
  }

  /* ---------------- cajón de la bolsa ---------------- */

  function artThumb(p, vb) {
    return media(p, { viewBox: vb || "70 60 260 500" });
  }

  function drawerMarkup() {
    return (
      '<div class="drawer__head">' +
        '<div>' +
          '<p class="eyebrow">Tu selección</p>' +
          '<h2 class="drawer__title">La bolsa <span data-bag-count-text>0 vestidos</span></h2>' +
        "</div>" +
        '<button class="icon-btn" type="button" data-bag-close aria-label="Cerrar la bolsa">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="drawer__items" data-bag-items></div>' +
      '<div class="drawer__foot" data-bag-foot></div>'
    );
  }

  function renderDrawer() {
    var items = document.querySelector("[data-bag-items]");
    var foot = document.querySelector("[data-bag-foot]");
    if (!items || !foot) return;

    if (!bag.length) {
      items.innerHTML =
        '<div class="bag-empty">' +
          '<div class="art bag-empty__art" data-static-art="aline|champan"></div>' +
          '<p class="bag-empty__title">Tu bolsa está vacía</p>' +
          '<p class="bag-empty__text">Las piezas que elijas se guardan aquí mientras sigues mirando.</p>' +
          '<a class="btn btn--ghost btn--full" href="coleccion.html">Ver la colección</a>' +
        "</div>";
      foot.innerHTML = "";
      paint(items);
      return;
    }

    var html = "";
    bag.forEach(function (it) {
      var p = D.byId(it.id);
      if (!p) return;
      var key = lineKey(it);
      html +=
        '<article class="bag-line" data-key="' + key + '">' +
          '<a class="bag-line__media" href="producto.html?id=' + p.id + '" aria-label="' + p.name + '">' +
            artThumb(p) +
          "</a>" +
          '<div class="bag-line__body">' +
            '<a class="bag-line__name" href="producto.html?id=' + p.id + '">' + p.name + "</a>" +
            '<p class="bag-line__meta">Talla ' + it.size + " · " + p.color + "</p>" +
            '<div class="qty">' +
              '<button type="button" data-bag-dec aria-label="Quitar una unidad de ' + p.name + '">' +
                '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="1.6"/></svg>' +
              "</button>" +
              "<span>" + it.qty + "</span>" +
              '<button type="button" data-bag-inc aria-label="Añadir una unidad de ' + p.name + '">' +
                '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.6"/></svg>' +
              "</button>" +
            "</div>" +
          "</div>" +
          '<div class="bag-line__end">' +
            '<span class="bag-line__price">' + money(p.price * it.qty) + "</span>" +
            '<button class="bag-line__remove" type="button" data-bag-remove>Quitar</button>' +
          "</div>" +
        "</article>";
    });
    items.innerHTML = html;

    var sub = subtotal();
    var free = sub >= CFG.freeShippingFrom;
    var missing = CFG.freeShippingFrom - sub;
    foot.innerHTML =
      '<p class="drawer__note' + (free ? " is-free" : "") + '">' +
        (free
          ? "Envío gratuito incluido ✦"
          : "Te faltan " + money(missing) + " para el envío gratuito") +
      "</p>" +
      '<div class="drawer__total"><span>Subtotal</span><strong>' + money(sub) + "</strong></div>" +
      '<a class="btn btn--gold btn--full" href="carrito.html">Ver bolsa y tramitar</a>' +
      '<button class="btn btn--ghost btn--full" type="button" data-bag-close>Seguir mirando</button>';
  }

  function openBag() {
    var drawer = document.querySelector(".drawer");
    var scrim = document.querySelector(".scrim");
    if (!drawer || !scrim) return;
    lastFocus = document.activeElement;
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add("is-on"); });
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    var close = drawer.querySelector("[data-bag-close]");
    if (close) close.focus();
  }

  function closeBag() {
    var drawer = document.querySelector(".drawer");
    var scrim = document.querySelector(".scrim");
    if (!drawer || !scrim) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    scrim.classList.remove("is-on");
    document.body.classList.remove("is-locked");
    setTimeout(function () { if (!scrim.classList.contains("is-on")) scrim.hidden = true; }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------------- avisos ---------------- */

  var toastTimer = null;
  function toast(message, actionLabel, action) {
    var el = document.querySelector("[data-toast]");
    if (!el) return;
    el.innerHTML = '<span class="toast__text">' + message + "</span>";
    if (actionLabel) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "toast__action";
      b.textContent = actionLabel;
      b.addEventListener("click", function () {
        hideToast();
        if (action) action();
      });
      el.appendChild(b);
    }
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 4200);
  }

  function hideToast() {
    var el = document.querySelector("[data-toast]");
    if (el) el.classList.remove("is-on");
  }

  /* ---------------- ficha rápida ---------------- */

  function quickView(id) {
    var p = D.byId(id);
    if (!p) return;

    var dlg = document.createElement("dialog");
    dlg.className = "qv";
    dlg.setAttribute("aria-labelledby", "qv-title");
    dlg.innerHTML =
      '<button class="qv__close" type="button" data-qv-close aria-label="Cerrar ficha rápida">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>' +
      "</button>" +
      '<div class="qv__grid">' +
        '<div class="qv__media"><div class="art">' + artThumb(p, "30 20 340 580") + "</div></div>" +
        '<div class="qv__body">' +
          '<p class="eyebrow">' + D.categoryName(p.category) + "</p>" +
          '<h2 class="qv__title" id="qv-title">' + p.name + "</h2>" +
          '<p class="qv__tagline">' + p.tagline + "</p>" +
          '<p class="qv__price">' + money(p.price) +
            (p.oldPrice ? ' <s>' + money(p.oldPrice) + "</s>" : "") + "</p>" +
          '<div class="field">' +
            '<span class="field__label">Talla</span>' +
            '<div class="sizes sizes--sm" data-qv-sizes>' +
              p.sizes.map(function (s) {
                return '<button class="size" type="button" data-size="' + s + '">' + s + "</button>";
              }).join("") +
            "</div>" +
          "</div>" +
          '<button class="btn btn--gold btn--full" type="button" data-qv-add>Añadir a la bolsa</button>' +
          '<a class="qv__link" href="producto.html?id=' + p.id + '">Ver la ficha completa</a>' +
          '<p class="qv__note">Envío en 24–72 h · Devolución en 14 días</p>' +
        "</div>" +
      "</div>";

    document.body.appendChild(dlg);
    var selected = null;

    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
      var sizeBtn = e.target.closest("[data-size]");
      if (sizeBtn) {
        selected = sizeBtn.getAttribute("data-size");
        dlg.querySelectorAll("[data-size]").forEach(function (b) {
          b.classList.toggle("is-selected", b === sizeBtn);
          b.setAttribute("aria-pressed", String(b === sizeBtn));
        });
      }
      if (e.target.closest("[data-qv-close]")) dlg.close();
      if (e.target.closest("[data-qv-add]")) {
        if (!selected) {
          var box = dlg.querySelector("[data-qv-sizes]");
          box.classList.add("is-flagged");
          setTimeout(function () { box.classList.remove("is-flagged"); }, 900);
          return;
        }
        addToBag(p.id, selected, 1);
        dlg.close();
      }
    });

    dlg.addEventListener("close", function () { dlg.remove(); });
    dlg.showModal();

    var first = dlg.querySelector("[data-size]");
    if (first) first.focus();
  }

  /* ---------------- tarjetas y arte ---------------- */

  /* Foto del vestido si existe; si el archivo falta, la web dibuja el SVG
     de respaldo (initPhotoFallback) para que nunca quede un hueco roto. */
  function media(p, opts) {
    opts = opts || {};
    var alt = opts.alt || ("Vestido " + p.name + ", " + p.color);
    if (p.img) {
      return (
        '<img class="photo' + (opts.className ? " " + opts.className : "") + '"' +
          ' src="' + p.img + '"' +
          ' alt="' + alt + '"' +
          ' data-photo="' + p.id + '"' +
          ' data-shape="' + p.shape + '"' +
          ' data-palette="' + p.palette + '"' +
          ' data-seed="' + p.id + '"' +
          ' loading="' + (opts.eager ? "eager" : "lazy") + '"' +
          ' decoding="async">'
      );
    }
    return window.Art.build({
      shape: p.shape,
      palette: p.palette,
      seed: p.id,
      uid: opts.uid || ("m" + p.id + Math.random().toString(36).slice(2, 8)),
      viewBox: opts.viewBox || "0 0 400 620",
      label: alt
    });
  }

  function initPhotoFallback() {
    document.addEventListener("error", function (e) {
      var img = e.target;
      if (!img || img.tagName !== "IMG") return;
      var p = img.hasAttribute("data-photo") ? D.byId(img.getAttribute("data-photo")) : null;
      var shape = p ? p.shape : img.getAttribute("data-shape");
      var palette = p ? p.palette : img.getAttribute("data-palette");
      var seed = p ? p.id : (img.getAttribute("data-seed") || "");
      if (!shape || !palette) return;
      var alt = img.getAttribute("alt") || "Vestido Mistós";
      var holder = document.createElement("span");
      holder.className = "art photo-fallback";
      holder.setAttribute("aria-label", alt);
      holder.innerHTML = window.Art.build({
        shape: shape,
        palette: palette,
        seed: seed,
        uid: "f" + seed + Math.random().toString(36).slice(2, 7),
        label: alt
      });
      if (img.parentNode) img.parentNode.replaceChild(holder, img);
    }, true);
  }

  function productCard(p, opts) {
    opts = opts || {};
    var href = "producto.html?id=" + encodeURIComponent(p.id);
    var badge = p.badge ? '<span class="badge">' + p.badge + "</span>" : "";
    var price = money(p.price) + (p.oldPrice ? ' <s>' + money(p.oldPrice) + "</s>" : "");
    return (
      '<article class="card' + (opts.className ? " " + opts.className : "") + '" data-product="' + p.id + '">' +
        '<a class="card__media" href="' + href + '" aria-label="' + p.name + ", " + p.tagline +
          (p.badge ? ", " + p.badge : "") + ', ver vestido">' +
          media(p, { className: "card__art" }) +
          badge +
          '<span class="card__peek">Ver vestido</span>' +
        "</a>" +
        '<div class="card__body">' +
          '<p class="card__cat">' + D.categoryName(p.category) + "</p>" +
          '<h3 class="card__name"><a href="' + href + '">' + p.name + "</a></h3>" +
          '<p class="card__meta">' + p.color + " · " + p.fabric + "</p>" +
          '<div class="card__foot">' +
            '<span class="price">' + price + "</span>" +
            '<button class="btn btn--mini" type="button" data-quick="' + p.id + '">Añadir</button>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function paint(root) {
    /* Portada y categorías: foto propia si existe; si el archivo falta, el
       error de la imagen pinta el dibujo de respaldo (initPhotoFallback).
       Solo se usan cuando config.photos está puesto (hay fotos en la web). */
    (root || document).querySelectorAll("[data-photo][data-shape]:not(img)").forEach(function (el) {
      if (el.getAttribute("data-painted") === "1") return;
      if (!D.config.photos) return;
      el.innerHTML =
        '<img class="photo" src="' + el.getAttribute("data-photo") + '"' +
        ' alt="' + (el.getAttribute("data-label") || "Mistós") + '"' +
        ' data-shape="' + el.getAttribute("data-shape") + '"' +
        ' data-palette="' + el.getAttribute("data-palette") + '"' +
        ' data-seed="' + (el.getAttribute("data-seed") || "") + '"' +
        ' decoding="async">';
      el.setAttribute("data-painted", "1");
    });

    (root || document).querySelectorAll("[data-shape][data-palette]:not(img):not([data-photo])").forEach(function (el) {
      if (el.getAttribute("data-painted") === "1") return;
      el.innerHTML = window.Art.build({
        shape: el.getAttribute("data-shape"),
        palette: el.getAttribute("data-palette"),
        seed: el.getAttribute("data-seed") || "",
        uid: "p" + Math.random().toString(36).slice(2, 9),
        viewBox: el.getAttribute("data-viewbox") || "0 0 400 620",
        label: el.getAttribute("data-label") || "Vestido Mistós"
      });
      el.setAttribute("data-painted", "1");
    });
    (root || document).querySelectorAll("[data-static-art]").forEach(function (el) {
      if (el.getAttribute("data-painted") === "1") return;
      var parts = el.getAttribute("data-static-art").split("|");
      el.innerHTML = window.Art.build({
        shape: parts[0],
        palette: parts[1],
        uid: "s" + Math.random().toString(36).slice(2, 9)
      });
      el.setAttribute("data-painted", "1");
    });
  }

  /* ---------------- animaciones ---------------- */

  var io = null;
  function observeReveals(root) {
    if (!("IntersectionObserver" in window) || prefersReduced()) {
      (root || document).querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    (root || document).querySelectorAll(".reveal:not(.is-in)").forEach(function (el) { io.observe(el); });
  }

  function prefersReduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------------- whatsapp ---------------- */

  function whatsapp(message) {
    return "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(message);
  }

  /* ---------------- arranque ---------------- */

  function initHeader() {
    var head = document.querySelector(".site-head");
    if (!head) return;
    var onScroll = function () {
      head.classList.toggle("is-stuck", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (toggle && nav) {
      var setNav = function (open) {
        head.classList.toggle("is-nav-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
        document.body.classList.toggle("is-locked", open);
      };
      toggle.addEventListener("click", function () {
        setNav(!head.classList.contains("is-nav-open"));
      });
      nav.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { setNav(false); });
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && head.classList.contains("is-nav-open")) setNav(false);
      });
    }
  }

  function initDrawer() {
    var scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.hidden = true;
    scrim.addEventListener("click", closeBag);

    var drawer = document.createElement("aside");
    drawer.className = "drawer";
    drawer.setAttribute("aria-label", "Tu bolsa");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = drawerMarkup();
    document.body.appendChild(scrim);
    document.body.appendChild(drawer);

    drawer.addEventListener("click", function (e) {
      if (e.target.closest("[data-bag-close]")) { closeBag(); return; }
      if (e.target.closest("[data-open-bag]")) return;
      var line = e.target.closest(".bag-line");
      if (!line) return;
      var key = line.getAttribute("data-key");
      if (e.target.closest("[data-bag-inc]")) {
        var inc = bag.filter(function (it) { return lineKey(it) === key; })[0];
        setQty(key, (inc ? inc.qty : 0) + 1);
      } else if (e.target.closest("[data-bag-dec]")) {
        var dec = bag.filter(function (it) { return lineKey(it) === key; })[0];
        setQty(key, (dec ? dec.qty : 0) - 1);
      } else if (e.target.closest("[data-bag-remove]")) {
        removeLine(key);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeBag();
    });
  }

  function initGlobalClicks() {
    document.addEventListener("click", function (e) {
      var quick = e.target.closest("[data-quick]");
      if (quick) {
        e.preventDefault();
        quickView(quick.getAttribute("data-quick"));
        return;
      }
      var open = e.target.closest("[data-open-bag]");
      if (open) {
        e.preventDefault();
        openBag();
      }
    });
  }

  function initForms() {
    var contact = document.querySelector('[data-form="contact"]');
    if (contact) {
      contact.addEventListener("submit", function (e) {
        e.preventDefault();
        var data = new FormData(contact);
        var msg =
          "Hola Mistós, soy " + (data.get("nombre") || "") + ".\n" +
          "Me interesa: " + (data.get("tipo") || "un vestido") + ".\n" +
          "Fecha del evento: " + (data.get("fecha") || "por confirmar") + ".\n" +
          "Teléfono: " + (data.get("telefono") || "") + "\n" +
          "Mensaje: " + (data.get("mensaje") || "");
        window.open(whatsapp(msg), "_blank", "noopener");
        toast("Abriendo WhatsApp con tu mensaje ✦");
        contact.reset();
      });
    }
    var news = document.querySelector('[data-form="newsletter"]');
    if (news) {
      news.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = news.querySelector('input[type="email"]');
        try { localStorage.setItem("mistos.news", input ? input.value : "1"); } catch (err) {}
        toast("Gracias. Te avisaremos de cada nueva colección.");
        news.reset();
      });
    }
  }

  function initMisc() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
    paint(document);
    observeReveals(document);
    document.querySelectorAll("main img, main .art").forEach(function (el) {
      el.classList.add("is-loaded");
    });
  }

  function init() {
    loadBag();
    initHeader();
    initDrawer();
    initGlobalClicks();
    initForms();
    initPhotoFallback();
    initMisc();
    sync();

    window.addEventListener("storage", function (e) {
      if (e.key === KEY) { loadBag(); sync(); }
    });
  }

  window.App = {
    money: money,
    addToBag: addToBag,
    setQty: setQty,
    removeLine: removeLine,
    clearBag: clearBag,
    bag: function () { return bag.slice(); },
    count: count,
    subtotal: subtotal,
    openBag: openBag,
    closeBag: closeBag,
    toast: toast,
    quickView: quickView,
    productCard: productCard,
    media: media,
    paint: paint,
    observeReveals: observeReveals,
    whatsapp: whatsapp,
    lineKey: lineKey
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

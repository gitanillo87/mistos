/* =========================================================
   MISTÓS — ficha de producto
   ========================================================= */
(function () {
  "use strict";

  var D = window.MISTOS;
  var product = null;
  var size = null;
  var qty = 1;
  var views = [
    { id: "total", label: "Completo", vb: "0 0 400 620", cls: "is-total" },
    { id: "cuerpo", label: "Cuerpo", vb: "96 56 208 268", cls: "is-cuerpo" },
    { id: "falda", label: "Falda", vb: "26 316 348 300", cls: "is-falda" }
  ];
  var viewIndex = 0;

  function q(sel, root) { return (root || document).querySelector(sel); }

  function init() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    product = id ? D.byId(id) : null;

    if (!product) {
      var view = q("[data-product-view]");
      var missing = q("[data-product-missing]");
      if (view) view.hidden = true;
      if (missing) missing.hidden = false;
      document.title = "Pieza no encontrada · Mistós";
      return;
    }

    document.title = product.name + " · Mistós";
    q("[data-crumb-cat]").textContent = D.categoryName(product.category);
    q("[data-crumb-cat]").href = "coleccion.html?categoria=" + product.category;
    q("[data-crumb-name]").textContent = product.name;

    q("[data-cat]").textContent = D.categoryName(product.category);
    q("[data-name]").textContent = product.name;
    q("[data-tagline]").textContent = product.tagline;
    q("[data-desc]").textContent = product.desc;
    q("[data-fabric]").textContent = product.fabric;
    q("[data-color]").textContent = product.color;

    var price = window.App.money(product.price);
    q("[data-price]").innerHTML = price + (product.oldPrice
      ? ' <s class="price__old">' + window.App.money(product.oldPrice) + "</s>" : "");

    var badge = q("[data-badge]");
    if (product.badge) {
      badge.textContent = product.badge;
      badge.hidden = false;
    }

    var swatch = q("[data-swatch]");
    if (swatch) swatch.style.background = D.palette(product.palette).mid;

    renderViews();
    renderSizes();
    renderDetails();
    renderRelated();
    bindQty();
    bindAdd();
    bindWa();
    bindTryOn();
  }

  function bindTryOn() {
    document.querySelectorAll("[data-tryon]").forEach(function (a) {
      a.href = "probador.html?id=" + encodeURIComponent(product.id);
    });
  }

  function renderViews() {
    var main = q("[data-main-art]");
    var thumbs = q("[data-thumbs]");
    if (!main || !thumbs) return;

    function setMain(i) {
      viewIndex = i;
      var v = views[i];
      main.className = "art pdp__stage-art " + v.cls;
      main.innerHTML = window.App.media(product, {
        className: "pdp__photo " + v.cls,
        viewBox: v.vb,
        alt: product.name + " · " + v.label,
        eager: i === 0,
        uid: "m" + Math.random().toString(36).slice(2, 8)
      });
      thumbs.querySelectorAll("[data-view]").forEach(function (b) {
        var on = Number(b.getAttribute("data-view")) === i;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
    }

    thumbs.innerHTML = views.map(function (v, i) {
      return (
        '<button class="thumb' + (i === 0 ? " is-on" : "") + '" type="button" data-view="' + i +
        '" aria-pressed="' + (i === 0) + '">' +
          window.App.media(product, {
            className: "thumb__photo " + v.cls,
            viewBox: v.vb,
            alt: v.label,
            uid: "t" + i + product.id
          }) +
          '<span class="thumb__label">' + v.label + "</span>" +
        "</button>"
      );
    }).join("");

    thumbs.addEventListener("click", function (e) {
      var b = e.target.closest("[data-view]");
      if (b) setMain(Number(b.getAttribute("data-view")));
    });

    setMain(0);
  }

  function renderSizes() {
    var box = q("[data-sizes]");
    if (!box) return;
    box.innerHTML = product.sizes.map(function (s) {
      return '<button class="size" type="button" data-size="' + s + '" aria-pressed="false">' + s + "</button>";
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-size]");
      if (!b) return;
      size = b.getAttribute("data-size");
      box.querySelectorAll("[data-size]").forEach(function (x) {
        x.classList.toggle("is-selected", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      var hint = q("[data-size-hint]");
      if (hint) hint.textContent = "Talla " + size + " seleccionada";
      updateWa();
    });
  }

  function renderDetails() {
    var list = q("[data-details]");
    if (list) {
      list.innerHTML = product.details.map(function (d) { return "<li>" + d + "</li>"; }).join("");
    }
    var care = q("[data-care]");
    if (care) care.textContent = product.care;
  }

  function renderRelated() {
    var grid = q("[data-related]");
    if (!grid) return;
    var list = D.products.filter(function (p) {
      return p.id !== product.id && p.category === product.category;
    });
    D.products.forEach(function (p) {
      if (list.length >= 3) return;
      if (p.id !== product.id && list.indexOf(p) === -1) list.push(p);
    });
    grid.innerHTML = list.slice(0, 3)
      .map(function (p) { return window.App.productCard(p); }).join("");
    window.App.paint(grid);
    window.App.observeReveals(grid);
  }

  function bindQty() {
    var box = q("[data-qty]");
    if (!box) return;
    var out = box.querySelector("[data-qty-value]");
    box.addEventListener("click", function (e) {
      if (e.target.closest("[data-qty-inc]")) qty = Math.min(10, qty + 1);
      if (e.target.closest("[data-qty-dec]")) qty = Math.max(1, qty - 1);
      if (out) out.textContent = String(qty);
    });
  }

  function bindAdd() {
    var btn = q("[data-add]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (!size) {
        var box = q("[data-sizes]");
        if (box) {
          box.classList.add("is-flagged");
          setTimeout(function () { box.classList.remove("is-flagged"); }, 900);
        }
        var hint = q("[data-size-hint]");
        if (hint) hint.textContent = "Elige tu talla para continuar";
        return;
      }
      window.App.addToBag(product.id, size, qty);
      updateWa();
    });
  }

  function bindWa() { updateWa(); }

  function updateWa() {
    var link = q("[data-wa]");
    if (!link) return;
    var msg = "Hola Mistós, me interesa el vestido " + product.name +
      " (talla " + (size || "por confirmar") + ", " + qty + " ud.) — " + window.location.href;
    link.href = window.App.whatsapp(msg);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

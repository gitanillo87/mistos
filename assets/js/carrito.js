/* =========================================================
   MISTÓS — bolsa y tramitación por WhatsApp
   ========================================================= */
(function () {
  "use strict";

  var D = window.MISTOS;
  var CFG = D.config;

  function q(sel) { return document.querySelector(sel); }

  function init() {
    var lines = q("[data-bag-lines]");
    if (!lines) return;

    lines.addEventListener("click", function (e) {
      var line = e.target.closest(".bag-line");
      if (!line) return;
      var key = line.getAttribute("data-key");
      var item = window.App.bag().filter(function (it) { return window.App.lineKey(it) === key; })[0];
      if (!item) return;
      if (e.target.closest("[data-bag-inc]")) window.App.setQty(key, item.qty + 1);
      if (e.target.closest("[data-bag-dec]")) window.App.setQty(key, item.qty - 1);
      if (e.target.closest("[data-bag-remove]")) window.App.removeLine(key);
    });

    var clear = q("[data-clear]");
    if (clear) {
      clear.addEventListener("click", function () {
        if (window.confirm("¿Vaciar la bolsa?")) window.App.clearBag();
      });
    }

    document.addEventListener("mistos:bag", render);
    render();
  }

  function render() {
    var bag = window.App.bag();
    var view = q("[data-bag-view]");
    var empty = q("[data-bag-empty]");
    var lines = q("[data-bag-lines]");
    var summary = q("[data-bag-summary]");

    if (!bag.length) {
      if (view) view.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    if (view) view.hidden = false;
    if (empty) empty.hidden = true;
    if (summary) summary.hidden = false;

    lines.innerHTML = bag.map(function (it) {
      var p = D.byId(it.id);
      var key = window.App.lineKey(it);
      return (
        '<article class="bag-line bag-line--wide" data-key="' + key + '">' +
          '<a class="bag-line__media" href="producto.html?id=' + p.id + '">' +
            window.Art.build({
              shape: p.shape,
              palette: p.palette,
              seed: p.id,
              uid: "c" + p.id + it.size,
              viewBox: "60 40 280 560",
              label: p.name
            }) +
          "</a>" +
          '<div class="bag-line__body">' +
            '<p class="bag-line__cat">' + D.categoryName(p.category) + "</p>" +
            '<a class="bag-line__name" href="producto.html?id=' + p.id + '">' + p.name + "</a>" +
            '<p class="bag-line__meta">Talla ' + it.size + " · " + p.color + "</p>" +
            '<p class="bag-line__meta bag-line__meta--soft">' + p.fabric + "</p>" +
          "</div>" +
          '<div class="bag-line__controls">' +
            '<div class="qty">' +
              '<button type="button" data-bag-dec aria-label="Quitar una unidad">−</button>' +
              "<span>" + it.qty + "</span>" +
              '<button type="button" data-bag-inc aria-label="Añadir una unidad">+</button>' +
            "</div>" +
            '<span class="bag-line__price">' + window.App.money(p.price * it.qty) + "</span>" +
            '<button class="bag-line__remove" type="button" data-bag-remove>Quitar</button>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    var sub = window.App.subtotal();
    var ship = sub >= CFG.freeShippingFrom ? 0 : CFG.shippingCost;
    var total = sub + ship;
    var missing = Math.max(0, CFG.freeShippingFrom - sub);
    var pct = Math.min(100, Math.round((sub / CFG.freeShippingFrom) * 100));

    var subEl = q("[data-sub]");
    var shipEl = q("[data-ship]");
    var totalEl = q("[data-total]");
    if (subEl) subEl.textContent = window.App.money(sub);
    if (shipEl) shipEl.innerHTML = ship === 0
      ? '<span class="is-free">Gratis</span>'
      : window.App.money(ship);
    if (totalEl) totalEl.textContent = window.App.money(total);

    var bar = q("[data-progress]");
    if (bar) bar.style.width = pct + "%";
    var ptext = q("[data-progress-text]");
    if (ptext) {
      ptext.innerHTML = ship === 0
        ? "Envío gratuito incluido ✦"
        : "Te faltan <strong>" + window.App.money(missing) + "</strong> para el envío gratuito";
    }
    var shipped = q("[data-shipping-note]");
    if (shipped) {
      shipped.textContent = ship === 0
        ? "Envío gratuito · entrega en 24–72 h"
        : "Envío " + window.App.money(ship) + " · gratuito desde " + window.App.money(CFG.freeShippingFrom);
    }

    var wa = q("[data-wa-checkout]");
    if (wa) {
      var rows = bag.map(function (it) {
        var p = D.byId(it.id);
        return it.qty + "× " + p.name + " — talla " + it.size + " — " +
          window.App.money(p.price * it.qty);
      });
      var msg =
        "Hola Mistós, quiero tramitar este pedido:\n\n" +
        rows.join("\n") + "\n\n" +
        "Subtotal: " + window.App.money(sub) + "\n" +
        "Envío: " + (ship === 0 ? "Gratis" : window.App.money(ship)) + "\n" +
        "Total: " + window.App.money(total) + "\n\n" +
        "Nombre y apellidos:\nDirección de entrega:\nFecha del evento:";
      wa.href = window.App.whatsapp(msg);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

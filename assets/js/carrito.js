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
    bindPay();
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
            window.App.media(p, {
              viewBox: "60 40 280 560",
              alt: p.name + ", talla " + it.size,
              uid: "c" + p.id + it.size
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

    lastTotal = total;
    paintPay(total);
  }

  /* ---------------- PayPal ---------------- */

  var PP = CFG.paypal;
  var lastTotal = 0;
  var sdkQueue = [];
  var mountedTotal = -1;

  function bagSummary() {
    return window.App.bag().map(function (it) {
      var p = D.byId(it.id);
      return p.name + " (talla " + it.size + ") ×" + it.qty;
    }).join(", ");
  }

  function whenSdk(cb) {
    if (window.paypal && window.paypal.Buttons) return cb();
    sdkQueue.push(cb);
    if (document.getElementById("paypal-sdk")) return;
    var s = document.createElement("script");
    s.id = "paypal-sdk";
    s.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(PP.clientId) +
      "&currency=" + encodeURIComponent(PP.currency) + "&intent=capture&components=buttons";
    s.onload = function () {
      var queue = sdkQueue.splice(0);
      queue.forEach(function (fn) { try { fn(); } catch (e) {} });
    };
    s.onerror = function () {
      window.App.toast("No se ha podido cargar PayPal. Revisa la conexión o paga por WhatsApp.");
    };
    document.head.appendChild(s);
  }

  function mountSdk(box, total) {
    if (mountedTotal === total && box.childNodes.length) return;
    mountedTotal = total;
    whenSdk(function () {
      box.innerHTML = "";
      window.paypal.Buttons({
        style: { layout: "vertical", shape: "rect", color: "gold", label: "paypal", height: 48 },
        createOrder: function (data, actions) {
          return actions.order.create({
            intent: "CAPTURE",
            purchase_units: [{
              description: "Mistós · " + bagSummary(),
              amount: { value: total.toFixed(2), currency_code: PP.currency }
            }]
          });
        },
        onApprove: function (data, actions) {
          return actions.order.capture().then(function () {
            finishOrder(data.orderID, "paypal");
          });
        },
        onError: function () {
          window.App.toast("PayPal no ha completado el pago. Puedes reintentarlo o escribirnos.");
        }
      }).render(box);
    });
  }

  function paintPay(total) {
    var link = q("[data-paypal-link]");
    var note = q("[data-paypal-note]");
    var sdk = q("[data-paypal-buttons]");
    var demo = q("[data-paypal-demo]");
    if (!link) return;

    if (PP.clientId) {
      link.hidden = true;
      if (demo) demo.hidden = true;
      if (sdk) {
        sdk.hidden = false;
        mountSdk(sdk, total);
      }
      if (note) note.textContent = "Pago protegido por PayPal. No guardamos los datos de tu tarjeta.";
      return;
    }

    if (sdk) sdk.hidden = true;
    link.hidden = false;

    var real = PP.me && PP.me !== "mistospago";
    if (demo) demo.hidden = real;
    if (real) {
      link.href = "https://www.paypal.me/" + encodeURIComponent(PP.me) + "/" +
        Math.round(total) + PP.currency;
      link.removeAttribute("data-pay-demo");
      if (note) note.textContent = "Se abre PayPal con " + window.App.money(total) +
        " ya puesto. Elige cómo pagar.";
    } else {
      link.href = "#";
      link.setAttribute("data-pay-demo", "1");
      if (note) note.textContent = "Modo demo: pon tu client-id o tu usuario de PayPal.me en data.js y esto cobra de verdad.";
    }
  }

  function finishOrder(orderId, mode) {
    var bag = window.App.bag();
    var total = lastTotal;
    var rows = bag.map(function (it) {
      var p = D.byId(it.id);
      return it.qty + "× " + p.name + " — talla " + it.size;
    });
    var msg =
      "Hola Mistós, acabo de pagar el pedido " + orderId + ".\n\n" +
      rows.join("\n") + "\n\nTotal: " + window.App.money(total) + "\n\n" +
      "Nombre y apellidos:\nDirección de entrega:\nFecha del evento:";

    window.App.clearBag();

    var done = q("[data-order-done]");
    var text = q("[data-order-text]");
    var waLink = q("[data-order-wa]");
    var view = q("[data-bag-view]");
    var empty = q("[data-bag-empty]");
    if (view) view.hidden = true;
    if (empty) empty.hidden = true;
    if (text) {
      text.textContent = "Pedido " + orderId + " · " + window.App.money(total) +
        (mode === "demo" ? " (pago simulado en modo demo)" : " cobrado con PayPal") +
        ". Te escribimos para confirmar talla y dirección.";
    }
    if (waLink) waLink.href = window.App.whatsapp(msg);
    if (done) {
      done.hidden = false;
      done.scrollIntoView({ block: "start", behavior: "auto" });
    }
    window.App.toast("Pago completado · pedido " + orderId);
  }

  function demoPay() {
    var id = "MST-" + String(Math.floor(Math.random() * 900000) + 100000);
    if (!window.confirm("Modo demo: simular un pago de " + window.App.money(lastTotal) + "?")) return;
    finishOrder(id, "demo");
  }

  function bindPay() {
    var link = q("[data-paypal-link]");
    if (link) {
      link.addEventListener("click", function (e) {
        if (link.getAttribute("data-pay-demo") !== "1") return;
        e.preventDefault();
        demoPay();
      });
    }
    var demo = q("[data-paypal-demo]");
    if (demo) demo.addEventListener("click", demoPay);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

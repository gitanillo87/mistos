/* =========================================================
   MISTÓS — colección: filtros, búsqueda y orden
   ========================================================= */
(function () {
  "use strict";

  var D = window.MISTOS;
  var state = { cat: "todos", size: "", sort: "destacados", q: "" };
  var grid, countEl, emptyEl, titleEl;

  function init() {
    grid = document.querySelector("[data-grid]");
    if (!grid) return;
    countEl = document.querySelector("[data-count]");
    emptyEl = document.querySelector("[data-empty]");
    titleEl = document.querySelector("[data-collection-title]");

    var params = new URLSearchParams(window.location.search);
    var cat = params.get("categoria");
    if (cat && D.categories.some(function (c) { return c.id === cat; })) state.cat = cat;

    buildChips();
    buildSizes();
    bind();
    render();
  }

  function norm(text) {
    var s = String(text);
    if (s.normalize) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return s.toLowerCase();
  }

  function buildChips() {
    var box = document.querySelector("[data-chips]");
    if (!box) return;
    var html = chip("todos", "Todos");
    D.categories.forEach(function (c) { html += chip(c.id, c.name); });
    box.innerHTML = html;
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      state.cat = b.getAttribute("data-cat");
      box.querySelectorAll("[data-cat]").forEach(function (x) {
        x.classList.toggle("is-on", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      syncUrl();
      render();
    });
  }

  function chip(id, label) {
    var on = state.cat === id;
    return (
      '<button class="chip' + (on ? " is-on" : "") + '" type="button" data-cat="' + id +
      '" aria-pressed="' + on + '">' + label + "</button>"
    );
  }

  function buildSizes() {
    var sel = document.querySelector("[data-size]");
    if (!sel) return;
    var all = {};
    D.products.forEach(function (p) { p.sizes.forEach(function (s) { all[s] = true; }); });
    Object.keys(all).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (s) {
      var o = document.createElement("option");
      o.value = s;
      o.textContent = "Talla " + s;
      sel.appendChild(o);
    });
  }

  function bind() {
    var search = document.querySelector("[data-search]");
    var timer = null;
    if (search) {
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = norm(search.value.trim());
          render();
        }, 160);
      });
    }
    var sort = document.querySelector("[data-sort]");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        render();
      });
    }
    var size = document.querySelector("[data-size]");
    if (size) {
      size.addEventListener("change", function () {
        state.size = size.value;
        render();
      });
    }
    document.querySelectorAll("[data-clear]").forEach(function (clear) {
      clear.addEventListener("click", function () {
        state = { cat: "todos", size: "", sort: "destacados", q: "" };
        if (search) search.value = "";
        if (sort) sort.value = "destacados";
        if (size) size.value = "";
        document.querySelectorAll("[data-chips] [data-cat]").forEach(function (b) {
          var on = b.getAttribute("data-cat") === "todos";
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", String(on));
        });
        syncUrl();
        render();
      });
    });
  }

  function syncUrl() {
    try {
      var url = new URL(window.location.href);
      if (state.cat === "todos") url.searchParams.delete("categoria");
      else url.searchParams.set("categoria", state.cat);
      window.history.replaceState({}, "", url);
    } catch (e) {}
  }

  function filtered() {
    var list = D.products.slice();
    if (state.cat !== "todos") {
      list = list.filter(function (p) { return p.category === state.cat; });
    }
    if (state.size) {
      list = list.filter(function (p) { return p.sizes.indexOf(state.size) !== -1; });
    }
    if (state.q) {
      list = list.filter(function (p) {
        var hay = norm([p.name, p.color, p.fabric, p.tagline, D.categoryName(p.category)].join(" "));
        return hay.indexOf(state.q) !== -1;
      });
    }
    if (state.sort === "precio-asc") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "precio-desc") list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "nombre") list.sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
    else if (state.sort === "nuevos") {
      list.sort(function (a, b) {
        return (b.badge === "Nuevo" ? 1 : 0) - (a.badge === "Nuevo" ? 1 : 0);
      });
    }
    return list;
  }

  function render() {
    var list = filtered();
    if (countEl) countEl.textContent = list.length === 1 ? "1 vestido" : list.length + " vestidos";
    if (titleEl) {
      titleEl.textContent = state.cat === "todos" ? "La colección" : D.categoryName(state.cat);
    }
    if (!list.length) {
      grid.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }
    if (emptyEl) emptyEl.hidden = true;
    grid.innerHTML = list.map(function (p) { return window.App.productCard(p); }).join("");
    window.App.paint(grid);
    window.App.observeReveals(grid);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

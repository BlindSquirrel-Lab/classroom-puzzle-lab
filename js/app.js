// Classroom Puzzle Lab: app shell.
// Each game calls PuzzleLab.registerGame({...}) in its own file.
// The shell draws the home screen and switches between games using the
// address bar (#word-guess, #category-match ...), so Back works.
(function () {
  var games = [];
  var packResult = null;
  var cleanup = null;

  // Small helper to build elements without writing HTML strings.
  // Text always goes in as text, so teacher words can never break the page.
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.indexOf("on") === 0 && typeof v === "function") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    });
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function registerGame(game) { games.push(game); }

  function renderHome(app) {
    document.title = "Classroom Puzzle Lab";
    app.appendChild(el("h1", { class: "page-title", text: "Pick a puzzle" }));
    var grid = el("div", { class: "game-grid" });
    games.forEach(function (g) {
      grid.appendChild(el("a", { class: "game-card accent-" + g.accent, href: "#" + g.id }, [
        el("span", { class: "game-card-title", text: g.title }),
        el("span", { class: "game-card-desc", text: g.description })
      ]));
    });
    app.appendChild(grid);
  }

  function renderGame(app, game) {
    document.title = game.title + " · Classroom Puzzle Lab";
    app.appendChild(el("div", { class: "game-header" }, [
      el("a", { class: "btn btn-quiet back-link", href: "#", text: "← All puzzles" }),
      el("h1", { class: "page-title", text: game.title })
    ]));
    var holder = el("section", { class: "game-area", "aria-label": game.title });
    app.appendChild(holder);
    cleanup = game.mount(holder, packResult.pack) || null;
  }

  function route() {
    if (typeof cleanup === "function") cleanup();
    cleanup = null;
    var app = document.getElementById("app");
    app.innerHTML = "";
    var id = (location.hash || "").replace("#", "");
    var game = games.filter(function (g) { return g.id === id; })[0];
    if (game) renderGame(app, game); else renderHome(app);
    window.scrollTo(0, 0);
  }

  function renderFooter() {
    var f = document.getElementById("footer");
    if (!f) return;
    var text = "Words from: " + packResult.pack.packName;
    if (packResult.source === "saved") text += " (saved on this computer)";
    f.textContent = text;
  }

  function start() {
    packResult = window.PackLoader.load();
    renderFooter();
    window.addEventListener("hashchange", route);
    route();
  }

  window.PuzzleLab = {
    registerGame: registerGame,
    start: start,
    el: el,
    shuffle: shuffle,
    pick: pick
  };
})();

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

  // A game may add tagline: a short line for its card on the site home page.
  function registerGame(game) { games.push(game); }
  function listGames() { return games.slice(); }

  // ---------- Levels ----------
  // Most games have 3 levels. A game can list its own (for example
  // levels: ["easy", "medium", "intermediate", "challenge"]) when it registers.
  // Language games can add an "ESL" level (esl: true when they register). It sits to the
  // left of Easy, uses English-learner words, and gives the same help as Easy.
  var LEVEL_NAMES = { esl: "ESL", easy: "Easy", medium: "Medium", intermediate: "Intermediate", challenge: "Challenge", expert: "Expert" };
  var LEVEL_ORDER = ["easy", "medium", "challenge"];
  function gameLevels(game) {
    var list = (game && game.levels) || LEVEL_ORDER;
    return game && game.esl ? ["esl"].concat(list) : list;
  }
  function findGame(id) { for (var i = 0; i < games.length; i++) if (games[i].id === id) return games[i]; return null; }

  function remembered(game) {
    var v = window.PackLoader.safeGet("puzzleLab.level." + game.id);
    return gameLevels(game).indexOf(v) !== -1 ? v : "";
  }

  // Which level a game opens at. Order:
  // 1. Teacher locked a level in the pack  2. Level in the link (?level=easy)
  // 3. Teacher's starting level in the pack  4. Last level used on this computer  5. Game default
  function resolveLevel(game, params) {
    // A demo always plays the game's demo level and never counts for stars.
    if (params.demo) return { level: game.demoLevel || "easy", locked: false, demo: {} };
    var s = packResult.pack.settings[game.settingsKey] || {};
    var ok = gameLevels(game);
    if (s.lockLevel && ok.indexOf(s.level) !== -1) return { level: s.level, locked: true };
    var fromLink = String(params.level || "").toLowerCase();
    if (ok.indexOf(fromLink) !== -1) return { level: fromLink, locked: false };
    if (ok.indexOf(s.level) !== -1) return { level: s.level, locked: false };
    return { level: remembered(game) || game.defaultLevel || "medium", locked: false };
  }

  // ---------- Mastery ----------
  // Win 3 rounds in a row and the game offers the next level up.
  // Miss 2 rounds in a row and it offers to step back down.
  // Progress is saved on this computer only (there are no student accounts).
  var WINS_TO_MOVE_UP = 3, MISSES_TO_MOVE_DOWN = 2;

  function readMastery(gameId) {
    try { return JSON.parse(window.PackLoader.safeGet("puzzleLab.mastery." + gameId)) || {}; } catch (e) { return {}; }
  }

  // order() gives the levels shown right now, easiest first.
  function makeTracker(gameId, levelInfo, enabled, setLevel, order) {
    var box = el("div", { class: "mastery", "aria-live": "polite" });
    if (!enabled) { box.hidden = true; return { box: box, result: function () {}, levelChanged: function () {} }; }

    var state = readMastery(gameId);
    if (state.level !== levelInfo.level) state = { level: levelInfo.level, wins: 0, misses: 0 };
    var note = el("p", { class: "mastery-note" });
    var banner = el("div", { class: "mastery-banner", hidden: true });
    box.appendChild(note);
    box.appendChild(banner);

    function save() { window.PackLoader.safeSet("puzzleLab.mastery." + gameId, JSON.stringify(state)); }

    // The hardest level shown (Challenge, or Expert in Factor Drop) has no level above it.
    function top() { var list = order(); return list[list.length - 1]; }
    // The ESL level has no stars and no level-up offers.
    function esl() { return state.level === "esl"; }

    function drawNote() {
      note.innerHTML = "";
      box.hidden = esl();
      if (esl()) return;
      if (state.level === top()) {
        note.appendChild(document.createTextNode("Wins in a row at " + LEVEL_NAMES[state.level] + ": " + state.wins + " "));
        note.appendChild(el("span", { class: "mastery-star earned", "aria-hidden": "true", text: "★" }));
        return;
      }
      note.appendChild(document.createTextNode("Wins in a row (" + WINS_TO_MOVE_UP + " to level up): "));
      for (var i = 0; i < WINS_TO_MOVE_UP; i++) {
        note.appendChild(el("span", { class: "mastery-star" + (i < state.wins ? " earned" : ""), "aria-hidden": "true", text: i < state.wins ? "★" : "☆" }));
      }
      note.appendChild(el("span", { class: "sr-only", text: state.wins + " of " + WINS_TO_MOVE_UP }));
    }

    function offer(direction) {
      var list = order();
      var i = list.indexOf(state.level);
      if (i === -1) return;
      var next = list[direction === "up" ? i + 1 : i - 1];
      if (!next) return;
      banner.innerHTML = "";
      banner.appendChild(el("p", {
        class: "mastery-text",
        text: direction === "up"
          ? "You mastered " + LEVEL_NAMES[state.level] + "! Ready for " + LEVEL_NAMES[next] + "?"
          : "These are tricky! Want to practice at " + LEVEL_NAMES[next] + " for a while?"
      }));
      banner.appendChild(el("div", { class: "button-row" }, [
        el("button", { type: "button", class: "btn btn-primary", text: (direction === "up" ? "Move up to " : "Go to ") + LEVEL_NAMES[next], onclick: function () { banner.hidden = true; setLevel(next); } }),
        el("button", { type: "button", class: "btn", text: "Stay here", onclick: function () {
          banner.hidden = true;
          if (direction === "up") state.wins = 0; else state.misses = 0;
          save(); drawNote();
        } })
      ]));
      banner.hidden = false;
    }

    drawNote();
    return {
      box: box,
      // Games call this when a round ends: won = true or false.
      result: function (won) {
        if (esl()) return;
        if (won) { state.wins++; state.misses = 0; } else { state.misses++; state.wins = 0; }
        save(); drawNote();
        if (state.wins >= WINS_TO_MOVE_UP && state.level !== top()) offer("up");
        else if (state.misses >= MISSES_TO_MOVE_DOWN && state.level !== "easy") offer("down");
        else banner.hidden = true;
      },
      levelChanged: function (lv) {
        state = { level: lv, wins: 0, misses: 0 };
        banner.hidden = true;
        save(); drawNote();
      }
    };
  }

  // Level buttons (or a "set by your teacher" note when locked), plus mastery stars.
  // The returned element has .mastery.result(won) for games to report each round.
  // wrap.setLevels(list) shows only some of the game's levels (for example,
  // Intermediate only in one activity). If the current level is hidden, it moves to Medium.
  function levelPicker(gameId, levelInfo, onChange) {
    var all = gameLevels(findGame(gameId)), shown = all.slice();
    var wrap = el("div", { class: "level-wrap" });
    var masteryOn = packResult.pack.settings.mastery !== false && !levelInfo.locked && !levelInfo.demo && !presenting();
    if (levelInfo.locked) {
      wrap.appendChild(el("p", { class: "level-locked" }, [
        el("span", { class: "label", text: "Level:" }),
        LEVEL_NAMES[levelInfo.level] + " (set by your teacher)"
      ]));
    }
    var row = el("div", { class: "button-row level-row", role: "group", "aria-label": "Level", hidden: levelInfo.locked });
    var buttons = {};
    var tracker;
    function choose(key) {
      Object.keys(buttons).forEach(function (k) { buttons[k].setAttribute("aria-pressed", k === key ? "true" : "false"); });
      window.PackLoader.safeSet("puzzleLab.level." + gameId, key);
      levelInfo.level = key;
      tracker.levelChanged(key);
      onChange(key);
    }
    all.forEach(function (key) {
      buttons[key] = el("button", {
        type: "button", class: "btn" + (key === "esl" ? " level-esl" : ""),
        "aria-pressed": key === levelInfo.level ? "true" : "false",
        title: key === "esl" ? "Words and help for English learners" : null,
        text: LEVEL_NAMES[key],
        onclick: function () { if (levelInfo.level !== key) choose(key); }
      });
      row.appendChild(buttons[key]);
    });
    tracker = makeTracker(gameId, levelInfo, masteryOn, choose, function () { return shown.filter(function (k) { return k !== "esl"; }); });
    wrap.appendChild(row);
    wrap.appendChild(tracker.box);
    wrap.mastery = tracker;
    wrap.setLevels = function (list) {
      shown = all.filter(function (k) { return list.indexOf(k) !== -1; });
      all.forEach(function (k) { buttons[k].hidden = shown.indexOf(k) === -1; });
      if (shown.indexOf(levelInfo.level) === -1 && !levelInfo.locked) choose(shown.indexOf("medium") !== -1 ? "medium" : shown[0]);
    };
    return wrap;
  }

  // Clears remembered levels and mastery stars on this computer (for shared Chromebooks).
  function startFresh() {
    var keys = [];
    try { for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); } catch (e) { return; }
    keys.forEach(function (k) {
      if (k.indexOf("puzzleLab.level.") === 0 || k.indexOf("puzzleLab.mastery.") === 0) window.PackLoader.safeSet(k, null);
    });
  }

  // Items with no level tag show at every level; tagged items only at their level.
  function forLevel(items, level) {
    return items.filter(function (x) { return !x.level || x.level === level; });
  }

  // ---------- Puzzle index: search and filters on the home page ----------
  // Tags come from js/catalog.js. The choices are kept for this browser tab,
  // so they are still there after playing a game and coming back.
  var SUBJECTS = ["Math", "Language", "ESL", "Science", "Logic"];
  var FILTER_KEY = "puzzleLab.homeFilters";
  function loadFilters() {
    try { var f = JSON.parse(sessionStorage.getItem(FILTER_KEY) || "null"); if (f) return f; } catch (e) {}
    return { text: "", subject: "", grade: "", thinking: false };
  }
  function saveFilters(f) { try { sessionStorage.setItem(FILTER_KEY, JSON.stringify(f)); } catch (e) {} }
  function tagsFor(g) {
    var t = (window.PuzzleCatalog || {})[g.id] || {};
    return { subjects: t.subjects || [], grades: t.grades || null, thinking: !!t.thinking, words: t.words || "" };
  }
  function gradeText(gr) { return !gr ? "" : gr[0] === gr[1] ? "Grade " + gr[0] : "Grades " + gr[0] + "–" + gr[1]; }

  function renderIndex(app) {
    var f = loadFilters();
    var search = el("input", { type: "search", id: "home-search", class: "home-search", autocomplete: "off", placeholder: "Try fractions, energy, nets, spelling…", "aria-describedby": "home-count" });
    search.value = f.text;
    var subjectBtns = [""].concat(SUBJECTS).map(function (s) {
      return el("button", { type: "button", class: "btn home-chip", "data-subject": s, text: s || "All subjects", onclick: function () { f.subject = s; update(); } });
    });
    var gradeSel = el("select", { id: "home-grade", class: "home-grade" }, [el("option", { value: "", text: "Any grade" })].concat(
      [3, 4, 5, 6, 7, 8].map(function (n) { return el("option", { value: String(n), text: "Grade " + n }); })));
    gradeSel.value = f.grade;
    var thinkBox = el("input", { type: "checkbox", id: "home-thinking" });
    thinkBox.checked = !!f.thinking;
    var count = el("p", { class: "home-count", id: "home-count", role: "status", "aria-live": "polite" });
    var clearBtn = el("button", { type: "button", class: "btn btn-quiet", text: "Clear filters", onclick: function () {
      f = { text: "", subject: "", grade: "", thinking: false };
      search.value = ""; gradeSel.value = ""; thinkBox.checked = false; update(); search.focus();
    } });
    app.appendChild(el("section", { class: "home-filters", "aria-label": "Find a puzzle" }, [
      el("div", { class: "home-filter-row" }, [
        el("label", { for: "home-search", class: "home-label", text: "Search" }), search
      ]),
      el("div", { class: "home-filter-row" }, [
        el("label", { for: "home-grade", class: "sr-only", text: "Grade" }), gradeSel,
        el("span", { class: "home-filter-row home-subjects", role: "group", "aria-label": "Subject" }, subjectBtns)
      ]),
      el("div", { class: "home-filter-row" }, [
        el("label", { class: "home-check", for: "home-thinking" }, [thinkBox, " Critical thinking and problem solving"]),
        count, clearBtn
      ])
    ]));

    var grid = el("div", { class: "game-grid" });
    var cards = games.map(function (g) {
      var t = tagsFor(g);
      var tags = el("span", { class: "game-card-tags" }, t.subjects.map(function (s) { return el("span", { class: "tag", text: s }); })
        .concat(t.grades ? [el("span", { class: "tag tag-grade", text: gradeText(t.grades) })] : [])
        .concat(t.thinking ? [el("span", { class: "tag tag-think", text: "Problem solving" })] : []));
      var card = el("a", { class: "game-card accent-" + g.accent, href: "#" + g.id }, [
        el("span", { class: "game-card-title", text: g.title }),
        el("span", { class: "game-card-desc", text: g.description }),
        tags
      ]);
      var pic = window.CardPictures ? window.CardPictures.svg(g.id) : "";
      if (pic) card.insertAdjacentHTML("afterbegin", pic);
      grid.appendChild(card);
      var hay = [g.title, g.description, g.tagline || "", t.subjects.join(" "), t.words, gradeText(t.grades), t.thinking ? "critical thinking problem solving" : ""].join(" ").toLowerCase();
      return { g: g, t: t, card: card, hay: hay };
    });
    var empty = el("div", { class: "home-empty", hidden: true }, [
      el("p", { text: "No puzzles match those choices." }),
      el("button", { type: "button", class: "btn", text: "Clear filters", onclick: function () { clearBtn.click(); } })
    ]);
    app.appendChild(grid);
    app.appendChild(empty);

    function update() {
      f.text = search.value; f.grade = gradeSel.value; f.thinking = thinkBox.checked;
      var words = f.text.toLowerCase().split(/[\s,]+/).filter(Boolean), grade = f.grade ? parseInt(f.grade, 10) : 0, shown = 0;
      cards.forEach(function (c) {
        var ok = words.every(function (w) { return c.hay.indexOf(w) !== -1 || c.hay.indexOf(w.replace(/s$/, "")) !== -1; });
        if (ok && f.subject) ok = c.t.subjects.indexOf(f.subject) !== -1;
        if (ok && grade) ok = !!c.t.grades && grade >= c.t.grades[0] && grade <= c.t.grades[1];
        if (ok && f.thinking) ok = c.t.thinking;
        c.card.hidden = !ok;
        if (ok) shown++;
      });
      subjectBtns.forEach(function (b) {
        var on = b.getAttribute("data-subject") === f.subject;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.classList.toggle("btn-primary", on);
      });
      var filtering = !!(words.length || f.subject || grade || f.thinking);
      count.textContent = filtering ? "Showing " + shown + " of " + cards.length + " puzzles" : cards.length + " puzzles";
      clearBtn.hidden = !filtering;
      empty.hidden = shown > 0;
      saveFilters(f);
    }
    search.addEventListener("input", update);
    gradeSel.addEventListener("change", update);
    thinkBox.addEventListener("change", update);
    update();
  }

  function renderHome(app) {
    document.title = "Classroom Puzzle Lab";
    app.appendChild(el("h1", { class: "page-title", text: "Pick a puzzle" }));
    renderIndex(app);
    var done = el("span", { class: "sr-only", role: "status" });
    app.appendChild(el("div", { class: "home-actions" }, [
      el("button", {
        type: "button", class: "btn btn-quiet",
        text: "Start fresh on this computer",
        title: "Clears saved levels and stars, for a new student on a shared Chromebook",
        onclick: function (e) {
          if (!window.confirm("Clear saved levels and stars on this computer? Use this when a new student takes over the Chromebook.")) return;
          startFresh();
          e.target.textContent = "Done! Levels and stars cleared.";
          done.textContent = "Levels and stars cleared.";
        }
      }),
      done
    ]));
  }

  function renderGame(app, game, params) {
    document.title = game.title + " · Classroom Puzzle Lab";
    var hasDemo = window.Demo && window.Demo.has(game.id);
    var levelInfo = resolveLevel(game, params);
    app.appendChild(el("div", { class: "game-header" }, [
      el("a", { class: "btn btn-quiet back-link", href: "#", text: "← All puzzles" }),
      el("h1", { class: "page-title", text: game.title }),
      levelInfo.demo ? el("span", { class: "demo-badge", text: "Demo" })
        : hasDemo ? el("a", { class: "btn demo-link", href: "#" + game.id + "?demo=1", text: "▶ Watch a demo" }) : null
    ]));
    var holder = el("section", { class: "game-area", "aria-label": game.title });
    app.appendChild(holder);
    var gameCleanup = game.mount(holder, packResult.pack, levelInfo) || null;
    var demoCleanup = levelInfo.demo && hasDemo ? window.Demo.run(game, holder, levelInfo.demo, packResult.pack) : null;
    cleanup = function () {
      if (demoCleanup) demoCleanup();
      if (typeof gameCleanup === "function") gameCleanup();
    };
  }

  // ---------- Present mode (for showing a game on a projector) ----------
  // Bigger text, no stars, and answer buttons in every game. Lasts until the tab is closed.
  function presenting() { return document.documentElement.getAttribute("data-present") === "on"; }
  function readPresent() { try { return sessionStorage.getItem("puzzleLab.present") === "on"; } catch (e) { return false; } }
  function setPresent(on) {
    try { if (on) sessionStorage.setItem("puzzleLab.present", "on"); else sessionStorage.removeItem("puzzleLab.present"); } catch (e) {}
    if (on) document.documentElement.setAttribute("data-present", "on"); else document.documentElement.removeAttribute("data-present");
    var b = document.getElementById("present-toggle");
    if (b) { b.textContent = on ? "Stop presenting" : "Present"; b.setAttribute("aria-pressed", on ? "true" : "false"); }
  }

  // Reads "#word-guess?level=easy" into { id: "word-guess", params: { level: "easy" } }.
  function parseHash() {
    var h = (location.hash || "").replace(/^#/, "");
    var q = h.indexOf("?");
    var id = q === -1 ? h : h.slice(0, q);
    var params = {};
    if (q !== -1) h.slice(q + 1).split("&").forEach(function (pair) {
      var kv = pair.split("=");
      if (kv[0]) params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
    });
    return { id: id, params: params };
  }

  // "This game only": a teacher's link with &only=1 keeps students in that one game
  // (in this browser tab). The home page and other games send them back to it.
  // A link with only=0, or closing the tab, ends it.
  var ONLY_KEY = "puzzleLab.only";
  function readOnly() { try { return JSON.parse(sessionStorage.getItem(ONLY_KEY) || "null"); } catch (e) { return null; } }
  function oneGame(where, game) {
    try {
      if (where.params.only === "1" && game) sessionStorage.setItem(ONLY_KEY, JSON.stringify({ id: game.id, level: where.params.level || "" }));
      else if (where.params.only === "0") sessionStorage.removeItem(ONLY_KEY);
    } catch (e) {}
    var only = readOnly();
    if (only && !games.some(function (g) { return g.id === only.id; })) only = null;
    document.body.classList.toggle("one-game", !!only);
    var brand = document.querySelector(".brand");
    if (brand) brand.setAttribute("href", only ? "#" + only.id : "#");
    return only;
  }

  function route() {
    if (typeof cleanup === "function") cleanup();
    cleanup = null;
    var app = document.getElementById("app");
    app.innerHTML = "";
    var where = parseHash();
    if (where.params.pack) return openClassLink(app, where);
    var game = games.filter(function (g) { return g.id === where.id; })[0];
    var only = oneGame(where, game);
    if (only && (!game || game.id !== only.id)) {
      location.replace("#" + only.id + (only.level ? "?level=" + only.level : ""));
      return;
    }
    if (only && only.level && !where.params.level && !where.params.demo) where.params.level = only.level;
    if (game) renderGame(app, game, where.params); else renderHome(app);
    window.scrollTo(0, 0);
  }

  // A class link: "#word-guess?level=easy&pack=z...". The words are kept for this browser
  // tab, then the pack is taken out of the address so it stays short.
  function hashWithout(where, name) {
    var keep = Object.keys(where.params).filter(function (k) { return k !== name; })
      .map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(where.params[k]); });
    return "#" + where.id + (keep.length ? "?" + keep.join("&") : "");
  }
  function openClassLink(app, where) {
    var plain = hashWithout(where, "pack");
    app.appendChild(el("p", { class: "how-to", text: "Getting your teacher's words..." }));
    window.PackLoader.decodeLink(where.params.pack).then(function (obj) {
      window.PackLoader.useLinkPack(obj);
      packResult = window.PackLoader.load();
      renderFooter();
      location.replace(plain);
    }, function () {
      app.innerHTML = "";
      app.appendChild(el("div", { class: "panel" }, [
        el("h1", { class: "page-title", text: "This link didn't work" }),
        el("p", { text: "Part of the link may be missing. Ask your teacher to send it again, or play with the usual words for now." }),
        el("a", { class: "btn btn-primary", href: plain, text: "Play with the usual words" })
      ]));
    });
  }

  function renderFooter() {
    var f = document.getElementById("footer");
    if (!f) return;
    var text = "Words from: " + packResult.pack.packName;
    if (packResult.source === "saved") text += " (saved on this computer)";
    if (packResult.source === "link") text += " (from your teacher's link)";
    f.textContent = text + " · ";
    // Student feedback form (Google Form; collects no names or emails).
    f.appendChild(el("a", { href: "https://docs.google.com/forms/d/e/1FAIpQLSd2hrOaZwJljYKCFvnPyqlJmJ6u1ceRWDWuk3B2MrMlRvh_dA/viewform", target: "_blank", rel: "noopener", text: "Tell us what you think" }));
  }

  function start() {
    setPresent(readPresent());
    var pb = document.getElementById("present-toggle");
    if (pb) pb.addEventListener("click", function () { setPresent(!presenting()); route(); });
    packResult = window.PackLoader.load();
    renderFooter();
    window.addEventListener("hashchange", route);
    route();
  }

  window.PuzzleLab = {
    registerGame: registerGame,
    listGames: listGames,
    start: start,
    el: el,
    shuffle: shuffle,
    pick: pick,
    levelPicker: levelPicker,
    startFresh: startFresh,
    forLevel: forLevel,
    presenting: presenting,
    LEVEL_NAMES: LEVEL_NAMES
  };
})();

// Teacher page: four tasks behind four big buttons.
//   Share a game     - pick a game and level, copy one link (optionally a class link
//                      that carries the teacher's words and settings inside it).
//   Use my own words - fill-in boxes (built by teacher-words.js).
//   Class settings   - starting levels, locks, sounds and game options.
//   Pack files       - open, check, save or download a whole pack.
// "Work" is the teacher's pack while it is being edited. It is kept as a draft on this
// computer so a reload doesn't lose it.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DRAFT_KEY = "puzzleLab.teacherDraft";
  var checked = null; // the last pack that passed "Check pack"

  var GAMES = [
    { key: "wordGuess", id: "word-guess", name: "Word Guess" },
    { key: "categoryMatch", id: "category-match", name: "Category Match" },
    { key: "numberLogic", id: "number-logic", name: "Number Logic" },
    { key: "fractions", id: "fraction-lab", name: "Fraction Lab" },
    { key: "crossword", id: "crossword", name: "Crossword" },
    { key: "wordSearch", id: "word-search", name: "Word Search" },
    { key: "crossNumber", id: "cross-number", name: "Cross-Number" },
    { key: "factorDrop", id: "factor-drop", name: "Factor Drop", levels: ["easy", "medium", "challenge", "expert"] },
    { key: "balanceMobiles", id: "balance-mobiles", name: "Balance Mobiles" },
    { key: "fractionMobiles", id: "fraction-mobiles", name: "Fraction Mobiles" },
    { key: "cipherLab", id: "cipher-lab", name: "Cipher Lab" },
    { key: "energyMotion", id: "energy-motion", name: "Energy into Motion", levels: ["easy", "medium", "intermediate", "challenge"] },
    { key: "chainReaction", id: "chain-reaction", name: "Chain Reaction Machine" },
    { key: "surfaceArea", id: "surface-area", name: "Surface Area Workshop" },
    { key: "netOrNot", id: "net-or-not", name: "Net or Not?" },
    { key: "buildTheNet", id: "build-the-net", name: "Build the Net" },
    { key: "shapeDetective", id: "shape-detective", name: "Shape Detective" },
    { key: "sillyStories", id: "silly-stories", name: "Silly Stories", levels: ["easy", "medium", "intermediate", "challenge"] },
    { key: "areaModel", id: "area-model", name: "Area Model Builder", levels: ["easy", "medium", "challenge", "expert"] },
    { key: "rectangleCutter", id: "rect-cutter", name: "Rectangle Cutter", levels: ["easy", "medium", "challenge", "expert"] },
    { key: "missingDigit", id: "missing-digit", name: "Missing Digit Detective" },
    { key: "estimateCheck", id: "estimate-check", name: "Estimate and Check" },
    { key: "fractionLineup", id: "fraction-lineup", name: "Fraction Line-Up" },
    { key: "placeValueVault", id: "place-value-vault", name: "Place Value Vault" }
  ];
  var ACT_NAMES = { race: "More energy, more speed", where: "Where did the energy go?", bump: "Bump!" };
  var CODE_NAMES = { caesar: "Caesar", atbash: "Atbash", pigpen: "Pigpen" };
  var LEVEL_NAMES = { easy: "Easy", medium: "Medium", intermediate: "Intermediate", challenge: "Challenge", expert: "Expert" };
  function levelsOf(g) { return g.levels || ["easy", "medium", "challenge"]; }
  var LEVEL_NOTES = { "energy-motion": { intermediate: " (sub race only)" } };
  function levelLabel(g, k) { return LEVEL_NAMES[k] + (((LEVEL_NOTES[g.id] || {})[k]) || ""); }
  var PIECE_NAMES = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths", 12: "twelfths" };
  // Plain names for the parts of a pack, for "This link includes ...".
  var PART_NAMES = { packName: "pack name", wordGuess: "Word Guess words", categoryMatch: "Category Match puzzles", numberLogic: "Number Logic operations",
    crossword: "Crossword lists", wordSearch: "Word Search lists", crossNumber: "Cross-Number operations", fractions: "Fraction Lab problems and skills",
    fractionMobiles: "Fraction Mobiles pieces", cipherLab: "Cipher Lab messages and codes", energyMotion: "Energy into Motion activities", sillyStories: "Silly Stories stories and settings", settings: "class settings" };

  function clone(x) { return JSON.parse(JSON.stringify(x || {})); }
  function make(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text) n.textContent = text;
    return n;
  }
  function li(text, cls) { var item = make("li", cls ? { class: cls } : {}); item.textContent = text; return item; }
  function msg(id, text, kind) { var m = $(id); m.textContent = text; m.className = "message" + (kind ? " " + kind : ""); }

  // ---------- The pack being edited ----------
  // Every list the forms edit is put in the same shape (objects with fixed fields).
  function normalize(raw) {
    var p = clone(raw);
    function obj(item, key) {
      if (item && typeof item === "object") return item;
      var o = {}; o[key] = item === undefined || item === null ? "" : String(item); return o;
    }
    p.wordGuess = p.wordGuess || {};
    p.wordGuess.words = (Array.isArray(p.wordGuess.words) ? p.wordGuess.words : []).map(function (w) { var o = obj(w, "word"); return { word: o.word || "", hint: o.hint || "", level: o.level || "", theme: o.theme || "" }; });
    p.categoryMatch = p.categoryMatch || {};
    p.categoryMatch.puzzles = (Array.isArray(p.categoryMatch.puzzles) ? p.categoryMatch.puzzles : []).map(function (q) {
      var groups = (q && Array.isArray(q.groups) ? q.groups : []).slice(0, 4);
      while (groups.length < 4) groups.push({});
      return { title: (q && q.title) || "", level: (q && q.level) || "", groups: groups.map(function (g) {
        var words = (g && Array.isArray(g.words) ? g.words : []).slice(0, 4).map(String);
        while (words.length < 4) words.push("");
        return { name: (g && g.name) || "", words: words };
      }) };
    });
    ["crossword", "wordSearch"].forEach(function (sec) {
      p[sec] = p[sec] || {};
      p[sec].puzzles = (Array.isArray(p[sec].puzzles) ? p[sec].puzzles : []).map(function (q) {
        var words = (q && Array.isArray(q.words) ? q.words : []).map(function (w) {
          var o = obj(w, "word");
          return sec === "crossword" ? { word: o.word || "", clue: o.clue || "" } : String(o.word || "");
        });
        return { title: (q && q.title) || "", level: (q && q.level) || "", words: words };
      });
    });
    p.cipherLab = p.cipherLab || {};
    p.cipherLab.messages = (Array.isArray(p.cipherLab.messages) ? p.cipherLab.messages : []).map(function (m) { var o = obj(m, "message"); return { message: o.message || "", clue: o.clue || "", level: o.level || "" }; });
    p.cipherLab.useOnlyMyMessages = p.cipherLab.useOnlyMyMessages === true;
    p.sillyStories = p.sillyStories || {};
    p.sillyStories.stories = (Array.isArray(p.sillyStories.stories) ? p.sillyStories.stories : []).map(function (s) { var o = obj(s, "story"); return { title: o.title || "", story: o.story || "", level: o.level || "" }; });
    p.sillyStories.useOnlyMyStories = p.sillyStories.useOnlyMyStories === true;
    p.sillyStories.checkWords = p.sillyStories.checkWords !== false;
    return p;
  }

  // The pack as it will be saved or sent: empty rows dropped, empty fields left out.
  function tidy(w) {
    var p = clone(w);
    function trim(v) { return String(v || "").trim(); }
    function strip(o) { Object.keys(o).forEach(function (k) { if (o[k] === "" || o[k] === undefined) delete o[k]; }); return o; }
    p.packName = trim(p.packName) || "My Class Pack";
    p.wordGuess.words = p.wordGuess.words.filter(function (x) { return trim(x.word); }).map(function (x) { return strip({ word: trim(x.word), hint: trim(x.hint), level: x.level, theme: trim(x.theme) }); });
    p.categoryMatch.puzzles = p.categoryMatch.puzzles.filter(function (q) {
      return trim(q.title) || q.groups.some(function (g) { return trim(g.name) || g.words.some(trim); });
    }).map(function (q) {
      return strip({ title: trim(q.title), level: q.level, groups: q.groups.map(function (g) { return { name: trim(g.name), words: g.words.map(trim) }; }) });
    });
    p.crossword.puzzles = p.crossword.puzzles.map(function (q) {
      return strip({ title: trim(q.title), level: q.level, words: q.words.filter(function (x) { return trim(x.word); }).map(function (x) { return { word: trim(x.word), clue: trim(x.clue) }; }) });
    }).filter(function (q) { return q.words.length; });
    p.wordSearch.puzzles = p.wordSearch.puzzles.map(function (q) {
      return strip({ title: trim(q.title), level: q.level, words: q.words.map(trim).filter(Boolean) });
    }).filter(function (q) { return q.words.length; });
    p.cipherLab.messages = p.cipherLab.messages.filter(function (m) { return trim(m.message); }).map(function (m) { return strip({ message: trim(m.message), clue: trim(m.clue), level: m.level }); });
    p.sillyStories.stories = p.sillyStories.stories.filter(function (s) { return trim(s.story); }).map(function (s) { return strip({ title: trim(s.title), story: trim(s.story), level: s.level }); });
    return p;
  }

  function readDraft() { try { return JSON.parse(PackLoader.safeGet(DRAFT_KEY) || "null"); } catch (e) { return null; } }
  var fromLink = PackLoader.hasLinkPack();
  var draft = fromLink ? null : readDraft();
  var work = normalize(draft || PackLoader.currentRaw());

  // ---------- Class settings ----------
  var controls = {};
  function buildSettings(pack) {
    var settings = pack.settings;
    function boxes(wrapId, names, prefix, on) {
      var w = $(wrapId);
      w.innerHTML = "";
      Object.keys(names).forEach(function (k) {
        var box = make("input", { type: "checkbox", id: prefix + k, value: k });
        box.checked = on.indexOf(isNaN(Number(k)) ? k : Number(k)) !== -1;
        var lab = make("label", { for: prefix + k, class: "lock-label" });
        lab.appendChild(box);
        lab.appendChild(document.createTextNode(" " + names[k] + (prefix === "fm-piece-" ? " (1/" + k + ")" : "")));
        w.appendChild(lab);
      });
    }
    boxes("fm-pieces", PIECE_NAMES, "fm-piece-", pack.fractionMobiles.pieces);
    boxes("cl-codes", CODE_NAMES, "cl-code-", pack.cipherLab.codes);
    boxes("em-acts", ACT_NAMES, "em-act-", pack.energyMotion.activities);
    $("mastery-on").checked = settings.mastery !== false;
    $("sound-setting").value = settings.sound || "on";
    var mediumOps = pack.numberLogic.mediumOperations.join(",");
    var opsSel = $("nl-medium-ops");
    if (![].some.call(opsSel.options, function (o) { return o.value === mediumOps; })) {
      opsSel.appendChild(make("option", { value: mediumOps }, "As in your pack: " + mediumOps.split(",").join(" ")));
    }
    opsSel.value = mediumOps;
    var wrap = $("settings-rows");
    wrap.innerHTML = "";
    GAMES.forEach(function (g) {
      var row = make("div", { class: "settings-row" });
      var sel = make("select", { id: "lvl-" + g.key, "aria-label": g.name + " starting level" });
      sel.appendChild(make("option", { value: "" }, "Students choose"));
      levelsOf(g).forEach(function (k) { sel.appendChild(make("option", { value: k }, "Start at " + levelLabel(g, k))); });
      sel.value = settings[g.key].level || "";
      var lock = make("input", { type: "checkbox", id: "lock-" + g.key });
      lock.checked = settings[g.key].lockLevel;
      var lockLabel = make("label", { for: "lock-" + g.key, class: "lock-label" });
      lockLabel.appendChild(lock);
      lockLabel.appendChild(document.createTextNode(" Lock"));
      function sync() { lock.disabled = !sel.value; if (!sel.value) lock.checked = false; }
      sel.addEventListener("change", sync);
      sync();
      row.appendChild(make("span", { class: "label settings-name" }, g.name));
      row.appendChild(sel);
      row.appendChild(lockLabel);
      wrap.appendChild(row);
      controls[g.key] = { sel: sel, lock: lock };
    });
  }

  // The teacher's whole pack: the words being edited plus the class settings.
  function withSettings(raw) {
    raw.settings = { mastery: $("mastery-on").checked, sound: $("sound-setting").value };
    raw.numberLogic = raw.numberLogic || {};
    raw.numberLogic.mediumOperations = $("nl-medium-ops").value.split(",");
    var picked = Object.keys(PIECE_NAMES).filter(function (d) { return $("fm-piece-" + d).checked; }).map(Number);
    raw.fractionMobiles = { pieces: picked.length >= 2 ? picked : [2, 3, 4, 6, 8, 12] };
    var clPicked = Object.keys(CODE_NAMES).filter(function (c) { return $("cl-code-" + c).checked; });
    raw.cipherLab = Object.assign({}, raw.cipherLab || {}, { codes: clPicked.length ? clPicked : ["caesar", "atbash", "pigpen"] });
    var emPicked = Object.keys(ACT_NAMES).filter(function (a) { return $("em-act-" + a).checked; });
    raw.energyMotion = { activities: emPicked.length ? emPicked : ["race", "where", "bump"] };
    GAMES.forEach(function (g) {
      raw.settings[g.key] = { level: controls[g.key].sel.value, lockLevel: controls[g.key].lock.checked };
    });
    return raw;
  }
  function mine() { return withSettings(tidy(work)); }

  var draftTimer = null;
  function changed() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () {
      PackLoader.safeSet(DRAFT_KEY, JSON.stringify(withSettings(clone(work))));
      if (window.TeacherWords) TeacherWords.check();
      updateShare();
    }, 300);
  }

  // Only the parts that differ from the website's own pack go into a class link.
  var BUILT_IN = PackLoader.validate(window.TEACHER_PACK || {}).pack;
  function linkParts() {
    var m = mine(), checkedMine = PackLoader.validate(m).pack, out = {}, names = [];
    Object.keys(PART_NAMES).forEach(function (k) {
      if (JSON.stringify(checkedMine[k]) !== JSON.stringify(BUILT_IN[k])) { out[k] = m[k]; if (k !== "packName") names.push(PART_NAMES[k]); }
    });
    return { pack: out, names: names, empty: !names.length };
  }

  // ---------- Share a game ----------
  var shareToken = 0;
  function buildShare() {
    var gs = $("share-game");
    gs.appendChild(make("option", { value: "" }, "All games (the home page)"));
    GAMES.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (g) { gs.appendChild(make("option", { value: g.id }, g.name)); });
    gs.addEventListener("change", function () { fillLevels(); updateShare(); });
    ["share-level", "links-only", "share-pack"].forEach(function (id) { $(id).addEventListener("change", updateShare); });
    fillLevels();
    $("share-copy").addEventListener("click", function () {
      var input = $("share-url"), btn = $("share-copy");
      input.select();
      var done = function () { btn.textContent = "Copied!"; setTimeout(function () { btn.textContent = "Copy"; }, 1500); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(input.value).then(done, function () { document.execCommand("copy"); done(); });
      else { document.execCommand("copy"); done(); }
    });
  }
  function fillLevels() {
    var g = GAMES.filter(function (x) { return x.id === $("share-game").value; })[0], ls = $("share-level");
    var was = ls.value;
    ls.innerHTML = "";
    ls.appendChild(make("option", { value: "" }, "Students choose (or your class setting)"));
    if (g) levelsOf(g).forEach(function (k) { ls.appendChild(make("option", { value: k }, levelLabel(g, k))); });
    ls.value = [].some.call(ls.options, function (o) { return o.value === was; }) ? was : "";
    ls.disabled = !g;
    $("links-only").disabled = !g;
    if (!g) $("links-only").checked = false;
  }
  function updateShare() {
    var token = ++shareToken;
    var base = location.href.split("#")[0].replace(/teacher\.html.*$/, "index.html");
    var game = $("share-game").value, params = [];
    if (game && $("share-level").value) params.push("level=" + $("share-level").value);
    if (game && $("links-only").checked) params.push("only=1");
    var withPack = $("share-pack").checked, parts = withPack ? linkParts() : null;
    if (withPack) {
      $("share-what").textContent = parts.empty
        ? "You haven't changed any words or settings yet, so students get the website's usual words."
        : "This link includes your " + parts.names.join(", ") + ".";
    } else $("share-what").textContent = "";
    var finish = function (packText) {
      if (token !== shareToken) return;
      var all = params.concat(packText ? ["pack=" + packText] : []);
      var url = base + (game || all.length ? "#" + game + (all.length ? "?" + all.join("&") : "") : "");
      $("share-url").value = url;
      $("share-try").href = url;
      if (url.length > 6000) msg("share-message", "This link is very long (" + url.length + " characters). It works in Chrome and Google Classroom, but some email programs cut long links. Use fewer words, or send a pack file instead.", "bad");
      else msg("share-message", "", "");
    };
    if (withPack && !parts.empty) PackLoader.encodeLink(parts.pack).then(finish, function () { finish(""); msg("share-message", "This browser couldn't make a class link.", "bad"); });
    else finish("");
  }
  function makeClassLink() {
    $("share-pack").checked = true;
    showPanel("share");
  }

  // ---------- Task buttons ----------
  var PANELS = ["share", "words", "settings", "files"];
  function showPanel(name) {
    if (PANELS.indexOf(name) === -1) name = "share";
    PANELS.forEach(function (p) { $("panel-" + p).hidden = p !== name; });
    [].forEach.call(document.querySelectorAll(".task-tab"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.panel === name)); });
    if (name === "share") updateShare();
    if (name === "files") showCurrent();
    if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
  }
  [].forEach.call(document.querySelectorAll(".task-tab"), function (b) { b.addEventListener("click", function () { showPanel(b.dataset.panel); }); });

  // ---------- Pack files ----------
  function listText(lists) {
    if (!lists.length) return "no lists of your own";
    return lists.length + " list(s): " + lists.map(function (l) { return l.title + " (" + l.words.length + " words)"; }).join(", ");
  }
  function countTags(items) {
    var c = { easy: 0, medium: 0, challenge: 0 };
    items.forEach(function (x) { if (x.level) c[x.level]++; });
    return c.easy + " easy, " + c.medium + " medium, " + c.challenge + " challenge";
  }
  function describe(result, statsEl, listEl) {
    var p = result.pack;
    var counts = { 4: 0, 5: 0, 6: 0 };
    p.wordGuess.words.forEach(function (w) { counts[w.word.length]++; });
    statsEl.innerHTML = "";
    [
      "Pack name: " + p.packName + (result.source === "saved" ? " (saved on this computer)" : result.source === "built-in" ? " (built-in file)" : result.source === "link" ? " (from a class link, this tab only)" : ""),
      "Word Guess: " + counts[4] + " four-letter, " + counts[5] + " five-letter, " + counts[6] + " six-letter words",
      "Category Match: " + p.categoryMatch.puzzles.length + " puzzle(s)" + (p.categoryMatch.puzzles.length ? ": " + p.categoryMatch.puzzles.map(function (x) { return x.title; }).join(", ") : ""),
      "Number Logic Medium uses: " + p.numberLogic.mediumOperations.join("  ") + "; Challenge uses: " + p.numberLogic.challengeOperations.join("  "),
      "Crossword: " + listText(p.crossword.puzzles) + " (plus Word Guess words that have a clue)",
      "Word Search: " + listText(p.wordSearch.puzzles) + " (plus all Word Guess words)",
      "Cross-Number uses: Easy " + p.crossNumber.easyOperations.join(" ") + "; Medium " + p.crossNumber.mediumOperations.join(" ") + "; Challenge " + p.crossNumber.challengeOperations.join(" "),
      "Level tags: " + countTags(p.wordGuess.words) + " words, " + countTags(p.categoryMatch.puzzles) + " category puzzles (untagged items show at every level)",
      "Fraction Lab: skills on: " + p.fractions.skills.map(function (s) { return FractionMath.SKILL_NAMES[s]; }).join(", ") +
        "; largest denominator " + p.fractions.maxDenominator + "; " + p.fractions.problems.length + " problem(s) of your own" +
        (p.fractions.useOnlyMyProblems ? " (only these are used when there are enough)" : ""),
      "Fraction Mobiles pieces: " + p.fractionMobiles.pieces.map(function (d) { return PIECE_NAMES[d]; }).join(", "),
      "Cipher Lab: codes on: " + p.cipherLab.codes.map(function (c) { return CODE_NAMES[c]; }).join(", ") + "; " + p.cipherLab.messages.length + " message(s) of your own" +
        (p.cipherLab.useOnlyMyMessages ? " (only these are used)" : " (plus built-in messages)"),
      "Energy into Motion activities: " + p.energyMotion.activities.map(function (a) { return ACT_NAMES[a]; }).join(", "),
      "Silly Stories: " + p.sillyStories.stories.length + " story(ies) of your own" + (p.sillyStories.useOnlyMyStories ? " (only these are used)" : " (plus built-in stories)"),
      "Starting levels: " + GAMES.map(function (g) {
        var s = p.settings[g.key];
        return g.name + " " + (s.level ? s.level + (s.lockLevel ? " (locked)" : "") : "students choose");
      }).join(", "),
      "Mastery (level up after 3 wins in a row): " + (p.settings.mastery === false ? "off" : "on")
    ].forEach(function (t) { statsEl.appendChild(li(t)); });
    listEl.innerHTML = "";
    result.errors.forEach(function (t) { listEl.appendChild(li("Problem: " + t, "err")); });
    result.warnings.forEach(function (t) { listEl.appendChild(li("Note: " + t)); });
  }

  // Accepts a class link, plain JSON, or the teacher-pack.js format (with the
  // "window.TEACHER_PACK =" line and // comments). Returns a promise.
  function parse(text) {
    var t = text.replace(/^﻿/, "").trim();
    if (!t) return Promise.reject(new Error("The box is empty. Paste a pack or a class link, or open a file first."));
    var link = /[#?&]pack=([A-Za-z0-9_-]+)/.exec(t);
    if (link && t.indexOf("{") === -1) {
      return PackLoader.decodeLink(link[1]).then(function (obj) { return Object.assign({}, window.TEACHER_PACK || {}, obj); },
        function () { throw new Error("This class link didn't work. Part of it may be missing. Copy the whole link and try again."); });
    }
    return new Promise(function (resolve) {
      // Blank out comment lines and the "window.TEACHER_PACK =" part, keeping
      // line breaks so error line numbers match the teacher's file.
      t = t.split("\n").map(function (line) { return /^\s*\/\//.test(line) ? "" : line; }).join("\n");
      var eq = t.indexOf("="), brace = t.indexOf("{");
      if (eq !== -1 && eq < brace) t = t.slice(0, eq + 1).replace(/[^\n]/g, " ") + t.slice(eq + 1);
      t = t.replace(/;\s*$/, "");
      try {
        resolve(JSON.parse(t));
      } catch (e) {
        var m = "The pack has a typing mistake, so it could not be read.", line = null;
        var lm = /line (\d+)/.exec(e.message), pm = /position (\d+)/.exec(e.message);
        if (lm) line = Number(lm[1]);
        else if (pm) line = t.slice(0, Number(pm[1])).split("\n").length;
        var lineOf = function (index) { return t.slice(0, index).split("\n").length; };
        var curly = /[“”‘’]/.exec(t), extraComma = /,\s*[\]}]/.exec(t);
        if (curly) m += " Line " + lineOf(curly.index) + " has a curly “smart quote”. Use straight quotes \" instead (in TextEdit: Edit → Substitutions → turn off Smart Quotes).";
        else if (extraComma) m += " Line " + lineOf(extraComma.index) + " has an extra comma after the last item in a list. Delete that comma.";
        else if (line) m += " Look at line " + line + " or the line just above it.";
        if (!curly && !extraComma) m += " Common causes: a missing comma between items, an extra comma after the last item, or a missing \" quote.";
        throw new Error(m);
      }
    });
  }

  function download(obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2) + "\n"], { type: "application/json" });
    var a = document.createElement("a");
    var name = (obj.packName || "class-pack").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "class-pack";
    a.href = URL.createObjectURL(blob);
    a.download = name + ".json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function showCurrent() { describe(PackLoader.load(), $("current-stats"), $("current-checks")); }

  function check() {
    checked = null;
    $("use-btn").disabled = $("edit-btn").disabled = true;
    $("check-list").innerHTML = "";
    return parse($("pack-text").value).then(function (raw) {
      var result = PackLoader.validate(raw);
      var stats = document.createElement("ul");
      describe(result, stats, $("check-list"));
      Array.prototype.slice.call(stats.children).reverse().forEach(function (c) { $("check-list").insertBefore(c, $("check-list").firstChild); });
      var usable = result.pack.wordGuess.words.length || result.pack.categoryMatch.puzzles.length || raw.fractions || raw.numberLogic || raw.crossword || raw.wordSearch || raw.crossNumber;
      if (!usable) { msg("check-message", "Nothing usable was found in this pack. See the problems below.", "bad"); return; }
      checked = raw;
      $("use-btn").disabled = $("edit-btn").disabled = false;
      if (result.errors.length) msg("check-message", "This pack can be used, but some parts were skipped. See below.", "bad");
      else msg("check-message", "Looks good! Press \"Edit these words\" or \"Use this pack\".", "good");
    }, function (e) { msg("check-message", e.message, "bad"); });
  }

  $("check-btn").addEventListener("click", check);
  $("pack-text").addEventListener("input", function () { checked = null; $("use-btn").disabled = $("edit-btn").disabled = true; });
  $("use-btn").addEventListener("click", function () {
    if (!checked) return;
    PackLoader.clearLinkPack();
    if (PackLoader.saveCustom(checked)) { msg("check-message", "Saved! The puzzles in this Chrome browser now use this pack.", "good"); showCurrent(); }
    else msg("check-message", "This browser would not save the pack (private window or storage turned off).", "bad");
  });
  $("edit-btn").addEventListener("click", function () {
    if (!checked) return;
    loadWork(checked);
    showPanel("words");
    msg("words-message", "These words came from the pack you opened. Change anything you like.", "good");
  });
  $("use-builtin").addEventListener("click", function () {
    PackLoader.clearCustom();
    PackLoader.clearLinkPack();
    showCurrent();
    msg("check-message", "Now using the built-in pack from content/teacher-pack.js.", "good");
  });
  $("download-current").addEventListener("click", function () { download(PackLoader.currentRaw()); });
  $("load-current").addEventListener("click", function () {
    $("pack-text").value = JSON.stringify(PackLoader.currentRaw(), null, 2);
    checked = null; $("use-btn").disabled = $("edit-btn").disabled = true;
    msg("check-message", "", "");
  });
  $("file-input").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () { $("pack-text").value = String(reader.result); check(); };
    reader.readAsText(file);
  });

  // ---------- Buttons under the words and the settings ----------
  function saveHere(msgId) {
    PackLoader.clearLinkPack();
    if (PackLoader.saveCustom(mine())) { msg(msgId, "Saved in this Chrome browser only. Students on other computers still get the website's words.", "good"); showCurrent(); }
    else msg(msgId, "This browser would not save it (private window or storage turned off).", "bad");
  }
  $("words-link").addEventListener("click", makeClassLink);
  $("settings-link").addEventListener("click", makeClassLink);
  $("words-download").addEventListener("click", function () { download(mine()); });
  $("words-local").addEventListener("click", function () { saveHere("words-message"); });
  $("settings-local").addEventListener("click", function () { saveHere("settings-message"); });
  $("words-reset").addEventListener("click", function () {
    if (!window.confirm("Start over with the website's words? Your changes on this page will be cleared.")) return;
    PackLoader.safeSet(DRAFT_KEY, null);
    loadWork(window.TEACHER_PACK || {});
    msg("words-message", "Back to the website's words.", "good");
  });
  $("download-js").addEventListener("click", function () {
    var text = "// TEACHER CONTENT PACK for Classroom Puzzle Lab.\n" +
      "// Made on the Teacher page. See README.md for how to edit it.\n" +
      "// Keep the first line (window.TEACHER_PACK = {) and the last line (};) as they are.\n\n" +
      "window.TEACHER_PACK = " + JSON.stringify(mine(), null, 2) + ";\n";
    var blob = new Blob([text], { type: "text/javascript" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "teacher-pack.js";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    msg("settings-message", "Downloaded. The person who runs the website puts teacher-pack.js in the content folder, replacing the old file.", "good");
  });
  // Any change to a class setting counts as an edit.
  $("panel-settings").addEventListener("change", changed);

  function loadWork(raw) {
    work = normalize(raw);
    buildSettings(PackLoader.validate(raw).pack);
    if (window.TeacherWords) TeacherWords.render();
    changed();
  }

  window.TeacherPage = {
    getWork: function () { return work; },
    changed: changed,
    mine: mine,
    make: make,
    li: li,
    msg: msg
  };

  buildSettings(PackLoader.validate(draft || PackLoader.currentRaw()).pack);
  buildShare();
  if (fromLink) {
    var note = $("link-note");
    note.hidden = false;
    note.className = "message good";
    note.textContent = "You opened a class link in this tab, so this page starts with the words and settings from that link. Change them under Use my own words, then make your own class link.";
  } else if (draft) {
    var n2 = $("link-note");
    n2.hidden = false;
    n2.className = "message";
    n2.textContent = "Your changes from last time are still here. To clear them, use Start over under Use my own words.";
  }
  showPanel(location.hash.replace("#", ""));
})();

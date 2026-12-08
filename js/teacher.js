// Teacher page: check a pack, try it on this computer, download it.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var checked = null; // the last pack that passed "Check pack"

  function li(text, cls) {
    var item = document.createElement("li");
    item.textContent = text;
    if (cls) item.className = cls;
    return item;
  }

  function currentRaw() {
    var saved = PackLoader.safeGet("puzzleLab.customPack");
    if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    return window.TEACHER_PACK || {};
  }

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
      "Pack name: " + p.packName + (result.source === "saved" ? " (saved on this computer)" : result.source === "built-in" ? " (built-in file)" : ""),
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

  // Accepts plain JSON, or the teacher-pack.js format (with the
  // "window.TEACHER_PACK =" line and // comments).
  function parse(text) {
    var t = text.replace(/^﻿/, "").trim();
    if (!t) throw new Error("The box is empty. Paste a pack or open a file first.");
    // Blank out comment lines and the "window.TEACHER_PACK =" part, keeping
    // line breaks so error line numbers match the teacher's file.
    t = t.split("\n").map(function (line) { return /^\s*\/\//.test(line) ? "" : line; }).join("\n");
    var eq = t.indexOf("=");
    var brace = t.indexOf("{");
    if (eq !== -1 && eq < brace) t = t.slice(0, eq + 1).replace(/[^\n]/g, " ") + t.slice(eq + 1);
    t = t.replace(/;\s*$/, "");
    try {
      return JSON.parse(t);
    } catch (e) {
      var msg = "The pack has a typing mistake, so it could not be read.";
      var line = null;
      var lm = /line (\d+)/.exec(e.message);
      var pm = /position (\d+)/.exec(e.message);
      if (lm) line = Number(lm[1]);
      else if (pm) line = t.slice(0, Number(pm[1])).split("\n").length;
      // Look for the two most common mistakes ourselves, with line numbers.
      var lineOf = function (index) { return t.slice(0, index).split("\n").length; };
      var curly = /[“”‘’]/.exec(t);
      var extraComma = /,\s*[\]}]/.exec(t);
      if (curly) msg += " Line " + lineOf(curly.index) + " has a curly “smart quote”. Use straight quotes \" instead (in TextEdit: Edit → Substitutions → turn off Smart Quotes).";
      else if (extraComma) msg += " Line " + lineOf(extraComma.index) + " has an extra comma after the last item in a list. Delete that comma.";
      else if (line) msg += " Look at line " + line + " or the line just above it.";
      if (!curly && !extraComma) msg += " Common causes: a missing comma between items, an extra comma after the last item, or a missing \" quote.";
      throw new Error(msg);
    }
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

  function setMsg(text, kind) {
    var m = $("check-message");
    m.textContent = text;
    m.className = "message" + (kind ? " " + kind : "");
  }

  function check() {
    checked = null;
    $("use-btn").disabled = true;
    $("check-list").innerHTML = "";
    var raw;
    try { raw = parse($("pack-text").value); }
    catch (e) { setMsg(e.message, "bad"); return; }
    var result = PackLoader.validate(raw);
    var stats = document.createElement("ul");
    describe(result, stats, $("check-list"));
    Array.prototype.slice.call(stats.children).reverse().forEach(function (c) { $("check-list").insertBefore(c, $("check-list").firstChild); });
    var usable = result.pack.wordGuess.words.length || result.pack.categoryMatch.puzzles.length || raw.fractions || raw.numberLogic || raw.crossword || raw.wordSearch || raw.crossNumber;
    if (!usable) { setMsg("Nothing usable was found in this pack. See the problems below.", "bad"); return; }
    checked = raw;
    $("use-btn").disabled = false;
    if (result.errors.length) setMsg("This pack can be used, but some parts were skipped. See below.", "bad");
    else setMsg("Looks good! Press \"Use this pack\".", "good");
  }

  $("check-btn").addEventListener("click", check);
  $("pack-text").addEventListener("input", function () { checked = null; $("use-btn").disabled = true; });

  $("use-btn").addEventListener("click", function () {
    if (!checked) return;
    if (PackLoader.saveCustom(checked)) { setMsg("Saved! The puzzles on this computer now use this pack.", "good"); showCurrent(); }
    else setMsg("This browser would not save the pack (private window or storage turned off).", "bad");
  });

  $("use-builtin").addEventListener("click", function () {
    PackLoader.clearCustom();
    showCurrent();
    setMsg("Now using the built-in pack from content/teacher-pack.js.", "good");
  });

  $("download-current").addEventListener("click", function () { download(currentRaw()); });

  $("load-current").addEventListener("click", function () {
    $("pack-text").value = JSON.stringify(currentRaw(), null, 2);
    checked = null; $("use-btn").disabled = true;
    setMsg("", "");
  });

  $("file-input").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () { $("pack-text").value = String(reader.result); check(); };
    reader.readAsText(file);
  });

  // ---------- Class settings ----------
  var GAMES = [
    { key: "wordGuess", id: "word-guess", name: "Word Guess" },
    { key: "categoryMatch", id: "category-match", name: "Category Match" },
    { key: "numberLogic", id: "number-logic", name: "Number Logic" },
    { key: "fractions", id: "fraction-lab", name: "Fraction Lab" },
    { key: "crossword", id: "crossword", name: "Crossword" },
    { key: "wordSearch", id: "word-search", name: "Word Search" },
    { key: "crossNumber", id: "cross-number", name: "Cross-Number" },
    { key: "factorDrop", id: "factor-drop", name: "Factor Drop" },
    { key: "balanceMobiles", id: "balance-mobiles", name: "Balance Mobiles" },
    { key: "fractionMobiles", id: "fraction-mobiles", name: "Fraction Mobiles" },
    { key: "cipherLab", id: "cipher-lab", name: "Cipher Lab" },
    { key: "energyMotion", id: "energy-motion", name: "Energy into Motion", levels: ["easy", "medium", "intermediate", "challenge"] },
    { key: "chainReaction", id: "chain-reaction", name: "Chain Reaction Machine" },
    { key: "surfaceArea", id: "surface-area", name: "Surface Area Workshop" },
    { key: "netOrNot", id: "net-or-not", name: "Net or Not?" },
    { key: "buildTheNet", id: "build-the-net", name: "Build the Net" },
    { key: "shapeDetective", id: "shape-detective", name: "Shape Detective" }
  ];
  var ACT_NAMES = { race: "More energy, more speed", where: "Where did the energy go?", bump: "Bump!" };
  var CODE_NAMES = { caesar: "Caesar", atbash: "Atbash", pigpen: "Pigpen" };
  var LEVEL_NAMES = { easy: "Easy", medium: "Medium", intermediate: "Intermediate", challenge: "Challenge" };
  // Most games have 3 levels; a game can list its own. Notes show next to a level.
  function levelsOf(g) { return g.levels || ["easy", "medium", "challenge"]; }
  var LEVEL_NOTES = { "energy-motion": { intermediate: " (sub race only)" } };
  function levelLabel(g, k) { return LEVEL_NAMES[k] + (((LEVEL_NOTES[g.id] || {})[k]) || ""); }
  var PIECE_NAMES = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths", 12: "twelfths" };
  var controls = {};

  function make(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text) n.textContent = text;
    return n;
  }

  function buildSettings() {
    var settings = PackLoader.load().pack.settings;
    var pieces = PackLoader.load().pack.fractionMobiles.pieces;
    var pw = $("fm-pieces");
    pw.innerHTML = "";
    Object.keys(PIECE_NAMES).forEach(function (d) {
      var box = make("input", { type: "checkbox", id: "fm-piece-" + d, value: d });
      box.checked = pieces.indexOf(Number(d)) !== -1;
      var lab = make("label", { for: "fm-piece-" + d, class: "lock-label" });
      lab.appendChild(box);
      lab.appendChild(document.createTextNode(" " + PIECE_NAMES[d] + " (1/" + d + ")"));
      pw.appendChild(lab);
    });
    var clCodes = PackLoader.load().pack.cipherLab.codes;
    var cw = $("cl-codes");
    cw.innerHTML = "";
    Object.keys(CODE_NAMES).forEach(function (c) {
      var box = make("input", { type: "checkbox", id: "cl-code-" + c, value: c });
      box.checked = clCodes.indexOf(c) !== -1;
      var lab = make("label", { for: "cl-code-" + c, class: "lock-label" });
      lab.appendChild(box);
      lab.appendChild(document.createTextNode(" " + CODE_NAMES[c]));
      cw.appendChild(lab);
    });
    var emActs = PackLoader.load().pack.energyMotion.activities;
    var ew = $("em-acts");
    ew.innerHTML = "";
    Object.keys(ACT_NAMES).forEach(function (a) {
      var box = make("input", { type: "checkbox", id: "em-act-" + a, value: a });
      box.checked = emActs.indexOf(a) !== -1;
      var lab = make("label", { for: "em-act-" + a, class: "lock-label" });
      lab.appendChild(box);
      lab.appendChild(document.createTextNode(" " + ACT_NAMES[a]));
      ew.appendChild(lab);
    });
    $("mastery-on").checked = settings.mastery !== false;
    $("sound-setting").value = settings.sound || "on";
    var mediumOps = PackLoader.load().pack.numberLogic.mediumOperations.join(",");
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

  function packWithSettings() {
    var raw = JSON.parse(JSON.stringify(currentRaw()));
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

  function setSettingsMsg(text, kind) {
    var m = $("settings-message");
    m.textContent = text;
    m.className = "message" + (kind ? " " + kind : "");
  }

  $("download-js").addEventListener("click", function () {
    var text = "// TEACHER CONTENT PACK for Classroom Puzzle Lab.\n" +
      "// Made on the Teacher page. See README.md for how to edit it.\n" +
      "// Keep the first line (window.TEACHER_PACK = {) and the last line (};) as they are.\n\n" +
      "window.TEACHER_PACK = " + JSON.stringify(packWithSettings(), null, 2) + ";\n";
    var blob = new Blob([text], { type: "text/javascript" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "teacher-pack.js";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    setSettingsMsg("Downloaded. Now move teacher-pack.js into the content folder, replacing the old file.", "good");
  });

  $("settings-local").addEventListener("click", function () {
    if (PackLoader.saveCustom(packWithSettings())) { setSettingsMsg("Saved in this Chrome browser only.", "good"); showCurrent(); }
    else setSettingsMsg("This browser would not save it (private window or storage turned off).", "bad");
  });

  // ---------- Level links ----------
  function buildLinks() {
    var base = location.href.split("#")[0].replace(/teacher\.html.*$/, "index.html");
    var wrap = $("level-links"), allLinks = [];
    var onlyBox = $("links-only");
    onlyBox.addEventListener("change", function () {
      allLinks.forEach(function (l) { l.input.value = l.base + (onlyBox.checked ? "&only=1" : ""); });
    });
    GAMES.forEach(function (g) {
      wrap.appendChild(make("h3", { class: "links-game" }, g.name));
      levelsOf(g).forEach(function (k) {
        var url = base + "#" + g.id + "?level=" + k;
        allLinks.push({ base: url });
        var row = make("div", { class: "link-row" });
        var input = make("input", { type: "text", readonly: "readonly", value: url, "aria-label": g.name + " " + LEVEL_NAMES[k] + " link" });
        allLinks[allLinks.length - 1].input = input;
        var btn = make("button", { type: "button", class: "btn" }, "Copy");
        btn.addEventListener("click", function () {
          input.select();
          var done = function () { btn.textContent = "Copied!"; setTimeout(function () { btn.textContent = "Copy"; }, 1500); };
          if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(input.value).then(done, function () { document.execCommand("copy"); done(); });
          else { document.execCommand("copy"); done(); }
        });
        row.appendChild(make("span", { class: "link-level" }, levelLabel(g, k)));
        row.appendChild(input);
        row.appendChild(btn);
        wrap.appendChild(row);
      });
    });
  }

  showCurrent();
  buildSettings();
  buildLinks();
})();

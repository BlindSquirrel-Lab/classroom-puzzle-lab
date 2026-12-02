// Loads and checks the Teacher Content Pack.
// Order: a pack saved on this computer from the Teacher page wins;
// otherwise the built-in content/teacher-pack.js is used.
(function () {
  var STORAGE_KEY = "puzzleLab.customPack";
  var MIN_LEN = 4, MAX_LEN = 6;

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
      return true;
    } catch (e) { return false; }
  }

  // Check a raw pack object. Returns { pack, errors, warnings }.
  // Bad items are skipped with a message instead of breaking the app.
  var LEVELS = ["easy", "medium", "challenge"];
  var GAME_KEYS = ["wordGuess", "categoryMatch", "numberLogic"];

  // Reads an optional "level" tag. Returns "easy", "medium", "challenge", or "" (all levels).
  function readLevel(value, label, warnings) {
    if (value === undefined || value === null || value === "") return "";
    var v = String(value).trim().toLowerCase();
    if (LEVELS.indexOf(v) !== -1) return v;
    warnings.push(label + ": level \"" + value + "\" is not \"easy\", \"medium\", or \"challenge\", so it will show at every level.");
    return "";
  }

  function validate(raw) {
    var errors = [], warnings = [];
    var pack = {
      packName: "Untitled Pack",
      wordGuess: { words: [] },
      categoryMatch: { puzzles: [] },
      numberLogic: { challengeOperations: ["+", "-", "x", "/"] },
      settings: { mastery: true, wordGuess: { level: "", lockLevel: false }, categoryMatch: { level: "", lockLevel: false }, numberLogic: { level: "", lockLevel: false } }
    };

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      errors.push("The pack must start with { and end with }.");
      return { pack: pack, errors: errors, warnings: warnings };
    }
    if (typeof raw.packName === "string" && raw.packName.trim()) pack.packName = raw.packName.trim();

    // ---- Word Guess ----
    var wg = raw.wordGuess && raw.wordGuess.words;
    if (wg === undefined) {
      warnings.push("No \"wordGuess\" section, so Word Guess has no words.");
    } else if (!Array.isArray(wg)) {
      errors.push("\"wordGuess\" → \"words\" must be a list in [ square brackets ].");
    } else {
      var seen = {};
      wg.forEach(function (item, i) {
        var word = typeof item === "string" ? item : item && item.word;
        var hint = item && typeof item === "object" && typeof item.hint === "string" ? item.hint.trim() : "";
        if (typeof word !== "string") { warnings.push("Word Guess item " + (i + 1) + " has no \"word\"; skipped."); return; }
        var clean = word.trim().toUpperCase();
        if (!/^[A-Z]+$/.test(clean)) { warnings.push("\"" + word + "\" has spaces, numbers, or symbols; skipped. Use letters only."); return; }
        if (clean.length < MIN_LEN || clean.length > MAX_LEN) { warnings.push("\"" + word + "\" has " + clean.length + " letters; skipped. Use 4, 5, or 6 letters."); return; }
        if (seen[clean]) { warnings.push("\"" + word + "\" is listed twice; the extra copy was skipped."); return; }
        seen[clean] = true;
        var lvl = item && typeof item === "object" ? readLevel(item.level, "Word \"" + word + "\"", warnings) : "";
        pack.wordGuess.words.push({ word: clean, hint: hint, level: lvl });
      });
    }

    // ---- Category Match ----
    var cm = raw.categoryMatch && raw.categoryMatch.puzzles;
    if (cm === undefined) {
      warnings.push("No \"categoryMatch\" section, so Category Match has no puzzles.");
    } else if (!Array.isArray(cm)) {
      errors.push("\"categoryMatch\" → \"puzzles\" must be a list in [ square brackets ].");
    } else {
      cm.forEach(function (p, i) {
        var label = "Category puzzle " + (i + 1) + (p && p.title ? " (\"" + p.title + "\")" : "");
        if (!p || !Array.isArray(p.groups)) { errors.push(label + " has no \"groups\" list; skipped."); return; }
        if (p.groups.length !== 4) { errors.push(label + " has " + p.groups.length + " groups; it needs exactly 4. Skipped."); return; }
        var ok = true, all = {}, groups = [];
        p.groups.forEach(function (g, gi) {
          if (!ok) return;
          var gname = g && typeof g.name === "string" && g.name.trim() ? g.name.trim() : "";
          if (!gname) { errors.push(label + ": group " + (gi + 1) + " needs a \"name\". Skipped."); ok = false; return; }
          if (!Array.isArray(g.words) || g.words.length !== 4) { errors.push(label + ": group \"" + gname + "\" needs exactly 4 words. Skipped."); ok = false; return; }
          var words = g.words.map(function (w) { return String(w).trim(); });
          for (var k = 0; k < words.length; k++) {
            var key = words[k].toUpperCase();
            if (!words[k]) { errors.push(label + ": group \"" + gname + "\" has an empty word. Skipped."); ok = false; return; }
            if (all[key]) { errors.push(label + ": \"" + words[k] + "\" appears in more than one group. Each word can be used once. Skipped."); ok = false; return; }
            all[key] = true;
          }
          groups.push({ name: gname, words: words });
        });
        if (ok) pack.categoryMatch.puzzles.push({
          title: (p.title && String(p.title).trim()) || ("Puzzle " + (i + 1)),
          groups: groups,
          level: readLevel(p.level, label, warnings)
        });
      });
    }

    // ---- Number Logic ----
    var ops = raw.numberLogic && raw.numberLogic.challengeOperations;
    if (Array.isArray(ops)) {
      var map = { "+": "+", "-": "-", "x": "x", "*": "x", "×": "x", "/": "/", "÷": "/" };
      var picked = [];
      ops.forEach(function (o) {
        var m = map[String(o).trim().toLowerCase()];
        if (m && picked.indexOf(m) === -1) picked.push(m);
        else if (!m) warnings.push("Number Logic: \"" + o + "\" is not an operation. Use \"+\", \"-\", \"x\", or \"/\".");
      });
      if (picked.length) pack.numberLogic.challengeOperations = picked;
      else warnings.push("Number Logic: no usable operations, so all four are used.");
    }

    // ---- Class settings (starting level and lock for each game) ----
    if (raw.settings !== undefined) {
      if (!raw.settings || typeof raw.settings !== "object") warnings.push("\"settings\" should be in { curly brackets }; ignored.");
      else {
        if (raw.settings.mastery === false) pack.settings.mastery = false;
        else if (raw.settings.mastery !== undefined && raw.settings.mastery !== true) warnings.push("Settings: \"mastery\" should be true or false (no quotes). Mastery stays on.");
      }
      if (raw.settings && typeof raw.settings === "object") GAME_KEYS.forEach(function (key) {
        var s = raw.settings[key];
        if (!s) return;
        pack.settings[key].level = readLevel(s.level, "Settings for " + key, warnings);
        pack.settings[key].lockLevel = s.lockLevel === true;
        if (pack.settings[key].lockLevel && !pack.settings[key].level) {
          warnings.push("Settings for " + key + ": \"lockLevel\" is on but no \"level\" is chosen, so students can still choose.");
          pack.settings[key].lockLevel = false;
        }
      });
    }

    return { pack: pack, errors: errors, warnings: warnings };
  }

  function load() {
    var saved = safeGet(STORAGE_KEY);
    if (saved) {
      try {
        var r = validate(JSON.parse(saved));
        r.source = "saved";
        return r;
      } catch (e) { /* fall through to built-in pack */ }
    }
    var r2 = validate(window.TEACHER_PACK);
    r2.source = "built-in";
    if (!window.TEACHER_PACK) r2.errors.unshift("content/teacher-pack.js did not load. Check for a missing comma or quote.");
    return r2;
  }

  window.PackLoader = {
    load: load,
    validate: validate,
    LEVELS: LEVELS,
    GAME_KEYS: GAME_KEYS,
    saveCustom: function (rawObj) { return safeSet(STORAGE_KEY, JSON.stringify(rawObj)); },
    clearCustom: function () { return safeSet(STORAGE_KEY, null); },
    hasCustom: function () { return !!safeGet(STORAGE_KEY); },
    safeGet: safeGet,
    safeSet: safeSet
  };
})();

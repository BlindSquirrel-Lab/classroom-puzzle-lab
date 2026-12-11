// Loads and checks the Teacher Content Pack.
// Order: words from a teacher's class link (kept for this browser tab) win;
// then a pack saved on this computer from the Teacher page;
// otherwise the built-in content/teacher-pack.js is used.
(function () {
  var STORAGE_KEY = "puzzleLab.customPack";
  var LINK_KEY = "puzzleLab.linkPack"; // sessionStorage: words from a class link, this tab only
  var MIN_LEN = 4, MAX_LEN = 7;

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
  var GAME_KEYS = ["wordGuess", "categoryMatch", "numberLogic", "fractions", "crossword", "wordSearch", "crossNumber", "factorDrop", "balanceMobiles", "fractionMobiles", "cipherLab", "energyMotion", "chainReaction", "surfaceArea", "netOrNot", "buildTheNet", "shapeDetective", "sillyStories", "areaModel", "rectangleCutter", "missingDigit", "estimateCheck", "fractionLineup", "placeValueVault"];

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
      numberLogic: { mediumOperations: ["+", "x"], challengeOperations: ["+", "-", "x", "/"] },
      crossword: { puzzles: [] },
      wordSearch: { puzzles: [] },
      crossNumber: { easyOperations: ["+", "-"], mediumOperations: ["+", "x"], challengeOperations: ["+", "-", "x", "/"] },
      fractions: { skills: ["lcd", "equivalent", "simplify", "compare", "add", "subtract"], maxDenominator: 20, useOnlyMyProblems: false, problems: [] },
      fractionMobiles: { pieces: [2, 3, 4, 6, 8, 12] },
      cipherLab: { codes: ["caesar", "atbash", "pigpen"], messages: [], useOnlyMyMessages: false },
      energyMotion: { activities: ["race", "where", "bump"] },
      sillyStories: { stories: [], useOnlyMyStories: false, checkWords: true },
      settings: { mastery: true, sound: "on", wordGuess: { level: "", lockLevel: false }, categoryMatch: { level: "", lockLevel: false }, numberLogic: { level: "", lockLevel: false }, fractions: { level: "", lockLevel: false }, crossword: { level: "", lockLevel: false }, wordSearch: { level: "", lockLevel: false }, crossNumber: { level: "", lockLevel: false }, factorDrop: { level: "", lockLevel: false }, balanceMobiles: { level: "", lockLevel: false }, fractionMobiles: { level: "", lockLevel: false }, cipherLab: { level: "", lockLevel: false }, energyMotion: { level: "", lockLevel: false }, chainReaction: { level: "", lockLevel: false }, surfaceArea: { level: "", lockLevel: false }, netOrNot: { level: "", lockLevel: false }, buildTheNet: { level: "", lockLevel: false }, shapeDetective: { level: "", lockLevel: false }, sillyStories: { level: "", lockLevel: false }, areaModel: { level: "", lockLevel: false }, rectangleCutter: { level: "", lockLevel: false }, missingDigit: { level: "", lockLevel: false }, estimateCheck: { level: "", lockLevel: false }, fractionLineup: { level: "", lockLevel: false }, placeValueVault: { level: "", lockLevel: false } }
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
        if (clean.length < MIN_LEN || clean.length > MAX_LEN) { warnings.push("\"" + word + "\" has " + clean.length + " letters; skipped. Use 4, 5, 6, or 7 letters."); return; }
        if (seen[clean]) { warnings.push("\"" + word + "\" is listed twice; the extra copy was skipped."); return; }
        seen[clean] = true;
        var lvl = item && typeof item === "object" ? readLevel(item.level, "Word \"" + word + "\"", warnings) : "";
        var theme = item && typeof item === "object" && typeof item.theme === "string" ? item.theme.trim().slice(0, 40) : "";
        pack.wordGuess.words.push({ word: clean, hint: hint, level: lvl, theme: theme });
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
    function readOps(section, name, keys) {
      keys.forEach(function (key) {
        var ops = raw[section] && raw[section][key];
        if (ops === undefined) return;
        if (!Array.isArray(ops)) { warnings.push(name + ": \"" + key + "\" should be a list in [square brackets]; ignored."); return; }
        var map = { "+": "+", "-": "-", "x": "x", "*": "x", "×": "x", "/": "/", "÷": "/" };
        var picked = [];
        ops.forEach(function (o) {
          var m = map[String(o).trim().toLowerCase()];
          if (m && picked.indexOf(m) === -1) picked.push(m);
          else if (!m) warnings.push(name + " " + key + ": \"" + o + "\" is not an operation. Use \"+\", \"-\", \"x\", or \"/\".");
        });
        if (picked.length) pack[section][key] = picked;
        else warnings.push(name + ": no usable operations in " + key + ", so the usual ones are used.");
      });
    }
    readOps("numberLogic", "Number Logic", ["mediumOperations", "challengeOperations"]);
    readOps("crossNumber", "Cross-Number", ["easyOperations", "mediumOperations", "challengeOperations"]);

    // ---- Crossword and Word Search lists ----
    // Words: letters only, 3 to 12 letters. Crossword words also need a clue.
    function readLists(section, name, withClues) {
      var lists = raw[section] && raw[section].puzzles;
      if (lists === undefined) return;
      if (!Array.isArray(lists)) { errors.push("\"" + section + "\" → \"puzzles\" must be a list in [ square brackets ]."); return; }
      lists.forEach(function (p, i) {
        var label = name + " list " + (i + 1) + (p && p.title ? " (\"" + p.title + "\")" : "");
        if (!p || !Array.isArray(p.words)) { errors.push(label + " has no \"words\" list; skipped."); return; }
        var seen = {}, words = [];
        p.words.forEach(function (item, wi) {
          var word = typeof item === "string" ? item : item && item.word;
          if (typeof word !== "string") { warnings.push(label + ": item " + (wi + 1) + " has no \"word\"; skipped."); return; }
          var clean = word.trim().toUpperCase();
          if (!/^[A-Z]+$/.test(clean)) { warnings.push(label + ": \"" + word + "\" has spaces, numbers, or symbols; skipped. Use letters only."); return; }
          if (clean.length < 3 || clean.length > 12) { warnings.push(label + ": \"" + word + "\" has " + clean.length + " letters; skipped. Use 3 to 12 letters."); return; }
          if (seen[clean]) { warnings.push(label + ": \"" + word + "\" is listed twice; the extra copy was skipped."); return; }
          if (withClues) {
            var clue = item && typeof item === "object" && typeof item.clue === "string" ? item.clue.trim() : "";
            if (!clue) { warnings.push(label + ": \"" + word + "\" needs a \"clue\"; skipped."); return; }
            seen[clean] = true;
            words.push({ word: clean, clue: clue });
          } else {
            seen[clean] = true;
            words.push(clean);
          }
        });
        var min = withClues ? 3 : 4;
        if (words.length < min) { errors.push(label + " needs at least " + min + " good words; skipped."); return; }
        if (withClues) {
          // A word that shares no letter with any other word can never cross them.
          words.forEach(function (w) {
            var crosses = words.some(function (o) { return o !== w && o.word.split("").some(function (ch) { return w.word.indexOf(ch) !== -1; }); });
            if (!crosses) warnings.push(label + ": \"" + w.word.toLowerCase() + "\" shares no letters with the other words, so it will always be left out.");
          });
        }
        pack[section].puzzles.push({
          title: (p.title && String(p.title).trim()) || (name + " " + (i + 1)),
          words: words,
          level: readLevel(p.level, label, warnings)
        });
      });
    }
    readLists("crossword", "Crossword", true);
    readLists("wordSearch", "Word Search", false);

    // ---- Fractions ----
    var fr = raw.fractions;
    if (fr !== undefined && (!fr || typeof fr !== "object")) warnings.push("\"fractions\" should be in { curly brackets }; ignored.");
    else if (fr) {
      var allSkills = pack.fractions.skills.slice();
      if (Array.isArray(fr.skills)) {
        var picked2 = [];
        fr.skills.forEach(function (s) {
          var k = String(s).trim().toLowerCase();
          if (allSkills.indexOf(k) !== -1) { if (picked2.indexOf(k) === -1) picked2.push(k); }
          else warnings.push("Fractions: \"" + s + "\" is not a skill. Use: " + allSkills.join(", ") + ".");
        });
        if (picked2.length) pack.fractions.skills = picked2;
        else warnings.push("Fractions: no usable skills, so all skills are on.");
      }
      if (fr.maxDenominator !== undefined) {
        var md = Number(fr.maxDenominator);
        if (md >= 4 && md <= 20 && Math.floor(md) === md) pack.fractions.maxDenominator = md;
        else warnings.push("Fractions: \"maxDenominator\" should be a whole number from 4 to 20. Using 20.");
      }
      pack.fractions.useOnlyMyProblems = fr.useOnlyMyProblems === true;
      if (fr.problems !== undefined && !Array.isArray(fr.problems)) errors.push("\"fractions\" → \"problems\" must be a list in [ square brackets ].");
      else (fr.problems || []).forEach(function (item, i) {
        var str = typeof item === "string" ? item : item && item.problem;
        if (typeof str !== "string") { warnings.push("Fraction problem " + (i + 1) + " has no \"problem\"; skipped."); return; }
        var parsed = window.FractionMath ? window.FractionMath.parseProblem(str) : { ok: false, message: "Fraction tools did not load." };
        if (!parsed.ok) { warnings.push("Fraction problem \"" + str + "\": " + parsed.message + " Skipped."); return; }
        pack.fractions.problems.push({
          source: str,
          problem: parsed.problem,
          level: item && typeof item === "object" ? readLevel(item.level, "Fraction problem \"" + str + "\"", warnings) : ""
        });
      });
    }

    // ---- Fraction Mobiles: which pieces "Fraction pieces" may use ----
    var PIECE_OK = [2, 3, 4, 5, 6, 8, 10, 12];
    var fmRaw = raw.fractionMobiles && raw.fractionMobiles.pieces;
    if (fmRaw !== undefined) {
      if (!Array.isArray(fmRaw)) warnings.push("\"fractionMobiles\" → \"pieces\" should be a list like [2, 4, 8]; the usual pieces are used.");
      else {
        var fmPicked = [];
        fmRaw.forEach(function (d) {
          var n = Number(d);
          if (PIECE_OK.indexOf(n) === -1) warnings.push("Fraction pieces: " + JSON.stringify(d) + " is not one of 2, 3, 4, 5, 6, 8, 10, 12; skipped.");
          else if (fmPicked.indexOf(n) === -1) fmPicked.push(n);
        });
        if (fmPicked.length >= 2) pack.fractionMobiles.pieces = fmPicked.sort(function (a, b) { return a - b; });
        else warnings.push("Fraction pieces: pick at least 2 kinds of pieces; the usual pieces are used.");
      }
    }

    // ---- Cipher Lab: secret messages and which codes are on ----
    var cl = raw.cipherLab;
    if (cl !== undefined) {
      if (!cl || typeof cl !== "object" || Array.isArray(cl)) warnings.push("\"cipherLab\" should be in { curly brackets }; ignored.");
      else {
        var CODE_OK = ["caesar", "atbash", "pigpen"];
        if (cl.codes !== undefined) {
          if (!Array.isArray(cl.codes)) warnings.push("Cipher Lab: \"codes\" should be a list like [\"caesar\", \"pigpen\"]; all codes stay on.");
          else {
            var clPicked = [];
            cl.codes.forEach(function (c) {
              var k = String(c).trim().toLowerCase();
              if (CODE_OK.indexOf(k) === -1) warnings.push("Cipher Lab: \"" + c + "\" is not a code. Use \"caesar\", \"atbash\", or \"pigpen\".");
              else if (clPicked.indexOf(k) === -1) clPicked.push(k);
            });
            if (clPicked.length) pack.cipherLab.codes = clPicked;
            else warnings.push("Cipher Lab: no usable codes, so all codes stay on.");
          }
        }
        pack.cipherLab.useOnlyMyMessages = cl.useOnlyMyMessages === true;
        if (cl.messages !== undefined && !Array.isArray(cl.messages)) errors.push("\"cipherLab\" → \"messages\" must be a list in [ square brackets ].");
        else {
          var clSeen = {};
          (cl.messages || []).forEach(function (item, i) {
            var text = typeof item === "string" ? item : item && item.message;
            if (typeof text !== "string") { warnings.push("Cipher Lab message " + (i + 1) + " has no \"message\"; skipped."); return; }
            var clean = text.toUpperCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
            if (/[^A-Z .,!?'\-]/.test(clean)) { warnings.push("Cipher Lab message \"" + text + "\" has numbers or symbols; skipped. Use letters, spaces, and . , ! ? ' - only."); return; }
            if (clean.replace(/[^A-Z]/g, "").length < 3) { warnings.push("Cipher Lab message \"" + text + "\" is too short; skipped. Use at least 3 letters."); return; }
            if (clean.length > 160) { warnings.push("Cipher Lab message \"" + text.slice(0, 30) + "...\" is longer than 160 characters; skipped."); return; }
            if (clSeen[clean]) return;
            clSeen[clean] = true;
            var clue = item && typeof item === "object" && typeof item.clue === "string" ? item.clue.trim() : "";
            pack.cipherLab.messages.push({ text: clean, clue: clue, level: item && typeof item === "object" ? readLevel(item.level, "Cipher Lab message \"" + text + "\"", warnings) : "" });
          });
        }
      }
    }

    // ---- Energy into Motion: which activities are on ----
    var em = raw.energyMotion;
    if (em !== undefined) {
      if (!em || typeof em !== "object" || Array.isArray(em)) warnings.push("\"energyMotion\" should be in { curly brackets }; ignored.");
      else if (em.activities !== undefined) {
        if (!Array.isArray(em.activities)) warnings.push("Energy into Motion: \"activities\" should be a list like [\"race\", \"bump\"]; all activities stay on.");
        else {
          var emPicked = [];
          em.activities.forEach(function (a) {
            var k = String(a).trim().toLowerCase();
            if (["race", "where", "bump"].indexOf(k) === -1) warnings.push("Energy into Motion: \"" + a + "\" is not an activity. Use \"race\", \"where\", or \"bump\".");
            else if (emPicked.indexOf(k) === -1) emPicked.push(k);
          });
          if (emPicked.length) pack.energyMotion.activities = emPicked;
          else warnings.push("Energy into Motion: no usable activities, so all stay on.");
        }
      }
    }

    // ---- Silly Stories: the teacher's own stories with [noun] style blanks ----
    var ss = raw.sillyStories;
    if (ss !== undefined) {
      if (!ss || typeof ss !== "object" || Array.isArray(ss)) warnings.push("\"sillyStories\" should be in { curly brackets }; ignored.");
      else {
        pack.sillyStories.useOnlyMyStories = ss.useOnlyMyStories === true;
        pack.sillyStories.checkWords = ss.checkWords !== false;
        if (ss.stories !== undefined && !Array.isArray(ss.stories)) errors.push("\"sillyStories\" → \"stories\" must be a list in [ square brackets ].");
        else (ss.stories || []).forEach(function (item, i) {
          var text = typeof item === "string" ? item : item && item.story;
          var name = item && typeof item === "object" && typeof item.title === "string" && item.title.trim() ? item.title.trim() : "Story " + (i + 1);
          if (typeof text !== "string" || !text.trim()) { warnings.push("Silly Stories: \"" + name + "\" has no story; skipped."); return; }
          text = text.replace(/\s+/g, " ").trim();
          if (text.length > 2000) { warnings.push("Silly Stories: \"" + name + "\" is longer than 2000 characters; skipped."); return; }
          var blanks = text.match(/\[[^\]]+\]/g) || [];
          if (blanks.length < 2) { warnings.push("Silly Stories: \"" + name + "\" needs at least 2 blanks, like [noun] or [verb]; skipped."); return; }
          if (blanks.length > 20) { warnings.push("Silly Stories: \"" + name + "\" has " + blanks.length + " blanks; skipped. Use 20 or fewer."); return; }
          var lv = "";
          if (item && typeof item === "object" && item.level !== undefined && item.level !== "") {
            lv = String(item.level).trim().toLowerCase();
            if (lv !== "intermediate") lv = readLevel(item.level, "Silly Stories \"" + name + "\"", warnings);
          }
          pack.sillyStories.stories.push({ title: name, story: text, level: lv });
        });
      }
    }

    // ---- Class settings (starting level and lock for each game) ----
    if (raw.settings !== undefined) {
      if (!raw.settings || typeof raw.settings !== "object") warnings.push("\"settings\" should be in { curly brackets }; ignored.");
      else {
        if (raw.settings.mastery === false) pack.settings.mastery = false;
        else if (raw.settings.mastery !== undefined && raw.settings.mastery !== true) warnings.push("Settings: \"mastery\" should be true or false (no quotes). Mastery stays on.");
        if (raw.settings.sound === "on" || raw.settings.sound === "off" || raw.settings.sound === "never") pack.settings.sound = raw.settings.sound;
        else if (raw.settings.sound !== undefined) warnings.push("Settings: \"sound\" should be \"on\", \"off\", or \"never\". Sound stays on.");
      }
      if (raw.settings && typeof raw.settings === "object") GAME_KEYS.forEach(function (key) {
        var s = raw.settings[key];
        if (!s) return;
        // Energy into Motion and Silly Stories also have Intermediate.
        var lvRaw = String(s.level || "").trim().toLowerCase();
        if ((key === "energyMotion" || key === "sillyStories") && lvRaw === "intermediate") pack.settings[key].level = "intermediate";
        // Factor Drop, Area Model Builder and Rectangle Cutter also have Expert.
        else if ((key === "factorDrop" || key === "areaModel" || key === "rectangleCutter") && lvRaw === "expert") pack.settings[key].level = "expert";
        else pack.settings[key].level = readLevel(s.level, "Settings for " + key, warnings);
        pack.settings[key].lockLevel = s.lockLevel === true;
        if (pack.settings[key].lockLevel && !pack.settings[key].level) {
          warnings.push("Settings for " + key + ": \"lockLevel\" is on but no \"level\" is chosen, so students can still choose.");
          pack.settings[key].lockLevel = false;
        }
      });
    }

    return { pack: pack, errors: errors, warnings: warnings };
  }

  // A class link carries only the parts a teacher changed; the rest comes from the built-in pack.
  function linkRaw() {
    var t = null;
    try { t = window.sessionStorage.getItem(LINK_KEY); } catch (e) {}
    if (!t) return null;
    try { return Object.assign({}, window.TEACHER_PACK || {}, JSON.parse(t)); } catch (e) { return null; }
  }

  // The pack as written (before checking), from the same place load() uses.
  function currentRaw() {
    var l = linkRaw();
    if (l) return l;
    var saved = safeGet(STORAGE_KEY);
    if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    return window.TEACHER_PACK || {};
  }

  // ---- Class links: the pack squeezed into text that fits in a web address ----
  // "z" + base64url of deflate-compressed JSON, or "j" + base64url of plain JSON
  // in a browser that cannot compress.
  function toB64(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function fromB64(text) {
    var b = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    var out = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
    return out;
  }
  function squeeze(bytes, Kind) {
    var stream = new Blob([bytes]).stream().pipeThrough(new Kind("deflate-raw"));
    return new Response(stream).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  function encodeLink(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    if (!window.CompressionStream) return Promise.resolve("j" + toB64(bytes));
    return squeeze(bytes, CompressionStream).then(function (z) { return "z" + toB64(z); });
  }
  function decodeLink(text) {
    return Promise.resolve().then(function () {
      var kind = text.charAt(0), bytes = fromB64(text.slice(1));
      if (kind === "j") return bytes;
      if (kind !== "z") throw new Error("not a class link");
      if (!window.DecompressionStream) throw new Error("This browser is too old to open class links.");
      return squeeze(bytes, DecompressionStream);
    }).then(function (bytes) {
      var obj = JSON.parse(new TextDecoder().decode(bytes));
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw new Error("not a pack");
      return obj;
    });
  }
  function useLinkPack(obj) {
    try { window.sessionStorage.setItem(LINK_KEY, JSON.stringify(obj)); return true; } catch (e) { return false; }
  }
  function clearLinkPack() { try { window.sessionStorage.removeItem(LINK_KEY); } catch (e) {} }

  function load() {
    var fromLink = linkRaw();
    if (fromLink) {
      var r0 = validate(fromLink);
      r0.source = "link";
      return r0;
    }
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
    currentRaw: currentRaw,
    encodeLink: encodeLink,
    decodeLink: decodeLink,
    useLinkPack: useLinkPack,
    clearLinkPack: clearLinkPack,
    hasLinkPack: function () { return !!linkRaw(); },
    LEVELS: LEVELS,
    GAME_KEYS: GAME_KEYS,
    saveCustom: function (rawObj) { return safeSet(STORAGE_KEY, JSON.stringify(rawObj)); },
    clearCustom: function () { return safeSet(STORAGE_KEY, null); },
    hasCustom: function () { return !!safeGet(STORAGE_KEY); },
    safeGet: safeGet,
    safeSet: safeSet
  };
})();

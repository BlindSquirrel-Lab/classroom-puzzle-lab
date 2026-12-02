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

  function describe(result, statsEl, listEl) {
    var p = result.pack;
    var counts = { 4: 0, 5: 0, 6: 0 };
    p.wordGuess.words.forEach(function (w) { counts[w.word.length]++; });
    statsEl.innerHTML = "";
    [
      "Pack name: " + p.packName + (result.source === "saved" ? " (saved on this computer)" : result.source === "built-in" ? " (built-in file)" : ""),
      "Word Guess: " + counts[4] + " four-letter, " + counts[5] + " five-letter, " + counts[6] + " six-letter words",
      "Category Match: " + p.categoryMatch.puzzles.length + " puzzle(s)" + (p.categoryMatch.puzzles.length ? ": " + p.categoryMatch.puzzles.map(function (x) { return x.title; }).join(", ") : ""),
      "Number Logic Challenge uses: " + p.numberLogic.challengeOperations.join("  ")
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
    var usable = result.pack.wordGuess.words.length || result.pack.categoryMatch.puzzles.length;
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

  showCurrent();
})();

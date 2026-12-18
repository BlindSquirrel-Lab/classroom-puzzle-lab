// ESL games: five short games for English learners. Content is in content/esl-content.js.
//   Sentence Builder - put the words in order (picture clue; Easy uses word chunks).
//   Listen and Tap   - hear a word, tap its picture (Challenge: which of two words did you hear).
//   Fix the Mistake  - Easy: pick the correct sentence. Medium and Challenge: tap the wrong word, pick the fix.
//   Verb Tense Sort  - choose the right verb form (Challenge: type it).
//   Odd One Out      - tap the word that doesn't belong (Medium and Challenge: then name the group).
// Each round counts once for stars: a win means no wrong tries.
(function () {
  var el = PuzzleLab.el;
  var C = window.ESL_CONTENT || {};
  var kit = window.WordKit;

  // Deal items without repeats until the list runs out.
  function dealer() {
    var used = {};
    return function (list, key) {
      var fresh = list.filter(function (x) { return !used[key(x)]; });
      if (!fresh.length) { used = {}; fresh = list; }
      var x = PuzzleLab.pick(fresh);
      used[key(x)] = true;
      return x;
    };
  }
  function reason(text) { return el("p", { class: "esl-reason" }, [el("b", { text: "Reason: " }), text]); }
  function sayBtn(label, getText, slow) {
    if (!kit || !kit.canSpeak()) return null;
    return el("button", { type: "button", class: "btn esl-say", text: label, onclick: function () { kit.speak(getText(), slow); } });
  }
  function listJoin(words) { return words.slice(0, -1).join(", ") + " and " + words[words.length - 1]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // The parts every ESL game has: how-to line, levels, a play area, a message, buttons.
  function shell(root, id, levelInfo, how, onLevel) {
    root.appendChild(el("p", { class: "how-to", text: how }));
    var levels = PuzzleLab.levelPicker(id, levelInfo, onLevel);
    root.appendChild(levels);
    var stage = el("div", { class: "esl-stage" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var extra = el("div", { class: "esl-extra" });
    var buttons = el("div", { class: "button-row esl-buttons" });
    root.appendChild(el("div", { class: "esl-area" }, [stage, message, extra, buttons]));
    return {
      levels: levels, stage: stage, extra: extra, buttons: buttons,
      say: function (text, kind) { message.textContent = text; message.className = "message" + (kind ? " " + kind : ""); },
      setButtons: function (list) {
        buttons.innerHTML = "";
        list.forEach(function (b) { if (b) buttons.appendChild(b); });
      },
      nextBtn: function (fn) { return el("button", { type: "button", class: "btn btn-primary esl-next", text: "Next", onclick: fn }); }
    };
  }

  // ======================= Sentence Builder =======================
  function sentenceBuilder(root, pack, levelInfo) {
    var level = levelInfo.level, deal = dealer(), item, answer, picked, done, missed;
    var ui = shell(root, "sentence-builder", levelInfo, "The words are mixed up. Tap them in the right order to make a sentence.", function (lv) { level = lv; deal = dealer(); next(); });

    function next() {
      var list = (C.sentences || {})[level] || [];
      item = deal(list, function (x) { return x[1]; });
      answer = level === "easy" ? item[1].split(" / ") : item[1].replace(/ \/ /g, " ").split(" ");
      var order = answer.map(function (w, i) { return i; }), tries = 0;
      do { order = PuzzleLab.shuffle(order); tries++; } while (tries < 20 && order.every(function (k, i) { return k === i; }));
      picked = []; done = false; missed = false;
      ui.stage.innerHTML = "";
      if (item[0]) ui.stage.appendChild(el("div", { class: "esl-pic", "aria-hidden": "true", text: item[0] }));
      var line = el("div", { class: "esl-line", "aria-label": "Your sentence" });
      var bank = el("div", { class: "esl-bank", role: "group", "aria-label": "Words" });
      order.forEach(function (k) {
        var t = el("button", { type: "button", class: "esl-tile", text: answer[k], "data-k": String(k), onclick: function () {
          if (done) return;
          if (t.parentNode === bank) { line.appendChild(t); picked.push(t); }
          else { bank.appendChild(t); picked.splice(picked.indexOf(t), 1); }
          Array.prototype.forEach.call(line.children, function (c) { c.classList.remove("bad", "good"); });
          ui.say("", "");
        } });
        bank.appendChild(t);
      });
      ui.stage.appendChild(line);
      ui.stage.appendChild(bank);
      ui.extra.innerHTML = "";
      ui.say(level === "easy" ? "Start with the word that has a capital letter." : "", "");
      ui.setButtons([
        el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check }),
        sayBtn("🔊 Hear it", function () { return answer.join(" "); }),
        el("button", { type: "button", class: "btn", text: "Show me", onclick: showMe })
      ]);
    }
    function check() {
      if (done) return;
      if (picked.length < answer.length) { ui.say("Use every word first.", "bad"); return; }
      var ok = true;
      picked.forEach(function (t, i) { var good = t.textContent === answer[i]; t.classList.add(good ? "good" : "bad"); if (!good) ok = false; });
      if (ok) {
        done = true;
        ui.say("Yes! " + answer.join(" "), "good");
        ui.levels.mastery.result(!missed);
        ui.setButtons([ui.nextBtn(next), sayBtn("🔊 Hear it", function () { return answer.join(" "); })]);
      } else {
        missed = true;
        ui.say("Not quite. The red words are in the wrong place. Tap a word to send it back.", "bad");
      }
    }
    function showMe() {
      if (done) return;
      var line = ui.stage.querySelector(".esl-line"), tiles = Array.prototype.slice.call(ui.stage.querySelectorAll(".esl-tile"));
      picked = answer.map(function (w, i) { return tiles.filter(function (t) { return t.getAttribute("data-k") === String(i); })[0]; });
      picked.forEach(function (t) { line.appendChild(t); t.classList.add("good"); });
      done = true;
      ui.levels.mastery.result(false);
      ui.say("Here is the sentence: " + answer.join(" "), "");
      ui.setButtons([ui.nextBtn(next), sayBtn("🔊 Hear it", function () { return answer.join(" "); })]);
    }
    next();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { answer: answer }; };
  }

  // ======================= Listen and Tap =======================
  function listenTap(root, pack, levelInfo) {
    var level = levelInfo.level, deal = dealer(), target, choices, done, missed, started = false;
    var ui = shell(root, "listen-tap", levelInfo, "Press Listen. Tap the picture that matches the word you hear.", function (lv) { level = lv; deal = dealer(); next(); });
    if (!kit || !kit.canSpeak()) {
      ui.stage.appendChild(el("p", { class: "empty-note", text: "This browser can't speak words out loud. Try Chrome on a Chromebook or computer." }));
      return;
    }

    function next() {
      done = false; missed = false;
      if (level === "challenge") {
        var pair = deal(C.pairs || [], function (p) { return p[0][1] + p[1][1]; });
        choices = PuzzleLab.shuffle(pair);
      } else {
        var cats = Object.keys(C.pictures || {});
        var cat = PuzzleLab.pick(cats);
        choices = PuzzleLab.shuffle(C.pictures[cat]).slice(0, 4);
      }
      target = PuzzleLab.pick(choices);
      ui.stage.innerHTML = "";
      ui.stage.appendChild(el("div", { class: "button-row esl-listen" }, [
        el("button", { type: "button", class: "btn btn-primary esl-play", text: "🔊 Listen", onclick: function () { started = true; kit.speak(target[1]); } }),
        el("button", { type: "button", class: "btn", text: "🐢 Slow", onclick: function () { started = true; kit.speak(target[1], true); } })
      ]));
      var grid = el("div", { class: "esl-pics" + (level === "challenge" ? " two" : "") });
      choices.forEach(function (c, i) {
        var showWord = level !== "medium";
        var b = el("button", { type: "button", class: "esl-choice", "data-word": c[1], "aria-label": showWord ? c[1] : "Picture " + (i + 1), onclick: function () { tap(b, c); } }, [
          el("span", { class: "esl-emoji", "aria-hidden": "true", text: c[0] }),
          showWord ? el("span", { class: "esl-word", text: c[1] }) : null
        ]);
        grid.appendChild(b);
      });
      ui.stage.appendChild(grid);
      ui.extra.innerHTML = "";
      if (level === "challenge" && C.soundHelp) {
        ui.extra.appendChild(el("p", { class: "esl-help" }, ["Sound help: ", el("a", { href: C.soundHelp.url, target: "_blank", rel: "noopener", text: C.soundHelp.title }), " (opens YouTube)"]));
      }
      ui.say(level === "challenge" ? "Listen. Which word do you hear?" : "Press Listen to hear the word.", "");
      ui.setButtons([]);
      if (started) setTimeout(function () { kit.speak(target[1]); }, 250);
    }
    function tap(b, c) {
      if (done) return;
      if (c[1] === target[1]) {
        done = true;
        b.classList.add("good");
        ui.say("Yes! You heard \"" + c[1] + "\".", "good");
        kit.speak(c[1]);
        ui.levels.mastery.result(!missed);
        ui.setButtons([ui.nextBtn(next)]);
      } else {
        missed = true;
        b.classList.add("bad");
        ui.say("Not quite. That is \"" + c[1] + "\". Listen again.", "bad");
      }
    }
    next();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { word: target[1] }; };
  }

  // ======================= Fix the Mistake =======================
  function fixMistake(root, pack, levelInfo) {
    var level = levelInfo.level, deal = dealer(), item, done, missed;
    var ui = shell(root, "fix-mistake", levelInfo, "One sentence has a mistake. Find it and fix it.", function (lv) { level = lv; deal = dealer(); next(); });

    function finish(why) {
      done = true;
      ui.extra.innerHTML = "";
      ui.extra.appendChild(reason(why));
      ui.levels.mastery.result(!missed);
      ui.setButtons([ui.nextBtn(next)]);
    }

    function next() {
      done = false; missed = false;
      ui.stage.innerHTML = ""; ui.extra.innerHTML = ""; ui.setButtons([]);
      if (level === "easy") {
        item = deal(C.fixEasy || [], function (x) { return x[0]; });
        ui.stage.appendChild(el("p", { class: "esl-ask", text: "Which sentence is correct?" }));
        var opts = PuzzleLab.shuffle([{ s: item[1], ok: true }, { s: item[0], ok: false }]);
        opts.forEach(function (o, i) {
          var b = el("button", { type: "button", class: "esl-choice esl-sentence", "data-ok": o.ok ? "1" : "0", text: (i ? "B. " : "A. ") + o.s, onclick: function () {
            if (done) return;
            if (o.ok) { b.classList.add("good"); ui.say("Yes! That sentence is correct.", "good"); finish(item[2]); }
            else { missed = true; b.classList.add("bad"); ui.say("Not quite. Look at the other sentence.", "bad"); }
          } });
          ui.stage.appendChild(b);
        });
        ui.say("", "");
        return;
      }
      item = deal((C.fix || {})[level] || [], function (x) { return x[0]; });
      var words = item[0].split(" "), badAt = -1;
      words.forEach(function (w, i) { if (badAt === -1 && w.replace(/[.,!?]+$/, "") === item[1]) badAt = i; });
      var line = el("p", { class: "esl-fixline" });
      words.forEach(function (w, i) {
        var b = el("button", { type: "button", class: "esl-word-btn", "data-k": String(i), text: w, onclick: function () { tapWord(b, i); } });
        line.appendChild(b);
        line.appendChild(document.createTextNode(" "));
      });
      ui.stage.appendChild(line);
      var fixes = el("div", { class: "esl-bank esl-fixes", hidden: true });
      ui.stage.appendChild(fixes);
      ui.say("Tap the word that is wrong.", "");

      function tapWord(b, i) {
        if (done || !fixes.hidden) return;
        if (i !== badAt) { missed = true; b.classList.add("bad-soft"); ui.say("That word is OK. Look again.", "bad"); return; }
        b.classList.add("bad");
        ui.say("Good eye! Now pick the right word.", "good");
        fixes.hidden = false;
        PuzzleLab.shuffle([item[2]].concat(item[3])).forEach(function (f) {
          var c = el("button", { type: "button", class: "esl-tile", text: f, onclick: function () {
            if (done) return;
            if (f === item[2]) {
              var punct = (words[i].match(/[.,!?]+$/) || [""])[0];
              b.textContent = item[2] + punct;
              b.className = "esl-word-btn good";
              c.classList.add("good");
              ui.say("Yes! Fixed.", "good");
              finish(item[4]);
            } else { missed = true; c.classList.add("bad"); ui.say("Not quite. Try another word.", "bad"); }
          } });
          fixes.appendChild(c);
        });
      }
    }
    next();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { item: item, level: level }; };
  }

  // ======================= Verb Tense Sort =======================
  function verbTense(root, pack, levelInfo) {
    var level = levelInfo.level, deal = dealer(), item, done, missed;
    var ui = shell(root, "verb-tense", levelInfo, "Choose the right form of the verb to finish the sentence.", function (lv) { level = lv; deal = dealer(); next(); });

    function sentence() {
      var p = el("p", { class: "esl-paper" });
      var parts = item[0].split("___");
      function addText(t) {
        // Easy: light up the time words as a clue.
        var at = level === "easy" ? t.indexOf(item[4]) : -1;
        if (at === -1) { p.appendChild(document.createTextNode(t)); return; }
        p.appendChild(document.createTextNode(t.slice(0, at)));
        p.appendChild(el("mark", { class: "esl-mark", text: item[4] }));
        p.appendChild(document.createTextNode(t.slice(at + item[4].length)));
      }
      addText(parts[0]);
      var blank = el("span", { class: "esl-blank", "aria-label": "blank" });
      p.appendChild(blank);
      addText(parts[1]);
      p.appendChild(el("span", { class: "esl-base", text: " (" + item[1] + ")" }));
      return { p: p, blank: blank };
    }
    function right(blank, text) {
      done = true;
      blank.textContent = text;
      blank.classList.add("good");
      ui.say("Yes!", "good");
      ui.extra.innerHTML = "";
      ui.extra.appendChild(reason(item[5]));
      ui.levels.mastery.result(!missed);
      ui.setButtons([ui.nextBtn(next)]);
    }
    function next() {
      done = false; missed = false;
      item = deal((C.verbs || {})[level] || [], function (x) { return x[0]; });
      ui.stage.innerHTML = ""; ui.extra.innerHTML = ""; ui.setButtons([]);
      var s = sentence();
      ui.stage.appendChild(s.p);
      if (level === "challenge") {
        var input = el("input", { type: "text", class: "esl-input", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Type the verb" });
        var check = function () {
          if (done) return;
          var v = input.value.trim().toLowerCase().replace(/\s+/g, " ");
          if (!v) { ui.say("Type the verb first.", "bad"); return; }
          if (item[2].indexOf(v) !== -1) { input.disabled = true; right(s.blank, v); }
          else { missed = true; ui.say("Not quite. Look at the time words and try again.", "bad"); }
        };
        input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } });
        ui.stage.appendChild(el("div", { class: "esl-type" }, [input, el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check }),
          el("button", { type: "button", class: "btn", text: "Show me", onclick: function () {
            if (done) return; missed = true; input.value = item[2][0]; input.disabled = true; right(s.blank, item[2][0]); ui.say("Here is the answer.", "");
          } })]));
        ui.say("Type the verb, then press Check.", "");
        setTimeout(function () { if (!levelInfo.demo) input.focus(); }, 50);
        return;
      }
      var bank = el("div", { class: "esl-bank" });
      PuzzleLab.shuffle(item[3]).forEach(function (o) {
        var b = el("button", { type: "button", class: "esl-tile", text: o, onclick: function () {
          if (done) return;
          if (item[2].indexOf(o) !== -1) { b.classList.add("good"); right(s.blank, o); }
          else { missed = true; b.classList.add("bad"); ui.say("Not quite. Look at the time words and try again.", "bad"); }
        } });
        bank.appendChild(b);
      });
      ui.stage.appendChild(bank);
      ui.say("Tap the word that fits the blank.", "");
    }
    next();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { item: item, level: level }; };
  }

  // ======================= Odd One Out =======================
  function oddOneOut(root, pack, levelInfo) {
    var level = levelInfo.level, deal = dealer(), item, done, missed;
    var ui = shell(root, "odd-one-out", levelInfo, "Three words go together. Tap the one that doesn't belong.", function (lv) { level = lv; deal = dealer(); next(); });

    function why() {
      var others = item[0].filter(function (w) { return w !== item[1]; });
      return cap(listJoin(others)) + " are " + item[2] + ".";
    }
    function finish() {
      done = true;
      ui.extra.innerHTML = "";
      ui.extra.appendChild(reason(why()));
      ui.levels.mastery.result(!missed);
      ui.setButtons([ui.nextBtn(next)]);
    }
    function next() {
      done = false; missed = false;
      item = deal((C.odd || {})[level] || [], function (x) { return x[0].join(); });
      ui.stage.innerHTML = ""; ui.extra.innerHTML = ""; ui.setButtons([]);
      var row = el("div", { class: "esl-bank esl-odd" });
      PuzzleLab.shuffle(item[0]).forEach(function (w) {
        var b = el("button", { type: "button", class: "esl-tile", text: w, onclick: function () {
          if (done || row.getAttribute("data-step") === "2") return;
          if (w !== item[1]) { missed = true; b.classList.add("bad"); ui.say("Not quite. \"" + w + "\" goes with the others. Try again.", "bad"); return; }
          b.classList.add("good");
          if (level === "easy") { ui.say("Yes! \"" + w + "\" doesn't belong.", "good"); finish(); return; }
          row.setAttribute("data-step", "2");
          stepTwo(w);
        } });
        row.appendChild(b);
      });
      ui.stage.appendChild(row);
      ui.say("Tap the word that doesn't belong.", "");
    }
    function stepTwo(w) {
      ui.say("Yes! \"" + w + "\" doesn't belong. Now, what do the other three have in common?", "good");
      var box = el("div", { class: "esl-groups", role: "group", "aria-label": "Groups" });
      PuzzleLab.shuffle([item[2]].concat(item[3])).forEach(function (g) {
        var b = el("button", { type: "button", class: "esl-choice esl-group", text: g, onclick: function () {
          if (done) return;
          if (g === item[2]) { b.classList.add("good"); ui.say("Yes! You found the group.", "good"); finish(); }
          else { missed = true; b.classList.add("bad"); ui.say("Not quite. Try again.", "bad"); }
        } });
        box.appendChild(b);
      });
      ui.stage.appendChild(box);
    }
    next();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { item: item, level: level }; };
  }

  function register(id, title, tagline, description, accent, mount, key) {
    PuzzleLab.registerGame({
      id: id, title: title, tagline: tagline, description: description, accent: accent,
      settingsKey: key, defaultLevel: "easy", demoLevel: "easy",
      mount: function (root, pack, levelInfo) { mount(root, pack, levelInfo); }
    });
  }
  register("sentence-builder", "Sentence Builder", "Put the words in order", "Tap mixed-up words in the right order to build an English sentence.", 1, sentenceBuilder, "sentenceBuilder");
  register("listen-tap", "Listen and Tap", "Hear a word, tap its picture", "Listen to an English word, then tap the picture that matches.", 2, listenTap, "listenTap");
  register("fix-mistake", "Fix the Mistake", "Find and fix the grammar mistake", "Find the mistake in an English sentence and fix it. A short reason explains the rule.", 3, fixMistake, "fixMistake");
  register("verb-tense", "Verb Tense Sort", "Past, present or future?", "Choose the right verb form for the past, present or future.", 4, verbTense, "verbTense");
  register("odd-one-out", "Odd One Out", "Which word doesn't belong?", "Find the word that doesn't belong, then name the group.", 1, oddOneOut, "oddOneOut");
})();

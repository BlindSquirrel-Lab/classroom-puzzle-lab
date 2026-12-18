// Word Guess: find the hidden word.
// Words (4, 5, 6, or 7 letters), hints, and optional level tags come from the Teacher Content Pack.
//
// Levels:
//   Easy      - 7 tries, the clue shows right away, the first letter is given.
//   Medium    - 6 tries, clue and letter hints when you ask.
//   Challenge - 6 tries, no hints. The clue shows at the end.
//   ESL       - same help as Easy, with English-learner words (content/word-packs.js).
// The Words menu also has the Grade 4 to College packs. Words from a pack show
// a word card (meaning, example, Hear it, Google link) when the round ends.
(function () {
  var el = PuzzleLab.el;
  var LENGTHS = [4, 5, 6, 7];
  var RULES = {
    esl:       { tries: 7, clueAtStart: true,  firstLetter: true,  hints: true },
    easy:      { tries: 7, clueAtStart: true,  firstLetter: true,  hints: true },
    medium:    { tries: 6, clueAtStart: false, firstLetter: false, hints: true },
    challenge: { tries: 6, clueAtStart: false, firstLetter: false, hints: false }
  };
  var usedWords = {}; // words already played this visit, so they don't repeat right away

  // Compare a guess to the answer. Handles repeated letters correctly.
  function score(guess, answer) {
    var result = new Array(guess.length).fill("absent");
    var left = {};
    for (var i = 0; i < answer.length; i++) {
      if (guess[i] === answer[i]) result[i] = "correct";
      else left[answer[i]] = (left[answer[i]] || 0) + 1;
    }
    for (var j = 0; j < guess.length; j++) {
      if (result[j] !== "correct" && left[guess[j]]) {
        result[j] = "present";
        left[guess[j]]--;
      }
    }
    return result;
  }

  function mount(root, pack, levelInfo) {
    var all = pack.wordGuess.words;
    if (!all.length) {
      root.appendChild(el("p", { class: "empty-note", text: "There are no words yet. Ask your teacher to add words to the content pack." }));
      return;
    }

    var level = levelInfo.level, rules = RULES[level];
    var byLength = {}, length = 5;
    var answer, guesses, current, done, clueShown, revealed;

    root.appendChild(el("p", { class: "how-to", text: "Guess the hidden word. Type a word and press Enter. The colors tell you how close you are." }));
    var levels = PuzzleLab.levelPicker("word-guess", levelInfo, function (lv) { level = lv; rules = RULES[lv]; fillMenu(); setupLevel(); });
    root.appendChild(levels);

    var lengthRow = el("div", { class: "button-row", role: "group", "aria-label": "Word length" });
    var lengthButtons = {};
    LENGTHS.forEach(function (n) {
      var b = el("button", { type: "button", class: "btn", text: n + " letters", onclick: function () { length = n; newGame(); } });
      lengthButtons[n] = b;
      lengthRow.appendChild(b);
    });
    root.appendChild(lengthRow);

    // Word sets: words with a "theme" (like "Christmas") can be played on their own.
    // The built-in packs are listed too: ESL packs at the ESL level, grade packs at the others.
    var themes = [];
    all.forEach(function (w) { if (w.theme && themes.indexOf(w.theme) === -1) themes.push(w.theme); });
    var theme = "";
    var kit = window.WordKit;
    function packFor(value) {
      if (!kit || value.indexOf("pack:") !== 0) return null;
      var id = value.slice(5);
      return kit.esl.concat(kit.grades).filter(function (p) { return p.id === id; })[0] || null;
    }
    var themePicker = el("select", { id: "wg-theme", onchange: function () {
      if (!done && guesses && guesses.length) levels.mastery.result(false);
      theme = themePicker.value; usedWords = {}; setupLevel();
    } });
    function fillMenu() {
      themePicker.innerHTML = "";
      var opts = [];
      if (level === "esl") {
        (kit ? kit.esl : []).forEach(function (p) { opts.push([ "pack:" + p.id, p.name ]); });
      } else {
        opts.push(["", "All words"]);
        themes.forEach(function (t) { opts.push([t, t]); });
        (kit ? kit.grades : []).forEach(function (p) { opts.push(["pack:" + p.id, p.name + " words"]); });
      }
      opts.forEach(function (o) { themePicker.appendChild(el("option", { value: o[0], text: o[1] })); });
      if (!opts.some(function (o) { return o[0] === theme; })) { theme = opts.length ? opts[0][0] : ""; usedWords = {}; }
      themePicker.value = theme;
      themeWrap.hidden = opts.length < 2;
    }
    var themeWrap = el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "wg-theme", text: "Words:" }), themePicker]);
    root.appendChild(themeWrap);
    fillMenu();

    var noWords = el("p", { class: "empty-note", hidden: true });
    var board = el("div", { class: "wg-board", "aria-live": "off" });
    var hintBox = el("div", { class: "wg-hint", hidden: true });
    var cardBox = el("div", { class: "wg-card" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var triesNote = el("p", { class: "how-to" });
    var enterBtn = el("button", { type: "button", class: "btn wg-enter", text: "Enter", "aria-label": "Enter: check my guess", onclick: function () { press("ENTER"); } });
    var hintBtn = el("button", { type: "button", class: "btn", onclick: giveHint });
    // Present mode (teacher at the board): a button to show the word.
    var revealBtn = el("button", { type: "button", class: "btn", text: "Show the word", hidden: !PuzzleLab.presenting(), onclick: function () {
      if (done) return;
      done = true;
      setMessage("The word is " + answer.word + ".", "");
      showAnswer();
      updateHintButton();
    } });
    var newBtn = el("button", { type: "button", class: "btn btn-primary", text: "New word", onclick: function () {
      // Skipping a word after guessing counts as a miss for mastery.
      if (!done && guesses.length) levels.mastery.result(false);
      newGame();
    } });
    var legend = el("div", { class: "wg-legend" }, [
      el("span", { class: "lg-correct", text: "Right spot" }),
      el("span", { class: "lg-present", text: "In the word, wrong spot" }),
      el("span", { class: "lg-absent", text: "Not in the word" })
    ]);
    var keyboard = el("div", { class: "keyboard" });

    root.appendChild(noWords);
    // Two columns on wide screens (board left, keyboard right) so it fits a Chromebook without scrolling.
    var layout = el("div", { class: "wg-layout" }, [
      el("div", { class: "wg-main" }, [board, legend]),
      el("div", { class: "wg-side" }, [triesNote, message, hintBox, cardBox, el("div", { class: "button-row" }, [enterBtn, hintBtn, revealBtn, newBtn]), keyboard])
    ]);
    root.appendChild(layout);

    var keyButtons = {};
    ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"].forEach(function (row) {
      var r = el("div", { class: "kb-row" });
      row.split("").forEach(function (ch) {
        var b;
        if (ch === "+") b = el("button", { type: "button", class: "key wide", text: "Enter", onclick: function () { press("ENTER"); } });
        else if (ch === "-") b = el("button", { type: "button", class: "key wide", text: "Delete", "aria-label": "Delete letter", onclick: function () { press("BACK"); } });
        else { b = el("button", { type: "button", class: "key", text: ch, onclick: function () { press(ch); } }); keyButtons[ch] = b; }
        r.appendChild(b);
      });
      keyboard.appendChild(r);
    });

    // Pick the words for this level and turn length buttons on or off.
    function setupLevel() {
      var pk = packFor(theme);
      var words = pk ? kit.guessWords(pk) : PuzzleLab.forLevel(all, level).filter(function (w) { return !theme || w.theme === theme; });
      LENGTHS.forEach(function (n) {
        byLength[n] = words.filter(function (w) { return w.word.length === n; });
        lengthButtons[n].disabled = byLength[n].length === 0;
        lengthButtons[n].title = byLength[n].length ? "" : "No " + n + "-letter words for this level yet";
      });
      if (!byLength[length].length) {
        length = byLength[5].length ? 5 : LENGTHS.filter(function (n) { return byLength[n].length; })[0];
      }
      if (!length) {
        length = 5;
        done = true;
        noWords.textContent = "There are no " + (theme ? theme + " " : "") + "words for the " + PuzzleLab.LEVEL_NAMES[level] + " level yet." + (theme ? " Pick All words, or ask your teacher to add some." : " Ask your teacher to add some.");
        noWords.hidden = false;
        layout.hidden = true;
        lengthRow.hidden = true;
        return;
      }
      noWords.hidden = true;
      layout.hidden = false;
      lengthRow.hidden = false;
      newGame();
    }

    function chooseWord() {
      var list = byLength[length];
      var used = usedWords[length] || (usedWords[length] = {});
      var fresh = list.filter(function (w) { return !used[w.word]; });
      if (!fresh.length) { usedWords[length] = used = {}; fresh = list; }
      var w = PuzzleLab.pick(fresh);
      used[w.word] = true;
      return w;
    }

    function newGame() {
      answer = chooseWord();
      guesses = []; current = ""; done = false; revealed = {};
      cardBox.innerHTML = "";
      clueShown = rules.clueAtStart && !!answer.hint;
      if (rules.firstLetter) revealed[0] = true;
      LENGTHS.forEach(function (n) { lengthButtons[n].setAttribute("aria-pressed", n === length ? "true" : "false"); });
      Object.keys(keyButtons).forEach(function (k) { keyButtons[k].className = "key"; });
      board.className = "wg-board tries-" + rules.tries + " len-" + length;
      triesNote.textContent ="You have " + rules.tries + " tries." + (rules.hints ? "" : " No hints at this level!");
      setMessage("", "");
      drawHints();
      updateHintButton();
      drawBoard();
    }

    function setMessage(text, kind) {
      message.textContent = text;
      message.className = "message" + (kind ? " " + kind : "");
    }

    function drawBoard() {
      board.innerHTML = "";
      for (var r = 0; r < rules.tries; r++) {
        var row = el("div", { class: "wg-row" });
        var g = guesses[r];
        var letters = g ? g.word : (r === guesses.length ? current : "");
        for (var c = 0; c < length; c++) {
          var ch = letters[c] || "";
          var cls = "wg-tile";
          var label = ch ? ch : "empty";
          if (g) { cls += " " + g.result[c]; label = ch + ", " + ({ correct: "right spot", present: "wrong spot", absent: "not in word" })[g.result[c]]; }
          else if (ch) cls += " filled";
          row.appendChild(el("div", { class: cls, text: ch, "aria-label": label }));
        }
        board.appendChild(row);
      }
    }

    function updateKeys(word, result) {
      var rank = { absent: 1, present: 2, correct: 3 };
      for (var i = 0; i < word.length; i++) {
        var b = keyButtons[word[i]];
        var old = (b.className.match(/correct|present|absent/) || [])[0];
        if (!old || rank[result[i]] > rank[old]) b.className = "key " + result[i];
      }
    }

    // A spot is known if a hint showed it or a guess already got it green.
    function known(i) {
      if (revealed[i]) return true;
      for (var g = 0; g < guesses.length; g++) if (guesses[g].result[i] === "correct") return true;
      return false;
    }

    // Letters the student has already seen in a guess (green or yellow).
    function seenLetters() {
      var seen = {};
      guesses.forEach(function (g) {
        for (var i = 0; i < g.word.length; i++) if (g.result[i] !== "absent") seen[g.word[i]] = true;
      });
      return seen;
    }

    function unknownCount() {
      var n = 0;
      for (var i = 0; i < length; i++) if (!known(i)) n++;
      return n;
    }

    function updateHintButton() {
      enterBtn.disabled = done;
      hintBtn.hidden = !rules.hints;
      hintBtn.textContent = !clueShown && answer.hint ? "Show clue" : "Reveal a letter";
      hintBtn.disabled = done || ((clueShown || !answer.hint) && unknownCount() <= 1);
    }

    function drawHints() {
      var lines = [];
      if (clueShown) lines.push("Clue: " + answer.hint);
      if (Object.keys(revealed).length) {
        var pattern = [];
        for (var k = 0; k < length; k++) pattern.push(revealed[k] ? answer.word[k] : "_");
        lines.push("Letters: " + pattern.join(" "));
      }
      hintBox.textContent = lines.join("   ·   ");
      hintBox.hidden = !lines.length;
    }

    function giveHint() {
      if (done || !rules.hints) return;
      if (!clueShown && answer.hint) clueShown = true;
      else {
        // Reveal something new: never a green spot, and a letter they have not found yet if possible.
        var open = [], fresh = [], seen = seenLetters();
        for (var i = 0; i < length; i++) {
          if (known(i)) continue;
          open.push(i);
          if (!seen[answer.word[i]]) fresh.push(i);
        }
        if (open.length > 1) revealed[PuzzleLab.pick(fresh.length ? fresh : open)] = true;
      }
      drawHints();
      updateHintButton();
    }

    function submit() {
      if (current.length < length) { setMessage("Type " + length + " letters first.", "bad"); return; }
      var result = score(current, answer.word);
      guesses.push({ word: current, result: result });
      updateKeys(current, result);
      var won = current === answer.word;
      current = "";
      drawBoard();
      if (won) {
        done = true;
        setMessage(["Amazing!", "You got it!", "Great thinking!", "Nice work!", "Well done!", "You did it!", "Phew, you did it!"][guesses.length - 1], "good");
        showAnswer();
        levels.mastery.result(true);
      } else if (guesses.length >= rules.tries) {
        done = true;
        setMessage("Good try! The word was " + answer.word + ".", "bad");
        showAnswer();
        levels.mastery.result(false);
      } else {
        setMessage("", "");
      }
      updateHintButton();
    }

    function showAnswer() {
      if (answer.card && kit) { hintBox.hidden = true; cardBox.innerHTML = ""; cardBox.appendChild(kit.wordCard(answer.card)); return; }
      if (answer.hint) { hintBox.textContent = answer.word + ": " + answer.hint; hintBox.hidden = false; }
    }

    function press(key) {
      if (done) return;
      if (key === "ENTER") return submit();
      if (key === "BACK") { current = current.slice(0, -1); drawBoard(); return; }
      if (/^[A-Z]$/.test(key) && current.length < length) {
        current += key;
        setMessage("", "");
        drawBoard();
      }
    }

    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      if (e.key === "Enter") {
        // Let Enter work on a focused button (like "New word"), otherwise submit the guess.
        if (t === "BUTTON" && !e.target.classList.contains("key")) return;
        e.preventDefault(); press("ENTER");
      } else if (e.key === "Backspace") { e.preventDefault(); press("BACK"); }
      else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toUpperCase());
    }
    document.addEventListener("keydown", onKey);

    setupLevel();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { answer: answer.word, words: all }; };
    return function () { document.removeEventListener("keydown", onKey); };
  }

  PuzzleLab.registerGame({
    id: "word-guess",
    esl: true,
    tagline: "Find the hidden word",
    settingsKey: "wordGuess",
    defaultLevel: "medium",
    title: "Word Guess",
    description: "Find the hidden 4, 5, 6, or 7-letter word. Use clues if you get stuck.",
    accent: 1,
    mount: mount
  });
})();

// Word Guess: find the hidden word in 6 tries.
// Words (4, 5, or 6 letters) and hints come from the Teacher Content Pack.
(function () {
  var el = PuzzleLab.el;
  var MAX_TRIES = 6;
  var LENGTHS = [4, 5, 6];
  var usedWords = {}; // remembers words already played this visit, so they don't repeat right away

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

  function mount(root, pack) {
    var all = pack.wordGuess.words;
    if (!all.length) {
      root.appendChild(el("p", { class: "empty-note", text: "There are no words yet. Ask your teacher to add words to the content pack." }));
      return;
    }
    var byLength = {};
    LENGTHS.forEach(function (n) { byLength[n] = all.filter(function (w) { return w.word.length === n; }); });

    var length = byLength[5].length ? 5 : LENGTHS.filter(function (n) { return byLength[n].length; })[0];
    var answer, guesses, current, done, hintStep, revealed;

    root.appendChild(el("p", { class: "how-to", text: "Guess the hidden word in 6 tries. Type a word and press Enter. The colors tell you how close you are." }));

    var lengthRow = el("div", { class: "button-row", role: "group", "aria-label": "Word length" });
    var lengthButtons = {};
    LENGTHS.forEach(function (n) {
      var count = byLength[n].length;
      var b = el("button", {
        type: "button", class: "btn",
        disabled: count === 0,
        title: count === 0 ? "No " + n + "-letter words in the content pack yet" : null,
        text: n + " letters",
        onclick: function () { length = n; newGame(); }
      });
      lengthButtons[n] = b;
      lengthRow.appendChild(b);
    });
    root.appendChild(lengthRow);

    var board = el("div", { class: "wg-board", "aria-live": "off" });
    var hintBox = el("div", { class: "wg-hint", hidden: true });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var hintBtn = el("button", { type: "button", class: "btn", onclick: giveHint });
    var newBtn = el("button", { type: "button", class: "btn btn-primary", text: "New word", onclick: newGame });
    var legend = el("div", { class: "wg-legend" }, [
      el("span", { class: "lg-correct", text: "Right spot" }),
      el("span", { class: "lg-present", text: "In the word, wrong spot" }),
      el("span", { class: "lg-absent", text: "Not in the word" })
    ]);
    var keyboard = el("div", { class: "keyboard" });

    // Two columns on wide screens (board left, keyboard right) so it fits a Chromebook without scrolling.
    root.appendChild(el("div", { class: "wg-layout" }, [
      el("div", { class: "wg-main" }, [board, legend]),
      el("div", { class: "wg-side" }, [message, hintBox, el("div", { class: "button-row" }, [hintBtn, newBtn]), keyboard])
    ]));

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
      guesses = []; current = ""; done = false; hintStep = 0; revealed = {};
      LENGTHS.forEach(function (n) { lengthButtons[n].setAttribute("aria-pressed", n === length ? "true" : "false"); });
      Object.keys(keyButtons).forEach(function (k) { keyButtons[k].className = "key"; });
      hintBox.hidden = true; hintBox.textContent = "";
      setMessage("", "");
      updateHintButton();
      drawBoard();
    }

    function setMessage(text, kind) {
      message.textContent = text;
      message.className = "message" + (kind ? " " + kind : "");
    }

    function drawBoard() {
      board.innerHTML = "";
      for (var r = 0; r < MAX_TRIES; r++) {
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

    function updateHintButton() {
      if (hintStep === 0 && answer.hint) hintBtn.textContent = "Show clue";
      else hintBtn.textContent = "Reveal a letter";
      var unknown = 0;
      for (var i = 0; i < length; i++) if (!revealed[i]) unknown++;
      hintBtn.disabled = done || (hintStep > 0 || !answer.hint) && unknown <= 1;
    }

    function giveHint() {
      if (done) return;
      var lines = [];
      if (hintStep === 0 && answer.hint) {
        hintStep = 1;
      } else {
        var open = [];
        for (var i = 0; i < length; i++) if (!revealed[i]) open.push(i);
        if (open.length > 1) revealed[PuzzleLab.pick(open)] = true;
        hintStep = Math.max(hintStep, 1);
      }
      if (answer.hint) lines.push("Clue: " + answer.hint);
      var pattern = "";
      for (var k = 0; k < length; k++) pattern += (revealed[k] ? answer.word[k] : "_") + " ";
      if (Object.keys(revealed).length) lines.push("Letters: " + pattern.trim());
      hintBox.textContent = lines.join("   ·   ");
      hintBox.hidden = false;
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
        setMessage(["Amazing!", "You got it!", "Great thinking!", "Nice work!", "Well done!", "Phew, you did it!"][guesses.length - 1], "good");
        showAnswer();
      } else if (guesses.length >= MAX_TRIES) {
        done = true;
        setMessage("Good try! The word was " + answer.word + ".", "bad");
        showAnswer();
      } else {
        setMessage("", "");
      }
      updateHintButton();
    }

    function showAnswer() {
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

    newGame();
    return function () { document.removeEventListener("keydown", onKey); };
  }

  PuzzleLab.registerGame({
    id: "word-guess",
    title: "Word Guess",
    description: "Find the hidden 4, 5, or 6-letter word in 6 tries. Use clues if you get stuck.",
    accent: 1,
    mount: mount
  });
})();

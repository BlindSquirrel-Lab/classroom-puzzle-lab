// Word Search: find the hidden words in a grid of letters.
// Drag across a word, or tap its first letter and then its last letter.
// Words come from the pack's word search lists, plus a "Word Guess words" list.
//
// Levels:
//   Easy      - 8x8, about 6 words, across and down only, 3 hints.
//   Medium    - 10x10, about 8 words, adds diagonals, 2 hints.
//   Challenge - 12x12, about 10 words, any direction including backwards, no hints.
//   ESL       - same as Easy, with the English-learner word packs.
// The other levels also list the Grade 4 to College word packs.
(function () {
  var el = PuzzleLab.el;
  var ALL_DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  var RULES = {
    esl:       { size: 8,  count: 6,  dirs: ALL_DIRS.slice(0, 2), hints: 3 },
    easy:      { size: 8,  count: 6,  dirs: ALL_DIRS.slice(0, 2), hints: 3 },
    medium:    { size: 10, count: 8,  dirs: ALL_DIRS.slice(0, 4), hints: 2 },
    challenge: { size: 12, count: 10, dirs: ALL_DIRS,             hints: 0 }
  };
  var LETTERS = "ABCDEFGHIJKLMNOPRSTUVWY"; // fill letters (leaves out Q, X, Z)
  var lastList = 0;

  function listsFor(pack, level) {
    var kit = window.WordKit, max = RULES[level].size;
    if (level === "esl") return kit ? kit.esl.map(function (p) { return { title: p.name, words: kit.listWords(p, { max: max }) }; }) : [];
    var lists = PuzzleLab.forLevel(pack.wordSearch.puzzles, level).map(function (p) { return { title: p.title, words: p.words }; });
    var wg = PuzzleLab.forLevel(pack.wordGuess.words, level).map(function (w) { return w.word; });
    if (wg.length >= 4) lists.push({ title: "Word Guess words", words: wg });
    if (kit) kit.grades.forEach(function (p) { lists.push({ title: p.name + " words", words: kit.listWords(p, { max: max }) }); });
    return lists;
  }

  // ---------- Making a puzzle ----------
  function tryPlace(grid, n, word, dirs) {
    for (var t = 0; t < 300; t++) {
      var d = PuzzleLab.pick(dirs);
      var r = Math.floor(Math.random() * n), c = Math.floor(Math.random() * n);
      var er = r + d[0] * (word.length - 1), ec = c + d[1] * (word.length - 1);
      if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
      var ok = true;
      for (var k = 0; k < word.length && ok; k++) {
        var g = grid[r + d[0] * k][c + d[1] * k];
        if (g && g !== word[k]) ok = false;
      }
      if (!ok) continue;
      var cells = [];
      for (k = 0; k < word.length; k++) { grid[r + d[0] * k][c + d[1] * k] = word[k]; cells.push((r + d[0] * k) * n + (c + d[1] * k)); }
      return cells;
    }
    return null;
  }

  // How many times a word shows up anywhere in the grid (any direction).
  function countIn(grid, n, word) {
    var seen = {}, count = 0;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) ALL_DIRS.forEach(function (d) {
      var cells = [];
      for (var k = 0; k < word.length; k++) {
        var rr = r + d[0] * k, cc = c + d[1] * k;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n || grid[rr][cc] !== word[k]) return;
        cells.push(rr * n + cc);
      }
      var id = cells.slice().sort(function (a, b) { return a - b; }).join(",");
      if (!seen[id]) { seen[id] = true; count++; }
    });
    return count;
  }

  function generate(words, rules) {
    var n = rules.size;
    var pool = words.filter(function (w) { return w.length >= 3 && w.length <= n; });
    var fallback = null;
    for (var attempt = 0; attempt < 30; attempt++) {
      var chosen = PuzzleLab.shuffle(pool).slice(0, rules.count).sort(function (a, b) { return b.length - a.length; });
      var grid = [], placed = [];
      for (var i = 0; i < n; i++) grid.push(new Array(n).fill(""));
      chosen.forEach(function (w) {
        var cells = tryPlace(grid, n, w, rules.dirs);
        if (cells) placed.push({ word: w, cells: cells, found: false });
      });
      // Fill the empty squares, making sure each word shows up only once.
      for (var f = 0; f < 20; f++) {
        var full = grid.map(function (row) { return row.map(function (ch) { return ch || LETTERS[Math.floor(Math.random() * LETTERS.length)]; }); });
        if (placed.every(function (p) { return countIn(full, n, p.word) === 1; })) {
          return { n: n, grid: full, words: placed.sort(function (a, b) { return a.word < b.word ? -1 : 1; }) };
        }
      }
      fallback = { n: n, grid: full, words: placed.sort(function (a, b) { return a.word < b.word ? -1 : 1; }) };
    }
    return fallback;
  }

  // ---------- Playing ----------
  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, rules = RULES[level], lists = [];
    var puzzle, cellEls, start = null, pending = null, dragging = false, done, hintsLeft, foundCount;

    root.appendChild(el("p", { class: "how-to", text: "Find the words in the grid. Drag across a word, or tap its first letter and then its last letter." }));
    var levels = PuzzleLab.levelPicker("word-search", levelInfo, function (lv) { level = lv; rules = RULES[lv]; lastList = 0; setupLevel(); });
    root.appendChild(levels);

    var picker = el("select", { id: "ws-picker", onchange: function () { leaveIfStarted(); lastList = Number(picker.value); newGame(); } });
    var pickerWrap = el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "ws-picker", text: "Word list:" }), picker]);
    var empty = el("p", { class: "empty-note", hidden: true });
    var grid = el("div", { class: "ws-grid", role: "grid", "aria-label": "Letter grid" });
    var wordList = el("ul", { class: "ws-words", "aria-label": "Words to find" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var hintBtn = el("button", { type: "button", class: "btn", onclick: hint });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show answers", onclick: giveUp });
    var newBtn = el("button", { type: "button", class: "btn btn-primary", text: "New puzzle", onclick: function () { leaveIfStarted(); newGame(); } });
    var play = el("div", { class: "ws-layout" }, [
      el("div", { class: "ws-main" }, [grid]),
      el("div", { class: "ws-side" }, [
        pickerWrap,
        el("h3", { class: "gp-head", text: "Words to find" }), wordList, message,
        el("div", { class: "button-row" }, [hintBtn, showBtn, newBtn])
      ])
    ]);
    root.appendChild(empty);
    root.appendChild(play);

    function leaveIfStarted() { if (puzzle && !done && foundCount > 0) levels.mastery.result(false); }

    function setupLevel() {
      lists = listsFor(pack, level).filter(function (l) { return l.words.some(function (w) { return w.length <= rules.size; }); });
      picker.innerHTML = "";
      lists.forEach(function (l, i) { picker.appendChild(el("option", { value: String(i), text: l.title })); });
      pickerWrap.hidden = lists.length < 2;
      if (!lists.length) {
        empty.textContent = "There are no word search words for the " + PuzzleLab.LEVEL_NAMES[level] + " level yet. Ask your teacher to add some.";
        empty.hidden = false; play.hidden = true; puzzle = null;
        return;
      }
      empty.hidden = true; play.hidden = false;
      newGame();
    }

    function newGame() {
      if (lastList >= lists.length) lastList = 0;
      picker.value = String(lastList);
      puzzle = generate(lists[lastList].words, rules);
      done = false; hintsLeft = rules.hints; foundCount = 0; start = pending = null;
      grid.innerHTML = "";
      grid.style.gridTemplateColumns = "repeat(" + puzzle.n + ", var(--ws-cell))";
      cellEls = [];
      puzzle.grid.forEach(function (row, r) {
        row.forEach(function (ch, c) {
          var i = r * puzzle.n + c;
          var cell = el("button", { type: "button", class: "ws-cell", role: "gridcell", "data-i": String(i), "aria-label": ch + ", row " + (r + 1) + ", column " + (c + 1), text: ch,
            onclick: function (e) { if (e.detail === 0) tapCell(i); } });
          cellEls.push(cell);
          grid.appendChild(cell);
        });
      });
      setMessage("", "");
      draw();
      setTimeout(fit, 0);
    }

    // ---------- Selecting ----------
    function cellAt(x, y) {
      var t = document.elementFromPoint(x, y);
      return t && t.classList && t.classList.contains("ws-cell") ? Number(t.getAttribute("data-i")) : null;
    }

    function line(a, b) {
      var n = puzzle.n, ar = Math.floor(a / n), ac = a % n, br = Math.floor(b / n), bc = b % n;
      var dr = Math.sign(br - ar), dc = Math.sign(bc - ac), len = Math.max(Math.abs(br - ar), Math.abs(bc - ac));
      if (!(ar === br || ac === bc || Math.abs(br - ar) === Math.abs(bc - ac))) return null;
      var out = [];
      for (var k = 0; k <= len; k++) out.push((ar + dr * k) * n + (ac + dc * k));
      return out;
    }

    grid.addEventListener("pointerdown", function (e) {
      if (done) return;
      var i = cellAt(e.clientX, e.clientY);
      if (i === null) return;
      e.preventDefault();
      dragging = true; start = i;
      try { grid.setPointerCapture(e.pointerId); } catch (err) {}
      highlight(pending !== null ? line(pending, i) || [i] : [i]);
    });
    grid.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var i = cellAt(e.clientX, e.clientY);
      if (i === null) return;
      highlight(line(start, i) || [start]);
    });
    grid.addEventListener("pointerup", function (e) {
      if (!dragging) return;
      dragging = false;
      var i = cellAt(e.clientX, e.clientY);
      if (i === null) i = start;
      if (i !== start) { pending = null; tryWord(start, i); }
      else tapCell(i);
    });
    grid.addEventListener("pointercancel", function () { dragging = false; highlight([]); });

    function tapCell(i) {
      if (done) return;
      if (pending === null) { pending = i; highlight([i]); setMessage("Now tap the last letter of the word.", ""); return; }
      if (pending === i) { pending = null; highlight([]); setMessage("", ""); return; }
      var a = pending; pending = null;
      tryWord(a, i);
    }

    function tryWord(a, b) {
      var cells = line(a, b);
      highlight([]);
      if (!cells) { setMessage("Words go in a straight line. Try again.", "bad"); return; }
      var key = cells.join(","), rev = cells.slice().reverse().join(",");
      var hit = puzzle.words.filter(function (w) { return !w.found && (w.cells.join(",") === key || w.cells.join(",") === rev); })[0];
      if (!hit) {
        var already = puzzle.words.some(function (w) { return w.found && (w.cells.join(",") === key || w.cells.join(",") === rev); });
        setMessage(already ? "You already found that one." : "That's not one of the words. Keep looking!", "bad");
        return;
      }
      hit.found = true;
      foundCount++;
      if (foundCount === puzzle.words.length) {
        done = true;
        setMessage("You found all " + puzzle.words.length + " words!", "good");
        levels.mastery.result(true);
      } else {
        setMessage("You found " + hit.word + "! " + (puzzle.words.length - foundCount) + " to go.", "good");
      }
      draw();
    }

    function hint() {
      if (done || hintsLeft < 1) return;
      var left = puzzle.words.filter(function (w) { return !w.found; });
      var w = PuzzleLab.pick(left);
      hintsLeft--;
      draw();
      var cell = cellEls[w.cells[0]];
      cell.classList.add("hint");
      setMessage("Look at the flashing letter. " + w.word + " starts there.", "");
      setTimeout(function () { cell.classList.remove("hint"); }, 3000);
    }

    function giveUp() {
      if (done) return;
      if (!window.confirm("Show where all the words are? This puzzle won't count as a win.")) return;
      done = true;
      puzzle.words.forEach(function (w) { if (!w.found) w.shown = true; });
      setMessage("Here they are. Try a new puzzle!", "");
      levels.mastery.result(false);
      draw();
    }

    function highlight(list) {
      cellEls.forEach(function (c, i) { c.classList.toggle("picking", list.indexOf(i) !== -1); });
    }

    function draw() {
      var colorOf = {};
      puzzle.words.forEach(function (w, wi) {
        if (w.found || w.shown) w.cells.forEach(function (i) { colorOf[i] = w.found ? "found g" + (wi % 4) : "shown"; });
      });
      cellEls.forEach(function (c, i) { c.className = "ws-cell" + (colorOf[i] ? " " + colorOf[i] : ""); });
      wordList.innerHTML = "";
      puzzle.words.forEach(function (w) {
        wordList.appendChild(el("li", { class: w.found ? "found" : w.shown ? "shown" : "", text: w.word }, [
          w.found ? el("span", { class: "sr-only", text: " (found)" }) : null
        ]));
      });
      hintBtn.hidden = !rules.hints;
      hintBtn.textContent = "Hint (" + hintsLeft + " left)";
      hintBtn.disabled = done || hintsLeft < 1;
      showBtn.disabled = done;
    }

    function setMessage(text, kind) {
      message.textContent = text;
      message.className = "message" + (kind ? " " + kind : "");
    }

    function fit() {
      if (!grid.isConnected || !puzzle) return;
      var w = grid.parentNode.clientWidth || 300;
      var top = grid.getBoundingClientRect().top + window.scrollY;
      var size = Math.floor(Math.min(w / puzzle.n, Math.max((window.innerHeight - top - 20) / puzzle.n, 36))) - 2;
      size = Math.max(Math.min(34, Math.floor(w / puzzle.n) - 2), Math.min(50, size));
      grid.style.setProperty("--ws-cell", size + "px");
      grid.style.fontSize = Math.round(size * 0.55) + "px";
    }
    window.addEventListener("resize", fit);

    setupLevel();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { puzzle: puzzle }; };
    return function () { window.removeEventListener("resize", fit); };
  }

  PuzzleLab.registerGame({
    id: "word-search",
    esl: true,
    tagline: "Find the hidden words",
    settingsKey: "wordSearch",
    defaultLevel: "easy",
    title: "Word Search",
    description: "Find the hidden words in a grid of letters.",
    accent: 4,
    mount: mount
  });

  PuzzleLab._wordSearch = { generate: generate, RULES: RULES, countIn: countIn };
})();

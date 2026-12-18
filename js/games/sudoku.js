// Sudoku: fill the grid so every row, column and box has each number once.
//   Easy:         4 by 4 (boxes 2 by 2), numbers 1 to 4
//   Medium:       6 by 6 (boxes 2 by 3), numbers 1 to 6
//   Intermediate: 9 by 9, many numbers given
//   Challenge:    9 by 9, few numbers given
//   Expert:       16 by 16 (boxes 4 by 4) or 18 by 18 (boxes 3 by 6), numbers 1 to 16 or 18
// A new puzzle is made every time, and each one has exactly one answer.
// Notes mode lets students pencil in small possible numbers.
(function () {
  var el = PuzzleLab.el;

  // box: [rows, columns] of one box. givens: how many numbers to leave (the
  // fewest; more stay if removing one would allow a second answer). ms: time limit.
  var SIZES = {
    4:  { box: [2, 2], givens: 6,   ms: 200 },
    6:  { box: [2, 3], givens: 13,  ms: 300 },
    9:  { box: [3, 3], givens: 36,  ms: 800 },
    9.5:{ box: [3, 3], givens: 24,  ms: 1200 },
    16: { box: [4, 4], givens: 120, ms: 2500 },
    18: { box: [3, 6], givens: 160, ms: 3000 }
  };
  var LEVEL_SIZE = { easy: 4, medium: 6, intermediate: 9, challenge: 9.5 };

  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  // ---------- Making puzzles ----------

  // A full answer grid: a pattern that always works, then shuffled
  // (bands, rows inside bands, stacks, columns inside stacks, and the numbers).
  function makeSolution(bh, bw) {
    var n = bh * bw, shuffle = PuzzleLab.shuffle;
    var rows = [].concat.apply([], shuffle(range(bw)).map(function (b) { return shuffle(range(bh)).map(function (r) { return b * bh + r; }); }));
    var cols = [].concat.apply([], shuffle(range(bh)).map(function (s) { return shuffle(range(bw)).map(function (c) { return s * bw + c; }); }));
    var nums = shuffle(range(n)).map(function (x) { return x + 1; });
    var out = [];
    rows.forEach(function (r) {
      cols.forEach(function (c) { out.push(nums[(bw * (r % bh) + Math.floor(r / bh) + c) % n]); });
    });
    return out;
  }

  // Which row, column and box each square belongs to.
  function layout(bh, bw) {
    var n = bh * bw, L = { n: n, bh: bh, bw: bw, row: [], col: [], box: [], peers: [] };
    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n;
      L.row.push(r); L.col.push(c);
      L.box.push(Math.floor(r / bh) * bh + Math.floor(c / bw));
    }
    for (var a = 0; a < n * n; a++) {
      var p = [];
      for (var b = 0; b < n * n; b++) if (a !== b && (L.row[a] === L.row[b] || L.col[a] === L.col[b] || L.box[a] === L.box[b])) p.push(b);
      L.peers.push(p);
    }
    return L;
  }

  // Counts answers, stopping at 2. Returns 2 (meaning "not sure") if it runs too long.
  function countSolutions(L, grid, nodeLimit) {
    var n = L.n, full = (1 << n) - 1, g = grid.slice();
    var rowM = new Array(n).fill(0), colM = new Array(n).fill(0), boxM = new Array(n).fill(0);
    for (var i = 0; i < n * n; i++) if (g[i]) {
      var bit = 1 << (g[i] - 1);
      rowM[L.row[i]] |= bit; colM[L.col[i]] |= bit; boxM[L.box[i]] |= bit;
    }
    var count = 0, nodes = 0;
    function bits(x) { var c = 0; while (x) { x &= x - 1; c++; } return c; }
    function solve() {
      if (++nodes > nodeLimit) { count = 2; return; }
      var best = -1, bestMask = 0, bestCount = 99;
      for (var i = 0; i < n * n; i++) if (!g[i]) {
        var m = full & ~(rowM[L.row[i]] | colM[L.col[i]] | boxM[L.box[i]]);
        var k = bits(m);
        if (k < bestCount) { best = i; bestMask = m; bestCount = k; if (k <= 1) break; }
      }
      if (best === -1) { count++; return; }
      if (!bestCount) return;
      var r = L.row[best], c = L.col[best], b = L.box[best];
      for (var v = 0; v < n && count < 2; v++) {
        var bit = 1 << v;
        if (!(bestMask & bit)) continue;
        g[best] = v + 1; rowM[r] |= bit; colM[c] |= bit; boxM[b] |= bit;
        solve();
        g[best] = 0; rowM[r] &= ~bit; colM[c] &= ~bit; boxM[b] &= ~bit;
      }
    }
    solve();
    return count;
  }

  function generate(sizeKey) {
    var cfg = SIZES[sizeKey], bh = cfg.box[0], bw = cfg.box[1], L = layout(bh, bw), n = L.n;
    var solution = makeSolution(bh, bw), givens = solution.slice(), filled = n * n;
    var start = Date.now(), limit = n <= 9 ? 200000 : 20000;
    PuzzleLab.shuffle(range(n * n)).some(function (i) {
      if (filled <= cfg.givens || Date.now() - start > cfg.ms) return true;
      var keep = givens[i];
      givens[i] = 0;
      if (countSolutions(L, givens, limit) === 1) filled--;
      else givens[i] = keep;
      return false;
    });
    return { L: L, n: n, solution: solution, givens: givens };
  }

  // ---------- Playing ----------

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, expertSize = 16;
    var puzzle, entries, notes, selected, solved, missed, notesOn = false, lastKey = { cell: -1, time: 0, digit: 0 };

    root.appendChild(el("p", { class: "how-to", text: "Fill every square so each row, each column and each box (thick lines) has each number only once." }));
    var levels = PuzzleLab.levelPicker("sudoku", levelInfo, function (lv) { level = lv; sizeRow.hidden = lv !== "expert"; newGame(); });
    root.appendChild(levels);

    var sizeBtns = {};
    var sizeRow = el("div", { class: "button-row sd-sizes", role: "group", "aria-label": "Grid size", hidden: level !== "expert" });
    [16, 18].forEach(function (s) {
      sizeBtns[s] = el("button", { type: "button", class: "btn", "aria-pressed": s === expertSize ? "true" : "false", text: s + " by " + s, onclick: function () {
        if (expertSize === s) return;
        expertSize = s;
        Object.keys(sizeBtns).forEach(function (k) { sizeBtns[k].setAttribute("aria-pressed", String(+k === s)); });
        newGame();
      } });
      sizeRow.appendChild(sizeBtns[s]);
    });
    root.appendChild(sizeRow);

    var ruleNote = el("p", { class: "how-to sd-rule" });
    root.appendChild(ruleNote);
    var board = el("div", { class: "sd-board", role: "grid", "aria-label": "Sudoku grid", tabindex: "0" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var pad = el("div", { class: "sd-pad" });
    var notesBtn = el("button", { type: "button", class: "btn sd-notes", "aria-pressed": "false", text: "✏️ Notes: off", onclick: function () {
      notesOn = !notesOn;
      notesBtn.setAttribute("aria-pressed", String(notesOn));
      notesBtn.textContent = "✏️ Notes: " + (notesOn ? "on" : "off");
      board.classList.toggle("notes-mode", notesOn);
    } });
    var side = el("div", { class: "sd-side" }, [
      el("div", { class: "button-row sd-tools" }, [notesBtn]),
      pad, message,
      el("div", { class: "button-row" }, [
        el("button", { type: "button", class: "btn", text: "Check", onclick: check }),
        el("button", { type: "button", class: "btn", text: "Hint", onclick: hint }),
        el("button", { type: "button", class: "btn", text: "Clear", onclick: function () {
          if (!puzzle) return;
          entries = puzzle.givens.slice(); notes = entries.map(function () { return {}; }); solved = false; say("", ""); draw();
        } }),
        PuzzleLab.presenting() ? el("button", { type: "button", class: "btn", text: "Show answer", onclick: function () {
          entries = puzzle.solution.slice(); solved = true; say("Here is the answer.", ""); draw();
        } }) : null,
        el("button", { type: "button", class: "btn btn-primary", text: "New puzzle", onclick: function () {
          var started = puzzle && entries.some(function (x, i) { return x && !puzzle.givens[i]; });
          if (!solved && started) levels.mastery.result(false);
          newGame();
        } })
      ])
    ]);
    root.appendChild(el("div", { class: "sd-layout" }, [el("div", { class: "sd-board-wrap" }, [board]), side]));

    function say(text, kind) { message.textContent = text; message.className = "message" + (kind ? " " + kind : ""); }
    function sizeKey() { return level === "expert" ? expertSize : LEVEL_SIZE[level]; }

    function newGame() {
      puzzle = null;
      board.innerHTML = "";
      say(sizeKey() >= 16 ? "Making a big puzzle. This takes a few seconds..." : "", "");
      setTimeout(function () {
        puzzle = generate(sizeKey());
        var n = puzzle.n;
        entries = puzzle.givens.slice();
        notes = entries.map(function () { return {}; });
        selected = puzzle.givens.indexOf(0);
        solved = false; missed = false;
        ruleNote.textContent = "Use the numbers 1 to " + n + ". Each box is " + puzzle.L.bh + " rows by " + puzzle.L.bw + " columns.";
        board.className = "sd-board size-" + n + (notesOn ? " notes-mode" : "");
        board.style.gridTemplateColumns = "repeat(" + n + ", var(--sd-cell))";
        pad.innerHTML = "";
        pad.className = "sd-pad size-" + n;
        for (var v = 1; v <= n; v++) (function (v) {
          pad.appendChild(el("button", { type: "button", class: "btn", "data-v": String(v), text: String(v), onclick: function () { enter(v); } }));
        })(v);
        pad.appendChild(el("button", { type: "button", class: "btn sd-erase", text: "Erase", onclick: function () { enter(0); } }));
        say(n >= 16 ? "Tip: turn on Notes to write small possible numbers in a square." : "", "");
        build();
        draw();
      }, 30);
    }

    var cells = [];
    function build() {
      var n = puzzle.n, L = puzzle.L;
      cells = [];
      for (var i = 0; i < n * n; i++) (function (i) {
        var r = L.row[i], c = L.col[i];
        var cls = "sd-cell";
        if ((c + 1) % L.bw === 0 && c < n - 1) cls += " box-right";
        if ((r + 1) % L.bh === 0 && r < n - 1) cls += " box-bottom";
        var cell = el("div", { class: cls, role: "gridcell", "data-i": String(i), onclick: function () { selected = i; board.focus({ preventScroll: true }); draw(); } });
        cells.push(cell);
        board.appendChild(cell);
      })(i);
    }

    function draw() {
      if (!puzzle) return;
      var n = puzzle.n, L = puzzle.L, bad = conflicts();
      var selVal = selected >= 0 ? entries[selected] : 0;
      cells.forEach(function (cell, i) {
        var given = !!puzzle.givens[i];
        var cls = cell.className.replace(/ (given|selected|near|same|conflict|wrong|done)\b/g, "");
        if (given) cls += " given";
        if (i === selected) cls += " selected";
        else if (selected >= 0 && (L.row[i] === L.row[selected] || L.col[i] === L.col[selected] || L.box[i] === L.box[selected])) cls += " near";
        if (selVal && entries[i] === selVal && i !== selected) cls += " same";
        if (bad[i] && !given) cls += " conflict";
        if (solved) cls += " done";
        cell.className = cls;
        cell.innerHTML = "";
        if (entries[i]) {
          cell.textContent = String(entries[i]);
          cell.setAttribute("aria-label", "Row " + (L.row[i] + 1) + ", column " + (L.col[i] + 1) + ": " + entries[i] + (given ? ", given" : ""));
        } else {
          var keys = Object.keys(notes[i]).map(Number).sort(function (a, b) { return a - b; });
          if (keys.length) cell.appendChild(el("span", { class: "sd-mini", text: keys.join(" ") }));
          cell.setAttribute("aria-label", "Row " + (L.row[i] + 1) + ", column " + (L.col[i] + 1) + ": empty" + (keys.length ? ", notes " + keys.join(" ") : ""));
        }
      });
      // Gray out numbers that are used up.
      var used = {};
      entries.forEach(function (v) { if (v) used[v] = (used[v] || 0) + 1; });
      Array.prototype.forEach.call(pad.querySelectorAll("[data-v]"), function (b) { b.classList.toggle("used-up", used[+b.getAttribute("data-v")] === n); });
      board.classList.toggle("solved", solved);
    }

    function conflicts() {
      var bad = {}, L = puzzle.L;
      entries.forEach(function (v, i) {
        if (!v) return;
        L.peers[i].forEach(function (p) { if (entries[p] === v) { bad[i] = true; bad[p] = true; } });
      });
      return bad;
    }

    function enter(v) {
      if (!puzzle || solved || selected < 0 || puzzle.givens[selected]) return;
      if (notesOn && v) {
        if (entries[selected]) return;
        if (notes[selected][v]) delete notes[selected][v]; else notes[selected][v] = true;
        draw();
        return;
      }
      entries[selected] = v;
      notes[selected] = {};
      // A placed number removes that note from its row, column and box.
      if (v) puzzle.L.peers[selected].forEach(function (p) { delete notes[p][v]; });
      say("", "");
      draw();
      if (entries.every(function (x, i) { return x === puzzle.solution[i]; })) win();
    }

    function win() {
      solved = true;
      say("You solved it! Every row, column and box has each number once.", "good");
      levels.mastery.result(!missed);
      draw();
    }

    function check() {
      if (!puzzle || solved) return;
      var wrong = 0, empty = 0;
      entries.forEach(function (v, i) {
        if (!v) empty++;
        else if (v !== puzzle.solution[i]) { wrong++; cells[i].classList.add("wrong"); }
      });
      if (wrong) {
        missed = true;
        say("Not quite. " + (wrong === 1 ? "1 square is wrong. It is marked red." : wrong + " squares are wrong. They are marked red."), "bad");
        setTimeout(function () { cells.forEach(function (c) { c.classList.remove("wrong"); }); }, 2500);
      } else say("So far, so good! " + empty + (empty === 1 ? " square" : " squares") + " to go.", "good");
    }

    function hint() {
      if (!puzzle || solved) return;
      var i = selected >= 0 && !puzzle.givens[selected] && entries[selected] !== puzzle.solution[selected] ? selected : -1;
      if (i === -1) {
        var open = [];
        entries.forEach(function (v, k) { if (v !== puzzle.solution[k]) open.push(k); });
        if (!open.length) return;
        i = PuzzleLab.pick(open);
      }
      missed = true;
      selected = i;
      var keepNotes = notesOn; notesOn = false;
      enter(puzzle.solution[i]);
      notesOn = keepNotes;
      if (!solved) say("Here is one number to help.", "");
    }

    board.addEventListener("keydown", function (e) {
      if (!puzzle) return;
      var n = puzzle.n;
      var moves = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 };
      if (moves[e.key] !== undefined) {
        e.preventDefault();
        var next = (selected < 0 ? 0 : selected) + moves[e.key];
        if (next >= 0 && next < n * n && !(e.key === "ArrowLeft" && selected % n === 0) && !(e.key === "ArrowRight" && selected % n === n - 1)) { selected = next; draw(); }
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0" && n <= 9) { e.preventDefault(); enter(0); return; }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        var d = +e.key, now = Date.now();
        // Two-digit numbers on big grids: type 1 then 6 for 16.
        if (n > 9 && lastKey.cell === selected && lastKey.digit === 1 && now - lastKey.time < 1200 && !notesOn && 10 + d <= n) {
          lastKey.digit = 0;
          enter(10 + d);
          return;
        }
        lastKey = { cell: selected, time: now, digit: d };
        if (d >= 1 && d <= n) enter(d);
        return;
      }
      if (e.key === "n" || e.key === "N") { e.preventDefault(); notesBtn.click(); }
    });

    newGame();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return puzzle && { solution: puzzle.solution, givens: puzzle.givens, n: puzzle.n }; };
  }

  PuzzleLab.registerGame({
    id: "sudoku",
    title: "Sudoku",
    tagline: "Every row, column and box",
    description: "Fill the grid so every row, column and box has each number once. From 4 by 4 up to 18 by 18 for experts.",
    accent: 2,
    settingsKey: "sudoku",
    levels: ["easy", "medium", "intermediate", "challenge", "expert"],
    defaultLevel: "easy",
    demoLevel: "easy",
    mount: mount
  });

  // For testing in the browser console: PuzzleLab._sudoku.generate(9)
  PuzzleLab._sudoku = { generate: generate, countSolutions: countSolutions, layout: layout };
})();

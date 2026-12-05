// Number Logic: fill the grid so every row and column uses each number once.
// Easy:      4x4, some numbers already filled in.
// Medium:    4x4 with "cages" that use + and x (teacher can choose).
// Challenge: 6x6 with cages that use + - x / (teacher can choose which).
// A new puzzle is made every time, and each one has exactly one answer.
(function () {
  var el = PuzzleLab.el;

  var LEVELS = {
    easy:      { label: "Easy",      size: 4, cages: false, givens: 7 },
    medium:    { label: "Medium",    size: 4, cages: true,  sizes: [[1, 1], [2, 6], [3, 3]] },
    challenge: { label: "Challenge", size: 6, cages: true,  sizes: [[1, 1], [2, 10], [3, 7], [4, 2]] }
  };
  var SYMBOL = { "+": "+", "-": "−", "x": "×", "/": "÷" };

  function randInt(n) { return Math.floor(Math.random() * n); }

  function weighted(pairs) {
    var total = pairs.reduce(function (s, p) { return s + p[1]; }, 0), r = Math.random() * total;
    for (var i = 0; i < pairs.length; i++) { r -= pairs[i][1]; if (r < 0) return pairs[i][0]; }
    return pairs[pairs.length - 1][0];
  }

  // ---------- Making puzzles ----------

  function makeSolution(n) {
    var rows = PuzzleLab.shuffle(range(n)), cols = PuzzleLab.shuffle(range(n)), syms = PuzzleLab.shuffle(range(n));
    var g = [];
    for (var r = 0; r < n; r++) {
      g.push([]);
      for (var c = 0; c < n; c++) g[r].push(syms[(rows[r] + cols[c]) % n] + 1);
    }
    return g;
  }

  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  function cageValue(op, vals) {
    if (op === "+") return vals.reduce(function (a, b) { return a + b; }, 0);
    if (op === "x") return vals.reduce(function (a, b) { return a * b; }, 1);
    var hi = Math.max(vals[0], vals[1]), lo = Math.min(vals[0], vals[1]);
    if (op === "-") return hi - lo;
    if (op === "/") return hi % lo === 0 ? hi / lo : null;
    return null;
  }

  function makeCages(n, solution, cfg, ops) {
    var cageOf = new Array(n * n).fill(-1), cages = [];
    var order = PuzzleLab.shuffle(range(n * n));
    var maxSize = ops.indexOf("+") !== -1 || ops.indexOf("x") !== -1 ? 4 : 2;
    order.forEach(function (start) {
      if (cageOf[start] !== -1) return;
      var want = Math.min(weighted(cfg.sizes), maxSize);
      var cells = [start];
      cageOf[start] = cages.length;
      while (cells.length < want) {
        var options = [];
        cells.forEach(function (i) {
          neighbors(i, n).forEach(function (j) { if (cageOf[j] === -1 && options.indexOf(j) === -1) options.push(j); });
        });
        if (!options.length) break;
        var next = options[randInt(options.length)];
        cageOf[next] = cages.length;
        cells.push(next);
      }
      cages.push({ cells: cells });
    });

    // Pick an operation and target for each cage.
    var finalCages = [], finalCageOf = new Array(n * n).fill(-1);
    cages.forEach(function (cage) {
      var vals = cage.cells.map(function (i) { return solution[Math.floor(i / n)][i % n]; });
      var choices = [];
      if (cage.cells.length === 1) choices.push(["", 1]);
      else {
        ops.forEach(function (op) {
          if (cage.cells.length > 2 && (op === "-" || op === "/")) return;
          var v = cageValue(op, vals);
          if (v === null || v === 0) return;
          if (op === "x" && v > 200) return;
          choices.push([op, op === "/" ? 4 : op === "-" ? 2 : 2]);
        });
      }
      if (!choices.length) {
        // No allowed operation fits: break the cage into single filled-in cells.
        cage.cells.forEach(function (i) { finalCageOf[i] = finalCages.length; finalCages.push({ cells: [i], op: "", target: solution[Math.floor(i / n)][i % n] }); });
        return;
      }
      var op = weighted(choices);
      cage.cells.forEach(function (i) { finalCageOf[i] = finalCages.length; });
      finalCages.push({ cells: cage.cells, op: op, target: op ? cageValue(op, vals) : vals[0] });
    });
    return { cages: finalCages, cageOf: finalCageOf };
  }

  function neighbors(i, n) {
    var r = Math.floor(i / n), c = i % n, out = [];
    if (r > 0) out.push(i - n);
    if (r < n - 1) out.push(i + n);
    if (c > 0) out.push(i - 1);
    if (c < n - 1) out.push(i + 1);
    return out;
  }

  // Counts answers (stops at 2). Returns { count, other } where other is a
  // second answer if one exists. Gives up (count 2) if it takes too long.
  function countSolutions(n, givens, cages, cageOf) {
    var grid = givens.slice(), budget = 300000, count = 0, first = null, other = null;
    var rowUsed = new Array(n).fill(0), colUsed = new Array(n).fill(0);
    for (var i = 0; i < n * n; i++) {
      if (grid[i]) {
        var bit = 1 << grid[i];
        var r0 = Math.floor(i / n), c0 = i % n;
        if (rowUsed[r0] & bit || colUsed[c0] & bit) return { count: 0 };
        rowUsed[r0] |= bit; colUsed[c0] |= bit;
      }
    }

    function cageOk(ci) {
      var cage = cages[ci];
      if (!cage.op) return true;
      var vals = [], empty = 0;
      cage.cells.forEach(function (j) { if (grid[j]) vals.push(grid[j]); else empty++; });
      if (empty === 0) return cageValue(cage.op, vals) === cage.target;
      if (cage.op === "+") {
        var s = vals.reduce(function (a, b) { return a + b; }, 0);
        return s + empty <= cage.target && s + empty * n >= cage.target;
      }
      if (cage.op === "x") {
        var p = vals.reduce(function (a, b) { return a * b; }, 1);
        return cage.target % p === 0;
      }
      return true;
    }

    function candidates(i) {
      var r = Math.floor(i / n), c = i % n, list = [];
      var used = rowUsed[r] | colUsed[c];
      for (var v = 1; v <= n; v++) {
        if (used & (1 << v)) continue;
        if (cages) {
          grid[i] = v;
          var ok = cageOk(cageOf[i]);
          grid[i] = 0;
          if (!ok) continue;
        }
        list.push(v);
      }
      return list;
    }

    function search() {
      if (--budget < 0) { count = 2; return; }
      var best = -1, bestList = null;
      for (var i = 0; i < n * n; i++) {
        if (grid[i]) continue;
        var list = candidates(i);
        if (!list.length) return;
        if (!bestList || list.length < bestList.length) { best = i; bestList = list; if (list.length === 1) break; }
      }
      if (best === -1) {
        count++;
        if (count === 1) first = grid.slice(); else other = grid.slice();
        return;
      }
      var r = Math.floor(best / n), c = best % n;
      for (var k = 0; k < bestList.length && count < 2; k++) {
        var v = bestList[k], bit = 1 << v;
        grid[best] = v; rowUsed[r] |= bit; colUsed[c] |= bit;
        search();
        grid[best] = 0; rowUsed[r] &= ~bit; colUsed[c] &= ~bit;
      }
    }
    search();
    return { count: count, first: first, other: other };
  }

  function generate(levelKey, packOps) {
    var cfg = LEVELS[levelKey], n = cfg.size;
    var solution = makeSolution(n);
    var flat = [].concat.apply([], solution);

    if (!cfg.cages) {
      var givens = flat.slice(), filled = n * n;
      PuzzleLab.shuffle(range(n * n)).forEach(function (i) {
        if (filled <= cfg.givens) return;
        var keep = givens[i];
        givens[i] = 0;
        if (countSolutions(n, givens, null, null).count === 1) filled--;
        else givens[i] = keep;
      });
      return { n: n, solution: flat, givens: givens, cages: null, cageOf: null };
    }

    var ops = cfg.ops || packOps;
    var made = null, best = null;
    for (var attempt = 0; attempt < 25; attempt++) {
      made = makeCages(n, solution, cfg, ops);
      var g = singleGivens(n, made);
      var res = countSolutions(n, g, made.cages, made.cageOf);
      if (res.count === 1) return { n: n, solution: flat, givens: g, cages: made.cages, cageOf: made.cageOf };
      if (!best) best = made;
    }
    // Rare: no one-answer cage layout found. Fill in cells until there is one answer.
    var givens2 = singleGivens(n, best);
    for (var tries = 0; tries < n * n; tries++) {
      var r2 = countSolutions(n, givens2, best.cages, best.cageOf);
      if (r2.count === 1) break;
      var diff = -1;
      if (r2.other) {
        for (var i = 0; i < n * n; i++) if (!givens2[i] && r2.other[i] !== flat[i]) { diff = i; break; }
      }
      if (diff === -1) { for (var j = 0; j < n * n; j++) if (!givens2[j]) { diff = j; break; } }
      if (diff === -1) break;
      givens2[diff] = flat[diff];
    }
    return { n: n, solution: flat, givens: givens2, cages: best.cages, cageOf: best.cageOf };
  }

  // Cages of one cell are just filled in.
  function singleGivens(n, made) {
    var g = new Array(n * n).fill(0);
    made.cages.forEach(function (cage) { if (cage.cells.length === 1) g[cage.cells[0]] = cage.target; });
    return g;
  }

  // ---------- Playing ----------

  function mount(root, pack, levelInfo) {
    var puzzle, entries, selectedCell, solvedFlag;
    var level = levelInfo.level;

    root.appendChild(el("p", { class: "how-to", text: "Fill every box so each row and each column has each number only once. In a cage (thick lines), the numbers must make the target." }));
    var levels = PuzzleLab.levelPicker("number-logic", levelInfo, function (lv) { level = lv; newGame(); });
    root.appendChild(levels);

    var ruleNote = el("p", { class: "how-to" });
    var board = el("div", { class: "nl-board", role: "grid", "aria-label": "Number grid" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var pad = el("div", { class: "nl-pad" });
    root.appendChild(ruleNote);
    var side = el("div", { class: "nl-side" });
    root.appendChild(el("div", { class: "nl-layout" }, [el("div", {}, [board]), side]));
    side.appendChild(pad);
    side.appendChild(message);
    side.appendChild(el("div", { class: "button-row" }, [
      el("button", { type: "button", class: "btn", text: "Check", onclick: check }),
      el("button", { type: "button", class: "btn", text: "Clear", onclick: function () { entries = puzzle.givens.slice(); solvedFlag = false; setMessage("", ""); draw(); } }),
      // Present mode (teacher at the board): a button to show the answer.
      PuzzleLab.presenting() ? el("button", { type: "button", class: "btn", text: "Show answer", onclick: function () {
        entries = puzzle.solution.slice(); solvedFlag = true; setMessage("Here is the answer.", ""); draw();
      } }) : null,
      el("button", { type: "button", class: "btn btn-primary", text: "New puzzle", onclick: function () {
        // Giving up on a started puzzle counts as a miss for mastery.
        var started = entries.some(function (x, i) { return x && !puzzle.givens[i]; });
        if (!solvedFlag && started) levels.mastery.result(false);
        newGame();
      } })
    ]));

    function newGame() {
      puzzle = generate(level, level === "medium" ? pack.numberLogic.mediumOperations : pack.numberLogic.challengeOperations);
      entries = puzzle.givens.slice();
      selectedCell = puzzle.givens.indexOf(0);
      solvedFlag = false;
      var n = puzzle.n;
      ruleNote.textContent = "Use the numbers 1 to " + n + "." + (puzzle.cages ? " Example: " + example(puzzle.cages) : "");
      board.style.gridTemplateColumns = "repeat(" + n + ", auto)";
      board.className = "nl-board size-" + n;
      pad.innerHTML = "";
      for (var v = 1; v <= n; v++) {
        (function (v) { pad.appendChild(el("button", { type: "button", class: "btn", text: String(v), onclick: function () { enter(v); } })); })(v);
      }
      pad.appendChild(el("button", { type: "button", class: "btn", text: "Erase", onclick: function () { enter(0); } }));
      setMessage("", "");
      draw();
    }

    // One example line that matches the operations in this puzzle.
    function example(cages) {
      var has = {};
      cages.forEach(function (c) { has[c.op] = true; });
      var parts = [];
      if (has["+"]) parts.push("a cage marked 7+ adds up to 7");
      if (has["x"]) parts.push("a cage marked 12× multiplies to 12");
      if (has["-"]) parts.push("2− means one number minus the other is 2");
      if (has["/"]) parts.push("2÷ means one number divided by the other is 2");
      if (!parts.length) return "";
      var first = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
      return [first].concat(parts.slice(1)).join("; ") + ".";
    }

    function setMessage(text, kind) {
      message.textContent = text;
      message.className = "message" + (kind ? " " + kind : "");
    }

    function conflicts() {
      var n = puzzle.n, bad = {};
      for (var a = 0; a < n * n; a++) {
        if (!entries[a]) continue;
        for (var b = a + 1; b < n * n; b++) {
          if (entries[b] !== entries[a]) continue;
          if (Math.floor(a / n) === Math.floor(b / n) || a % n === b % n) { bad[a] = true; bad[b] = true; }
        }
      }
      return bad;
    }

    function draw(wrong) {
      var n = puzzle.n, bad = conflicts();
      board.innerHTML = "";
      board.classList.toggle("solved", solvedFlag);
      for (var i = 0; i < n * n; i++) {
        (function (i) {
          var r = Math.floor(i / n), c = i % n;
          var cls = "nl-cell";
          var given = !!puzzle.givens[i];
          if (given) cls += " given";
          if (i === selectedCell && !given) cls += " selected";
          if (bad[i] && !given) cls += " conflict";
          if (wrong && wrong[i]) cls += " wrong";
          var label = null;
          if (puzzle.cages) {
            var me = puzzle.cageOf[i];
            if (r > 0 && puzzle.cageOf[i - n] !== me) cls += " cage-top";
            if (c > 0 && puzzle.cageOf[i - 1] !== me) cls += " cage-left";
            if (c < n - 1 && puzzle.cageOf[i + 1] !== me) cls += " cage-right";
            if (r < n - 1 && puzzle.cageOf[i + n] !== me) cls += " cage-bottom";
            var cage = puzzle.cages[me];
            // The label goes in the cage's top-left cell.
            if (cage.op && i === Math.min.apply(null, cage.cells)) {
              label = cage.target + SYMBOL[cage.op];
            }
          }
          var aria = "Row " + (r + 1) + ", column " + (c + 1) + ": " + (entries[i] || "empty") + (given ? " (given)" : "") + (label ? ", cage " + label : "");
          var cell = el("button", {
            type: "button", class: cls, role: "gridcell", "aria-label": aria,
            onclick: function () { if (!given) { selectedCell = i; draw(); } }
          }, [label ? el("span", { class: "nl-cage-label", text: label }) : null, entries[i] ? String(entries[i]) : ""]);
          board.appendChild(cell);
        })(i);
      }
    }

    function enter(v) {
      if (selectedCell < 0 || puzzle.givens[selectedCell] || solvedFlag) return;
      entries[selectedCell] = v;
      if (entries.indexOf(0) === -1) {
        var right = entries.every(function (x, i) { return x === puzzle.solution[i]; });
        if (right) { solvedFlag = true; setMessage("You solved it! Great logic!", "good"); levels.mastery.result(true); }
        else setMessage("The grid is full, but something is not right. Press Check.", "bad");
      } else setMessage("", "");
      draw();
    }

    function check() {
      var wrong = {}, count = 0;
      entries.forEach(function (x, i) { if (x && x !== puzzle.solution[i]) { wrong[i] = true; count++; } });
      if (count === 0) setMessage(entries.indexOf(0) === -1 ? "You solved it! Great logic!" : "Everything so far is correct. Keep going!", "good");
      else setMessage(count === 1 ? "1 box is not right yet. It is marked." : count + " boxes are not right yet. They are marked.", "bad");
      draw(wrong);
    }

    function move(dr, dc) {
      var n = puzzle.n, r = Math.floor(selectedCell / n), c = selectedCell % n;
      for (var step = 0; step < n; step++) {
        r = (r + dr + n) % n; c = (c + dc + n) % n;
        if (!puzzle.givens[r * n + c]) { selectedCell = r * n + c; break; }
      }
      draw();
    }

    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      var n = puzzle.n;
      if (/^[1-9]$/.test(e.key) && Number(e.key) <= n) { e.preventDefault(); enter(Number(e.key)); }
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") { e.preventDefault(); enter(0); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1, 0); }
      else if (e.key === "ArrowDown") { e.preventDefault(); move(1, 0); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); move(0, -1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); move(0, 1); }
    }
    document.addEventListener("keydown", onKey);

    newGame();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { solution: puzzle.solution, givens: puzzle.givens, n: puzzle.n }; };
    return function () { document.removeEventListener("keydown", onKey); };
  }

  PuzzleLab.registerGame({
    id: "number-logic",
    tagline: "Number-grid puzzles",
    settingsKey: "numberLogic",
    defaultLevel: "easy",
    title: "Number Logic",
    description: "Fill the number grid with no repeats. Three levels: Easy, Medium, and Challenge.",
    accent: 3,
    mount: mount
  });

  // For testing in the browser console: PuzzleLab._numberLogic.generate("challenge", ["+","-","x","/"])
  PuzzleLab._numberLogic = { generate: generate, countSolutions: countSolutions };
})();

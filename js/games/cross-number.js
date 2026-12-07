// Cross-Number: like a crossword, but every answer is a number and every clue
// is a math problem. Where answers cross, they share a digit, so students can
// check their own work. A new puzzle is made every time. Each clue has exactly
// one answer, so each puzzle has exactly one answer.
//
// Levels (operations can be changed in the pack: "crossNumber"):
//   Easy      - 2-digit answers, + and - by default, 3 reveals.
//   Medium    - 2 and 3-digit answers, + and x (times tables to 12), 2 reveals.
//   Challenge - 3 and 4-digit answers, + - x /, no reveals, Check only counts.
(function () {
  var el = PuzzleLab.el;
  var LEVELS = {
    easy:      { slots: 6,  lengths: [2],       maxSize: 7, table: 10, minus: 30,  divide: 5,  reveals: 3, check: "mark" },
    medium:    { slots: 8,  lengths: [2, 2, 3], maxSize: 8, table: 12, minus: 60,  divide: 9,  reveals: 2, check: "mark" },
    challenge: { slots: 10, lengths: [3, 3, 4], maxSize: 9, table: 12, minus: 400, divide: 12, reveals: 0, check: "count" }
  };
  var SYMBOL = { "+": "+", "-": "−", "x": "×", "/": "÷" };

  function randInt(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }

  // Times-table answers (both factors from 2 to the table size), by digit count.
  function products(table, len) {
    var seen = {}, out = [];
    for (var a = 2; a <= table; a++) for (var b = a; b <= table; b++) {
      var p = a * b;
      if (String(p).length === len && !seen[p]) { seen[p] = true; out.push(p); }
    }
    return out;
  }

  function fitsPattern(num, pattern) {
    var s = String(num);
    if (s.length !== pattern.length) return false;
    for (var i = 0; i < s.length; i++) if (pattern[i] !== null && pattern[i] !== s[i]) return false;
    return true;
  }

  // Write a clue for the number n. Tries the preferred operation first.
  // Returns null if none of the allowed operations can make n.
  // loose = allow one factor bigger than the times table (used only on retries).
  function makeClue(n, ops, cfg, prefer, loose) {
    var tries = [prefer].concat(PuzzleLab.shuffle(ops));
    for (var t = 0; t < tries.length; t++) {
      var op = tries[t];
      if (op === "+" && n >= 2) {
        var a = randInt(Math.max(1, Math.floor(n * 0.15)), n - 1);
        return a + " + " + (n - a);
      }
      if (op === "-") {
        var cap = cfg.minus;
        if (cfg === LEVELS.easy) cap = Math.min(cap, 99 - n);
        if (cap >= 1) { var b = randInt(Math.min(cap, cfg === LEVELS.easy ? 2 : 5), cap); return (n + b) + " " + SYMBOL["-"] + " " + b; }
      }
      if (op === "x") {
        var pairs = [];
        for (var f = 2; f <= cfg.table; f++) {
          if (n % f) continue;
          var g = n / f;
          if (g < 2) continue;
          if (cfg !== LEVELS.challenge && g > cfg.table && !loose) continue;
          pairs.push([f, g]);
        }
        if (pairs.length) {
          // Prefer factors other than 2 when there are any.
          var nice = pairs.filter(function (p) { return p[0] > 2 && p[1] > 2; });
          var pr = PuzzleLab.pick(nice.length ? nice : pairs);
          if (Math.random() < 0.5) pr = [pr[1], pr[0]];
          return pr[0] + " " + SYMBOL.x + " " + pr[1];
        }
      }
      if (op === "/") {
        var d = randInt(2, cfg.divide);
        return (n * d) + " " + SYMBOL["/"] + " " + d;
      }
    }
    return null;
  }

  function generate(levelKey, ops) {
    // Try hard to stay inside the times tables before allowing a bigger factor.
    for (var attempt = 0; attempt < 400; attempt++) {
      var made = tryGenerate(levelKey, ops, attempt >= 380);
      if (made) return made;
    }
    return tryGenerate(levelKey, ops.concat(["+"]), true);
  }

  function tryGenerate(levelKey, ops, loose) {
    var cfg = LEVELS[levelKey], failed = false;
    // Multiplying only (Easy/Medium): times-table answers are almost all 2 digits.
    var lenChoices = cfg !== LEVELS.challenge && ops.length === 1 && ops[0] === "x" ? [2] : cfg.lengths;
    var lengths = [];
    for (var i = 0; i < cfg.slots; i++) lengths.push(PuzzleLab.pick(lenChoices));
    var layout = GridLayout.build(lengths.map(function (n) { return new Array(n + 1).join("?"); }), { maxSize: cfg.maxSize, tries: 30 });

    // Squares that start a number can't be 0.
    var lead = {};
    layout.entries.forEach(function (e) { lead[e.row + "," + e.col] = true; });
    var digit = {};
    var clues = [];

    layout.entries.forEach(function (e) {
      var keys = [];
      for (var k = 0; k < e.length; k++) keys.push((e.row + (e.dir === "down" ? k : 0)) + "," + (e.col + (e.dir === "across" ? k : 0)));
      var pattern = keys.map(function (kk) { return digit[kk] || null; });
      var prefer = PuzzleLab.pick(ops);
      var n = null;
      if (prefer === "x" && cfg !== LEVELS.challenge) {
        var cands = products(cfg.table, e.length).filter(function (p) {
          var s = String(p);
          return fitsPattern(p, pattern) && keys.every(function (kk, j) { return !(lead[kk] && s[j] === "0"); });
        });
        if (cands.length) n = PuzzleLab.pick(cands);
      }
      if (n === null) {
        var s = "";
        keys.forEach(function (kk, j) {
          if (pattern[j] !== null) s += pattern[j];
          else s += String(randInt(lead[kk] ? 1 : 0, 9));
        });
        n = Number(s);
      }
      String(n).split("").forEach(function (ch, j) { digit[keys[j]] = ch; });
      var clue = makeClue(n, ops, cfg, prefer, loose);
      if (clue === null) failed = true;
      clues.push(clue);
    });
    if (failed) return null;

    Object.keys(layout.cells).forEach(function (kk) { layout.cells[kk].ch = digit[kk]; });
    return { layout: layout, clues: clues };
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, board = null;

    root.appendChild(el("p", { class: "how-to", text: "Solve each math clue and type the answer, one digit per square. Where answers cross, they share a digit." }));
    var levels = PuzzleLab.levelPicker("cross-number", levelInfo, function (lv) { level = lv; newGame(); });
    root.appendChild(levels);
    var opsNote = el("p", { class: "how-to" });
    var holder = el("div");
    root.appendChild(opsNote);
    root.appendChild(holder);

    function newGame() {
      var ops = pack.crossNumber[level + "Operations"];
      var made = generate(level, ops);
      opsNote.textContent = "This level uses: " + ops.map(function (o) { return SYMBOL[o]; }).join("  ") + ". Work it out on paper if it helps!";
      if (board) board.destroy();
      holder.innerHTML = "";
      board = GridPlay.create({
        layout: made.layout,
        clues: made.clues,
        keys: "digits",
        checkMode: LEVELS[level].check,
        reveals: LEVELS[level].reveals,
        extraButtons: [el("button", { type: "button", class: "btn btn-primary", text: "New puzzle", onclick: function () {
          if (board.started()) levels.mastery.result(false);
          newGame();
        } })],
        onWin: function () { levels.mastery.result(true); },
        onGiveUp: function () { levels.mastery.result(false); }
      });
      holder.appendChild(board.node);
    }

    newGame();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { board: board }; };
    return function () { if (board) board.destroy(); };
  }

  PuzzleLab.registerGame({
    id: "cross-number",
    tagline: "A crossword with math clues",
    settingsKey: "crossNumber",
    defaultLevel: "easy",
    title: "Cross-Number",
    description: "A crossword with numbers. Solve the math clues and fill in the digits.",
    accent: 3,
    mount: mount
  });

  // For testing in the browser console.
  PuzzleLab._crossNumber = { generate: generate, LEVELS: LEVELS };
})();

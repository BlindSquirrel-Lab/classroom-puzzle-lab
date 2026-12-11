// Missing Digit Detective: a finished multiplication or division problem with some
// digits hidden. Students use number sense to find them (2_4 × 1_ = 3,_44).
// Every puzzle has exactly one answer (checked when it is made).
//   Easy      - 2-digit × 1-digit, 2 hidden digits
//   Medium    - 2-digit × 2-digit or 3-digit × 1-digit, 3 hidden digits
//   Challenge - 3-digit × 2-digit, 4-digit × 1-digit, or division (4-digit ÷ 1-digit), 3 or 4 hidden digits
// "Hint" fills in one digit. A round is 6 puzzles; a puzzle counts as clean with at
// most 1 wrong check and no hint or "Show me". 4 clean puzzles wins.
(function () {
  var el = PuzzleLab.el, K = window.MathKit;
  var ROUND = 6, WIN = 4;

  // nums: [a, b, c] meaning a × b = c (or a ÷ b = c). hidden: list of [number index, digit index].
  function solutions(op, strs, hidden, limit) {
    var count = 0, first = null;
    var work = strs.map(function (s) { return s.split(""); });
    function test() {
      var n = work.map(function (w) { return w.join(""); });
      for (var i = 0; i < 3; i++) if (n[i].length > 1 && n[i][0] === "0") return false;
      var a = Number(n[0]), b = Number(n[1]), c = Number(n[2]);
      return op === "×" ? a * b === c : (b !== 0 && b * c === a);
    }
    function go(k) {
      if (count >= limit) return;
      if (k === hidden.length) { if (test()) { count++; if (!first) first = work.map(function (w) { return w.join(""); }); } return; }
      var h = hidden[k];
      for (var d = 0; d <= 9; d++) { work[h[0]][h[1]] = String(d); go(k + 1); }
    }
    go(0);
    return { count: count, first: first };
  }

  function makeProblem(level) {
    for (var tries = 0; tries < 400; tries++) {
      var op = "×", a, b, blanks;
      if (level === "easy") { a = K.digits(2); b = K.rand(2, 9); blanks = 2; }
      else if (level === "medium") {
        if (Math.random() < 0.5) { a = K.digits(2); b = K.rand(11, 99); } else { a = K.digits(3); b = K.rand(2, 9); }
        blanks = 3;
      } else {
        var kind = K.rand(0, 2);
        if (kind === 0) { a = K.digits(3); b = K.rand(11, 99); }
        else if (kind === 1) { a = K.digits(4); b = K.rand(2, 9); }
        else { op = "÷"; b = K.rand(3, 9); var q = K.rand(112, 1999); a = b * q; if (a > 9999) continue; }
        blanks = K.rand(3, 4);
      }
      var c = op === "×" ? a * b : a / b;
      var strs = [String(a), String(b), String(c)];
      // Pick hidden digits from all three numbers, at most 2 in one number (never a whole 1-digit number).
      var spots = [];
      strs.forEach(function (s, i) { for (var j = 0; j < s.length; j++) if (s.length > 1) spots.push([i, j]); });
      spots = PuzzleLab.shuffle(spots);
      var hidden = [], per = [0, 0, 0];
      for (var k = 0; k < spots.length && hidden.length < blanks; k++) {
        var sp = spots[k];
        if (per[sp[0]] >= 2) continue;
        per[sp[0]]++; hidden.push(sp);
      }
      if (hidden.length < blanks) continue;
      if (per.filter(function (x) { return x > 0; }).length < 2) continue; // spread the clues out
      if (solutions(op, strs, hidden, 2).count !== 1) continue;
      return { op: op, strs: strs, hidden: hidden };
    }
    return { op: "×", strs: ["24", "3", "72"], hidden: [[0, 1], [2, 0]] };
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, problems, index, clean, misses, used, solved, boxes;
    root.appendChild(el("p", { class: "how-to", text: "Some digits are hiding. Type one digit in each box so the math is true. Start with the ones place!" }));
    var levels = PuzzleLab.levelPicker("missing-digit", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "mk-progress", "aria-live": "polite" });
    var board = el("div", { class: "md-board", role: "group", "aria-label": "The puzzle" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    var hintBtn = el("button", { type: "button", class: "btn", text: "Hint", onclick: hint });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show me", onclick: showMe });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next puzzle", hidden: true, onclick: next });
    root.appendChild(el("div", { class: "mk-card" }, [progress, board, message, el("div", { class: "button-row" }, [checkBtn, hintBtn, showBtn, nextBtn])]));

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function newRound() { problems = []; for (var i = 0; i < ROUND; i++) problems.push(makeProblem(level)); index = 0; clean = 0; show(); }
    function isHidden(p, i, j) { return p.hidden.some(function (h) { return h[0] === i && h[1] === j; }); }
    function digitCells(p, i) {
      var s = p.strs[i], out = [];
      for (var j = 0; j < s.length; j++) {
        if ((s.length - j) % 3 === 0 && j > 0) out.push(el("span", { class: "md-comma", text: "," }));
        if (isHidden(p, i, j)) {
          var input = el("input", { type: "text", inputmode: "numeric", maxlength: "1", autocomplete: "off", class: "md-box", "aria-label": "Missing digit " + (boxes.length + 1) });
          (function (input) {
            input.addEventListener("input", function () {
              input.value = input.value.replace(/\D/g, "").slice(-1); input.classList.remove("good", "bad");
              if (input.value) { var n = boxes[boxes.indexOf(boxes.filter(function (b) { return b.input === input; })[0]) + 1]; if (n) n.input.focus(); }
            });
            input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
          })(input);
          boxes.push({ input: input, at: [i, j] });
          out.push(input);
        } else out.push(el("span", { class: "md-digit", text: s[j] }));
      }
      return out;
    }
    function show() {
      var p = problems[index];
      misses = 0; used = false; solved = false; boxes = [];
      progress.textContent = "Puzzle " + (index + 1) + " of " + problems.length + " · Clean: " + clean;
      board.innerHTML = "";
      if (p.op === "×") {
        board.className = "md-board md-stack";
        board.appendChild(el("div", { class: "md-line" }, digitCells(p, 0)));
        board.appendChild(el("div", { class: "md-line" }, [el("span", { class: "md-op", text: "×" })].concat(digitCells(p, 1))));
        board.appendChild(el("div", { class: "md-rule" }));
        board.appendChild(el("div", { class: "md-line" }, digitCells(p, 2)));
      } else {
        board.className = "md-board md-row";
        board.appendChild(el("div", { class: "md-line" }, digitCells(p, 0).concat([el("span", { class: "md-op", text: "÷" })], digitCells(p, 1), [el("span", { class: "md-op", text: "=" })], digitCells(p, 2))));
      }
      checkBtn.hidden = false; hintBtn.hidden = false; showBtn.hidden = false; nextBtn.hidden = true;
      setMessage("");
      if (boxes[0]) boxes[0].input.focus({ preventScroll: true });
    }
    function answerDigit(b) { var p = problems[index]; return p.strs[b.at[0]][b.at[1]]; }
    function filled() {
      var p = problems[index], work = p.strs.map(function (s) { return s.split(""); });
      boxes.forEach(function (b) { work[b.at[0]][b.at[1]] = b.input.value; });
      return work.map(function (w) { return w.join(""); });
    }
    function check() {
      if (solved) return;
      if (boxes.some(function (b) { return b.input.value === ""; })) return setMessage("Fill in every box first.", "bad");
      var p = problems[index], n = filled(), a = Number(n[0]), b = Number(n[1]), c = Number(n[2]);
      var ok = n.every(function (s) { return s.length < 2 || s[0] !== "0"; }) && (p.op === "×" ? a * b === c : b * c === a);
      if (ok) { boxes.forEach(function (bx) { bx.input.classList.add("good"); }); return finish(true); }
      misses++;
      boxes.forEach(function (bx) { bx.input.classList.toggle("bad", bx.input.value !== answerDigit(bx)); });
      var lhs = p.op === "×" ? K.fmt(a) + " × " + K.fmt(b) + " = " + K.fmt(a * b) : K.fmt(c) + " × " + K.fmt(b) + " = " + K.fmt(b * c);
      setMessage("Not quite: " + lhs + ". The red boxes need another look.", "bad");
    }
    function hint() {
      if (solved) return;
      var open = boxes.filter(function (b) { return !b.input.disabled && b.input.value !== answerDigit(b); });
      if (!open.length) return check();
      used = true;
      var pickB = open[0];
      pickB.input.value = answerDigit(pickB); pickB.input.disabled = true; pickB.input.classList.remove("bad"); pickB.input.classList.add("good");
      setMessage("One digit filled in. You can do the rest!", "");
      if (boxes.every(function (b) { return b.input.value === answerDigit(b); })) finish(false);
    }
    function showMe() {
      if (solved) return;
      used = true;
      boxes.forEach(function (b) { b.input.value = answerDigit(b); b.input.classList.remove("bad"); b.input.classList.add("good"); });
      finish(false);
    }
    function finish(byStudent) {
      solved = true;
      var p = problems[index];
      if (byStudent && !used && misses <= 1) clean++;
      boxes.forEach(function (b) { b.input.disabled = true; });
      progress.textContent = "Puzzle " + (index + 1) + " of " + problems.length + " · Clean: " + clean;
      var eq = K.fmt(Number(p.strs[0])) + " " + p.op + " " + K.fmt(Number(p.strs[1])) + " = " + K.fmt(Number(p.strs[2]));
      setMessage((byStudent ? "Case closed! " : "Here it is: ") + eq, byStudent ? "good" : "");
      checkBtn.hidden = true; hintBtn.hidden = true; showBtn.hidden = true; nextBtn.hidden = false;
      nextBtn.textContent = index + 1 < problems.length ? "Next puzzle" : "See my score";
      nextBtn.focus({ preventScroll: true });
    }
    function next() {
      if (index >= problems.length) return newRound();
      index++;
      if (index < problems.length) return show();
      var won = clean >= WIN;
      levels.mastery.result(won);
      board.innerHTML = "";
      progress.textContent = "Round over";
      setMessage("You cracked " + clean + " of " + problems.length + " puzzles cleanly. " + (won ? "Great detective work!" : "Try another round."), won ? "good" : "");
      nextBtn.textContent = "New round";
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return problems[index]; };
  }

  PuzzleLab.registerGame({
    id: "missing-digit",
    settingsKey: "missingDigit",
    defaultLevel: "easy",
    title: "Missing Digit Detective",
    tagline: "Find the hidden digits",
    description: "A multiplication or division problem has digits missing. Use number sense to find each one.",
    accent: 2,
    mount: mount
  });

  window.MissingDigit = { makeProblem: makeProblem, solutions: solutions };
})();

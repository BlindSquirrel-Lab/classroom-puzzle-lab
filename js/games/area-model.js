// Area Model Builder: multiply big numbers with an area model. Each factor is split
// into its place values (234 = 200 + 30 + 4). Students fill in every box (a partial
// product), then add the boxes to get the answer.
//   Easy      - 2-digit × 1-digit (2 boxes)
//   Medium    - 2-digit × 2-digit (4 boxes)
//   Challenge - 3-digit × 2-digit (6 boxes)
//   Expert    - 4-digit × 2-digit, and a 0 can hide in the top number (8 boxes or fewer)
// A wrong box gets a hint ("Think 3 × 2 = 6, then put on 2 zeros"). A round is 5
// problems; a problem counts as clean with at most 1 wrong check and no "Show me".
// 4 clean problems wins.
(function () {
  var el = PuzzleLab.el, K = window.MathKit;
  var ROUND = 5, WIN = 4;
  var SIZES = { easy: [2, 1], medium: [2, 2], challenge: [3, 2], expert: [4, 2] };

  function makeProblem(level) {
    var s = SIZES[level] || SIZES.easy;
    var a = K.digits(s[0], level !== "expert"), b = K.digits(s[1], true);
    if (s[1] === 1 && b === 1) b = K.rand(2, 9);
    return { a: a, b: b, top: K.expand(a), side: K.expand(b), answer: a * b };
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, problems, index, clean, misses, used, solved;
    root.appendChild(el("p", { class: "how-to", text: "Split the numbers by place value. Fill in each box of the area model, then add the boxes to find the answer." }));
    var levels = PuzzleLab.levelPicker("area-model", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "mk-progress", "aria-live": "polite" });
    var title = el("p", { class: "mk-problem" });
    var grid = el("div", { class: "am-grid", role: "group", "aria-label": "Area model" });
    var sumLine = el("div", { class: "mk-sum" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show me", onclick: showMe });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next problem", hidden: true, onclick: next });
    root.appendChild(el("div", { class: "mk-card" }, [progress, title, el("div", { class: "am-wrap" }, [grid]), sumLine, message, el("div", { class: "button-row" }, [checkBtn, showBtn, nextBtn])]));

    var cells = [], totalIn;

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function newRound() { problems = []; for (var i = 0; i < ROUND; i++) problems.push(makeProblem(level)); index = 0; clean = 0; show(); }
    function show() {
      var p = problems[index];
      misses = 0; used = false; solved = false;
      progress.textContent = "Problem " + (index + 1) + " of " + problems.length + " · Clean: " + clean;
      title.textContent = K.fmt(p.a) + " × " + K.fmt(p.b);
      grid.innerHTML = ""; cells = [];
      // Columns and rows are sized by the place value, so 200 looks bigger than 4.
      var topSum = p.a, sideSum = p.b;
      grid.style.gridTemplateColumns = "auto " + p.top.map(function (v) { return Math.max(v / topSum, 0.14).toFixed(3) + "fr"; }).join(" ");
      grid.appendChild(el("div", { class: "am-corner", text: "×" }));
      p.top.forEach(function (v) { grid.appendChild(el("div", { class: "am-head", text: K.fmt(v) })); });
      p.side.forEach(function (sv, r) {
        var h = Math.round(46 + 90 * sv / sideSum);
        grid.appendChild(el("div", { class: "am-head am-side", text: K.fmt(sv), style: "min-height:" + h + "px" }));
        p.top.forEach(function (tv, c) {
          var input = K.numInput(K.fmt(tv) + " times " + K.fmt(sv), "am-in");
          input.addEventListener("input", function () { K.mark(input, null); });
          input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
          var box = el("div", { class: "am-cell am-tone-" + ((r + c) % 3), style: "min-height:" + h + "px" }, [input]);
          grid.appendChild(box);
          cells.push({ input: input, a: tv, b: sv });
        });
      });
      sumLine.innerHTML = "";
      totalIn = K.numInput("Answer: add the boxes", "mk-total");
      totalIn.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      totalIn.addEventListener("input", function () { K.mark(totalIn, null); });
      sumLine.appendChild(el("span", { text: "Add the boxes: " + K.fmt(p.a) + " × " + K.fmt(p.b) + " = " }));
      sumLine.appendChild(totalIn);
      checkBtn.hidden = false; showBtn.hidden = false; nextBtn.hidden = true;
      setMessage("");
      if (cells[0]) cells[0].input.focus({ preventScroll: true });
    }
    function check() {
      if (solved) return;
      var p = problems[index], firstBad = null, empty = false;
      cells.forEach(function (c) {
        var v = K.parseNum(c.input.value);
        if (c.input.value.trim() === "") { empty = true; K.mark(c.input, null); return; }
        var ok = v === c.a * c.b;
        K.mark(c.input, ok);
        if (!ok && !firstBad) firstBad = c;
      });
      if (firstBad) {
        misses++;
        setMessage("Not quite. Look at " + K.fmt(firstBad.a) + " × " + K.fmt(firstBad.b) + ". " + K.zerosHint(firstBad.a, firstBad.b), "bad");
        firstBad.input.focus();
        return;
      }
      if (empty) { setMessage("Fill in every box first.", "bad"); return; }
      var t = K.parseNum(totalIn.value);
      if (totalIn.value.trim() === "") { setMessage("Every box is right! Now add them up.", "good"); totalIn.focus(); return; }
      if (t !== p.answer) {
        misses++;
        K.mark(totalIn, false);
        setMessage("The boxes are right, but the sum is off. Add them again, lining up the places.", "bad");
        totalIn.focus();
        return;
      }
      K.mark(totalIn, true);
      finish(true);
    }
    function showMe() {
      if (solved) return;
      used = true;
      cells.forEach(function (c) { c.input.value = K.fmt(c.a * c.b); K.mark(c.input, true); });
      totalIn.value = K.fmt(problems[index].answer); K.mark(totalIn, true);
      finish(false);
    }
    function finish(byStudent) {
      solved = true;
      var p = problems[index], ok = byStudent && !used && misses <= 1;
      if (ok) clean++;
      progress.textContent = "Problem " + (index + 1) + " of " + problems.length + " · Clean: " + clean;
      var parts = cells.map(function (c) { return K.fmt(c.a * c.b); }).join(" + ");
      setMessage((byStudent ? "Correct! " : "Here it is. ") + parts + " = " + K.fmt(p.answer) + ".", byStudent ? "good" : "");
      checkBtn.hidden = true; showBtn.hidden = true; nextBtn.hidden = false;
      nextBtn.textContent = index + 1 < problems.length ? "Next problem" : "See my score";
      nextBtn.focus({ preventScroll: true });
    }
    function next() {
      if (index >= problems.length) return newRound();
      index++;
      if (index < problems.length) return show();
      var won = clean >= WIN;
      levels.mastery.result(won);
      grid.innerHTML = ""; sumLine.innerHTML = ""; title.textContent = "";
      progress.textContent = "Round over";
      setMessage("You solved " + clean + " of " + problems.length + " problems cleanly. " + (won ? "Great work!" : "Try another round."), won ? "good" : "");
      nextBtn.textContent = "New round";
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return problems[index]; };
  }

  PuzzleLab.registerGame({
    id: "area-model",
    settingsKey: "areaModel",
    defaultLevel: "easy",
    levels: ["easy", "medium", "challenge", "expert"],
    title: "Area Model Builder",
    tagline: "Multiply big numbers with boxes",
    description: "Split each number by place value, fill in the boxes of the area model, and add them up to multiply.",
    accent: 4,
    mount: mount
  });

  window.AreaModel = { makeProblem: makeProblem };
})();

// Estimate and Check: first pick the best estimate, then find the exact answer.
// Builds the "does my answer make sense?" habit.
//   Easy      - 2-digit × 1-digit
//   Medium    - 2-digit × 2-digit and 3-digit × 1-digit
//   Challenge - 3-digit × 2-digit, 4-digit × 1-digit, and division (4-digit ÷ 1-digit)
// 1 point for the estimate and 1 point for the exact answer on the first try. A round
// is 6 problems (12 points); 10 points wins. An exact answer far from the estimate gets
// a "check your place value" note.
(function () {
  var el = PuzzleLab.el, K = window.MathKit;
  var ROUND = 6, WIN = 10;

  function makeProblem(level) {
    for (var t = 0; t < 200; t++) {
      var op = "×", a, b;
      if (level === "easy") { a = K.digits(2); b = K.rand(3, 9); }
      else if (level === "medium") { if (Math.random() < 0.5) { a = K.digits(2); b = K.rand(12, 98); } else { a = K.digits(3); b = K.rand(3, 9); } }
      else {
        var kind = K.rand(0, 2);
        if (kind === 0) { a = K.digits(3); b = K.rand(12, 98); }
        else if (kind === 1) { a = K.digits(4); b = K.rand(3, 9); }
        else { op = "÷"; b = K.rand(3, 9); a = b * K.rand(120, 1999); if (a > 9999) continue; }
      }
      var answer = op === "×" ? a * b : a / b;
      // Choices: the answer rounded to its greatest place, one that is 10 times off
      // (a place value slip), and one about half again too big or too small.
      var best = K.roundLead(answer);
      var tenOff = Math.random() < 0.5 && best >= 100 ? best / 10 : best * 10;
      var near = K.roundLead(answer * (Math.random() < 0.5 ? 0.5 : 1.6));
      var choices = [best, tenOff, near];
      if (new Set(choices).size !== 3) continue;
      var d = function (x) { return Math.abs(x - answer); };
      if (!(d(best) < d(tenOff) && d(best) < d(near))) continue;
      if (d(near) < 1.6 * d(best) + answer * 0.15) continue; // the wrong choices must be clearly worse
      // Rounding the numbers the way the class does must point to the same choice.
      if (op === "×") { var est = K.roundLead(a) * (b < 10 ? b : K.roundLead(b)); if (K.roundLead(est) !== best) continue; }
      else if (K.roundLead(K.roundLead(a) / b) !== best && Math.abs(K.roundLead(a) / b - answer) > best * 0.25) continue;
      return { op: op, a: a, b: b, answer: answer, best: best, choices: choices.sort(function (x, y) { return x - y; }) };
    }
    return { op: "×", a: 48, b: 6, answer: 288, best: 300, choices: [30, 150, 300] };
  }
  function roundingTip(p) {
    if (p.op === "÷") return "Round " + K.fmt(p.a) + " to a number easy to divide by " + p.b + ".";
    var ra = K.roundLead(p.a), rb = p.b < 10 ? p.b : K.roundLead(p.b), est = ra * rb;
    var said = [];
    if (ra !== p.a) said.push(K.fmt(p.a) + " is about " + K.fmt(ra));
    if (rb !== p.b) said.push(p.b + " is about " + rb);
    return (said.length ? "Round first: " + said.join(" and ") + ". " : "") + K.fmt(ra) + " × " + rb + " = " + K.fmt(est) +
      (est !== p.best ? ", which is about " + K.fmt(p.best) : "") + ".";
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, problems, index, points, step, tries, picked;
    root.appendChild(el("p", { class: "how-to", text: "First, pick the best estimate. Then work out the exact answer and see if it makes sense." }));
    var levels = PuzzleLab.levelPicker("estimate-check", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "mk-progress", "aria-live": "polite" });
    var title = el("p", { class: "mk-problem" });
    var stepText = el("p", { class: "ec-step" });
    var choiceRow = el("div", { class: "ec-choices", role: "group", "aria-label": "Estimates" });
    var exactRow = el("div", { class: "mk-sum", hidden: true });
    var exactIn = K.numInput("Exact answer", "mk-total");
    exactIn.addEventListener("keydown", function (e) { if (e.key === "Enter") checkExact(); });
    exactIn.addEventListener("input", function () { K.mark(exactIn, null); });
    var exactBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: checkExact });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show me", onclick: showMe });
    exactRow.appendChild(el("span", { text: "Exact answer: " }));
    exactRow.appendChild(exactIn);
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next problem", hidden: true, onclick: next });
    var btnRow = el("div", { class: "button-row" }, [exactBtn, showBtn, nextBtn]);
    root.appendChild(el("div", { class: "mk-card" }, [progress, title, stepText, choiceRow, exactRow, message, btnRow]));

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function newRound() { problems = []; for (var i = 0; i < ROUND; i++) problems.push(makeProblem(level)); index = 0; points = 0; show(); }
    function updateProgress() { progress.textContent = "Problem " + (index + 1) + " of " + problems.length + " · Points: " + points + " of " + problems.length * 2; }
    function show() {
      var p = problems[index];
      step = 1; tries = 0; picked = null;
      updateProgress();
      title.textContent = K.fmt(p.a) + " " + p.op + " " + K.fmt(p.b);
      stepText.textContent = "Step 1: Which is the best estimate?";
      choiceRow.innerHTML = ""; choiceRow.hidden = false;
      p.choices.forEach(function (c) {
        choiceRow.appendChild(el("button", { type: "button", class: "btn ec-choice", text: "about " + K.fmt(c), onclick: function (e) { choose(c, e.currentTarget); } }));
      });
      exactRow.hidden = true; exactIn.value = ""; K.mark(exactIn, null); exactIn.disabled = false;
      exactBtn.hidden = true; showBtn.hidden = true; nextBtn.hidden = true;
      setMessage("");
      choiceRow.firstChild.focus({ preventScroll: true });
    }
    function choose(c, btn) {
      if (step !== 1) return;
      var p = problems[index];
      picked = c; step = 2;
      Array.prototype.forEach.call(choiceRow.children, function (b) { b.disabled = true; });
      if (c === p.best) { points++; btn.classList.add("ec-right"); setMessage("Good estimate! " + roundingTip(p), "good"); }
      else {
        btn.classList.add("ec-wrong");
        Array.prototype.forEach.call(choiceRow.children, function (b) { if (b.textContent === "about " + K.fmt(p.best)) b.classList.add("ec-right"); });
        setMessage("The best estimate is about " + K.fmt(p.best) + ". " + roundingTip(p), "bad");
      }
      updateProgress();
      stepText.textContent = "Step 2: Now find the exact answer.";
      exactRow.hidden = false; exactBtn.hidden = false; showBtn.hidden = false;
      exactIn.focus({ preventScroll: true });
    }
    function checkExact() {
      if (step !== 2) return;
      var p = problems[index], v = K.parseNum(exactIn.value);
      if (exactIn.value.trim() === "" || isNaN(v)) return setMessage("Type your exact answer first.", "bad");
      tries++;
      if (v === p.answer) {
        K.mark(exactIn, true);
        if (tries === 1) points++;
        var sense = "It's close to " + K.fmt(p.best) + ", so it makes sense.";
        return finish("Correct! " + K.fmt(p.a) + " " + p.op + " " + K.fmt(p.b) + " = " + K.fmt(p.answer) + ". " + sense, "good");
      }
      K.mark(exactIn, false);
      var far = Math.abs(v - p.best) > p.best * 0.5;
      setMessage(far ? "That's far from the estimate (" + K.fmt(p.best) + "). Check your place value." : "Close to the estimate, but not exact. Check each step.", "bad");
      exactIn.focus();
    }
    function showMe() {
      var p = problems[index];
      exactIn.value = K.fmt(p.answer); K.mark(exactIn, true);
      finish("Here it is: " + K.fmt(p.a) + " " + p.op + " " + K.fmt(p.b) + " = " + K.fmt(p.answer) + ".", "");
    }
    function finish(text, kind) {
      step = 3;
      exactIn.disabled = true;
      updateProgress();
      setMessage(text, kind);
      exactBtn.hidden = true; showBtn.hidden = true; nextBtn.hidden = false;
      nextBtn.textContent = index + 1 < problems.length ? "Next problem" : "See my score";
      nextBtn.focus({ preventScroll: true });
    }
    function next() {
      if (index >= problems.length) return newRound();
      index++;
      if (index < problems.length) return show();
      var won = points >= WIN;
      levels.mastery.result(won);
      title.textContent = ""; stepText.textContent = ""; choiceRow.innerHTML = ""; exactRow.hidden = true;
      progress.textContent = "Round over";
      setMessage("You scored " + points + " of " + problems.length * 2 + " points. " + (won ? "Sharp estimating!" : "Try another round."), won ? "good" : "");
      nextBtn.textContent = "New round";
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return problems[index]; };
  }

  PuzzleLab.registerGame({
    id: "estimate-check",
    settingsKey: "estimateCheck",
    defaultLevel: "easy",
    title: "Estimate and Check",
    tagline: "Does my answer make sense?",
    description: "Pick the best estimate first, then find the exact answer to a multiplication or division problem.",
    accent: 3,
    mount: mount
  });

  window.EstimateCheck = { makeProblem: makeProblem };
})();

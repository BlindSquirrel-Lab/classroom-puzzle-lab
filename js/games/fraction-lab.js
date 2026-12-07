// Fraction Lab: rounds of 5 fraction questions.
// Skills: least common denominator, equivalent fractions, simplify, compare, add, subtract.
//
// Levels:
//   Easy      - denominators up to 6, tap an answer, fraction bar pictures, "Show me" help.
//   Medium    - denominators up to 12, type the answer. Unsimplified answers like 2/4
//               count as right, with a note showing the simplest form.
//   Challenge - denominators up to 20, mixed numbers, LCD of 3 fractions. Unsimplified
//               answers get "Almost! Can you simplify it?" once, with no penalty.
// A right answer is never marked wrong. A first wrong answer gets a hint and a second try:
// right on the first try = 1 point, right after a hint = ½ point. 4 points wins the round (mastery).
(function () {
  var el = PuzzleLab.el, FM = window.FractionMath;
  var ROUND = 5, WIN_SCORE = 4;

  // A stacked fraction (top over bottom), with an optional whole number in front.
  function fracEl(f, mixed) {
    f = FM.frac(f.n, f.d);
    if (f.d === 1) return el("span", { class: "fr-whole", text: String(f.n) });
    var whole = 0, n = f.n;
    if (mixed && f.n > f.d) { whole = Math.floor(f.n / f.d); n = f.n % f.d; }
    var label = (whole ? whole + " and " : "") + n + " over " + f.d;
    return el("span", { class: "fr-wrap", "aria-label": label }, [
      whole ? el("span", { class: "fr-whole", text: String(whole) }) : null,
      el("span", { class: "fr", "aria-hidden": "true" }, [el("span", { class: "fr-top", text: String(n) }), el("span", { class: "fr-bot", text: String(f.d) })])
    ]);
  }
  function box() { return el("span", { class: "fr-box", "aria-label": "missing number", text: "?" }); }
  function sym(s) { return el("span", { class: "fr-sym", text: s }); }

  // Fraction bar picture for Easy (only for simple fractions up to 1).
  function bar(f) {
    if (f.n > f.d || f.d > 12) return null;
    var b = el("div", { class: "fr-bar", "aria-hidden": "true" });
    for (var i = 0; i < f.d; i++) b.appendChild(el("span", { class: i < f.n ? "on" : "" }));
    return el("div", { class: "fr-bar-row" }, [b, el("span", { class: "fr-bar-label", text: f.n + "/" + f.d })]);
  }

  function mount(root, pack, levelInfo) {
    var cfg = pack.fractions;
    var level = levelInfo.level;
    var skill = "mix";
    var round, index, score, current, askedToSimplify, answered, wrongChoices, hinted;

    var levels = PuzzleLab.levelPicker("fraction-lab", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var skillSelect = el("select", { id: "fl-skill", onchange: function () {
      if (index > 0 && index < ROUND) levels.mastery.result(false); // leaving a round partway counts as a miss
      skill = skillSelect.value;
      newRound();
    } });
    skillSelect.appendChild(el("option", { value: "mix", text: "All my skills (mixed)" }));
    cfg.skills.forEach(function (s) { skillSelect.appendChild(el("option", { value: s, text: FM.SKILL_NAMES[s] })); });
    var progress = el("p", { class: "fl-progress", "aria-live": "polite" });
    root.appendChild(el("div", { class: "fl-toolbar" }, [
      el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "fl-skill", text: "Practice:" }), skillSelect]),
      progress
    ]));
    var card = el("section", { class: "fl-card" });
    root.appendChild(card);

    // ---- Making a round ----
    function pickProblem(used) {
      var mine = PuzzleLab.forLevel(cfg.problems, level).filter(function (x) {
        return used.indexOf(x) === -1 && (skill === "mix" ? cfg.skills.indexOf(x.problem.type) !== -1 : x.problem.type === skill);
      });
      if (mine.length && (cfg.useOnlyMyProblems || Math.random() < 0.5)) {
        var choice = PuzzleLab.pick(mine);
        used.push(choice);
        return choice.problem;
      }
      var skills = skill === "mix" ? PuzzleLab.shuffle(cfg.skills) : [skill];
      for (var i = 0; i < skills.length; i++) {
        var p = FM.generate(skills[i], level, cfg.maxDenominator);
        if (p) return p;
      }
      return FM.generate("compare", level, cfg.maxDenominator);
    }

    function newRound() {
      var used = [];
      round = [];
      for (var i = 0; i < ROUND; i++) round.push(pickProblem(used));
      index = 0; score = 0;
      showQuestion();
    }

    function drawProgress() {
      progress.innerHTML = "";
      progress.appendChild(document.createTextNode(index < ROUND ? "Question " + (index + 1) + " of " + ROUND + " (4 points wins)  " : "Round finished  "));
      for (var i = 0; i < ROUND; i++) {
        var cls = "fl-dot";
        if (i < index || (i === index && answered)) cls += " " + (round[i].result || "missed");
        progress.appendChild(el("span", { class: cls, "aria-hidden": "true" }));
      }
      progress.appendChild(el("span", { class: "sr-only", text: "Score " + score }));
    }

    // ---- Showing a question ----
    function problemDisplay(p) {
      var row = el("div", { class: "fl-problem" });
      if (p.type === "lcd") {
        p.fracs.forEach(function (f, i) { if (i) row.appendChild(sym(",")); row.appendChild(fracEl(f)); });
      } else if (p.type === "equivalent") {
        row.appendChild(fracEl(p.frac)); row.appendChild(sym("="));
        row.appendChild(el("span", { class: "fr" }, [el("span", { class: "fr-top" }, [box()]), el("span", { class: "fr-bot", text: String(p.newDen) })]));
      } else if (p.type === "simplify") {
        row.appendChild(el("span", { class: "fr", "aria-label": p.frac.n + " over " + p.frac.d }, [el("span", { class: "fr-top", text: String(p.frac.n) }), el("span", { class: "fr-bot", text: String(p.frac.d) })]));
        row.appendChild(sym("=")); row.appendChild(box());
      } else if (p.type === "compare") {
        row.appendChild(fracEl(p.a)); row.appendChild(box()); row.appendChild(fracEl(p.b));
      } else {
        row.appendChild(fracEl(p.a, p.mixed)); row.appendChild(sym(p.type === "add" ? "+" : "−"));
        row.appendChild(fracEl(p.b, p.mixed)); row.appendChild(sym("=")); row.appendChild(box());
      }
      return row;
    }

    function bars(p) {
      if (level !== "easy") return null;
      var list = p.type === "compare" ? [p.a, p.b] : p.type === "simplify" || p.type === "equivalent" ? [p.frac] : p.type === "lcd" ? [] : [p.a, p.b];
      var items = list.map(bar).filter(Boolean);
      return items.length ? el("div", { class: "fr-bars" }, items) : null;
    }

    var feedback, answerArea, steps, nextBtn, input;

    function showQuestion() {
      card.innerHTML = "";
      answered = false; askedToSimplify = false; wrongChoices = []; input = null; hinted = false;
      if (index >= ROUND) return showEnd();
      current = round[index];
      drawProgress();

      var promptText = FM.prompt(current);
      if (level === "easy" && current.type !== "compare") promptText = promptText.replace(/Write your answer as a fraction or mixed number\.|Write this fraction in simplest form\./, function (m) {
        return m.indexOf("simplest") !== -1 ? "Pick this fraction in simplest form." : "Pick the answer.";
      }).replace("Fill in the missing number", "Pick the missing number").replace("What is the least common denominator (LCD) of these fractions?", "Pick the least common denominator (LCD) of these fractions.");
      card.appendChild(el("p", { class: "fl-prompt", text: promptText }));
      card.appendChild(problemDisplay(current));
      var pics = bars(current);
      if (pics) card.appendChild(pics);

      answerArea = el("div", { class: "fl-answer" });
      card.appendChild(answerArea);
      feedback = el("div", { class: "fl-feedback", role: "status", "aria-live": "polite" });
      card.appendChild(feedback);
      steps = el("ol", { class: "fl-steps", hidden: true });
      card.appendChild(steps);

      var buttons = el("div", { class: "button-row" });
      if (level === "easy" || PuzzleLab.presenting()) buttons.appendChild(el("button", { type: "button", class: "btn", text: "Show me how", onclick: function () { showSteps(); } }));
      // Present mode (teacher at the board): a button to show the answer.
      if (PuzzleLab.presenting()) buttons.appendChild(el("button", { type: "button", class: "btn", text: "Show answer", onclick: function () {
        if (answered) return;
        answered = true; current.result = "missed";
        setFeedback("The answer is " + FM.answerText(current) + ".", "");
        showSteps(); lockAnswers(); nextBtn.hidden = false; drawProgress();
      } }));
      nextBtn = el("button", { type: "button", class: "btn btn-primary", text: index === ROUND - 1 ? "See my score" : "Next question", hidden: true, onclick: function () { index++; showQuestion(); } });
      buttons.appendChild(nextBtn);
      card.appendChild(buttons);

      if (current.type === "compare") {
        ["<", "=", ">"].forEach(function (s) {
          answerArea.appendChild(el("button", { type: "button", class: "btn fl-choice", text: s, "aria-label": { "<": "less than", "=": "equal to", ">": "greater than" }[s], onclick: function (e) { submit(s, e.target); } }));
        });
      } else if (level === "easy") {
        FM.choices(current).forEach(function (c) {
          answerArea.appendChild(el("button", { type: "button", class: "btn fl-choice", text: c, onclick: function (e) { submit(c, e.target); } }));
        });
      } else {
        input = el("input", { type: "text", class: "fl-input", autocomplete: "off", spellcheck: "false", "aria-label": "Your answer",
          placeholder: current.type === "lcd" ? "e.g. 12" : current.type === "equivalent" ? "top number" : "e.g. 3/4 or 1 1/2",
          onkeydown: function (e) { if (e.key === "Enter") { e.preventDefault(); submit(input.value); } } });
        answerArea.appendChild(input);
        answerArea.appendChild(el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: function () { submit(input.value); } }));
        answerArea.appendChild(el("p", { class: "fl-tip", text: current.type === "lcd" ? "Type a whole number." : current.type === "equivalent" ? "Type the missing top number." : "Type fractions with a slash, like 3/4. Mixed numbers: 1 1/2." }));
        var box = input;
        setTimeout(function () { if (box.isConnected) box.focus(); }, 0);
      }
    }

    function setFeedback(text, kind) {
      feedback.textContent = text;
      feedback.className = "fl-feedback" + (kind ? " " + kind : "");
    }

    function showSteps() {
      steps.innerHTML = "";
      FM.explain(current).forEach(function (s) { steps.appendChild(el("li", { text: s })); });
      steps.hidden = false;
    }

    function lockAnswers() {
      Array.prototype.forEach.call(answerArea.querySelectorAll("button, input"), function (x) { x.disabled = true; });
    }

    function submit(value, choiceBtn) {
      if (answered) return;
      var res = FM.check(current, value, { level: level, askedToSimplify: askedToSimplify });
      if (res.status === "retry") { setFeedback(res.message, "hint"); return; }
      if (res.status === "almost") {
        if (res.simplify) askedToSimplify = true;
        if (choiceBtn) { choiceBtn.disabled = true; }
        setFeedback(res.message, "almost");
        if (input) input.select();
        return;
      }
      // First wrong answer: give a hint and a second try.
      if (res.status === "wrong" && !hinted) {
        hinted = true;
        if (choiceBtn) { choiceBtn.disabled = true; choiceBtn.classList.add("picked-wrong"); }
        setFeedback("Not yet. Here's a hint: " + FM.hint(current, value, level), "nudge");
        if (input) input.select();
        return;
      }
      answered = true;
      current.result = res.status === "correct" ? (hinted ? "hinted" : "right") : "missed";
      if (res.status === "correct") {
        score += hinted ? 0.5 : 1;
        var praise = hinted
          ? ["You got it with a hint!", "Yes! That hint helped.", "Nice comeback!"][Math.floor(Math.random() * 3)] + " (½ point)"
          : ["Yes!", "Correct!", "Nice work!", "You got it!"][Math.floor(Math.random() * 4)];
        setFeedback(praise + (res.message ? " " + res.message : ""), "good");
        if (choiceBtn) choiceBtn.classList.add("picked-right");
      } else {
        setFeedback("Not quite. The answer is " + FM.answerText(current) + "." + (res.message ? " " + res.message : ""), "bad");
        if (choiceBtn) choiceBtn.classList.add("picked-wrong");
        showSteps();
      }
      lockAnswers();
      nextBtn.hidden = false;
      drawProgress();
      nextBtn.focus();
    }

    function showEnd() {
      drawProgress();
      var won = score >= WIN_SCORE;
      var hints = round.filter(function (p) { return p.result === "hinted"; }).length;
      var shown = Math.floor(score) + (score % 1 ? "½" : "");
      card.appendChild(el("p", { class: "fl-score", text: "You scored " + shown + " out of " + ROUND + "!" }));
      if (hints) card.appendChild(el("p", { class: "how-to", text: hints + (hints === 1 ? " answer" : " answers") + " used a hint (½ point each)." }));
      card.appendChild(el("p", { class: "fl-prompt", text: won
        ? (score === ROUND ? "Perfect round!" : "Great job! You won this round.")
        : "Good practice! Score " + WIN_SCORE + " points to win a round." + (hints ? " Try to get more right on the first try." : "") }));
      card.appendChild(el("div", { class: "button-row" }, [el("button", { type: "button", class: "btn btn-primary", text: "New round", onclick: newRound })]));
      levels.mastery.result(won);
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { current: current, answer: FM.answerText(current) }; };
  }

  PuzzleLab.registerGame({
    id: "fraction-lab",
    tagline: "Practice with fractions",
    settingsKey: "fractions",
    defaultLevel: "easy",
    title: "Fraction Lab",
    description: "Common denominators, equivalent fractions, simplifying, comparing, adding, and subtracting.",
    accent: 4,
    mount: mount
  });
})();

// Place Value Vault: some dials of a big number are hidden. Read the clues to set them,
// then round the number to open the vault.
//   Easy      - 4- or 5-digit numbers, 2 hidden digits, clues name the digit or its value;
//               round to the nearest ten or hundred
//   Medium    - 6-digit numbers, 3 hidden digits, clues also compare digits
//               ("3 more than the ones digit"); round to a thousand, ten thousand or hundred thousand
//   Challenge - up to millions with tenths and hundredths, 3 or 4 hidden digits, clues
//               with decimals and fractions (0.05, 3/10) and "10 times as much";
//               round to a whole number, a tenth, or a big place
// A round is 5 vaults; a vault counts as clean with at most 1 wrong try and no
// "Show me". 4 clean vaults wins.
(function () {
  var el = PuzzleLab.el, K = window.MathKit;
  var ROUND = 5, WIN = 4;
  var NAMES = { 6: "millions", 5: "hundred thousands", 4: "ten thousands", 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths" };
  var SHORT = { 6: "millions", 5: "hund. thous.", 4: "ten thous.", 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hun\u00addredths" };
  var RULES = {
    easy: { tops: [3, 4], low: 0, hide: 2, kinds: ["direct", "value"], round: [1, 2] },
    medium: { tops: [5], low: 0, hide: 3, kinds: ["value", "relation"], round: [3, 4, 5] },
    challenge: { tops: [5, 6], low: -2, hide: 4, kinds: ["value", "fraction", "relation", "times10"], round: [0, -1, 4, 5] }
  };
  // Digit name for a clue: "tens digit", "ten thousands digit"
  function dn(e) { return "the " + NAMES[e] + " digit"; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function valueText(d, e) { return K.fmt(e >= 0 ? d * Math.pow(10, e) : d / Math.pow(10, -e)); }
  // Number in hundredths, so decimals round exactly.
  function toHundredths(digs) { var n = 0; Object.keys(digs).forEach(function (e) { n += digs[e] * Math.pow(10, Number(e) + 2); }); return n; }
  function fmtH(h) { return (h / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function roundTo(h, e) { var u = Math.pow(10, e + 2); return Math.round(h / u) * u; }
  function roundName(e) { return e === 0 ? "nearest whole number" : e === -1 ? "nearest tenth" : "nearest " + ({ 1: "ten", 2: "hundred", 3: "thousand", 4: "ten thousand", 5: "hundred thousand", 6: "million" })[e]; }

  function makeProblem(level) {
    var r = RULES[level] || RULES.easy;
    var top = PuzzleLab.pick(r.tops), exps = [];
    for (var e = top; e >= r.low; e--) exps.push(e);
    var digs = {};
    exps.forEach(function (x) { digs[x] = x === top ? K.rand(1, 9) : K.rand(0, 9); });
    var hideCount = level === "challenge" ? K.rand(3, 4) : r.hide;
    var hidden = PuzzleLab.shuffle(exps.slice()).slice(0, hideCount);
    var known = exps.filter(function (x) { return hidden.indexOf(x) === -1; });
    var clues = [];
    // Challenge: one "10 times as much" clue: a hidden digit with the same digit just to its right.
    if (r.kinds.indexOf("times10") !== -1) {
      var cands = hidden.filter(function (x) { return known.indexOf(x - 1) !== -1; });
      if (cands.length) {
        var u = PuzzleLab.pick(cands);
        if (digs[u] === 0) digs[u] = K.rand(1, 9);
        digs[u - 1] = digs[u];
        clues.push({ at: u, text: cap(dn(u)) + " is worth 10 times as much as " + dn(u - 1) + "." });
      }
    }
    hidden.forEach(function (x) {
      if (clues.some(function (c) { return c.at === x; })) return;
      var d = digs[x], kinds = r.kinds.filter(function (k) { return k !== "times10"; }), text = null;
      if (x >= 0) kinds = kinds.filter(function (k) { return k !== "fraction"; });
      for (var t = 0; t < 10 && !text; t++) {
        var k = PuzzleLab.pick(kinds);
        if (k === "direct") text = "The digit in the " + NAMES[x] + " place is " + d + ".";
        else if (k === "value") text = d === 0 ? "The " + NAMES[x] + " place holds a 0." : cap(dn(x)) + " is worth " + valueText(d, x) + ".";
        else if (k === "fraction") text = d === 0 ? "There are no " + NAMES[x] + "." : cap(dn(x)) + " makes " + d + "/" + (x === -1 ? 10 : 100) + ".";
        else if (k === "relation") {
          var refs = known.filter(function (y) { return Math.abs(digs[y] - d) <= 5; });
          if (!refs.length) continue;
          var y = PuzzleLab.pick(refs), diff = d - digs[y];
          text = cap(dn(x)) + (diff === 0 ? " is the same as " + dn(y) : " is " + Math.abs(diff) + (diff > 0 ? " more than " : " less than ") + dn(y)) + ".";
        }
      }
      if (!text) text = cap(dn(x)) + " is worth " + valueText(d, x) + ".";
      clues.push({ at: x, text: text });
    });
    clues = PuzzleLab.shuffle(clues);
    var roundE = PuzzleLab.pick(r.round.filter(function (e2) { return e2 < top && e2 >= r.low; }));
    if (roundE === undefined) roundE = 1;
    return { exps: exps, digs: digs, hidden: hidden, clues: clues, roundE: roundE };
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, problems, index, clean, misses, used, step, p, dials;
    root.appendChild(el("p", { class: "how-to", text: "Read the clues and set each hidden dial. Then round the number to open the vault." }));
    var levels = PuzzleLab.levelPicker("place-value-vault", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "mk-progress", "aria-live": "polite" });
    var lock = el("p", { class: "pv-lock", "aria-hidden": "true", text: "🔒" });
    var dialRow = el("div", { class: "pv-dials", role: "group", "aria-label": "Number dials" });
    var clueList = el("ul", { class: "pv-clues" });
    var roundRow = el("div", { class: "mk-sum", hidden: true });
    var roundIn = K.numInput("Rounded number", "mk-total", { inputmode: "decimal" });
    roundIn.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    roundIn.addEventListener("input", function () { K.mark(roundIn, null); });
    var roundLabel = el("span");
    roundRow.appendChild(roundLabel); roundRow.appendChild(roundIn);
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Try the lock", onclick: check });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show me", onclick: showMe });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next vault", hidden: true, onclick: next });
    root.appendChild(el("div", { class: "mk-card" }, [progress, lock, dialRow, clueList, roundRow, message, el("div", { class: "button-row" }, [checkBtn, showBtn, nextBtn])]));

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function newRound() { problems = []; for (var i = 0; i < ROUND; i++) problems.push(makeProblem(level)); index = 0; clean = 0; show(); }
    function updateProgress() { progress.textContent = "Vault " + (index + 1) + " of " + problems.length + " · Clean: " + clean; }
    function show() {
      p = problems[index]; misses = 0; used = false; step = 1; dials = {};
      updateProgress();
      lock.textContent = "🔒";
      dialRow.innerHTML = "";
      p.exps.forEach(function (e) {
        var face;
        if (p.hidden.indexOf(e) !== -1) {
          face = el("input", { type: "text", inputmode: "numeric", maxlength: "1", autocomplete: "off", class: "pv-dial pv-in", "aria-label": NAMES[e] + " digit" });
          face.addEventListener("input", function () {
            face.value = face.value.replace(/\D/g, "").slice(-1); face.classList.remove("good", "bad");
            if (face.value) { var all = dialRow.querySelectorAll(".pv-in"), i = Array.prototype.indexOf.call(all, face); if (all[i + 1]) all[i + 1].focus(); }
          });
          face.addEventListener("keydown", function (ev) { if (ev.key === "Enter") check(); });
          dials[e] = face;
        } else face = el("div", { class: "pv-dial", text: String(p.digs[e]), "aria-label": NAMES[e] + " digit " + p.digs[e] });
        dialRow.appendChild(el("div", { class: "pv-place" }, [face, el("span", { class: "pv-name", text: SHORT[e] })]));
        if (e === 0 && p.exps.indexOf(-1) !== -1) dialRow.appendChild(el("span", { class: "pv-sep pv-point", text: "." }));
        else if ((e === 6 || e === 3) && e !== p.exps[p.exps.length - 1]) dialRow.appendChild(el("span", { class: "pv-sep", text: "," }));
      });
      clueList.innerHTML = "";
      p.clues.forEach(function (c) { clueList.appendChild(el("li", { text: c.text })); });
      roundRow.hidden = true; roundIn.value = ""; K.mark(roundIn, null); roundIn.disabled = false;
      checkBtn.hidden = false; checkBtn.textContent = "Try the lock"; showBtn.hidden = false; nextBtn.hidden = true;
      setMessage("");
      var first = dialRow.querySelector(".pv-in"); if (first) first.focus({ preventScroll: true });
    }
    function check() {
      if (step === 1) {
        var empty = p.hidden.some(function (e) { return dials[e].value === ""; });
        if (empty) return setMessage("Set every hidden dial first.", "bad");
        var bad = p.hidden.filter(function (e) { return Number(dials[e].value) !== p.digs[e]; });
        p.hidden.forEach(function (e) { dials[e].classList.toggle("bad", bad.indexOf(e) !== -1); dials[e].classList.toggle("good", bad.indexOf(e) === -1); });
        if (bad.length) { misses++; return setMessage("Not quite. Read the clue for the " + NAMES[bad[0]] + " dial again.", "bad"); }
        return toRounding("The dials are right! ");
      }
      if (step === 2) {
        var v = K.parseNum(roundIn.value);
        if (roundIn.value.trim() === "" || isNaN(v)) return setMessage("Type the rounded number.", "bad");
        var want = roundTo(toHundredths(p.digs), p.roundE);
        if (Math.round(v * 100) !== want) {
          misses++; K.mark(roundIn, false);
          return setMessage("Not quite. Look at the digit to the right of the " + NAMES[p.roundE] + " place. 5 or more rounds up.", "bad");
        }
        K.mark(roundIn, true);
        finish(true);
      }
    }
    function toRounding(lead) {
      step = 2;
      p.hidden.forEach(function (e) { dials[e].disabled = true; });
      roundLabel.textContent = "Round " + fmtH(toHundredths(p.digs)) + " to the " + roundName(p.roundE) + ": ";
      roundRow.hidden = false;
      checkBtn.textContent = "Open the vault";
      setMessage(lead + "Now round the number.", "good");
      roundIn.focus({ preventScroll: true });
    }
    function showMe() {
      used = true;
      p.hidden.forEach(function (e) { dials[e].value = String(p.digs[e]); dials[e].classList.remove("bad"); dials[e].classList.add("good"); dials[e].disabled = true; });
      if (step === 1) { toRounding("Here are the dials. "); return; }
      roundIn.value = fmtH(roundTo(toHundredths(p.digs), p.roundE)); K.mark(roundIn, true);
      finish(false);
    }
    function finish(byStudent) {
      step = 3; roundIn.disabled = true;
      if (byStudent && !used && misses <= 1) clean++;
      updateProgress();
      lock.textContent = "🔓";
      setMessage((byStudent ? "Vault open! " : "Here it is. ") + fmtH(toHundredths(p.digs)) + " rounds to " + fmtH(roundTo(toHundredths(p.digs), p.roundE)) + ".", byStudent ? "good" : "");
      checkBtn.hidden = true; showBtn.hidden = true; nextBtn.hidden = false;
      nextBtn.textContent = index + 1 < problems.length ? "Next vault" : "See my score";
      nextBtn.focus({ preventScroll: true });
    }
    function next() {
      if (index >= problems.length) return newRound();
      index++;
      if (index < problems.length) return show();
      var won = clean >= WIN;
      levels.mastery.result(won);
      dialRow.innerHTML = ""; clueList.innerHTML = ""; roundRow.hidden = true; lock.textContent = "";
      progress.textContent = "Round over";
      setMessage("You opened " + clean + " of " + problems.length + " vaults cleanly. " + (won ? "Master safecracker!" : "Try another round."), won ? "good" : "");
      nextBtn.textContent = "New round";
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return p; };
  }

  PuzzleLab.registerGame({
    id: "place-value-vault",
    settingsKey: "placeValueVault",
    defaultLevel: "easy",
    title: "Place Value Vault",
    tagline: "Crack the code with place value",
    description: "Use place value clues to set the hidden digits of a big number, then round it to open the vault.",
    accent: 4,
    mount: mount
  });

  window.PlaceValueVault = { makeProblem: makeProblem, roundTo: roundTo, toHundredths: toHundredths };
})();

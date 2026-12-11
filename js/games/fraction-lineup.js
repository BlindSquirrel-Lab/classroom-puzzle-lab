// Fraction Line-Up: place fraction cards on a number line. Tap a card, then tap the
// line (or drag the card onto the line). Placed cards can be dragged, or moved with the
// arrow keys.
//   Easy      - 0 to 1, 3 cards, denominators from one family (2, 4, 8 or 3, 6, 12 or 5, 10)
//   Medium    - 0 to 1, 4 cards, any of the 4th grade denominators (2, 3, 4, 5, 6, 8, 10, 12, 100)
//   Challenge - 0 to 2, 4 cards, with fractions greater than 1, mixed numbers and decimals,
//               plus a bonus: name a fraction between two of the cards
// A card is right when it is close enough to its spot. A round is 5 line-ups; a
// line-up counts as clean with at most 1 wrong check and no "Show me". 4 clean wins.
(function () {
  var el = PuzzleLab.el, K = window.MathKit;
  var ROUND = 5, WIN = 4, SVGNS = "http://www.w3.org/2000/svg";
  var FAMILIES = [[2, 4, 8], [3, 6, 12], [5, 10], [2, 4, 8, 100]];
  var ALL = [2, 3, 4, 5, 6, 8, 10, 12, 100];
  var RULES = {
    easy: { max: 1, cards: 3, gap: 0.12, tol: 0.07 },
    medium: { max: 1, cards: 4, gap: 0.09, tol: 0.055 },
    challenge: { max: 2, cards: 4, gap: 0.16, tol: 0.09 }
  };

  // A card: { value, label, say }.
  function frac(n, d) { return { value: n / d, label: n + "/" + d, say: n + " over " + d }; }
  function mixed(w, n, d) { return { value: w + n / d, label: w + " " + n + "/" + d, say: w + " and " + n + " over " + d }; }
  function dec(v) { var s = String(v); return { value: v, label: s, say: s }; }
  function card(level, fam) {
    if (level === "easy") { var d = PuzzleLab.pick(fam.filter(function (x) { return x <= 12; })); return frac(K.rand(1, d - 1), d); }
    if (level === "medium") {
      var dm = PuzzleLab.pick(ALL);
      if (dm === 100) return frac(K.rand(1, 99), 100);
      return frac(K.rand(1, dm - 1), dm);
    }
    var kind = K.rand(0, 3), dc = PuzzleLab.pick([2, 3, 4, 5, 6, 8, 10, 12]);
    if (kind === 0) return frac(K.rand(1, dc - 1), dc);                     // less than 1
    if (kind === 1) return frac(dc + K.rand(1, dc - 1), dc);                // greater than 1, like 7/6
    if (kind === 2) return mixed(1, K.rand(1, dc - 1), dc);                 // mixed number
    return dec(K.rand(1, 19) / 10 + (Math.random() < 0.4 ? K.rand(1, 9) / 100 : 0)); // decimal, like 0.3 or 1.25
  }
  function makeProblem(level) {
    var r = RULES[level] || RULES.easy, fam = PuzzleLab.pick(FAMILIES);
    for (var t = 0; t < 500; t++) {
      var cards = [], ok = true;
      for (var i = 0; i < r.cards && ok; i++) {
        var c = card(level, fam);
        if (c.value <= 0 || c.value >= r.max) { i--; continue; }
        if (cards.some(function (x) { return Math.abs(x.value - c.value) < r.gap; })) { ok = false; break; }
        cards.push(c);
      }
      if (ok && cards.length === r.cards) return { cards: PuzzleLab.shuffle(cards), max: r.max, tol: r.tol, fam: fam };
    }
    return { cards: [frac(1, 4), frac(1, 2), frac(3, 4)], max: 1, tol: 0.07, fam: [2, 4] };
  }
  // "a/b", "1 1/2", "0.4" -> number, or NaN
  function parseFrac(text) {
    var t = String(text || "").trim().replace(/\s+/g, " ");
    var m;
    if ((m = t.match(/^(\d+) (\d+)\/(\d+)$/))) return Number(m[3]) ? Number(m[1]) + Number(m[2]) / Number(m[3]) : NaN;
    if ((m = t.match(/^(\d+)\/(\d+)$/))) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : NaN;
    if (/^\d*\.?\d+$/.test(t)) return Number(t);
    return NaN;
  }
  function svg(tag, attrs, text) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, problems, index, clean, misses, used, solved, p, placed, selected, bonusPair;
    root.appendChild(el("p", { class: "how-to", text: "Tap a card, then tap the number line where it belongs (or drag it). Put every card in its spot, then check." }));
    var levels = PuzzleLab.levelPicker("fraction-lineup", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "mk-progress", "aria-live": "polite" });
    var tray = el("div", { class: "fl2-tray", role: "group", "aria-label": "Fraction cards" });
    var lineBox = el("div", { class: "fl2-line" });
    var bonus = el("div", { class: "fl2-bonus", hidden: true });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show me", onclick: showMe });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next line-up", hidden: true, onclick: next });
    root.appendChild(el("div", { class: "mk-card" }, [progress, tray, lineBox, bonus, message, el("div", { class: "button-row" }, [checkBtn, showBtn, nextBtn])]));

    var W = 640, L = 36, R = 604, Y = 92, svgEl = null;
    function xOf(v) { return L + (R - L) * v / p.max; }
    function vOf(x) { return Math.max(0, Math.min(p.max, (x - L) / (R - L) * p.max)); }
    function svgX(clientX) { var r = svgEl.getBoundingClientRect(); return (clientX - r.left) * W / r.width; }

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function newRound() { problems = []; for (var i = 0; i < ROUND; i++) problems.push(makeProblem(level)); index = 0; clean = 0; show(); }
    function updateProgress() { progress.textContent = "Line-up " + (index + 1) + " of " + problems.length + " · Clean: " + clean; }
    function show() {
      p = problems[index]; misses = 0; used = false; solved = false; placed = {}; selected = null; bonusPair = null;
      updateProgress();
      bonus.hidden = true; bonus.innerHTML = "";
      checkBtn.hidden = false; showBtn.hidden = false; nextBtn.hidden = true;
      setMessage("");
      draw();
    }

    function draw() {
      tray.innerHTML = "";
      p.cards.forEach(function (c, i) {
        if (placed[i] !== undefined) return;
        var b = el("button", { type: "button", class: "fl2-card" + (selected === i ? " sel" : ""), text: c.label, "aria-label": "Card " + c.say + (selected === i ? ", picked up" : ""), "aria-pressed": selected === i ? "true" : "false" });
        b.addEventListener("click", function () { selected = selected === i ? null : i; draw(); setMessage(selected === null ? "" : "Now tap the number line where " + c.label + " belongs."); });
        b.addEventListener("pointerdown", function (e) { startDrag(e, i, true); });
        tray.appendChild(b);
      });
      if (!tray.children.length) tray.appendChild(el("span", { class: "fl2-done", text: solved ? "" : "All cards are on the line. Press Check." }));

      var s = svg("svg", { viewBox: "0 0 " + W + " 140", class: "fl2-svg", role: "img", "aria-label": "Number line from 0 to " + p.max });
      s.appendChild(svg("rect", { x: 0, y: 30, width: W, height: 100, class: "fl2-hit" }));
      s.appendChild(svg("line", { x1: L, y1: Y, x2: R, y2: Y, class: "fl2-axis" }));
      // Ticks: wholes and halves labeled; on Easy, small ticks for the card family.
      if (level === "easy") {
        var den = Math.max.apply(null, p.fam.filter(function (x) { return x <= 12; }));
        for (var k = 1; k < den * p.max; k++) s.appendChild(svg("line", { x1: xOf(k / den), y1: Y - 5, x2: xOf(k / den), y2: Y + 5, class: "fl2-tick small" }));
      }
      for (var h = 0; h <= p.max * 2; h++) {
        var v = h / 2, whole = h % 2 === 0;
        s.appendChild(svg("line", { x1: xOf(v), y1: Y - (whole ? 12 : 8), x2: xOf(v), y2: Y + (whole ? 12 : 8), class: "fl2-tick" + (whole ? " whole" : "") }));
        s.appendChild(svg("text", { x: xOf(v), y: Y + 32, class: "fl2-label" + (whole ? " whole" : "") }, whole ? String(v) : (v < 1 ? "1/2" : Math.floor(v) + " 1/2")));
      }
      Object.keys(placed).forEach(function (key) {
        var i = Number(key), c = p.cards[i], x = xOf(placed[i]);
        var g = svg("g", { class: "fl2-marker" + (c.state ? " " + c.state : ""), tabindex: "0", role: "slider", "aria-label": c.say + " on the number line", "aria-valuemin": "0", "aria-valuemax": String(p.max), "aria-valuenow": placed[i].toFixed(2) });
        var wBox = Math.max(52, c.label.length * 13 + 20);
        g.appendChild(svg("line", { x1: x, y1: 52, x2: x, y2: Y, class: "fl2-pin" }));
        g.appendChild(svg("rect", { x: x - wBox / 2, y: 14, width: wBox, height: 38, rx: 6, class: "fl2-tag" }));
        g.appendChild(svg("text", { x: x, y: 40, class: "fl2-tag-text" }, c.label));
        g.addEventListener("pointerdown", function (e) { if (!solved) startDrag(e, i, false); });
        g.addEventListener("keydown", function (e) {
          if (solved) return;
          var step = p.max / 48;
          if (e.key === "ArrowLeft") { e.preventDefault(); move(i, placed[i] - step); }
          if (e.key === "ArrowRight") { e.preventDefault(); move(i, placed[i] + step); }
          if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); delete placed[i]; c.state = ""; draw(); }
        });
        s.appendChild(g);
      });
      s.addEventListener("click", function (e) {
        if (solved || selected === null) return;
        place(selected, vOf(svgX(e.clientX)));
      });
      lineBox.innerHTML = ""; lineBox.appendChild(s); svgEl = s;
    }
    function place(i, v) { placed[i] = v; p.cards[i].state = ""; selected = null; draw(); setMessage(""); }
    function move(i, v) {
      placed[i] = Math.max(0, Math.min(p.max, v)); p.cards[i].state = "";
      draw();
      var m = lineBox.querySelectorAll(".fl2-marker"), keys = Object.keys(placed).map(Number);
      var at = keys.indexOf(i); if (m[at]) m[at].focus({ preventScroll: true });
    }
    // Drag a card from the tray (fromTray) or a marker along the line.
    function startDrag(e, i, fromTray) {
      if (solved) return;
      var moved = false, sx = e.clientX, sy = e.clientY, ghost = null;
      function mv(ev) {
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 6) return;
        moved = true;
        if (fromTray) {
          if (!ghost) { ghost = el("div", { class: "fl2-ghost", text: p.cards[i].label }); document.body.appendChild(ghost); }
          ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
        } else { placed[i] = vOf(svgX(ev.clientX)); p.cards[i].state = ""; draw(); }
      }
      function up(ev) {
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up);
        if (ghost) ghost.remove();
        if (!moved) return;
        if (fromTray) {
          var r = svgEl.getBoundingClientRect();
          if (ev.clientY >= r.top - 30 && ev.clientY <= r.bottom + 30 && ev.clientX >= r.left && ev.clientX <= r.right) place(i, vOf(svgX(ev.clientX)));
        }
      }
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
    }

    function halfName(h) { return h === 0.5 ? "1/2" : h % 1 ? Math.floor(h) + " 1/2" : String(h); }
    function benchmarkTip(c, pos) {
      var dir = pos > c.value ? "left" : "right", half = Math.round(c.value * 2) / 2, near;
      if (c.value === half) near = "is exactly " + halfName(half);
      else if (Math.abs(c.value - half) <= 0.15) near = (c.value < half ? "is a little less than " : "is a little more than ") + halfName(half);
      else near = c.value < 0.5 ? "is less than 1/2" : c.value < 1 ? "is between 1/2 and 1" : c.value < 1.5 ? "is between 1 and 1 1/2" : "is between 1 1/2 and 2";
      return c.label + " " + near + ". Move it " + dir + ".";
    }
    function check() {
      if (solved) return;
      if (Object.keys(placed).length < p.cards.length) return setMessage("Put every card on the line first.", "bad");
      var bad = null;
      p.cards.forEach(function (c, i) {
        var ok = Math.abs(placed[i] - c.value) <= p.tol;
        c.state = ok ? "good" : "bad";
        if (!ok && !bad) bad = i;
      });
      draw();
      if (bad !== null) { misses++; return setMessage("Not quite. " + benchmarkTip(p.cards[bad], placed[bad]), "bad"); }
      finish(true);
    }
    function showMe() {
      if (solved) return;
      used = true;
      p.cards.forEach(function (c, i) { placed[i] = c.value; c.state = "good"; });
      finish(false);
    }
    function finish(byStudent) {
      solved = true;
      p.cards.forEach(function (c, i) { placed[i] = c.value; c.state = "good"; });
      if (byStudent && !used && misses <= 1) clean++;
      updateProgress();
      draw();
      var order = p.cards.slice().sort(function (a, b) { return a.value - b.value; }).map(function (c) { return c.label; }).join(" < ");
      setMessage((byStudent ? "Correct! " : "Here they are. ") + order, byStudent ? "good" : "");
      checkBtn.hidden = true; showBtn.hidden = true; nextBtn.hidden = false;
      nextBtn.textContent = index + 1 < problems.length ? "Next line-up" : "See my score";
      if (level === "challenge" && byStudent) askBonus(); else nextBtn.focus({ preventScroll: true });
    }
    function askBonus() {
      var sorted = p.cards.slice().sort(function (a, b) { return a.value - b.value; });
      var k = K.rand(0, sorted.length - 2);
      bonusPair = [sorted[k], sorted[k + 1]];
      var input = el("input", { type: "text", autocomplete: "off", class: "mk-in fl2-bonus-in", "aria-label": "A fraction between " + bonusPair[0].say + " and " + bonusPair[1].say, placeholder: "a/b" });
      var note = el("span", { class: "fl2-bonus-note", "aria-live": "polite" });
      var go = el("button", { type: "button", class: "btn btn-small", text: "Check bonus", onclick: function () {
        var v = parseFrac(input.value);
        if (isNaN(v)) { note.textContent = "Type a fraction like 5/8 or 1 1/3."; return; }
        if (v > bonusPair[0].value && v < bonusPair[1].value) { note.textContent = "Yes! " + input.value.trim() + " is between them. Bonus!"; K.mark(input, true); input.disabled = true; go.disabled = true; }
        else { note.textContent = "Not between them. Try again, or press Next."; K.mark(input, false); }
      } });
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
      bonus.innerHTML = "";
      bonus.appendChild(el("span", { text: "Bonus: name a number between " + bonusPair[0].label + " and " + bonusPair[1].label + " " }));
      bonus.appendChild(input); bonus.appendChild(go); bonus.appendChild(note);
      bonus.hidden = false;
      input.focus({ preventScroll: true });
    }
    function next() {
      if (index >= problems.length) return newRound();
      index++;
      if (index < problems.length) return show();
      var won = clean >= WIN;
      levels.mastery.result(won);
      tray.innerHTML = ""; lineBox.innerHTML = ""; bonus.hidden = true;
      progress.textContent = "Round over";
      setMessage("You lined up " + clean + " of " + problems.length + " cleanly. " + (won ? "Great work!" : "Try another round."), won ? "good" : "");
      nextBtn.textContent = "New round";
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return p; };
  }

  PuzzleLab.registerGame({
    id: "fraction-lineup",
    settingsKey: "fractionLineup",
    defaultLevel: "easy",
    title: "Fraction Line-Up",
    tagline: "Fractions on a number line",
    description: "Place fraction cards where they belong on a number line, from 0 to 1 or 0 to 2.",
    accent: 1,
    mount: mount
  });

  window.FractionLineup = { makeProblem: makeProblem, parseFrac: parseFrac };
})();

// Balance Mobiles and Fraction Mobiles: hanging mobiles where every bar balances.
// Both sides of a bar weigh the same. Students work out the missing weights.
//
//   Balance Mobiles:  each shape has a whole-number weight. Find them all.
//   Fraction Mobiles: two kinds of puzzle (students pick):
//     - Missing fraction: fraction weights hang on the mobile, one or more are
//       missing a number (3/4 = ?/8). Fill them in so the mobile balances.
//     - Fraction shapes:  like Balance Mobiles, but the whole mobile weighs 1,
//       so each shape weighs a fraction. Any equal fraction counts (2/8 = 1/4).
//
// The mobile tilts as students type: the heavier side drops. When every bar
// is level, the weights balance.
//
// Every puzzle is made fresh and checked so it has exactly one answer.
(function () {
  var el = PuzzleLab.el;
  var FM = window.FractionMath;
  var SVGNS = "http://www.w3.org/2000/svg";
  var SHAPE_NAMES = ["circle", "triangle", "square", "diamond"];
  var MAX_TILT = 14; // degrees

  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }

  function svg(tag, attrs, kids) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  // ---------- Making puzzles ----------
  // A mobile is a tree. A bar has a left and right side; a string has items
  // hanging one below the other. Items: { shape: i } or { tile: {n, d} }
  // or { blank: "A", n, d, hide: "n" | "d" }.

  var nextBarId = 1;
  function bar(left, right) {
    if (Math.random() < 0.5) { var t = left; left = right; right = t; }
    return { bar: true, id: nextBarId++, left: left, right: right };
  }

  // Every way to hang 1..len shapes on one string, as counts per shape.
  function allStrings(k, len) {
    var out = [];
    (function rec(i, cur, left) {
      if (i === k) { if (cur.some(function (c) { return c; })) out.push(cur.slice()); return; }
      for (var c = 0; c <= left; c++) { cur.push(c); rec(i + 1, cur, left - c); cur.pop(); }
    })(0, [], len);
    return out;
  }

  function stringNode(counts) {
    var items = [];
    // Group the same shapes together, in a random shape order.
    PuzzleLab.shuffle(counts.map(function (c, i) { return i; })).forEach(function (i) {
      for (var j = 0; j < counts[i]; j++) items.push({ shape: i });
    });
    return { items: items, counts: counts };
  }

  function countsOf(node, k) {
    if (!node.bar) return node.counts.slice();
    var a = countsOf(node.left, k), b = countsOf(node.right, k);
    return a.map(function (x, i) { return x + b[i]; });
  }

  function barRows(node, k, rows) {
    if (!node.bar) return rows;
    var a = countsOf(node.left, k), b = countsOf(node.right, k);
    rows.push(a.map(function (x, i) { return x - b[i]; }));
    barRows(node.left, k, rows); barRows(node.right, k, rows);
    return rows;
  }

  function rank(rows) {
    var m = rows.map(function (r) { return r.slice(); }), rk = 0, cols = m[0].length;
    for (var c = 0; c < cols && rk < m.length; c++) {
      var p = -1;
      for (var r = rk; r < m.length; r++) if (Math.abs(m[r][c]) > 1e-9) { p = r; break; }
      if (p < 0) continue;
      var t = m[p]; m[p] = m[rk]; m[rk] = t;
      for (r = 0; r < m.length; r++) if (r !== rk) {
        var f = m[r][c] / m[rk][c];
        for (var cc = c; cc < cols; cc++) m[r][cc] -= f * m[rk][cc];
      }
      rk++;
    }
    return rk;
  }

  // Shape puzzles: pick weights, then build bars whose sides weigh the same.
  // Structures: A bar(S,S); B bar(S, bar(S,S)); C bar(bar(S,S), bar(S,S)); D bar(S, bar(S, bar(S,S))).
  function shapePuzzle(rules) {
    for (var attempt = 0; attempt < 2000; attempt++) {
      var k = rules.k, values = [];
      while (values.length < k) { var v = randInt(1, rules.max); if (values.indexOf(v) === -1) values.push(v); }
      var byWeight = {};
      allStrings(k, rules.len).forEach(function (s) {
        var w = s.reduce(function (sum, c, i) { return sum + c * values[i]; }, 0);
        (byWeight[w] = byWeight[w] || []).push(s);
      });
      var pairWeights = Object.keys(byWeight).filter(function (w) { return byWeight[w].length >= 2; }).map(Number);
      if (!pairWeights.length) continue;
      var pair = function (w) {
        var list = PuzzleLab.shuffle(byWeight[w]);
        return bar(stringNode(list[0]), stringNode(list[1]));
      };
      var one = function (w) { return byWeight[w] ? stringNode(pick(byWeight[w])) : null; };
      var w = pick(pairWeights), tree = null, shape = pick(rules.structures);
      if (shape === "A") tree = pair(w);
      else if (shape === "B") { var s2 = one(2 * w); if (s2) tree = bar(s2, pair(w)); }
      else if (shape === "C") tree = bar(pair(w), pair(w));
      else if (shape === "D") { var m2 = one(2 * w), m4 = one(4 * w); if (m2 && m4) tree = bar(m4, bar(m2, pair(w))); }
      if (!tree) continue;

      var counts = countsOf(tree, k);
      if (counts.some(function (c) { return !c; })) continue; // every shape must hang somewhere
      var total = counts.reduce(function (sum, c, i) { return sum + c * values[i]; }, 0);
      if (rules.totals && rules.totals.indexOf(total) === -1) continue;
      var rows = barRows(tree, k, []), given = -1;
      if (rules.given === "one") {
        given = randInt(0, k - 1);
        rows.push(values.map(function (x, i) { return i === given ? 1 : 0; }));
      } else rows.push(counts);
      if (rank(rows) < k) continue; // more than one answer
      return { tree: tree, values: values, total: total, given: given, k: k };
    }
    return null;
  }

  function tile(f) { return { tile: f }; }
  function blank(id, f, hide) { return { blank: id, n: f.n, d: f.d, hide: hide }; }
  function str(items) { return { items: items }; }

  // Missing-fraction puzzles.
  function missingPuzzle(level) {
    var b, a, m, f;
    if (level === "easy") {
      // 3/4 = ?/8
      b = pick([2, 3, 4, 5, 6]); do { a = randInt(1, b - 1); } while (gcd(a, b) !== 1);
      m = pick([2, 3, 4]);
      return { tree: bar(str([tile({ n: a, d: b })]), str([blank("A", { n: a * m, d: b * m }, "n")])) };
    }
    if (level === "medium") {
      if (Math.random() < 0.5) {
        // 3/4 = ?/8 or 3/4 = 6/?
        b = pick([3, 4, 5, 6, 8]); do { a = randInt(1, b - 1); } while (gcd(a, b) !== 1);
        m = pick([2, 3, 4]);
        return { tree: bar(str([tile({ n: a, d: b })]), str([blank("A", { n: a * m, d: b * m }, Math.random() < 0.5 ? "n" : "d")])) };
      }
      // 3/4 = 1/4 + ?/8
      var D = pick([6, 8, 10, 12]), p, q;
      do { p = randInt(2, D - 1); q = randInt(1, p - 1); } while (gcd(p, D) === 1 && gcd(q, D) === 1);
      return { tree: bar(str([tile(FM.reduce({ n: p, d: D }))]), str([tile(FM.reduce({ n: q, d: D })), blank("A", { n: p - q, d: D }, "n")])) };
    }
    // Challenge: one side is 1 or 2 weights; the other side is a balanced bar with two blanks.
    var D2 = pick([4, 6, 8, 10, 12]), p2;
    do { p2 = randInt(1, D2 - 1); } while (gcd(p2, D2) === 1 && Math.random() < 0.5);
    var left;
    if (p2 >= 2 && Math.random() < 0.5) {
      var p1 = randInt(1, p2 - 1);
      left = str([tile(FM.reduce({ n: p1, d: D2 })), tile(FM.reduce({ n: p2 - p1, d: D2 }))]);
    } else left = str([tile(FM.reduce({ n: p2, d: D2 }))]);
    var half = FM.reduce({ n: p2, d: 2 * D2 });
    var mA = pick([1, 2, 3]), mB = pick([2, 3, 4]);
    if (mA === 1 && half.d === 2 * D2) mA = 2;
    return { tree: bar(left, bar(str([blank("A", { n: half.n * mA, d: half.d * mA }, "n")]), str([blank("B", { n: half.n * mB, d: half.d * mB }, "d")]))) };
  }

  // ---------- Levels ----------
  var SHAPE_RULES = {
    easy:      { k: 2, max: 9,  len: 3, structures: ["A"],      given: "total", reveals: 1 },
    medium:    { k: 3, max: 12, len: 3, structures: ["B"],      given: "total", reveals: 1 },
    challenge: { k: 4, max: 15, len: 4, structures: ["C", "D"], given: "one",   reveals: 0 }
  };
  // Fraction shapes: the whole mobile weighs 1, so the total must make tidy fractions.
  var FRACTION_SHAPE_RULES = {
    easy:      { k: 2, max: 6,  len: 3, structures: ["A"],      given: "total", reveals: 1, totals: [2, 3, 4, 5, 6, 8, 10, 12] },
    medium:    { k: 3, max: 8,  len: 3, structures: ["B"],      given: "total", reveals: 1, totals: [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24] },
    challenge: { k: 4, max: 10, len: 4, structures: ["C", "D"], given: "total", reveals: 0, totals: [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 48] }
  };
  var MISSING_REVEALS = { easy: 1, medium: 1, challenge: 0 };

  // ---------- Drawing the mobile ----------
  var ITEM = { shape: { w: 40, h: 40 }, tile: { w: 58, h: 56 } };
  var GAP = 6, HOOK = 16, PIVOT_DROP = 20, SPACE = 18;

  function itemSize(it) { return it.shape !== undefined ? ITEM.shape : ITEM.tile; }

  function measure(node) {
    if (!node.bar) {
      var w = 0, h = HOOK;
      node.items.forEach(function (it, i) { var s = itemSize(it); w = Math.max(w, s.w); h += s.h + (i ? GAP : 0); });
      node.lx = node.rx = w / 2; node.h = h;
      return node;
    }
    var l = measure(node.left), r = measure(node.right);
    node.arm = Math.max(34, (l.rx + r.lx + SPACE) / 2);
    node.lx = node.arm + l.lx; node.rx = node.arm + r.rx;
    node.h = PIVOT_DROP + Math.max(l.h, r.h) + node.arm * Math.sin(MAX_TILT * Math.PI / 180);
    return node;
  }

  function shapeIcon(i, cx, cy, r) {
    var cls = "mb-shape mb-s" + i;
    if (i === 0) return svg("circle", { class: cls, cx: cx, cy: cy, r: r });
    if (i === 1) return svg("polygon", { class: cls, points: [cx, cy - r, cx + r * 1.05, cy + r * 0.85, cx - r * 1.05, cy + r * 0.85].join(" ") });
    if (i === 2) return svg("rect", { class: cls, x: cx - r * 0.88, y: cy - r * 0.88, width: r * 1.76, height: r * 1.76, rx: 3 });
    return svg("polygon", { class: cls, points: [cx, cy - r * 1.1, cx + r * 1.1, cy, cx, cy + r * 1.1, cx - r * 1.1, cy].join(" ") });
  }

  function textNode(str, x, y, cls) { var t = svg("text", { x: x, y: y, class: cls, "text-anchor": "middle", "dominant-baseline": "central" }); t.textContent = str; return t; }

  function drawItem(g, it, cx, top, entered) {
    var s = itemSize(it);
    if (it.shape !== undefined) { g.appendChild(shapeIcon(it.shape, cx, top + s.h / 2, 17)); return; }
    var x = cx - s.w / 2, isBlank = it.blank !== undefined;
    g.appendChild(svg("rect", { class: "mb-tile" + (isBlank ? " mb-blank" : ""), x: x, y: top, width: s.w, height: s.h, rx: 8 }));
    var n = isBlank ? (it.hide === "n" ? (entered && entered.n) || "?" : it.n) : it.tile.n;
    var d = isBlank ? (it.hide === "d" ? (entered && entered.d) || "?" : it.d) : it.tile.d;
    var tc = "mb-tile-text" + (isBlank ? " on-blank" : "");
    g.appendChild(textNode(String(n), cx, top + 15, tc));
    g.appendChild(svg("line", { class: "mb-frac-line" + (isBlank ? " on-blank" : ""), x1: cx - 16, y1: top + s.h / 2, x2: cx + 16, y2: top + s.h / 2 }));
    g.appendChild(textNode(String(d), cx, top + s.h - 15, tc));
    if (isBlank) {
      g.appendChild(svg("circle", { class: "mb-badge", cx: x + 2, cy: top + 2, r: 10 }));
      g.appendChild(textNode(it.blank, x + 2, top + 2, "mb-badge-text"));
    }
  }

  // Draws a node hanging from (x, y). angles[id] is each bar's tilt in degrees.
  function drawNode(g, node, x, y, angles, entered) {
    if (!node.bar) {
      var top = y + HOOK;
      g.appendChild(svg("line", { class: "mb-string", x1: x, y1: y, x2: x, y2: top }));
      node.items.forEach(function (it, i) {
        var s = itemSize(it);
        if (i) { g.appendChild(svg("line", { class: "mb-string", x1: x, y1: top - GAP, x2: x, y2: top })); }
        drawItem(g, it, x, top, it.blank ? entered[it.blank] : null);
        top += s.h + GAP;
      });
      return;
    }
    var py = y + PIVOT_DROP, t = (angles[node.id] || 0) * Math.PI / 180;
    var dx = node.arm * Math.cos(t), dy = node.arm * Math.sin(t);
    g.appendChild(svg("line", { class: "mb-string", x1: x, y1: y, x2: x, y2: py }));
    drawNode(g, node.left, x - dx, py - dy, angles, entered);
    drawNode(g, node.right, x + dx, py + dy, angles, entered);
    g.appendChild(svg("line", { class: "mb-bar", x1: x - dx, y1: py - dy, x2: x + dx, y2: py + dy }));
    g.appendChild(svg("circle", { class: "mb-pivot", cx: x, cy: py, r: 4 }));
  }

  function forEachBar(node, fn) { if (node.bar) { fn(node); forEachBar(node.left, fn); forEachBar(node.right, fn); } }

  // Weight of a node from the student's current answers; null if any part is unknown.
  function weightOf(node, valueOf) {
    if (node.bar) {
      var a = weightOf(node.left, valueOf), b = weightOf(node.right, valueOf);
      return a === null || b === null ? null : a + b;
    }
    var sum = 0;
    for (var i = 0; i < node.items.length; i++) {
      var v = valueOf(node.items[i]);
      if (v === null) return null;
      sum += v;
    }
    return sum;
  }

  // Words for screen readers.
  function describe(node, valueText) {
    if (!node.bar) {
      var parts = {}, order = [];
      node.items.forEach(function (it) {
        var key = valueText(it);
        if (!parts[key]) { parts[key] = 0; order.push(key); }
        parts[key]++;
      });
      return order.map(function (k) { return parts[k] + " " + k; }).join(", ");
    }
    return "a bar (left side: " + describe(node.left, valueText) + "; right side: " + describe(node.right, valueText) + ")";
  }

  // ---------- The game screen ----------
  function makeMount(gameId, modes) {
    return function mount(root, pack, levelInfo) {
      var level = levelInfo.level;
      var modeKey = "puzzleLab.mode." + gameId;
      var mode = modes.length > 1 ? (PackLoader.safeGet(modeKey) || modes[0].id) : modes[0].id;
      if (!modes.some(function (m) { return m.id === mode; })) mode = modes[0].id;

      var howTo = el("p", { class: "how-to" });
      root.appendChild(howTo);
      var levels = PuzzleLab.levelPicker(gameId, levelInfo, function (lv) { level = lv; newPuzzle(); });
      root.appendChild(levels);

      var modeButtons = {};
      if (modes.length > 1) {
        var modeRow = el("div", { class: "button-row mb-modes", role: "group", "aria-label": "Kind of puzzle" });
        modes.forEach(function (m) {
          modeButtons[m.id] = el("button", { type: "button", class: "btn", "aria-pressed": m.id === mode ? "true" : "false", text: m.name, onclick: function () {
            if (mode === m.id) return;
            giveUpIfStarted();
            mode = m.id; if (!levelInfo.demo) PackLoader.safeSet(modeKey, mode);
            Object.keys(modeButtons).forEach(function (k) { modeButtons[k].setAttribute("aria-pressed", k === mode ? "true" : "false"); });
            newPuzzle();
          } });
          modeRow.appendChild(modeButtons[m.id]);
        });
        root.appendChild(modeRow);
      }

      var stage = el("div", { class: "mb-stage" });
      var desc = el("p", { class: "sr-only" });
      var prompt = el("p", { class: "mb-prompt" });
      var answers = el("div", { class: "mb-answers" });
      var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
      var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
      var hintBtn = el("button", { type: "button", class: "btn", onclick: hint });
      var showBtn = el("button", { type: "button", class: "btn", text: "Show answer", onclick: showAnswer });
      var newBtn = el("button", { type: "button", class: "btn", text: "New puzzle", onclick: function () { giveUpIfStarted(); newPuzzle(); } });
      var side = el("div", { class: "mb-side" }, [prompt, answers, el("div", { class: "button-row mb-buttons" }, [checkBtn, hintBtn, showBtn, newBtn]), message]);
      root.appendChild(el("div", { class: "mb-layout" }, [el("div", { class: "mb-stage-wrap" }, [stage, desc]), side]));

      var puzzle, inputs, started, solved, revealsLeft, angles, raf = 0;

      function current() { return modes.filter(function (m) { return m.id === mode; })[0]; }

      function giveUpIfStarted() { if (started && !solved) levels.mastery.result(false); }

      function newPuzzle() {
        var m = current();
        howTo.textContent = m.howTo;
        puzzle = m.make(level);
        measure(puzzle.tree);
        inputs = [];
        started = false; solved = false;
        revealsLeft = m.reveals(level);
        angles = {};
        message.textContent = ""; message.className = "message";
        answers.innerHTML = "";
        prompt.textContent = m.prompt(puzzle, level);
        m.buildAnswers(puzzle, answers, inputs, onInput);
        desc.textContent = "The mobile: " + describe(puzzle.tree, function (it) { return m.itemWords(it, puzzle); }) + ".";
        [checkBtn, hintBtn, showBtn].forEach(function (b) { b.disabled = false; });
        updateHint();
        retarget(true);
      }

      function updateHint() {
        hintBtn.textContent = "Hint (" + revealsLeft + ")";
        hintBtn.hidden = current().reveals(level) === 0;
        hintBtn.disabled = solved || revealsLeft <= 0;
      }

      function onInput(inp) {
        started = true;
        inp.box.classList.remove("mb-wrong", "mb-right");
        if (message.className.indexOf("bad") !== -1) { message.textContent = ""; message.className = "message"; }
        retarget(false);
      }

      // ----- tilt -----
      function retarget(jump) {
        var m = current(), valueOf = function (it) { return m.valueOf(it, puzzle, inputs); };
        var targets = {};
        forEachBar(puzzle.tree, function (b) {
          var wl = weightOf(b.left, valueOf), wr = weightOf(b.right, valueOf), t = 0;
          if (wl !== null && wr !== null) {
            var diff = wr - wl, big = Math.max(Math.abs(wl), Math.abs(wr), 1e-9);
            if (Math.abs(diff) > 1e-9) t = (diff > 0 ? 1 : -1) * Math.min(MAX_TILT, 4 + 10 * Math.abs(diff) / big);
          }
          targets[b.id] = t;
        });
        if (jump) { angles = targets; render(); return; }
        cancelAnimationFrame(raf);
        (function step() {
          var moving = false;
          Object.keys(targets).forEach(function (id) {
            var a = angles[id] || 0, t = targets[id];
            if (Math.abs(t - a) > 0.05) { angles[id] = a + (t - a) * 0.2; moving = true; } else angles[id] = t;
          });
          render();
          if (moving) raf = requestAnimationFrame(step);
        })();
      }

      function render() {
        var tree = puzzle.tree, pad = 14, top = puzzle.topLabel ? 50 : 10;
        var width = tree.lx + tree.rx + pad * 2, height = top + tree.h + pad;
        var x = pad + tree.lx;
        var g = svg("g");
        if (puzzle.topLabel) {
          g.appendChild(svg("line", { class: "mb-string", x1: x, y1: 0, x2: x, y2: 4 }));
          g.appendChild(svg("circle", { class: "mb-total", cx: x, cy: 26, r: 22 }));
          g.appendChild(textNode(puzzle.topLabel, x, 26, "mb-total-text"));
          g.appendChild(svg("line", { class: "mb-string", x1: x, y1: 48, x2: x, y2: top }));
        } else g.appendChild(svg("line", { class: "mb-string", x1: x, y1: 0, x2: x, y2: top }));
        drawNode(g, tree, x, top, angles, current().entered ? current().entered(inputs) : {});
        var s = svg("svg", { viewBox: "0 0 " + width + " " + height, class: "mb-svg", role: "img", "aria-label": "Mobile" }, [g]);
        s.style.maxWidth = Math.round(width * 1.7) + "px";
        stage.innerHTML = "";
        stage.appendChild(s);
      }

      // ----- buttons -----
      function check() {
        if (solved) return;
        var m = current(), empty = 0, wrong = 0, notes = [];
        inputs.forEach(function (inp) {
          if (inp.locked) return;
          var r = m.judge(inp, puzzle);
          inp.box.classList.remove("mb-wrong", "mb-right");
          if (r === "empty") empty++;
          else if (r === "wrong") { wrong++; inp.box.classList.add("mb-wrong"); }
          else { inp.box.classList.add("mb-right"); if (typeof r === "string" && r !== "right") notes.push(r); }
        });
        if (empty) { setMsg("Fill in every box first.", "bad"); return; }
        if (wrong) { setMsg(wrong === 1 ? "Not yet: 1 answer needs another look. Watch which side tips down." : "Not yet: " + wrong + " answers need another look. Watch which side tips down.", "bad"); return; }
        solved = true;
        finish();
        setMsg("Balanced! You found every weight." + (notes.length ? " " + notes.join("  ") : ""), "good");
        levels.mastery.result(true);
      }

      function hint() {
        if (solved || revealsLeft <= 0) return;
        var m = current();
        var open = inputs.filter(function (inp) { if (inp.locked) return false; var r = m.judge(inp, puzzle); return r === "empty" || r === "wrong"; });
        if (!open.length) { setMsg("Everything you typed is right. Press Check!", "good"); return; }
        var inp = pick(open);
        m.fill(inp, puzzle);
        inp.locked = true; inp.field.readOnly = true;
        inp.box.classList.remove("mb-wrong"); inp.box.classList.add("mb-given");
        revealsLeft--; started = true;
        updateHint();
        retarget(false);
      }

      function showAnswer() {
        if (solved) return;
        if (!window.confirm("Show the answer? This puzzle won't count as a win.")) return;
        var m = current();
        inputs.forEach(function (inp) { if (!inp.locked) m.fill(inp, puzzle); inp.box.classList.remove("mb-wrong"); });
        solved = true;
        finish();
        setMsg("Here is the answer. Every bar is level now. Try a new puzzle!", "");
        levels.mastery.result(false);
        retarget(false);
      }

      function finish() {
        inputs.forEach(function (inp) { inp.field.readOnly = true; });
        [checkBtn, hintBtn, showBtn].forEach(function (b) { b.disabled = true; });
        retarget(false);
      }

      function setMsg(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }

      newPuzzle();
      // For testing in the browser console.
      PuzzleLab._mobiles.current = function () { return { puzzle: puzzle, inputs: inputs, mode: mode, solved: solved }; };
      if (levelInfo.demo) levelInfo.demo.peek = PuzzleLab._mobiles.current;
      return function () { cancelAnimationFrame(raf); };
    };
  }

  // ---------- Answer boxes ----------
  function shapeLabel(i) {
    var s = svg("svg", { viewBox: "0 0 40 40", class: "mb-icon", "aria-hidden": "true" }, [shapeIcon(i, 20, 20, 15)]);
    return s;
  }

  function numberField(label, isFraction, onInput, inp) {
    var f = el("input", {
      type: "text", class: "mb-input", "aria-label": label, autocomplete: "off", spellcheck: "false",
      inputmode: isFraction ? "text" : "numeric", maxlength: isFraction ? "7" : "3"
    });
    f.addEventListener("input", function () { onInput(inp); });
    return f;
  }

  // Shape puzzles, with whole numbers or fractions.
  function shapeMode(fractions) {
    var rulesFor = function (level) { return (fractions ? FRACTION_SHAPE_RULES : SHAPE_RULES)[level]; };
    function answerOf(i, p) { return fractions ? FM.reduce({ n: p.values[i], d: p.total }) : { n: p.values[i], d: 1 }; }
    function parse(inp) {
      var t = inp.field.value.trim();
      if (!t) return null;
      if (!fractions) return /^\d+$/.test(t) ? { n: Number(t), d: 1 } : false;
      var r = FM.parseNumber(t);
      return r.ok && r.value.d > 0 ? r.value : false;
    }
    return {
      howTo: fractions
        ? "The whole mobile weighs 1. Each bar balances: both sides weigh the same. What fraction does each shape weigh?"
        : "Each bar balances: both sides weigh the same. Find the weight of each shape. The mobile tips toward the heavier side.",
      reveals: function (level) { return rulesFor(level).reveals; },
      make: function (level) {
        var rules = rulesFor(level), p = null;
        while (!p) p = shapePuzzle(rules);
        p.topLabel = fractions ? "1" : (p.given === -1 ? String(p.total) : "");
        return p;
      },
      prompt: function (p) {
        if (fractions) return "The whole mobile weighs 1. Type fractions like 1/4.";
        return p.given === -1 ? "The whole mobile weighs " + p.total + "." : "One weight is given. Use it to find the others.";
      },
      itemWords: function (it) { return SHAPE_NAMES[it.shape] + "(s)"; },
      buildAnswers: function (p, box, inputs, onInput) {
        for (var i = 0; i < p.k; i++) {
          var inp = { shape: i };
          inp.field = numberField(SHAPE_NAMES[i] + " weighs", fractions, onInput, inp);
          inp.box = el("label", { class: "mb-answer" }, [shapeLabel(i), el("span", { class: "mb-eq", text: "=" }), inp.field]);
          if (i === p.given) {
            inp.field.value = String(p.values[i]); inp.field.readOnly = true; inp.locked = true;
            inp.box.classList.add("mb-given");
            inp.box.appendChild(el("span", { class: "mb-given-note", text: "given" }));
          }
          inputs.push(inp); box.appendChild(inp.box);
        }
      },
      valueOf: function (it, p, inputs) {
        var v = parse(inputs[it.shape]);
        return v ? v.n / v.d : null;
      },
      judge: function (inp, p) {
        var v = parse(inp);
        if (v === null) return "empty";
        var ans = answerOf(inp.shape, p);
        if (!v || !FM.equal(v, ans)) return "wrong";
        if (fractions && (v.n !== ans.n || v.d !== ans.d)) return v.n + "/" + v.d + " = " + FM.text(ans) + ".";
        return "right";
      },
      fill: function (inp, p) { inp.field.value = FM.text(answerOf(inp.shape, p)); }
    };
  }

  // Missing-fraction puzzles.
  var missingMode = {
    howTo: "Each bar balances: both sides weigh the same. Fill in the missing numbers so the fractions balance. The mobile tips toward the heavier side.",
    reveals: function (level) { return MISSING_REVEALS[level]; },
    make: function (level) {
      var p = missingPuzzle(level);
      p.blanks = [];
      (function walk(n) { if (n.bar) { walk(n.left); walk(n.right); } else n.items.forEach(function (it) { if (it.blank) p.blanks.push(it); }); })(p.tree);
      p.blanks.sort(function (a, b) { return a.blank < b.blank ? -1 : 1; });
      p.topLabel = "";
      return p;
    },
    prompt: function (p) { return p.blanks.length > 1 ? "Find the missing numbers in A and B." : "Find the missing number in A."; },
    itemWords: function (it) {
      if (it.tile) return "weight " + it.tile.n + "/" + it.tile.d;
      return "weight " + it.blank + ": " + (it.hide === "n" ? "?" : it.n) + "/" + (it.hide === "d" ? "?" : it.d);
    },
    buildAnswers: function (p, box, inputs, onInput) {
      p.blanks.forEach(function (b) {
        var inp = { item: b };
        inp.field = numberField(b.blank + (b.hide === "n" ? " top number" : " bottom number"), false, onInput, inp);
        var top = b.hide === "n" ? inp.field : el("span", { class: "mb-fixed", text: String(b.n) });
        var bot = b.hide === "d" ? inp.field : el("span", { class: "mb-fixed", text: String(b.d) });
        inp.box = el("label", { class: "mb-answer" }, [
          el("span", { class: "mb-letter", text: b.blank }), el("span", { class: "mb-eq", text: "=" }),
          el("span", { class: "fr mb-fr" }, [el("span", { class: "fr-top" }, [top]), el("span", { class: "fr-bot" }, [bot])])
        ]);
        inputs.push(inp); box.appendChild(inp.box);
      });
    },
    entered: function (inputs) {
      var out = {};
      inputs.forEach(function (inp) {
        var v = inp.field.value.trim(), b = inp.item;
        if (/^\d+$/.test(v)) out[b.blank] = b.hide === "n" ? { n: v } : { d: v };
      });
      return out;
    },
    valueOf: function (it, p, inputs) {
      if (it.tile) return it.tile.n / it.tile.d;
      if (it.shape !== undefined) return null;
      var inp = inputs.filter(function (x) { return x.item === it; })[0];
      var v = inp.field.value.trim();
      if (!/^\d+$/.test(v) || Number(v) === 0 && it.hide === "d") return null;
      return it.hide === "n" ? Number(v) / it.d : it.n / Number(v);
    },
    judge: function (inp) {
      var v = inp.field.value.trim(), b = inp.item;
      if (!v) return "empty";
      return Number(v) === (b.hide === "n" ? b.n : b.d) && /^\d+$/.test(v) ? "right" : "wrong";
    },
    fill: function (inp) { var b = inp.item; inp.field.value = String(b.hide === "n" ? b.n : b.d); }
  };

  function asMode(id, name, m) { return Object.assign({ id: id, name: name }, m); }

  PuzzleLab.registerGame({
    id: "balance-mobiles",
    settingsKey: "balanceMobiles",
    defaultLevel: "easy",
    title: "Balance Mobiles",
    description: "Every bar balances. Find the weight of each shape.",
    accent: 4,
    mount: makeMount("balance-mobiles", [asMode("shapes", "Shapes", shapeMode(false))])
  });

  PuzzleLab.registerGame({
    id: "fraction-mobiles",
    settingsKey: "fractionMobiles",
    defaultLevel: "easy",
    title: "Fraction Mobiles",
    description: "Balance a mobile with fractions. Find missing numbers and equivalent fractions.",
    accent: 1,
    mount: makeMount("fraction-mobiles", [
      asMode("missing", "Missing fraction", missingMode),
      asMode("shapes", "Fraction shapes", shapeMode(true))
    ])
  });

  // For testing in the browser console.
  PuzzleLab._mobiles = { shapePuzzle: shapePuzzle, missingPuzzle: missingPuzzle, rank: rank, SHAPE_RULES: SHAPE_RULES, FRACTION_SHAPE_RULES: FRACTION_SHAPE_RULES, countsOf: countsOf, barRows: barRows };
})();

// Balance Mobiles and Fraction Mobiles: hanging mobiles where every bar balances.
// Both sides of a bar weigh the same. Students work out the missing weights.
//
//   Balance Mobiles:  each shape has a whole-number weight. Find them all.
//   Fraction Mobiles: two kinds of puzzle (students pick):
//     - Missing fraction: fraction weights hang on the mobile, one or more are
//       missing a number (3/4 = ?/8). Fill them in so the mobile balances.
//     - Fraction shapes:  like Balance Mobiles, but the whole mobile weighs 1,
//       so each shape weighs a fraction. Any equal fraction counts (2/8 = 1/4).
//     - Fraction pieces: one side holds a shaded fraction (like 3/4). Students
//       hang fraction pieces (1/2, 1/4 ...) on the other side until it
//       balances. Any set of pieces that balances is right.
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
  var MAX_TILT = 30; // degrees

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

  // How fraction pieces look: "circles", "bars" or "squares", and whether labels show.
  var DRAW = { look: "circles", labels: true };
  var SIDE_LABEL = 30; // room beside each piece for its label, on the outside of the mobile
  function pieceSize() {
    if (DRAW.look === "bars") return { w: 76, h: 30 };
    if (DRAW.look === "squares") return { w: 52, h: 46 };
    return { w: 52, h: 48 };
  }
  function itemSize(it) {
    if (it.piece || it.slot) return pieceSize();
    return it.shape !== undefined ? ITEM.shape : ITEM.tile;
  }

  // dir: which way is "outside" for this string (-1 = hangs on a bar's left end, 1 = right end).
  function measure(node, dir) {
    if (!node.bar) {
      var w = 0, h = HOOK, beside = 0;
      node.items.forEach(function (it, i) {
        var s = itemSize(it); w = Math.max(w, s.w); h += s.h + (i ? GAP : 0);
        if (it.piece || it.slot) beside = SIDE_LABEL;
      });
      node.dir = dir < 0 ? -1 : 1;
      node.lx = w / 2 + (node.dir < 0 ? beside : 0); node.rx = w / 2 + (node.dir > 0 ? beside : 0); node.h = h;
      return node;
    }
    var l = measure(node.left, -1), r = measure(node.right, 1);
    node.arm = Math.max(38, (l.rx + r.lx + SPACE) / 2);
    node.lx = node.arm + l.lx; node.rx = node.arm + r.rx;
    // A bar hanging from another bar needs a longer string, so it can tip without hitting the bar above.
    node.drop = dir ? Math.max(PIVOT_DROP, Math.round(node.arm + 16)) : PIVOT_DROP;
    node.h = node.drop + Math.max(l.h, r.h) + node.arm * Math.sin(MAX_TILT * Math.PI / 180);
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

  function drawItem(g, it, cx, top, entered, dir) {
    if (it.piece || it.slot) { drawPieceItem(g, it, cx, top, dir); return; }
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
        drawItem(g, it, x, top, it.blank ? entered[it.blank] : null, node.dir);
        top += s.h + GAP;
      });
      return;
    }
    var py = y + (node.drop || PIVOT_DROP), t = (angles[node.id] || 0) * Math.PI / 180;
    var dx = node.arm * Math.cos(t), dy = node.arm * Math.sin(t);
    g.appendChild(svg("line", { class: "mb-string", x1: x, y1: y, x2: x, y2: py }));
    drawNode(g, node.left, x - dx, py - dy, angles, entered);
    drawNode(g, node.right, x + dx, py + dy, angles, entered);
    g.appendChild(svg("line", { class: "mb-bar", x1: x - dx, y1: py - dy, x2: x + dx, y2: py + dy }));
    g.appendChild(drawLevel(x, py, angles[node.id] || 0, LEVEL[node.id]));
  }

  // A small spirit level set into the middle of each bar, in front of it. It tilts with the bar, and the bubble floats
  // toward the higher (lighter) side. It turns green when both sides weigh exactly the same.
  var LEVEL = {};

  // A soft "ding" when a bar comes level. Off switch saved on this device.
  // Teacher setting (pack.settings.sound): "on" = on by default, "off" = off by
  // default, "never" = always off and the switch is hidden. A student's own
  // choice on this Chromebook wins unless the teacher chose "never".
  var SOUND_KEY = "puzzleLab.mobilesSound", audioCtx = null, SOUND_SETTING = "on";
  function soundOn() {
    if (SOUND_SETTING === "never") return false;
    var mine = PackLoader.safeGet(SOUND_KEY);
    if (mine === "on" || mine === "off") return mine === "on";
    return SOUND_SETTING !== "off";
  }
  function ding() {
    if (!soundOn()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      [880, 1320].forEach(function (hz, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "sine"; o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(i ? 0.03 : 0.07, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + 1);
      });
    } catch (e) { /* no sound on this device */ }
  }
  function drawLevel(x, py, deg, state) {
    var w = 30, h = 6, y = py - h / 2, room = w / 2 - h / 2; // as thick as the bar (6)
    var push = Math.max(-1, Math.min(1, deg / (MAX_TILT * 0.6)));
    var g = svg("g", { class: "mb-level" + (state === "level" ? " is-level" : ""), transform: "rotate(" + deg.toFixed(2) + " " + x + " " + py + ")", "aria-hidden": "true" });
    g.appendChild(svg("rect", { class: "mb-level-vial", x: x - w / 2, y: y, width: w, height: h, rx: h / 2 }));
    g.appendChild(svg("line", { class: "mb-level-mark", x1: x - 4, y1: y + 0.5, x2: x - 4, y2: y + h - 0.5 }));
    g.appendChild(svg("line", { class: "mb-level-mark", x1: x + 4, y1: y + 0.5, x2: x + 4, y2: y + h - 0.5 }));
    g.appendChild(svg("circle", { class: "mb-level-bubble", cx: x - push * room, cy: y + h / 2, r: 2.6 }));
    return g;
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
      SOUND_SETTING = (pack && pack.settings && pack.settings.sound) || "on";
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
      var soundBtn = el("button", { type: "button", class: "btn btn-small mb-sound", onclick: function () {
        PackLoader.safeSet(SOUND_KEY, soundOn() ? "off" : "on"); showSound(); if (soundOn()) ding();
      } });
      function showSound() { var on = soundOn(); soundBtn.textContent = on ? "Balance ding: on" : "Balance ding: off"; soundBtn.setAttribute("aria-pressed", on ? "true" : "false"); }
      showSound();
      var side = el("div", { class: "mb-side" }, [prompt, answers, el("div", { class: "button-row mb-buttons" }, [checkBtn, hintBtn, showBtn, newBtn]), message, el("div", { class: "mb-sound-row", hidden: SOUND_SETTING === "never" }, [soundBtn])]);
      root.appendChild(el("div", { class: "mb-layout" }, [el("div", { class: "mb-stage-wrap" }, [stage, desc]), side]));

      var puzzle, inputs, started, solved, wonOnce, revealsLeft, angles, raf = 0;

      function layout() {
        DRAW = { look: puzzle.look || "circles", labels: puzzle.labels !== false };
        measure(puzzle.tree);
      }

      // What a mode with its own controls (Fraction pieces) can do.
      var api = {
        changed: function () {
          started = true;
          if (message.className.indexOf("bad") !== -1) setMsg("", "");
          layout(); retarget(false);
        },
        redraw: function () { layout(); retarget(false); },
        setMsg: function (t, kind) { setMsg(t, kind); },
        solved: function () { return solved; },
        win: function (first) {
          solved = true; wonOnce = true;
          [checkBtn, hintBtn, showBtn].forEach(function (b) { b.disabled = true; });
          if (first) levels.mastery.result(true);
        },
        reopen: function () { solved = false; checkBtn.disabled = false; },
        setLook: function (look) {
          if (!levelInfo.demo) PackLoader.safeSet("puzzleLab.piecesLook", look);
          puzzle.look = look;
          answers.innerHTML = "";
          current().buildAnswers(puzzle, answers, inputs, onInput, api);
          layout(); retarget(true);
        }
      };
      stage.addEventListener("click", function (e) {
        var m = current(), t = e.target && e.target.closest ? e.target.closest("[data-side]") : null;
        if (t && m.custom && !solved) m.custom.removeAt(api, puzzle, Number(t.getAttribute("data-side")), Number(t.getAttribute("data-i")));
      });

      function current() { return modes.filter(function (m) { return m.id === mode; })[0]; }

      function giveUpIfStarted() { if (started && !solved && !wonOnce) levels.mastery.result(false); }

      function newPuzzle() {
        var m = current();
        howTo.textContent = m.howTo;
        puzzle = m.make(level, pack);
        if (m.custom) { puzzle.look = levelInfo.demo ? "circles" : (PackLoader.safeGet("puzzleLab.piecesLook") || "circles"); }
        wonOnce = false;
        layout();
        inputs = [];
        started = false; solved = false;
        revealsLeft = m.reveals(level);
        angles = {};
        message.textContent = ""; message.className = "message";
        answers.innerHTML = "";
        prompt.textContent = m.prompt(puzzle, level);
        m.buildAnswers(puzzle, answers, inputs, onInput, api);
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
        var targets = {}, newlyLevel = false;
        forEachBar(puzzle.tree, function (b) {
          var wl = weightOf(b.left, valueOf), wr = weightOf(b.right, valueOf), t = 0;
          var was = LEVEL[b.id];
          LEVEL[b.id] = "";
          if (wl !== null && wr !== null) {
            var diff = wr - wl, big = Math.max(Math.abs(wl), Math.abs(wr), 1e-9);
            // Even a tiny difference tips at least 12 degrees, so it is easy to see.
            if (Math.abs(diff) > 1e-9) t = (diff > 0 ? 1 : -1) * Math.min(MAX_TILT, 12 + 18 * Math.abs(diff) / big);
            else LEVEL[b.id] = "level";
          }
          if (LEVEL[b.id] === "level" && was !== "level") newlyLevel = true;
          targets[b.id] = t;
        });
        if (newlyLevel && !jump) ding();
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
        DRAW = { look: puzzle.look || "circles", labels: puzzle.labels !== false };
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
        s.style.maxWidth = Math.round(width * (puzzle.look ? 2.6 : 1.7)) + "px";
        stage.innerHTML = "";
        stage.appendChild(s);
      }

      // ----- buttons -----
      function check() {
        if (solved) return;
        var m = current(), empty = 0, wrong = 0, notes = [];
        if (m.custom) { m.custom.check(api, puzzle); return; }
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
        if (m.custom) { m.custom.hint(api, puzzle); revealsLeft--; started = true; updateHint(); return; }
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
        if (m.custom) m.custom.show(api, puzzle);
        inputs.forEach(function (inp) { if (!inp.locked) m.fill(inp, puzzle); inp.box.classList.remove("mb-wrong"); });
        solved = true;
        finish();
        setMsg(m.custom ? "Here is one answer. There are other ways too! Try a new puzzle." : "Here is the answer. Every bar is level now. Try a new puzzle!", "");
        if (!wonOnce) levels.mastery.result(false);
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

  // ---------- Fraction pieces ----------
  // One side of the mobile holds a shaded fraction. Students hang unit
  // pieces (1/2, 1/3, 1/4 ...) on the other side until it balances.
  // Any set of pieces that balances is right.
  var PIECE_DENS = [2, 3, 4, 5, 6, 8, 10, 12];
  var DEFAULT_PIECES = [2, 3, 4, 6, 8, 12];
  var PIECE_NAMES = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths", 12: "twelfths" };
  var PIECE_FAMILIES = {
    easy: [[2, 4]],
    medium: [[2, 4, 8], [3, 6], [2, 3, 6], [2, 4], [3, 6, 12], [2, 6], [4, 8], [2, 5, 10], [2, 4, 12]],
    challenge: [[2, 4, 8], [3, 6, 12], [2, 3, 6], [2, 4, 8, 12], [2, 6, 12], [4, 8, 12], [2, 3, 12]]
  };
  var MAX_ON_SIDE = 8;

  function lcm(a, b) { return a / gcd(a, b) * b; }
  function frac(n, d) { var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function addF(a, b) { return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sumF(list) { return list.reduce(function (s, x) { return addF(s, x); }, { n: 0, d: 1 }); }
  function sameF(a, b) { return a.n * b.d === b.n * a.d; }
  function fText(f) { return f.d === 1 ? String(f.n) : f.n + "/" + f.d; }

  // The fewest unit pieces (1/d, d in dens) that add up to t. With atLeast2,
  // one piece that IS t doesn't count. Returns a list of fractions, or null.
  function fewest(t, dens, atLeast2) {
    var L = dens.reduce(lcm, t.d), k = t.n * (L / t.d);
    if (k > 3000) return null;
    var best = [0], from = [0];
    for (var v = 1; v <= k; v++) {
      best[v] = Infinity;
      dens.forEach(function (d) { var c = L / d; if (c <= v && best[v - c] + 1 < best[v]) { best[v] = best[v - c] + 1; from[v] = d; } });
    }
    var first = from[k];
    if (atLeast2 && best[k] === 1) {
      var b2 = Infinity; first = 0;
      dens.forEach(function (d) { var c = L / d; if (c < k && best[k - c] + 1 < b2) { b2 = best[k - c] + 1; first = d; } });
    }
    if (!first || !isFinite(best[k])) return null;
    var out = [{ n: 1, d: first }], rest = k - L / first;
    while (rest > 0) { if (!isFinite(best[rest])) return null; out.push({ n: 1, d: from[rest] }); rest -= L / from[rest]; }
    return out;
  }

  function piecesPuzzle(level, allowed) {
    allowed = (allowed || []).filter(function (d) { return PIECE_DENS.indexOf(d) !== -1; });
    if (allowed.length < 1) allowed = DEFAULT_PIECES.slice();
    var fams = PIECE_FAMILIES[level].filter(function (f) { return f.every(function (d) { return allowed.indexOf(d) !== -1; }); });
    var sorted = allowed.slice().sort(function (a, b) { return a - b; });
    var fam = fams.length ? pick(fams).slice() : sorted.slice(0, level === "easy" ? 2 : 3);
    var tray = fam.slice();
    if (level === "medium") {
      var extra = allowed.filter(function (d) { return fam.indexOf(d) === -1; });
      if (extra.length && Math.random() < 0.8) tray.push(pick(extra));
    }
    tray.sort(function (a, b) { return a - b; });
    var L = fam.reduce(lcm, 1), cands = [];
    for (var q = 1; q <= 12; q++) if (L % q === 0) for (var p = 1; p <= q; p++) if (gcd(p, q) === 1) cands.push({ n: p, d: q });
    var two = level === "challenge";
    var ok = cands.filter(function (t) {
      if (level === "easy" && [1, 2, 4].indexOf(t.d) === -1) return false;
      if (two) { var h = fewest(frac(t.n, t.d * 2), fam, false); return h && h.length >= 2 && h.length <= 4; }
      var f = fewest(t, fam, true);
      return f && f.length >= 2 && f.length <= (level === "easy" ? 4 : 5);
    });
    if (!ok.length) ok = [{ n: 1, d: 1 }];
    // A whole (1) comes up often on Easy.
    var target = level === "easy" && Math.random() < 0.4 && ok.some(function (t) { return t.d === 1; }) ? { n: 1, d: 1 } : pick(ok);
    var need = two ? frac(target.n, target.d * 2) : target;
    var sides = (two ? ["A", "B"] : [""]).map(function (label) { return { open: true, label: label, pieces: [], items: [], need: need }; });
    var tgt = { items: [{ piece: target, fixed: true }] };
    var tree = two ? bar(tgt, bar(sides[0], sides[1])) : bar(tgt, sides[0]);
    var min = sides.reduce(function (s, side) { var f = fewest(side.need, tray, !two); return s + (f ? f.length : 0); }, 0);
    return { tree: tree, sides: sides, target: target, tray: tray, min: min, labels: level !== "challenge", found: [], active: 0 };
  }

  function syncSide(side, si) {
    if (side.merged) side.items = [{ piece: sumF(side.pieces), segs: side.pieces, merged: true }];
    else if (!side.pieces.length) side.items = [{ slot: true, label: side.label, drop: si }];
    else side.items = side.pieces.map(function (f, i) { return { piece: f, side: si, index: i, drop: si }; });
  }

  // ----- drawing pieces -----
  // Shaded parts have a solid outline; the part that is not shaded has a dotted outline.
  function arcPt(cx, cy, r, turn) { var a = (turn * 360 - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function wedge(cx, cy, r, t0, t1, cls) {
    if (t1 - t0 >= 1 - 1e-9) return svg("circle", { class: cls, cx: cx, cy: cy, r: r });
    var p0 = arcPt(cx, cy, r, t0), p1 = arcPt(cx, cy, r, t1);
    return svg("path", { class: cls, d: "M" + cx + " " + cy + " L" + p0.join(" ") + " A" + r + " " + r + " 0 " + (t1 - t0 > 0.5 ? 1 : 0) + " 1 " + p1.join(" ") + " Z" });
  }
  // segs: the shaded parts in order (fractions). grid: show the empty part split into 1/grid parts.
  function drawShape(g, look, cx, cy, size, segs, grid) {
    var total = sumF(segs), done = total.n / total.d, t = 0;
    if (look === "squares") {
      // A square split into a grid of equal cells (fourths 2x2, sixths 2x3, twelfths 3x4),
      // filled one column at a time.
      var S = size.s, sx = cx - S / 2, sy = cy - S / 2;
      var D = segs.reduce(function (m, sg) { return lcm(m, sg.d); }, grid || 1);
      var dim = gridDims(D), rows = dim[0], cw = S / dim[1], ch = S / rows;
      var cell = function (k, cls) { return svg("rect", { class: cls, x: sx + Math.floor(k / rows) * cw, y: sy + (k % rows) * ch, width: cw, height: ch }); };
      var k = 0;
      if (done < 1 - 1e-9) {
        g.appendChild(svg("rect", { class: "mb-pc-empty", x: sx, y: sy, width: S, height: S }));
        if (grid) for (var e = Math.round(done * D); e < D; e++) g.appendChild(cell(e, "mb-pc-grid"));
      }
      segs.forEach(function (sg) { var cnt = Math.round(sg.n / sg.d * D); for (var c = 0; c < cnt && k < D; c++) g.appendChild(cell(k++, "mb-pc-fill")); });
      return;
    }
    if (look === "bars") {
      var w = size.w, h = size.h, x0 = cx - w / 2, y0 = cy - h / 2;
      if (done < 1 - 1e-9) {
        g.appendChild(svg("rect", { class: "mb-pc-empty", x: x0 + w * done, y: y0, width: w * (1 - done), height: h }));
        if (grid) for (var b = Math.ceil(done * grid - 1e-9) / grid; b < 1 - 1e-9; b += 1 / grid) if (b > done + 1e-9) g.appendChild(svg("line", { class: "mb-pc-grid", x1: x0 + w * b, y1: y0, x2: x0 + w * b, y2: y0 + h }));
      }
      segs.forEach(function (s) { var v = s.n / s.d; g.appendChild(svg("rect", { class: "mb-pc-fill", x: x0 + w * t, y: y0, width: w * v, height: h })); t += v; });
      return;
    }
    var r = size.r;
    if (done < 1 - 1e-9) {
      g.appendChild(wedge(cx, cy, r, done, 1, "mb-pc-empty"));
      if (grid) for (var a = Math.ceil(done * grid - 1e-9) / grid; a < 1 - 1e-9; a += 1 / grid) if (a > done + 1e-9) { var pt = arcPt(cx, cy, r, a); g.appendChild(svg("line", { class: "mb-pc-grid", x1: cx, y1: cy, x2: pt[0], y2: pt[1] })); }
    }
    segs.forEach(function (s) { var v = s.n / s.d; g.appendChild(wedge(cx, cy, r, t, t + v, "mb-pc-fill")); t += v; });
  }
  // Rows and columns for a square cut into n equal cells: as close to square as it can be.
  function gridDims(n) { var r = 1; for (var i = 1; i * i <= n; i++) if (n % i === 0) r = i; return [r, n / r]; }
  // A fraction as its parts: 3/4 -> three 1/4 parts; 1 -> one whole.
  function partsOf(f) { if (f.n >= f.d) return [f]; var out = []; for (var i = 0; i < f.n; i++) out.push({ n: 1, d: f.d }); return out; }
  function drawLabel(g, f, cx, top) {
    if (f.d === 1) { g.appendChild(textNode(String(f.n), cx, top + 14, "mb-pc-label")); return; }
    g.appendChild(textNode(String(f.n), cx, top + 7, "mb-pc-label small"));
    g.appendChild(svg("line", { class: "mb-pc-line", x1: cx - 9, y1: top + 15, x2: cx + 9, y2: top + 15 }));
    g.appendChild(textNode(String(f.d), cx, top + 24, "mb-pc-label small"));
  }
  function drawPieceItem(g0, it, cx, top, dir) {
    var s = pieceSize(), look = DRAW.look;
    var shapeH = look === "bars" ? 26 : look === "squares" ? 46 : 48, cy = top + shapeH / 2;
    var g = svg("g", { class: it.merged ? "mb-pc mb-pc-merged" : "mb-pc" });
    if (it.side !== undefined) { g.setAttribute("data-side", it.side); g.setAttribute("data-i", it.index); g.setAttribute("class", "mb-pc mb-pc-hung"); }
    if (it.drop !== undefined) g.setAttribute("data-drop", it.drop);
    if (it.slot) {
      var sw = look === "bars" ? 72 : s.w;
      g.appendChild(svg("rect", { class: "mb-pc-slot", x: cx - sw / 2, y: top, width: sw, height: shapeH, rx: 8 }));
      g.appendChild(textNode(it.label || "?", cx, cy, "mb-pc-slot-text"));
      g0.appendChild(g); return;
    }
    var size = look === "bars" ? { w: 72, h: 24 } : look === "squares" ? { s: 42 } : { r: 22 };
    var segs = it.merged ? it.segs : partsOf(it.piece);
    var grid = it.merged ? 0 : (it.piece.n < it.piece.d ? it.piece.d : 0);
    drawShape(g, look, cx, cy, size, segs, grid);
    if (DRAW.labels || it.fixed || it.merged) {
      // The label sits beside the piece, on the outside of the mobile (away from the bar's middle).
      var half = look === "bars" ? 36 : 24;
      drawLabel(g, it.piece, cx + (dir || 1) * (half + SIDE_LABEL / 2), cy - (it.piece.d === 1 ? 14 : 15));
    }
    g0.appendChild(g);
  }
  // A small picture of a piece for buttons (HTML).
  function pieceIcon(f, look) {
    var w = look === "bars" ? 60 : 36, h = look === "bars" ? 20 : 36;
    var g = svg("g");
    drawShape(g, look, w / 2, h / 2, look === "bars" ? { w: w - 4, h: h - 4 } : look === "squares" ? { s: h - 5 } : { r: h / 2 - 2 }, partsOf(f), f.n < f.d ? f.d : 0);
    return svg("svg", { viewBox: "0 0 " + w + " " + h, class: "mb-pc-icon " + look, "aria-hidden": "true" }, [g]);
  }
  function fracHtml(f) {
    if (f.d === 1) return el("span", { class: "mb-pc-num", text: String(f.n) });
    return el("span", { class: "fr mb-pc-fr" }, [el("span", { class: "fr-top", text: String(f.n) }), el("span", { class: "fr-bot", text: String(f.d) })]);
  }

  var piecesMode = {
    custom: null, // filled in below
    howTo: "Each bar balances: both sides weigh the same. Tap fraction pieces to hang them on the empty side until it balances. There is more than one right answer!",
    reveals: function (level) { return level === "challenge" ? 0 : 1; },
    make: function (level, pack) {
      var allowed = pack && pack.fractionMobiles && pack.fractionMobiles.pieces;
      var p = piecesPuzzle(level, allowed);
      p.sides.forEach(syncSide);
      p.topLabel = "";
      return p;
    },
    prompt: function (p) {
      if (p.sides.length > 1) return "Both bars must balance. Hang pieces on A and on B. Tap a piece on the mobile to take it off.";
      return "Make the empty side weigh " + fText(p.target) + ". Use 2 or more pieces. Tap a piece on the mobile to take it off.";
    },
    valueOf: function (it) { return it.piece ? it.piece.n / it.piece.d : 0; },
    itemWords: function (it) {
      if (it.slot) return "an empty hook" + (it.label ? " " + it.label : "");
      return (it.fixed ? "a shaded shape weighing " : "a piece weighing ") + fText(it.piece);
    },
    buildAnswers: function (p, box, inputs, onInput, api) {
      var look = p.look || "circles", ui = p.ui = {};
      if (p.sides.length > 1) {
        ui.sideBtns = p.sides.map(function (side, si) {
          return el("button", { type: "button", class: "btn", "aria-pressed": si === p.active ? "true" : "false", text: "Hang on " + side.label, onclick: function () {
            p.active = si; ui.sideBtns.forEach(function (b, j) { b.setAttribute("aria-pressed", j === si ? "true" : "false"); });
          } });
        });
        box.appendChild(el("div", { class: "button-row mb-pc-sides", role: "group", "aria-label": "Which side to hang pieces on" }, ui.sideBtns));
      }
      ui.tray = el("div", { class: "mb-tray", role: "group", "aria-label": "Fraction pieces" });
      p.tray.forEach(function (d) {
        var f = { n: 1, d: d };
        var kids = [pieceIcon(f, look)];
        if (p.labels) kids.push(fracHtml(f));
        var tb = el("button", { type: "button", class: "btn mb-tray-btn", "aria-label": "Hang a " + fText(f) + " piece", onclick: function () {
          if (Date.now() - (tb.dragEnd || 0) < 400) return; // it was just dragged
          addPiece(api, p, f);
        } }, kids);
        dragPiece(tb, f, api, p);
        ui.tray.appendChild(tb);
      });
      box.appendChild(el("p", { class: "mb-pc-tray-note", text: "Tap or drag a piece to hang it:" }));
      box.appendChild(ui.tray);
      ui.eq = el("div", { class: "mb-pc-eq", "aria-live": "polite" });
      box.appendChild(ui.eq);
      ui.undo = el("button", { type: "button", class: "btn", text: "Take off last", onclick: function () { undoPiece(api, p); } });
      ui.clear = el("button", { type: "button", class: "btn", text: "Take all off", onclick: function () { clearPieces(api, p); } });
      ui.addUp = el("button", { type: "button", class: "btn", text: "Add it up", onclick: function () { addItUp(p); } });
      box.appendChild(el("div", { class: "button-row mb-pc-edit" }, [ui.addUp, ui.undo, ui.clear]));
      ui.sum = el("div", { class: "mb-pc-sum", "aria-live": "polite" });
      box.appendChild(ui.sum);
      ui.again = el("button", { type: "button", class: "btn btn-primary", text: "Find another way", hidden: true, onclick: function () { anotherWay(api, p); } });
      ui.ways = el("p", { class: "mb-pc-ways" });
      box.appendChild(el("div", { class: "mb-pc-again" }, [ui.again, ui.ways]));
      var lookBtns = ["circles", "bars", "squares"].map(function (lk) {
        return el("button", { type: "button", class: "btn btn-small", "aria-pressed": lk === look ? "true" : "false", text: { circles: "Circles", bars: "Bars", squares: "Squares" }[lk], onclick: function () { if (lk !== p.look) api.setLook(lk); } });
      });
      box.appendChild(el("div", { class: "mb-pc-look", role: "group", "aria-label": "Pieces look like" }, [el("span", { class: "mb-pc-look-label", text: "Pieces look like:" })].concat(lookBtns)));
      if (p.history === undefined) p.history = [];
      updateEq(p);
      updateWays(p);
      if (p.sides.some(function (s) { return s.merged; })) ui.again.hidden = !p.found.length;
    }
  };

  // Drag a piece from the tray onto the mobile. A press without moving is still a tap.
  // With two empty sides (A and B), it hangs on the side it is dropped nearest.
  function dragPiece(btn, f, api, p) {
    btn.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || api.solved()) return;
      var sx = e.clientX, sy = e.clientY, id = e.pointerId, ghost = null;
      var stage = btn.closest(".mb-layout") && btn.closest(".mb-layout").querySelector(".mb-stage");
      function target(x, y) {
        if (!stage) return null;
        var r = stage.getBoundingClientRect(), pad = 24;
        if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) return null;
        var best = null, bestD = Infinity;
        Array.prototype.forEach.call(stage.querySelectorAll("[data-drop]"), function (n) {
          var b = n.getBoundingClientRect(), dx = x - (b.left + b.right) / 2, dy = y - (b.top + b.bottom) / 2, d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; best = Number(n.getAttribute("data-drop")); }
        });
        return best;
      }
      function move(ev) {
        if (ev.pointerId !== id) return;
        if (!ghost) {
          if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 8) return;
          ghost = el("div", { class: "mb-drag-ghost", "aria-hidden": "true" }, [pieceIcon(f, p.look || "circles")]);
          document.body.appendChild(ghost);
        }
        ev.preventDefault();
        ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
        if (stage) stage.classList.toggle("mb-drop-hot", target(ev.clientX, ev.clientY) !== null);
      }
      function up(ev) {
        if (ev.pointerId !== id) return;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        if (!ghost) return; // a tap: the click hangs it
        ghost.remove();
        if (stage) stage.classList.remove("mb-drop-hot");
        btn.dragEnd = Date.now();
        var si = ev.type === "pointerup" ? target(ev.clientX, ev.clientY) : null;
        if (si === null || api.solved()) return;
        p.active = si;
        if (p.ui && p.ui.sideBtns) p.ui.sideBtns.forEach(function (b, j) { b.setAttribute("aria-pressed", j === si ? "true" : "false"); });
        addPiece(api, p, f);
      }
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    });
  }

  function updateEq(p) {
    var ui = p.ui; if (!ui) return;
    ui.eq.innerHTML = "";
    var hideLabels = !p.labels && !p.sides.some(function (s) { return s.merged; });
    p.sides.forEach(function (side, si) {
      var line = el("div", { class: "mb-pc-eq-line" });
      // Goal, then = when the pieces add up to it, or the not-equal sign when they don't.
      // With two sides the letter names the side (A = its pieces), so it stays "=".
      if (side.label) {
        line.appendChild(el("span", { class: "mb-letter", text: side.label }));
        line.appendChild(el("span", { class: "mb-eq", text: "=" }));
      } else {
        var same = side.pieces.length && sameF(sumF(side.pieces), side.need);
        line.appendChild(fracHtml(p.target));
        line.appendChild(el("span", { class: "mb-eq" + (same ? "" : " mb-neq"), text: same ? "=" : "\u2260", "aria-label": same ? "equals" : "does not equal" }));
      }
      if (!side.pieces.length) line.appendChild(el("span", { class: "mb-pc-empty-note", text: "(empty)" }));
      side.pieces.forEach(function (f, i) {
        if (i) line.appendChild(el("span", { class: "mb-eq", text: "+" }));
        var chip = el("button", { type: "button", class: "mb-pc-chip", "aria-label": "Take off the " + fText(f) + " piece", onclick: function () { removePiece(null, p, si, i); } }, hideLabels ? [pieceIcon(f, p.look || "circles")] : [fracHtml(f)]);
        chip.disabled = !!side.merged;
        line.appendChild(chip);
      });
      ui.eq.appendChild(line);
    });
  }
  function updateWays(p) {
    if (!p.ui) return;
    p.ui.ways.textContent = p.found.length ? "Ways found: " + p.found.length : "";
  }

  // ----- Add it up: gather a side's pieces into one shape filled to their total -----
  // Blue up to the goal, red past it, dotted line at the goal. Press it as often as you like.
  function addItUp(p) {
    var ui = p.ui; if (!ui) return;
    ui.sum.innerHTML = "";
    ui.sumShown = true;
    var look = p.look || "circles";
    p.sides.forEach(function (side) {
      var total = sumF(side.pieces), goal = side.need;
      var t = total.n / total.d, gv = goal.n / goal.d;
      var status = Math.abs(t - gv) < 1e-9 ? "right" : t < gv ? "light" : "heavy";
      var row = el("div", { class: "mb-pc-sum-row is-" + status });
      row.appendChild(sumPicture(look, t, gv));
      var words = el("div", { class: "mb-pc-sum-words" });
      if (p.labels) {
        var line = el("div", { class: "mb-pc-eq-line" });
        line.appendChild(el("span", { text: (side.label ? side.label + " so far:" : "So far:") }));
        if (!side.pieces.length) line.appendChild(el("span", { class: "mb-pc-empty-note", text: "nothing yet" }));
        else {
          side.pieces.forEach(function (f, i) { if (i) line.appendChild(el("span", { class: "mb-eq", text: "+" })); line.appendChild(fracHtml(f)); });
          if (side.pieces.length > 1) {
            // Show the common denominator: 1/2 + 1/4 = 2/4 + 1/4 = 3/4.
            var L = side.pieces.reduce(function (m, f) { return lcm(m, f.d); }, 1);
            var eqSign = function () { line.appendChild(el("span", { class: "mb-eq", text: "=" })); };
            if (side.pieces.some(function (f) { return f.d !== L; })) {
              eqSign();
              side.pieces.forEach(function (f, i) { if (i) line.appendChild(el("span", { class: "mb-eq", text: "+" })); line.appendChild(fracHtml({ n: f.n * L / f.d, d: L })); });
            }
            var raw = { n: total.n * L / total.d, d: L };
            eqSign(); line.appendChild(fracHtml(raw));
            if (raw.d !== total.d) { eqSign(); line.appendChild(fracHtml(total)); }
          }
        }
        words.appendChild(line);
        var goalLine = el("div", { class: "mb-pc-eq-line mb-pc-goal-line" });
        goalLine.appendChild(el("span", { text: "Goal:" }));
        goalLine.appendChild(fracHtml(goal));
        words.appendChild(goalLine);
      } else if (side.label) words.appendChild(el("span", { class: "mb-letter", text: side.label }));
      words.appendChild(el("p", { class: "mb-pc-sum-status", text: status === "right" ? "Just right!" : status === "light" ? "Too light: add more." : "Too heavy: take some off." }));
      row.appendChild(words);
      ui.sum.appendChild(row);
    });
  }
  // The picture for Add it up. Circles: a whole circle, then an outer ring for each extra whole.
  // Bars and squares: one shape per whole, side by side.
  function ringPath(cx, cy, r0, r1, t0, t1, cls) {
    if (t1 - t0 >= 1 - 1e-9) {
      return svg("path", { class: cls, "fill-rule": "evenodd", d: "M" + (cx - r1) + " " + cy + " A" + r1 + " " + r1 + " 0 1 0 " + (cx + r1) + " " + cy + " A" + r1 + " " + r1 + " 0 1 0 " + (cx - r1) + " " + cy + " Z M" + (cx - r0) + " " + cy + " A" + r0 + " " + r0 + " 0 1 0 " + (cx + r0) + " " + cy + " A" + r0 + " " + r0 + " 0 1 0 " + (cx - r0) + " " + cy + " Z" });
    }
    var a = arcPt(cx, cy, r1, t0), b = arcPt(cx, cy, r1, t1), c = arcPt(cx, cy, r0, t1), d = arcPt(cx, cy, r0, t0), big = t1 - t0 > 0.5 ? 1 : 0;
    return svg("path", { class: cls, d: "M" + a.join(" ") + " A" + r1 + " " + r1 + " 0 " + big + " 1 " + b.join(" ") + " L" + c.join(" ") + " A" + r0 + " " + r0 + " 0 " + big + " 0 " + d.join(" ") + " Z" });
  }
  function sumPicture(look, t, gv) {
    var units = Math.max(1, Math.ceil(t - 1e-9)), g = svg("g"), w, h;
    // Parts of [0, t] in each whole: blue below the goal, red above it.
    var spans = [{ a: 0, b: Math.min(t, gv), cls: "mb-pc-fill" }];
    if (t > gv + 1e-9) spans.push({ a: gv, b: t, cls: "mb-pc-over" });
    function each(fn) { for (var k = 0; k < units; k++) spans.forEach(function (sp) { var a = Math.max(sp.a, k), b = Math.min(sp.b, k + 1); if (b - a > 1e-9) fn(k, a - k, b - k, sp.cls); }); }
    if (look === "circles") {
      var r = 30, ring = 9, R = r + (units - 1) * (ring + 2), cx = R + 4, cy = R + 4;
      w = h = cx * 2;
      g.appendChild(wedge(cx, cy, r, 0, 1, "mb-pc-empty"));
      for (var k = 1; k < units; k++) { var r0 = r + 2 + (k - 1) * (ring + 2); g.appendChild(ringPath(cx, cy, r0, r0 + ring, 0, 1, "mb-pc-empty")); }
      each(function (k, a, b, cls) {
        if (k === 0) g.appendChild(wedge(cx, cy, r, a, b, cls));
        else { var r0 = r + 2 + (k - 1) * (ring + 2); g.appendChild(ringPath(cx, cy, r0, r0 + ring, a, b, cls)); }
      });
      var gp = arcPt(cx, cy, r + 4, gv);
      g.appendChild(svg("line", { class: "mb-pc-goal", x1: cx, y1: cy, x2: gp[0], y2: gp[1] }));
    } else {
      var bars = look === "bars", U = bars ? 110 : 56, H = bars ? 28 : 56, gap = bars ? 0 : 8, x0 = 4, y0 = 8;
      var X = function (k, v) { return x0 + k * (U + gap) + v * U; };
      w = X(units - 1, 1) + 4; h = H + 16;
      for (var u = 0; u < units; u++) g.appendChild(svg("rect", { class: "mb-pc-empty", x: X(u, 0), y: y0, width: U, height: H }));
      each(function (k, a, b, cls) { g.appendChild(svg("rect", { class: cls, x: X(k, a), y: y0, width: (b - a) * U, height: H })); });
      var gx = X(0, Math.min(gv, 1)); // goals are never more than 1 whole
      g.appendChild(svg("line", { class: "mb-pc-goal", x1: gx, y1: 2, x2: gx, y2: y0 + H + 6 }));
    }
    return svg("svg", { viewBox: "0 0 " + w + " " + h, class: "mb-pc-sum-pic", width: Math.round(w * 1.4), height: Math.round(h * 1.4), role: "img", "aria-label": "All the pieces added up" }, [g]);
  }

  var lastApi = null;
  function changed(api, p) {
    if (api) lastApi = api;
    p.sides.forEach(syncSide);
    updateEq(p);
    if (p.ui && p.ui.sumShown) {
      p.ui.sumShown = false;
      p.ui.sum.innerHTML = "";
      p.ui.sum.appendChild(el("p", { class: "mb-pc-sum-note", text: "The pieces changed. Press Add it up again to see the new total." }));
    }
    if (lastApi) lastApi.changed();
  }
  function addPiece(api, p, f) {
    if (api.solved()) return;
    var si = p.active, side = p.sides[si];
    if (side.pieces.length >= MAX_ON_SIDE) { api.setMsg("That's a lot of pieces! Try bigger pieces.", "bad"); return; }
    side.pieces.push(f); p.history.push(si);
    changed(api, p);
  }
  function removePiece(api, p, si, i) {
    var side = p.sides[si];
    if (!side || side.merged || i < 0 || i >= side.pieces.length) return;
    side.pieces.splice(i, 1);
    var h = p.history.lastIndexOf(si); if (h !== -1) p.history.splice(h, 1);
    changed(api, p);
  }
  function undoPiece(api, p) {
    if (api.solved() || !p.history.length) return;
    var si = p.history.pop(), side = p.sides[si];
    side.pieces.pop();
    changed(api, p);
  }
  function clearPieces(api, p) {
    if (api.solved()) return;
    p.sides.forEach(function (s) { s.pieces = []; });
    p.history = [];
    changed(api, p);
  }
  function anotherWay(api, p) {
    p.sides.forEach(function (s) { s.pieces = []; s.merged = false; });
    p.history = [];
    p.ui.again.hidden = true;
    api.reopen();
    changed(api, p);
    api.setMsg("Try a different set of pieces that also balances.", "");
  }
  function sumText(side) { return side.pieces.map(fText).join(" + "); }

  piecesMode.custom = {
    removeAt: function (api, p, si, i) { removePiece(api, p, si, i); },
    check: function (api, p) {
      lastApi = api;
      var two = p.sides.length > 1;
      if (p.sides.some(function (s) { return !s.pieces.length; })) { api.setMsg(two ? "Hang pieces on both A and B first." : "Hang some pieces on the empty side first.", "bad"); return; }
      if (!two && p.sides[0].pieces.length < 2) { api.setMsg("Use 2 or more pieces to make " + fText(p.target) + ".", "bad"); return; }
      var off = p.sides.filter(function (s) { return !sameF(sumF(s.pieces), s.need); });
      if (off.length) {
        var heavy = off.some(function (s) { var v = sumF(s.pieces); return v.n * s.need.d > s.need.n * v.d; });
        api.setMsg("Not balanced yet. " + (heavy ? "Too heavy: the pieces side tips down." : "Too light: the pieces side goes up.") + " Add or take off pieces.", "bad");
        return;
      }
      var sig = p.sides.map(function (s) { return s.pieces.map(function (f) { return f.d; }).sort(function (a, b) { return a - b; }).join(","); }).join("|");
      if (p.found.indexOf(sig) !== -1) { api.setMsg("You already found that way! Try different pieces.", "bad"); return; }
      p.found.push(sig);
      var used = p.sides.reduce(function (n, s) { return n + s.pieces.length; }, 0);
      var eq = two ? p.sides.map(function (s) { return s.label + ": " + fText(s.need) + " = " + sumText(s); }).join(".  ") : fText(p.target) + " = " + sumText(p.sides[0]);
      p.sides.forEach(function (s) { s.merged = true; });
      p.history = [];
      api.win(p.found.length === 1);
      changed(api, p);
      var extra = used > p.min ? " Can you balance it with only " + p.min + " pieces?" : (used === p.min ? " That's the fewest pieces possible!" : "");
      api.setMsg("Balanced! " + eq + "." + extra, "good");
      p.ui.again.hidden = false;
      updateWays(p);
    },
    hint: function (api, p) {
      var side = p.sides[p.active] || p.sides[0];
      var sol = fewest(side.need, p.tray, p.sides.length === 1);
      if (!sol) return;
      var counts = {}; sol.forEach(function (f) { counts[f.d] = (counts[f.d] || 0) + 1; });
      var d = Number(Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0]);
      api.setMsg("Hint: try " + PIECE_NAMES[d] + " (" + fText({ n: 1, d: d }) + " pieces).", "");
    },
    show: function (api, p) {
      p.sides.forEach(function (s) { s.pieces = fewest(s.need, p.tray, p.sides.length === 1) || []; s.merged = true; });
      p.history = [];
      if (p.ui) p.ui.again.hidden = true;
      changed(api, p);
    }
  };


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
    tagline: "Find the weight of each shape",
    settingsKey: "balanceMobiles",
    defaultLevel: "easy",
    title: "Balance Mobiles",
    description: "Every bar balances. Find the weight of each shape.",
    accent: 4,
    mount: makeMount("balance-mobiles", [asMode("shapes", "Shapes", shapeMode(false))])
  });

  PuzzleLab.registerGame({
    id: "fraction-mobiles",
    tagline: "Balance equivalent fractions",
    settingsKey: "fractionMobiles",
    defaultLevel: "easy",
    title: "Fraction Mobiles",
    description: "Balance a mobile with fractions. Find missing numbers, equivalent fractions, and pieces that make a whole.",
    accent: 1,
    mount: makeMount("fraction-mobiles", [
      asMode("missing", "Missing fraction", missingMode),
      asMode("shapes", "Fraction shapes", shapeMode(true)),
      asMode("pieces", "Fraction pieces", piecesMode)
    ])
  });

  // For testing in the browser console.
  PuzzleLab._mobiles = { shapePuzzle: shapePuzzle, missingPuzzle: missingPuzzle, rank: rank, SHAPE_RULES: SHAPE_RULES, FRACTION_SHAPE_RULES: FRACTION_SHAPE_RULES, countsOf: countsOf, barRows: barRows, piecesPuzzle: piecesPuzzle, fewest: fewest };
})();

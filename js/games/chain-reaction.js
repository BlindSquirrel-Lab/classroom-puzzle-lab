// Chain Reaction Machine: build a Rube Goldberg-style machine that rings a bell.
// Students pick parts and put them in order in a row of slots. Each part costs
// energy, moves the marble some units (distance), and takes some seconds. The
// machine has an energy budget; if it runs out, the machine stops. The bell rings
// as soon as the marble has gone far enough (no exact match needed).
//
// Levels:
//   Easy      - 5 parts, one of each, 4 slots, any order works, totals shown,
//               no energy lost.
//   Medium    - 8 parts, 5 slots. A parts box: some parts come 2 to a box (free
//               parts are always 1). Order matters: each part needs a roll or a push
//               from the part before it (shown between slots). Each hand-off loses
//               1 energy to heat and sound.
//   Challenge - all 12 parts (one is a trap), parts box, 6 slots, plus a time goal
//               ("in 8 seconds or less" or "keep it running at least 12 seconds").
//               Connection warnings and the distance total are hidden.
// After a win, the game compares the energy used with the thriftiest machine.
// The numbers are made up for good puzzles; they are not real measurements.
(function () {
  var el = PuzzleLab.el;
  var NS = "http://www.w3.org/2000/svg";
  var SOUND_KEY = "puzzleLab.chainSound";

  // needs: "any" (a roll or a push), "roll", "push", or "height" (first slot, or after a part that lifts).
  // gives: "roll", "push", or "none".
  var PARTS = {
    ramp:      { name: "Ramp",            cost: 0, steps: 3, secs: 2, needs: "height", gives: "roll" },
    dominoes:  { name: "Dominoes",        cost: 1, steps: 3, secs: 2, needs: "any",    gives: "push" },
    spring:    { name: "Spring launcher", cost: 3, steps: 5, secs: 1, needs: "push",   gives: "roll" },
    slingshot: { name: "Slingshot",       cost: 2, steps: 4, secs: 1, needs: "push",   gives: "roll" },
    car:       { name: "Wind-up toy car", cost: 2, steps: 4, secs: 3, needs: "any",    gives: "push" },
    conveyor:  { name: "Conveyor belt",   cost: 2, steps: 6, secs: 5, needs: "roll",   gives: "roll" },
    wheel:     { name: "Water wheel",     cost: 2, steps: 3, secs: 5, needs: "roll",   gives: "push" },
    pulley:    { name: "Pulley bucket",   cost: 1, steps: 2, secs: 4, needs: "roll",   gives: "roll", lifts: true },
    fan:       { name: "Fan and sail",    cost: 4, steps: 4, secs: 2, needs: "push",   gives: "push" },
    seesaw:    { name: "Seesaw lever",    cost: 1, steps: 1, secs: 1, needs: "roll",   gives: "roll", lifts: true },
    pendulum:  { name: "Pendulum swing",  cost: 0, steps: 2, secs: 3, needs: "height", gives: "push" },
    sponge:    { name: "Sponge",          cost: 0, steps: 0, secs: 0, needs: "any",    gives: "none", trap: true }
  };
  var ORDER = Object.keys(PARTS);
  var NEED_WORD = { any: "a roll or a push", roll: "a roll", push: "a push", height: "height" };

  function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function countIn(list, id) { var n = 0; list.forEach(function (x) { if (x === id) n++; }); return n; }

  // ---------- Pictures ----------
  function S(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function icon(id, size) {
    var svg = S("svg", { viewBox: "0 0 40 40", width: size || 40, height: size || 40, class: "cr-icon", "aria-hidden": "true" });
    var add = function (tag, a) { svg.appendChild(S(tag, a)); };
    switch (id) {
      case "ramp": add("path", { d: "M4 34 L36 34 L4 12 Z", class: "cr-wood" }); add("circle", { cx: 9, cy: 11, r: 4, class: "cr-marble" }); break;
      case "dominoes": [6, 16, 26].forEach(function (x, i) { add("rect", { x: x, y: 10, width: 6, height: 22, rx: 1, class: "cr-dark", transform: "rotate(" + (i * 12) + " " + (x + 3) + " 32)" }); }); break;
      case "spring": add("polyline", { points: "6,30 34,30 6,25 34,20 6,15 34,10", class: "cr-line" }); add("rect", { x: 4, y: 30, width: 32, height: 5, class: "cr-dark" }); add("circle", { cx: 20, cy: 6, r: 4, class: "cr-marble" }); break;
      case "slingshot": add("path", { d: "M20 36 L20 22 L10 8 M20 22 L30 8", class: "cr-line wood" }); add("path", { d: "M10 8 Q20 22 30 8", class: "cr-band" }); add("circle", { cx: 20, cy: 15, r: 4, class: "cr-marble" }); break;
      case "car": add("rect", { x: 4, y: 16, width: 32, height: 12, rx: 3, class: "cr-blue" }); add("path", { d: "M10 16 L14 9 L26 9 L30 16 Z", class: "cr-blue" }); add("circle", { cx: 11, cy: 30, r: 4, class: "cr-dark" }); add("circle", { cx: 29, cy: 30, r: 4, class: "cr-dark" }); add("path", { d: "M20 9 L20 4 M17 4 L23 4", class: "cr-line" }); break;
      case "conveyor": add("rect", { x: 3, y: 18, width: 34, height: 12, rx: 6, class: "cr-dark" }); add("circle", { cx: 9, cy: 24, r: 4, class: "cr-gray" }); add("circle", { cx: 31, cy: 24, r: 4, class: "cr-gray" }); add("circle", { cx: 20, cy: 13, r: 4, class: "cr-marble" }); add("path", { d: "M12 36 L28 36 M24 33 L28 36 L24 39", class: "cr-line" }); break;
      case "wheel": add("circle", { cx: 20, cy: 20, r: 14, class: "cr-wheel" }); for (var k = 0; k < 4; k++) add("line", { x1: 20, y1: 20, x2: 20 + 14 * Math.cos(k * Math.PI / 4), y2: 20 + 14 * Math.sin(k * Math.PI / 4), class: "cr-line", transform: "rotate(" + (k * 45) + " 20 20)" }); add("path", { d: "M4 36 Q20 30 36 36", class: "cr-water" }); break;
      case "pulley": add("circle", { cx: 20, cy: 8, r: 6, class: "cr-gray" }); add("line", { x1: 14, y1: 8, x2: 14, y2: 24, class: "cr-line" }); add("line", { x1: 26, y1: 8, x2: 26, y2: 16, class: "cr-line" }); add("path", { d: "M8 24 L20 24 L18 34 L10 34 Z", class: "cr-wood" }); break;
      case "fan": add("circle", { cx: 16, cy: 20, r: 3, class: "cr-dark" }); [0, 120, 240].forEach(function (a) { add("ellipse", { cx: 16, cy: 12, rx: 3.5, ry: 8, class: "cr-blue", transform: "rotate(" + a + " 16 20)" }); }); add("path", { d: "M30 8 L30 34 M30 9 Q38 20 30 31", class: "cr-line" }); break;
      case "seesaw": add("path", { d: "M20 26 L14 36 L26 36 Z", class: "cr-dark" }); add("line", { x1: 4, y1: 30, x2: 36, y2: 22, class: "cr-plank" }); add("circle", { cx: 32, cy: 18, r: 4, class: "cr-marble" }); break;
      case "pendulum": add("line", { x1: 6, y1: 4, x2: 34, y2: 4, class: "cr-line" }); add("line", { x1: 20, y1: 4, x2: 30, y2: 26, class: "cr-line" }); add("circle", { cx: 31, cy: 29, r: 6, class: "cr-dark" }); break;
      case "sponge": add("rect", { x: 5, y: 12, width: 30, height: 18, rx: 5, class: "cr-sponge" }); [[12, 18], [22, 16], [28, 24], [16, 25]].forEach(function (p) { add("circle", { cx: p[0], cy: p[1], r: 2, class: "cr-hole" }); }); break;
      case "bell": add("path", { d: "M10 28 Q10 10 20 8 Q30 10 30 28 Z", class: "cr-gold" }); add("rect", { x: 7, y: 28, width: 26, height: 3, rx: 1.5, class: "cr-gold" }); add("circle", { cx: 20, cy: 33, r: 3, class: "cr-gold" }); add("line", { x1: 20, y1: 3, x2: 20, y2: 8, class: "cr-line" }); break;
    }
    return svg;
  }

  // ---------- Rules and the machine run ----------
  // Can `id` start from the part before it? The first part is started by your hand, up high.
  function connects(prevId, id) {
    if (!prevId) return true;
    var p = PARTS[prevId], n = PARTS[id];
    if (p.gives === "none") return false;
    if (n.needs === "height") return !!p.lifts;
    if (n.needs === "any") return true;
    return p.gives === n.needs;
  }
  // Run the machine. Stops when the bell rings, a link fails, the sponge soaks it up, or energy runs out.
  function simulate(chain, puzzle) {
    var energy = puzzle.budget, steps = 0, secs = 0, events = [];
    for (var i = 0; i < chain.length; i++) {
      var id = chain[i], p = PARTS[id];
      if (puzzle.rules && i > 0 && !connects(chain[i - 1], id)) return { stop: "link", at: i, steps: steps, secs: secs, energy: energy, events: events };
      if (p.trap) return { stop: "sponge", at: i, steps: steps, secs: secs, energy: energy, events: events };
      var lost = puzzle.loss && i > 0 ? 1 : 0;
      if (p.cost + lost > energy) return { stop: "energy", at: i, need: p.cost + lost, steps: steps, secs: secs, energy: energy, events: events };
      energy -= p.cost + lost;
      var from = steps;
      steps += p.steps; secs += p.secs;
      events.push({ i: i, id: id, from: from, to: steps, secs: secs, energy: energy, lost: lost });
      if (steps >= puzzle.goal) return { stop: null, rang: true, at: i, steps: steps, secs: secs, energy: energy, events: events };
    }
    return { stop: chain.length ? "short" : "empty", steps: steps, secs: secs, energy: energy, events: events };
  }
  function timeOk(puzzle, secs) {
    if (!puzzle.time) return true;
    return puzzle.time.kind === "under" ? secs <= puzzle.time.secs : secs >= puzzle.time.secs;
  }

  // The cheapest energy that rings the bell (and meets the time goal) with these parts.
  function thriftiest(puzzle) {
    var best = null, chain = [];
    (function dfs() {
      if (chain.length) {
        var r = simulate(chain, puzzle);
        if (r.rang) { if (timeOk(puzzle, r.secs)) { var used = puzzle.budget - r.energy; if (best === null || used < best) best = used; } return; }
        if (r.stop !== "short") return;
      }
      if (chain.length >= puzzle.slots) return;
      puzzle.tray.forEach(function (id) {
        if (PARTS[id].trap || countIn(chain, id) >= puzzle.counts[id]) return;
        chain.push(id); dfs(); chain.pop();
      });
    })();
    return best;
  }

  // Build a puzzle that has at least one answer: make a working chain first, then set the goal from it.
  function makePuzzle(level) {
    var rules = level !== "easy";
    var n = level === "easy" ? 3 : level === "medium" ? rand(3, 4) : rand(4, 5);
    var pool = ORDER.filter(function (id) { return !PARTS[id].trap; });
    // Parts box: on Medium and Challenge some parts come 2 to a box. Free parts are always 1.
    var counts = {};
    ORDER.forEach(function (id) { counts[id] = level !== "easy" && PARTS[id].cost > 0 && Math.random() < 0.5 ? 2 : 1; });
    var chain = null;
    for (var t = 0; t < 400 && !chain; t++) {
      var c = [];
      while (c.length < n) {
        var prev = c[c.length - 1];
        var ok = PuzzleLab.shuffle(pool).filter(function (id) { return countIn(c, id) < counts[id] && (!rules || connects(prev, id)); });
        if (!ok.length) break;
        c.push(ok[0]);
      }
      if (c.length !== n) continue;
      var cost = 0;
      c.forEach(function (id, i) { cost += PARTS[id].cost + (rules && i > 0 ? 1 : 0); });
      if (cost < 2) continue; // too easy: the budget should matter
      chain = c;
    }
    var steps = 0, secs = 0, used = 0;
    chain.forEach(function (id, i) { steps += PARTS[id].steps; secs += PARTS[id].secs; used += PARTS[id].cost + (rules && i > 0 ? 1 : 0); });
    var last = PARTS[chain[chain.length - 1]];
    var goal = steps - rand(0, Math.min(1, last.steps - 1));
    var puzzle = {
      level: level, rules: rules, loss: rules, solution: chain, goal: goal, counts: counts, best: undefined,
      budget: used + (level === "easy" ? 2 : level === "medium" ? 1 : 0),
      slots: level === "easy" ? 4 : level === "medium" ? 5 : 6, time: null
    };
    if (level === "challenge") {
      puzzle.time = Math.random() < 0.5 ? { kind: "under", secs: secs + rand(0, 1) } : { kind: "atLeast", secs: Math.max(1, secs - rand(0, 1)) };
    }
    var size = level === "easy" ? 5 : level === "medium" ? 8 : ORDER.length;
    var extras = PuzzleLab.shuffle(ORDER.filter(function (id) { return chain.indexOf(id) === -1 && (level === "challenge" || !PARTS[id].trap); }));
    puzzle.tray = ORDER.filter(function (id) { return chain.indexOf(id) !== -1 || extras.slice(0, size - chain.length).indexOf(id) !== -1; });
    return puzzle;
  }

  // ---------- Sound ----------
  var SOUND_SETTING = "on", audioCtx = null;
  function soundOn() {
    if (SOUND_SETTING === "never") return false;
    var mine = PackLoader.safeGet(SOUND_KEY);
    if (mine === "on" || mine === "off") return mine === "on";
    return SOUND_SETTING !== "off";
  }
  function tone(list) {
    if (!soundOn()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      list.forEach(function (n) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain(), at = t + (n.at || 0);
        o.type = n.type || "sine"; o.frequency.setValueAtTime(n.hz, at);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(n.vol, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, at + n.len);
        o.connect(g); g.connect(audioCtx.destination); o.start(at); o.stop(at + n.len + 0.05);
      });
    } catch (e) { /* no sound on this device */ }
  }
  function tick(i) { tone([{ hz: 330 + i * 60, len: 0.12, vol: 0.06, type: "triangle" }]); }
  function bell() { tone([{ hz: 1046, len: 1.2, vol: 0.08 }, { hz: 1568, len: 0.9, vol: 0.04 }, { hz: 2093, len: 0.6, vol: 0.02 }]); }
  function thud() { tone([{ hz: 140, len: 0.25, vol: 0.12, type: "triangle" }]); }

  // ---------- Animated scene ----------
  // A side view of the machine: one station per part, then the bell. Each part
  // builder draws its pieces and returns frame(u) (u from 0 to 1) that moves them
  // and returns where the marble is (station coordinates), or null to hide it.
  var SW = 140, SH = 200, G = 176, MR = 8, LOW = G - MR, HIGH = 64;
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }
  function part01(u, a, b) { return clamp01((u - a) / (b - a)); }
  function easeIn(t) { return t * t; }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
  function arc(x0, y0, x1, y1, peak, t) { return [lerp(x0, x1, t), lerp(y0, y1, t) - peak * 4 * t * (1 - t)]; }
  // Rolling or falling from f to s: level across, and speeding up as it falls.
  function travel(f, s, t) { return [lerp(f[0], s[0], t), lerp(f[1], s[1], f[1] < s[1] ? t * t : t)]; }
  function put(node, attrs) { Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); }); return node; }
  function shelf(g) { g.appendChild(S("line", { x1: 96, y1: HIGH + MR, x2: SW, y2: HIGH + MR, class: "cr-line wood" })); g.appendChild(S("line", { x1: 132, y1: HIGH + MR, x2: 132, y2: G, class: "cr-line" })); }

  var BUILD = {
    ramp: function (g) {
      // A shorter slope, so the marble rolls off the bottom and keeps going along
      // the floor at the speed it had, with no slow-down at the bottom.
      g.appendChild(S("path", { d: "M10 56 L10 " + G + " L108 " + G + " Z", class: "cr-wood" }));
      var DX = 98, DY = G - 56, LEN = Math.hypot(DX, DY), NX = DY / LEN, NY = -DX / LEN;
      function onSlope(t) { return [10 + DX * t + NX * MR, 56 + DY * t + NY * MR]; }
      var T0 = 0.04, T1 = (LOW - 56 - NY * MR) / DY, foot = onSlope(T1);
      var L = (T1 - T0) * LEN, flat = SW - foot[0], A0 = 0.2, T = 1 / (1 + flat / ((2 - A0) * L)), V = (2 - A0) * L / T;
      return { start: onSlope(T0), end: [SW, LOW], frame: function (u) {
        if (u < T) { var r = u / T; return onSlope(T0 + (T1 - T0) * (A0 * r + (1 - A0) * r * r)); }
        return [foot[0] + V * (u - T), LOW];
      } };
    },
    dominoes: function (g) {
      var xs = [36, 60, 84, 108], ds = xs.map(function (x) { var r = S("rect", { x: x, y: G - 46, width: 8, height: 46, rx: 1.5, class: "cr-dark" }); g.appendChild(r); return r; });
      return { start: [0, LOW], end: [SW, LOW], frame: function (u) {
        ds.forEach(function (r, i) { var t = easeIn(part01(u, 0.12 + i * 0.16, 0.34 + i * 0.16)); r.setAttribute("transform", "rotate(" + (t * (i < 3 ? 62 : 84)) + " " + (xs[i] + 8) + " " + G + ")"); });
        // The marble tips the first domino, then rolls along in front of the row,
        // just behind the falling wave, and out the far end.
        if (u < 0.12) return [lerp(0, 26, u / 0.12), LOW];
        if (u < 0.8) return [lerp(26, 120, part01(u, 0.12, 0.8)), LOW];
        return [lerp(120, SW, part01(u, 0.8, 1)), LOW];
      } };
    },
    spring: function (g) {
      g.appendChild(S("rect", { x: 38, y: G - 6, width: 34, height: 6, class: "cr-dark" }));
      var coil = S("polyline", { class: "cr-line" }); g.appendChild(coil);
      var cap = S("rect", { x: 40, width: 30, height: 4, rx: 2, class: "cr-gray" }); g.appendChild(cap);
      function setTop(top) {
        var pts = [], n = 6, h = (G - 6) - top;
        for (var i = 0; i <= n; i++) pts.push((i % 2 ? 66 : 44) + "," + ((G - 6) - h * i / n));
        coil.setAttribute("points", pts.join(" ")); cap.setAttribute("y", top - 4);
      }
      var LOADED = G - 20, OPEN = G - 48;
      setTop(LOADED);
      return { start: [55, LOADED - 4 - MR], end: [SW, LOW], frame: function (u) {
        var top = lerp(LOADED, OPEN, 1 - Math.pow(1 - part01(u, 0.1, 0.18), 2)); setTop(top);
        if (u < 0.18) return [55, top - 4 - MR];
        return arc(55, OPEN - 4 - MR, SW, LOW, 46, part01(u, 0.18, 1));
      } };
    },
    slingshot: function (g) {
      g.appendChild(S("path", { d: "M60 " + G + " L60 " + (G - 30) + " L48 " + (G - 62) + " M60 " + (G - 30) + " L72 " + (G - 62), class: "cr-line wood" }));
      var band = S("path", { class: "cr-band" }); g.appendChild(band);
      function setBand(x, y) { band.setAttribute("d", "M48 " + (G - 62) + " Q" + (2 * x - 60) + " " + (2 * y - (G - 62)) + " 72 " + (G - 62)); }
      var PX = 34, PY = G - 52; // the pouch, pulled back and ready
      setBand(PX, PY);
      return { start: [PX, PY], end: [SW, LOW], frame: function (u) {
        if (u < 0.1) { setBand(PX, PY); return [PX, PY]; }
        var bt = part01(u, 0.1, 0.18); // the band snaps straight once, then stays still
        setBand(lerp(PX, 60, bt), lerp(PY, G - 60, bt));
        return arc(PX, PY, SW, LOW, 34, part01(u, 0.1, 1));
      } };
    },
    car: function (g) {
      g.appendChild(S("rect", { x: 126, y: G - 12, width: 10, height: 12, rx: 1, class: "cr-dark" })); // stop block
      var car = S("g", {}); g.appendChild(car);
      car.appendChild(S("rect", { x: 6, y: G - 16, width: 48, height: 7, rx: 2, class: "cr-blue" }));
      car.appendChild(S("rect", { x: 49, y: G - 22, width: 5, height: 8, rx: 1, class: "cr-blue" })); // front lip
      car.appendChild(S("circle", { cx: 16, cy: G - 6, r: 6, class: "cr-dark" })); car.appendChild(S("circle", { cx: 44, cy: G - 6, r: 6, class: "cr-dark" }));
      var key = S("path", { d: "M30 " + (G - 12) + " m-5 0 h10 m-5 -5 v10", class: "cr-line" }); car.appendChild(key);
      var bedY = G - 16 - MR, RUN = 72; // the car's front stops at the block
      return { start: [12, bedY], end: [SW, LOW], frame: function (u) {
        var c = part01(u, 0, 0.6), off = RUN * (0.35 * c + 0.65 * c * c); // starts at once, speeds up
        car.setAttribute("transform", "translate(" + off + " 0)");
        key.setAttribute("transform", "rotate(" + (part01(u, 0, 0.6) * 1080) + " 30 " + (G - 12) + ")");
        if (u < 0.6) return [12 + off, bedY];
        if (u < 0.7) return [lerp(12 + RUN, 44 + RUN, part01(u, 0.6, 0.7)), bedY];
        return arc(44 + RUN, bedY, SW, LOW, 8, part01(u, 0.7, 1));
      } };
    },
    conveyor: function (g) {
      var top = G - 18;
      g.appendChild(S("rect", { x: 8, y: top, width: 124, height: 12, rx: 6, class: "cr-dark" }));
      var belt = S("line", { x1: 16, y1: top + 1, x2: 124, y2: top + 1, class: "cr-line", "stroke-dasharray": "6 6" }); g.appendChild(belt);
      var r1 = S("g", {}), r2 = S("g", {});
      [[r1, 15], [r2, 125]].forEach(function (q) { q[0].appendChild(S("circle", { cx: q[1], cy: top + 6, r: 5, class: "cr-gray" })); q[0].appendChild(S("line", { x1: q[1] - 4, y1: top + 6, x2: q[1] + 4, y2: top + 6, class: "cr-line" })); g.appendChild(q[0]); });
      g.appendChild(S("line", { x1: 30, y1: top + 12, x2: 30, y2: G, class: "cr-line" })); g.appendChild(S("line", { x1: 110, y1: top + 12, x2: 110, y2: G, class: "cr-line" }));
      return { start: [18, top - MR], end: [SW, top - MR + 6], frame: function (u) {
        belt.setAttribute("stroke-dashoffset", String(-u * 160));
        [[r1, 15], [r2, 125]].forEach(function (q) { q[0].setAttribute("transform", "rotate(" + (u * 720) + " " + q[1] + " " + (top + 6) + ")"); });
        if (u < 0.9) return [lerp(18, 126, part01(u, 0, 0.9)), top - MR];
        return arc(126, top - MR, SW, top - MR + 6, 0, part01(u, 0.9, 1));
      } };
    },
    wheel: function (g) {
      var cx = 70, cy = G - 58, rr = 42;
      g.appendChild(S("path", { d: "M44 8 Q46 " + (cy - rr) + " 52 " + (cy - rr + 6), class: "cr-water" }));
      var hub = S("g", {}); g.appendChild(hub);
      hub.appendChild(S("circle", { cx: cx, cy: cy, r: rr, class: "cr-wheel" }));
      for (var k = 0; k < 4; k++) hub.appendChild(S("line", { x1: cx, y1: cy, x2: cx + rr * Math.cos(k * Math.PI / 4), y2: cy + rr * Math.sin(k * Math.PI / 4), class: "cr-line", transform: "rotate(" + (k * 45) + " " + cx + " " + cy + ")" }));
      g.appendChild(S("path", { d: "M50 " + G + " L" + cx + " " + cy + " L90 " + G, class: "cr-line" }));
      function rim(deg) { var a = deg * Math.PI / 180; return [cx + (rr + MR) * Math.cos(a), cy - (rr + MR) * Math.sin(a)]; }
      return { start: rim(172), end: [SW, LOW], frame: function (u) {
        var deg = lerp(172, -20, part01(u, 0, 0.85));
        hub.setAttribute("transform", "rotate(" + (172 - deg) + " " + cx + " " + cy + ")");
        if (u < 0.85) return rim(deg);
        var e = rim(-20); return arc(e[0], e[1], SW, LOW, 4, part01(u, 0.85, 1));
      } };
    },
    pulley: function (g) {
      shelf(g);
      g.appendChild(S("line", { x1: 46, y1: 18, x2: 104, y2: 18, class: "cr-line wood" }));
      var wheel = S("circle", { cx: 75, cy: 30, r: 11, class: "cr-gray" }); g.appendChild(wheel);
      var rope1 = S("line", { x1: 64, y1: 30, x2: 64, class: "cr-line" }), rope2 = S("line", { x1: 86, y1: 30, x2: 86, class: "cr-line" });
      g.appendChild(rope1); g.appendChild(rope2);
      var bucket = S("path", { class: "cr-wood" }), weight = S("rect", { x: 79, width: 14, height: 18, rx: 2, class: "cr-dark" });
      g.appendChild(bucket); g.appendChild(weight);
      var TOP = HIGH - 12, BOT = G - 16, TILT = 32;
      // The bucket hangs from its rope at (64, by) and tips to the right by deg.
      function setB(by, deg) {
        bucket.setAttribute("d", "M50 " + by + " L78 " + by + " L74 " + (by + 16) + " L54 " + (by + 16) + " Z");
        bucket.setAttribute("transform", "rotate(" + deg + " 64 " + by + ")");
        rope1.setAttribute("y2", by); var wy = G - 18 + TOP - by; weight.setAttribute("y", wy); rope2.setAttribute("y2", wy);
      }
      // A point in the bucket (dx right of the rope, dy below it), turned with the bucket.
      function inB(by, deg, dx, dy) { var a = deg * Math.PI / 180; return [64 + dx * Math.cos(a) - dy * Math.sin(a), by + dx * Math.sin(a) + dy * Math.cos(a)]; }
      setB(BOT, 0);
      var lip = inB(TOP, TILT, 15, -2);
      return { start: [64, BOT - 2], end: [SW, HIGH], frame: function (u) {
        var by = lerp(BOT, TOP, easeInOut(part01(u, 0, 0.62)));
        var tip = part01(u, 0.62, 0.76), deg = TILT * Math.sin(Math.PI / 2 * tip);
        setB(by, deg);
        if (u < 0.62) return [64, by - 2];
        // At the top the bucket tips: the marble rolls to the lip and falls out onto the shelf.
        if (u < 0.76) return inB(TOP, deg, 15 * easeIn(tip), -2);
        return travel(lip, [SW, HIGH], part01(u, 0.76, 1));
      } };
    },
    fan: function (g) {
      var hy = G - 52; // fan hub, level with the sail
      g.appendChild(S("line", { x1: 16, y1: hy, x2: 16, y2: G, class: "cr-line" }));
      var blades = S("g", {}); g.appendChild(blades);
      [0, 120, 240].forEach(function (a) { blades.appendChild(S("ellipse", { cx: 16, cy: hy - 10, rx: 4, ry: 10, class: "cr-blue", transform: "rotate(" + a + " 16 " + hy + ")" })); });
      g.appendChild(S("circle", { cx: 16, cy: hy, r: 4, class: "cr-dark" }));
      var wind = S("path", { d: "M30 " + (hy - 14) + " q8 -4 16 0 M30 " + hy + " q10 -4 20 0 M30 " + (hy + 14) + " q8 -4 16 0", class: "cr-line", opacity: 0 }); g.appendChild(wind);
      var cart = S("g", {}); g.appendChild(cart);
      cart.appendChild(S("rect", { x: 52, y: G - 16, width: 40, height: 8, rx: 2, class: "cr-wood" }));
      cart.appendChild(S("circle", { cx: 59, cy: G - 5, r: 5, class: "cr-dark" })); cart.appendChild(S("circle", { cx: 85, cy: G - 5, r: 5, class: "cr-dark" }));
      cart.appendChild(S("line", { x1: 58, y1: G - 16, x2: 58, y2: G - 70, class: "cr-line" }));
      cart.appendChild(S("path", { d: "M58 " + (G - 68) + " Q78 " + (G - 44) + " 58 " + (G - 20) + " Z", fill: "#f1f3f5", stroke: "#45525e" }));
      return { start: [76, G - 16 - MR], end: [SW, LOW], frame: function (u) {
        blades.setAttribute("transform", "rotate(" + (u * 1440) + " 16 " + hy + ")");
        wind.setAttribute("opacity", u > 0.04 && u < 0.9 ? 1 : 0);
        var off = 36 * easeIn(part01(u, 0.08, 0.85));
        cart.setAttribute("transform", "translate(" + off + " 0)");
        if (u < 0.85) return [76 + off, G - 16 - MR];
        return arc(112, G - 16 - MR, SW, LOW, 4, part01(u, 0.85, 1));
      } };
    },
    seesaw: function (g) {
      shelf(g);
      g.appendChild(S("path", { d: "M70 " + (G - 18) + " L60 " + G + " L80 " + G + " Z", class: "cr-dark" }));
      var plank = S("line", { class: "cr-plank" }); g.appendChild(plank);
      // The block hangs on a string above the high end until the marble lands.
      g.appendChild(S("path", { d: "M132 " + (HIGH + MR) + " L132 10 L122 10", class: "cr-line" }));
      var string = S("line", { x1: 122, y1: 10, x2: 122, y2: 20, class: "cr-line" }); g.appendChild(string);
      var block = S("rect", { width: 18, height: 18, rx: 2, class: "cr-dark" }); g.appendChild(block);
      function ends(deg) { var a = deg * Math.PI / 180; return [[70 - 54 * Math.cos(a), G - 18 + 54 * Math.sin(a)], [70 + 54 * Math.cos(a), G - 18 - 54 * Math.sin(a)]]; }
      function setP(deg) { var e = ends(deg); put(plank, { x1: e[0][0], y1: e[0][1], x2: e[1][0], y2: e[1][1] }); return e; }
      var low = ends(16)[0];
      return { start: [low[0] + 4, low[1] - MR - 2], end: [SW, HIGH], frame: function (u) {
        var deg = u < 0.14 ? 16 : lerp(16, -16, easeIn(part01(u, 0.14, 0.22)));
        var e = setP(deg);
        string.setAttribute("opacity", u < 0.02 ? 1 : 0);
        var by = u < 0.14 ? lerp(20, e[1][1] - 20, easeIn(part01(u, 0.02, 0.14))) : e[1][1] - 20;
        put(block, { x: e[1][0] - 9, y: by });
        if (u < 0.22) return [low[0] + 4, e[0][1] - MR - 2];
        var s = ends(-16)[0]; return arc(s[0] + 4, s[1] - MR - 2, SW, HIGH, 40, part01(u, 0.22, 1));
      } };
    },
    pendulum: function (g) {
      var PX = 60, PY = 24, LEN = 100, R = 11, A = 35, RA = 10, UR = 0.7, BACK = 0.12;
      g.appendChild(S("line", { x1: 26, y1: PY, x2: 94, y2: PY, class: "cr-line wood" }));
      var rope = S("line", { x1: PX, y1: PY, class: "cr-line" }), bob = S("circle", { r: R, class: "cr-dark" });
      g.appendChild(rope); g.appendChild(bob);
      function setB(deg) { var a = deg * Math.PI / 180, x = PX + LEN * Math.sin(a), y = PY + LEN * Math.cos(a); put(rope, { x2: x, y2: y }); put(bob, { cx: x, cy: y }); return [x, y]; }
      function angle(t) { return -A * Math.cos(Math.PI * t); } // t: 0 = held back on the left, 1 = high on the right
      // The marble rides on the bob: on top at first, sliding round to its front as it swings.
      function rider(deg, mix) {
        var a = deg * Math.PI / 180, b = setB(deg), ux = Math.cos(a) * mix, uy = -Math.sin(a) * mix - (1 - mix), n = Math.hypot(ux, uy);
        return [b[0] + ux / n * (R + MR), b[1] + uy / n * (R + MR)];
      }
      var LET_GO = Math.acos(-RA / A) / Math.PI, RATE = LET_GO / UR; // let go at 10 degrees past the bottom, still rising
      var p0 = rider(RA, 0.7), s0 = rider(-A, 0);
      // It flies off the way the bob was moving, lands, and rolls on at the same speed.
      var vx = (SW - p0[0]) / (1 - UR), vy = -vx * Math.tan(RA * Math.PI / 180);
      var tl = 0.7 * (1 - UR), grav = 2 * (LOW - p0[1] - vy * tl) / (tl * tl);
      return { start: s0, end: [SW, LOW], frame: function (u) {
        if (u < UR) { var t = RATE * u; return rider(angle(t), 0.7 * Math.min(1, t / LET_GO)); }
        var k = u - UR;
        setB(angle(LET_GO + RATE * k - RATE * k * k / (2 * BACK))); // the bob slows, then swings back
        return [p0[0] + vx * k, k < tl ? p0[1] + vy * k + grav * k * k / 2 : LOW];
      } };
    },
    sponge: function (g) {
      var sp = S("g", {}); g.appendChild(sp);
      sp.appendChild(S("rect", { x: 40, y: G - 28, width: 60, height: 28, rx: 7, class: "cr-sponge" }));
      [[52, G - 18], [66, G - 22], [84, G - 14], [72, G - 10], [90, G - 22]].forEach(function (p) { sp.appendChild(S("circle", { cx: p[0], cy: p[1], r: 3, class: "cr-hole" })); });
      return { start: [66, G - 28 - MR], end: null, frame: function (u) {
        var squish = 1 - 0.25 * Math.sin(Math.PI * part01(u, 0, 0.6));
        sp.setAttribute("transform", "translate(0 " + (G * (1 - squish)) + ") scale(1 " + squish + ")");
        return [66, lerp(G - 28 - MR, G - 20 - MR, part01(u, 0, 0.6))];
      } };
    }
  };
  // The bell: small, hung from a hook, with a clapper inside. The marble hits its
  // left side, the bell swings away (to the right), and the clapper, hanging
  // still for a moment, bangs the inside wall. The chime plays at that bang.
  var BELL_SECS = 1.3, BELL_HIT = 0.3; // seconds of swinging; part of the bell's time spent rolling in
  function bellMotion() {
    var N = 260, dt = BELL_SECS / N, b = [], c = [], strike = null;
    var A = 30, w = 2 * Math.PI * 1.4, damp = 2.2, wc = 2 * Math.PI * 1.0, L = 14;
    var cA = 0, cV = 0;
    function bAt(t) { return -A * Math.sin(w * t) * Math.exp(-damp * t); }
    for (var k = 0; k <= N; k++) {
      var t = k * dt, ba = bAt(t), bv = (bAt(t + dt) - ba) / dt;
      cV += (-wc * wc * cA - 0.6 * cV) * dt; cA += cV * dt;
      if (cA - ba > L) { cA = ba + L; if (cV - bv > 0) { cV = bv - 0.5 * (cV - bv); if (strike === null) strike = t; } }
      if (cA - ba < -L) { cA = ba - L; if (cV - bv < 0) { cV = bv - 0.5 * (cV - bv); if (strike === null) strike = t; } }
      b.push(ba); c.push(cA);
    }
    return { b: b, c: c, strikeU: BELL_HIT + (1 - BELL_HIT) * ((strike === null ? 0 : strike) / BELL_SECS) };
  }
  var BELL_MOTION = null;
  function buildBell(g) {
    var m = BELL_MOTION || (BELL_MOTION = bellMotion());
    var px = 62, k = 0.6, base = G - 27; // icon point (x, y) -> (px + k*(x-20), base + k*y)
    function P(x, y) { return (px + k * (x - 20)).toFixed(1) + " " + (base + k * y).toFixed(1); }
    var py = base + k * 3; // the hook
    g.appendChild(S("line", { x1: 82, y1: G, x2: 82, y2: py - 2, class: "cr-line wood" }));
    g.appendChild(S("line", { x1: 83, y1: py, x2: px, y2: py, class: "cr-line wood" }));
    var b = S("g", {}); g.appendChild(b);
    b.appendChild(S("path", { d: "M" + P(20, 3) + " L" + P(20, 8), class: "cr-line" }));
    b.appendChild(S("path", { d: "M" + P(10, 28) + " Q" + P(10, 10) + " " + P(20, 8) + " Q" + P(30, 10) + " " + P(30, 28) + " Z", class: "cr-gold" }));
    b.appendChild(S("rect", { x: px - k * 13, y: base + k * 28, width: k * 26, height: k * 3, rx: k * 1.5, class: "cr-gold" }));
    var cl = S("g", {}); g.appendChild(cl);
    cl.appendChild(S("line", { x1: px, y1: base + k * 12, x2: px, y2: base + k * 31, class: "cr-line" }));
    cl.appendChild(S("circle", { cx: px, cy: base + k * 33, r: k * 3, class: "cr-gold" }));
    var ding = S("text", { x: 40, y: G - 34, class: "cr-ding", opacity: 0 }); ding.textContent = "Ding!"; g.appendChild(ding);
    var hitX = px - k * 13 - MR; // where the marble touches the rim
    return { start: [0, LOW], strikeU: m.strikeU, frame: function (u) {
      var k = u < BELL_HIT ? 0 : Math.round(part01(u, BELL_HIT, 1) * (m.b.length - 1));
      b.setAttribute("transform", "rotate(" + m.b[k].toFixed(2) + " " + px + " " + py + ")");
      cl.setAttribute("transform", "rotate(" + m.c[k].toFixed(2) + " " + px + " " + py + ")");
      ding.setAttribute("opacity", u < m.strikeU ? 0 : (1 - 0.5 * part01(u, m.strikeU, 1)).toFixed(2));
      if (u < BELL_HIT) return [lerp(0, hitX, u / BELL_HIT), LOW];
      return [hitX - 4 * Math.sin(Math.PI / 2 * part01(u, BELL_HIT, BELL_HIT + 0.15)), LOW]; // a small bounce back
    } };
  }

  // Build the scene for a machine. Returns play(i, u) for part i, bell(u), stopAt(...) and reset().
  function makeScene(chain) {
    var n = chain.length, W = (n + 1) * SW;
    var groups = [], stations = chain.map(function (id, i) {
      var g = S("g", {}); groups.push(g);
      var lbl = S("text", { x: SW / 2, y: SH - 4, class: "cr-scene-label" }); lbl.textContent = (i + 1) + ". " + PARTS[id].name; g.appendChild(lbl);
      return BUILD[id](g);
    });
    var bg = S("g", {}); groups.push(bg);
    var bellSt = buildBell(bg), all = stations.concat([bellSt]);
    // The marble never goes uphill unless a part lifts it: if a part's entry is
    // higher than where the marble leaves the part before, that part and the
    // rest of the machine sit one step lower.
    var dy = [0];
    for (var i = 1; i <= n; i++) {
      var e = all[i - 1].end || [SW, LOW];
      dy.push(dy[i - 1] + Math.max(0, e[1] - all[i].start[1]));
    }
    var H = SH + dy[n];
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "cr-icon cr-scene-svg", role: "img", "aria-label": "Your machine, drawn from the side" });
    svg.style.maxWidth = (W * 1.15) + "px";
    for (i = 0; i <= n; i++) {
      svg.appendChild(S("rect", { x: i * SW, y: G + dy[i], width: SW, height: 5, class: "cr-gray" }));
      if (i && dy[i] > dy[i - 1]) svg.appendChild(S("rect", { x: i * SW - 2, y: G + dy[i - 1], width: 4, height: dy[i] - dy[i - 1] + 5, class: "cr-gray" }));
    }
    groups.forEach(function (g, i) { g.setAttribute("transform", "translate(" + (i * SW) + " " + dy[i] + ")"); svg.appendChild(g); });
    var mark = S("g", { opacity: 0 }); svg.appendChild(mark);
    var markText = S("text", { class: "cr-scene-stop" }); mark.appendChild(markText);
    var marble = S("circle", { r: MR, class: "cr-marble" }); svg.appendChild(marble);
    function at(i, p) { if (!p) { marble.setAttribute("opacity", 0); return; } put(marble, { cx: i * SW + p[0], cy: dy[i] + p[1], opacity: 1 }); }
    // Where the marble is, in station i's coordinates, as it leaves station j.
    function leaving(j, i) {
      var e = all[j].end; if (!e) return null;
      return [j * SW + e[0] - i * SW, dy[j] + e[1] - dy[i]];
    }
    // Share of a part's time spent getting the marble to it: none if it is already there.
    function handoff(f, s) { var d = Math.hypot(s[0] - f[0], s[1] - f[1]); return d < 1 ? 0 : Math.min(0.15, 0.03 + d / 900); }
    // Part i at progress u. The first part of the time carries the marble from the last part to this one.
    function play(i, u) {
      var st = stations[i], f = i ? leaving(i - 1, i) : null;
      var h = f ? handoff(f, st.start) : 0;
      if (h && u < h) { st.frame(0); at(i, travel(f, st.start, u / h)); return; }
      at(i, st.frame(h ? (u - h) / (1 - h) : u));
    }
    // The bell. If it rang before the last part, the marble goes on past the parts that did not run.
    function bell(u, last) {
      var f = leaving(last, n) || [0, LOW], lead = bellLead(last);
      if (u < lead) { bellSt.frame(0); at(n, travel(f, bellSt.start, u / lead)); return; }
      at(n, bellSt.frame((u - lead) / (1 - lead)));
    }
    function bellLead(last) { return last === n - 1 ? 0.1 : 0.3; }
    // When the chime should play, as a share of bell(u, last)'s time.
    function strikeAt(last) { var lead = bellLead(last); return lead + (1 - lead) * bellSt.strikeU; }
    function rollShort(u) { var f = (n ? leaving(n - 1, n) : null) || [0, LOW]; at(n, travel(f, [18, LOW], Math.sin(Math.PI / 2 * u))); }
    function stopMark(x, text) {
      var i = Math.max(0, Math.min(n, Math.floor(x / SW)));
      markText.textContent = text; put(markText, { x: x, y: dy[i] + 40 }); mark.setAttribute("opacity", 1);
    }
    function reset() {
      mark.setAttribute("opacity", 0);
      stations.forEach(function (st) { st.frame(0); });
      bellSt.frame(0);
      if (n) at(0, stations[0].start); else at(0, [MR + 2, LOW]);
    }
    reset();
    return { svg: svg, n: n, play: play, bell: bell, strikeAt: strikeAt, stopMark: stopMark, reset: reset,
      rollShort: rollShort };
  }

  function mount(root, pack, levelInfo) {
    SOUND_SETTING = (pack && pack.settings && pack.settings.sound) || "on";
    var level = levelInfo.level;
    var puzzle, chain, scored, running = false, timer = 0, solvedOnce;

    root.appendChild(el("p", { class: "how-to", text: "Get the marble to the bell. Each part costs energy and moves the marble. Tap parts to add them in order until they move it far enough, without spending more energy than you have." }));
    var levels = PuzzleLab.levelPicker("chain-reaction", levelInfo, function (lv) { level = lv; newPuzzle(); });
    root.appendChild(levels);

    var goalBox = el("div", { class: "cr-goal" });
    var slotsRow = el("div", { class: "cr-slots", role: "list", "aria-label": "Your machine, in order" });
    var ruler = el("div", { class: "cr-ruler", "aria-hidden": "true" });
    // Two trackers: how far the marble will go, and how much energy the machine uses.
    function tracker(label) {
      var num = el("span", { class: "cr-track-num" });
      var fill = el("span", { class: "cr-track-fill" });
      var hint = el("span", { class: "cr-track-hint" });
      var box = el("div", { class: "cr-track" }, [el("div", { class: "cr-track-row" }, [el("span", { class: "cr-track-label", text: label }), num]), el("span", { class: "cr-track-back" }, [fill]), hint]);
      return { box: box, num: num, fill: fill, hint: hint };
    }
    var distT = tracker("Distance"), energyT = tracker("Energy");
    var totals = el("div", { class: "cr-trackers", role: "status", "aria-live": "polite" }, [distT.box, energyT.box]);
    var trayBox = el("div", { class: "cr-tray", role: "group", "aria-label": "Parts you can use" });
    var sceneBox = el("div", { class: "cr-scene" }), scene = null, skipping = false;
    var skipBtn = el("button", { type: "button", class: "btn btn-small cr-skip", text: "Skip animation", hidden: true, onclick: function () { skipping = true; } });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var runBtn = el("button", { type: "button", class: "btn btn-primary", text: "Run machine", onclick: run });
    var clearBtn = el("button", { type: "button", class: "btn", text: "Clear", onclick: function () { if (running) return; chain = []; draw(); setMessage(""); } });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show a machine that works", onclick: showAnswer });
    var newBtn = el("button", { type: "button", class: "btn", text: "New machine", onclick: function () { if (!running) newPuzzle(); } });
    var soundBtn = el("button", { type: "button", class: "btn btn-small", onclick: function () {
      PackLoader.safeSet(SOUND_KEY, soundOn() ? "off" : "on"); showSound(); if (soundOn()) bell();
    } });
    function showSound() { var on = soundOn(); soundBtn.textContent = on ? "Sound: on" : "Sound: off"; soundBtn.setAttribute("aria-pressed", on ? "true" : "false"); }
    showSound();

    root.appendChild(el("div", { class: "cr-wrap" }, [
      goalBox,
      el("h2", { class: "cr-head", text: "Your machine" }),
      sceneBox, skipBtn,
      slotsRow, ruler, totals,
      el("div", { class: "button-row cr-buttons" }, [runBtn, clearBtn, showBtn, newBtn]),
      message,
      el("h2", { class: "cr-head", text: "Parts" }),
      trayBox,
      el("div", { class: "cr-sound-row", hidden: SOUND_SETTING === "never" }, [soundBtn])
    ]));

    function setMessage(text, kind) { message.textContent = text; message.className = "message" + (kind ? " " + kind : ""); }

    function newPuzzle() {
      cancelAnimationFrame(timer); lock(false);
      skipBtn.hidden = true;
      puzzle = makePuzzle(level);
      chain = []; scored = false; solvedOnce = false;
      setMessage("");
      draw();
    }

    function drawGoal() {
      goalBox.innerHTML = "";
      goalBox.appendChild(icon("bell", 34));
      var lines = el("div", {});
      lines.appendChild(el("p", { class: "cr-goal-main", text: "Get the marble " + plural(puzzle.goal, "unit") + " to the bell. You have " + puzzle.budget + " energy to spend." }));
      if (puzzle.level === "easy") lines.appendChild(el("p", { class: "cr-goal-note", text: "Any order works. Going past the bell is fine." }));
      if (puzzle.time) lines.appendChild(el("p", { class: "cr-goal-time", text: puzzle.time.kind === "under" ? "Time goal: ring it in " + plural(puzzle.time.secs, "second") + " or less." : "Time goal: keep it running at least " + plural(puzzle.time.secs, "second") + " before the bell rings." }));
      if (puzzle.loss) lines.appendChild(el("p", { class: "cr-goal-note", text: "Each hand-off from one part to the next loses 1 energy to heat and sound." }));
      if (puzzle.rules) lines.appendChild(el("p", { class: "cr-goal-note", text: "Each part needs a roll or a push from the part before it. Ramps and pendulums need height: put them first, or right after a part that lifts." }));
      if (puzzle.level !== "easy") lines.appendChild(el("p", { class: "cr-goal-note", text: "Parts box: a part marked \u00d72 comes two to a box, so you can use it twice." }));
      goalBox.appendChild(lines);
    }

    function partFacts(id) {
      var p = PARTS[id];
      if (p.trap) return "Soaks up energy";
      return (p.cost ? "Costs " + p.cost + " energy" : "Free") + " → moves " + plural(p.steps, "unit") + (puzzle.time ? " · " + p.secs + " sec" : "");
    }
    function deal(id) {
      var p = PARTS[id];
      if (p.trap) return el("span", { class: "cr-deal" }, [el("span", { class: "cr-chip cost", text: "Soaks up energy" })]);
      var kids = [el("span", { class: "cr-chip " + (p.cost ? "cost" : "free"), text: p.cost ? "Costs " + p.cost + " energy" : "Free" }), " → ", el("span", { class: "cr-chip move", text: "moves " + plural(p.steps, "unit") })];
      if (puzzle.time) kids.push(el("span", { class: "cr-chip time", text: p.secs + " sec" }));
      return el("span", { class: "cr-deal" }, kids);
    }
    function partTags(id) {
      var p = PARTS[id], tags = [];
      if (!p.trap && p.steps / Math.max(1, p.secs) >= 4) tags.push(["fast", "fast"]);
      if (p.secs >= 4) tags.push(["slow", "slow"]);
      if (p.lifts) tags.push(["lift", "lifts up"]);
      if (p.needs === "height" && puzzle.rules) tags.push(["height", "needs height"]);
      return tags;
    }

    function draw() {
      drawGoal();
      scene = makeScene(chain);
      sceneBox.innerHTML = "";
      sceneBox.appendChild(scene.svg);
      if (!chain.length) sceneBox.appendChild(el("p", { class: "cr-scene-empty", text: "Tap parts below to build your machine. It will appear here." }));
      // Slots
      slotsRow.innerHTML = "";
      for (var i = 0; i < puzzle.slots; i++) {
        if (i > 0) slotsRow.appendChild(link(i));
        var id = chain[i];
        if (!id) { slotsRow.appendChild(el("div", { class: "cr-slot empty", role: "listitem", text: String(i + 1) })); continue; }
        slotsRow.appendChild(slotCard(id, i));
      }
      slotsRow.appendChild(el("span", { class: "cr-link", "aria-hidden": "true", text: "→" }));
      slotsRow.appendChild(el("div", { class: "cr-slot bell", role: "listitem", "aria-label": "Bell" }, [icon("bell", 32), el("span", { class: "cr-slot-name", text: "Bell" })]));
      // Tray
      trayBox.innerHTML = "";
      puzzle.tray.forEach(function (id) {
        var have = puzzle.counts[id], inUse = countIn(chain, id), left = have - inUse;
        var tags = partTags(id);
        var p = PARTS[id];
        var label = p.name + ": " + partFacts(id) + (have > 1 ? ". " + left + " of " + have + " left in the box" : "") + (left ? ". Tap to add it." : have === 1 ? ". In your machine; tap to take it out." : ". None left in the box.");
        var card = el("button", { type: "button", class: "cr-part" + (inUse ? " in" : "") + (!left ? " used" : "") + (p.trap ? " trap" : ""), "data-id": id, "aria-pressed": inUse ? "true" : "false",
          "aria-label": label,
          onclick: function () {
            if (running) return;
            if (left) add(id);
            else if (have === 1) remove(chain.indexOf(id));
            else setMessage("The box had " + have + " of the " + p.name.toLowerCase() + ", and both are in your machine.", "bad");
          } }, [
          icon(id, 40),
          el("span", { class: "cr-part-name", text: p.name }),
          have > 1 ? el("span", { class: "cr-count", text: "×" + have + " · " + left + " left" }) : null,
          deal(id),
          puzzle.rules && !p.trap ? el("span", { class: "cr-part-io", text: "Needs " + NEED_WORD[p.needs] + " · gives a " + p.gives }) : null,
          tags.length ? el("span", { class: "cr-tags" }, tags.map(function (t) { return el("span", { class: "cr-tag " + t[0], text: t[1] }); })) : null
        ]);
        trayBox.appendChild(card);
      });
      drawTotals();
      drawRuler(null);
    }

    function slotCard(id, i) {
      var p = PARTS[id];
      return el("div", { class: "cr-slot", role: "listitem", "data-slot": String(i) }, [
        icon(id, 36),
        el("span", { class: "cr-slot-name", text: p.name }),
        el("span", { class: "cr-slot-facts", text: p.trap ? "?" : (p.cost ? p.cost + " energy" : "free") + " · " + plural(p.steps, "unit") }),
        el("span", { class: "cr-slot-tools" }, [
          el("button", { type: "button", class: "cr-mini", "aria-label": "Move " + p.name + " left", text: "◀", disabled: i === 0 ? "disabled" : null, onclick: function () { move(i, -1); } }),
          el("button", { type: "button", class: "cr-mini", "aria-label": "Take out " + p.name, text: "✕", onclick: function () { remove(i); } }),
          el("button", { type: "button", class: "cr-mini", "aria-label": "Move " + p.name + " right", text: "▶", disabled: i >= chain.length - 1 ? "disabled" : null, onclick: function () { move(i, 1); } })
        ])
      ]);
    }

    // The joint between slot i-1 and slot i. Medium shows whether they connect; Challenge only shows what passes along.
    function link(i) {
      var a = chain[i - 1], b = chain[i];
      if (!puzzle.rules || !a) return el("span", { class: "cr-link", "aria-hidden": "true", text: "→" });
      var gives = PARTS[a].gives;
      if (!b || puzzle.level === "challenge") return el("span", { class: "cr-link", title: "gives " + gives }, [el("small", { text: gives === "none" ? "—" : gives }), "→"]);
      var ok = connects(a, b);
      return el("span", { class: "cr-link " + (ok ? "ok" : "bad"), title: ok ? "connects" : PARTS[b].name + " needs " + NEED_WORD[PARTS[b].needs] },
        [el("small", { text: ok ? gives : "✕" }), "→"]);
    }

    // The trackers show the plan before a run, and fill in live while the machine runs.
    function drawTotals() {
      var cost = 0, steps = 0, secs = 0;
      chain.forEach(function (id, i) { cost += PARTS[id].cost + (puzzle.loss && i > 0 ? 1 : 0); steps += PARTS[id].steps; secs += PARTS[id].secs; });
      setDistance(steps, puzzle.level === "challenge");
      setEnergy(cost, puzzle.loss && chain.length > 1 ? chain.length - 1 : 0);
    }
    function setDistance(units, hidden) {
      var t = distT;
      if (hidden) {
        t.num.textContent = "? of " + plural(puzzle.goal, "unit");
        t.fill.style.width = "0%";
        t.hint.textContent = "Hidden on Challenge. Run it to find out.";
        t.box.className = "cr-track";
        return;
      }
      t.num.textContent = units + " of " + plural(puzzle.goal, "unit");
      t.fill.style.width = Math.min(100, units / puzzle.goal * 100) + "%";
      var short = puzzle.goal - units;
      t.hint.textContent = short > 0 ? plural(short, "more unit") + " to reach the bell" : "Far enough to reach the bell";
      t.box.className = "cr-track" + (short > 0 ? "" : " good");
    }
    function setEnergy(used, lostInHandoffs) {
      var t = energyT, left = puzzle.budget - used;
      t.num.textContent = used + " of " + puzzle.budget + " used";
      t.fill.style.width = Math.min(100, used / puzzle.budget * 100) + "%";
      t.hint.textContent = left < 0 ? "Over by " + (-left) + ": take out a part or use cheaper ones"
        : left + " energy left to spend" + (lostInHandoffs ? " (" + lostInHandoffs + " lost in hand-offs)" : "");
      t.box.className = "cr-track energy" + (left < 0 ? " over" : "");
    }
    // Ruler: one colored piece per part, and the bell at the goal. upTo = steps reached so far (null = plan).
    function drawRuler(upTo) {
      ruler.innerHTML = "";
      var total = 0; chain.forEach(function (id) { total += PARTS[id].steps; });
      var span = Math.max(puzzle.goal, total) + 1;
      var from = 0;
      chain.forEach(function (id, i) {
        var w = PARTS[id].steps;
        if (!w) return;
        var shown = upTo === null ? w : Math.max(0, Math.min(w, upTo - from));
        var seg = el("span", { class: "cr-seg c" + (i % 6) + (upTo === null ? " plan" : ""), style: "left:" + (from / span * 100) + "%;width:" + (shown / span * 100) + "%" });
        if (shown > 0) seg.textContent = (i + 1) + (shown >= 2 ? " " + PARTS[id].name.split(" ")[0] : "");
        seg.title = (i + 1) + ". " + PARTS[id].name;
        ruler.appendChild(seg);
        from += w;
      });
      for (var s = 0; s <= span; s++) ruler.appendChild(el("span", { class: "cr-mark" + (s % 5 === 0 ? " big" : ""), style: "left:" + (s / span * 100) + "%" }, s % 5 === 0 ? [el("small", { text: String(s) })] : []));
      ruler.appendChild(el("span", { class: "cr-bellmark", style: "left:" + (puzzle.goal / span * 100) + "%" }, [icon("bell", 22)]));
    }

    function add(id) {
      if (chain.length >= puzzle.slots) { setMessage("All the slots are full. Take a part out first.", "bad"); return; }
      if (countIn(chain, id) >= puzzle.counts[id]) return;
      chain.push(id); setMessage(""); draw();
    }
    function remove(i) { if (running) return; chain.splice(i, 1); setMessage(""); draw(); }
    function move(i, d) {
      if (running) return;
      var j = i + d; if (j < 0 || j >= chain.length) return;
      var t = chain[i]; chain[i] = chain[j]; chain[j] = t; setMessage(""); draw();
    }

    function lock(on) {
      running = on;
      [runBtn, clearBtn, showBtn, newBtn].forEach(function (b) { b.disabled = on; });
      root.classList.toggle("cr-running", on);
    }

    function run() {
      if (running) return;
      if (!chain.length) { setMessage("Add some parts to your machine first.", "bad"); return; }
      var r = simulate(chain, puzzle);
      lock(true); setMessage("");
      skipping = false; skipBtn.hidden = false;
      scene.reset();
      var slots = slotsRow.querySelectorAll(".cr-slot[data-slot]");
      var k = 0, shownSteps = 0;
      var stepMs = function (secs) { return Math.max(1200, secs * 480); };
      // Run one animation; Skip animation jumps it to the end.
      function animate(dur, onFrame, done) {
        var t0 = null;
        (function f(t) {
          if (t0 === null) t0 = t;
          var p = skipping ? 1 : Math.min(1, (t - t0) / dur);
          onFrame(p);
          if (p < 1) timer = requestAnimationFrame(f); else done();
        })(performance.now());
      }
      function next() {
        slots.forEach(function (s) { s.classList.remove("active"); });
        if (k >= r.events.length) return ending();
        var ev = r.events[k];
        var slot = slots[ev.i];
        if (slot) slot.classList.add("active");
        if (!skipping) tick(ev.i);
        setEnergy(puzzle.budget - ev.energy, 0);
        animate(stepMs(PARTS[ev.id].secs), function (p) {
          scene.play(ev.i, p);
          shownSteps = ev.from + (ev.to - ev.from) * p;
          drawRuler(shownSteps);
          setDistance(Math.floor(shownSteps), false);
        }, function () { k++; next(); });
      }
      // What happens after the last part that ran: the bell, or the reason it stopped.
      function ending() {
        var done = function () { skipBtn.hidden = true; finish(); };
        if (r.rang) {
          var chimeAt = scene.strikeAt(r.at), chimed = false;
          return animate(2200, function (p) {
            scene.bell(p, r.at);
            if (!chimed && p >= chimeAt) { chimed = true; if (timeOk(puzzle, r.secs)) bell(); }
          }, done);
        }
        if (r.stop === "link") return animate(600, function (p) { scene.play(r.at, 0.1 * p); }, function () { scene.stopMark(r.at * SW + 20, "✕ needs " + NEED_WORD[PARTS[chain[r.at]].needs]); done(); });
        if (r.stop === "sponge") return animate(1600, function (p) { scene.play(r.at, p); }, function () { scene.stopMark(r.at * SW + SW / 2, "Soaked up!"); done(); });
        if (r.stop === "energy") return animate(1400, function (p) { scene.play(r.at, 0.3 * Math.sin(Math.PI / 2 * p)); }, function () { scene.stopMark(r.at * SW + SW / 2, "Out of energy"); done(); });
        return animate(1000, function (p) { scene.rollShort(p); }, function () { scene.stopMark(scene.n * SW + 60, plural(puzzle.goal - r.steps, "unit") + " short"); done(); });
      }
      function finish() {
        lock(false);
        var won = !!r.rang && timeOk(puzzle, r.secs);
        if (!scored) { scored = true; levels.mastery.result(won); }
        if (won) solvedOnce = true;
        else thud();
        var p = r.at !== undefined && chain[r.at] ? PARTS[chain[r.at]] : null;
        var badSlot = r.at !== undefined ? slots[r.at] : null;
        if (badSlot && !won) badSlot.classList.add("stopped");
        var text, used = puzzle.budget - r.energy;
        if (won) {
          text = "Ding! The marble went " + plural(r.steps, "unit") + " and rang the bell in " + plural(r.secs, "second") + ". You used " + used + " of " + puzzle.budget + " energy.";
          if (puzzle.best === undefined) puzzle.best = thriftiest(puzzle);
          if (puzzle.best !== null) {
            if (used <= puzzle.best) text += " Thrifty! That matches the thriftiest machine" + (puzzle.level !== "easy" ? " ⭐" : "") + ".";
            else text += " The thriftiest machine uses " + puzzle.best + " energy. Can you find it?";
          }
        }
        else if (r.rang) text = "The bell rang in " + plural(r.secs, "second") + ", but the time goal was " + (puzzle.time.kind === "under" ? plural(puzzle.time.secs, "second") + " or less. Try faster parts." : "at least " + plural(puzzle.time.secs, "second") + ". Try slower parts.");
        else if (r.stop === "link") text = "The machine stopped at the " + p.name + ". It needs " + NEED_WORD[p.needs] + (p.needs === "height" ? " (put it first, or after a part that lifts)" : "") + ", but the " + PARTS[chain[r.at - 1]].name + " part gives " + (PARTS[chain[r.at - 1]].gives === "none" ? "nothing" : "a " + PARTS[chain[r.at - 1]].gives) + ".";
        else if (r.stop === "sponge") text = "The sponge soaked up all the energy, so the machine stopped. Energy didn't vanish: it went into the sponge as a little heat and squish.";
        else if (r.stop === "energy") text = "Out of energy: the " + p.name.toLowerCase() + " needed " + r.need + (puzzle.loss ? " (including 1 lost in the hand-off)" : "") + ", but only " + r.energy + " was left. Try a cheaper part.";
        else text = "Not quite: the marble stopped " + plural(puzzle.goal - r.steps, "unit") + " short of the bell. Add a part or use parts that move it farther.";
        if (!won && solvedOnce) text += " (You already rang it once. Try another way!)";
        setMessage(text, won ? "good" : "bad");
        drawTotals();
        drawRuler(r.steps);
      }
      next();
    }

    function showAnswer() {
      if (running) return;
      if (!scored) { scored = true; levels.mastery.result(false); }
      chain = puzzle.solution.slice();
      draw();
      setMessage("Here is one machine that works. Press Run machine to watch it. There may be other ways too!");
    }

    newPuzzle();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { solution: puzzle.solution.slice(), name: function (id) { return PARTS[id].name; } }; };
    return function () { cancelAnimationFrame(timer); };
  }

  PuzzleLab.registerGame({
    id: "chain-reaction",
    settingsKey: "chainReaction",
    defaultLevel: "easy",
    demoLevel: "easy",
    title: "Chain Reaction Machine",
    tagline: "Build a machine to ring the bell",
    description: "Pick parts and put them in order to ring the bell without running out of energy.",
    accent: 4,
    mount: mount
  });

  window.ChainReaction = { PARTS: PARTS, simulate: simulate, makePuzzle: makePuzzle, connects: connects, thriftiest: thriftiest, makeScene: makeScene };
})();

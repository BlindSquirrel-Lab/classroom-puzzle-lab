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
      var box = el("div", { class: "cr-track" }, [el("span", { class: "cr-track-label", text: label }), num, el("span", { class: "cr-track-back" }, [fill]), hint]);
      return { box: box, num: num, fill: fill, hint: hint };
    }
    var distT = tracker("Distance"), energyT = tracker("Energy");
    var totals = el("div", { class: "cr-trackers", role: "status", "aria-live": "polite" }, [distT.box, energyT.box]);
    var trayBox = el("div", { class: "cr-tray", role: "group", "aria-label": "Parts you can use" });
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
      slotsRow, ruler, totals,
      el("div", { class: "button-row" }, [runBtn, clearBtn, showBtn, newBtn]),
      message,
      el("h2", { class: "cr-head", text: "Parts" }),
      trayBox,
      el("div", { class: "cr-sound-row", hidden: SOUND_SETTING === "never" }, [soundBtn])
    ]));

    function setMessage(text, kind) { message.textContent = text; message.className = "message" + (kind ? " " + kind : ""); }

    function newPuzzle() {
      cancelAnimationFrame(timer); lock(false);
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
        if (shown >= 2) seg.textContent = PARTS[id].name.split(" ")[0];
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
      var slots = slotsRow.querySelectorAll(".cr-slot[data-slot]");
      var k = 0, shownSteps = 0;
      var stepMs = function (secs) { return Math.max(350, secs * 320); };
      function next() {
        slots.forEach(function (s) { s.classList.remove("active"); });
        if (k >= r.events.length) return finish();
        var ev = r.events[k];
        var slot = slots[ev.i];
        if (slot) slot.classList.add("active");
        tick(ev.i);
        setEnergy(puzzle.budget - ev.energy, 0);
        var dur = stepMs(PARTS[ev.id].secs), t0 = null;
        (function grow(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          shownSteps = ev.from + (ev.to - ev.from) * p;
          drawRuler(shownSteps);
          setDistance(Math.floor(shownSteps), false);
          if (p < 1) timer = requestAnimationFrame(grow); else { k++; next(); }
        })(performance.now());
      }
      function finish() {
        lock(false);
        var won = !!r.rang && timeOk(puzzle, r.secs);
        if (!scored) { scored = true; levels.mastery.result(won); }
        if (won) { bell(); solvedOnce = true; }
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
    description: "Pick parts and put them in order to ring the bell without running out of energy.",
    accent: 4,
    mount: mount
  });

  window.ChainReaction = { PARTS: PARTS, simulate: simulate, makePuzzle: makePuzzle, connects: connects, thriftiest: thriftiest };
})();

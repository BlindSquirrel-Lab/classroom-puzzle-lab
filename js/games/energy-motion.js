// Energy into Motion: three short science activities for 4th grade (4-PS3).
//   race  - More energy, more speed: wind-up subs race. More winds = more stored
//           energy = faster and farther. A sub with 2x weight needs 2 winds per
//           step, 3x weight needs 3, and so on.
//   where - Where did the energy go? Something coasts and slows down. Students
//           pick every place its motion energy went (pushing, heat, sound).
//   bump  - Bump! A moving ball hits a small ball. Faster or bigger movers pass
//           on more energy, so the small ball rolls farther.
// Distances are whole steps on a track marked 0 to 10.
//
// Levels (the race has 4; Where and Bump have 3, and Intermediate plays as Medium there):
//   race   Easy: two light subs, predict which goes farther.
//          Medium: heavy subs too (2x weight: 2 winds per step).
//          Intermediate: 3x, 4x and 5x weight against a light sub. Predict.
//          Challenge: type how many winds Sub B needs to tie Sub A. The first
//          3 races are a weighted sub (2x to 5x) and a light one; then mixes
//          like 3x against 2x. Answers go up to 50 winds.
//   where  Easy: 3 right places + "It disappeared".
//          Medium: 3 right places mixed with 3 wrong ones.
//          Challenge: as Medium, plus pick where MOST of the energy went.
//   bump   Easy: compare two bumps that differ in one thing.
//          Medium: drag the flag to where the small ball will stop (within 1 step wins).
//          Challenge: pick speed and size to stop the ball on a target number.
//
// Teacher pack: "energyMotion": { "activities": ["race", "where", "bump"] }
(function () {
  var el = PuzzleLab.el;
  var NS = "http://www.w3.org/2000/svg";
  var ACT_KEY = "puzzleLab.energyActivity", SOUND_KEY = "puzzleLab.energySound";
  var ACTS = {
    race: { name: "More energy, more speed" },
    where: { name: "Where did the energy go?" },
    bump: { name: "Bump!" }
  };

  function S(tag, attrs, kids) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function easeOut(u) { return 1 - (1 - u) * (1 - u); }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Sound (follows the teacher's Sounds setting, like the mobiles) ----------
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
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = n.type || "sine"; o.frequency.setValueAtTime(n.hz, t + (n.at || 0));
        if (n.to) o.frequency.exponentialRampToValueAtTime(n.to, t + (n.at || 0) + n.len);
        g.gain.setValueAtTime(0.0001, t + (n.at || 0));
        g.gain.exponentialRampToValueAtTime(n.vol, t + (n.at || 0) + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (n.at || 0) + n.len);
        o.connect(g); g.connect(audioCtx.destination); o.start(t + (n.at || 0)); o.stop(t + (n.at || 0) + n.len + 0.05);
      });
    } catch (e) { /* no sound on this device */ }
  }
  function clunk() { tone([{ hz: 180, to: 70, len: 0.18, vol: 0.25, type: "triangle" }, { hz: 420, to: 200, len: 0.06, vol: 0.08, type: "square" }]); }
  function chime() { tone([{ hz: 660, len: 0.5, vol: 0.06 }, { hz: 990, len: 0.6, vol: 0.04, at: 0.12 }]); }

  // ---------- Drawings ----------
  // A track from x0 with 11 marks (0 to 10), "step" pixels apart.
  function track(x0, step, y, labels) {
    var g = S("g", { class: "em-track" });
    g.appendChild(S("line", { x1: x0, y1: y, x2: x0 + step * 10, y2: y, class: "em-track-line" }));
    for (var i = 0; i <= 10; i++) {
      g.appendChild(S("line", { x1: x0 + i * step, y1: y - 5, x2: x0 + i * step, y2: y + 5, class: "em-track-line" }));
      if (labels) g.appendChild(S("text", { x: x0 + i * step, y: y + 20, "text-anchor": "middle", class: "em-num", text: String(i) }));
    }
    return g;
  }
  // A wind-up sub pointing right, nose at (0, 0).
  // weight: 1 = light, 2 to 5 = carries a crate marked 2x to 5x.
  function subShape(weight, label) {
    var heavy = weight > 1;
    var outer = S("g", { class: "em-sub" + (heavy ? " heavy" : "") });
    var g = S("g", { transform: "scale(1.35)" });
    outer.appendChild(g);
    g.appendChild(S("ellipse", { cx: -26, cy: 0, rx: 26, ry: 11, class: "em-sub-body" }));
    g.appendChild(S("rect", { x: -32, y: -19, width: 11, height: 10, rx: 2, class: "em-sub-body" }));
    g.appendChild(S("circle", { cx: -12, cy: -1, r: 3.5, class: "em-sub-window" }));
    g.appendChild(S("ellipse", { cx: -55, cy: 0, rx: 3, ry: 8, class: "em-prop" }));
    if (heavy) {
      g.appendChild(S("rect", { x: -24, y: -22, width: 20, height: 12, rx: 1, class: "em-crate" }));
      g.appendChild(S("text", { x: -14, y: -13, "text-anchor": "middle", class: "em-crate-text", text: weight + "×" }));
    }
    g.appendChild(S("text", { x: -30, y: 4, "text-anchor": "middle", class: "em-sub-label", text: label }));
    return outer;
  }
  function ball(r, cls) {
    var g = S("g", { class: "em-ball " + (cls || "") });
    g.appendChild(S("circle", { cx: 0, cy: -r, r: r }));
    g.appendChild(S("path", { d: "M " + (-r * 0.5) + " " + (-r * 1.3) + " a " + r * 0.6 + " " + r * 0.6 + " 0 0 1 " + r * 0.6 + " -" + r * 0.25, class: "em-shine" }));
    return g;
  }
  function flagShape() {
    var g = S("g", { class: "em-flag" });
    g.appendChild(S("line", { x1: 0, y1: 0, x2: 0, y2: -40 }));
    g.appendChild(S("path", { d: "M 0 -40 L 22 -33 L 0 -26 Z" }));
    return g;
  }
  function listWords(list) { return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1]; }
  function moveTo(node, x, y, deg) { node.setAttribute("transform", "translate(" + x + " " + y + ")" + (deg ? " rotate(" + deg + ")" : "")); }

  // ---------- Where did the energy go? scenes ----------
  // Each scene: 3 places the energy really goes (with rough shares), and wrong ideas.
  var SCENES = [
    { thing: "sub", title: "A sub turns off its motor and coasts. It slows down and stops.",
      places: [["Pushing water out of the way", 60, "Pushing the water"], ["Heat (the water warms a tiny bit)", 30, "Heat"], ["Sound", 10, "Sound"]],
      traps: ["It disappeared", "It went back into the battery", "It turned into more speed"] },
    { thing: "ball", title: "A soccer ball rolls across the grass. It slows down and stops.",
      places: [["Pushing and bending the grass", 55, "Pushing the grass"], ["Heat (rubbing warms the ball and grass)", 35, "Heat"], ["Sound", 10, "Sound"]],
      traps: ["It disappeared", "It turned into light", "It got stored in the ball for later"] },
    { thing: "bike", title: "A rider stops pedaling. The bike coasts, slows down and stops.",
      places: [["Pushing the air out of the way", 50, "Pushing the air"], ["Heat (in the tires and wheels)", 40, "Heat"], ["Sound", 10, "Sound"]],
      traps: ["It disappeared", "It went back into the rider's food", "It turned into more speed"] },
    { thing: "car", title: "A toy car rolls across the carpet. It slows down and stops.",
      places: [["Rubbing on the carpet", 55, "Rubbing the carpet"], ["Heat (the wheels warm a tiny bit)", 35, "Heat"], ["Sound", 10, "Sound"]],
      traps: ["It disappeared", "It turned into light", "It went back into the wind-up spring"] },
    { thing: "top", title: "A spinning top spins slower and slower, then falls over.",
      places: [["Rubbing on the floor", 45, "Rubbing the floor"], ["Pushing the air around it", 35, "Pushing the air"], ["Sound", 20, "Sound"]],
      traps: ["It disappeared", "It turned into light", "It got stored in the top for later"] }
  ];

  // ---------- Bump! distances (whole steps) ----------
  // How far the small ball rolls after the bump. Faster and bigger send it farther.
  var SPEEDS = ["slow", "medium", "fast"], SIZES = ["small", "medium", "big"];
  var BUMP = { small: { slow: 1, medium: 2, fast: 4 }, medium: { slow: 2, medium: 4, fast: 8 }, big: { slow: 3, medium: 6, fast: 10 } };
  var RADIUS = { small: 11, medium: 15, big: 20 };
  var SPEED_WORD = { slow: "Slow", medium: "Medium", fast: "Fast" }, SIZE_WORD = { small: "Small", medium: "Medium", big: "Big" };

  function mount(root, pack, levelInfo) {
    SOUND_SETTING = (pack && pack.settings && pack.settings.sound) || "on";
    var cfg = pack.energyMotion || { activities: ["race", "where", "bump"] };
    var acts = cfg.activities.filter(function (a) { return ACTS[a]; });
    if (!acts.length) acts = ["race", "where", "bump"];
    var saved = PackLoader.safeGet(ACT_KEY);
    var act = levelInfo.demo ? acts[0] : (acts.indexOf(saved) !== -1 ? saved : acts[0]);
    var level = levelInfo.level;
    var raf = 0, timers = [];
    var scored = false;     // this round already counted for stars
    var peek = {};
    var bumpLog = [];

    function stopAnims() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function animate(ms, step, done) {
      cancelAnimationFrame(raf);
      if (reduced) ms = Math.min(ms, 250);
      var t0 = null;
      function f(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / ms);
        step(p);
        if (p < 1) raf = requestAnimationFrame(f); else if (done) done();
      }
      raf = requestAnimationFrame(f);
    }
    function score(won) { if (scored) return; scored = true; levels.mastery.result(won); }

    var howTo = el("p", { class: "how-to" });
    root.appendChild(howTo);
    var levels = PuzzleLab.levelPicker("energy-motion", levelInfo, function () { challengeRaces = 0; startRound(); });
    root.appendChild(levels);
    var actRow = el("div", { class: "button-row em-acts", role: "group", "aria-label": "Activity" });
    var actButtons = {};
    acts.forEach(function (a) {
      actButtons[a] = el("button", { type: "button", class: "btn", text: ACTS[a].name, onclick: function () {
        if (act === a) return;
        act = a; PackLoader.safeSet(ACT_KEY, a); startRound();
      } });
      actRow.appendChild(actButtons[a]);
    });
    if (acts.length > 1) root.appendChild(actRow);

    var stage = el("div", { class: "em-stage" });
    var controls = el("div", { class: "em-controls" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var buttons = el("div", { class: "button-row em-buttons" });
    var soundBtn = el("button", { type: "button", class: "btn btn-small", onclick: function () {
      PackLoader.safeSet(SOUND_KEY, soundOn() ? "off" : "on"); showSound(); if (soundOn()) chime();
    } });
    function showSound() { var on = soundOn(); soundBtn.textContent = on ? "Sound: on" : "Sound: off"; soundBtn.setAttribute("aria-pressed", on ? "true" : "false"); }
    showSound();
    root.appendChild(el("div", { class: "em-wrap" }, [stage, controls, buttons, message,
      el("div", { class: "em-sound-row", hidden: SOUND_SETTING === "never" }, [soundBtn])]));

    function setMessage(text, kind) { message.textContent = text; message.className = "message" + (kind ? " " + kind : ""); }
    function btn(text, onclick, primary) { return el("button", { type: "button", class: "btn" + (primary ? " btn-primary" : ""), text: text, onclick: onclick }); }
    // A row of choice buttons; only one pressed at a time.
    function choiceRow(label, options, onPick) {
      var row = el("div", { class: "button-row em-choice-row", role: "group", "aria-label": label });
      var bs = options.map(function (o) {
        var b = el("button", { type: "button", class: "btn em-choice", "aria-pressed": "false", text: o[1], "data-value": o[0], onclick: function () {
          bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          onPick(o[0]);
        } });
        return b;
      });
      bs.forEach(function (b) { row.appendChild(b); });
      row.set = function (v) { bs.forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-value") === v ? "true" : "false"); }); };
      row.lock = function (on) { bs.forEach(function (x) { x.disabled = on; }); };
      return row;
    }

    var RACE_LEVELS = ["easy", "medium", "intermediate", "challenge"], OTHER_LEVELS = ["easy", "medium", "challenge"];
    var challengeRaces = 0;   // races played at Challenge since the level was picked (mixes start after 3)
    function startRound() {
      var before = levelInfo.level;
      levels.setLevels(act === "race" ? RACE_LEVELS : OTHER_LEVELS);
      if (levelInfo.level !== before) return;   // the level picker moved to Medium and started a new round
      // A teacher can lock Intermediate; Where and Bump have no Intermediate, so they play Medium.
      level = levelInfo.level === "intermediate" && act !== "race" ? "medium" : levelInfo.level;
      stopAnims();
      scored = false;
      peek = { activity: act };
      Object.keys(actButtons).forEach(function (a) { actButtons[a].setAttribute("aria-pressed", a === act ? "true" : "false"); });
      stage.innerHTML = ""; controls.innerHTML = ""; buttons.innerHTML = "";
      setMessage("");
      if (act === "race") race();
      else if (act === "where") where();
      else bump();
    }

    // =====================================================================
    // More energy, more speed
    // =====================================================================
    function race() {
      var W = 660, H = 220, X0 = 70, STEP = 56, LANES = [78, 168];
      var heavyRule = level !== "easy";
      var big = level === "intermediate" || level === "challenge";   // weights past 2x, so up to 50 winds
      var MAX_WINDS = big ? 50 : 10;
      howTo.textContent = level === "easy"
        ? "Each wind of the key stores energy in the sub. Predict which sub will go farther, then race!"
        : level === "medium"
          ? "Each wind stores energy. A heavy sub (crate marked 2×) needs 2 winds to go 1 step. A light sub needs 1. Predict, then race!"
          : level === "intermediate"
            ? "Heavier subs need more energy to move. A crate marked 3× means 3 winds for each step, 4× means 4, and 5× means 5. A light sub needs 1. Predict, then race!"
            : "A crate marked 2× means 2 winds for each step, 3× means 3, and so on. A light sub needs 1. How many winds does Sub B need to tie Sub A?";
      var subs = makeSubs();
      var pick = null, raced = false, freePlay = false;

      function makeSubs() {
        var a, b, w, k;
        if (level === "easy") {
          a = { w: 1, winds: rand(1, 10) };
          b = { w: 1, winds: Math.random() < 0.15 ? a.winds : rand(1, 10) };
        } else if (level === "medium") {
          a = { heavy: Math.random() < 0.5 }; b = { heavy: !a.heavy || Math.random() < 0.3 };
          if (Math.random() < 0.4) { a.heavy = true; b.heavy = false; }
          var wind = function (s) { return s.heavy ? 2 * rand(1, 5) : rand(1, 10); };
          a.winds = wind(a);
          // Often the same winds, so the weight decides it.
          b.winds = Math.random() < 0.4 && (!b.heavy || a.winds % 2 === 0) ? a.winds : wind(b);
          a.w = a.heavy ? 2 : 1; b.w = b.heavy ? 2 : 1;
        } else if (level === "intermediate") {
          // A 3x, 4x or 5x sub against a light sub.
          w = PuzzleLab.pick([3, 4, 5]);
          a = { w: w }; b = { w: 1 };
          var r = Math.random();
          if (r < 0.35) {          // same winds: the weight decides it
            k = rand(1, Math.floor(10 / w));
            a.winds = b.winds = w * k;
          } else if (r < 0.55) {   // a tie: the heavy sub has exactly enough extra winds
            k = rand(1, 10);
            a.winds = w * k; b.winds = k;
          } else {
            a.winds = w * rand(1, 10); b.winds = rand(1, 10);
          }
        } else {
          // Challenge: Sub B's winds are the answer.
          var mixed = challengeRaces >= 3 && Math.random() < 0.7;
          challengeRaces++;
          var heavyW = rand(2, 5);
          if (mixed) {
            var ws = PuzzleLab.shuffle([2, 3, 4, 5]);
            a = { w: ws[0] }; b = { w: ws[1] };
          } else if (Math.random() < 0.5) { a = { w: heavyW }; b = { w: 1 }; }
          else { a = { w: 1 }; b = { w: heavyW }; }
          var steps = rand(1, Math.min(10, Math.floor(50 / Math.max(a.w, b.w))));
          a.winds = a.w * steps;
          b.winds = 0;
          return [a, b];
        }
        if (Math.random() < 0.5) return [b, a];
        return [a, b];
      }
      function dist(s) { return heavyRule ? s.winds / s.w : s.winds; }
      function answer() { var d = dist(subs[0]) - dist(subs[1]); return d > 0 ? "A" : d < 0 ? "B" : "Tie"; }
      function weightWord(s) { return s.w === 1 ? "light" : level === "medium" ? "heavy" : s.w + "× weight"; }
      function windWord(n) { return n + (n === 1 ? " wind" : " winds"); }

      var svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "em-svg", role: "img", "aria-label": "Race track with two subs" });
      svg.appendChild(S("rect", { x: 0, y: 0, width: W, height: H, rx: 12, class: "em-water" }));
      svg.appendChild(track(X0, STEP, LANES[0] + 22, false));
      svg.appendChild(track(X0, STEP, LANES[1] + 22, true));
      var nodes = [], bars = [], labels = [];
      subs.forEach(function (s, i) {
        var lab = S("text", { x: 12, y: LANES[i] - 35, class: "em-lane-label" });
        labels.push(lab); svg.appendChild(lab);
        var barBack = S("rect", { x: 280, y: LANES[i] - 42, width: 100, height: 12, rx: 3, class: "em-bar-back" });
        var bar = S("rect", { x: 280, y: LANES[i] - 42, width: 0, height: 12, rx: 3, class: "em-bar-fill" });
        svg.appendChild(barBack); svg.appendChild(bar);
        svg.appendChild(S("text", { x: 386, y: LANES[i] - 32, class: "em-small", text: "stored energy" }));
        bars.push(bar);
        var n = subShape(heavyRule ? s.w : 1, i ? "B" : "A");
        moveTo(n, X0, LANES[i]);
        nodes.push(n); svg.appendChild(n);
      });
      stage.appendChild(svg);

      function barWidth(winds) { return 100 * winds / MAX_WINDS; }
      function paint() {
        subs.forEach(function (s, i) {
          labels[i].textContent = "Sub " + (i ? "B" : "A") + ": " + (level === "challenge" && i === 1 && !s.winds ? "? winds" : windWord(s.winds)) + (heavyRule ? ", " + weightWord(s) : "");
          bars[i].setAttribute("width", barWidth(s.winds));
          moveTo(nodes[i], X0, LANES[i]);
        });
      }
      paint();
      var need = dist(subs[0]) * subs[1].w;
      peek.answer = level === "challenge" ? String(need) : answer();

      function runRace(then) {
        raced = true;
        var d = subs.map(dist), dur = d.map(function (x) { return 700 + 260 * x; }), total = Math.max(dur[0], dur[1]);
        tone([{ hz: 300, to: 600, len: 0.35, vol: 0.05, type: "sawtooth" }]);
        animate(total, function (p) {
          subs.forEach(function (s, i) {
            var u = Math.min(1, p * total / dur[i]), e = easeOut(u);
            moveTo(nodes[i], X0 + d[i] * STEP * e, LANES[i]);
            bars[i].setAttribute("width", barWidth(s.winds) * (1 - e));
            nodes[i].querySelector(".em-prop").setAttribute("ry", u < 1 ? 3 + 5 * Math.abs(Math.sin(p * 40 + i)) : 8);
          });
        }, then);
      }
      function stepWord(n) { return n + (n === 1 ? " step" : " steps"); }
      // "light, so 4 winds = 4 steps" or "3× weight, so 12 winds ÷ 3 = 4 steps"
      function howFar(s) { return s.w === 1 ? "light, so " + windWord(s.winds) + " = " + stepWord(dist(s)) : (level === "medium" ? "heavy" : s.w + "× weight") + ", so " + windWord(s.winds) + " ÷ " + s.w + " = " + stepWord(dist(s)); }
      function rule() {
        var ws = [];
        subs.forEach(function (s) { if (s.w > 1 && ws.indexOf(s.w) === -1) ws.push(s.w); });
        ws.sort();
        return " A sub with " + ws.map(function (w) { return w + "×"; }).join(" or ") + " weight needs " + ws.join(" or ") + " winds for each step; a light sub needs 1.";
      }
      function explain() {
        var d = subs.map(dist), a = answer();
        var who = subs.map(function (s, i) { return "Sub " + (i ? "B" : "A") + ": " + windWord(s.winds) + (heavyRule ? ", " + weightWord(s) : "") + " → " + stepWord(d[i]) + "."; }).join(" ");
        if (!heavyRule) return who + (a === "Tie" ? " Same winds, same stored energy, so they tied." : " Sub " + a + " had more winds, so it stored more energy. More energy made it go faster and farther.");
        if (subs[0].winds === subs[1].winds && subs[0].w !== subs[1].w) return who + " Same winds, but the heavier sub needs more energy for each step, so it went slower and not as far.";
        if (subs[0].w === subs[1].w) return who + (a === "Tie" ? " Same winds and same weight, so they tied." : " Same weight, so the sub with more winds went farther.");
        return who + rule();
      }

      if (level !== "challenge") {
        var row = choiceRow("Which sub will go farther?", [["A", "Sub A"], ["B", "Sub B"], ["Tie", "Tie"]], function (v) { pick = v; goBtn.disabled = false; });
        controls.appendChild(el("p", { class: "em-q", text: "Which sub will go farther?" }));
        controls.appendChild(row);
        var goBtn = btn("Race!", function () {
          if (freePlay) { goBtn.disabled = true; runRace(function () { goBtn.disabled = false; setMessage(explain()); }); return; }
          if (!pick || raced) return;
          row.lock(true); goBtn.disabled = true;
          runRace(function () {
            var won = pick === answer();
            score(won);
            if (won) chime();
            setMessage((won ? "Correct! " : "Not this time. ") + explain(), won ? "good" : "bad");
            tryBtn.hidden = false;
          });
        }, true);
        goBtn.disabled = true;
        var tryBtn = btn("Try your own winds", function () {
          freePlay = true; tryBtn.hidden = true; goBtn.disabled = false;
          controls.innerHTML = "";
          controls.appendChild(el("p", { class: "em-q", text: "Change the winds, then race again. What happens?" }));
          subs.forEach(function (s, i) {
            var out = el("span", { class: "em-count", text: String(s.winds) });
            var step = heavyRule ? s.w : 1;
            var most = big ? Math.min(MAX_WINDS, 10 * step) : 10;
            var set = function (v) { s.winds = Math.max(step, Math.min(most, v)); out.textContent = String(s.winds); paint(); setMessage(""); };
            controls.appendChild(el("div", { class: "button-row em-stepper" }, [
              el("span", { class: "label", text: "Sub " + (i ? "B" : "A") + " winds:" }),
              el("button", { type: "button", class: "btn btn-small", "aria-label": "Fewer winds for Sub " + (i ? "B" : "A"), text: "−", onclick: function () { set(s.winds - step); } }),
              out,
              el("button", { type: "button", class: "btn btn-small", "aria-label": "More winds for Sub " + (i ? "B" : "A"), text: "+", onclick: function () { set(s.winds + step); } })
            ]));
          });
        });
        tryBtn.hidden = true;
        buttons.appendChild(goBtn); buttons.appendChild(tryBtn); buttons.appendChild(btn("New race", startRound));
      } else {
        var input = el("input", { type: "number", min: "1", max: String(MAX_WINDS), class: "em-input", "aria-label": "Winds for Sub B", inputmode: "numeric" });
        controls.appendChild(el("p", { class: "em-q" }, ["Sub B needs ", input, " winds to tie Sub A."]));
        var go = btn("Race!", function () {
          var v = parseInt(input.value, 10);
          if (!(v >= 1 && v <= MAX_WINDS)) { setMessage("Type a number of winds from 1 to " + MAX_WINDS + ".", "bad"); return; }
          subs[1].winds = v; paint(); input.disabled = true; go.disabled = true;
          runRace(function () {
            var won = v === need;
            score(won);
            if (won) chime();
            var d = subs.map(dist);
            setMessage(won ? "A tie! Sub A is " + howFar(subs[0]) + ". Sub B is " + howFar(subs[1]) + "."
              : "Not a tie: Sub A went " + stepWord(d[0]) + ", Sub B went " + stepWord(d[1]) + ". Sub A is " + howFar(subs[0]) + ". Sub B " + (subs[1].w === 1 ? "is light, so it needed " + windWord(need) + "." : "has " + subs[1].w + "× weight, so it needed " + d[0] + " × " + subs[1].w + " = " + windWord(need) + "."), won ? "good" : "bad");
          });
        }, true);
        input.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
        buttons.appendChild(go); buttons.appendChild(btn("New race", startRound));
      }
    }

    // =====================================================================
    // Where did the energy go?
    // =====================================================================
    var lastScene = -1;
    function where() {
      howTo.textContent = level === "challenge"
        ? "Watch it slow down. Pick every place the motion energy went. Then pick where MOST of it went."
        : "Watch it slow down. Its motion energy doesn't vanish. Pick every place the energy went.";
      var si; do { si = rand(0, SCENES.length - 1); } while (si === lastScene && SCENES.length > 1);
      lastScene = si;
      var sc = SCENES[si];
      var right = sc.places.map(function (p) { return p[0]; });
      var wrong = level === "easy" ? ["It disappeared"] : sc.traps.slice(0, 3);
      var options = PuzzleLab.shuffle(right.concat(wrong));
      var most = sc.places[0][0];
      var chosen = {}, mostPick = null, done = false;
      peek.answer = right; peek.most = most;

      var W = 660, H = 170, GROUND = 130;
      var svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "em-svg", role: "img", "aria-label": sc.title });
      svg.appendChild(S("rect", { x: 0, y: 0, width: W, height: H, rx: 12, class: sc.thing === "sub" ? "em-water" : "em-sky" }));
      if (sc.thing !== "sub") svg.appendChild(S("rect", { x: 0, y: GROUND, width: W, height: H - GROUND, class: sc.thing === "ball" ? "em-grass" : sc.thing === "car" ? "em-carpet" : sc.thing === "top" ? "em-floor" : "em-road" }));
      var thing = drawThing(sc.thing);
      svg.appendChild(thing);
      var speedText = S("text", { x: W - 16, y: 26, "text-anchor": "end", class: "em-small" });
      svg.appendChild(speedText);
      stage.appendChild(el("p", { class: "em-scene-title", text: sc.title }));
      stage.appendChild(svg);

      // Motion energy bar draining into 3 buckets.
      var motionFill = el("span", { class: "em-meter-fill" });
      var meter = el("div", { class: "em-meter" }, [el("span", { class: "em-meter-label", text: "Motion energy" }), el("span", { class: "em-meter-back" }, [motionFill])]);
      var buckets = sc.places.map(function (p) {
        var fill = el("span", { class: "em-bucket-fill" });
        var name = el("span", { class: "em-bucket-name", text: "?" });
        return { fill: fill, name: name, share: p[1], label: p[2], node: el("div", { class: "em-bucket" }, [el("span", { class: "em-bucket-cup" }, [fill]), name]) };
      });
      var bucketRow = el("div", { class: "em-buckets", "aria-label": "Three buckets the energy went into" }, buckets.map(function (b) { return b.node; }));
      stage.appendChild(el("div", { class: "em-flow" }, [meter, el("span", { class: "em-arrow", "aria-hidden": "true", text: "→" }), bucketRow]));

      function drawThing(kind) {
        var g = S("g", {});
        if (kind === "sub") g.appendChild(subShape(false, ""));
        else if (kind === "ball") { g.appendChild(ball(16, "em-soccer")); }
        else if (kind === "bike") {
          g.appendChild(S("circle", { cx: -48, cy: -16, r: 16, class: "em-wheel" }));
          g.appendChild(S("circle", { cx: 0, cy: -16, r: 16, class: "em-wheel" }));
          g.appendChild(S("path", { d: "M -48 -16 L -30 -42 L -6 -42 L 0 -16 M -30 -42 L -24 -16 L -48 -16 M -24 -16 L -6 -42 M -6 -42 L -2 -50 M -32 -46 L -26 -46", class: "em-frame" }));
          g.appendChild(S("circle", { cx: -26, cy: -66, r: 6, class: "em-rider" }));
          g.appendChild(S("path", { d: "M -27 -60 L -28 -44 M -26 -56 L -4 -50", class: "em-frame" }));
        } else if (kind === "car") {
          g.appendChild(S("rect", { x: -56, y: -30, width: 56, height: 18, rx: 5, class: "em-car" }));
          g.appendChild(S("path", { d: "M -46 -30 L -38 -42 L -18 -42 L -10 -30 Z", class: "em-car" }));
          g.appendChild(S("circle", { cx: -42, cy: -10, r: 8, class: "em-wheel" }));
          g.appendChild(S("circle", { cx: -14, cy: -10, r: 8, class: "em-wheel" }));
          g.appendChild(S("rect", { x: -30, y: -50, width: 4, height: 8, class: "em-frame" }));
        } else {
          g.appendChild(S("path", { d: "M 0 0 L -24 -30 L 24 -30 Z", class: "em-top" }));
          g.appendChild(S("rect", { x: -26, y: -36, width: 52, height: 8, rx: 4, class: "em-top-band" }));
          g.appendChild(S("rect", { x: -3, y: -50, width: 6, height: 14, class: "em-frame" }));
        }
        return g;
      }
      var spin = { n: 0 };
      function place(p) {
        var e = easeOut(p);
        var speed = Math.round(8 * (1 - e) * (1 - e) + (p < 1 ? 0.4 : 0));
        speedText.textContent = "speed: " + Math.max(0, speed);
        if (sc.thing === "top") {
          spin.n += 40 * (1 - e);
          var tilt = p < 0.92 ? Math.sin(spin.n / 20) * 6 * e : 70 * (p - 0.92) / 0.08;
          moveTo(thing, W / 2, GROUND, tilt);
          var band = thing.querySelector(".em-top-band");
          if (band) band.setAttribute("x", -26 + Math.sin(spin.n / 3) * 4 * (1 - p));
        } else {
          var y = sc.thing === "sub" ? 80 : GROUND;
          var x = (sc.thing === "sub" ? 110 : 90) + 440 * e;
          moveTo(thing, x, y);
          var b = thing.querySelector(".em-ball");
          if (b) b.setAttribute("transform", "rotate(" + (e * 440 / 16 * 57) + " 0 -16)");
        }
        motionFill.style.width = (100 * (1 - e)) + "%";
        buckets.forEach(function (bk) { bk.fill.style.height = (bk.share * e * 1.4) + "%"; });
      }
      function play() { animate(3200, place); }
      place(0);
      later(play, 300);

      var picks = el("div", { class: "button-row em-picks", role: "group", "aria-label": "Where did the energy go? Pick every one." });
      var optBtns = options.map(function (o) {
        var b = el("button", { type: "button", class: "btn em-choice", "aria-pressed": "false", text: o, onclick: function () {
          if (done) return;
          chosen[o] = !chosen[o]; b.setAttribute("aria-pressed", chosen[o] ? "true" : "false"); setMessage("");
        } });
        b.dataset.value = o;
        picks.appendChild(b);
        return b;
      });
      controls.appendChild(el("p", { class: "em-q", text: "Where did the motion energy go? Pick every one that is true." }));
      controls.appendChild(picks);
      var mostRow = null;
      if (level === "challenge") {
        controls.appendChild(el("p", { class: "em-q", text: "Where did MOST of the energy go?" }));
        mostRow = choiceRow("Where did most of the energy go?", right.map(function (r) { return [r, r]; }), function (v) { mostPick = v; setMessage(""); });
        controls.appendChild(mostRow);
      }

      var checkBtn = btn("Check", function () {
        if (done) return;
        var picked = options.filter(function (o) { return chosen[o]; });
        if (!picked.length) { setMessage("Pick at least one place the energy went.", "bad"); return; }
        if (mostRow && !mostPick) { setMessage("Also pick where MOST of the energy went.", "bad"); return; }
        done = true;
        stopAnims(); place(1);
        var missed = right.filter(function (r) { return !chosen[r]; });
        var extra = wrong.filter(function (w) { return chosen[w]; });
        var mostOk = !mostRow || mostPick === most;
        var won = !missed.length && !extra.length && mostOk;
        score(won);
        optBtns.forEach(function (b) {
          var ok = right.indexOf(b.dataset.value) !== -1;
          b.classList.add(ok ? "em-right" : (chosen[b.dataset.value] ? "em-wrong" : "em-faded"));
          b.setAttribute("aria-disabled", "true");
        });
        if (mostRow) mostRow.lock(true);
        buckets.forEach(function (bk) { bk.name.textContent = bk.label; });
        var parts = [];
        if (won) { chime(); parts.push("Yes! The energy didn't disappear. It went into " + listWords(sc.places.map(function (p) { return p[2].toLowerCase(); })) + "."); }
        else {
          if (chosen["It disappeared"]) parts.push("Energy never just disappears. Look at the buckets: it moved into other places.");
          extra.filter(function (w) { return w !== "It disappeared"; }).forEach(function (w) { parts.push("\"" + w + "\" isn't right: nothing pushed it faster or stored it back."); });
          if (missed.length) parts.push("Also true: " + missed.join("; ") + ".");
          if (!mostOk) parts.push("Most of it went to: " + most + ".");
        }
        if (level === "challenge" && won) parts.push("Most of it went to " + sc.places[0][2].toLowerCase() + ".");
        setMessage(parts.join(" "), won ? "good" : "bad");
        checkBtn.hidden = true;
      }, true);
      buttons.appendChild(checkBtn);
      buttons.appendChild(btn("Watch again", function () { place(0); later(play, 150); }));
      buttons.appendChild(btn("Next scene", startRound));
    }

    // =====================================================================
    // Bump!
    // =====================================================================
    function bump() {
      var W = 660, X0 = 110, STEP = 50;
      howTo.textContent = level === "easy"
        ? "A rolling ball bumps a small ball. Which bump sends the small ball farther?"
        : level === "medium"
          ? "A rolling ball bumps a small ball. Drag the flag to where you think the small ball will stop, then press Roll it!"
          : "Pick a speed and a size so the small ball stops right on the target number.";

      if (level === "easy") return bumpCompare();
      var setup = { speed: SPEEDS[rand(0, 2)], size: SIZES[rand(0, 2)] };
      var target = null, guess = 5, done = false;
      if (level === "challenge") {
        var reach = [];
        SIZES.forEach(function (z) { SPEEDS.forEach(function (s) { if (reach.indexOf(BUMP[z][s]) === -1) reach.push(BUMP[z][s]); }); });
        target = reach[rand(0, reach.length - 1)];
        setup = { speed: null, size: null };
      }
      var H = 170, Y = 110;
      var svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "em-svg em-bump-svg", role: "img", "aria-label": "Bump track" });
      svg.appendChild(S("rect", { x: 0, y: 0, width: W, height: H, rx: 12, class: "em-sky" }));
      svg.appendChild(S("rect", { x: 0, y: Y, width: W, height: H - Y, class: "em-floor" }));
      if (target !== null) {
        svg.appendChild(S("rect", { x: X0 + target * STEP - 18, y: Y - 6, width: 36, height: 12, rx: 3, class: "em-target" }));
        svg.appendChild(S("text", { x: X0 + target * STEP, y: 34, "text-anchor": "middle", class: "em-target-text", text: "Target: " + target }));
      }
      svg.appendChild(track(X0, STEP, Y, true));
      var flag = null;
      if (level === "medium") { flag = flagShape(); svg.appendChild(flag); }
      var mover = ball(RADIUS[setup.size || "medium"], "em-mover");
      var small = ball(RADIUS.small, "em-small-ball");
      svg.appendChild(mover); svg.appendChild(small);
      stage.appendChild(svg);
      var logBox = el("div", { class: "em-log" });
      stage.appendChild(logBox);
      drawLog();

      function placeStart() {
        var r = RADIUS[setup.size || "medium"];
        var old = mover;
        mover = ball(r, "em-mover");
        old.parentNode.replaceChild(mover, old);
        moveTo(mover, X0 - RADIUS.small - r - 50, Y);
        moveTo(small, X0, Y);
      }
      placeStart();
      function setFlag(v) {
        guess = Math.max(0, Math.min(10, Math.round(v)));
        if (flag) moveTo(flag, X0 + guess * STEP, Y);
        if (slider) { slider.value = String(guess); guessOut.textContent = String(guess); }
      }
      var slider = null, guessOut = null;
      if (level === "medium") {
        controls.appendChild(el("p", { class: "em-q", text: "The rolling ball: " + SPEED_WORD[setup.speed].toLowerCase() + " speed, " + SIZE_WORD[setup.size].toLowerCase() + " size. Where will the small ball stop?" }));
        guessOut = el("span", { class: "em-count" });
        slider = el("input", { type: "range", min: "0", max: "10", step: "1", class: "em-slider", "aria-label": "Your guess: where the small ball stops" });
        slider.addEventListener("input", function () { setFlag(parseInt(slider.value, 10)); });
        controls.appendChild(el("div", { class: "button-row em-stepper" }, [el("span", { class: "label", text: "My guess:" }), slider, guessOut]));
        setFlag(5);
        // Drag the flag on the picture too.
        var dragging = false;
        function toStep(e) { var r = svg.getBoundingClientRect(); return ((e.clientX - r.left) * W / r.width - X0) / STEP; }
        svg.addEventListener("pointerdown", function (e) { if (done) return; dragging = true; setFlag(toStep(e)); try { svg.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
        svg.addEventListener("pointermove", function (e) { if (dragging) setFlag(toStep(e)); });
        svg.addEventListener("pointerup", function () { dragging = false; });
        peek.answer = BUMP[setup.size][setup.speed];
        peek.setGuess = setFlag;
      } else {
        controls.appendChild(el("p", { class: "em-q", text: "Pick the rolling ball's speed and size." }));
        var sp = choiceRow("Speed", SPEEDS.map(function (s) { return [s, SPEED_WORD[s]]; }), function (v) { setup.speed = v; setMessage(""); });
        var sz = choiceRow("Size", SIZES.map(function (s) { return [s, SIZE_WORD[s]]; }), function (v) { setup.size = v; placeStart(); setMessage(""); });
        controls.appendChild(el("div", { class: "em-pair" }, [el("span", { class: "label", text: "Speed:" }), sp]));
        controls.appendChild(el("div", { class: "em-pair" }, [el("span", { class: "label", text: "Size:" }), sz]));
        var ways = [];
        SIZES.forEach(function (z) { SPEEDS.forEach(function (s) { if (BUMP[z][s] === target) ways.push({ speed: s, size: z }); }); });
        peek.answer = ways[0]; peek.pick = function (s, z) { sp.set(s); sz.set(z); setup.speed = s; setup.size = z; placeStart(); };
      }

      function drawLog() {
        logBox.innerHTML = "";
        if (!bumpLog.length) return;
        logBox.appendChild(el("span", { class: "label", text: "Your bumps: " }));
        bumpLog.slice(-6).forEach(function (r) { logBox.appendChild(el("span", { class: "em-log-item", text: SPEED_WORD[r.speed] + " + " + SIZE_WORD[r.size].toLowerCase() + " → " + r.d })); });
      }

      var go = btn("Roll it!", function () {
        if (done && level === "medium") return;
        if (!setup.speed || !setup.size) { setMessage("Pick a speed and a size first.", "bad"); return; }
        go.disabled = true;
        var d = BUMP[setup.size][setup.speed];
        runBump(svg, mover, small, setup, d, X0, STEP, Y, function () {
          bumpLog.push({ speed: setup.speed, size: setup.size, d: d }); drawLog();
          if (level === "medium") {
            done = true;
            var off = Math.abs(guess - d), won = off <= 1;
            score(won); if (won) chime();
            setMessage((off === 0 ? "Right on! " : won ? "Close! " : "Not quite. ") + "It stopped at " + d + ". " + whyBump(setup), won ? "good" : "bad");
          } else {
            var won2 = d === target;
            score(won2);
            if (won2) { chime(); done = true; setMessage("Right on target! " + whyBump(setup), "good"); }
            else { setMessage("It stopped at " + d + ", " + (d < target ? "short of" : "past") + " the target. " + (d < target ? "It needs more energy: go faster or bigger." : "Too much energy: go slower or smaller.") + " Try again.", "bad"); go.disabled = false; later(placeStart, 900); }
          }
        });
      }, true);
      buttons.appendChild(go);
      buttons.appendChild(btn(level === "medium" ? "New bump" : "New target", startRound));
    }

    function whyBump(s) {
      return "A " + s.speed + ", " + s.size + "-size ball carries " + (BUMP[s.size][s.speed] >= 6 ? "lots of" : BUMP[s.size][s.speed] >= 3 ? "some" : "a little") + " motion energy. Faster and bigger balls pass on more energy, so the small ball rolls farther.";
    }

    // Animate one bump: the mover rolls in, clunks, and the small ball rolls d steps.
    function runBump(svg, mover, small, s, d, X0, STEP, Y, then) {
      var mR = RADIUS[s.size], sR = RADIUS.small;
      var startX = X0 - sR - mR - 50, hitX = X0 - sR - mR;
      var approach = { slow: 900, medium: 650, fast: 420 }[s.speed];
      var follow = { small: 0, medium: 0.4, big: 0.9 }[s.size] * STEP;
      var roll = 500 + 170 * d, total = approach + roll;
      var hit = false;
      animate(total, function (p) {
        var t = p * total;
        if (t < approach) {
          var x = startX + (hitX - startX) * (t / approach);
          moveTo(mover, x, Y, (x - startX) / mR * 57);
          moveTo(small, X0, Y);
        } else {
          if (!hit) { hit = true; clunk(); svg.classList.add("em-shake"); later(function () { svg.classList.remove("em-shake"); }, 200); }
          var u = (t - approach) / roll, e = easeOut(u);
          var sx = X0 + d * STEP * e;
          moveTo(small, sx, Y, (sx - X0) / sR * 57);
          var mx = hitX + follow * easeOut(Math.min(1, u * 2));
          moveTo(mover, mx, Y, (mx - startX) / mR * 57);
        }
      }, then);
    }

    // Easy Bump!: two bumps that differ in one thing. Which sends the small ball farther?
    function bumpCompare() {
      var W = 660, X0 = 110, STEP = 50, LANES = [80, 175];
      var vary = Math.random() < 0.5 ? "speed" : "size";
      var keep = vary === "speed" ? (Math.random() < 0.5 ? "small" : "big") : (Math.random() < 0.5 ? "slow" : "fast");
      var pair = vary === "speed" ? [{ speed: "slow", size: keep }, { speed: "fast", size: keep }] : [{ speed: keep, size: "small" }, { speed: keep, size: "big" }];
      if (Math.random() < 0.5) pair.reverse();
      var ds = pair.map(function (s) { return BUMP[s.size][s.speed]; });
      var ans = ds[0] > ds[1] ? "1" : "2";
      peek.answer = ans;
      var svg = S("svg", { viewBox: "0 0 " + W + " 220", class: "em-svg", role: "img", "aria-label": "Two bump tracks" });
      svg.appendChild(S("rect", { x: 0, y: 0, width: W, height: 220, rx: 12, class: "em-sky" }));
      var movers = [], smalls = [];
      pair.forEach(function (s, i) {
        svg.appendChild(S("rect", { x: 0, y: LANES[i], width: W, height: 6, class: "em-floor" }));
        svg.appendChild(track(X0, STEP, LANES[i], i === 1));
        svg.appendChild(S("text", { x: 12, y: LANES[i] - 50, class: "em-lane-label", text: "Bump " + (i + 1) + ": " + SPEED_WORD[s.speed].toLowerCase() + ", " + SIZE_WORD[s.size].toLowerCase() + " ball" }));
        var m = ball(RADIUS[s.size], "em-mover"), sm = ball(RADIUS.small, "em-small-ball");
        moveTo(m, X0 - RADIUS.small - RADIUS[s.size] - 50, LANES[i]); moveTo(sm, X0, LANES[i]);
        svg.appendChild(m); svg.appendChild(sm); movers.push(m); smalls.push(sm);
      });
      stage.appendChild(svg);
      var pick = null;
      controls.appendChild(el("p", { class: "em-q", text: "Which bump will send the small ball farther?" }));
      var row = choiceRow("Which bump sends the small ball farther?", [["1", "Bump 1"], ["2", "Bump 2"], ["same", "The same"]], function (v) { pick = v; go.disabled = false; });
      controls.appendChild(row);
      var go = btn("Roll it!", function () {
        if (!pick) return;
        go.disabled = true; row.lock(true);
        var left = 2;
        var finish = function () {
          if (--left) return;
          var won = pick === ans;
          score(won); if (won) chime();
          var bigger = pair[Number(ans) - 1];
          setMessage((won ? "Correct! " : "Not this time. ") + "Bump " + ans + " sent it " + Math.max(ds[0], ds[1]) + " steps; the other sent it " + Math.min(ds[0], ds[1]) + ". " +
            (vary === "speed" ? "The " + bigger.speed + " ball was moving faster, so it had more motion energy to pass on." : "The " + bigger.size + " ball is heavier, so at the same speed it had more motion energy to pass on."), won ? "good" : "bad");
        };
        // Run both bumps one after the other, each with its own animation loop.
        runBump(svg, movers[0], smalls[0], pair[0], ds[0], X0, STEP, LANES[0], function () {
          finish();
          runBump(svg, movers[1], smalls[1], pair[1], ds[1], X0, STEP, LANES[1], finish);
        });
      }, true);
      go.disabled = true;
      buttons.appendChild(go);
      buttons.appendChild(btn("New bump", startRound));
    }

    startRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return peek; };
    return function () { stopAnims(); };
  }

  PuzzleLab.registerGame({
    id: "energy-motion",
    settingsKey: "energyMotion",
    defaultLevel: "easy",
    levels: ["easy", "medium", "intermediate", "challenge"],   // Intermediate shows only in the sub race
    demoLevel: "easy",
    title: "Energy into Motion",
    description: "Wind-up sub races, where energy goes, and bumping balls.",
    accent: 3,
    mount: mount
  });
})();

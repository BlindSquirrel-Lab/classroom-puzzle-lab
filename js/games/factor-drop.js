// Factor Drop: number blocks fall onto a board. Fill whole rows to clear them.
// Each block is a number. While it falls, change its shape to any factor pair
// that fits (12 = 1 × 12, 2 × 6, 3 × 4, 4 × 3, 6 × 2).
//
// A block can change shape any time until it lands and locks. When it touches
// down there is a short pause before it locks, so there is still time to move
// it or change it.
//
// Levels: Easy 8 wide, numbers to 20, slow, 6 rows to win.
//         Medium 10 wide, to 30, 8 rows.
//         Challenge 12 wide, to 40, speeds up, no landing shadow, no shape list,
//                   no "Next" list, 2 skips, 10 rows.
//         Expert    16 wide, to 72, fewer small helper blocks, no "Next" list,
//                   1 skip, 12 rows. Each block shows a multiplication (4 × 9)
//                   instead of its number, so students work out the number and
//                   find a shape that fits.
//
// When a row clears, it pours away as falling sand with a soft sand sound.
// Optional switch "Show multiplication": the falling block shows its shape as a
// multiplication (3 × 4) instead of the number, and it changes with the shape.
// The sound has an on/off switch (saved on this device) and follows the
// teacher's sound setting. The sand is skipped if the device asks for less motion.
(function () {
  var el = PuzzleLab.el;
  var MAX_LOCK_RESETS = 15; // stops a block from being kept in the air forever

  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  // ---------- Sand sound ----------
  // Teacher setting (pack.settings.sound): "on" = on by default, "off" = off by
  // default, "never" = always off and the switch is hidden. A student's own
  // choice on this device wins unless the teacher chose "never".
  var SOUND_KEY = "puzzleLab.factorDropSound", SOUND_SETTING = "on", audioCtx = null;
  function soundOn() {
    if (SOUND_SETTING === "never") return false;
    var mine = PackLoader.safeGet(SOUND_KEY);
    if (mine === "on" || mine === "off") return mine === "on";
    return SOUND_SETTING !== "off";
  }
  // A short pour of sand: many tiny grains ticking, made fresh each time (no sound file).
  function sandSound(rows) {
    if (!soundOn()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var len = 0.9 + 0.25 * Math.min(rows - 1, 3), sr = audioCtx.sampleRate, n = Math.floor(len * sr);
      var buf = audioCtx.createBuffer(1, n, sr), d = buf.getChannelData(0), soft = 0;
      for (var i = 0; i < n; i++) {
        var f = i / n;
        var env = Math.min(1, f / 0.08) * Math.pow(1 - f, 1.6);   // quick start, long fade
        var density = 0.06 + 0.25 * (1 - f);                       // fewer grains as it runs out
        var grain = Math.random() < density ? (Math.random() * 2 - 1) : 0;
        soft = soft * 0.97 + (Math.random() * 2 - 1) * 0.03;      // a soft hiss under the grains
        d[i] = (grain * 0.8 + soft * 1.6) * env;
      }
      var src = audioCtx.createBufferSource(); src.buffer = buf;
      var band = audioCtx.createBiquadFilter(); band.type = "bandpass"; band.frequency.value = 3200; band.Q.value = 0.6;
      var low = audioCtx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 7500;
      var g = audioCtx.createGain(); g.gain.value = 0.35;
      src.connect(band); band.connect(low); low.connect(g); g.connect(audioCtx.destination);
      src.start();
    } catch (e) { /* no sound on this device */ }
  }
  var lessMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  // ---------- Factor Drop: number blocks ----------
  var FACTOR_RULES = {
    // helpers: how often a small block (2 to 6) comes. preview: show the "Next" list.
    // asProduct: show each block as a multiplication instead of its number.
    easy:      { w: 8,  h: 14, max: 20, speed: 1000, speedUp: 0,  minSpeed: 1000, rows: 6,  skips: 6, lockDelay: 900, ghost: true,  options: true,  helpers: 0.3, preview: true },
    medium:    { w: 10, h: 16, max: 30, speed: 800,  speedUp: 15, minSpeed: 450,  rows: 8,  skips: 4, lockDelay: 700, ghost: true,  options: true,  helpers: 0.3, preview: true },
    challenge: { w: 12, h: 18, max: 40, speed: 620,  speedUp: 25, minSpeed: 280,  rows: 10, skips: 2, lockDelay: 550, ghost: false, options: false, helpers: 0.3, preview: false },
    expert:    { w: 16, h: 18, max: 72, speed: 620,  speedUp: 25, minSpeed: 280,  rows: 12, skips: 1, lockDelay: 550, ghost: false, options: false, helpers: 0.1, preview: false, asProduct: true }
  };

  // Every rows × columns rectangle for n that fits on the board, flattest first.
  function factorShapes(n, rules) {
    var out = [];
    for (var r = 1; r <= n; r++) {
      if (n % r) continue;
      var c = n / r;
      if (c <= rules.w && r <= Math.floor(rules.h / 2)) out.push({ rows: r, cols: c, chip: r + " × " + c });
    }
    return out;
  }

  // A multiplication for n to show on Expert, such as 4 × 9 for 36. Uses factors
  // of 2 or more when n has them, and is not the shape the block starts in.
  function productFor(n, startShape) {
    var pairs = [];
    for (var a = 2; a * a <= n; a++) if (n % a === 0) pairs.push([a, n / a]);
    var other = pairs.filter(function (q) {
      return !startShape || !((q[0] === startShape.rows && q[1] === startShape.cols) || (q[1] === startShape.rows && q[0] === startShape.cols));
    });
    var q = PuzzleLab.pick(other.length ? other : pairs.length ? pairs : [[1, n]]);
    return Math.random() < 0.5 ? q[0] + " × " + q[1] : q[1] + " × " + q[0];
  }

  var FACTOR = {
    rules: FACTOR_RULES,
    howTo: "Each block is a number. As it falls, change its shape to another factor pair (12 = 3 × 4 = 2 × 6). Fill whole rows to clear them.",
    shapeWord: "shape",
    newPiece: function (rules) {
      if (!rules._numbers) {
        rules._numbers = [];
        for (var k = 2; k <= rules.max; k++) if (factorShapes(k, rules).length) rules._numbers.push(k);
      }
      // Small numbers now and then help fill the gaps.
      var n = Math.random() < rules.helpers ? randInt(2, 6) : PuzzleLab.pick(rules._numbers);
      var shapes = factorShapes(n, rules);
      var start = 0; // the squarest shape that is not taller than wide
      shapes.forEach(function (s, i) { if (s.rows <= s.cols) start = i; });
      var p = { value: n, shapes: shapes, si: start };
      if (rules.asProduct) p.product = productFor(n, shapes[start]);
      return p;
    },
    nextText: function (p) { return p.product || String(p.value); },
    labelNodes: function (p, s) {
      return [
        el("p", { class: "fd-big", text: (p.product ? p.product + " → " : p.value + " = ") + s.rows + " × " + s.cols }),
        el("p", { class: "fd-sub", text: s.rows === 1 ? "1 row of " + s.cols : s.rows + " rows of " + s.cols })
      ];
    },
    say: function (p, s) { return "Block " + (p.product || p.value) + ": " + (s.rows === 1 ? "1 row of " + s.cols : s.rows + " rows of " + s.cols) + "."; },
    pieceText: function (p) { return p.product || String(p.value); },
    placedLabel: function () { return ""; },
    part: function () { return 1; },
    rowMessage: function () { return "Row cleared!"; }
  };

  // ---------- The game board ----------
  function makeMount(kind, gameId) {
    return function mount(root, pack, levelInfo) {
      SOUND_SETTING = (pack && pack.settings && pack.settings.sound) || "on";
      var level = levelInfo.level, rules = kind.rules[level];
      var sand = [], sandRaf = 0, sandLast = 0;
      var W, H, grid, blocks, nextId, piece, queue;
      var running = false, over = false, placed = 0, cleared = 0, points = 0, skipsLeft = 0, speed = 0;
      var fallAcc = 0, lockAcc = 0, lockResets = 0, last = 0, raf = 0, cell = 30, C = null;

      root.appendChild(el("p", { class: "how-to", text: kind.howTo }));
      var levels = PuzzleLab.levelPicker(gameId, levelInfo, function (lv) {
        giveUpIfStarted();
        level = lv; rules = kind.rules[lv];
        newGame(false);
      });
      root.appendChild(levels);

      var canvas = el("canvas", { class: "fd-canvas", role: "img", "aria-label": "Game board" });
      var ctx = canvas.getContext("2d");
      var overlay = el("div", { class: "fd-overlay" });
      var boardWrap = el("div", { class: "fd-board" }, [canvas, overlay]);

      var labelBox = el("div", { class: "fd-label", "aria-hidden": "true" });
      var chips = el("div", { class: "fd-chips", role: "group", "aria-label": "Pick a " + kind.shapeWord });
      var nextLine = el("p", { class: "fd-next" });
      var stats = el("p", { class: "fd-stats" });
      var status = el("p", { class: "fd-status", role: "status", "aria-live": "polite" });
      var sayBox = el("p", { class: "sr-only", "aria-live": "polite" });

      function padBtn(text, label, fn, cls) {
        return el("button", { type: "button", class: "btn fd-pad-btn" + (cls ? " " + cls : ""), "aria-label": label, text: text, onclick: function (e) { fn(); e.currentTarget.blur(); } });
      }
      var skipBtn = padBtn("Skip", "Skip this block", skip);
      var pauseBtn = padBtn("Pause", "Pause", togglePause);
      var pad = el("div", { class: "fd-pad" }, [
        el("div", { class: "fd-pad-row" }, [
          padBtn("◀", "Move left", function () { move(-1); }),
          padBtn("↻ " + (kind.shapeWord === "name" ? "Change" : "Shape"), "Change " + kind.shapeWord, function () { change(1); }, "btn-primary fd-wide"),
          padBtn("▶", "Move right", function () { move(1); })
        ]),
        el("div", { class: "fd-pad-row" }, [
          padBtn("▼ Down", "Move down one row", down),
          padBtn("⤓ Drop", "Drop to the bottom", hardDrop)
        ]),
        el("div", { class: "fd-pad-row" }, [
          pauseBtn, skipBtn,
          padBtn("New game", "New game", function () { giveUpIfStarted(); newGame(true); })
        ])
      ]);
      var keysHelp = el("p", { class: "fd-keys", text: "Keys: ← → move · ↑ change " + kind.shapeWord + " · ↓ down · Space drop · P pause" });
      var soundBtn = el("button", { type: "button", class: "btn btn-small fd-sound", onclick: function (e) {
        PackLoader.safeSet(SOUND_KEY, soundOn() ? "off" : "on"); showSound(); e.currentTarget.blur();
      } });
      function showSound() { var on = soundOn(); soundBtn.textContent = on ? "Sand sound: on" : "Sand sound: off"; soundBtn.setAttribute("aria-pressed", on ? "true" : "false"); }
      showSound();
      var MATH_KEY = "puzzleLab.factorDropMath";
      var showMath = PackLoader.safeGet(MATH_KEY) === "on";
      var mathBtn = el("button", { type: "button", class: "btn btn-small fd-math", onclick: function (e) {
        showMath = !showMath; PackLoader.safeSet(MATH_KEY, showMath ? "on" : "off"); showMathBtn(); draw(); e.currentTarget.blur();
      } });
      function showMathBtn() { mathBtn.textContent = showMath ? "Show multiplication: on" : "Show multiplication: off"; mathBtn.setAttribute("aria-pressed", showMath ? "true" : "false"); }
      showMathBtn();
      var soundRow = el("div", { class: "fd-sound-row" }, [mathBtn, el("span", { hidden: SOUND_SETTING === "never" }, [soundBtn])]);

      var info = el("div", { class: "fd-info" }, [labelBox, chips, nextLine, stats]);
      var layout = el("div", { class: "fd-layout" }, [info, boardWrap, el("div", { class: "fd-controls" }, [pad, status, keysHelp, soundRow])]);
      root.appendChild(layout);
      root.appendChild(sayBox);

      // ----- Rules of movement -----
      function cur() { return piece.shapes[piece.si]; }

      function fits(s, x, y) {
        if (x < 0 || x + s.cols > W || y + s.rows > H) return false;
        for (var r = 0; r < s.rows; r++) {
          var gy = y + r;
          if (gy < 0) continue;
          for (var c = 0; c < s.cols; c++) if (grid[gy][x + c]) return false;
        }
        return true;
      }
      function canFall() { return fits(cur(), piece.x, piece.y + 1); }

      function moved() {
        if (canFall()) lockAcc = 0;
        else if (lockResets < MAX_LOCK_RESETS) { lockAcc = 0; lockResets++; }
        draw();
      }

      function move(dx) {
        if (!running) return;
        if (fits(cur(), piece.x + dx, piece.y)) { piece.x += dx; moved(); }
      }

      function down() {
        if (!running) return;
        if (canFall()) { piece.y++; fallAcc = 0; draw(); }
        else lockPiece();
      }

      function hardDrop() {
        if (!running) return;
        while (canFall()) piece.y++;
        lockPiece();
      }

      // Try a new shape near where the block is now: same bottom edge, centered,
      // nudged left/right (or up a little) if something is in the way.
      function setShape(idx) {
        if (!running || idx === piece.si) return false;
        var s = cur(), s2 = piece.shapes[idx];
        var baseX = Math.max(0, Math.min(W - s2.cols, piece.x + Math.floor((s.cols - s2.cols) / 2)));
        var bottomY = piece.y + s.rows - s2.rows;
        // Stay inside the board: near the top, the new shape starts at the top row.
        var tries = [Math.max(0, bottomY), bottomY - 1, bottomY - 2].filter(function (y) { return y >= 0; });
        for (var t = 0; t < tries.length; t++) {
          for (var k = 0; k <= W; k++) {
            var dxs = k === 0 ? [0] : [-k, k];
            for (var i = 0; i < dxs.length; i++) {
              var x = baseX + dxs[i];
              if (fits(s2, x, tries[t])) {
                piece.si = idx; piece.x = x; piece.y = tries[t];
                drawInfo(); say(kind.say(piece, s2)); moved();
                return true;
              }
            }
          }
        }
        return false;
      }

      // Next shape in the list that fits; skips any that are blocked.
      function change(dir) {
        if (!running) return;
        var n = piece.shapes.length;
        for (var k = 1; k < n; k++) if (setShape(((piece.si + dir * k) % n + n) % n)) return;
      }

      function skip() {
        if (!running || skipsLeft <= 0) return;
        skipsLeft--;
        spawn();
      }

      function lockPiece() {
        var s = cur();
        if (piece.y < 0) { endGame(false); return; }
        var id = nextId++;
        blocks[id] = { color: id % 3, label: kind.placedLabel(piece, s), x0: piece.x, part: kind.part(s) };
        for (var r = 0; r < s.rows; r++) for (var c = 0; c < s.cols; c++) grid[piece.y + r][piece.x + c] = id;
        placed++;
        points += s.rows * s.cols;

        var full = [];
        for (var y = 0; y < H; y++) if (grid[y].every(function (v) { return v; })) full.push(y);
        if (full.length) {
          var msgs = full.map(function (y) { return kind.rowMessage(grid[y], blocks); });
          pourSand(full);
          sandSound(full.length);
          for (var i = full.length - 1; i >= 0; i--) grid.splice(full[i], 1);
          full.forEach(function () { grid.unshift(emptyRow()); });
          cleared += full.length;
          points += full.length * W;
          speed = Math.max(rules.minSpeed, speed - rules.speedUp * full.length);
          status.textContent = msgs.every(function (m) { return m === msgs[0]; }) && full.length > 1
            ? full.length + " rows cleared!" : msgs.join("   ");
        }
        if (cleared >= rules.rows) { endGame(true); return; }
        spawn();
      }

      // ----- Sand: a cleared row pours down and out of the bottom of the board -----
      function pourSand(rows) {
        if ((lessMotion && lessMotion.matches) || !C) return;
        var per = cell >= 24 ? 9 : 6; // grains per square
        rows.forEach(function (y) {
          for (var x = 0; x < W; x++) {
            var color = C.blocks[blocks[grid[y][x]].color];
            var wait = Math.abs(x - (W - 1) / 2) * 45 + Math.random() * 80; // pours from the middle out
            for (var k = 0; k < per; k++) sand.push({
              x: (x + Math.random()) * cell, y: (y + Math.random()) * cell,
              vx: (Math.random() - 0.5) * cell * 0.8, vy: Math.random() * cell * 0.5,
              wait: wait + Math.random() * 250, size: Math.max(2, cell / 9 + Math.random() * cell / 12), color: color
            });
          }
        });
        if (!sandRaf) { sandLast = performance.now(); sandRaf = requestAnimationFrame(sandStep); }
      }
      function sandStep(t) {
        var dt = Math.min(t - sandLast, 50) / 1000, g = cell * 16, bh = H * cell;
        sandLast = t;
        sand = sand.filter(function (p) {
          if (p.wait > 0) { p.wait -= dt * 1000; return true; }
          p.vy += g * dt; p.vx *= 0.98;
          p.x += p.vx * dt; p.y += p.vy * dt;
          return p.y < bh + cell;
        });
        if (!running) draw(); // while playing, the game loop draws
        sandRaf = sand.length ? requestAnimationFrame(sandStep) : 0;
        if (!sandRaf) draw();
      }
      function drawSand() {
        if (!sand.length) return;
        for (var i = 0; i < sand.length; i++) {
          var p = sand[i];
          ctx.globalAlpha = p.wait > 0 ? 1 : 0.9;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
        ctx.globalAlpha = 1;
      }
      function stopSand() { cancelAnimationFrame(sandRaf); sandRaf = 0; sand = []; }

      function emptyRow() { var row = []; for (var x = 0; x < W; x++) row.push(0); return row; }

      function spawn() {
        piece = queue.shift();
        queue.push(kind.newPiece(rules, grid));
        var s = cur();
        piece.x = Math.floor((W - s.cols) / 2);
        piece.y = 0;
        fallAcc = 0; lockAcc = 0; lockResets = 0;
        drawInfo();
        if (!fits(s, piece.x, piece.y)) { endGame(false); return; }
        say(kind.say(piece, s));
        draw();
      }

      // ----- Game flow -----
      function frame(t) {
        if (!running) return;
        var dt = Math.min(t - last, 250);
        last = t;
        if (canFall()) {
          lockAcc = 0;
          fallAcc += dt;
          while (fallAcc >= speed && canFall()) { fallAcc -= speed; piece.y++; }
        } else {
          fallAcc = 0;
          lockAcc += dt;
          if (lockAcc >= rules.lockDelay) lockPiece();
        }
        if (running) { draw(); raf = requestAnimationFrame(frame); }
      }

      function run() {
        running = true;
        overlay.hidden = true;
        pauseBtn.textContent = "Pause";
        last = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
        var top = boardWrap.getBoundingClientRect().top;
        if (top < 0 || boardWrap.getBoundingClientRect().bottom > window.innerHeight) {
          window.scrollTo(0, window.scrollY + top - 8);
        }
      }

      function stop() { running = false; cancelAnimationFrame(raf); }

      function togglePause() {
        if (over) return;
        if (running) { stop(); showOverlay("Paused", "", "Keep playing", run); pauseBtn.textContent = "Resume"; }
        else run();
      }

      function giveUpIfStarted() {
        // Leaving a game that has blocks on the board counts as a miss for mastery.
        if (placed > 0 && !over) levels.mastery.result(false);
      }

      function endGame(won) {
        stop();
        over = true;
        draw();
        drawInfo();
        levels.mastery.result(won);
        if (won) showOverlay("You cleared " + cleared + " rows!", "Points: " + points, "Play again", function () { newGame(true); });
        else showOverlay("The blocks reached the top.", "Rows cleared: " + cleared + " of " + rules.rows + ". Points: " + points, "Try again", function () { newGame(true); });
        say(won ? "You won!" : "Game over.");
      }

      function showOverlay(title, text, buttonText, fn) {
        overlay.innerHTML = "";
        var btn = el("button", { type: "button", class: "btn btn-primary", text: buttonText, onclick: fn });
        overlay.appendChild(el("div", { class: "fd-overlay-card" }, [
          el("p", { class: "fd-overlay-title", text: title }),
          text ? el("p", { text: text }) : null,
          btn
        ]));
        overlay.hidden = false;
        btn.focus({ preventScroll: true });
      }

      function newGame(autoStart) {
        stop();
        stopSand();
        W = rules.w; H = rules.h;
        grid = []; for (var y = 0; y < H; y++) grid.push(emptyRow());
        blocks = {}; nextId = 1;
        over = false; placed = 0; cleared = 0; points = 0;
        skipsLeft = rules.skips; speed = rules.speed;
        status.textContent = "";
        queue = [kind.newPiece(rules), kind.newPiece(rules), kind.newPiece(rules), kind.newPiece(rules)];
        sizeBoard();
        spawn();
        if (autoStart) run();
        else showOverlay("Ready?", "Clear " + rules.rows + " rows to win.", "Start", run);
      }

      // ----- Drawing -----
      function readColors() {
        var cs = getComputedStyle(document.documentElement);
        function v(n) { return cs.getPropertyValue(n).trim(); }
        C = {
          bg: v("--surface"), line: v("--surface-2"), text: v("--text"), soft: v("--text-soft"),
          primary: v("--primary"), ptext: v("--primary-text"), gtext: v("--group-text"),
          blocks: [v("--group-1"), v("--group-2"), v("--group-4")] // no blue: the falling block is blue
        };
      }

      function sizeBoard() {
        var wide = window.innerWidth >= 760;
        var availW = (layout.clientWidth || window.innerWidth - 32) - (wide ? 330 : 0) - 8;
        var availH = window.innerHeight - (wide ? 40 : 290);
        cell = Math.max(12, Math.floor(Math.min(availW / W, availH / H, 40)));
        var dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(W * cell * dpr);
        canvas.height = Math.round(H * cell * dpr);
        canvas.style.width = W * cell + "px";
        canvas.style.height = H * cell + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
      }

      function line(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

      // Draws one block's squares: fill, part lines inside, and a dark outline.
      // at(r, c) says whether the block covers that square.
      function drawBlock(at, rows, cols, ox, oy, fill, inner, edge, part, x0) {
        ctx.fillStyle = fill;
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (at(r, c)) ctx.fillRect((ox + c) * cell, (oy + r) * cell, cell, cell);
        ctx.strokeStyle = inner; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
        for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
          if (!at(r, c)) continue;
          var px = (ox + c) * cell, py = (oy + r) * cell;
          if (c > 0 && at(r, c - 1) && (ox + c - x0) % part === 0) line(px + 0.5, py, px + 0.5, py + cell);
          if (r > 0 && at(r - 1, c)) line(px, py + 0.5, px + cell, py + 0.5);
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = edge; ctx.lineWidth = 2;
        for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
          if (!at(r, c)) continue;
          px = (ox + c) * cell; py = (oy + r) * cell;
          if (!at(r, c - 1)) line(px + 1, py, px + 1, py + cell);
          if (!at(r, c + 1)) line(px + cell - 1, py, px + cell - 1, py + cell);
          if (!at(r - 1, c)) line(px, py + 1, px + cell, py + 1);
          if (!at(r + 1, c)) line(px, py + cell - 1, px + cell, py + cell - 1);
        }
      }

      function text(str, cx, cy, maxW, color) {
        var size = Math.min(cell * 0.62, 22);
        ctx.font = "800 " + size + "px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
        if (ctx.measureText(str).width > maxW - 6) return false;
        ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(str, cx, cy + 1);
        return true;
      }

      function draw() {
        if (!grid || !C) return;
        var bw = W * cell, bh = H * cell;
        ctx.clearRect(0, 0, bw, bh);
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, bw, bh);
        ctx.strokeStyle = C.line; ctx.lineWidth = 1;
        for (var x = 1; x < W; x++) line(x * cell + 0.5, 0, x * cell + 0.5, bh);
        for (var y = 1; y < H; y++) line(0, y * cell + 0.5, bw, y * cell + 0.5);

        // Blocks already on the board (they may have lost rows to clears).
        var seen = {};
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
          var id = grid[y][x];
          if (!id || seen[id]) continue;
          seen[id] = true;
          var b = blocks[id];
          drawBlock(function (r, c) { var row = grid[r]; return !!row && row[c] === id; },
            H, W, 0, 0, C.blocks[b.color], C.gtext, C.gtext, b.part, b.x0);
        }
        // Labels on placed blocks (if a block type has them).
        for (y = 0; y < H; y++) {
          for (x = 0; x < W; x++) {
            id = grid[y][x];
            if (!id || (x > 0 && grid[y][x - 1] === id) || !blocks[id].label) continue;
            var end = x; while (end + 1 < W && grid[y][end + 1] === id) end++;
            text(blocks[id].label, (x + end + 1) * cell / 2, (y + 0.5) * cell, (end - x + 1) * cell, C.gtext);
          }
        }

        drawSand();
        if (!piece || over) return;
        var s = cur();
        if (rules.ghost) {
          var gy = piece.y; while (fits(s, piece.x, gy + 1)) gy++;
          if (gy > piece.y) {
            ctx.strokeStyle = C.soft; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
            ctx.strokeRect(piece.x * cell + 2, gy * cell + 2, s.cols * cell - 4, s.rows * cell - 4);
            ctx.setLineDash([]);
          }
        }
        drawBlock(function (r, c) { return r >= 0 && c >= 0 && r < s.rows && c < s.cols; },
          s.rows, s.cols, piece.x, piece.y, C.primary, C.ptext, C.text, kind.part(s), piece.x);
        var midY = Math.max(piece.y + s.rows / 2, s.rows === 1 ? 0.5 : 1);
        var tx = (piece.x + s.cols / 2) * cell, ty = midY * cell, tw = s.cols * cell;
        // Multiplication on the block (if switched on): "3 × 4", or "3×4" if narrow, else the number.
        var mathOn = showMath && !rules.asProduct; // Expert always shows its own multiplication
        var shown = mathOn && (text(s.rows + " × " + s.cols, tx, ty, tw, C.ptext) || text(s.rows + "×" + s.cols, tx, ty, tw, C.ptext));
        if (!shown && mathOn && s.rows >= 3) {
          // Tall and narrow: stack it, one part per square (5 / × / 1).
          var top = Math.max(piece.y, 0) + (s.rows - 3) / 2;
          [String(s.rows), "×", String(s.cols)].forEach(function (part, i) { text(part, tx, (top + i + 0.5) * cell, tw, C.ptext); });
          shown = true;
        }
        if (!shown) text(kind.pieceText(piece, s), tx, ty, tw, C.ptext);
      }

      function drawInfo() {
        var s = cur();
        labelBox.innerHTML = "";
        kind.labelNodes(piece, s, rules).forEach(function (n) { labelBox.appendChild(n); });
        chips.innerHTML = "";
        chips.hidden = !rules.options;
        if (rules.options) piece.shapes.forEach(function (sh, i) {
          chips.appendChild(el("button", {
            type: "button", class: "fd-chip", "aria-pressed": i === piece.si ? "true" : "false", text: sh.chip,
            onclick: function (e) { setShape(i); e.currentTarget.blur(); }
          }));
        });
        nextLine.hidden = !rules.preview;
        mathBtn.hidden = !!rules.asProduct;
        nextLine.textContent = rules.preview ? "Next: " + queue.slice(0, 3).map(kind.nextText).join(", ") : "";
        stats.innerHTML = "";
        stats.appendChild(el("span", { text: "Rows: " + cleared + " of " + rules.rows }));
        stats.appendChild(el("span", { text: "Points: " + points }));
        skipBtn.textContent = "Skip (" + skipsLeft + ")";
        skipBtn.disabled = skipsLeft <= 0;
      }

      function say(t) { sayBox.textContent = t; }

      // ----- Keyboard, screen size, theme -----
      function onKey(e) {
        var tag = (e.target && e.target.tagName) || "";
        if (/INPUT|SELECT|TEXTAREA/.test(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
        var k = e.key;
        if ((k === "p" || k === "P" || k === "Escape") && !over) { e.preventDefault(); togglePause(); return; }
        if (!running) return;
        var done = true;
        if (k === "ArrowLeft") move(-1);
        else if (k === "ArrowRight") move(1);
        else if (k === "ArrowUp" || k === "x" || k === "X") change(1);
        else if (k === "z" || k === "Z") change(-1);
        else if (k === "ArrowDown") down();
        else if (k === " " || k === "Spacebar") hardDrop();
        else done = false;
        if (done) e.preventDefault();
      }
      function onResize() { sizeBoard(); }
      function onHide() { if (document.hidden && running) togglePause(); }
      function onTheme() { readColors(); draw(); }

      canvas.addEventListener("click", function () { change(1); });
      document.addEventListener("keydown", onKey);
      window.addEventListener("resize", onResize);
      document.addEventListener("visibilitychange", onHide);
      var observer = new MutationObserver(onTheme);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
      if (mq && mq.addEventListener) mq.addEventListener("change", onTheme);

      readColors();
      newGame(false);
      // For testing in the browser console.
      PuzzleLab._drop.current = function () { return { grid: grid, piece: piece, W: W, H: H, cleared: cleared, running: running }; };
      if (levelInfo.demo) levelInfo.demo.peek = PuzzleLab._drop.current;

      return function cleanup() {
        stop();
        stopSand();
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onHide);
        observer.disconnect();
        if (mq && mq.removeEventListener) mq.removeEventListener("change", onTheme);
      };
    };
  }

  PuzzleLab.registerGame({
    id: "factor-drop",
    tagline: "Falling blocks and factor pairs",
    settingsKey: "factorDrop",
    defaultLevel: "easy",
    levels: ["easy", "medium", "challenge", "expert"],
    title: "Factor Drop",
    description: "Number blocks fall. Change each one to a factor-pair shape and fill whole rows.",
    accent: 2,
    mount: makeMount(FACTOR, "factor-drop")
  });

  // For testing in the browser console.
  PuzzleLab._drop = { factorShapes: factorShapes, FACTOR_RULES: FACTOR_RULES, current: null };
})();

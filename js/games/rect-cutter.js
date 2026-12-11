// Rectangle Cutter: a rectangle drawn to scale on a grid (34 by 26). Students cut it
// into easy pieces (30 + 4 and 20 + 6), find the area of each piece, and add them up.
// Cuts can be dragged on the picture or typed in the boxes under it.
//   Easy      - 2-digit × 1-digit: one cut on the long side
//   Medium    - 2-digit × 2-digit: the cuts start at the tens
//   Challenge - 2-digit × 2-digit: students choose where to cut (any cut works, like 25 + 9)
//   Expert    - work backward: the pieces show their areas and one side; find the
//               other sides and the whole problem
// A round is 5 rectangles; a rectangle counts as clean with at most 1 wrong check and
// no "Show me". 4 clean rectangles wins.
(function () {
  var el = PuzzleLab.el, K = window.MathKit;
  var ROUND = 5, WIN = 4, SVGNS = "http://www.w3.org/2000/svg";
  var LETTERS = "ABCD";

  function notTen(a, b) { var n; do { n = K.rand(a, b); } while (n % 10 === 0); return n; }
  function makeProblem(level) {
    if (level === "easy") {
      var w = notTen(12, 39), h = K.rand(3, 9);
      return { w: w, h: h, cutX: Math.round(w / 2), cutY: null, lockY: true };
    }
    var W = notTen(21, 49), H = notTen(12, 29);
    if (level === "medium") return { w: W, h: H, cutX: Math.floor(W / 10) * 10, cutY: Math.floor(H / 10) * 10 };
    if (level === "challenge") {
      var cx; do { cx = K.rand(5, W - 5); } while (cx % 10 === 0);
      var cy; do { cy = K.rand(4, H - 4); } while (cy % 10 === 0);
      return { w: W, h: H, cutX: cx, cutY: cy };
    }
    // Expert: work backward from the areas.
    return { w: W, h: H, cutX: Math.floor(W / 10) * 10, cutY: Math.floor(H / 10) * 10, backward: true };
  }
  function pieces(p) {
    var xs = p.cutX ? [p.cutX, p.w - p.cutX] : [p.w];
    var ys = p.cutY ? [p.cutY, p.h - p.cutY] : [p.h];
    var out = [], y0 = 0;
    ys.forEach(function (hh) {
      var x0 = 0;
      xs.forEach(function (ww) { out.push({ x: x0, y: y0, w: ww, h: hh, area: ww * hh }); x0 += ww; });
      y0 += hh;
    });
    out.forEach(function (pc, i) { pc.letter = LETTERS[i]; });
    return out;
  }
  function svg(tag, attrs, text) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, problems, index, clean, misses, used, solved, p;
    root.appendChild(el("p", { class: "how-to", text: "Cut the rectangle into easy pieces. Drag a dashed line or type where to cut. Find each piece's area, then add them up." }));
    var levels = PuzzleLab.levelPicker("rect-cutter", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "mk-progress", "aria-live": "polite" });
    var title = el("p", { class: "mk-problem" });
    var pic = el("div", { class: "rc-pic" });
    var cutRow = el("div", { class: "rc-cuts" });
    var list = el("div", { class: "rc-list" });
    var sumLine = el("div", { class: "mk-sum" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show me", onclick: showMe });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next rectangle", hidden: true, onclick: next });
    root.appendChild(el("div", { class: "mk-card rc-card" }, [progress, title, pic, cutRow, list, sumLine, message, el("div", { class: "button-row" }, [checkBtn, showBtn, nextBtn])]));

    var areaIns = [], totalIn, sideIns = {}, cutXIn, cutYIn, scale = 10, OX = 46, OY = 34;

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function newRound() { problems = []; for (var i = 0; i < ROUND; i++) problems.push(makeProblem(level)); index = 0; clean = 0; show(); }
    function updateProgress() { progress.textContent = (p && p.backward ? "Puzzle " : "Rectangle ") + (index + 1) + " of " + problems.length + " · Clean: " + clean; }

    function show() {
      p = problems[index]; misses = 0; used = false; solved = false;
      updateProgress();
      title.textContent = p.backward ? "Find the missing sides" : p.w + " × " + p.h;
      cutRow.innerHTML = ""; cutXIn = cutYIn = null;
      if (!p.backward) {
        cutXIn = K.numInput("Cut the top side after", "rc-cut-in", { value: String(p.cutX) });
        cutXIn.addEventListener("input", function () { var v = K.parseNum(cutXIn.value); if (v >= 1 && v < p.w && v % 1 === 0) { p.cutX = v; redraw(false); } });
        var xLeft = el("span", { class: "rc-rest" });
        cutRow.appendChild(el("label", { class: "rc-cut" }, ["Top: ", cutXIn, xLeft]));
        if (!p.lockY) {
          cutYIn = K.numInput("Cut the left side after", "rc-cut-in", { value: String(p.cutY) });
          cutYIn.addEventListener("input", function () { var v = K.parseNum(cutYIn.value); if (v >= 1 && v < p.h && v % 1 === 0) { p.cutY = v; redraw(false); } });
          cutRow.appendChild(el("label", { class: "rc-cut" }, ["Side: ", cutYIn, el("span", { class: "rc-rest" })]));
        }
      }
      checkBtn.hidden = false; showBtn.hidden = false; nextBtn.hidden = true;
      setMessage("");
      redraw(true);
    }

    // Draw the picture and the answer boxes. keepTyping: true when only the cut moved
    // from the boxes (so the cursor stays put).
    function redraw(first) {
      var pcs = pieces(p);
      scale = Math.min(520 / p.w, (p.lockY ? 220 : 330) / p.h, 26);
      var Wpx = p.w * scale, Hpx = p.h * scale, s = svg("svg", { viewBox: "0 0 " + (Wpx + OX + 20) + " " + (Hpx + OY + 24), class: "rc-svg", role: "img", "aria-label": "A rectangle " + p.w + " by " + p.h + (pcs.length > 1 ? ", cut into " + pcs.length + " pieces" : "") });
      // Grid lines, one per unit (every 10 darker).
      for (var gx = 0; gx <= p.w; gx++) s.appendChild(svg("line", { x1: OX + gx * scale, y1: OY, x2: OX + gx * scale, y2: OY + Hpx, class: gx % 10 === 0 ? "rc-grid ten" : "rc-grid" }));
      for (var gy = 0; gy <= p.h; gy++) s.appendChild(svg("line", { x1: OX, y1: OY + gy * scale, x2: OX + Wpx, y2: OY + gy * scale, class: gy % 10 === 0 ? "rc-grid ten" : "rc-grid" }));
      pcs.forEach(function (pc, i) {
        s.appendChild(svg("rect", { x: OX + pc.x * scale, y: OY + pc.y * scale, width: pc.w * scale, height: pc.h * scale, class: "rc-piece rc-tone-" + i }));
        var cx = OX + (pc.x + pc.w / 2) * scale, cy = OY + (pc.y + pc.h / 2) * scale, big = pc.w * scale > 54 && pc.h * scale > 34;
        s.appendChild(svg("text", { x: cx, y: cy + (big && p.backward ? -4 : 5), class: "rc-letter" }, pc.letter));
        if (p.backward && big) s.appendChild(svg("text", { x: cx, y: cy + 16, class: "rc-area" }, K.fmt(pc.area)));
        else if (p.backward) s.appendChild(svg("text", { x: cx, y: cy + 18, class: "rc-area small" }, K.fmt(pc.area)));
      });
      // Side labels.
      var xs = p.cutX ? [p.cutX, p.w - p.cutX] : [p.w], ys = p.cutY ? [p.cutY, p.h - p.cutY] : [p.h], x0 = 0, y0 = 0;
      xs.forEach(function (v, i) {
        var t = p.backward && i === 1 ? "?" : String(v);
        s.appendChild(svg("text", { x: OX + (x0 + v / 2) * scale, y: OY - 10, class: "rc-side" }, t)); x0 += v;
      });
      ys.forEach(function (v) {
        var t = p.backward ? "?" : String(v);
        s.appendChild(svg("text", { x: OX - 10, y: OY + (y0 + v / 2) * scale + 5, class: "rc-side end" }, t)); y0 += v;
      });
      s.appendChild(svg("rect", { x: OX, y: OY, width: Wpx, height: Hpx, class: "rc-outline" }));
      // Cut lines with handles to drag.
      if (!p.backward) {
        addCut(s, "x", OX + p.cutX * scale, OY - 6, OX + p.cutX * scale, OY + Hpx + 8);
        if (!p.lockY) addCut(s, "y", OX - 6, OY + p.cutY * scale, OX + Wpx + 8, OY + p.cutY * scale);
      }
      pic.innerHTML = ""; pic.appendChild(s);
      // The "+ 4" after each cut box.
      var rests = cutRow.querySelectorAll(".rc-rest");
      if (rests[0]) rests[0].textContent = " + " + (p.w - p.cutX) + " = " + p.w;
      if (rests[1]) rests[1].textContent = " + " + (p.h - p.cutY) + " = " + p.h;
      buildAnswers(pcs, first);
    }

    function addCut(s, axis, x1, y1, x2, y2) {
      var g = svg("g", { class: "rc-cutline", tabindex: "0", role: "slider", "aria-label": axis === "x" ? "Cut on the top side" : "Cut on the left side",
        "aria-valuemin": "1", "aria-valuemax": String((axis === "x" ? p.w : p.h) - 1), "aria-valuenow": String(axis === "x" ? p.cutX : p.cutY) });
      g.appendChild(svg("line", { x1: x1, y1: y1, x2: x2, y2: y2, class: "rc-hit" }));
      g.appendChild(svg("line", { x1: x1, y1: y1, x2: x2, y2: y2, class: "rc-dash" }));
      g.appendChild(svg("circle", { cx: x2, cy: y2, r: 10, class: "rc-handle" }));
      function setTo(v) {
        var max = (axis === "x" ? p.w : p.h) - 1;
        v = Math.max(1, Math.min(max, Math.round(v)));
        if (axis === "x") { if (v === p.cutX) return; p.cutX = v; cutXIn.value = String(v); }
        else { if (v === p.cutY) return; p.cutY = v; cutYIn.value = String(v); }
        redraw(false);
        var again = pic.querySelectorAll(".rc-cutline")[axis === "x" ? 0 : 1];
        if (again) again.focus({ preventScroll: true });
      }
      g.addEventListener("keydown", function (e) {
        var cur = axis === "x" ? p.cutX : p.cutY;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setTo(cur - 1); }
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setTo(cur + 1); }
      });
      g.addEventListener("pointerdown", function (e) {
        if (solved) return;
        e.preventDefault();
        var svgEl = s;
        function move(ev) {
          var r = svgEl.getBoundingClientRect(), vb = svgEl.viewBox.baseVal, k = vb.width / r.width;
          var v = axis === "x" ? ((ev.clientX - r.left) * k - OX) / scale : ((ev.clientY - r.top) * k - OY) / scale;
          var max = (axis === "x" ? p.w : p.h) - 1, nv = Math.max(1, Math.min(max, Math.round(v)));
          if (nv === (axis === "x" ? p.cutX : p.cutY)) return;
          if (axis === "x") { p.cutX = nv; cutXIn.value = String(nv); } else { p.cutY = nv; cutYIn.value = String(nv); }
          redraw(false);
          svgEl = pic.querySelector("svg");
        }
        function up() { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); }
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      });
      s.appendChild(g);
    }

    function buildAnswers(pcs, first) {
      var old = areaIns.map(function (a) { return a.value; });
      list.innerHTML = ""; areaIns = []; sideIns = {};
      if (p.backward) {
        var given = p.cutX;
        list.appendChild(el("p", { class: "rc-note", text: "Piece A's top side is " + given + ". Use the areas to find the other sides." }));
        [["topRight", "Top side of piece B"], ["leftTop", "Left side of piece A"], ["leftBottom", "Left side of piece C"]].forEach(function (s) {
          var input = K.numInput(s[1], "rc-in");
          input.addEventListener("input", function () { K.mark(input, null); });
          input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
          sideIns[s[0]] = input;
          list.appendChild(el("label", { class: "rc-row" }, [el("span", { text: s[1] + ": " }), input]));
        });
      } else {
        pcs.forEach(function (pc, i) {
          var input = K.numInput("Area of piece " + pc.letter, "rc-in");
          if (!first && old.length === pcs.length) input.value = old[i];
          input.addEventListener("input", function () { K.mark(input, null); });
          input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
          input.dataset.area = pc.area;
          input.dataset.w = pc.w; input.dataset.h = pc.h;
          areaIns.push(input);
          list.appendChild(el("label", { class: "rc-row" }, [el("span", { class: "rc-chip rc-tone-" + i, text: pc.letter }), el("span", { text: pc.w + " × " + pc.h + " = " }), input]));
        });
      }
      if (first || !totalIn) {
        sumLine.innerHTML = "";
        totalIn = K.numInput(p.backward ? "The whole rectangle's area" : "Total area", "mk-total");
        totalIn.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
        totalIn.addEventListener("input", function () { K.mark(totalIn, null); });
        sumLine.appendChild(el("span", { text: p.backward ? "Whole rectangle: area = " : "Add the pieces: " + p.w + " × " + p.h + " = " }));
        sumLine.appendChild(totalIn);
      } else if (!p.backward) {
        sumLine.firstChild.textContent = "Add the pieces: " + p.w + " × " + p.h + " = ";
      }
    }

    function check() {
      if (solved) return;
      if (p.backward) return checkBackward();
      var firstBad = null, empty = false;
      if (p.cutX === null || (!p.lockY && p.cutY === null)) return setMessage("Cut the rectangle first.", "bad");
      areaIns.forEach(function (input) {
        if (input.value.trim() === "") { empty = true; K.mark(input, null); return; }
        var ok = K.parseNum(input.value) === Number(input.dataset.area);
        K.mark(input, ok);
        if (!ok && !firstBad) firstBad = input;
      });
      if (firstBad) {
        misses++;
        var a = Number(firstBad.dataset.w), b = Number(firstBad.dataset.h);
        setMessage("Not quite. " + a + " × " + b + ": " + K.zerosHint(a, b) + (a % 10 && b % 10 && a > 9 && b > 9 ? " Tip: cutting at a ten makes this easier." : ""), "bad");
        firstBad.focus();
        return;
      }
      if (empty) return setMessage("Find the area of every piece first.", "bad");
      if (totalIn.value.trim() === "") { setMessage("Every piece is right! Now add them up.", "good"); totalIn.focus(); return; }
      if (K.parseNum(totalIn.value) !== p.w * p.h) {
        misses++; K.mark(totalIn, false);
        setMessage("The pieces are right, but the total is off. Add them again.", "bad");
        totalIn.focus(); return;
      }
      K.mark(totalIn, true);
      finish(true);
    }
    function checkBackward() {
      var want = { topRight: p.w - p.cutX, leftTop: p.cutY, leftBottom: p.h - p.cutY }, bad = null, empty = false;
      Object.keys(want).forEach(function (k) {
        var input = sideIns[k];
        if (input.value.trim() === "") { empty = true; return; }
        var ok = K.parseNum(input.value) === want[k];
        K.mark(input, ok);
        if (!ok && !bad) bad = k;
      });
      if (bad) {
        misses++;
        var tips = {
          leftTop: "Piece A's area is " + K.fmt(p.cutX * p.cutY) + " and its top is " + p.cutX + ". What times " + p.cutX + " makes " + K.fmt(p.cutX * p.cutY) + "?",
          topRight: "Piece B is as tall as piece A. Divide piece B's area by that side.",
          leftBottom: "Piece C is as wide as piece A (" + p.cutX + "). Divide piece C's area by " + p.cutX + "."
        };
        setMessage("Not quite. " + tips[bad], "bad");
        sideIns[bad].focus(); return;
      }
      if (empty) return setMessage("Fill in all three sides first.", "bad");
      if (totalIn.value.trim() === "") { setMessage("The sides are right! Now find the area of the whole rectangle.", "good"); totalIn.focus(); return; }
      if (K.parseNum(totalIn.value) !== p.w * p.h) {
        misses++; K.mark(totalIn, false);
        setMessage("Not quite. Add the four areas, or multiply the whole top side by the whole left side.", "bad");
        totalIn.focus(); return;
      }
      K.mark(totalIn, true);
      finish(true);
    }
    function showMe() {
      if (solved) return;
      used = true;
      if (p.backward) {
        sideIns.topRight.value = p.w - p.cutX; sideIns.leftTop.value = p.cutY; sideIns.leftBottom.value = p.h - p.cutY;
        Object.keys(sideIns).forEach(function (k) { K.mark(sideIns[k], true); });
      } else {
        areaIns.forEach(function (input) { input.value = K.fmt(Number(input.dataset.area)); K.mark(input, true); });
      }
      totalIn.value = K.fmt(p.w * p.h); K.mark(totalIn, true);
      finish(false);
    }
    function finish(byStudent) {
      solved = true;
      if (byStudent && !used && misses <= 1) clean++;
      updateProgress();
      var parts = pieces(p).map(function (pc) { return K.fmt(pc.area); }).join(" + ");
      setMessage((byStudent ? "Correct! " : "Here it is. ") + (p.backward ? "The rectangle is " + p.w + " × " + p.h + ". " : "") + parts + " = " + K.fmt(p.w * p.h) + ".", byStudent ? "good" : "");
      if (cutXIn) cutXIn.disabled = true;
      if (cutYIn) cutYIn.disabled = true;
      checkBtn.hidden = true; showBtn.hidden = true; nextBtn.hidden = false;
      nextBtn.textContent = index + 1 < problems.length ? (p.backward ? "Next puzzle" : "Next rectangle") : "See my score";
      nextBtn.focus({ preventScroll: true });
    }
    function next() {
      if (index >= problems.length) return newRound();
      index++;
      if (index < problems.length) return show();
      var won = clean >= WIN;
      levels.mastery.result(won);
      pic.innerHTML = ""; list.innerHTML = ""; sumLine.innerHTML = ""; cutRow.innerHTML = ""; title.textContent = ""; totalIn = null;
      progress.textContent = "Round over";
      setMessage("You solved " + clean + " of " + problems.length + " cleanly. " + (won ? "Great cutting!" : "Try another round."), won ? "good" : "");
      nextBtn.textContent = "New round";
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return p; };
  }

  PuzzleLab.registerGame({
    id: "rect-cutter",
    settingsKey: "rectangleCutter",
    defaultLevel: "easy",
    levels: ["easy", "medium", "challenge", "expert"],
    title: "Rectangle Cutter",
    tagline: "Cut, multiply, add",
    description: "Cut a rectangle drawn to scale into easy pieces, find each piece's area, and add them to multiply.",
    accent: 1,
    mount: mount
  });

  window.RectCutter = { makeProblem: makeProblem, pieces: pieces };
})();

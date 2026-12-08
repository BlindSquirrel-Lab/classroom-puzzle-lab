// Surface Area Workshop: find the surface area of a 3D shape the way the class does it:
// label the faces A, B, C ..., find the area of each face, then add them up.
//
// Levels:
//   Easy      - rectangular prisms and cubes. Each face shows its two measurements (b × h).
//   Medium    - triangular prisms. Students read the measurements off the shape.
//   Challenge - square and triangular pyramids (slant height), plus word problems
//               where only some faces count (a roof, a tent with no floor, an open box).
// A wrong face gets a hint about the likely mistake (forgot the ½, added instead of
// multiplied, used another face's area). A second miss on a face shows its b × h.
// Solving without "Show me" counts as a win for the stars.
(function () {
  var el = PuzzleLab.el;
  var UNITS = ["in", "cm", "ft", "m", "yd", "mm"];
  function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function fmt(x) { return String(r2(x)); }

  // ---------- Making a problem ----------
  // Each maker returns { name, solid, faces: [{shape, b, h, half, area}], marks, unit }.
  // faces are in the viewer's order, so faces[i] is the face labeled A, B, C ...
  function rect(b, h) { return { shape: "rectangle", b: b, h: h, half: false, area: b * h }; }
  function tri(b, h) { return { shape: "triangle", b: b, h: h, half: true, area: b * h / 2 }; }

  function rectPrism(l, w, h, cube) {
    var solid = Solid3D.letter(Solid3D.prism([[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]], h, true));
    var v = solid.verts;
    solid.marks = [{ a: v[0], b: v[1], text: l }, { a: v[1], b: v[2], text: w }, { a: v[0], b: v[4], text: h }];
    var sq = cube ? "square" : "rectangle";
    var faces = [rect(l, h), rect(w, h), rect(l, h), rect(w, h), rect(l, w), rect(l, w)];
    if (cube) faces.forEach(function (f) { f.shape = sq; });
    return { name: cube ? "cube" : "rectangular prism", solid: solid, faces: faces, top: 5, bottom: 4 };
  }
  // A triangular prism lying on one rectangle, like a tent.
  function rightTriPrism(a, b, c, L) { // legs a (up) and b (across), long side c
    var solid = Solid3D.letter(Solid3D.prism([[-b / 2, -a / 2], [b / 2, -a / 2], [-b / 2, a / 2]], L, false));
    var v = solid.verts;
    solid.marks = [{ a: v[0], b: v[1], text: b }, { a: v[0], b: v[2], text: a }, { a: v[1], b: v[2], text: c }, { a: v[1], b: v[4], text: L }];
    return { name: "triangular prism", solid: solid, faces: [rect(b, L), rect(c, L), rect(a, L), tri(b, a), tri(b, a)], bottom: 0 };
  }
  function isoTriPrism(b, h, L) {
    var s = r1(Math.sqrt(b * b / 4 + h * h));
    var solid = Solid3D.letter(Solid3D.prism([[-b / 2, -h / 2], [b / 2, -h / 2], [0, h / 2]], L, false));
    var v = solid.verts;
    solid.marks = [{ a: v[0], b: v[1], text: b }, { a: v[1], b: v[2], text: s }, { a: v[2], b: v[0], text: s }, { a: v[1], b: v[4], text: L },
      { a: [0, -h / 2, -L / 2], b: v[2], text: h, line: true }];
    return { name: "triangular prism", solid: solid, faces: [rect(b, L), rect(s, L), rect(s, L), tri(b, h), tri(b, h)], bottom: 0 };
  }
  function squarePyramid(b, l) {
    var H = Math.sqrt(l * l - b * b / 4);
    var solid = Solid3D.letter(Solid3D.pyramid([[b / 2, b / 2], [-b / 2, b / 2], [-b / 2, -b / 2], [b / 2, -b / 2]], H));
    var v = solid.verts, front = [0, v[2][1], -b / 2];
    solid.marks = [{ a: v[2], b: v[3], text: b }, { a: v[3], b: v[0], text: b }, { a: v[4], b: front, text: l, line: true }];
    var faces = [tri(b, l), tri(b, l), tri(b, l), tri(b, l), rect(b, b)];
    faces[4].shape = "square";
    return { name: "square pyramid", solid: solid, faces: faces, bottom: 4, slant: l };
  }
  function triPyramid(b, l) {
    var hb = r1(b * Math.sqrt(3) / 2), R = b / Math.sqrt(3), r = R / 2, H = Math.sqrt(l * l - r * r);
    var base = [[0, R], [-b / 2, -r], [b / 2, -r]];
    var solid = Solid3D.letter(Solid3D.pyramid(base, H));
    var v = solid.verts, front = [0, v[1][1], -r];
    // faces in order: sides from base edges 0-1, 1-2, 2-0, then the base
    solid.marks = [{ a: v[1], b: v[2], text: b }, { a: v[3], b: front, text: l, line: true }, { a: v[0], b: front, text: hb, line: true }];
    return { name: "triangular pyramid", solid: solid, faces: [tri(b, l), tri(b, l), tri(b, l), tri(b, hb)], bottom: 3, slant: l };
  }

  var TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]];
  // Word problems: which faces count, and the story.
  var UNIT_WORDS = { "in": "inches", cm: "centimeters", ft: "feet", m: "meters", yd: "yards", mm: "millimeters" };
  function story(p) {
    var u = UNIT_WORDS[p.unit];
    if (p.name === "square pyramid") return { text: "The roof of a tower is shaped like this square pyramid. How many square " + u + " of shingles cover the roof? (No shingles go on the bottom.)", skip: [p.bottom] };
    if (p.name === "triangular pyramid") return { text: "A paperweight is shaped like this triangular pyramid. Paint every face except the bottom one. How many square " + u + " get painted?", skip: [p.bottom] };
    if (p.name === "triangular prism") return { text: "A tent is shaped like this triangular prism, with no floor. How many square " + u + " of fabric make the tent?", skip: [p.bottom] };
    if (p.name === "cube") return { text: "A toy box is a cube with no lid. How many square " + u + " of wood make the box?", skip: [p.top] };
    return { text: "A box is shaped like this rectangular prism, with no lid. How many square " + u + " of cardboard make the box?", skip: [p.top] };
  }

  function makeProblem(level) {
    var p, unit = PuzzleLab.pick(UNITS);
    if (level === "easy") {
      if (Math.random() < 0.3) { var s = rand(2, 12); p = rectPrism(s, s, s, true); }
      else p = rectPrism(rand(3, 15), rand(2, 10), rand(2, 12));
    } else if (level === "medium") {
      if (Math.random() < 0.6) { var t = PuzzleLab.pick(TRIPLES); p = rightTriPrism(t[0], t[1], t[2], rand(4, 20)); }
      else p = isoTriPrism(2 * rand(2, 7), rand(3, 12), rand(5, 20));
    } else {
      var kind = rand(0, 4);
      if (kind <= 1) { var b = 2 * rand(2, 8); p = squarePyramid(b, rand(b / 2 + 2, b + 6)); }
      else if (kind === 2) { var e = 2 * rand(2, 6); p = triPyramid(e, rand(e, e + 6)); }
      else if (kind === 3) { var tt = PuzzleLab.pick(TRIPLES); p = rightTriPrism(tt[0], tt[1], tt[2], rand(4, 16)); }
      else p = rectPrism(rand(3, 15), rand(2, 10), rand(2, 12));
      p.unit = unit;
      if (kind >= 3 || Math.random() < 0.5) p.story = story(p);
    }
    p.unit = unit;
    p.solid.marks.forEach(function (m) { m.text = m.text + " " + unit; });
    p.counts = p.faces.map(function (f, i) { return !(p.story && p.story.skip.indexOf(i) !== -1); });
    return p;
  }

  // ---------- Reading answers and finding the likely mistake ----------
  function num(text) {
    var t = String(text || "").replace(/,/g, "").replace(/[a-z²\s]+$/i, "").trim();
    if (!/^-?\d*\.?\d+$/.test(t)) return null;
    return parseFloat(t);
  }
  function same(a, b) { return a !== null && Math.abs(a - b) < 0.011; }
  function faceHint(p, i, v) {
    var f = p.faces[i], L = String.fromCharCode(65 + i);
    if (f.half && same(v, f.b * f.h)) return "Face " + L + " is a triangle. A = ½ × b × h. Did you forget the ½?";
    if (same(v, f.b + f.h)) return "For face " + L + ", multiply the base and height. Don't add them.";
    if (same(v, 2 * (f.b + f.h))) return "That's the distance around face " + L + " (its perimeter). Area = b × h" + (f.half ? " ÷ 2." : ".");
    for (var j = 0; j < p.faces.length; j++) if (j !== i && Math.abs(p.faces[j].area - f.area) > 0.01 && same(v, p.faces[j].area)) return "That's the area of face " + String.fromCharCode(65 + j) + ". Look at face " + L + " on the shape. Which two measurements are its sides?";
    if (p.slant && f.half && i < p.faces.length - 1) return "Face " + L + " is a triangle. Its height is the slant height, the dashed line on the face.";
    return "Not quite. Look at face " + L + " on the shape (it lights up). Which measurements are its base and height?";
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, p, rows, wrongs, shown, solved, checks;
    root.appendChild(el("p", { class: "how-to", text: "Find the surface area: the area of every face, added up. Drag the shape to turn it, and unfold it to see every face." }));
    var levels = PuzzleLab.levelPicker("surface-area", levelInfo, function (lv) { if (checks && !solved) levels.mastery.result(false); level = lv; newProblem(); });
    root.appendChild(levels);

    var stage = el("div", { class: "sa-stage" });
    var unfoldBtn = el("button", { type: "button", class: "btn", text: "Unfold" });
    var viewerBox = el("div", { class: "sa-viewer" }, [stage, el("p", { class: "sg-hint", text: "Drag to spin · Unfold to see the net" }), el("div", { class: "sa-tools" }, [unfoldBtn])]);
    var prompt = el("p", { class: "sa-prompt" });
    var table = el("div", { class: "sa-faces", role: "group", "aria-label": "Area of each face" });
    var totalIn = el("input", { type: "text", inputmode: "decimal", class: "sa-input sa-total-in", id: "sa-total", autocomplete: "off" });
    var totalUnit = el("span", { class: "sa-unit" });
    var totalMark = el("span", { class: "sa-mark", "aria-hidden": "true" });
    var totalRow = el("div", { class: "sa-total" }, [el("label", { for: "sa-total", text: "Surface area =" }), totalIn, totalUnit, totalMark]);
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show me", onclick: showAll });
    var newBtn = el("button", { type: "button", class: "btn", text: "New shape", onclick: function () { if (checks && !solved) levels.mastery.result(false); newProblem(); } });
    var work = el("div", { class: "sa-work" }, [prompt, table, totalRow, el("div", { class: "button-row" }, [checkBtn, showBtn, newBtn]), message]);
    root.appendChild(el("div", { class: "sa-main" }, [viewerBox, work]));
    totalIn.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });

    var viewer = null;
    unfoldBtn.addEventListener("click", function () { viewer.unfold(viewer.isOpen() > 0.5 ? 0 : 1); });
    function onOpen(s) { unfoldBtn.textContent = s > 0.5 ? "Fold up" : "Unfold"; }

    function newProblem() {
      p = makeProblem(level); wrongs = p.faces.map(function () { return 0; }); shown = false; solved = false; checks = 0;
      if (!viewer) viewer = Solid3D.create(stage, p.solid, { name: "A " + p.name, onOpen: onOpen, idleSpin: false, tilt: [-0.4, -0.45] });
      else viewer.setShape(p.solid, "A " + p.name);
      viewer.highlight(-1); onOpen(0);
      prompt.textContent = p.story ? p.story.text : "Find the surface area of this " + p.name + ". All measurements are in " + p.unit + ".";
      if (p.story) prompt.textContent += " Uncheck the faces that do not count.";
      totalUnit.textContent = p.unit + "²"; totalIn.value = ""; totalMark.textContent = ""; totalIn.classList.remove("good", "bad");
      drawRows(); setMessage("");
    }

    function drawRows() {
      table.innerHTML = ""; rows = [];
      p.faces.forEach(function (f, i) {
        var L = String.fromCharCode(65 + i);
        var input = el("input", { type: "text", inputmode: "decimal", class: "sa-input", id: "sa-f" + i, autocomplete: "off", "aria-label": "Area of face " + L });
        var formula = el("span", { class: "sa-formula" });
        var mark = el("span", { class: "sa-mark", "aria-hidden": "true" });
        var box = p.story ? el("input", { type: "checkbox", checked: true, class: "sa-count", "aria-label": "Face " + L + " counts" }) : null;
        var row = el("div", { class: "sa-row" }, [
          box,
          el("span", { class: "sg-chip", style: "background:" + Solid3D.faceColor(i, 66), text: L }),
          el("span", { class: "sa-shape", text: f.shape }),
          formula, input, el("span", { class: "sa-unit", text: p.unit + "²" }), mark
        ]);
        function focus() { viewer.highlight(i); }
        input.addEventListener("focus", focus); row.addEventListener("pointerenter", focus);
        input.addEventListener("keydown", function (e) { if (e.key === "Enter") { var next = rows[i + 1]; if (next) next.input.focus(); else totalIn.focus(); } });
        if (box) box.addEventListener("change", function () { row.classList.toggle("off", !box.checked); });
        rows.push({ row: row, input: input, formula: formula, mark: mark, box: box });
        if (level === "easy") showFormula(i);
        table.appendChild(row);
      });
    }
    function showFormula(i) {
      var f = p.faces[i];
      rows[i].formula.textContent = (f.half ? "½ × " : "") + fmt(f.b) + " × " + fmt(f.h) + " =";
    }
    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function markIt(input, mark, ok) {
      input.classList.toggle("good", ok); input.classList.toggle("bad", !ok);
      mark.textContent = ok ? "✓" : "✗"; mark.className = "sa-mark " + (ok ? "good" : "bad");
    }

    function check() {
      if (solved) return;
      checks++;
      var firstHint = null, allFaces = true, boxesRight = true;
      p.faces.forEach(function (f, i) {
        var r = rows[i], v = num(r.input.value);
        if (r.box && r.box.checked !== p.counts[i]) boxesRight = false;
        if (r.box && !r.box.checked) { r.mark.textContent = ""; r.input.classList.remove("good", "bad"); return; }
        if (!r.input.value.trim()) { allFaces = false; r.mark.textContent = ""; r.input.classList.remove("good", "bad"); if (!firstHint) firstHint = { i: i, t: "Find the area of face " + String.fromCharCode(65 + i) + " first." }; return; }
        var ok = same(v, f.area);
        markIt(r.input, r.mark, ok);
        if (!ok) {
          allFaces = false; wrongs[i]++;
          if (wrongs[i] >= 2) showFormula(i);
          if (!firstHint) firstHint = { i: i, t: v === null ? "Type a number for face " + String.fromCharCode(65 + i) + "." : faceHint(p, i, v) };
        }
      });
      var want = p.faces.reduce(function (a, f, i) { return a + (p.counts[i] ? f.area : 0); }, 0);
      var all = p.faces.reduce(function (a, f) { return a + f.area; }, 0);
      var t = num(totalIn.value), totalOk = same(t, want);
      if (totalIn.value.trim()) markIt(totalIn, totalMark, totalOk); else { totalMark.textContent = ""; totalIn.classList.remove("good", "bad"); }
      if (firstHint) { viewer.highlight(firstHint.i); return setMessage(firstHint.t, "bad"); }
      if (!boxesRight) return setMessage("Read the question again. Which faces need it? Uncheck only the faces that don't count.", "bad");
      if (!totalIn.value.trim()) { totalIn.focus(); return setMessage("Every face is right! Now add them up for the surface area.", "good"); }
      if (!totalOk) {
        if (p.story && same(t, all)) return setMessage("That's every face. Read the question again: does every face count?", "bad");
        return setMessage("Each face is right, but the total is off. Add the face areas again" + (p.story ? " (only the checked faces)." : "."), "bad");
      }
      solved = true;
      viewer.highlight(-1);
      setMessage("Yes! The surface area is " + fmt(want) + " " + p.unit + "². " + (shown ? "" : "Great work."), "good");
      levels.mastery.result(!shown);
    }

    function showAll() {
      if (solved) return;
      shown = true;
      p.faces.forEach(function (f, i) {
        var r = rows[i];
        if (r.box) { r.box.checked = p.counts[i]; r.row.classList.toggle("off", !p.counts[i]); }
        showFormula(i); r.input.value = fmt(f.area); markIt(r.input, r.mark, true);
      });
      var want = p.faces.reduce(function (a, f, i) { return a + (p.counts[i] ? f.area : 0); }, 0);
      totalIn.value = fmt(want); markIt(totalIn, totalMark, true);
      var parts = p.faces.map(function (f, i) { return p.counts[i] ? fmt(f.area) : null; }).filter(function (x) { return x !== null; });
      setMessage("Add the faces: " + parts.join(" + ") + " = " + fmt(want) + " " + p.unit + "². Try a new shape on your own!");
      if (checks) levels.mastery.result(false);
      solved = true;
    }

    newProblem();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { p: p }; };
    return function () { if (viewer) viewer.destroy(); };
  }

  PuzzleLab.registerGame({
    id: "surface-area",
    settingsKey: "surfaceArea",
    defaultLevel: "easy",
    title: "Surface Area Workshop",
    tagline: "Add up the area of every face",
    description: "Find the area of each face of a 3D shape, then add them up. Spin it and unfold it into its net to see every face.",
    accent: 3,
    mount: mount
  });

  window.SurfaceArea = { makeProblem: makeProblem, faceHint: faceHint };
})();

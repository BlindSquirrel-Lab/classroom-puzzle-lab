// Shape Detective: read the riddle clues and find the mystery 3D shape in the lineup.
// Clues come one at a time, from vague to specific; students can guess whenever they
// are sure. A wrong guess crosses that shape off, says which clue it breaks, and shows
// the next clue. Every riddle is checked so that all its clues together fit only one shape.
//   Easy      - clues about face shapes, bases, points, rolling, and real-world examples
//   Medium    - adds counts of faces, edges and vertices
//   Challenge - counts, nets, and comparisons (more vertices than faces?) only
// A round is 6 cases; solving 4 on the first guess wins.
(function () {
  var el = PuzzleLab.el;
  var ROUND = 6, WIN = 4;

  // What a detective can know about each shape. Curved solids get no face/edge/vertex
  // counts (those are argued about), only flat-face facts.
  var SHAPES = {
    cube: { name: "cube", kind: "prism", faces: 6, edges: 12, verts: 8, base: "square", bases: 2, shapes: ["square"], apex: false, rolls: false, examples: ["a number cube", "an ice cube", "a sugar cube"], net: "6 squares" },
    rectangularPrism: { name: "rectangular prism", kind: "prism", faces: 6, edges: 12, verts: 8, base: "rectangle", bases: 2, shapes: ["rectangle"], apex: false, rolls: false, examples: ["a cereal box", "a shoe box", "a brick"], net: "6 rectangles in 3 matching pairs" },
    triangularPrism: { name: "triangular prism", kind: "prism", faces: 5, edges: 9, verts: 6, base: "triangle", bases: 2, shapes: ["triangle", "rectangle"], apex: false, rolls: false, examples: ["a camping tent", "a wedge of cheese", "a doorstop wedge"], net: "2 triangles and 3 rectangles" },
    hexagonalPrism: { name: "hexagonal prism", kind: "prism", faces: 8, edges: 18, verts: 12, base: "hexagon", bases: 2, shapes: ["hexagon", "rectangle"], apex: false, rolls: false, examples: ["an unsharpened pencil", "a metal nut"], net: "2 hexagons and 6 rectangles" },
    squarePyramid: { name: "square pyramid", kind: "pyramid", faces: 5, edges: 8, verts: 5, base: "square", bases: 1, shapes: ["square", "triangle"], apex: true, rolls: false, examples: ["the Great Pyramids of Egypt", "the top of a tower"], net: "1 square and 4 triangles" },
    triangularPyramid: { name: "triangular pyramid", kind: "pyramid", faces: 4, edges: 6, verts: 4, base: "triangle", bases: 1, shapes: ["triangle"], apex: true, rolls: false, examples: ["a 4-sided game die"], net: "4 triangles" },
    pentagonalPyramid: { name: "pentagonal pyramid", kind: "pyramid", faces: 6, edges: 10, verts: 6, base: "pentagon", bases: 1, shapes: ["pentagon", "triangle"], apex: true, rolls: false, examples: ["a gazebo roof"], net: "1 pentagon and 5 triangles" },
    cylinder: { name: "cylinder", kind: "curved", flat: 2, base: "circle", bases: 2, shapes: ["circle"], apex: false, rolls: true, examples: ["a soup can", "a battery", "a drinking straw"], net: "2 circles and 1 rectangle" },
    cone: { name: "cone", kind: "curved", flat: 1, base: "circle", bases: 1, shapes: ["circle"], apex: true, rolls: true, examples: ["an ice cream cone", "a traffic cone", "a party hat"], net: "1 circle and 1 fan shape" },
    sphere: { name: "sphere", kind: "curved", flat: 0, base: null, bases: 0, shapes: [], apex: false, rolls: true, examples: ["a basketball", "a globe", "a marble"], net: null }
  };
  var ORDER = ["cube", "rectangularPrism", "triangularPrism", "hexagonalPrism", "squarePyramid", "triangularPyramid", "pentagonalPyramid", "cylinder", "cone", "sphere"];
  var TARGETS = { easy: ORDER, medium: ORDER, challenge: ORDER.slice(0, 7) };
  var PLURAL = { square: "squares", rectangle: "rectangles", triangle: "triangles", hexagon: "hexagons", pentagon: "pentagons", circle: "circles" };
  function a(word) { return /^[aeiou]/.test(word) ? "an " + word : "a " + word; }
  function flatSolid(s) { return s.kind !== "curved"; }

  // Every clue that is true for shape t, at a level. Each clue: text, and test(s) for any shape.
  function cluesFor(key, level) {
    var t = SHAPES[key], out = [];
    function add(levels, text, test, late) { if (levels.indexOf(level) !== -1) out.push({ text: text, test: test, late: !!late }); }
    var E = ["easy"], EM = ["easy", "medium"], M = ["medium"], MC = ["medium", "challenge"], C = ["challenge"];

    if (t.kind === "prism") add(EM, "I am a prism: two matching bases joined by rectangles.", function (s) { return s.kind === "prism"; });
    if (t.kind === "pyramid") add(EM, "I am a pyramid: one base, with triangle sides that meet at a point.", function (s) { return s.kind === "pyramid"; });
    if (t.kind === "curved") add(EM, "Part of my outside is curved.", function (s) { return s.kind === "curved"; });
    if (flatSolid(t)) add(EM, "Every one of my faces is flat.", function (s) { return flatSolid(s); });
    if (t.flat === 0) add(EM, "I have no flat faces, no edges and no corners.", function (s) { return s.flat === 0; });
    if (t.rolls) add(E, "I can roll.", function (s) { return s.rolls; });
    if (t.apex) add(EM, "I come to a point at the top.", function (s) { return s.apex; });
    if (!t.apex) add(E, "I do not come to a point.", function (s) { return !s.apex; });
    if (t.shapes.length === 1 && flatSolid(t)) add(EM, "All of my faces are " + PLURAL[t.shapes[0]] + ".", function (s) { return flatSolid(s) && s.shapes.length === 1 && s.shapes[0] === t.shapes[0]; });
    t.shapes.forEach(function (sh) {
      var text = t.kind !== "curved" ? "At least one of my faces is " + a(sh) + "." : t.flat === 1 ? "My flat face is " + a(sh) + "." : "My flat faces are " + PLURAL[sh] + ".";
      add(EM, text, function (s) { return s.shapes.indexOf(sh) !== -1; });
    });
    if (t.shapes.length && t.shapes.indexOf("triangle") === -1) add(E, "None of my faces are triangles.", function (s) { return s.shapes.length > 0 && s.shapes.indexOf("triangle") === -1; });
    if (t.bases === 2) add(EM, "My 2 bases are " + PLURAL[t.base] + " that match and face each other.", function (s) { return s.bases === 2 && s.base === t.base; });
    if (t.bases === 1) add(EM, "My one base is " + a(t.base) + ".", function (s) { return s.bases === 1 && s.base === t.base; });
    add(E, "You might see me as " + PuzzleLab.pick(t.examples) + ".", function (s) { return s === t; }, true);

    if (flatSolid(t)) {
      add(MC, "I have " + t.faces + " faces.", function (s) { return flatSolid(s) && s.faces === t.faces; });
      add(MC, "I have " + t.edges + " edges.", function (s) { return flatSolid(s) && s.edges === t.edges; });
      add(MC, "I have " + t.verts + " vertices (corners).", function (s) { return flatSolid(s) && s.verts === t.verts; });
      if (t.faces === t.verts) add(C, "I have the same number of faces as vertices.", function (s) { return flatSolid(s) && s.faces === s.verts; });
      if (t.verts > t.faces) add(C, "I have more vertices than faces.", function (s) { return flatSolid(s) && s.verts > s.faces; });
      add(C, t.kind === "pyramid" ? "I have twice as many edges as my base has sides." : "I have 3 times as many edges as one base has sides.", function (s) { return flatSolid(s) && s.kind === t.kind; });
      add(C, t.bases === 1 ? "I have exactly one base." : "I have two bases.", function (s) { return s.bases === t.bases; });
      add(C, "My net is " + t.net + ".", function (s) { return s.net === t.net; }, true);
      if (key === "cube") add(MC, "All of my faces are the same size.", function (s) { return s === SHAPES.cube; }, true);
      if (key === "rectangularPrism") add(MC, "My faces come in 3 matching pairs, but they are not all the same size.", function (s) { return s === SHAPES.rectangularPrism; }, true);
    }
    if (t.kind === "curved") add(M, t.flat === 0 ? "I have 0 flat faces." : "I have exactly " + t.flat + " flat face" + (t.flat > 1 ? "s" : "") + ".", function (s) { return (flatSolid(s) ? s.faces : s.flat) === t.flat; });
    return out;
  }

  // Order the clues from vague to specific, keeping only ones that rule something out,
  // until exactly one shape fits.
  function makeCase(key, level) {
    var t = SHAPES[key], lineup = ORDER.map(function (k) { return SHAPES[k]; });
    var pool = PuzzleLab.shuffle(cluesFor(key, level)), chosen = [], left = lineup.slice();
    while (left.length > 1) {
      var best = null, bestKeep = -Infinity;
      pool.forEach(function (c) {
        if (chosen.indexOf(c) !== -1) return;
        var keep = left.filter(c.test).length;
        if (keep === left.length) return; // rules nothing out
        var score = keep - (c.late ? 100 : 0); // vaguest first; examples and nets last
        if (score > bestKeep) { best = c; bestKeep = score; }
      });
      if (!best) break;
      chosen.push(best);
      left = left.filter(best.test);
    }
    if (left.length !== 1 || left[0] !== t) return null;
    // On Easy, finish with a real-world example (it fits only this shape anyway).
    if (level === "easy") pool.forEach(function (c) { if (c.late && chosen.indexOf(c) === -1 && chosen.length < 6 && /^You might/.test(c.text)) chosen.push(c); });
    return { key: key, shape: t, clues: chosen };
  }

  function makeRound(level) {
    var keys = PuzzleLab.shuffle(TARGETS[level] || ORDER).slice(0, ROUND), cases = [];
    keys.forEach(function (k) { var c = makeCase(k, level); if (c) cases.push(c); });
    return cases;
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, cases, index, firstTry, shown, missed, done;
    root.appendChild(el("p", { class: "how-to", text: "Read the clues and find the mystery shape in the lineup. Guess when you are sure, or ask for another clue." }));
    var levels = PuzzleLab.levelPicker("shape-detective", levelInfo, function (lv) { level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "sd-progress", "aria-live": "polite" });
    var clueList = el("ol", { class: "sd-clues", "aria-live": "polite" });
    var moreBtn = el("button", { type: "button", class: "btn", text: "Another clue", onclick: function () { reveal(); } });
    var card = el("div", { class: "sd-card" }, [el("h2", { class: "sd-card-title", text: "Who am I?" }), clueList, el("div", { class: "button-row" }, [moreBtn])]);
    var lineup = el("div", { class: "sd-lineup", role: "group", "aria-label": "The lineup: pick the mystery shape" });
    var reveal3d = el("div", { class: "sd-reveal", hidden: true });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next case", hidden: true, onclick: next });
    root.appendChild(el("div", { class: "sd-main" }, [progress, card, message, reveal3d, el("div", { class: "button-row" }, [nextBtn]), lineup]));

    // Pictures of each shape for the lineup, drawn once by the 3D viewer.
    var scratch = el("div", { class: "sd-scratch", "aria-hidden": "true" });
    root.appendChild(scratch);
    var tiles = {};
    ORDER.forEach(function (k) {
      var solid = Solid3D.shapes[k]();
      solid.faces.forEach(function (f) { delete f.label; }); // no face letters in the lineup
      var v = Solid3D.create(scratch, solid, { idleSpin: false, tilt: [-0.45, 0.6] });
      v.reset();
      var pic = v.el.cloneNode(true);
      pic.removeAttribute("tabindex"); pic.setAttribute("aria-hidden", "true"); pic.setAttribute("class", "sd-pic");
      v.destroy();
      var mark = el("span", { class: "sd-x", "aria-hidden": "true", text: "✗" });
      var b = el("button", { type: "button", class: "sd-tile", onclick: function () { guess(k); } }, [pic, el("span", { class: "sd-name", text: SHAPES[k].name }), mark]);
      tiles[k] = b;
      lineup.appendChild(b);
    });
    root.removeChild(scratch);
    var viewer = null;

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function newRound() { cases = makeRound(level); index = 0; firstTry = 0; show(); }
    function show() {
      var c = cases[index]; shown = 0; missed = false; done = false;
      while (clueList.firstChild) clueList.removeChild(clueList.firstChild);
      ORDER.forEach(function (k) { tiles[k].disabled = false; tiles[k].classList.remove("sd-out", "sd-found"); tiles[k].setAttribute("aria-label", SHAPES[k].name); });
      reveal3d.hidden = true; nextBtn.hidden = true; moreBtn.hidden = false;
      progress.textContent = "Case " + (index + 1) + " of " + cases.length + " · Solved on the first guess: " + firstTry;
      setMessage("");
      reveal(); if (c.clues.length >= 4) reveal();
    }
    function reveal() {
      var c = cases[index];
      if (shown >= c.clues.length) return;
      clueList.appendChild(el("li", { text: c.clues[shown].text }));
      shown++;
      moreBtn.disabled = shown >= c.clues.length;
      moreBtn.textContent = shown >= c.clues.length ? "That's every clue" : "Another clue (" + shown + " of " + c.clues.length + " shown)";
    }
    function guess(k) {
      if (done) return;
      var c = cases[index], s = SHAPES[k];
      if (k === c.key) {
        done = true;
        if (!missed) firstTry++;
        tiles[k].classList.add("sd-found");
        while (shown < c.clues.length) reveal();
        moreBtn.hidden = true;
        var facts = s.kind === "curved" ? "" : " It has " + s.faces + " faces, " + s.edges + " edges and " + s.verts + " vertices.";
        setMessage("Case closed! It's the " + s.name + "." + facts + (missed ? "" : " First guess!"), "good");
        reveal3d.hidden = false;
        if (!viewer) viewer = Solid3D.create(reveal3d, Solid3D.shapes[k](), { name: "The " + s.name });
        else viewer.setShape(Solid3D.shapes[k](), "The " + s.name);
        progress.textContent = "Case " + (index + 1) + " of " + cases.length + " · Solved on the first guess: " + firstTry;
        nextBtn.hidden = false;
        nextBtn.textContent = index + 1 < cases.length ? "Next case" : "See my score";
        nextBtn.focus();
        return;
      }
      missed = true;
      tiles[k].disabled = true; tiles[k].classList.add("sd-out"); tiles[k].setAttribute("aria-label", s.name + ", crossed off");
      var broken = null;
      for (var i = 0; i < shown; i++) if (!c.clues[i].test(s)) { broken = c.clues[i]; break; }
      if (broken) setMessage("Not the " + s.name + ". It doesn't fit this clue: “" + broken.text + "”", "bad");
      else { setMessage("The " + s.name + " fits the clues so far, but it isn't the one. Here is another clue.", "bad"); reveal(); }
    }
    function next() {
      if (index >= cases.length) return newRound();
      index++;
      if (index < cases.length) return show();
      var won = firstTry >= WIN;
      levels.mastery.result(won);
      reveal3d.hidden = true; moreBtn.hidden = true;
      while (clueList.firstChild) clueList.removeChild(clueList.firstChild);
      progress.textContent = "Round over";
      setMessage("You solved " + firstTry + " of " + cases.length + " cases on the first guess. " + (won ? "Great detective work!" : "Read every clue closely, and try another round."), won ? "good" : "");
      nextBtn.textContent = "New round";
    }

    newRound();
    return function () { if (viewer) viewer.destroy(); };
  }

  PuzzleLab.registerGame({
    id: "shape-detective",
    settingsKey: "shapeDetective",
    defaultLevel: "easy",
    title: "Shape Detective",
    tagline: "Solve riddles about 3D shapes",
    description: "Read the riddle clues about faces, edges, vertices and bases, and pick the mystery 3D shape out of the lineup.",
    accent: 2,
    mount: mount
  });

  window.ShapeDetective = { makeCase: makeCase, makeRound: makeRound, cluesFor: cluesFor, SHAPES: SHAPES };
})();

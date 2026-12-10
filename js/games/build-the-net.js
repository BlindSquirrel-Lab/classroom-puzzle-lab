// Build the Net: make your own net for a 3D shape, one face at a time, then fold it to test.
// The first face is placed for you. Tap a + on any open edge to attach the face that
// belongs there. A + only shows where the new face has room to lie flat.
// Fold it: a good net closes up with every face once. Too few faces leave a hole; if two
// faces land in the same spot, they turn red.
//   Easy      - cube
//   Medium    - rectangular prism, triangular prism, square pyramid, rectangular pyramid, pentagonal prism
//   Challenge - triangular pyramid, pentagonal pyramid, hexagonal pyramid, hexagonal prism, octagonal prism
(function () {
  var el = PuzzleLab.el;
  var NS = "http://www.w3.org/2000/svg";
  var LEVEL_SHAPES = {
    easy: ["cube"],
    // Every pyramid has its matching prism at the same level.
    medium: ["squarePrism", "squarePyramid", "rectangularPrism", "rectangularPyramid", "triangularPrism", "pentagonalPrism"],
    challenge: ["triangularPrism", "triangularPyramid", "pentagonalPrism", "pentagonalPyramid", "hexagonalPrism", "hexagonalPyramid", "octagonalPrism"]
  };
  var NAMES = { cube: "cube", squarePrism: "square prism", rectangularPrism: "rectangular prism", triangularPrism: "triangular prism", squarePyramid: "square pyramid", triangularPyramid: "triangular pyramid", pentagonalPyramid: "pentagonal pyramid", hexagonalPrism: "hexagonal prism",
    rectangularPyramid: "rectangular pyramid", pentagonalPrism: "pentagonal prism", hexagonalPyramid: "hexagonal pyramid", octagonalPrism: "octagonal prism" };
  var TIPS = {
    cube: "6 squares, all the same size.",
    squarePrism: "2 squares and 4 rectangles (the 4 rectangles all match).",
    rectangularPrism: "6 rectangles in 3 matching pairs (opposite faces match).",
    triangularPrism: "2 triangles and 3 rectangles.",
    squarePyramid: "1 square and 4 triangles.",
    triangularPyramid: "4 triangles.",
    pentagonalPyramid: "1 pentagon and 5 triangles.",
    hexagonalPrism: "2 hexagons and 6 rectangles.",
    rectangularPyramid: "1 rectangle and 4 triangles (opposite triangles match).",
    pentagonalPrism: "2 pentagons and 5 rectangles.",
    hexagonalPyramid: "1 hexagon and 6 triangles.",
    octagonalPrism: "2 octagons and 8 rectangles."
  };

  function aName(n, cap) { var a = /^[aeiou]/.test(n) ? "an " : "a "; return (cap ? a.charAt(0).toUpperCase() + a.slice(1) : a) + n; } // "an octagonal prism"
  function S(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
  function centroid(poly) { var x = 0, y = 0; poly.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / poly.length, y / poly.length]; }
  function edgeKey(a, b) { return Math.min(a, b) + "-" + Math.max(a, b); }

  // Do two flat faces overlap? (They may share an edge.)
  function overlap(a, b) {
    var polys = [a, b];
    for (var q = 0; q < 2; q++) {
      var P = polys[q];
      for (var i = 0; i < P.length; i++) {
        var p1 = P[i], p2 = P[(i + 1) % P.length], nx = p2[1] - p1[1], ny = p1[0] - p2[0];
        var A = a.map(function (p) { return p[0] * nx + p[1] * ny; }), B = b.map(function (p) { return p[0] * nx + p[1] * ny; });
        var eps = 1e-6 * Math.hypot(nx, ny);
        if (Math.max.apply(null, A) <= Math.min.apply(null, B) + eps || Math.max.apply(null, B) <= Math.min.apply(null, A) + eps) return false;
      }
    }
    return true;
  }

  // A puzzle: the whole solid, and the pieces placed so far ({face, parent}).
  function newPuzzle(shapeKey) {
    var full = Solid3D.shapes[shapeKey]();
    // Faces the same size share a color, so matching pairs are easy to see.
    var sizes = [];
    full.faces.forEach(function (f) {
      var key = f.v.map(function (k, i) { var p = full.verts[k], q = full.verts[f.v[(i + 1) % f.v.length]]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]).toFixed(2); }).sort().join(",");
      var idx = sizes.indexOf(key);
      if (idx === -1) { sizes.push(key); idx = sizes.length - 1; }
      f.color = idx;
    });
    return { shape: shapeKey, full: full, pieces: [{ face: full.root, parent: -1 }] };
  }

  // The pieces as a solid the 3D viewer can fold, plus the flat polygons.
  function piecesSolid(puzzle, pieces) {
    var full = puzzle.full;
    var solid = {
      verts: full.verts,
      faces: pieces.map(function (p) { var f = full.faces[p.face]; return { v: f.v.slice(), kind: f.kind, color: f.color }; }),
      root: 0,
      parent: pieces.map(function (p) { return p.parent; })
    };
    Solid3D.rebuild(solid);
    return solid;
  }

  // Every open edge where a new face could go, with the flat spot it would lie in.
  function openSpots(puzzle) {
    var full = puzzle.full, pieces = puzzle.pieces, spots = [];
    var flat = Solid3D.flatten(piecesSolid(puzzle, pieces));
    pieces.forEach(function (piece, i) {
      var f = full.faces[piece.face];
      f.v.forEach(function (a, k) {
        var b = f.v[(k + 1) % f.v.length], key = edgeKey(a, b);
        // Already joined along this edge (to its parent or a child)?
        var joined = pieces.some(function (q, j) {
          var linked = (j === piece.parent) || (q.parent === i);
          return linked && full.faces[q.face].v.indexOf(a) !== -1 && full.faces[q.face].v.indexOf(b) !== -1;
        });
        if (joined) return;
        var g = -1;
        full.faces.forEach(function (h, gi) { if (gi !== piece.face && h.v.indexOf(a) !== -1 && h.v.indexOf(b) !== -1) g = gi; });
        if (g < 0) return;
        var trial = pieces.concat([{ face: g, parent: i }]);
        var polys = Solid3D.flatten(piecesSolid(puzzle, trial)), mine = polys[polys.length - 1];
        for (var j = 0; j < polys.length - 1; j++) if (overlap(mine, polys[j])) return;
        // The edge in flat coordinates, from the parent's polygon.
        var ka = f.v.indexOf(a), kb = f.v.indexOf(b);
        // Two edges can lead to the same flat spot (in a corner): show one + for it.
        var c = mine.reduce(function (m, p) { return [m[0] + p[0] / mine.length, m[1] + p[1] / mine.length]; }, [0, 0]);
        if (spots.some(function (s) { return Math.hypot(s.c[0] - c[0], s.c[1] - c[1]) < 1e-3; })) return;
        spots.push({ parent: i, face: g, key: key, poly: mine, c: c, edge: [flat[i][ka], flat[i][kb]] });
      });
    });
    return spots;
  }

  function check(puzzle) {
    var need = puzzle.full.faces.length, counts = {}, dupes = [];
    puzzle.pieces.forEach(function (p) { counts[p.face] = (counts[p.face] || 0) + 1; });
    puzzle.pieces.forEach(function (p, i) { if (counts[p.face] > 1) dupes.push(i); });
    var missing = [];
    puzzle.full.faces.forEach(function (f, i) { if (!counts[i]) missing.push(i); });
    return { need: need, have: puzzle.pieces.length, dupes: dupes, missing: missing, ok: !dupes.length && !missing.length };
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, puzzle = null, viewer = null, failed = false, solved = false, scored = false;
    root.appendChild(el("p", { class: "how-to", text: "Build a net for the shape. Tap a + to attach a face on that edge. Tap the last face on an arm to take it off. When you think it will fold up with no gaps or overlaps, press Fold it." }));
    var levels = PuzzleLab.levelPicker("build-the-net", levelInfo, function (lv) { level = lv; newShape(); });
    root.appendChild(levels);

    var title = el("h2", { class: "bn-title" });
    var tip = el("p", { class: "bn-tip" });
    var countLine = el("p", { class: "bn-count", "aria-live": "polite" });
    var board = S("svg", { class: "bn-board", role: "group", "aria-label": "Your net. Tap a plus sign to add a face." });
    var foldStage = el("div", { class: "bn-fold", hidden: true });
    var foldBtn = el("button", { type: "button", class: "btn btn-primary", text: "Fold it", onclick: fold });
    var undoBtn = el("button", { type: "button", class: "btn", text: "Take back", onclick: function () { if (puzzle.pieces.length > 1) { puzzle.pieces.pop(); draw(); } } });
    var clearBtn = el("button", { type: "button", class: "btn", text: "Start over", onclick: function () { puzzle.pieces = puzzle.pieces.slice(0, 1); draw(); } });
    var backBtn = el("button", { type: "button", class: "btn", text: "Back to building", hidden: true, onclick: backToBuild });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "New shape", hidden: true, onclick: newShape });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    root.appendChild(el("div", { class: "bn-main" }, [title, tip, countLine, el("div", { class: "bn-board-wrap" }, [board]), foldStage,
      el("div", { class: "button-row" }, [foldBtn, undoBtn, clearBtn, backBtn, nextBtn]), message]));

    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }

    function newShape() {
      var list = LEVEL_SHAPES[level] || LEVEL_SHAPES.easy;
      var shape = PuzzleLab.pick(list.filter(function (s) { return !puzzle || s !== puzzle.shape || list.length === 1; }));
      puzzle = newPuzzle(shape); failed = false; solved = false; scored = false;
      title.textContent = "Build a net for " + aName(NAMES[shape]);
      tip.textContent = aName(NAMES[shape], true) + " has " + TIPS[shape];
      backToBuild();
      setMessage("");
    }

    function draw() {
      while (board.firstChild) board.removeChild(board.firstChild);
      var solid = piecesSolid(puzzle, puzzle.pieces), polys = Solid3D.flatten(solid), spots = openSpots(puzzle);
      var all = polys.concat(spots.map(function (s) { return s.poly; }));
      var xs = [], ys = [];
      all.forEach(function (p) { p.forEach(function (q) { xs.push(q[0]); ys.push(-q[1]); }); });
      var pad = 0.35, x0 = Math.min.apply(null, xs) - pad, y0 = Math.min.apply(null, ys) - pad;
      var w = Math.max.apply(null, xs) + pad - x0, h = Math.max.apply(null, ys) + pad - y0;
      board.setAttribute("viewBox", [x0, y0, w, h].join(" "));
      // Marker size, in net units: a little under a fifth of a typical edge.
      var edgeSum = 0, edgeN = 0;
      polys.forEach(function (p) { p.forEach(function (q, i) { var r = p[(i + 1) % p.length]; edgeSum += Math.hypot(q[0] - r[0], q[1] - r[1]); edgeN++; }); });
      var unit = Math.max(0.18 * edgeSum / edgeN, Math.max(w, h) / 40);
      function pts(poly) { return poly.map(function (p) { return p[0] + "," + (-p[1]); }).join(" "); }

      var ghost = S("polygon", { class: "bn-ghost", points: "" });
      var hasChild = puzzle.pieces.map(function (p, i) { return puzzle.pieces.some(function (q) { return q.parent === i; }); });
      polys.forEach(function (poly, i) {
        var f = solid.faces[i];
        var shape = S("polygon", { points: pts(poly), fill: Solid3D.faceColor(f.color || 0), class: "bn-face" + (i > 0 && !hasChild[i] ? " bn-removable" : "") });
        if (i > 0 && !hasChild[i]) {
          shape.setAttribute("tabindex", "0"); shape.setAttribute("role", "button"); shape.setAttribute("aria-label", "Take off this face");
          var take = function (e) { if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); puzzle.pieces.splice(i, 1); puzzle.pieces.forEach(function (q) { if (q.parent > i) q.parent--; }); draw(); };
          shape.addEventListener("click", take); shape.addEventListener("keydown", take);
        }
        board.appendChild(shape);
      });
      board.appendChild(ghost);
      spots.forEach(function (s) {
        var a = s.edge[0], b = s.edge[1], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = centroid(s.poly);
        var dx = c[0] - mid[0], dy = c[1] - mid[1], d = Math.hypot(dx, dy) || 1, off = Math.min(unit * 1.15, d * 0.5);
        var x = mid[0] + dx / d * off, y = -(mid[1] + dy / d * off);
        var g = S("g", { class: "bn-plus", tabindex: "0", role: "button", "aria-label": "Add a face on this edge" });
        g.appendChild(S("circle", { cx: x, cy: y, r: unit }));
        g.appendChild(S("path", { d: "M" + (x - unit * 0.55) + "," + y + "H" + (x + unit * 0.55) + "M" + x + "," + (y - unit * 0.55) + "V" + (y + unit * 0.55) }));
        function show() { ghost.setAttribute("points", pts(s.poly)); }
        function hide() { ghost.setAttribute("points", ""); }
        function add(e) { if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); puzzle.pieces.push({ face: s.face, parent: s.parent }); draw(); setMessage(""); }
        g.addEventListener("pointerenter", show); g.addEventListener("pointerleave", hide);
        g.addEventListener("focus", show); g.addEventListener("blur", hide);
        g.addEventListener("click", add); g.addEventListener("keydown", add);
        board.appendChild(g);
      });
      var need = puzzle.full.faces.length, have = puzzle.pieces.length;
      countLine.textContent = "Faces in your net: " + have + (have === need ? " (" + aName(NAMES[puzzle.shape]) + " needs " + need + ")" : " of " + need);
      undoBtn.disabled = clearBtn.disabled = have < 2;
    }

    function fold() {
      var result = check(puzzle), solid = piecesSolid(puzzle, puzzle.pieces), look = null;
      result.dupes.forEach(function (i) { solid.faces[i].bad = true; if (!look) look = solid.faces[i].n.slice(); });
      if (!look && result.missing.length) look = puzzle.full.faces[result.missing[0]].n.slice();
      board.parentNode.hidden = true; foldStage.hidden = false;
      foldBtn.hidden = undoBtn.hidden = clearBtn.hidden = true; backBtn.hidden = false;
      if (!viewer) viewer = Solid3D.create(foldStage, solid, { name: "Your net, folding up", idleSpin: false });
      else viewer.setShape(solid, "Your net, folding up");
      viewer.showFlat();
      setTimeout(function () { viewer.unfold(0, look); }, 350);
      var name = NAMES[puzzle.shape];
      if (result.ok) {
        if (!scored) levels.mastery.result(!failed);
        scored = true;
        solved = true;
        setMessage("It folds into a closed " + name + "! Every face has its own spot. Drag to turn it." + (failed ? "" : " First try!"), "good");
        nextBtn.hidden = false; backBtn.textContent = "Try a different net";
        nextBtn.focus();
        return;
      }
      failed = true;
      var bits = [];
      if (result.dupes.length) bits.push("two faces land in the same spot (red)");
      if (result.missing.length) bits.push(result.missing.length === 1 ? "there is a hole where one face is missing" : "there are holes where " + result.missing.length + " faces are missing");
      setMessage("Not quite: " + bits.join(", and ") + ". " + aName(name, true) + " needs " + result.need + " faces, each in its own spot. Drag to look, then go back and fix your net.", "bad");
      backBtn.textContent = "Back to building";
      backBtn.focus();
    }

    function backToBuild() {
      board.parentNode.hidden = false; foldStage.hidden = true;
      foldBtn.hidden = undoBtn.hidden = clearBtn.hidden = false; backBtn.hidden = true; nextBtn.hidden = true;
      if (solved) { solved = false; puzzle.pieces = puzzle.pieces.slice(0, 1); setMessage("Can you find a different net that works?"); }
      draw();
    }

    newShape();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { spots: openSpots(puzzle), pieces: puzzle.pieces }; };
    return function () { if (viewer) viewer.destroy(); };
  }

  PuzzleLab.registerGame({
    id: "build-the-net",
    settingsKey: "buildTheNet",
    defaultLevel: "easy",
    title: "Build the Net",
    tagline: "Make a net that folds into the shape",
    description: "Build your own net for a cube, prism or pyramid one face at a time, then fold it up to see if it closes with no gaps or overlaps.",
    accent: 1,
    mount: mount
  });

  window.BuildTheNet = { newPuzzle: newPuzzle, openSpots: openSpots, check: check };
})();

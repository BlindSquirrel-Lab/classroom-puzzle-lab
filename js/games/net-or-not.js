// Net or Not?: look at a flat pattern and decide if it folds up into the solid.
// Then watch it fold. A real net closes up. A broken one leaves a hole, or two
// faces land in the same spot (they turn red). Once answered, each face shows its letter,
// so students can see which letter is missing or doubled.
//
// Nets are made by unfolding the real solid along a random set of edges, so students
// see many different correct nets. Broken ones have a face missing, an extra face, or
// a face moved to an edge where it lands on top of another face.
//   Easy      - cubes; broken nets have too few or too many squares.
//   Medium    - cubes; every pattern has 6 squares, so students must picture the fold.
//   Challenge - rectangular, triangular, pentagonal, hexagonal and octagonal prisms;
//               square, rectangular, triangular, pentagonal and hexagonal pyramids.
// A round is 6 patterns; 5 right wins the round.
(function () {
  var el = PuzzleLab.el;
  var ROUND = 6, WIN = 5;
  var NAMES = { cube: "cube", rectangularPrism: "rectangular prism", triangularPrism: "triangular prism", squarePyramid: "square pyramid", triangularPyramid: "triangular pyramid",
    pentagonalPrism: "pentagonal prism", hexagonalPrism: "hexagonal prism", octagonalPrism: "octagonal prism", rectangularPyramid: "rectangular pyramid", pentagonalPyramid: "pentagonal pyramid", hexagonalPyramid: "hexagonal pyramid" };
  var FACES = { cube: 6, rectangularPrism: 6, triangularPrism: 5, squarePyramid: 5, triangularPyramid: 4,
    pentagonalPrism: 7, hexagonalPrism: 8, octagonalPrism: 10, rectangularPyramid: 5, pentagonalPyramid: 6, hexagonalPyramid: 7 };
  var CHALLENGE = ["rectangularPrism", "triangularPrism", "pentagonalPrism", "hexagonalPrism", "octagonalPrism",
    "squarePyramid", "rectangularPyramid", "triangularPyramid", "pentagonalPyramid", "hexagonalPyramid"];

  function aName(n) { return (/^[aeiou]/.test(n) ? "an " : "a ") + n; } // "an octagonal prism"
  function shares(a, b) { return a.v.filter(function (k) { return b.v.indexOf(k) !== -1; }).length >= 2; }

  // A random way to cut the solid open: each face unfolds from a neighbor already in the net.
  function randomTree(solid) {
    var F = solid.faces, parent = F.map(function () { return -2; }), done = [solid.root];
    parent[solid.root] = -1;
    while (done.length < F.length) {
      var options = [];
      done.forEach(function (i) { F.forEach(function (f, j) { if (parent[j] === -2 && shares(F[i], f)) options.push([i, j]); }); });
      var pick = PuzzleLab.pick(options);
      parent[pick[1]] = pick[0]; done.push(pick[1]);
    }
    return parent;
  }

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
  function flatOk(solid) {
    var polys = Solid3D.flatten(solid);
    for (var i = 0; i < polys.length; i++) for (var j = i + 1; j < polys.length; j++) if (overlap(polys[i], polys[j])) return false;
    return true;
  }

  // kind: "net" (it folds), "missing", "extra", or "moved" (a face is missing AND another is doubled).
  function makePattern(shapeKey, kind) {
    for (var tries = 0; tries < 60; tries++) {
      var solid = Solid3D.shapes[shapeKey]();
      solid.faces.forEach(function (f) { f.tag = f.label; delete f.label; f.color = f.kind === "base" && shapeKey !== "cube" ? 1 : 0; });
      var parent = randomTree(solid), F = solid.faces;
      var leaves = F.map(function (f, i) { return i; }).filter(function (i) { return i !== solid.root && parent.indexOf(i) === -1; });
      var remove = -1, look = null, gone = null, twice = null;
      if (kind === "missing" || kind === "moved") { remove = PuzzleLab.pick(leaves); look = F[remove].n.slice(); gone = F[remove].tag; }
      if (kind === "extra" || kind === "moved") {
        // Copy a face (k) and hang the copy from a neighbor (j) of k that k doesn't hang from.
        var choices = [];
        F.forEach(function (fk, k) { if (k === remove) return; F.forEach(function (fj, j) { if (j !== k && j !== remove && parent[k] !== j && shares(fk, fj)) choices.push([k, j]); }); });
        if (!choices.length) continue;
        var c = PuzzleLab.pick(choices);
        F.push({ v: F[c[0]].v.slice(), kind: F[c[0]].kind, color: F[c[0]].color, tag: F[c[0]].tag, bad: true });
        twice = F[c[0]].tag;
        F[c[0]].bad = true; look = F[c[0]].n.slice();
        parent.push(c[1]);
      }
      if (remove >= 0) {
        F.splice(remove, 1); parent.splice(remove, 1);
        parent = parent.map(function (p) { return p > remove ? p - 1 : p; });
        if (solid.root > remove) solid.root--;
      }
      solid.parent = parent;
      Solid3D.rebuild(solid);
      if (!flatOk(solid)) continue; // the flat pattern would overlap itself: try another
      return { solid: solid, kind: kind, shape: shapeKey, faces: F.length, look: look, gone: gone, twice: twice };
    }
    return makePattern(shapeKey, "net");
  }

  function makeRound(level) {
    var list = [];
    for (var i = 0; i < ROUND; i++) {
      var shape = level === "challenge" ? PuzzleLab.pick(CHALLENGE) : "cube";
      var kind = i < ROUND / 2 ? "net" : level === "easy" ? PuzzleLab.pick(["missing", "extra"]) : level === "medium" ? "moved" : PuzzleLab.pick(["missing", "extra", "moved", "moved"]);
      list.push({ shape: shape, kind: kind });
    }
    return PuzzleLab.shuffle(list);
  }

  function reason(p) {
    var name = NAMES[p.shape], need = FACES[p.shape];
    if (p.kind === "net") return "It folds into a closed " + name + ". Every face has its own spot.";
    if (p.kind === "missing") return "It has " + p.faces + " faces, but " + aName(name) + " needs " + need + ". Folded up, it leaves a hole where face " + p.gone + " should be.";
    if (p.kind === "extra") return "It has " + p.faces + " faces, but " + aName(name) + " needs " + need + ". Two faces, both " + p.twice + ", land in the same spot (red).";
    return "It has the right number of faces, but there are two " + p.twice + " faces and they land in the same spot (red). There is no face " + p.gone + ", so that side has a hole. Drag to find it.";
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, round, index, right, p, answered;
    root.appendChild(el("p", { class: "how-to", text: "Look at the flat pattern. Will it fold up into the shape? Decide, then watch it fold. Drag to turn it." }));
    var levels = PuzzleLab.levelPicker("net-or-not", levelInfo, function (lv) { if (index > 0 && index < ROUND) levels.mastery.result(false); level = lv; newRound(); });
    root.appendChild(levels);

    var progress = el("p", { class: "nn-progress", "aria-live": "polite" });
    var question = el("h2", { class: "nn-question" });
    var stage = el("div", { class: "nn-stage" });
    var yesBtn = el("button", { type: "button", class: "btn btn-primary nn-yes", onclick: function () { answer(true); } });
    var noBtn = el("button", { type: "button", class: "btn nn-no", text: "No, it won't", onclick: function () { answer(false); } });
    var foldBtn = el("button", { type: "button", class: "btn", text: "Fold it", hidden: true, onclick: function () { viewer.unfold(viewer.isOpen() > 0.5 ? 0 : 1, p.look); } });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary", text: "Next pattern", hidden: true, onclick: next });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    root.appendChild(el("div", { class: "nn-main" }, [progress, question, stage,
      el("div", { class: "button-row" }, [yesBtn, noBtn, foldBtn, nextBtn]), message]));
    var viewer = null;
    function onOpen(s) { foldBtn.textContent = s > 0.5 ? "Fold it" : "Unfold it"; }

    function newRound() { round = makeRound(level); index = 0; right = 0; show(); }
    function show() {
      p = makePattern(round[index].shape, round[index].kind); answered = false;
      var name = NAMES[p.shape];
      question.textContent = "Will this fold into " + aName(name) + "?";
      yesBtn.textContent = "Yes, it folds";
      if (!viewer) viewer = Solid3D.create(stage, p.solid, { name: "A flat pattern", onOpen: onOpen, idleSpin: false });
      else viewer.setShape(p.solid, "A flat pattern");
      viewer.showFlat();
      yesBtn.hidden = noBtn.hidden = false; foldBtn.hidden = nextBtn.hidden = true;
      progress.textContent = "Pattern " + (index + 1) + " of " + ROUND + " · Right so far: " + right;
      setMessage("");
      yesBtn.focus();
    }
    function setMessage(t, kind) { message.textContent = t; message.className = "message" + (kind ? " " + kind : ""); }
    function answer(says) {
      if (answered) return;
      answered = true;
      var ok = says === (p.kind === "net");
      if (ok) right++;
      setMessage((ok ? "Right! " : "Not quite. ") + reason(p), ok ? "good" : "bad");
      yesBtn.hidden = noBtn.hidden = true; foldBtn.hidden = nextBtn.hidden = false;
      nextBtn.textContent = index + 1 < ROUND ? "Next pattern" : "See my score";
      progress.textContent = "Pattern " + (index + 1) + " of " + ROUND + " · Right so far: " + right;
      p.solid.faces.forEach(function (f) { f.label = f.tag; }); // now show each face's letter
      viewer.unfold(0, p.look);
      nextBtn.focus();
    }
    function next() {
      if (index >= ROUND) return newRound();
      index++;
      if (index < ROUND) return show();
      var won = right >= WIN;
      levels.mastery.result(won);
      setMessage("You got " + right + " of " + ROUND + " right. " + (won ? "Great eye for nets!" : "Watch the folds closely, and try another round."), won ? "good" : "");
      question.textContent = "Round over";
      yesBtn.hidden = noBtn.hidden = foldBtn.hidden = true;
      nextBtn.textContent = "New round";
    }

    newRound();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { kind: p.kind }; };
    return function () { if (viewer) viewer.destroy(); };
  }

  PuzzleLab.registerGame({
    id: "net-or-not",
    settingsKey: "netOrNot",
    defaultLevel: "easy",
    title: "Net or Not?",
    tagline: "Will this pattern fold into the shape?",
    description: "Look at a flat pattern and decide if it folds up into a cube, prism or pyramid. Then watch it fold to check.",
    accent: 4,
    mount: mount
  });

  window.NetOrNot = { makePattern: makePattern, makeRound: makeRound, overlap: overlap };
})();

// Shape Detective: read the riddle clues and find the mystery 3D shape in the lineup.
// Every clue fits only one shape, all by itself. The first clue is the hardest for the
// level; "Another clue" gives an easier one. A wrong guess crosses that shape off and
// says which clue it breaks.
//   Easy      - face shapes, bases, points, and real-world look-alikes
//   Medium    - counts of faces, edges and vertices first, then Easy clues
//   Challenge - nets, sums and comparisons first (flat-faced solids), then easier clues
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
  function flatSolid(s) { return s.kind !== "curved"; }
  function sum(s) { return flatSolid(s) ? s.faces + s.edges + s.verts : -1; }
  function is(key) { return function (s) { return s === SHAPES[key]; }; }
  function count(field, n) { return function (s) { return flatSolid(s) && s[field] === n; }; }

  // Every clue fits exactly ONE shape in the lineup, all by itself (checked when the page
  // loads). More clues are just more ways to see the same answer.
  // Each: [level, clue, test]. Hardest clues are Challenge, then Medium, then Easy.
  var CLUES = {
    cube: [
      ["easy", "All 6 of my faces are squares.", function (s) { return flatSolid(s) && s.faces === 6 && s.shapes.join() === "square"; }],
      ["easy", "I am a box where every face is the very same square.", is("cube")],
      ["easy", "I am shaped like a number cube (a game die).", is("cube")],
      ["medium", "I have 12 edges, and every edge is the same length.", is("cube")],
      ["medium", "I have 6 faces, and all of them are the same size.", is("cube")],
      ["challenge", "My net is 6 squares.", function (s) { return s.net === "6 squares"; }],
      ["challenge", "I am a prism, and my base is the same shape and size as every other face.", is("cube")]
    ],
    rectangularPrism: [
      ["easy", "All my faces are rectangles, but they are not all the same size.", is("rectangularPrism")],
      ["easy", "I am shaped like a cereal box.", is("rectangularPrism")],
      ["medium", "I have 6 faces that come in 3 matching pairs, and not all the pairs match.", is("rectangularPrism")],
      ["medium", "I have 8 vertices, but my edges are not all the same length.", function (s) { return count("verts", 8)(s) && s !== SHAPES.cube; }],
      ["challenge", "My net is 6 rectangles in 3 matching pairs.", function (s) { return s.net === "6 rectangles in 3 matching pairs"; }],
      ["challenge", "I have 12 edges in 3 groups of 4: one group for my length, one for my width, one for my height.", is("rectangularPrism")]
    ],
    triangularPrism: [
      ["easy", "My 2 bases are triangles, joined by 3 rectangles.", is("triangularPrism")],
      ["easy", "I am shaped like a camping tent.", is("triangularPrism")],
      ["medium", "I have 9 edges.", count("edges", 9)],
      ["medium", "I have 5 faces: 2 triangles and 3 rectangles.", is("triangularPrism")],
      ["challenge", "I have 5 faces and 6 vertices.", function (s) { return count("faces", 5)(s) && s.verts === 6; }],
      ["challenge", "My faces, edges and vertices add up to 20.", function (s) { return sum(s) === 20; }]
    ],
    hexagonalPrism: [
      ["easy", "My 2 bases are hexagons (6-sided shapes).", function (s) { return s.base === "hexagon"; }],
      ["easy", "I am shaped like an unsharpened pencil.", is("hexagonalPrism")],
      ["medium", "I have 8 faces.", count("faces", 8)],
      ["medium", "I have 18 edges.", count("edges", 18)],
      ["medium", "I have 12 vertices.", count("verts", 12)],
      ["challenge", "I have 6 more edges than vertices.", function (s) { return flatSolid(s) && s.edges - s.verts === 6; }],
      ["challenge", "My faces, edges and vertices add up to 38.", function (s) { return sum(s) === 38; }]
    ],
    squarePyramid: [
      ["easy", "My base is a square, and my 4 triangle sides meet at a point.", is("squarePyramid")],
      ["easy", "I am shaped like the Great Pyramids of Egypt.", is("squarePyramid")],
      ["medium", "I have 8 edges.", count("edges", 8)],
      ["medium", "I have 5 faces and 5 vertices.", function (s) { return count("faces", 5)(s) && s.verts === 5; }],
      ["challenge", "My net is 1 square and 4 triangles.", function (s) { return s.net === "1 square and 4 triangles"; }],
      ["challenge", "My faces, edges and vertices add up to 18.", function (s) { return sum(s) === 18; }]
    ],
    triangularPyramid: [
      ["easy", "All 4 of my faces are triangles.", function (s) { return flatSolid(s) && s.shapes.join() === "triangle"; }],
      ["easy", "I am shaped like a 4-sided game die.", is("triangularPyramid")],
      ["medium", "I have 4 faces.", count("faces", 4)],
      ["medium", "I have 6 edges.", count("edges", 6)],
      ["medium", "I have 4 vertices.", count("verts", 4)],
      ["challenge", "I have the fewest faces that any solid with only flat faces can have.", is("triangularPyramid")],
      ["challenge", "My faces, edges and vertices add up to 14.", function (s) { return sum(s) === 14; }]
    ],
    pentagonalPyramid: [
      ["easy", "My base is a pentagon (5 sides), and my triangle sides meet at a point.", function (s) { return s.base === "pentagon"; }],
      ["easy", "I have 1 pentagon face and 5 triangle faces.", function (s) { return s.net === "1 pentagon and 5 triangles"; }],
      ["medium", "I have 10 edges.", count("edges", 10)],
      ["medium", "I have 6 faces and 6 vertices.", function (s) { return count("faces", 6)(s) && s.verts === 6; }],
      ["challenge", "My net is 1 pentagon and 5 triangles.", function (s) { return s.net === "1 pentagon and 5 triangles"; }],
      ["challenge", "My faces, edges and vertices add up to 22.", function (s) { return sum(s) === 22; }]
    ],
    cylinder: [
      ["easy", "I have 2 flat circles for bases and a curved side.", is("cylinder")],
      ["easy", "I am shaped like a soup can.", is("cylinder")],
      ["medium", "I can roll, and I have exactly 2 flat faces.", function (s) { return s.rolls && s.flat === 2; }],
      ["medium", "My net is 2 circles and 1 rectangle.", function (s) { return s.net === "2 circles and 1 rectangle"; }]
    ],
    cone: [
      ["easy", "I have 1 circle for a base, and my curved side comes to a point.", is("cone")],
      ["easy", "I am shaped like an ice cream cone.", is("cone")],
      ["medium", "I can roll, and I have exactly 1 flat face.", function (s) { return s.rolls && s.flat === 1; }],
      ["medium", "My net is 1 circle and 1 fan shape.", function (s) { return s.net === "1 circle and 1 fan shape"; }]
    ],
    sphere: [
      ["easy", "I am perfectly round, like a ball.", is("sphere")],
      ["easy", "I have no flat faces at all.", function (s) { return s.flat === 0; }],
      ["medium", "I have no faces, no edges and no vertices.", function (s) { return s.flat === 0; }],
      ["medium", "Every point on my outside is the same distance from my center.", is("sphere")]
    ]
  };
  var RANK = { challenge: 0, medium: 1, easy: 2 };

  // The clues for a case: the level's own clues first, then easier ones as extra help.
  function makeCase(key, level) {
    var mine = CLUES[key].filter(function (c) { return RANK[c[0]] >= RANK[level]; });
    var clues = [];
    ["challenge", "medium", "easy"].forEach(function (lv) {
      if (RANK[lv] < RANK[level]) return;
      // Within a level, real-world look-alikes ("I am shaped like…") come last: they give it away.
      var group = PuzzleLab.shuffle(mine.filter(function (c) { return c[0] === lv; }));
      group.sort(function (x, y) { return /shaped like/.test(x[1]) - /shaped like/.test(y[1]); });
      group.forEach(function (c) { clues.push({ text: c[1], test: c[2] }); });
    });
    return { key: key, shape: SHAPES[key], clues: clues };
  }

  // Check: each clue fits its own shape and no other.
  function badClues() {
    var bad = [];
    Object.keys(CLUES).forEach(function (k) {
      CLUES[k].forEach(function (c) {
        var fits = ORDER.filter(function (j) { return c[2](SHAPES[j]); });
        if (fits.length !== 1 || fits[0] !== k) bad.push(k + ": " + c[1] + " (fits " + fits.join(", ") + ")");
      });
    });
    return bad;
  }
  if (badClues().length) console.warn("Shape Detective: clues that fit more than one shape", badClues());

  function makeRound(level) {
    return PuzzleLab.shuffle(TARGETS[level] || ORDER).slice(0, ROUND).map(function (k) { return makeCase(k, level); });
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
      reveal();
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
        setMessage("", "good sd-correct");
        message.appendChild(el("strong", { class: "sd-correct-head", text: "✓ Correct! Case closed!" }));
        message.appendChild(el("span", { text: "It's the " + s.name + "." + facts + (missed ? "" : " First guess!") }));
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
      else setMessage("Not the " + s.name + ". Read the clue again.", "bad");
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

  window.ShapeDetective = { makeCase: makeCase, makeRound: makeRound, badClues: badClues, CLUES: CLUES, SHAPES: SHAPES };
})();

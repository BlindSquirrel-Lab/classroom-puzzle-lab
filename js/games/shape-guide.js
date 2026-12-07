// 3D Shape Field Guide: a reference page, not a timed game.
// Pick a shape, spin it by dragging (or with the arrow keys), and unfold it into its net.
// Each card lists faces, edges and vertices, the base, how to spot it,
// real-world examples, and how to find its surface area.
(function () {
  var el = PuzzleLab.el;

  // Counts for flat-faced solids are checked against the 3D model when the page opens.
  var SHAPES = [
    { id: "cube", group: "Prisms", name: "Cube", make: "cube", kind: "Prism",
      faces: 6, edges: 12, vertices: 8,
      faceList: [["A–F", "6 squares, all the same size"]],
      base: "Any face can be the base. All 6 faces are the same square.",
      spot: "A box where every edge is the same length.",
      examples: "a number cube (die), a sugar cube, an ice cube",
      area: "All 6 faces match, so SA = 6 × s × s (written 6s²). For s = 8 in: 6 × 64 = 384 in²." },
    { id: "rectangular-prism", group: "Prisms", name: "Rectangular prism", make: "rectangularPrism", kind: "Prism",
      faces: 6, edges: 12, vertices: 8,
      faceList: [["A–D", "4 rectangles around the sides"], ["E, F", "2 rectangles: the top and bottom bases"]],
      base: "2 rectangles across from each other, the same size.",
      spot: "A box shape. Faces come in 3 matching pairs: top and bottom, front and back, left and right.",
      examples: "a cereal box, a shoe box, a brick",
      area: "Find the area of each rectangle (A = b × h) and add all 6. Tip: the faces come in matching pairs." },
    { id: "triangular-prism", group: "Prisms", name: "Triangular prism", make: "triangularPrism", kind: "Prism",
      faces: 5, edges: 9, vertices: 6,
      faceList: [["A–C", "3 rectangles (the lateral faces)"], ["D, E", "2 triangles: the bases"]],
      base: "2 triangles at the ends, the same size and facing each other.",
      spot: "It is named for its triangle bases, even when it lies on a rectangle like a tent.",
      examples: "a tent, a wedge doorstop, a slice of a block of cheese",
      area: "2 triangles (A = ½ × b × h each) + 3 rectangles (A = b × h each). The 3 rectangles can be different sizes." },
    { id: "hexagonal-prism", group: "Prisms", name: "Hexagonal prism", make: "hexagonalPrism", kind: "Prism",
      faces: 8, edges: 18, vertices: 12,
      faceList: [["A–F", "6 rectangles around the sides"], ["G, H", "2 hexagons: the bases"]],
      base: "2 hexagons (6-sided shapes), the same size, on the top and bottom.",
      spot: "A prism is named by its base. Hexagon bases make a hexagonal prism.",
      examples: "an unsharpened pencil, a metal nut, a honeycomb cell",
      area: "Add the 6 rectangles and the 2 hexagons." },
    { id: "square-pyramid", group: "Pyramids", name: "Square pyramid", make: "squarePyramid", kind: "Pyramid",
      faces: 5, edges: 8, vertices: 5,
      faceList: [["A–D", "4 triangles that meet at the top point (apex)"], ["E", "1 square: the base"]],
      base: "1 square on the bottom.",
      spot: "One square base and triangle sides that meet at one point.",
      examples: "the Great Pyramids of Egypt, some roofs",
      area: "Base (b × b) + 4 triangles (½ × b × slant height). Use the slant height, the height up the middle of a triangle face, not the height of the pyramid." },
    { id: "triangular-pyramid", group: "Pyramids", name: "Triangular pyramid", make: "triangularPyramid", kind: "Pyramid",
      faces: 4, edges: 6, vertices: 4,
      faceList: [["A–C", "3 triangles that meet at the apex"], ["D", "1 triangle: the base"]],
      base: "1 triangle. Every face is a triangle, so any face can be the base.",
      spot: "The fewest faces any flat-faced solid can have: just 4 triangles. Also called a tetrahedron.",
      examples: "a 4-sided die, some tea bags",
      area: "Base triangle (½ × b × h) + 3 side triangles (½ × b × slant height). If the base is equilateral, the 3 side triangles match." },
    { id: "pentagonal-pyramid", group: "Pyramids", name: "Pentagonal pyramid", make: "pentagonalPyramid", kind: "Pyramid",
      faces: 6, edges: 10, vertices: 6,
      faceList: [["A–E", "5 triangles that meet at the apex"], ["F", "1 pentagon: the base"]],
      base: "1 pentagon (5-sided shape).",
      spot: "A pyramid is named by its base. A pentagon base makes a pentagonal pyramid.",
      examples: "the roof of some towers and gazebos",
      area: "Add the pentagon base and the 5 triangles." },
    { id: "cylinder", group: "Curved solids", name: "Cylinder", make: "cylinder", kind: "Curved solid",
      curved: { flat: 2, curvedSurfaces: 1, edges: 2, vertices: 0 },
      faceList: [["", "2 circles (the bases) and 1 curved surface"]],
      base: "2 circles, the same size, on the top and bottom.",
      spot: "Like a prism with circle bases. It is not a prism, because its side is curved.",
      examples: "a soup can, a battery, a drinking straw",
      area: "Unroll it: the curved side opens into a rectangle. Its net is 1 rectangle and 2 circles." },
    { id: "cone", group: "Curved solids", name: "Cone", make: "cone", kind: "Curved solid",
      curved: { flat: 1, curvedSurfaces: 1, edges: 1, vertices: 1 },
      faceList: [["", "1 circle (the base) and 1 curved surface"]],
      base: "1 circle.",
      spot: "Like a pyramid with a circle base. Its curved side comes to one point.",
      examples: "an ice cream cone, a party hat, a traffic cone",
      area: "Unroll it: the curved side opens into a fan shape. Its net is 1 circle and 1 fan." },
    { id: "sphere", group: "Curved solids", name: "Sphere", make: "sphere", kind: "Curved solid",
      curved: { flat: 0, curvedSurfaces: 1, edges: 0, vertices: 0 },
      faceList: [["", "1 curved surface and no flat faces"]],
      base: "None.",
      spot: "Every point on the outside is the same distance from the center.",
      examples: "a ball, a globe, a marble",
      area: "A sphere has no net. It cannot be opened out flat without stretching or tearing, like an orange peel.",
      noNet: true }
  ];

  var WORDS = [
    ["Face", "a flat surface of a solid"],
    ["Edge", "a line where two faces meet"],
    ["Vertex", "a corner, where edges meet (more than one: vertices)"],
    ["Base", "the face a solid is named for"],
    ["Lateral faces", "the faces that are not bases (the sides)"],
    ["Apex", "the top point of a pyramid or cone"],
    ["Net", "a flat pattern that folds up into a solid"],
    ["Slant height", "the height of a pyramid's triangle face, measured up its middle"],
    ["Surface area", "the total area of all the faces, in square units (in², cm², ft²)"]
  ];

  function mount(root) {
    root.appendChild(el("p", { class: "how-to", text: "Pick a shape. Drag it to spin it, like you are holding it in your hand. Press Unfold to open it into its net." }));

    var picker = el("div", { class: "sg-picker", role: "group", "aria-label": "Pick a shape" });
    var buttons = {};
    ["Prisms", "Pyramids", "Curved solids"].forEach(function (g) {
      var row = el("div", { class: "sg-row" });
      SHAPES.filter(function (s) { return s.group === g; }).forEach(function (s) {
        buttons[s.id] = el("button", { type: "button", class: "btn sg-pick", "aria-pressed": "false", text: s.name, onclick: function () { show(s); } });
        row.appendChild(buttons[s.id]);
      });
      picker.appendChild(el("div", { class: "sg-group" }, [el("span", { class: "sg-group-name", text: g }), row]));
    });
    root.appendChild(picker);

    var stage = el("div", { class: "sg-stage" });
    var slider = el("input", { type: "range", min: 0, max: 100, value: 0, id: "sg-open", class: "sg-slider" });
    var unfoldBtn = el("button", { type: "button", class: "btn btn-primary", text: "Unfold" });
    var xrayBox = el("input", { type: "checkbox", id: "sg-xray" });
    var resetBtn = el("button", { type: "button", class: "btn", text: "Reset view" });
    var openRow = el("div", { class: "sg-open-row" }, [
      el("label", { for: "sg-open", class: "sg-open-label", text: "Folded" }), slider, el("span", { class: "sg-open-label", text: "Net" })
    ]);
    var controls = el("div", { class: "sg-controls" }, [
      unfoldBtn, resetBtn,
      el("label", { class: "sg-check", for: "sg-xray" }, [xrayBox, " See-through"])
    ]);
    var hint = el("p", { class: "sg-hint", text: "Drag to spin · arrow keys work too" });
    var viewerBox = el("div", { class: "sg-viewer" }, [stage, hint, openRow, controls]);
    var card = el("section", { class: "sg-card", "aria-live": "polite" });
    root.appendChild(el("div", { class: "sg-main" }, [viewerBox, card]));

    root.appendChild(el("div", { class: "sg-compare" }, [
      el("section", { class: "sg-box" }, [
        el("h2", { text: "Prism" }),
        el("p", { text: "2 bases that are the same shape and size, across from each other. The other faces are rectangles." }),
        el("p", { text: "Named by its base: triangle bases make a triangular prism." })
      ]),
      el("section", { class: "sg-box" }, [
        el("h2", { text: "Pyramid" }),
        el("p", { text: "1 base. The other faces are triangles that meet at one point, the apex." }),
        el("p", { text: "Named by its base: a square base makes a square pyramid." })
      ])
    ]));
    var words = el("dl", { class: "sg-words" });
    WORDS.forEach(function (w) { words.appendChild(el("dt", { text: w[0] })); words.appendChild(el("dd", { text: w[1] })); });
    root.appendChild(el("section", { class: "sg-box sg-words-box" }, [el("h2", { text: "Words to know" }), words]));

    var current = SHAPES[0], viewer = null;
    function onOpen(s) {
      slider.value = Math.round(s * 100);
      unfoldBtn.textContent = s > 0.5 ? "Fold up" : "Unfold";
    }
    function show(shape) {
      current = shape;
      Object.keys(buttons).forEach(function (k) { buttons[k].setAttribute("aria-pressed", k === shape.id ? "true" : "false"); });
      var solid = Solid3D.shapes[shape.make]();
      if (!viewer) viewer = Solid3D.create(stage, solid, { name: shape.name, onOpen: onOpen });
      else viewer.setShape(solid, shape.name);
      onOpen(0);
      slider.disabled = unfoldBtn.disabled = !!shape.noNet;
      drawCard(shape, solid);
    }
    unfoldBtn.addEventListener("click", function () { viewer.unfold(viewer.isOpen() > 0.5 ? 0 : 1); });
    slider.addEventListener("input", function () { var s = slider.value / 100; viewer.setOpen(s); onOpen(s); });
    resetBtn.addEventListener("click", function () { viewer.setOpen(0); onOpen(0); viewer.reset(); });
    xrayBox.addEventListener("change", function () { viewer.xray(xrayBox.checked); });

    function tile(n, label) { return el("div", { class: "sg-tile" }, [el("span", { class: "sg-tile-num", text: String(n) }), el("span", { class: "sg-tile-label", text: label })]); }
    function drawCard(s, solid) {
      card.innerHTML = "";
      card.appendChild(el("div", { class: "sg-card-head" }, [el("h2", { text: s.name }), el("span", { class: "sg-kind", text: s.kind })]));
      var tiles = s.curved
        ? [tile(s.curved.flat, s.curved.flat === 1 ? "flat face" : "flat faces"), tile(s.curved.curvedSurfaces, "curved surface"), tile(s.curved.edges, s.curved.edges === 1 ? "edge" : "edges"), tile(s.curved.vertices, s.curved.vertices === 1 ? "vertex" : "vertices")]
        : [tile(s.faces, "faces"), tile(s.edges, "edges"), tile(s.vertices, "vertices")];
      card.appendChild(el("div", { class: "sg-tiles" }, tiles));
      var list = el("ul", { class: "sg-faces" });
      s.faceList.forEach(function (f) {
        var chips = el("span", { class: "sg-chips", "aria-hidden": "true" });
        if (f[0]) {
          var a = f[0].charCodeAt(0) - 65, b = f[0].charCodeAt(f[0].length - 1) - 65;
          for (var i = a; i <= b; i++) chips.appendChild(el("span", { class: "sg-chip", style: "background:" + Solid3D.faceColor(i, 66), text: String.fromCharCode(65 + i) }));
        }
        list.appendChild(el("li", {}, [chips, el("span", { text: (f[0] ? f[0] + ": " : "") + f[1] })]));
      });
      card.appendChild(list);
      [["Base", s.base], ["How to spot it", s.spot], ["Real-world examples", s.examples], ["Surface area", s.area]].forEach(function (r) {
        card.appendChild(el("p", { class: "sg-fact" }, [el("strong", { text: r[0] + ": " }), r[1]]));
      });
      if (!s.curved) card.appendChild(el("p", { class: "sg-pattern", text: "Pattern: faces + vertices − edges = " + s.faces + " + " + s.vertices + " − " + s.edges + " = " + (s.faces + s.vertices - s.edges) + ". It is 2 for every solid with flat faces!" }));
    }

    show(current);
    return function () { if (viewer) viewer.destroy(); };
  }

  // Check the written counts against the 3D models (shows up in the browser console if a number is wrong).
  SHAPES.forEach(function (s) {
    if (s.curved) return;
    var c = Solid3D.counts(Solid3D.shapes[s.make]());
    if (c.faces !== s.faces || c.edges !== s.edges || c.vertices !== s.vertices) console.warn("Shape Field Guide: counts do not match the model for " + s.name, c);
  });

  PuzzleLab.registerGame({
    id: "shape-guide",
    title: "3D Shape Field Guide",
    tagline: "Spin and unfold 3D shapes",
    description: "Spin 3D shapes like you are holding them, unfold them into nets, and learn their faces, edges and vertices.",
    accent: 2,
    mount: mount
  });

  window.ShapeGuide = { SHAPES: SHAPES };
})();

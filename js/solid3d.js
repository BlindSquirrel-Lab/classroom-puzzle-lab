// Solid3D: draws a 3D solid that students can spin with a finger or mouse,
// like holding the real thing, and unfold into its net.
// Used by the 3D Shape Field Guide and the surface area and net puzzles.
//
//   var view = Solid3D.create(holder, Solid3D.shapes.cube());
//   view.unfold(1)   // open it flat into a net (animated); view.unfold(0) folds it back up
//   view.setShape(Solid3D.shapes.squarePyramid())
//
// A solid is a list of corners (x, y, z, with y pointing up) and flat faces.
// Curved solids are made of many thin faces drawn smoothly.
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }

  // ---------- Small vector and rotation helpers ----------
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function scale(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function unit(a) { var l = len(a) || 1; return scale(a, 1 / l); }
  function mul(A, B) { // 3x3 matrices as arrays of rows
    var C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) C[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j];
    return C;
  }
  function apply(M, v) { return [dot(M[0], v), dot(M[1], v), dot(M[2], v)]; }
  var I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // Turn by angle t around the unit direction u (Rodrigues' formula).
  function rot(u, t) {
    var c = Math.cos(t), s = Math.sin(t), C = 1 - c, x = u[0], y = u[1], z = u[2];
    return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
            [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
            [z * x * C - y * s, z * y * C + x * s, c + z * z * C]];
  }
  // Keep a rotation clean after many small turns.
  function tidy(M) {
    var a = unit(M[0]), b = unit(sub(M[1], scale(a, dot(a, M[1])))), c = cross(a, b);
    return [a, b, c];
  }
  // A move: p -> R p + t
  function moveThen(A, B) { return { R: mul(A.R, B.R), t: add(apply(A.R, B.t), A.t) }; } // B first, then A
  function hinge(a, u, angle) { var R = rot(u, angle); return { R: R, t: sub(a, apply(R, a)) }; }
  var STILL = { R: I, t: [0, 0, 0] };

  // ---------- Making solids ----------
  // Works out each face's outward direction and the net: which face each face
  // unfolds from (its parent), the shared edge it swings on, and how far it swings.
  function finish(solid) {
    var V = solid.verts, F = solid.faces;
    var mid = [0, 0, 0];
    V.forEach(function (p) { mid = add(mid, p); });
    mid = scale(mid, 1 / V.length);
    F.forEach(function (f) {
      var c = [0, 0, 0];
      f.v.forEach(function (i) { c = add(c, V[i]); });
      c = scale(c, 1 / f.v.length);
      var n = unit(cross(sub(V[f.v[1]], V[f.v[0]]), sub(V[f.v[2]], V[f.v[0]])));
      if (dot(n, sub(c, mid)) < 0) n = scale(n, -1);
      f.n = n; f.c = c;
    });
    if (solid.root === undefined) return solid; // only the face directions for now
    function shared(a, b) {
      var s = F[a].v.filter(function (i) { return F[b].v.indexOf(i) !== -1; });
      return s.length >= 2 ? s.slice(0, 2) : null;
    }
    var parent = solid.parent;
    if (!parent) { // unfold from the root, nearest faces first
      parent = F.map(function () { return -2; });
      parent[solid.root] = -1;
      var queue = [solid.root];
      while (queue.length) {
        var p = queue.shift();
        for (var i = 0; i < F.length; i++) if (parent[i] === -2 && shared(i, p)) { parent[i] = p; queue.push(i); }
      }
    }
    solid.parent = parent;
    solid.order = [];
    (function visit(p) { for (var i = 0; i < F.length; i++) if (parent[i] === p) { solid.order.push(i); visit(i); } })(-1);
    F.forEach(function (f, i) {
      if (parent[i] < 0) return;
      var e = shared(i, parent[i]), a = V[e[0]], u = unit(sub(V[e[1]], a)), np = F[parent[i]].n;
      f.hinge = { a: a, u: u, angle: Math.atan2(dot(u, cross(f.n, np)), dot(f.n, np)) };
    });
    // Real edges: where two faces meet at an angle (not the seams inside a curved surface).
    var seen = {}, edges = [];
    F.forEach(function (f, fi) {
      f.v.forEach(function (a, k) {
        var b = f.v[(k + 1) % f.v.length], key = Math.min(a, b) + "-" + Math.max(a, b);
        if (seen[key] === undefined) { seen[key] = fi; return; }
        var g = F[seen[key]];
        if (!(f.smooth && g.smooth && dot(f.n, g.n) > 0.5)) edges.push(key);
      });
    });
    solid.edgeCount = edges.length;
    // Closed: every edge joins exactly 2 faces (no hole, no doubled face). Only then can
    // faces turned away from you be skipped when the shape is folded.
    var uses = {};
    F.forEach(function (f) { f.v.forEach(function (a, k) { var b = f.v[(k + 1) % f.v.length], key = Math.min(a, b) + "-" + Math.max(a, b); uses[key] = (uses[key] || 0) + 1; }); });
    solid.closed = Object.keys(uses).every(function (key) { return uses[key] === 2; });
    return solid;
  }

  // A prism: the same base polygon at both ends, joined by rectangles.
  // base: corner points [x, y] of the base; standing: bases on top and bottom,
  // otherwise it lies down with the base facing front and back (like a tent).
  function prism(base, length, standing) {
    var n = base.length, verts = [], faces = [];
    base.forEach(function (p) { verts.push(standing ? [p[0], -length / 2, p[1]] : [p[0], p[1], -length / 2]); });
    base.forEach(function (p) { verts.push(standing ? [p[0], length / 2, p[1]] : [p[0], p[1], length / 2]); });
    for (var i = 0; i < n; i++) { var j = (i + 1) % n; faces.push({ v: [i, j, n + j, n + i], kind: "side" }); }
    faces.push({ v: base.map(function (p, i) { return i; }), kind: "base" });
    faces.push({ v: base.map(function (p, i) { return n + i; }), kind: "base" });
    var solid = { verts: verts, faces: faces };
    finish(solid); // works out which way each face points
    // Unfold from the bottom face: the bottom base when standing, else the side underneath.
    var low = 0;
    faces.forEach(function (f, i) { if (f.n[1] < faces[low].n[1]) low = i; });
    solid.root = low; solid.parent = null;
    return finish(solid);
  }

  function pyramid(base, height) {
    var n = base.length, verts = base.map(function (p) { return [p[0], -height / 3, p[1]]; }), faces = [];
    verts.push([0, height * 2 / 3, 0]);
    for (var i = 0; i < n; i++) faces.push({ v: [i, (i + 1) % n, n], kind: "side" });
    faces.push({ v: base.map(function (p, i) { return i; }), kind: "base" });
    return finish({ verts: verts, faces: faces, root: n });
  }

  function regular(n, r, turn) {
    var pts = [];
    for (var i = 0; i < n; i++) { var a = (turn || 0) + 2 * Math.PI * i / n; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    return pts;
  }

  var SEG = 28, MID = SEG / 2; // thin pieces in a curved surface
  // Which piece a curved side unrolls from: the middle piece from the base (face SEG), the rest from the piece next to them.
  function chain(i) { return i === MID ? SEG : i > MID ? i - 1 : i + 1; }
  function cylinder(r, h) {
    var verts = [], faces = [], parent = [];
    for (var i = 0; i < SEG; i++) { var a = 2 * Math.PI * i / SEG; verts.push([r * Math.cos(a), -h / 2, r * Math.sin(a)]); }
    for (i = 0; i < SEG; i++) { a = 2 * Math.PI * i / SEG; verts.push([r * Math.cos(a), h / 2, r * Math.sin(a)]); }
    // The side unrolls into one rectangle.
    // The middle strip swings from the bottom circle; the strips on each side swing from their neighbor.
    for (i = 0; i < SEG; i++) { var j = (i + 1) % SEG; faces.push({ v: [i, j, SEG + j, SEG + i], kind: "curved", smooth: true }); parent.push(chain(i)); }
    faces.push({ v: seq(0, SEG), kind: "base" }); parent.push(-1);
    faces.push({ v: seq(SEG, SEG), kind: "base" }); parent.push(MID);
    return finish({ verts: verts, faces: faces, parent: parent, root: SEG });
  }

  function cone(r, h) {
    var verts = [], faces = [], parent = [];
    for (var i = 0; i < SEG; i++) { var a = 2 * Math.PI * i / SEG; verts.push([r * Math.cos(a), -h / 3, r * Math.sin(a)]); }
    verts.push([0, h * 2 / 3, 0]);
    // The side unrolls into a fan shape (a sector of a circle).
    for (i = 0; i < SEG; i++) { faces.push({ v: [i, (i + 1) % SEG, SEG], kind: "curved", smooth: true }); parent.push(chain(i)); }
    faces.push({ v: seq(0, SEG), kind: "base" }); parent.push(-1);
    return finish({ verts: verts, faces: faces, parent: parent, root: SEG });
  }

  function sphere(r) {
    var verts = [], faces = [], ROWS = 12, COLS = 24;
    for (var i = 0; i <= ROWS; i++) for (var j = 0; j < COLS; j++) {
      var lat = Math.PI * i / ROWS, lon = 2 * Math.PI * j / COLS;
      verts.push([r * Math.sin(lat) * Math.cos(lon), r * Math.cos(lat), r * Math.sin(lat) * Math.sin(lon)]);
    }
    for (i = 0; i < ROWS; i++) for (j = 0; j < COLS; j++) {
      var a = i * COLS + j, b = i * COLS + (j + 1) % COLS, c = (i + 1) * COLS + (j + 1) % COLS, d = (i + 1) * COLS + j;
      faces.push({ v: i === 0 ? [a, c, d] : i === ROWS - 1 ? [a, b, d] : [a, b, c, d], kind: "curved", smooth: true, band: j % 6 < 3 });
    }
    var s = finish({ verts: verts, faces: faces, root: 0, parent: faces.map(function () { return -1; }) });
    s.noNet = true;
    return s;
  }
  function seq(start, n) { var a = []; for (var i = 0; i < n; i++) a.push(start + i); return a; }

  // Name the faces A, B, C ... : side faces first, then the bases.
  function letter(solid) {
    var k = 0;
    ["side", "base"].forEach(function (kind) {
      solid.faces.forEach(function (f) { if (f.kind === kind) f.label = String.fromCharCode(65 + k++); });
    });
    return solid;
  }

  var shapes = {
    cube: function () { return letter(prism(regular(4, Math.SQRT2, Math.PI / 4), 2, true)); },
    squarePrism: function () { return letter(prism(regular(4, Math.SQRT2, Math.PI / 4), 2.8, true)); },
    rectangularPrism: function () { return letter(prism([[-1.5, -0.8], [1.5, -0.8], [1.5, 0.8], [-1.5, 0.8]], 1.8, true)); },
    triangularPrism: function () { return letter(prism([[-1.1, -0.7], [1.1, -0.7], [0, 0.9]], 2.6, false)); },
    hexagonalPrism: function () { return letter(prism(regular(6, 1.05), 2.2, true)); },
    pentagonalPrism: function () { return letter(prism(regular(5, 1.1, Math.PI / 2), 2.2, true)); },
    octagonalPrism: function () { return letter(prism(regular(8, 1.05, Math.PI / 8), 1.8, true)); },
    squarePyramid: function () { return letter(pyramid(regular(4, 1.5, Math.PI / 4), 2.1)); },
    triangularPyramid: function () { return letter(pyramid(regular(3, 1.35, Math.PI / 2), 2)); },
    pentagonalPyramid: function () { return letter(pyramid(regular(5, 1.3, Math.PI / 2), 2.1)); },
    hexagonalPyramid: function () { return letter(pyramid(regular(6, 1.3), 2.1)); },
    rectangularPyramid: function () { return letter(pyramid([[-1.6, -1], [1.6, -1], [1.6, 1], [-1.6, 1]], 2.1)); },
    cylinder: function () { return cylinder(1, 2.2); },
    cone: function () { return cone(1.15, 2.4); },
    sphere: function () { return sphere(1.4); }
  };

  // Colors for faces A, B, C ... (the same colors are used in the fact cards).
  var HUES = [205, 135, 40, 350, 270, 175, 20, 300, 90, 230];
  function faceColor(i, light) { return "hsl(" + HUES[i % HUES.length] + ", 70%, " + (light === undefined ? 72 : light) + "%)"; }

  // Where every face is when the net is opened by s (0 = folded, 1 = flat).
  function placeAll(solid, s) {
    var moves = [];
    solid.order.forEach(function (i) {
      var f = solid.faces[i], p = solid.parent[i];
      moves[i] = p < 0 ? STILL : moveThen(moves[p], hinge(f.hinge.a, f.hinge.u, s * f.hinge.angle));
    });
    return moves;
  }
  // The flat net as 2D polygons (x, y) in the plane of the root face.
  function flatten(solid) {
    var moves = placeAll(solid, 1), root = solid.faces[solid.root], V = solid.verts;
    var o = V[root.v[0]], ex = unit(sub(V[root.v[1]], o)), ey = cross(root.n, ex);
    return solid.faces.map(function (f, i) {
      return f.v.map(function (k) { var p = sub(add(apply(moves[i].R, V[k]), moves[i].t), o); return [dot(p, ex), dot(p, ey)]; });
    });
  }

  // ---------- The viewer ----------
  function create(holder, solid, opts) {
    opts = opts || {};
    var W = 400, H = 320;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "s3d", tabindex: 0, role: "img" });
    var layer = S("g", {}); svg.appendChild(layer);
    holder.appendChild(svg);
    var tilt = opts.tilt || [-0.45, 0.6]; // how far it leans toward you, and how far it is turned
    var view = tidy(mul(rot([1, 0, 0], tilt[0]), rot([0, 1, 0], tilt[1])));
    var HOME = view;
    var hl = -1, open = 0, raf = 0, spinV = [0, 0], dragging = false, xray = false, anim = null, touched = false;
    var fitFolded = 1, fitFlat = 1, depth = 18; // depth: how far away the eye is, scaled to the shape

    function placeFaces(s) { return placeAll(solid, s); }
    function radius(s) {
      var moves = placeFaces(s), pts = [], mid = [0, 0, 0];
      solid.faces.forEach(function (f, i) { f.v.forEach(function (k) { var p = add(apply(moves[i].R, solid.verts[k]), moves[i].t); pts.push(p); mid = add(mid, p); }); });
      mid = scale(mid, 1 / pts.length);
      return Math.max.apply(null, pts.map(function (p) { return len(sub(p, mid)); }));
    }
    // Where to start: the usual angle, unless the shape has measurements and another angle
    // shows more of them on faces turned toward you (for example, a triangular pyramid whose
    // base height is on the bottom). Small turns from the usual angle are preferred.
    function startView() {
      var base = tidy(mul(rot([1, 0, 0], tilt[0]), rot([0, 1, 0], tilt[1])));
      if (!solid.marks || !solid.closed) return base;
      var V = solid.verts, best = base, bestScore = -Infinity;
      [tilt[0], -0.25, -0.65, 0.3, 0.55].forEach(function (p, pi) {
        for (var j = 0; j < 12; j++) {
          var y = tilt[1] + (j < 6 ? j : j - 12) * Math.PI / 6;
          var M = tidy(mul(rot([1, 0, 0], p), rot([0, 1, 0], y)));
          // How squarely the best face holding a measurement faces you (0 = hidden). Moving
          // away from the usual angle is only worth it to bring a hidden measurement into view.
          var facing = function (a, b) {
            var most = 0;
            solid.faces.forEach(function (f) {
              var o = V[f.v[0]], nz = apply(M, f.n)[2];
              if (nz < 0 && Math.abs(dot(f.n, sub(a, o))) < 1e-4 && Math.abs(dot(f.n, sub(b, o))) < 1e-4) most = Math.max(most, -nz);
            });
            return most;
          };
          // Seeing at least 3 faces makes it look solid, not flat.
          var score = solid.faces.filter(function (f) { return apply(M, f.n)[2] < -0.15; }).length >= 3 ? 0 : -2;
          solid.marks.forEach(function (m) { var q = facing(m.a, m.b); score += q === 0 ? -10 : q < 0.3 ? -3 : 0.05 * Math.min(q, 0.5); });
          score -= 0.3 * pi + 0.15 * Math.abs(j < 6 ? j : j - 12);
          if (score > bestScore) { bestScore = score; best = M; }
        }
      });
      return best;
    }
    function setShape(next) {
      solid = next; open = 0;
      HOME = view = startView();
      fitFolded = 118 / radius(0);
      // Same gentle perspective for every shape, whatever units it was built in (a 14 m prism
      // and a 2-unit cube look equally "deep").
      depth = 9 * radius(0);
      fitFlat = solid.noNet ? fitFolded : (solid.marks ? 128 : 150) / radius(1); // room for numbers around a net
      svg.setAttribute("aria-label", (opts.name || "A 3D shape") + ". Drag or use the arrow keys to turn it.");
      draw();
    }

    function draw() {
      var s = open, moves = placeFaces(s), k = fitFolded + (fitFlat - fitFolded) * s;
      var world = [], mid = [0, 0, 0], count = 0;
      solid.faces.forEach(function (f, i) {
        world[i] = f.v.map(function (v) { var p = add(apply(moves[i].R, solid.verts[v]), moves[i].t); mid = add(mid, p); count++; return p; });
      });
      mid = scale(mid, 1 / count);
      function proj(p) { var q = apply(view, sub(p, mid)), persp = depth / (depth + q[2]); return [W / 2 + q[0] * k * persp, H / 2 - q[1] * k * persp, q[2]]; }
      var items = solid.faces.map(function (f, i) {
        var pts = world[i].map(proj);
        var n = apply(view, apply(moves[i].R, f.n));
        var z = pts.reduce(function (a, p) { return a + p[2]; }, 0) / pts.length;
        // Turned toward you? Judge it from the drawn outline's winding (right even with
        // perspective): the face's corner order vs. its outward direction, then on screen.
        var V0 = solid.verts[f.v[0]], o = dot(cross(sub(solid.verts[f.v[1]], V0), sub(solid.verts[f.v[2]], V0)), f.n);
        var area = 0;
        pts.forEach(function (p, j) { var q = pts[(j + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
        return { f: f, i: i, pts: pts, z: z, nz: n[2], n: n, front: area * o > 0 };
      });
      items.sort(function (a, b) { return b.z - a.z; });
      while (layer.firstChild) layer.removeChild(layer.firstChild);
      // An SVG transform that lays flat text (1 unit = 1 pixel when seen face-on) onto a face,
      // centered on it, upright and reading left to right.
      function onFace(pts3, nv) {
        var c = [0, 0, 0];
        pts3.forEach(function (p) { c = add(c, p); });
        c = scale(c, 1 / pts3.length);
        var ex = sub([1, 0, 0], scale(nv, nv[0]));
        if (len(ex) < 1e-3) ex = sub([0, 1, 0], scale(nv, nv[1]));
        ex = unit(ex);
        var ey = cross(nv, ex);
        if (ey[1] > 0) ey = scale(ey, -1); // screen y points down
        var back = [[view[0][0], view[1][0], view[2][0]], [view[0][1], view[1][1], view[2][1]], [view[0][2], view[1][2], view[2][2]]];
        var o = proj(c), px = proj(add(c, scale(apply(back, ex), 1 / k))), py = proj(add(c, scale(apply(back, ey), 1 / k)));
        return "matrix(" + [px[0] - o[0], px[1] - o[1], py[0] - o[0], py[1] - o[1], o[0], o[1]].map(function (v) { return v.toFixed(3); }).join(" ") + ")";
      }
      // A closed, folded shape: draw only the faces turned toward you. (Sorting by depth alone
      // can put a back face over a front face on a long, thin shape.)
      var cull = solid.closed && s < 0.02 && !xray;
      items.forEach(function (it) {
        if (cull && !it.front) return;
        var f = it.f, front = it.front, lit = 0.45 + 0.55 * Math.abs(it.nz);
        var idx = f.label ? f.label.charCodeAt(0) - 65 : (f.kind === "base" ? 1 : 0);
        var light = f.smooth ? 40 + 34 * lit : 46 + 30 * lit;
        if (f.color !== undefined) idx = f.color;
        var fill = faceColor(solid.noNet && !f.band ? 2 : idx, Math.round(light)); // a striped ball, so you can see it turn
        if (f.bad && s < 0.5) fill = "hsl(0, 80%, " + Math.round(40 + 25 * lit) + "%)"; // a face in the wrong place
        var pts = it.pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
        var poly = S("polygon", { points: pts, fill: fill });
        if (f.smooth) { poly.setAttribute("stroke", fill); poly.setAttribute("stroke-width", "0.8"); }
        else { poly.setAttribute("class", "s3d-face"); }
        if (xray) { poly.setAttribute("fill-opacity", "0.35"); if (!front && !f.smooth) poly.setAttribute("stroke-dasharray", "4 3"); }
        if (it.i === hl) poly.setAttribute("class", "s3d-face s3d-hl");
        layer.appendChild(poly);
        // The face's letter is painted onto the face itself: it tilts and turns with the face,
        // and faces in front of it cover it. It fades out as the face turns edge-on.
        if (f.label && (front || xray || s > 0.05) && Math.abs(it.nz) > 0.12) {
          var t = S("text", { x: 0, y: 6, class: "s3d-label" + (front ? "" : " back"), transform: onFace(world[it.i], it.n) });
          t.textContent = f.label; layer.appendChild(t);
        }
      });
      // Measurements (only while the shape is folded): a label beside an edge, pushed away
      // from the middle, or a dashed line (like a slant height) with its label.
      // The face being worked on, if it is on the hidden side: a dashed outline.
      if (cull && hl >= 0) items.forEach(function (it) {
        if (it.i !== hl || it.front) return;
        layer.appendChild(S("polygon", { points: it.pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "), class: "s3d-hl-back" }));
      });
      // A measurement shows only when its edge (or line) is on a face turned toward you.
      function seen(m) {
        if (xray || !solid.closed) return true;
        return items.some(function (it) {
          if (!it.front) return false;
          var f = it.f, o = solid.verts[f.v[0]];
          return Math.abs(dot(f.n, sub(m.a, o))) < 1e-4 && Math.abs(dot(f.n, sub(m.b, o))) < 1e-4;
        });
      }
      // A measurement on a hidden edge moves to a matching edge you can see (same length,
      // same direction, like the 4 matching edges of a box). If there is none, and no other
      // label already gives that length, it shows faded.
      var shownMarks = [], V = solid.verts;
      if (s >= 0.02 && solid.marks) {
        // Opening or opened: each measurement rides along on an edge of the net. On an outside
        // edge the number sits just outside the net; where two faces stay joined, it sits
        // inside the bigger face. A dashed height stays on its own face.
        var P = solid.parent, faceEdges = [];
        solid.faces.forEach(function (f, fi) {
          f.v.forEach(function (i, k) {
            var j = f.v[(k + 1) % f.v.length], other = -1;
            solid.faces.forEach(function (g, gi) { if (gi !== fi && g.v.indexOf(i) !== -1 && g.v.indexOf(j) !== -1) other = gi; });
            faceEdges.push({ face: fi, a: V[i], b: V[j], outside: !(other >= 0 && (P[fi] === other || P[other] === fi)) });
          });
        });
        var used = [];
        var faceArea = function (fi) {
          var f = solid.faces[fi], c = [0, 0, 0];
          f.v.forEach(function (i, k) { c = add(c, cross(V[i], V[f.v[(k + 1) % f.v.length]])); });
          return len(c) / 2;
        };
        solid.marks.forEach(function (m) {
          var d = sub(m.b, m.a), L = len(d), pick = null, rank = -1;
          faceEdges.forEach(function (e, ei) {
            var o = V[solid.faces[e.face].v[0]], n = solid.faces[e.face].n;
            if (m.line) {
              if (Math.abs(dot(n, sub(m.a, o))) > 1e-4 || Math.abs(dot(n, sub(m.b, o))) > 1e-4 || pick) return;
              pick = { face: e.face, a: m.a, b: m.b };
              return;
            }
            if (used.indexOf(ei) !== -1) return;
            var de = sub(e.b, e.a), same = (e.a === m.a && e.b === m.b) || (e.a === m.b && e.b === m.a);
            if (Math.abs(len(de) - L) > 1e-4 || len(cross(de, d)) > 1e-4 * L * L) return;
            // Best: an outside edge of the net (its own edge first, else the matching edge on the
            // opposite identical piece); otherwise its own edge, on the bigger face.
            if (!same && !e.outside) return;
            var r = (e.outside ? 4 : 0) + (same ? 2 : 0) + faceArea(e.face) / 1e6;

            if (r > rank) { rank = r; pick = { face: e.face, a: e.a, b: e.b, outside: e.outside, ei: ei }; }
          });
          if (!pick) return;
          if (pick.ei !== undefined) used.push(pick.ei);
          var mv = moves[pick.face];
          shownMarks.push({ a: add(apply(mv.R, pick.a), mv.t), b: add(apply(mv.R, pick.b), mv.t), text: m.text, line: m.line, host: pick.face, outside: pick.outside && s > 0.6 });
        });
      }
      if (s < 0.02 && solid.marks) {
        var edgesSeen = [];
        solid.faces.forEach(function (f) { f.v.forEach(function (i, k) { var j = f.v[(k + 1) % f.v.length]; if (i < j) edgesSeen.push([V[i], V[j]]); }); });
        var visibleMarks = solid.marks.filter(seen);
        solid.marks.forEach(function (m) {
          if (seen(m)) { shownMarks.push(m); return; }
          var d = sub(m.b, m.a), L = len(d), best = null, bestD = Infinity;
          if (!m.line) edgesSeen.forEach(function (e) {
            var c = { a: e[0], b: e[1], text: m.text }, de = sub(e[1], e[0]);
            if (Math.abs(len(de) - L) > 1e-4 || len(cross(de, d)) > 1e-4 * L * L || !seen(c)) return;
            if (shownMarks.concat(visibleMarks).some(function (o) { return o.a === e[0] && o.b === e[1]; })) return;
            var dist = len(sub(add(e[0], e[1]), add(m.a, m.b)));
            if (dist < bestD) { best = c; bestD = dist; }
          });
          if (best) shownMarks.push(best);
          else if (!visibleMarks.some(function (o) { return o.text === m.text; })) shownMarks.push({ a: m.a, b: m.b, text: m.text, line: m.line, faded: true });
        });
      }
      // Each number lies along its edge (turned the same way, never upside down), just beside
      // it, and turns with the edge as the shape turns or unfolds. If it would land on another
      // number, it slides along its edge or a little further out.
      var placed = [];
      function clash(p, q) { // two turned label boxes overlap?
        var axes = [p.u, [-p.u[1], p.u[0]], q.u, [-q.u[1], q.u[0]]];
        return axes.every(function (ax) {
          function reach(r) { return Math.abs(dot2(r.u, ax)) * r.w / 2 + Math.abs(dot2([-r.u[1], r.u[0]], ax)) * r.h / 2; }
          return Math.abs(dot2([q.x - p.x, q.y - p.y], ax)) < reach(p) + reach(q);
        });
      }
      function dot2(a, b) { return a[0] * b[0] + a[1] * b[1]; }
      shownMarks.forEach(function (m) {
        var a = proj(m.a), b = proj(m.b), ex = b[0] - a[0], ey = b[1] - a[1], el = Math.hypot(ex, ey) || 1;
        var u = [ex / el, ey / el], nrm = [-u[1], u[0]];
        if (m.line) layer.appendChild(S("line", { x1: a[0].toFixed(1), y1: a[1].toFixed(1), x2: b[0].toFixed(1), y2: b[1].toFixed(1), class: "s3d-dash" + (m.faded ? " faded" : "") }));
        // Which side of the edge: outside its face (folded shape, or the net's outer edge),
        // inside its face (an edge where two faces of the net stay joined).
        var ref = [W / 2, H / 2], inward = false;
        if (m.host !== undefined) items.forEach(function (it) {
          if (it.i !== m.host) return;
          var cx = 0, cy = 0;
          it.pts.forEach(function (p) { cx += p[0]; cy += p[1]; });
          ref = [cx / it.pts.length, cy / it.pts.length];
          inward = !m.outside;
        });
        var mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], toRef = dot2([ref[0] - mid[0], ref[1] - mid[1]], nrm);
        var side = m.line ? (nrm[0] >= 0 ? 1 : -1) : (toRef > 0) === inward ? 1 : -1;
        var ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
        // Never upside down; an upright edge's number always reads bottom to top.
        if (ang > 85) ang -= 180; else if (ang <= -95) ang += 180;
        var ua = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
        var w = m.text.length * 7.6 + 4, spot = null;
        var ts = m.line ? [0.32, 0.5, 0.2, 0.65] : [0.5, 0.3, 0.7, 0.18, 0.82];
        [10, 20, 30].some(function (off) {
          return ts.some(function (t) {
            var c = { x: a[0] + ex * t + nrm[0] * side * off, y: a[1] + ey * t + nrm[1] * side * off, u: ua, w: w, h: 15 };
            if (placed.some(function (q) { return clash(c, q); })) return false;
            spot = c; return true;
          });
        });
        if (!spot) spot = { x: mid[0] + nrm[0] * side * 10, y: mid[1] + nrm[1] * side * 10, u: ua, w: w, h: 15 };
        // Never past the picture's edge.
        var rx = Math.abs(spot.u[0]) * w / 2 + Math.abs(spot.u[1]) * 8, ry = Math.abs(spot.u[1]) * w / 2 + Math.abs(spot.u[0]) * 8;
        spot.x = Math.min(W - rx - 2, Math.max(rx + 2, spot.x)); spot.y = Math.min(H - ry - 2, Math.max(ry + 2, spot.y));
        placed.push(spot);
        var t = S("text", { x: 0, y: 0, dy: "0.35em", transform: "translate(" + spot.x.toFixed(1) + " " + spot.y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")", class: "s3d-dim" + (m.faded ? " faded" : "") });
        t.textContent = m.text; layer.appendChild(t);
      });
    }

    // ---------- Turning it ----------
    function turn(dx, dy) { // screen pixels of drag
      view = tidy(mul(rot([0, 1, 0], -dx * 0.012), mul(rot([1, 0, 0], -dy * 0.012), view)));
    }
    function loop() {
      raf = 0;
      var busy = false;
      if (anim) {
        var t = Math.min(1, (performance.now() - anim.t0) / anim.ms), e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
        open = anim.from + (anim.to - anim.from) * e;
        // While opening, turn to look straight at the net; it finishes face-on.
        if (anim.to === 1) faceNet(anim.prev >= 1 ? 1 : (e - anim.prev) / (1 - anim.prev));
        // Folding up from flat: lean it back so you can see it is a 3D shape, not one face.
        else if (anim.lean) turnHome(anim.prev >= 1 ? 1 : (e - anim.prev) / (1 - anim.prev), anim.lean);
        anim.prev = e;
        if (opts.onOpen) opts.onOpen(open);
        if (t >= 1) anim = null; else busy = true;
      }
      if (!dragging && (Math.abs(spinV[0]) > 0.05 || Math.abs(spinV[1]) > 0.05)) {
        turn(spinV[0], spinV[1]); spinV = [spinV[0] * 0.94, spinV[1] * 0.94]; busy = true;
      }
      if (!touched && !anim && open === 0 && opts.idleSpin !== false) { turn(0.35, 0); busy = true; }
      draw();
      if (busy) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    // The view to end on when folding up: the usual one, or (given a direction on the solid)
    // one that turns that side toward you, so a hole or a doubled face can be seen.
    function aim(look) {
      if (!look) return HOME;
      var n = apply(HOME, look), want = unit([0.3, -0.35, -1]), axis = cross(n, want);
      if (len(axis) < 1e-6) return HOME;
      return tidy(mul(rot(unit(axis), Math.atan2(len(axis), dot(n, want))), HOME));
    }
    // Turn part of the way (k of the remaining angle) back to the usual view.
    function turnHome(k, goal) {
      var D = mul(goal, [[view[0][0], view[1][0], view[2][0]], [view[0][1], view[1][1], view[2][1]], [view[0][2], view[1][2], view[2][2]]]);
      var cos = Math.max(-1, Math.min(1, (D[0][0] + D[1][1] + D[2][2] - 1) / 2));
      var axis = [D[2][1] - D[1][2], D[0][2] - D[2][0], D[1][0] - D[0][1]];
      if (len(axis) < 1e-6) { if (cos < 0) view = goal; return; }
      view = tidy(mul(rot(unit(axis), Math.acos(cos) * k), view));
    }
    // Turn part of the way (k of the remaining angle) toward looking straight at the flat net.
    function faceNet(k) {
      var n = apply(view, solid.faces[solid.root].n), want = [0, 0, -1];
      var axis = cross(n, want), sin = len(axis), cos = dot(n, want);
      if (sin > 1e-4) view = tidy(mul(rot(unit(axis), Math.atan2(sin, cos) * k), view));
      // ...and turn it flat on the screen so the root face's first edge runs straight across.
      var f = solid.faces[solid.root], e = apply(view, sub(solid.verts[f.v[1]], solid.verts[f.v[0]]));
      var tilt = Math.atan2(e[1], e[0]);
      if (Math.abs(tilt) > Math.PI / 2) tilt -= tilt > 0 ? Math.PI : -Math.PI;
      view = tidy(mul(rot([0, 0, 1], -tilt * k), view));
    }

    var last = null, lastMove = [0, 0];
    function stopIdle() { touched = true; }
    svg.addEventListener("pointerdown", function (e) {
      stopIdle(); dragging = true; spinV = [0, 0]; last = [e.clientX, e.clientY]; lastMove = [0, 0];
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    svg.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var r = svg.getBoundingClientRect(), k = W / (r.width || W);
      var dx = (e.clientX - last[0]) * k, dy = (e.clientY - last[1]) * k;
      last = [e.clientX, e.clientY]; lastMove = [dx, dy];
      turn(dx, dy); draw();
    });
    function release() { if (!dragging) return; dragging = false; spinV = lastMove.slice(); kick(); }
    svg.addEventListener("pointerup", release);
    svg.addEventListener("pointercancel", release);
    svg.addEventListener("keydown", function (e) {
      var d = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
      if (!d) return;
      e.preventDefault(); stopIdle(); spinV = [0, 0]; turn(d[0], d[1]); draw();
    });

    setShape(solid);
    kick();
    return {
      el: svg,
      setShape: function (next, name) { if (name) opts.name = name; anim = null; spinV = [0, 0]; view = HOME; touched = false; setShape(next); kick(); }, // a new shape starts at the usual view
      unfold: function (to, look) { if (solid.noNet) return; stopIdle(); anim = { from: open, to: to, t0: performance.now(), ms: 1600, prev: 0, lean: to === 0 && open > 0.9 && aim(look) }; kick(); },
      setOpen: function (s) { if (solid.noNet) return; stopIdle(); anim = null; open = s; draw(); },
      isOpen: function () { return open; },
      xray: function (on) { xray = on; draw(); },
      highlight: function (i) { hl = i; draw(); }, // outline face i (-1 for none)
      showFlat: function () { anim = null; spinV = [0, 0]; touched = true; open = 1; faceNet(1); if (opts.onOpen) opts.onOpen(1); draw(); }, // lay the net flat, facing you
      reset: function () { view = HOME; spinV = [0, 0]; touched = false; draw(); kick(); },
      destroy: function () { if (raf) cancelAnimationFrame(raf); raf = 0; anim = null; spinV = [0, 0]; touched = true; }
    };
  }

  // Counts for a polyhedron, worked out from the shape itself.
  function counts(solid) {
    return { faces: solid.faces.length, edges: solid.edgeCount, vertices: solid.verts.length };
  }

  // Rebuild a solid after changing its faces or which face each one unfolds from (parent).
  function rebuild(solid) { return finish(solid); }

  window.Solid3D = { create: create, rebuild: rebuild, flatten: flatten, shapes: shapes, faceColor: faceColor, counts: counts, prism: prism, pyramid: pyramid, letter: letter };
})();

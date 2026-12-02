// Builds a crossword-style layout: words placed across and down so they cross.
// Used by Crossword (letters) and Cross-Number (digits).
//
// GridLayout.build(words, { maxSize, tries })
//   words: list of strings (uppercase). "?" matches anything (Cross-Number uses
//          "???" to ask for a 3-digit slot and fills the digits in later).
// Returns { width, height, entries, cells, left } where
//   entries: [{ index, row, col, dir: "across"|"down", length, number }]
//            index = position in the words list
//   cells:   { "r,c": { ch, across: entryNo|null, down: entryNo|null } }
//   left:    indexes of words that did not fit
(function () {
  var DIRS = { across: [0, 1], down: [1, 0] };

  function key(r, c) { return r + "," + c; }
  function match(a, b) { return a === "?" || b === "?" || a === b; }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Can the word go at (r, c) in this direction? Returns number of crossings, or -1.
  function fits(grid, word, r, c, dir) {
    var d = DIRS[dir], crossings = 0;
    if (grid[key(r - d[0], c - d[1])]) return -1;
    if (grid[key(r + d[0] * word.length, c + d[1] * word.length)]) return -1;
    for (var k = 0; k < word.length; k++) {
      var rr = r + d[0] * k, cc = c + d[1] * k, cell = grid[key(rr, cc)];
      if (cell) {
        if (cell[dir] !== null || !match(cell.ch, word[k])) return -1;
        crossings++;
      } else {
        // An empty square may not touch another word from the side.
        if (grid[key(rr + d[1], cc + d[0])] || grid[key(rr - d[1], cc - d[0])]) return -1;
      }
    }
    return crossings;
  }

  function place(state, word, wi, r, c, dir) {
    var d = DIRS[dir];
    var entryNo = state.entries.length;
    for (var k = 0; k < word.length; k++) {
      var rr = r + d[0] * k, cc = c + d[1] * k, kk = key(rr, cc);
      var cell = state.grid[kk] || (state.grid[kk] = { ch: word[k], across: null, down: null });
      if (cell.ch === "?") cell.ch = word[k];
      cell[dir] = entryNo;
      state.minR = Math.min(state.minR, rr); state.maxR = Math.max(state.maxR, rr);
      state.minC = Math.min(state.minC, cc); state.maxC = Math.max(state.maxC, cc);
    }
    state.entries.push({ index: wi, row: r, col: c, dir: dir, length: word.length });
  }

  function attempt(words, maxSize) {
    // Longest word first, the rest in random order.
    var order = shuffle(words.map(function (w, i) { return i; }));
    var longest = order.reduce(function (best, i) { return words[i].length > words[best].length ? i : best; }, order[0]);
    order.splice(order.indexOf(longest), 1);
    order.unshift(longest);

    var state = { grid: {}, entries: [], minR: 0, maxR: 0, minC: 0, maxC: 0, crossings: 0 };
    var left = [];
    place(state, words[longest], longest, 0, 0, Math.random() < 0.5 ? "across" : "down");

    order.slice(1).forEach(function (wi) {
      var word = words[wi], options = [];
      Object.keys(state.grid).forEach(function (kk) {
        var cell = state.grid[kk], rc = kk.split(",").map(Number);
        ["across", "down"].forEach(function (dir) {
          if (cell[dir] !== null) return;
          for (var i = 0; i < word.length; i++) {
            if (!match(word[i], cell.ch)) continue;
            var r = dir === "down" ? rc[0] - i : rc[0], c = dir === "across" ? rc[1] - i : rc[1];
            var x = fits(state.grid, word, r, c, dir);
            if (x < 1) continue;
            var d = DIRS[dir];
            var h = Math.max(state.maxR, r + d[0] * (word.length - 1)) - Math.min(state.minR, r) + 1;
            var w = Math.max(state.maxC, c + d[1] * (word.length - 1)) - Math.min(state.minC, c) + 1;
            if (h > maxSize || w > maxSize) continue;
            options.push({ r: r, c: c, dir: dir, x: x, score: x * 10 - Math.max(h, w) - (h * w) / 20 + Math.random() * 3 });
          }
        });
      });
      if (!options.length) { left.push(wi); return; }
      options.sort(function (a, b) { return b.score - a.score; });
      var best = options[0];
      state.crossings += best.x;
      place(state, word, wi, best.r, best.c, best.dir);
    });
    state.left = left;
    return state;
  }

  // Shift to start at (0, 0) and number the squares like a printed crossword.
  function finish(state) {
    var cells = {}, height = state.maxR - state.minR + 1, width = state.maxC - state.minC + 1;
    Object.keys(state.grid).forEach(function (kk) {
      var rc = kk.split(",").map(Number);
      cells[key(rc[0] - state.minR, rc[1] - state.minC)] = state.grid[kk];
    });
    var entries = state.entries.map(function (e) {
      return { index: e.index, row: e.row - state.minR, col: e.col - state.minC, dir: e.dir, length: e.length };
    });
    var starts = {};
    entries.forEach(function (e) { starts[key(e.row, e.col)] = true; });
    var numbers = {}, n = 0;
    for (var r = 0; r < height; r++) for (var c = 0; c < width; c++) if (starts[key(r, c)]) numbers[key(r, c)] = ++n;
    entries.forEach(function (e) { e.number = numbers[key(e.row, e.col)]; });
    // Order: across clues by number, then down clues by number.
    var sorted = entries.slice().sort(function (a, b) {
      return a.dir === b.dir ? a.number - b.number : a.dir === "across" ? -1 : 1;
    });
    // Point each square at its entries in the new order.
    var oldToNew = {};
    sorted.forEach(function (e, i) { oldToNew[entries.indexOf(e)] = i; });
    Object.keys(cells).forEach(function (kk) {
      var cell = cells[kk];
      cells[kk] = {
        ch: cell.ch,
        across: cell.across === null ? null : oldToNew[cell.across],
        down: cell.down === null ? null : oldToNew[cell.down]
      };
    });
    return { width: width, height: height, entries: sorted, cells: cells, numbers: numbers, left: state.left };
  }

  function build(words, opts) {
    opts = opts || {};
    var maxSize = Math.max(opts.maxSize || 13, words.reduce(function (m, w) { return Math.max(m, w.length); }, 0));
    var tries = opts.tries || 40, best = null, bestScore = -Infinity;
    for (var t = 0; t < tries; t++) {
      var s = attempt(words, maxSize);
      var size = Math.max(s.maxR - s.minR, s.maxC - s.minC) + 1;
      var score = s.entries.length * 1000 + s.crossings * 30 - size * 5;
      if (score > bestScore) { best = s; bestScore = score; }
      if (!s.left.length && t >= tries / 2) break;
    }
    return finish(best);
  }

  window.GridLayout = { build: build, key: key };
})();

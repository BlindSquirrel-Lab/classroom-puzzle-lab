// The playing board shared by Crossword and Cross-Number.
// Students tap a square (tap again to switch Across/Down), then type.
// Arrow keys move, Backspace erases, Tab or Enter jumps to the next clue.
//
// GridPlay.create({
//   layout,                 from GridLayout.build (each square's .ch is the answer)
//   clues: ["..."],         one per layout entry, same order
//   keys: "letters" | "digits",
//   givens: { "r,c": true } squares filled in at the start
//   checkMode: "mark" | "count"   Check marks wrong squares, or only counts them
//   reveals: 2,             how many "Reveal a square" uses (0 = no button)
//   extraButtons: [el],     added to the button row (for "New puzzle")
//   sideTop: el,            shown above the clue lists (for a word bank)
//   onWin(), onGiveUp(), onChange()
// }) returns { node, started(), entryCorrect(i), destroy() }
(function () {
  var el = function (t, a, c) { return PuzzleLab.el(t, a, c); };
  var key = function (r, c) { return r + "," + c; };

  function create(opts) {
    var L = opts.layout, digits = opts.keys === "digits";
    var unit = digits ? "digit" : "letter";
    var values = {}, locked = {}, wrong = {}, cellEls = {};
    var selected = null, dir = "across", finished = false, revealsLeft = opts.reveals || 0, startedFlag = false;
    var entryCells = L.entries.map(function (e) {
      var out = [];
      for (var k = 0; k < e.length; k++) out.push(key(e.row + (e.dir === "down" ? k : 0), e.col + (e.dir === "across" ? k : 0)));
      return out;
    });
    Object.keys(opts.givens || {}).forEach(function (k) { values[k] = L.cells[k].ch; locked[k] = "given"; });

    var clueBar = el("div", { class: "gp-cluebar", "aria-live": "polite" });
    var board = el("div", { class: "gp-board", role: "grid", "aria-label": "Puzzle grid" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn", text: "Check", onclick: check });
    var revealBtn = el("button", { type: "button", class: "btn", onclick: reveal, hidden: !revealsLeft });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show answers", onclick: giveUp });
    var acrossList = el("ol", { class: "gp-clues" }), downList = el("ol", { class: "gp-clues" });
    var pad = el("div", { class: "gp-pad" + (digits ? " digits" : " letters") });

    var node = el("div", { class: "gp-layout" }, [
      clueBar,
      el("div", { class: "gp-main" }, [board]),
      el("div", { class: "gp-side" }, [
        pad, message,
        el("div", { class: "button-row" }, [checkBtn, revealBtn, showBtn].concat(opts.extraButtons || [])),
        opts.sideTop || null,
        el("div", { class: "gp-cluelists" }, [
          el("div", {}, [el("h3", { class: "gp-head", text: "Across" }), acrossList]),
          el("div", {}, [el("h3", { class: "gp-head", text: "Down" }), downList])
        ])
      ])
    ]);

    // ---------- Build the board ----------
    board.style.gridTemplateColumns = "repeat(" + L.width + ", var(--gp-cell))";
    for (var r = 0; r < L.height; r++) {
      for (var c = 0; c < L.width; c++) {
        var k = key(r, c);
        if (!L.cells[k]) { board.appendChild(el("div", { class: "gp-void", "aria-hidden": "true" })); continue; }
        (function (k) {
          var cell = el("button", { type: "button", class: "gp-cell", role: "gridcell", onclick: function () { tap(k); } }, [
            L.numbers[k] ? el("span", { class: "gp-num", text: String(L.numbers[k]) }) : null,
            el("span", { class: "gp-ch" })
          ]);
          cellEls[k] = cell;
          board.appendChild(cell);
        })(k);
      }
    }

    // ---------- Clue lists ----------
    var clueItems = [];
    L.entries.forEach(function (e, i) {
      var li = el("li", {}, [el("button", { type: "button", class: "gp-clue", onclick: function () { selectEntry(i); } }, [
        el("strong", { text: e.number + " " }), opts.clues[i]
      ])]);
      clueItems.push(li);
      (e.dir === "across" ? acrossList : downList).appendChild(li);
    });

    // ---------- On-screen keys ----------
    var keyList = digits ? "1234567890".split("") : "QWERTYUIOP ASDFGHJKL ZXCVBNM".split("");
    keyList.forEach(function (ch) {
      if (ch === " ") { pad.appendChild(el("span", { class: "gp-break" })); return; }
      pad.appendChild(el("button", { type: "button", class: "key", text: ch, onclick: function () { typeCh(ch); } }));
    });
    pad.appendChild(el("button", { type: "button", class: "key wide", text: "Erase", onclick: backspace }));

    // ---------- Moving around ----------
    function entryOf(k, d) { var cell = L.cells[k]; return cell ? cell[d] : null; }

    function tap(k) {
      if (selected === k && entryOf(k, dir === "across" ? "down" : "across") !== null) dir = dir === "across" ? "down" : "across";
      else if (entryOf(k, dir) === null) dir = dir === "across" ? "down" : "across";
      selected = k;
      draw();
    }

    function selectEntry(i) {
      dir = L.entries[i].dir;
      var cells = entryCells[i];
      selected = cells.filter(function (k) { return !values[k]; })[0] || cells[0];
      draw();
      cellEls[selected].focus();
    }

    function current() { return selected === null ? null : entryOf(selected, dir); }

    // Move along the current clue. Skips filled-in-for-you squares unless noSkip.
    function step(delta, noSkip) {
      var i = current();
      if (i === null) return;
      var cells = entryCells[i], pos = cells.indexOf(selected) + delta;
      while (!noSkip && pos >= 0 && pos < cells.length && locked[cells[pos]]) pos += delta;
      if (pos >= 0 && pos < cells.length) selected = cells[pos];
    }

    function nextEntry(back) {
      var i = current(), n = L.entries.length;
      var j = i === null ? 0 : (i + (back ? n - 1 : 1)) % n;
      selectEntry(j);
    }

    function arrow(dr, dc) {
      if (selected === null) { selected = Object.keys(cellEls)[0]; draw(); return; }
      var want = dr ? "down" : "across";
      if (entryOf(selected, want) !== null && dir !== want) { dir = want; draw(); return; }
      var rc = selected.split(",").map(Number);
      for (var s = 1; s < Math.max(L.width, L.height); s++) {
        var k = key(rc[0] + dr * s, rc[1] + dc * s);
        if (L.cells[k]) { selected = k; if (entryOf(k, dir) === null) dir = dir === "across" ? "down" : "across"; draw(); return; }
      }
    }

    // ---------- Typing ----------
    function typeCh(ch) {
      if (finished) return;
      if (selected === null) { selectEntry(0); }
      if (locked[selected]) {
        // Typing a letter that's already given just moves past it.
        if (values[selected] === ch) { step(1, true); draw(); return; }
        step(1);
        if (locked[selected]) return;
      }
      values[selected] = ch;
      delete wrong[selected];
      startedFlag = true;
      step(1, true);
      changed();
    }

    function backspace() {
      if (finished || selected === null) return;
      if (values[selected] && !locked[selected]) { delete values[selected]; delete wrong[selected]; }
      else {
        step(-1);
        if (!locked[selected]) { delete values[selected]; delete wrong[selected]; }
      }
      changed();
    }

    function onKey(e) {
      if (!node.isConnected) return;
      var t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key;
      if (digits ? /^[0-9]$/.test(k) : /^[a-zA-Z]$/.test(k)) { typeCh(k.toUpperCase()); e.preventDefault(); }
      else if (k === "Backspace" || k === "Delete") { backspace(); e.preventDefault(); }
      else if (k === "ArrowLeft") { arrow(0, -1); e.preventDefault(); }
      else if (k === "ArrowRight") { arrow(0, 1); e.preventDefault(); }
      else if (k === "ArrowUp") { arrow(-1, 0); e.preventDefault(); }
      else if (k === "ArrowDown") { arrow(1, 0); e.preventDefault(); }
      else if ((k === "Tab" || k === "Enter") && selected !== null && e.target && e.target.classList && e.target.classList.contains("gp-cell")) {
        nextEntry(e.shiftKey); e.preventDefault();
      }
      else if (k === " " && selected !== null && e.target && e.target.classList && e.target.classList.contains("gp-cell")) {
        tap(selected); e.preventDefault();
      }
    }
    document.addEventListener("keydown", onKey);

    // ---------- Checking ----------
    function allFilled() { return Object.keys(L.cells).every(function (k) { return values[k]; }); }
    function wrongCells() { return Object.keys(L.cells).filter(function (k) { return values[k] && values[k] !== L.cells[k].ch; }); }

    function changed() {
      setMessage("", "");
      if (allFilled()) {
        if (!wrongCells().length) win();
        else setMessage("Every square is filled, but something isn't right yet. Press Check to find it.", "bad");
      }
      draw();
      if (opts.onChange) opts.onChange();
    }

    function check() {
      var bad = wrongCells();
      if (!Object.keys(values).some(function (k) { return !locked[k]; }) && !bad.length) { setMessage("Type some answers first, then press Check.", ""); return; }
      if (!bad.length) { setMessage("Everything you've typed so far is right!", "good"); return; }
      if (opts.checkMode === "mark") {
        bad.forEach(function (k) { wrong[k] = true; });
        setMessage(bad.length + " " + unit + (bad.length > 1 ? "s are" : " is") + " not right yet (marked in red).", "bad");
      } else {
        setMessage(bad.length + " " + unit + (bad.length > 1 ? "s are" : " is") + " not right yet. Can you find " + (bad.length > 1 ? "them" : "it") + "?", "bad");
      }
      draw();
    }

    function reveal() {
      if (finished || revealsLeft < 1) return;
      var i = current();
      var pool = (i !== null ? entryCells[i] : Object.keys(L.cells)).filter(function (k) { return !locked[k] && values[k] !== L.cells[k].ch; });
      if (selected && pool.indexOf(selected) !== -1) pool = [selected];
      if (!pool.length) pool = Object.keys(L.cells).filter(function (k) { return !locked[k] && values[k] !== L.cells[k].ch; });
      if (!pool.length) return;
      var k = pool[0];
      values[k] = L.cells[k].ch;
      locked[k] = "revealed";
      delete wrong[k];
      revealsLeft--;
      startedFlag = true;
      changed();
    }

    function win() {
      finished = true;
      board.classList.add("solved");
      setMessage(digits ? "You solved it! Every number checks out." : "You solved it! Great work.", "good");
      selected = null;
      if (opts.onWin) opts.onWin();
    }

    function giveUp() {
      if (finished) return;
      if (!window.confirm("Show all the answers? This puzzle won't count as a win.")) return;
      finished = true;
      Object.keys(L.cells).forEach(function (k) {
        if (values[k] !== L.cells[k].ch) { values[k] = L.cells[k].ch; locked[k] = "shown"; }
      });
      wrong = {};
      selected = null;
      setMessage("Here are the answers. Try a new puzzle!", "");
      draw();
      if (opts.onGiveUp) opts.onGiveUp();
    }

    function setMessage(text, kind) {
      message.textContent = text;
      message.className = "message" + (kind ? " " + kind : "");
    }

    // ---------- Drawing ----------
    function draw() {
      var i = current(), active = i === null ? [] : entryCells[i];
      Object.keys(cellEls).forEach(function (k) {
        var cell = cellEls[k], rc = k.split(",");
        cell.querySelector(".gp-ch").textContent = values[k] || "";
        cell.className = "gp-cell" +
          (active.indexOf(k) !== -1 ? " in-word" : "") +
          (k === selected ? " selected" : "") +
          (wrong[k] ? " wrong" : "") +
          (locked[k] ? " " + locked[k] : "");
        var parts = [];
        if (L.cells[k].across !== null) parts.push(L.entries[L.cells[k].across].number + " Across");
        if (L.cells[k].down !== null) parts.push(L.entries[L.cells[k].down].number + " Down");
        cell.setAttribute("aria-label", parts.join(", ") + ", row " + (+rc[0] + 1) + ", column " + (+rc[1] + 1) + ": " + (values[k] || "empty") + (wrong[k] ? ", not right" : ""));
      });
      clueItems.forEach(function (li, j) {
        li.className = (j === i ? "active" : "") + (entryCells[j].every(function (k) { return values[k]; }) ? " filled" : "");
      });
      if (i !== null) {
        var e = L.entries[i];
        clueBar.textContent = "";
        clueBar.appendChild(el("strong", { text: e.number + " " + (e.dir === "across" ? "Across" : "Down") + ": " }));
        clueBar.appendChild(document.createTextNode(opts.clues[i]));
      } else if (!finished) {
        clueBar.textContent = "Tap a square or a clue to start.";
      } else {
        clueBar.textContent = "";
      }
      // Keep keyboard focus on the selected square.
      if (selected && board.contains(document.activeElement) && document.activeElement !== cellEls[selected]) cellEls[selected].focus({ preventScroll: true });
      revealBtn.textContent = "Reveal a " + unit + " (" + revealsLeft + " left)";
      revealBtn.disabled = finished || revealsLeft < 1;
      checkBtn.disabled = finished;
      showBtn.disabled = finished;
      pad.hidden = finished;
    }

    // Square size: as big as fits on the screen, between 26 and 48 pixels.
    function fit() {
      if (!board.isConnected) return;
      var mainW = board.parentNode.clientWidth || 300;
      var top = board.getBoundingClientRect().top + window.scrollY;
      var availH = window.innerHeight - top - 20;
      // Never smaller than 34 pixels (easy to tap); a big grid may scroll a little.
      var size = Math.floor(Math.min(mainW / L.width, Math.max(availH / L.height, 36))) - 2;
      size = Math.max(Math.min(34, Math.floor(mainW / L.width) - 2), Math.min(48, size));
      board.style.setProperty("--gp-cell", size + "px");
      board.style.fontSize = Math.round(size * 0.55) + "px";
    }
    window.addEventListener("resize", fit);
    setTimeout(fit, 0);

    draw();

    return {
      node: node,
      started: function () { return startedFlag && !finished; },
      finished: function () { return finished; },
      entryCorrect: function (i) { return entryCells[i].every(function (k) { return values[k] === L.cells[k].ch; }); },
      // For demos: the answer to entry i, and how many entries there are.
      entryAnswer: function (i) { return entryCells[i].map(function (k) { return L.cells[k].ch; }).join(""); },
      // The answer from the selected square to the end of clue i (used by demos).
      restOfEntry: function (i) { var cells = entryCells[i]; return cells.slice(Math.max(0, cells.indexOf(selected))).map(function (k) { return L.cells[k].ch; }).join(""); },
      entryCount: function () { return L.entries.length; },
      destroy: function () {
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", fit);
      }
    };
  }

  window.GridPlay = { create: create };
})();

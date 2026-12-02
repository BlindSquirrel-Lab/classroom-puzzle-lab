// Category Match: sort 16 words into 4 groups of 4.
// Puzzles come from the Teacher Content Pack.
(function () {
  var el = PuzzleLab.el;
  var MAX_MISTAKES = 4;
  var lastPuzzle = 0;

  function mount(root, pack) {
    var puzzles = pack.categoryMatch.puzzles;
    if (!puzzles.length) {
      root.appendChild(el("p", { class: "empty-note", text: "There are no category puzzles yet. Ask your teacher to add some to the content pack." }));
      return;
    }

    var puzzle, words, selected, solved, mistakes, done, guessed;

    root.appendChild(el("p", { class: "how-to", text: "Find 4 groups of 4 words that go together. Pick 4 words, then press Check." }));

    var picker = null;
    if (puzzles.length > 1) {
      picker = el("select", { id: "cm-picker", onchange: function () { lastPuzzle = Number(picker.value); newGame(); } });
      puzzles.forEach(function (p, i) { picker.appendChild(el("option", { value: String(i), text: p.title })); });
      root.appendChild(el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "cm-picker", text: "Puzzle:" }), picker]));
    }

    var solvedBox = el("div", { class: "cm-solved", "aria-live": "polite" });
    var grid = el("div", { class: "cm-grid", role: "group", "aria-label": "Words" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var mistakesBox = el("div", { class: "cm-mistakes" });
    var shuffleBtn = el("button", { type: "button", class: "btn", text: "Shuffle", onclick: function () { words = PuzzleLab.shuffle(words); drawGrid(); } });
    var clearBtn = el("button", { type: "button", class: "btn", text: "Deselect all", onclick: function () { selected = []; drawGrid(); } });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    var againBtn = el("button", {
      type: "button", class: "btn btn-primary", hidden: true,
      text: puzzles.length > 1 ? "Next puzzle" : "Play again",
      onclick: function () { lastPuzzle = (lastPuzzle + 1) % puzzles.length; newGame(); }
    });

    root.appendChild(solvedBox);
    root.appendChild(grid);
    root.appendChild(mistakesBox);
    root.appendChild(message);
    root.appendChild(el("div", { class: "button-row" }, [shuffleBtn, clearBtn, checkBtn, againBtn]));

    function newGame() {
      puzzle = puzzles[lastPuzzle] || puzzles[0];
      if (picker) picker.value = String(lastPuzzle);
      words = [];
      puzzle.groups.forEach(function (g, gi) { g.words.forEach(function (w) { words.push({ text: w, group: gi }); }); });
      words = PuzzleLab.shuffle(words);
      selected = []; solved = []; mistakes = 0; done = false; guessed = {};
      setMessage("", "");
      againBtn.hidden = true;
      [shuffleBtn, clearBtn, checkBtn].forEach(function (b) { b.hidden = false; });
      drawAll();
    }

    function setMessage(text, kind) {
      message.textContent = text;
      message.className = "message" + (kind ? " " + kind : "");
    }

    function drawSolved() {
      solvedBox.innerHTML = "";
      solved.forEach(function (gi) {
        var g = puzzle.groups[gi];
        solvedBox.appendChild(el("div", { class: "cm-group g" + gi }, [
          el("strong", { text: g.name }),
          el("span", { text: g.words.join(", ") })
        ]));
      });
    }

    function drawGrid() {
      grid.innerHTML = "";
      words.forEach(function (w) {
        if (solved.indexOf(w.group) !== -1) return;
        var isSel = selected.indexOf(w) !== -1;
        grid.appendChild(el("button", {
          type: "button", class: "cm-word",
          "aria-pressed": isSel ? "true" : "false",
          disabled: done,
          text: w.text,
          onclick: function () { toggle(w); }
        }));
      });
      checkBtn.disabled = selected.length !== 4 || done;
      clearBtn.disabled = selected.length === 0 || done;
    }

    function drawMistakes() {
      mistakesBox.innerHTML = "";
      mistakesBox.appendChild(el("span", { class: "label", text: "Mistakes left:" }));
      for (var i = 0; i < MAX_MISTAKES; i++) {
        mistakesBox.appendChild(el("span", { class: "cm-dot" + (i < MAX_MISTAKES - mistakes ? "" : " used"), "aria-hidden": "true" }));
      }
      mistakesBox.appendChild(el("span", { class: "sr-only", text: String(MAX_MISTAKES - mistakes) }));
    }

    function drawAll() { drawSolved(); drawGrid(); drawMistakes(); }

    function toggle(w) {
      if (done) return;
      var i = selected.indexOf(w);
      if (i !== -1) selected.splice(i, 1);
      else if (selected.length < 4) selected.push(w);
      setMessage("", "");
      drawGrid();
    }

    function check() {
      if (selected.length !== 4) return;
      var key = selected.map(function (w) { return w.text; }).sort().join("|");
      if (guessed[key]) { setMessage("You already tried those 4.", "bad"); return; }
      guessed[key] = true;

      var counts = {};
      selected.forEach(function (w) { counts[w.group] = (counts[w.group] || 0) + 1; });
      var best = Math.max.apply(null, Object.keys(counts).map(function (k) { return counts[k]; }));

      if (best === 4) {
        solved.push(selected[0].group);
        selected = [];
        if (solved.length === 4) {
          done = true;
          setMessage(mistakes === 0 ? "Perfect! No mistakes!" : "You found all 4 groups!", "good");
          finish();
        } else {
          setMessage("Yes! You found a group.", "good");
        }
        drawAll();
        return;
      }

      mistakes++;
      if (mistakes >= MAX_MISTAKES) {
        done = true;
        // Show the groups that were not found.
        puzzle.groups.forEach(function (g, gi) { if (solved.indexOf(gi) === -1) solved.push(gi); });
        selected = [];
        setMessage("Good try! Here are the groups.", "bad");
        finish();
      } else {
        setMessage(best === 3 ? "So close! One word is in the wrong group." : "Not quite. Try a different mix.", "bad");
      }
      drawAll();
    }

    function finish() {
      [shuffleBtn, clearBtn, checkBtn].forEach(function (b) { b.hidden = true; });
      againBtn.hidden = false;
    }

    newGame();
  }

  PuzzleLab.registerGame({
    id: "category-match",
    title: "Category Match",
    description: "Sort 16 words into 4 groups. What do they have in common?",
    accent: 2,
    mount: mount
  });
})();

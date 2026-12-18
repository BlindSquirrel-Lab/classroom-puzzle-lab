// Category Match: sort 16 words into 4 groups of 4.
// Puzzles (with optional level tags) come from the Teacher Content Pack.
//
// Levels:
//   Easy      - the 4 group names are shown, 6 mistakes allowed.
//   Medium    - group names hidden, 4 mistakes, "So close!" when one word is off.
//   Challenge - group names hidden, 3 mistakes, no "So close!" help.
//   ESL       - same help as Easy, with everyday English puzzles (content/esl-content.js).
(function () {
  var el = PuzzleLab.el;
  var RULES = {
    esl:       { mistakes: 6, showNames: true,  oneAway: true },
    easy:      { mistakes: 6, showNames: true,  oneAway: true },
    medium:    { mistakes: 4, showNames: false, oneAway: true },
    challenge: { mistakes: 3, showNames: false, oneAway: false }
  };
  var lastPuzzle = 0;

  function mount(root, pack, levelInfo) {
    var allPuzzles = pack.categoryMatch.puzzles;
    var eslPuzzles = (window.ESL_CONTENT && window.ESL_CONTENT.categoryMatch) || [];
    if (!allPuzzles.length && !eslPuzzles.length) {
      root.appendChild(el("p", { class: "empty-note", text: "There are no category puzzles yet. Ask your teacher to add some to the content pack." }));
      return;
    }

    var level = levelInfo.level, rules = RULES[level], puzzles = [];
    var puzzle, words, selected, solved, mistakes, done, guessed;

    root.appendChild(el("p", { class: "how-to", text: "Find 4 groups of 4 words that go together. Pick 4 words, then press Check." }));
    var levels = PuzzleLab.levelPicker("category-match", levelInfo, function (lv) { level = lv; rules = RULES[lv]; lastPuzzle = 0; setupLevel(); });
    root.appendChild(levels);

    var picker = el("select", { id: "cm-picker", onchange: function () {
      // Leaving a puzzle partway through counts as a miss for mastery.
      if (!done && (mistakes > 0 || solved.length > 0)) levels.mastery.result(false);
      lastPuzzle = Number(picker.value);
      newGame();
    } });
    var pickerWrap = el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "cm-picker", text: "Puzzle:" }), picker]);
    var noPuzzles = el("p", { class: "empty-note", hidden: true });
    var namesBox = el("p", { class: "cm-names", hidden: true });
    root.appendChild(pickerWrap);
    root.appendChild(noPuzzles);
    root.appendChild(namesBox);

    var solvedBox = el("div", { class: "cm-solved", "aria-live": "polite" });
    var grid = el("div", { class: "cm-grid", role: "group", "aria-label": "Words" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var mistakesBox = el("div", { class: "cm-mistakes" });
    var shuffleBtn = el("button", { type: "button", class: "btn", text: "Shuffle", onclick: function () { words = PuzzleLab.shuffle(words); drawGrid(); } });
    var clearBtn = el("button", { type: "button", class: "btn", text: "Deselect all", onclick: function () { selected = []; drawGrid(); } });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    // Present mode (teacher at the board): a button to show every group.
    var showBtn = el("button", { type: "button", class: "btn", text: "Show groups", hidden: !PuzzleLab.presenting(), onclick: function () {
      if (done) return;
      done = true;
      puzzle.groups.forEach(function (g, gi) { if (solved.indexOf(gi) === -1) solved.push(gi); });
      selected = [];
      setMessage("Here are all 4 groups.", "");
      finish();
      drawAll();
    } });
    var againBtn = el("button", {
      type: "button", class: "btn btn-primary", hidden: true,
      text: puzzles.length > 1 ? "Next puzzle" : "Play again",
      onclick: function () { lastPuzzle = (lastPuzzle + 1) % puzzles.length; newGame(); }
    });

    var playArea = el("div", {}, [solvedBox, grid, mistakesBox, message,
      el("div", { class: "button-row" }, [shuffleBtn, clearBtn, checkBtn, showBtn, againBtn])]);
    root.appendChild(playArea);

    // Pick the puzzles for this level and fill the puzzle menu.
    function setupLevel() {
      puzzles = level === "esl" ? eslPuzzles : PuzzleLab.forLevel(allPuzzles, level);
      picker.innerHTML = "";
      puzzles.forEach(function (p, i) { picker.appendChild(el("option", { value: String(i), text: p.title })); });
      pickerWrap.hidden = puzzles.length < 2;
      againBtn.textContent = puzzles.length > 1 ? "Next puzzle" : "Play again";
      if (!puzzles.length) {
        noPuzzles.textContent = "There are no puzzles for the " + PuzzleLab.LEVEL_NAMES[level] + " level yet. Ask your teacher to add some.";
        noPuzzles.hidden = false;
        playArea.hidden = true;
        namesBox.hidden = true;
        return;
      }
      noPuzzles.hidden = true;
      playArea.hidden = false;
      newGame();
    }

    function newGame() {
      if (lastPuzzle >= puzzles.length) lastPuzzle = 0;
      puzzle = puzzles[lastPuzzle];
      picker.value = String(lastPuzzle);
      namesBox.hidden = !rules.showNames;
      namesBox.textContent = "Groups to find: " + PuzzleLab.shuffle(puzzle.groups.map(function (g) { return g.name; })).join("  ·  ");
      words = [];
      puzzle.groups.forEach(function (g, gi) { g.words.forEach(function (w) { words.push({ text: w, group: gi }); }); });
      words = PuzzleLab.shuffle(words);
      selected = []; solved = []; mistakes = 0; done = false; guessed = {};
      setMessage("", "");
      againBtn.hidden = true;
      [shuffleBtn, clearBtn, checkBtn].forEach(function (b) { b.hidden = false; });
      showBtn.hidden = !PuzzleLab.presenting();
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
      for (var i = 0; i < rules.mistakes; i++) {
        mistakesBox.appendChild(el("span", { class: "cm-dot" + (i < rules.mistakes - mistakes ? "" : " used"), "aria-hidden": "true" }));
      }
      mistakesBox.appendChild(el("span", { class: "sr-only", text: String(rules.mistakes - mistakes) }));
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
          levels.mastery.result(true);
        } else {
          setMessage("Yes! You found a group.", "good");
        }
        drawAll();
        return;
      }

      mistakes++;
      if (mistakes >= rules.mistakes) {
        done = true;
        // Show the groups that were not found.
        puzzle.groups.forEach(function (g, gi) { if (solved.indexOf(gi) === -1) solved.push(gi); });
        selected = [];
        setMessage("Good try! Here are the groups.", "bad");
        finish();
        levels.mastery.result(false);
      } else {
        setMessage(rules.oneAway && best === 3 ? "So close! One word is in the wrong group." : "Not quite. Try a different mix.", "bad");
      }
      drawAll();
    }

    function finish() {
      [shuffleBtn, clearBtn, checkBtn, showBtn].forEach(function (b) { b.hidden = true; });
      againBtn.hidden = false;
    }

    setupLevel();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { puzzle: puzzle }; };
  }

  PuzzleLab.registerGame({
    id: "category-match",
    esl: true,
    tagline: "Sort 16 words into 4 groups",
    settingsKey: "categoryMatch",
    defaultLevel: "medium",
    title: "Category Match",
    description: "Sort 16 words into 4 groups. What do they have in common?",
    accent: 2,
    mount: mount
  });
})();

// Crossword: words and clues from the Teacher Content Pack, laid out fresh each time.
// Uses the pack's crossword lists, plus a "Word Guess words" list made from
// Word Guess words that have a clue.
//
// Levels:
//   Easy      - about 6 words, word bank shown, first letters filled in, 3 reveals.
//   Medium    - about 8 words, 2 reveals, Check marks wrong letters.
//   Challenge - up to 12 words, no reveals, Check only says how many are wrong.
//   ESL       - same help as Easy, with the English-learner word packs.
// The other levels also list the Grade 4 to College word packs.
(function () {
  var el = PuzzleLab.el;
  var RULES = {
    esl:       { count: 6,  maxSize: 10, firstLetters: true,  bank: true,  reveals: 3, check: "mark" },
    easy:      { count: 6,  maxSize: 10, firstLetters: true,  bank: true,  reveals: 3, check: "mark" },
    medium:    { count: 8,  maxSize: 12, firstLetters: false, bank: false, reveals: 2, check: "mark" },
    challenge: { count: 12, maxSize: 14, firstLetters: false, bank: false, reveals: 0, check: "count" }
  };
  var lastList = 0;

  // All word lists for a level: the teacher's crossword lists, then Word Guess words with clues.
  function listsFor(pack, level) {
    var kit = window.WordKit, max = RULES[level].maxSize;
    function fromPack(p, title) { return { title: title, words: kit.listWords(p, { clues: true, phrases: level === "esl", max: max }) }; }
    if (level === "esl") return kit ? kit.esl.map(function (p) { return fromPack(p, p.name); }) : [];
    var lists = PuzzleLab.forLevel(pack.crossword.puzzles, level).map(function (p) {
      return { title: p.title, words: p.words };
    });
    var wg = PuzzleLab.forLevel(pack.wordGuess.words, level).filter(function (w) { return w.hint; })
      .map(function (w) { return { word: w.word, clue: w.hint }; });
    if (wg.length >= 4) lists.push({ title: "Word Guess words", words: wg });
    if (kit) kit.grades.forEach(function (p) { lists.push(fromPack(p, p.name + " words")); });
    return lists;
  }

  function mount(root, pack, levelInfo) {
    var level = levelInfo.level, rules = RULES[level], lists = [], board = null;

    root.appendChild(el("p", { class: "how-to", text: "Read a clue, tap its squares, and type the answer. Tap a square twice to switch between Across and Down." }));
    var levels = PuzzleLab.levelPicker("crossword", levelInfo, function (lv) { level = lv; rules = RULES[lv]; lastList = 0; setupLevel(); });
    root.appendChild(levels);

    var picker = el("select", { id: "cw-picker", onchange: function () { giveUpIfStarted(); lastList = Number(picker.value); newGame(); } });
    var pickerWrap = el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "cw-picker", text: "Word list:" }), picker]);
    var empty = el("p", { class: "empty-note", hidden: true });
    var holder = el("div");
    root.appendChild(empty);
    root.appendChild(holder);

    function giveUpIfStarted() {
      // Leaving a started puzzle counts as a miss for mastery.
      if (board && board.started()) levels.mastery.result(false);
    }

    function setupLevel() {
      lists = listsFor(pack, level);
      picker.innerHTML = "";
      lists.forEach(function (l, i) { picker.appendChild(el("option", { value: String(i), text: l.title + " (" + l.words.length + " words)" })); });
      pickerWrap.hidden = lists.length < 2;
      if (!lists.length) {
        if (board) board.destroy();
        board = null;
        holder.innerHTML = "";
        empty.textContent = "There are no crossword words for the " + PuzzleLab.LEVEL_NAMES[level] + " level yet. Ask your teacher to add some.";
        empty.hidden = false;
        return;
      }
      empty.hidden = true;
      newGame();
    }

    function newGame() {
      if (lastList >= lists.length) lastList = 0;
      picker.value = String(lastList);
      var chosen = PuzzleLab.shuffle(lists[lastList].words).slice(0, rules.count);
      var layout = GridLayout.build(chosen.map(function (w) { return w.word; }), { maxSize: rules.maxSize });
      var clues = layout.entries.map(function (e) { return chosen[e.index].clue; });
      var givens = {};
      if (rules.firstLetters) layout.entries.forEach(function (e) { givens[e.row + "," + e.col] = true; });

      var bank = null, bankItems = [];
      if (rules.bank) {
        bank = el("div", { class: "cw-bank" }, [el("h3", { class: "gp-head", text: "Word bank" })]);
        var ul = el("ul", { class: "cw-bank-list" });
        layout.entries.map(function (e, i) { return { word: chosen[e.index].word, i: i }; })
          .sort(function (a, b) { return a.word < b.word ? -1 : 1; })
          .forEach(function (x) {
            var li = el("li", { text: x.word.toLowerCase() });
            bankItems.push({ li: li, i: x.i });
            ul.appendChild(li);
          });
        bank.appendChild(ul);
      }

      if (board) board.destroy();
      holder.innerHTML = "";
      board = GridPlay.create({
        layout: layout,
        clues: clues,
        keys: "letters",
        givens: givens,
        checkMode: rules.check,
        reveals: rules.reveals,
        sideTop: el("div", {}, [pickerWrap, bank]),
        extraButtons: [el("button", { type: "button", class: "btn btn-primary", text: "New puzzle", onclick: function () { giveUpIfStarted(); newGame(); } })],
        onChange: function () {
          bankItems.forEach(function (b) { b.li.className = board.entryCorrect(b.i) ? "used" : ""; });
        },
        onWin: function () { levels.mastery.result(true); },
        onGiveUp: function () { levels.mastery.result(false); }
      });
      holder.appendChild(board.node);
    }

    setupLevel();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { board: board }; };
    return function () { if (board) board.destroy(); };
  }

  PuzzleLab.registerGame({
    id: "crossword",
    esl: true,
    tagline: "Fill in words from clues",
    settingsKey: "crossword",
    defaultLevel: "easy",
    title: "Crossword",
    description: "Read the clues and fill in the words. Where words cross, they share a letter.",
    accent: 1,
    mount: mount
  });
})();

// Teacher page, "Use my own words": fill-in boxes instead of typing a pack by hand.
// Each game's words sit in a section that opens and closes. Typing changes the pack
// being edited (TeacherPage.getWork()); the checker below lists any problems.
(function () {
  var T = window.TeacherPage, make = T.make;
  var $ = function (id) { return document.getElementById(id); };
  var LEVELS = [["", "Any level"], ["easy", "Easy"], ["medium", "Medium"], ["challenge", "Challenge"]];
  var LEVELS4 = [["", "Any level"], ["easy", "Easy"], ["medium", "Medium"], ["intermediate", "Intermediate"], ["challenge", "Challenge"]];
  var open = {}; // which sections are open, kept across re-draws

  function input(value, label, onInput, attrs) {
    var n = make("input", Object.assign({ type: "text", class: "text-in", "aria-label": label }, attrs || {}));
    n.value = value || "";
    n.addEventListener("input", function () { onInput(n.value); T.changed(); });
    return n;
  }
  function levelSelect(value, label, onChange, choices) {
    var s = make("select", { "aria-label": label, class: "level-in" });
    (choices || LEVELS).forEach(function (l) { s.appendChild(make("option", { value: l[0] }, l[1])); });
    s.value = value || "";
    s.addEventListener("change", function () { onChange(s.value); T.changed(); });
    return s;
  }
  function button(text, label, onClick, cls) {
    var b = make("button", { type: "button", class: "btn " + (cls || ""), "aria-label": label || text }, text);
    b.addEventListener("click", function () { onClick(); T.changed(); });
    return b;
  }
  function removeBtn(label, list, i) { return button("✕", label, function () { list.splice(i, 1); render(); }, "btn-x"); }
  // Add a row, re-draw, and put the cursor in the new row's first box.
  function adder(text, list, blank, focusSel) {
    return button(text, null, function () {
      list.push(blank());
      render();
      var all = document.querySelectorAll(focusSel);
      if (all.length) all[all.length - 1].focus();
    }, "btn-add");
  }
  function section(key, title, count, help, body) {
    var d = make("details", { class: "word-section" });
    if (open[key]) d.open = true;
    d.addEventListener("toggle", function () { open[key] = d.open; });
    d.appendChild(make("summary", {}, title + " (" + count + ")"));
    if (help) d.appendChild(make("p", { class: "how-to word-help" }, help));
    body.forEach(function (n) { if (n) d.appendChild(n); });
    return d;
  }
  function row(kids, cls) { var r = make("div", { class: "word-row " + (cls || "") }); kids.forEach(function (k) { if (k) r.appendChild(k); }); return r; }

  function render() {
    var w = T.getWork(), wrap = $("word-forms");
    wrap.innerHTML = "";
    var name = $("pack-name");
    name.value = w.packName && w.packName !== "Untitled Pack" ? w.packName : "";
    name.oninput = function () { T.getWork().packName = name.value; T.changed(); };

    // Word Guess
    var wg = w.wordGuess.words;
    wrap.appendChild(section("wg", "Word Guess words", wg.length,
      "Words of 4, 5, 6 or 7 letters, letters only. A clue is a hint students can ask for. Crossword also uses words that have a clue, and Word Search uses all of them.",
      wg.map(function (x, i) {
        return row([
          input(x.word, "Word " + (i + 1), function (v) { x.word = v; }, { class: "text-in word-in wg-word", maxlength: "7", autocapitalize: "characters" }),
          input(x.hint, "Clue for word " + (i + 1), function (v) { x.hint = v; }, { class: "text-in clue-in", placeholder: "Clue (optional)" }),
          levelSelect(x.level, "Level for word " + (i + 1), function (v) { x.level = v; }),
          removeBtn("Remove word " + (i + 1), wg, i)
        ]);
      }).concat([adder("+ Add a word", wg, function () { return { word: "", hint: "", level: "" }; }, ".wg-word")])));

    // Category Match
    var cm = w.categoryMatch.puzzles;
    wrap.appendChild(section("cm", "Category Match puzzles", cm.length,
      "Each puzzle has 4 groups of 4 words. Students sort the 16 words into the groups. A word can be used only once in a puzzle.",
      cm.map(function (q, i) {
        var box = make("fieldset", { class: "word-card" });
        box.appendChild(make("legend", {}, "Puzzle " + (i + 1)));
        box.appendChild(row([
          input(q.title, "Puzzle " + (i + 1) + " title", function (v) { q.title = v; }, { class: "text-in cm-title", placeholder: "Puzzle title" }),
          levelSelect(q.level, "Level for puzzle " + (i + 1), function (v) { q.level = v; }),
          button("Remove puzzle", "Remove puzzle " + (i + 1), function () { cm.splice(i, 1); render(); })
        ]));
        q.groups.forEach(function (g, gi) {
          box.appendChild(row([
            input(g.name, "Puzzle " + (i + 1) + " group " + (gi + 1) + " name", function (v) { g.name = v; }, { class: "text-in group-in", placeholder: "Group " + (gi + 1) + " name" })
          ].concat(g.words.map(function (wd, wi) {
            return input(wd, "Puzzle " + (i + 1) + " group " + (gi + 1) + " word " + (wi + 1), function (v) { g.words[wi] = v; }, { class: "text-in tw-cm-word", placeholder: "word" });
          })), "cm-row"));
        });
        return box;
      }).concat([adder("+ Add a puzzle", cm, function () {
        return { title: "", level: "", groups: [0, 1, 2, 3].map(function () { return { name: "", words: ["", "", "", ""] }; }) };
      }, ".cm-title")])));

    // Crossword
    var cw = w.crossword.puzzles;
    wrap.appendChild(section("cw", "Crossword lists", cw.length,
      "Each list is one crossword: at least 3 words (3 to 12 letters), each with a clue.",
      cw.map(function (q, i) {
        var box = make("fieldset", { class: "word-card" });
        box.appendChild(make("legend", {}, "Crossword list " + (i + 1)));
        box.appendChild(row([
          input(q.title, "Crossword list " + (i + 1) + " title", function (v) { q.title = v; }, { class: "text-in cw-title", placeholder: "List title" }),
          levelSelect(q.level, "Level for crossword list " + (i + 1), function (v) { q.level = v; }),
          button("Remove list", "Remove crossword list " + (i + 1), function () { cw.splice(i, 1); render(); })
        ]));
        q.words.forEach(function (x, wi) {
          box.appendChild(row([
            input(x.word, "List " + (i + 1) + " word " + (wi + 1), function (v) { x.word = v; }, { class: "text-in word-in cw-word-" + i, maxlength: "12" }),
            input(x.clue, "Clue for list " + (i + 1) + " word " + (wi + 1), function (v) { x.clue = v; }, { class: "text-in clue-in", placeholder: "Clue" }),
            removeBtn("Remove word " + (wi + 1) + " from crossword list " + (i + 1), q.words, wi)
          ]));
        });
        box.appendChild(adder("+ Add a word", q.words, function () { return { word: "", clue: "" }; }, ".cw-word-" + i));
        return box;
      }).concat([adder("+ Add a crossword list", cw, function () { return { title: "", level: "", words: [{ word: "", clue: "" }, { word: "", clue: "" }, { word: "", clue: "" }] }; }, ".cw-title")])));

    // Word Search
    var ws = w.wordSearch.puzzles;
    wrap.appendChild(section("ws", "Word Search lists", ws.length,
      "Each list is one word search: at least 4 words, 3 to 12 letters each. Put commas between words, or one word on each line.",
      ws.map(function (q, i) {
        var box = make("fieldset", { class: "word-card" });
        box.appendChild(make("legend", {}, "Word Search list " + (i + 1)));
        box.appendChild(row([
          input(q.title, "Word Search list " + (i + 1) + " title", function (v) { q.title = v; }, { class: "text-in ws-title", placeholder: "List title" }),
          levelSelect(q.level, "Level for word search list " + (i + 1), function (v) { q.level = v; }),
          button("Remove list", "Remove word search list " + (i + 1), function () { ws.splice(i, 1); render(); })
        ]));
        var ta = make("textarea", { class: "tw-ws-words", "aria-label": "Words for word search list " + (i + 1), placeholder: "desk, pencil, ruler, eraser" });
        ta.value = q.words.join(", ");
        ta.addEventListener("input", function () { q.words = ta.value.split(/[,\n]/); T.changed(); });
        box.appendChild(ta);
        return box;
      }).concat([adder("+ Add a word search list", ws, function () { return { title: "", level: "", words: [] }; }, ".ws-title")])));

    // Cipher Lab
    var cl = w.cipherLab.messages;
    var only = make("input", { type: "checkbox", id: "cl-only" });
    only.checked = w.cipherLab.useOnlyMyMessages;
    only.addEventListener("change", function () { T.getWork().cipherLab.useOnlyMyMessages = only.checked; T.changed(); });
    var onlyLabel = make("label", { for: "cl-only", class: "lock-label only-label" });
    onlyLabel.appendChild(only);
    onlyLabel.appendChild(make("span", {}, "Use only my messages (leave the built-in messages out)"));
    wrap.appendChild(section("cl", "Cipher Lab secret messages", cl.length,
      "Short messages students decode. Letters, spaces and . , ! ? ' - only. The clue is optional.",
      cl.map(function (x, i) {
        return row([
          input(x.message, "Message " + (i + 1), function (v) { x.message = v; }, { class: "text-in msg-in cl-msg", maxlength: "160" }),
          input(x.clue, "Clue for message " + (i + 1), function (v) { x.clue = v; }, { class: "text-in clue-in", placeholder: "Clue (optional)" }),
          levelSelect(x.level, "Level for message " + (i + 1), function (v) { x.level = v; }),
          removeBtn("Remove message " + (i + 1), cl, i)
        ]);
      }).concat([adder("+ Add a message", cl, function () { return { message: "", clue: "", level: "" }; }, ".cl-msg"), onlyLabel])));

    // Silly Stories
    var ss = w.sillyStories.stories;
    var ssOnly = make("input", { type: "checkbox", id: "ss-only" });
    ssOnly.checked = w.sillyStories.useOnlyMyStories;
    ssOnly.addEventListener("change", function () { T.getWork().sillyStories.useOnlyMyStories = ssOnly.checked; T.changed(); });
    var ssOnlyLabel = make("label", { for: "ss-only", class: "lock-label only-label" });
    ssOnlyLabel.appendChild(ssOnly);
    ssOnlyLabel.appendChild(make("span", {}, "Use only my stories (leave the built-in stories out)"));
    var ssCheck = make("input", { type: "checkbox", id: "ss-check" });
    ssCheck.checked = w.sillyStories.checkWords !== false;
    ssCheck.addEventListener("change", function () { T.getWork().sillyStories.checkWords = ssCheck.checked; T.changed(); });
    var ssCheckLabel = make("label", { for: "ss-check", class: "lock-label only-label" });
    ssCheckLabel.appendChild(ssCheck);
    ssCheckLabel.appendChild(make("span", {}, "\"Look again\" check: point out words that may be misspelled or the wrong kind of word (students can always keep their word)"));
    wrap.appendChild(section("ss", "Silly Stories", ss.length,
      "Write a short story and put each blank in square brackets, like [noun], [verb], [adjective], [plural noun], [place], [number], [verb ending in -ing], [adverb], [past-tense verb], [silly name] or [exclamation]. Students fill in every blank, then see the story. Up to 20 blanks.",
      ss.map(function (x, i) {
        var box = make("fieldset", { class: "word-card" });
        box.appendChild(make("legend", {}, "Story " + (i + 1)));
        box.appendChild(row([
          input(x.title, "Story " + (i + 1) + " title", function (v) { x.title = v; }, { class: "text-in ss-title-in", placeholder: "Story title" }),
          levelSelect(x.level, "Level for story " + (i + 1), function (v) { x.level = v; }, LEVELS4),
          button("Remove story", "Remove story " + (i + 1), function () { ss.splice(i, 1); render(); })
        ]));
        var ta = make("textarea", { class: "tw-ss-story", "aria-label": "Story " + (i + 1), placeholder: "On field day, I ran to the [noun] and found a [adjective] [noun]..." });
        ta.value = x.story;
        ta.addEventListener("input", function () { x.story = ta.value; T.changed(); });
        box.appendChild(ta);
        return box;
      }).concat([adder("+ Add a story", ss, function () { return { title: "", story: "", level: "" }; }, ".ss-title-in"), ssOnlyLabel, ssCheckLabel])));

    wrap.appendChild(make("p", { class: "how-to word-help" },
      "Fraction Lab problems can still be added in a pack file (see Pack files and the Teacher guide)."));
    check();
  }

  function check() {
    var result = PackLoader.validate(T.mine()), list = $("words-checks");
    list.innerHTML = "";
    result.errors.forEach(function (t) { list.appendChild(T.li("Problem: " + t, "err")); });
    result.warnings.forEach(function (t) { list.appendChild(T.li("Note: " + t)); });
    if (result.errors.length) T.msg("words-message", "Some parts will be skipped. See the problems below.", "bad");
    else if (result.warnings.length) T.msg("words-message", "Almost there. See the notes below.", "");
    else T.msg("words-message", "Everything checks out.", "good");
  }

  window.TeacherWords = { render: render, check: check };
  render();
})();

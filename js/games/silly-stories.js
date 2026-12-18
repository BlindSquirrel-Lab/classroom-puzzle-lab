// Silly Stories: students type words (a noun, a verb, an adjective ...) without
// seeing the story, then the story appears with their words in it.
// Practice with parts of speech. Stories come from content/silly-stories.js,
// plus a teacher's own stories from the pack ("sillyStories").
//
// Levels (each level adds new kinds of words):
//   Easy          - noun, verb, adjective. 6 blanks. Word bank under every blank.
//   Medium        - adds plural noun, place, number, verb ending in -ing. 8 blanks.
//                   Word bank behind a "Show word bank" button.
//   Intermediate  - adds adverb and past-tense verb. 10 blanks. No word bank.
//   Challenge     - adds a made-up name, exclamation, -er and -est words. 12 blanks.
//   ESL           - same as Easy, with everyday stories (content/esl-content.js).
// Blanks that are not asked keep the story's own word.
// Word bank menu (Easy, Medium, ESL): silly words, or nouns, verbs,
// adjectives and adverbs from a word pack (content/word-packs.js). Other
// blank types (plural, place, number ...) keep the silly words.
(function () {
  var el = PuzzleLab.el;
  var LEVELS = ["easy", "medium", "intermediate", "challenge"];
  var RULES = {
    easy:         { count: 6,  bank: "open" },
    medium:       { count: 8,  bank: "button" },
    intermediate: { count: 10, bank: "none" },
    challenge:    { count: 12, bank: "none" }
  };

  // Each kind of word: the level it starts at, its name, a hint, and word-bank words.
  var TYPES = {
    noun:      { level: 0, name: "Noun", hint: "A person, place, or thing, like dragon or sock.",
                 bank: ["pizza", "dragon", "sock", "robot", "cupcake", "umbrella", "pickle", "trampoline", "banana", "teapot", "skateboard", "unicorn"] },
    verb:      { level: 0, name: "Verb", hint: "An action word, something you can do, like jump or sing.",
                 bank: ["jump", "wiggle", "sneeze", "dance", "giggle", "swim", "juggle", "tiptoe", "sing", "hop", "shout", "spin"] },
    adjective: { level: 0, name: "Adjective", hint: "A describing word, like fuzzy or gigantic.",
                 bank: ["fuzzy", "sparkly", "gigantic", "stinky", "purple", "slimy", "tiny", "grumpy", "bouncy", "squishy", "shiny", "silly"] },
    plural:    { level: 1, name: "Plural noun", hint: "More than one thing, like socks or puppies.",
                 bank: ["socks", "tacos", "puppies", "balloons", "pancakes", "dinosaurs", "marshmallows", "crayons", "noodles", "bubbles"] },
    place:     { level: 1, name: "Place", hint: "Somewhere you could go, like a volcano or the moon.",
                 bank: ["the moon", "a volcano", "a pickle factory", "the bottom of the ocean", "a bubble bath", "Antarctica", "a giant's sock drawer", "a haunted castle", "a whale's belly", "a bouncy castle"] },
    number:    { level: 1, name: "Number", hint: "Any number, like 7 or 100.",
                 bank: ["2", "5", "12", "47", "99", "100", "365", "1,000"] },
    ing:       { level: 1, name: "Verb ending in -ing", hint: "An action word that ends in -ing, like dancing.",
                 bank: ["dancing", "sneezing", "giggling", "wobbling", "singing", "hopping", "snoring", "spinning", "juggling", "hiccuping"] },
    adverb:    { level: 2, name: "Adverb", hint: "Tells how something is done. Many end in -ly, like quickly.",
                 bank: ["quickly", "loudly", "quietly", "sleepily", "wildly", "gently", "proudly", "nervously", "happily", "sneakily"] },
    past:      { level: 2, name: "Past-tense verb", hint: "An action that already happened, like jumped or ran.",
                 bank: ["jumped", "wiggled", "sneezed", "danced", "tripped", "galloped", "tumbled", "squeaked", "rolled", "bounced"] },
    name:      { level: 3, name: "Silly name", hint: "Make up a name for a character, like Captain Noodle.",
                 bank: ["Captain Noodle", "Princess Pickle", "Mr. Muffin", "Dr. Zigzag", "Lady Sparkles", "Sir Waffles"] },
    exclaim:   { level: 3, name: "Exclamation", hint: "A word you shout when you are surprised, like Wow or Yikes.",
                 bank: ["Wow", "Yikes", "Oh no", "Hooray", "Holy guacamole", "Whoa", "Yippee", "Oops", "Ta-da", "Eek"] },
    er:        { level: 3, name: "Comparing word (-er)", hint: "A describing word that compares two things, like bigger or faster.",
                 bank: ["bigger", "faster", "smellier", "sillier", "louder", "smaller", "fluffier", "taller", "stranger", "bouncier"] },
    est:       { level: 3, name: "Most word (-est)", hint: "A describing word that means the most, like biggest or silliest.",
                 bank: ["biggest", "silliest", "smelliest", "loudest", "tiniest", "weirdest", "fluffiest", "fastest", "sparkliest", "best"] }
  };
  // Other ways teachers might write a blank, e.g. [plural noun] or [past-tense verb].
  var ALIASES = {
    "plural noun": "plural", "plural nouns": "plural", "nouns": "plural",
    "verb ending in ing": "ing", "verb ing": "ing", "ing verb": "ing", "ing word": "ing",
    "past tense verb": "past", "past verb": "past", "verb past tense": "past", "past tense": "past",
    "silly name": "name", "proper noun": "name", "person": "name", "name of a person": "name",
    "exclamation": "exclaim", "interjection": "exclaim",
    "comparing word": "er", "er word": "er", "adjective er": "er", "comparative": "er", "comparative adjective": "er",
    "most word": "est", "est word": "est", "adjective est": "est", "superlative": "est", "superlative adjective": "est",
    "a place": "place", "a number": "number", "describing word": "adjective", "action word": "verb", "action verb": "verb"
  };
  function typeKey(label) {
    var k = String(label || "").toLowerCase().replace(/[^a-z]+/g, " ").trim();
    if (TYPES[k]) return k;
    return ALIASES[k] || "";
  }

  // Splits a story into text pieces and blanks. {a} becomes an "article" piece.
  function parseStory(text) {
    var parts = [], re = /\{a\}|\[([^\]|]+)(?:\|([^\]]*))?\]/g, last = 0, m, n = 0;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push({ text: text.slice(last, m.index) });
      if (m[0] === "{a}") parts.push({ article: true });
      else {
        var label = m[1].trim(), key = typeKey(label);
        parts.push({ blank: n++, label: label, type: key, given: (m[2] || "").trim() });
      }
      last = re.lastIndex;
    }
    if (last < text.length) parts.push({ text: text.slice(last) });
    return parts;
  }

  // All stories for this pack and level: built-in ones (unless the teacher turned them
  // off) plus the teacher's own, which go under the theme "From your teacher".
  function storiesFor(pack, level, esl) {
    if (esl) return (window.ESL_CONTENT && window.ESL_CONTENT.stories) || [];
    var mine = PuzzleLab.forLevel(pack.sillyStories.stories, level).map(function (s) {
      return { title: s.title, theme: "From your teacher", story: s.story, teacher: true };
    });
    var built = pack.sillyStories.useOnlyMyStories && mine.length ? [] : (window.SILLY_STORIES || []);
    return mine.concat(built);
  }

  // Which blanks to ask. Built-in stories: blanks the level allows, with the level's
  // new kinds of words first, up to the level's count. Teacher stories: every blank.
  function chooseBlanks(parts, level, teacher) {
    var blanks = parts.filter(function (p) { return p.label !== undefined; });
    if (teacher) return blanks;
    var lv = LEVELS.indexOf(level), count = RULES[level].count;
    var ok = blanks.filter(function (b) { return !b.type || TYPES[b.type].level <= lv; });
    var fresh = PuzzleLab.shuffle(ok.filter(function (b) { return b.type && TYPES[b.type].level === lv; }));
    var older = PuzzleLab.shuffle(ok.filter(function (b) { return !(b.type && TYPES[b.type].level === lv); }));
    var take = fresh.slice(0, Math.ceil(count / 2));
    take = take.concat(PuzzleLab.shuffle(older.concat(fresh.slice(take.length))).slice(0, count - take.length));
    return take.sort(function (a, b) { return a.blank - b.blank; });
  }

  function startsSentence(before) {
    var t = before.replace(/\s+$/, "");
    if (!t) return true;
    if (/[.!?]["”]?$/.test(t)) return true;
    // an opening quote: "He said, "  ->  capital letter after it
    return /(^|[\s(])["“]$/.test(t);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function mount(root, pack, levelInfo) {
    // The ESL level plays like Easy, with everyday stories.
    var esl = levelInfo.level === "esl";
    var level = esl ? "easy" : levelInfo.level, story = null, parts = [], asked = [], inputs = [], themeChoice = "", lastTitle = "";
    var checking = !!window.WordCheck && pack.sillyStories.checkWords !== false;
    var speech = window.speechSynthesis && window.SpeechSynthesisUtterance && pack.settings.sound !== "never";

    root.appendChild(el("p", { class: "how-to", text: "Type a word for each blank. Don't peek at the story! When you're done, press Show my story to see what you made." }));
    var levels = PuzzleLab.levelPicker("silly-stories", levelInfo, function (lv) { esl = lv === "esl"; level = esl ? "easy" : lv; themeChoice = ""; fillBankMenu(); newStory(); });
    root.appendChild(levels);

    var kit = window.WordKit, bankChoice = "";
    var bankSel = el("select", { id: "ss-bank", onchange: function () {
      bankChoice = bankSel.value;
      if (!story) return;
      var vals = inputs.map(function (i) { return i.value; });
      showForm(null);
      inputs.forEach(function (i, k) { i.value = vals[k] || ""; });
    } });
    var bankWrap = el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "ss-bank", text: "Word bank:" }), bankSel]);
    function bankFamily() { return kit ? (esl ? kit.esl : kit.grades) : []; }
    function fillBankMenu() {
      bankSel.innerHTML = "";
      bankSel.appendChild(el("option", { value: "", text: "Silly words" }));
      bankFamily().forEach(function (pk) { bankSel.appendChild(el("option", { value: pk.id, text: pk.name + " words" })); });
      if (!bankFamily().some(function (pk) { return pk.id === bankChoice; })) bankChoice = "";
      bankSel.value = bankChoice;
      bankWrap.hidden = !kit || RULES[level].bank === "none";
    }
    // Word bank for one blank: pack words of that part of speech, or the silly words.
    function bankWords(type, t) {
      var pk = bankChoice && bankFamily().filter(function (x) { return x.id === bankChoice; })[0];
      if (pk && ["noun", "verb", "adjective", "adverb"].indexOf(type) !== -1) {
        var list = pk.words.filter(function (w) { return /^[a-z]+$/i.test(w.term) && (w.pos || "").split(",").indexOf(type) !== -1; })
          .map(function (w) { return w.term; });
        if (list.length >= 6) return list;
        return list.concat(t.bank);
      }
      return t.bank;
    }

    var themeSel = el("select", { id: "ss-theme", onchange: function () { themeChoice = themeSel.value; newStory(); } });
    root.appendChild(el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "ss-theme", text: "Stories about:" }), themeSel]));
    root.appendChild(bankWrap);
    fillBankMenu();
    var empty = el("p", { class: "empty-note", hidden: true });
    var holder = el("div", { class: "ss-area" });
    root.appendChild(empty);
    root.appendChild(holder);

    function fillThemes() {
      var all = storiesFor(pack, level, esl), seen = {}, themes = [];
      all.forEach(function (s) { if (!seen[s.theme]) { seen[s.theme] = true; themes.push(s.theme); } });
      themeSel.innerHTML = "";
      themeSel.appendChild(el("option", { value: "", text: "Any topic" }));
      themes.forEach(function (t) { themeSel.appendChild(el("option", { value: t, text: t })); });
      if (themes.indexOf(themeChoice) === -1) themeChoice = "";
      themeSel.value = themeChoice;
      return all;
    }

    function newStory() {
      stopTalking();
      var all = fillThemes().filter(function (s) { return !themeChoice || s.theme === themeChoice; });
      holder.innerHTML = "";
      if (!all.length) {
        empty.textContent = "There are no stories for the " + PuzzleLab.LEVEL_NAMES[level] + " level yet. Ask your teacher to add some.";
        empty.hidden = false;
        return;
      }
      empty.hidden = true;
      var choices = all.length > 1 ? all.filter(function (s) { return s.title !== lastTitle; }) : all;
      story = PuzzleLab.pick(choices);
      lastTitle = story.title;
      parts = parseStory(story.story);
      asked = chooseBlanks(parts, level, story.teacher);
      showForm(null);
    }

    // The word boxes. keep = words typed before (when coming back to change them).
    function showForm(keep) {
      holder.innerHTML = "";
      inputs = [];
      var rule = RULES[level];
      var form = el("form", { class: "ss-form", novalidate: true, onsubmit: function (e) { e.preventDefault(); finish(); } });
      form.appendChild(el("h2", { class: "ss-heading", text: story.teacher ? "Your teacher wrote this story." : "Your story is about: " + story.theme }));
      var list = el("ol", { class: "ss-list" });
      var bankRows = [];
      asked.forEach(function (b, i) {
        var t = TYPES[b.type], id = "ss-word-" + i;
        var input = el("input", { type: "text", id: id, class: "text-in ss-input", maxlength: "30", autocomplete: "off", spellcheck: "true", "aria-describedby": t ? id + "-hint" : null });
        if (b.type === "number") input.setAttribute("inputmode", "text");
        if (keep && keep[i]) { input.value = keep[i]; input.kept = keep[i]; } // already accepted once
        input.addEventListener("input", function () { input.classList.remove("ss-missing"); clearIssue(input); });
        input.blank = b;
        input.issue = el("div", { class: "ss-issue", hidden: true, "aria-live": "polite" });
        inputs.push(input);
        var item = el("li", { class: "ss-item" }, [
          el("label", { for: id, class: "ss-label", text: t ? t.name : cap(b.label) }),
          t ? el("span", { class: "ss-hint", id: id + "-hint", text: t.hint }) : null,
          input,
          input.issue
        ]);
        if (t && rule.bank !== "none") {
          var bank = el("div", { class: "ss-bank", role: "group", "aria-label": "Word bank for " + t.name, hidden: rule.bank === "button" });
          // Never offer the story's own word for this blank: that would make too much sense.
          var given = (b.given || "").toLowerCase();
          PuzzleLab.shuffle(bankWords(b.type, t).filter(function (w) { return w.toLowerCase() !== given; })).slice(0, 6).forEach(function (w) {
            bank.appendChild(el("button", { type: "button", class: "btn ss-chip", text: w, onclick: function () {
              // A word bank word is spelled right and the right type, so the check skips it.
              input.value = w; input.kept = w; clearIssue(input); input.focus();
            } }));
          });
          bankRows.push(bank);
          item.appendChild(bank);
        }
        list.appendChild(item);
      });
      form.appendChild(list);
      var msg = el("p", { class: "message", "aria-live": "polite" });
      var row = el("div", { class: "button-row" });
      if (rule.bank === "button" && bankRows.length) {
        var bankBtn = el("button", { type: "button", class: "btn", "aria-pressed": "false", text: "Show word bank", onclick: function () {
          var on = bankBtn.getAttribute("aria-pressed") !== "true";
          bankBtn.setAttribute("aria-pressed", on ? "true" : "false");
          bankBtn.textContent = on ? "Hide word bank" : "Show word bank";
          bankRows.forEach(function (r) { r.hidden = !on; });
        } });
        row.appendChild(bankBtn);
      }
      row.appendChild(el("button", { type: "submit", class: "btn btn-primary", text: "Show my story" }));
      row.appendChild(el("button", { type: "button", class: "btn", text: "Different story", onclick: newStory }));
      form.appendChild(msg);
      form.appendChild(row);
      holder.appendChild(form);
      form.msg = msg;
    }

    function finish() {
      var missing = inputs.filter(function (i) { return !i.value.trim(); });
      inputs.forEach(function (i) { i.classList.toggle("ss-missing", !i.value.trim()); });
      if (missing.length) {
        var m = holder.querySelector(".ss-form").msg;
        m.textContent = missing.length === 1 ? "One blank is still empty." : missing.length + " blanks are still empty.";
        m.className = "message bad";
        missing[0].focus();
        return;
      }
      // Blocked words (swears, potty words, name-calling) can't be kept, whatever the settings.
      if (window.WordFilter) {
        var rude = inputs.filter(function (i) { return showBlocked(i); });
        if (rude.length) {
          var rm = holder.querySelector(".ss-form").msg;
          rm.textContent = rude.length === 1 ? "One word isn't a school word. Please pick a different one." : rude.length + " words aren't school words. Please pick different ones.";
          rm.className = "message bad";
          rude[0].focus();
          return;
        }
      }
      // "Look again": spelling and word-type nudges. Students can fix the word or keep it.
      if (checking) {
        var flagged = inputs.filter(function (i) { return i.kept !== i.value.trim() && showIssue(i); });
        if (flagged.length) {
          var fm = holder.querySelector(".ss-form").msg;
          fm.textContent = flagged.length === 1 ? "Look again at the yellow box. Fix the word, or keep it." : "Look again at the " + flagged.length + " yellow boxes. Fix each word, or keep it.";
          fm.className = "message";
          flagged[0].focus();
          return;
        }
      }
      var words = inputs.map(function (i) { return i.value.trim().replace(/\s+/g, " "); });
      showStory(words);
      levels.mastery.result(true);
    }

    function clearIssue(input) { input.issue.hidden = true; input.issue.innerHTML = ""; input.issue.classList.remove("ss-rude"); input.classList.remove("ss-flag", "ss-missing"); }
    // Shows a red note under a box with a blocked word. There is no "keep my word" here.
    function showBlocked(input) {
      var bad = window.WordFilter.blocked(input.value);
      if (!bad) return false;
      clearIssue(input);
      input.kept = null;
      input.issue.appendChild(el("p", { class: "ss-issue-text", text: "\"" + bad + "\" isn't a school word. Please pick a different word." }));
      input.issue.classList.add("ss-rude");
      input.issue.hidden = false;
      input.classList.add("ss-missing");
      return true;
    }
    // Shows a yellow note under a box if the word may be misspelled or the wrong type.
    function showIssue(input) {
      var value = input.value.trim(), r = window.WordCheck.check(value, input.blank.type || "");
      clearIssue(input);
      if (!r) return false;
      var box = input.issue, fixed = null, text;
      if (r.spell !== undefined) {
        text = "Is \"" + r.bad + "\" spelled right?";
        if (r.spell) fixed = value.replace(r.bad, r.bad.charAt(0) === r.bad.charAt(0).toUpperCase() && r.bad.charAt(0) !== r.bad.charAt(0).toLowerCase() ? r.spell.charAt(0).toUpperCase() + r.spell.slice(1) : r.spell);
        if (fixed) text += " Did you mean \"" + fixed + "\"?";
      } else {
        text = r.nudge;
        fixed = r.use || null;
      }
      box.appendChild(el("p", { class: "ss-issue-text", text: text }));
      var row = el("div", { class: "ss-issue-row" });
      if (fixed) row.appendChild(el("button", { type: "button", class: "btn ss-chip", text: "Use \"" + fixed + "\"", onclick: function () {
        input.value = fixed; clearIssue(input); input.focus();
      } }));
      row.appendChild(el("button", { type: "button", class: "btn ss-chip", text: "Keep my word", onclick: function () {
        input.kept = input.value.trim(); clearIssue(input); input.focus();
      } }));
      box.appendChild(row);
      box.hidden = false;
      input.classList.add("ss-flag");
      return true;
    }

    // Builds the finished story: typed words highlighted, a/an fixed, capitals at the
    // start of a sentence.
    function storyNodes(words) {
      var byBlank = {};
      asked.forEach(function (b, i) { byBlank[b.blank] = words[i]; });
      var pieces = parts.map(function (p) {
        if (p.text !== undefined) return { text: p.text };
        if (p.article) return { article: true };
        var w = byBlank[p.blank];
        return w !== undefined ? { word: w, mine: true } : { word: p.given || p.label, mine: false };
      });
      var out = [], before = "", spoken = "";
      pieces.forEach(function (p, i) {
        var text;
        if (p.article) {
          // the next real word after {a} (skipping the space in between)
          var nw = "";
          for (var j = i + 1; j < pieces.length && !nw.trim(); j++) nw += pieces[j].word || pieces[j].text || "";
          text = /^\s*[aeiou]/i.test(nw) && !/^\s*(uni|use|usu|one|eu)/i.test(nw) || /^\s*(hour|honest|honor)/i.test(nw) ? "an" : "a";
          if (startsSentence(before)) text = cap(text);
          out.push(document.createTextNode(text));
        } else if (p.word !== undefined) {
          text = startsSentence(before) ? cap(p.word) : p.word;
          out.push(p.mine ? el("mark", { class: "ss-word", text: text }) : document.createTextNode(text));
        } else {
          text = p.text;
          out.push(document.createTextNode(text));
        }
        before += text;
        spoken += text;
      });
      return { nodes: out, text: spoken };
    }

    function showStory(words) {
      holder.innerHTML = "";
      var made = storyNodes(words);
      var para = el("p", { class: "ss-story" }, made.nodes);
      var row = el("div", { class: "button-row" });
      if (speech) {
        var readBtn = el("button", { type: "button", class: "btn btn-primary", text: "🔊 Read it to me", onclick: function () {
          if (window.speechSynthesis.speaking) { stopTalking(); readBtn.textContent = "🔊 Read it to me"; return; }
          var u = new SpeechSynthesisUtterance(story.title + ". " + made.text);
          u.rate = 0.95;
          u.onend = function () { readBtn.textContent = "🔊 Read it to me"; };
          window.speechSynthesis.speak(u);
          readBtn.textContent = "Stop reading";
        } });
        row.appendChild(readBtn);
      }
      row.appendChild(el("button", { type: "button", class: "btn", text: "Change my words", onclick: function () { stopTalking(); showForm(words); } }));
      row.appendChild(el("button", { type: "button", class: "btn" + (speech ? "" : " btn-primary"), text: "New story", onclick: newStory }));
      holder.appendChild(el("article", { class: "ss-result", "aria-live": "polite" }, [
        el("h2", { class: "ss-title", text: story.title }),
        para,
        el("p", { class: "ss-note", text: "Your words are highlighted." })
      ]));
      holder.appendChild(row);
      holder.querySelector(".ss-title").setAttribute("tabindex", "-1");
      holder.querySelector(".ss-title").focus();
    }

    function stopTalking() { if (window.speechSynthesis) window.speechSynthesis.cancel(); }

    newStory();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { asked: asked, story: story }; };
    return stopTalking;
  }

  PuzzleLab.registerGame({
    id: "silly-stories",
    tagline: "Fill in words for a funny story",
    settingsKey: "sillyStories",
    levels: LEVELS,
    esl: true,
    defaultLevel: "easy",
    demoLevel: "easy",
    title: "Silly Stories",
    description: "Type nouns, verbs, and describing words without peeking, then read the funny story you made.",
    accent: 2,
    mount: mount
  });

  window.SillyStories = { parseStory: parseStory, typeKey: typeKey, TYPES: TYPES };
})();

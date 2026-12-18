// Word Kit: helpers the language games share.
//  - Turns the built-in word packs (content/word-packs.js) into game words.
//  - Says a word or sentence out loud with the computer's own voice.
//  - Draws a word card: the word, a Hear it button, its meaning, an example,
//    and a "Look it up on Google" link.
(function () {
  var P = window.WORD_PACKS || { esl: [], grades: [] };

  // Word Guess: single words of 4 to 7 letters.
  function guessWords(pack) {
    return pack.words.filter(function (w) { return /^[a-z]{4,7}$/i.test(w.term); })
      .map(function (w) { return { word: w.term.toUpperCase(), hint: w.meaning, card: w }; });
  }

  // Crossword and Word Search: letters (and, for crosswords, spaces between words).
  // Words with other marks (carry-on, I'd) are left out. Phrases lose their spaces
  // in the grid, and the clue says how many words the answer has.
  function listWords(pack, opts) {
    opts = opts || {};
    var max = opts.max || 12, seen = {}, out = [];
    pack.words.forEach(function (w) {
      if (!/^[a-z]+( [a-z]+)*$/i.test(w.term)) return;
      var parts = w.term.split(" ");
      if (parts.length > 1 && !opts.phrases) return;
      var word = parts.join("").toUpperCase();
      if (word.length < 3 || word.length > max || seen[word]) return;
      seen[word] = true;
      if (!opts.clues) { out.push(word); return; }
      out.push({ word: word, clue: w.meaning + (parts.length > 1 ? " (" + parts.length + " words)" : ""), card: w });
    });
    return out;
  }

  // ---------- Speaking ----------
  var voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    var list = window.speechSynthesis.getVoices() || [];
    var us = list.filter(function (v) { return /^en[-_]US/i.test(v.lang); });
    var en = us.length ? us : list.filter(function (v) { return /^en/i.test(v.lang); });
    voice = en.filter(function (v) { return v.localService; })[0] || en[0] || null;
    return voice;
  }
  if ("speechSynthesis" in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function canSpeak() { return "speechSynthesis" in window; }
  function speak(text, slow) {
    if (!canSpeak()) return false;
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      if (voice || pickVoice()) u.voice = voice;
      u.rate = slow ? 0.6 : 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  function googleLink(term) {
    return "https://www.google.com/search?q=" + encodeURIComponent("define " + term);
  }

  // w: { term, meaning, example }. Returns an element.
  function wordCard(w) {
    var el = PuzzleLab.el;
    return el("div", { class: "word-card" }, [
      el("div", { class: "wc-head" }, [
        el("span", { class: "wc-term", text: w.term }),
        canSpeak() ? el("button", { type: "button", class: "btn wc-say", text: "🔊 Hear it", "aria-label": "Hear " + w.term, onclick: function () { speak(w.term); } }) : null
      ]),
      el("p", {}, [el("b", { text: "Means: " }), w.meaning]),
      w.example ? el("p", { class: "wc-ex" }, [el("b", { text: "Example: " }), w.example]) : null,
      el("a", { class: "wc-link", href: googleLink(w.term), target: "_blank", rel: "noopener", text: "Look it up on Google" })
    ]);
  }

  window.WordKit = {
    esl: P.esl,
    grades: P.grades,
    guessWords: guessWords,
    listWords: listWords,
    canSpeak: canSpeak,
    speak: speak,
    wordCard: wordCard,
    googleLink: googleLink
  };
})();

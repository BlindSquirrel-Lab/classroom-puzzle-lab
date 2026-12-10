// Word check for Silly Stories ("Look again"): spelling and word-type nudges.
// Uses content/word-list.js. Makes plurals, -ing, -ed, -er, -est and -ly forms
// from the base words, so "puppies", "hopping" and "jumped" are known too.
//   WordCheck.check("jumpped", "past") -> { spell: "jumped" } (a spelling suggestion)
//   WordCheck.check("run", "noun")     -> { nudge: "Run is usually a verb (an action word). ..." }
//   WordCheck.check("dog", "noun")     -> null (looks fine)
// It is a nudge, never a block: students can always keep their word.
(function () {
  var L = window.WORD_LIST;
  if (!L) return;
  var forms = {}; // word -> { tag: base, ... }
  var VOW = /[aeiou]/;

  function add(word, tag, base) {
    word = word.toLowerCase();
    var f = forms[word] || (forms[word] = {});
    if (!f[tag]) f[tag] = base;
  }
  function list(key) { return (L[key] || "").split(/\s+/).filter(Boolean); }
  function pairs(key) { return list(key).map(function (p) { return p.split(":"); }); }

  // One syllable, ends consonant-vowel-consonant (not w, x, y): hop -> hopp-
  function doubles(w) {
    var groups = w.match(/[aeiouy]+/g) || [];
    return groups.length === 1 && /[^aeiou][aeiou][b-df-hj-np-tvz]$/.test(w);
  }
  function plural(w) {
    if (/(s|x|z|ch|sh)$/.test(w)) return w + "es";
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
    return w + "s";
  }
  function ing(w) {
    if (/ie$/.test(w)) return w.slice(0, -2) + "ying";
    if (/[^aeiouy]e$/.test(w) && !/(ee|ye|oe)$/.test(w)) return w.slice(0, -1) + "ing";
    return (doubles(w) ? w + w.slice(-1) : w) + "ing";
  }
  function past(w) {
    if (/e$/.test(w)) return w + "d";
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ied";
    return (doubles(w) ? w + w.slice(-1) : w) + "ed";
  }
  function third(w) { return /(s|x|z|ch|sh|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s"; }
  function more(w, end) { // er / est
    if (/e$/.test(w)) return w + end.slice(1);
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "i" + end;
    return (doubles(w) ? w + w.slice(-1) : w) + end;
  }
  function ly(w) {
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ily";
    if (/[^aeiou]le$/.test(w)) return w.slice(0, -1) + "y";
    if (/ic$/.test(w)) return w + "ally";
    if (/ll$/.test(w)) return w + "y";
    if (w === "true") return "truly";
    return w + "ly";
  }

  var irrPlural = {}, irrPast = {}, irrMore = {};
  pairs("pluralIrregular").forEach(function (p) { irrPlural[p[0]] = p[1]; });
  pairs("pastIrregular").forEach(function (p) { irrPast[p[0]] = p[1]; });
  pairs("comparativeIrregular").forEach(function (p) { irrMore[p[0]] = [p[1], p[2]]; });

  list("noun").forEach(function (w) { add(w, "noun", w); add(irrPlural[w] || plural(w), "plural", w); });
  list("verb").forEach(function (w) {
    add(w, "verb", w); add(third(w), "verb3", w); add(ing(w), "ing", w);
    add(irrPast[w] || past(w), "past", w);
    if (irrPast[w]) add(past(w), "pastRegular", w); // "runned": known as a mistake for "ran"
  });
  list("adjective").forEach(function (w) {
    add(w, "adjective", w);
    if (w.length <= 7 || /y$/.test(w)) { add((irrMore[w] || [])[0] || more(w, "er"), "er", w); add((irrMore[w] || [])[1] || more(w, "est"), "est", w); }
    if (!/ly$/.test(w)) add(ly(w), "adverb", w);
  });
  Object.keys(irrMore).forEach(function (w) { add(irrMore[w][0], "er", w); add(irrMore[w][1], "est", w); });
  list("adverb").forEach(function (w) { add(w, "adverb", w); });
  list("exclaim").forEach(function (w) { add(w, "exclaim", w); });
  list("other").forEach(function (w) { add(w, "other", w); });
  var ALL = Object.keys(forms);

  // How many single-letter changes turn a into b (with swaps of two letters next to each other).
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var d = [];
    for (var i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (var j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      var best = max + 1;
      for (j = 1; j <= b.length; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        if (d[i][j] < best) best = d[i][j];
      }
      if (best > max) return max + 1;
    }
    return d[a.length][b.length];
  }
  // Sounds-alike spellings, so "elefant" finds "elephant" and "fone" finds "phone".
  function sound(w) { return w.replace(/ph/g, "f").replace(/ck/g, "k").replace(/(.)\1/g, "$1").replace(/ie|ee|ea/g, "e"); }
  // The closest known word, preferring one of the wanted type.
  function suggest(word, want) {
    var sw = sound(word);
    var max = word.length <= 4 ? 1 : 2, found = null, foundScore = 99;
    for (var i = 0; i < ALL.length; i++) {
      var w = ALL[i];
      if (max === 1 && sound(w)[0] !== sw[0]) continue;
      var dist = Math.min(distance(word, w, max), distance(sw, sound(w), max));
      if (dist > max) continue;
      var score = dist * 2 - (want && forms[w][want] ? 1 : 0) + (w[0] === word[0] ? 0 : 1);
      if (score < foundScore) { found = w; foundScore = score; }
    }
    return found;
  }

  var WHAT = {
    noun: "a noun (a person, place, or thing)", plural: "a plural noun (more than one thing)",
    verb: "a verb (an action word)", ing: "a verb ending in -ing", past: "a past-tense verb",
    adjective: "an adjective (a describing word)", adverb: "an adverb (it tells how)",
    er: "a comparing word ending in -er", est: "a most word ending in -est", exclaim: "an exclamation"
  };
  // What a known word usually is, in plain words, for the nudge.
  function usually(f) {
    if (f.noun || f.plural) return "a noun (a person, place, or thing)";
    if (f.verb || f.verb3 || f.ing || f.past) return "a verb (an action word)";
    if (f.adjective || f.er || f.est) return "an adjective (a describing word)";
    if (f.adverb) return "an adverb (it tells how)";
    return "";
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // The word-type nudge for one known word, or null.
  function nudge(word, f, type) {
    var W = cap(word);
    switch (type) {
      case "noun":
        if (f.noun || f.other) return null;
        if (f.plural) return { nudge: "\"" + W + "\" means more than one. This blank wants just one thing.", use: f.plural };
        break;
      case "plural":
        if (f.plural) return null;
        if (f.noun) return { nudge: "Plural means more than one. Try \"" + (irrPlural[f.noun] || plural(f.noun)) + "\".", use: irrPlural[f.noun] || plural(f.noun) };
        break;
      case "verb":
        if (f.verb) return null;
        if (f.ing || f.past || f.verb3 || f.pastRegular) { var b = f.ing || f.past || f.verb3 || f.pastRegular; return { nudge: "Try the plain action word, like \"" + b + "\".", use: b }; }
        break;
      case "ing":
        if (f.ing) return null;
        var vb = f.verb || f.past || f.verb3;
        if (vb) return { nudge: "Add -ing: try \"" + ing(vb) + "\".", use: ing(vb) };
        break;
      case "past":
        if (f.past) return null;
        if (f.pastRegular) return { nudge: "\"" + W + "\" is a tricky one! The past tense of " + f.pastRegular + " is \"" + irrPast[f.pastRegular] + "\".", use: irrPast[f.pastRegular] };
        var pv = f.verb || f.ing || f.verb3;
        if (pv) { var p = irrPast[pv] || past(pv); return { nudge: "This blank wants something that already happened. Try \"" + p + "\".", use: p }; }
        break;
      case "adjective":
        if (f.adjective || f.ing || f.past) return null; // "dancing" and "frozen" can describe things too
        break;
      case "adverb":
        if (f.adverb) return null;
        if (f.adjective) { var a = ly(f.adjective); if (forms[a] && forms[a].adverb) return { nudge: "An adverb tells how. Try \"" + a + "\".", use: a }; }
        break;
      case "er":
        if (f.er) return null;
        if (f.adjective) { var e = (irrMore[f.adjective] || [])[0] || more(f.adjective, "er"); return { nudge: "Add -er to compare: try \"" + e + "\".", use: e }; }
        if (f.est) return { nudge: "That's a most word. Try the -er word, like \"" + ((irrMore[f.est] || [])[0] || more(f.est, "er")) + "\".", use: (irrMore[f.est] || [])[0] || more(f.est, "er") };
        break;
      case "est":
        if (f.est) return null;
        if (f.adjective || f.er) { var base = f.adjective || f.er, s = (irrMore[base] || [])[1] || more(base, "est"); return { nudge: "Add -est for the most: try \"" + s + "\".", use: s }; }
        break;
      default:
        return null;
    }
    var u = usually(f);
    if (!u || u === WHAT[type] || f.other) return null;
    return { nudge: "\"" + W + "\" is usually " + u + ". This blank wants " + WHAT[type] + ". Want to try another word?" };
  }

  // Checks what a student typed for one blank. type is a Silly Stories word type
  // (noun, verb, adjective, plural, place, number, ing, adverb, past, name, exclaim, er, est)
  // or "" for a teacher's own blank. Returns null, { spell, bad }, or { nudge, use }.
  function check(text, type) {
    var t = String(text || "").trim();
    if (!t || type === "name" || type === "exclaim") return null; // made-up names and shouts can be anything
    if (type === "number") {
      if (/\d/.test(t)) return null;
      var nw = t.toLowerCase().split(/[\s-]+/);
      if (nw.every(function (w) { return forms[w] && forms[w].other; })) return null;
      return { nudge: "This blank wants a number, like 7 or 100." };
    }
    var words = t.split(/[\s-]+/).map(function (w) { return w.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ""); }).filter(Boolean);
    for (var i = 0; i < words.length; i++) {
      var raw = words[i], w = raw.toLowerCase().replace(/'s$/, "");
      if (type === "place" && /^[A-Z]/.test(raw) && i > 0) continue; // names of places: Paris, Lake Erie
      if (forms[w] || /^[a-z]$/.test(w)) continue;
      if (type === "place" && /^[A-Z]/.test(raw)) continue;
      var s = suggest(w, words.length === 1 ? type : "");
      return { spell: s, bad: raw };
    }
    if (words.length !== 1 || !type || type === "place" || type === "exclaim") return null;
    var f = forms[words[0].toLowerCase()];
    return f ? nudge(words[0].toLowerCase(), f, type) : null;
  }

  window.WordCheck = { check: check, known: function (w) { return !!forms[String(w).toLowerCase()]; }, size: ALL.length };
})();

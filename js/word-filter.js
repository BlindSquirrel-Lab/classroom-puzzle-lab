// Blocked words for anything students type (Silly Stories blanks).
// Swear words, slurs, private body parts, potty words and name-calling are refused,
// whatever the teacher's settings. The lists are stored encoded so they don't show
// on screen if someone opens this file.
//   WordFilter.blocked("Poopy pants") -> "poopy" (the word to change), or "" if fine.
(function () {
  function decode(s) { return atob(s).split(" "); }
  // Blocked anywhere inside a word (no everyday word contains these).
  var STEMS = decode("ZnVjayBzaGl0IGJpdGNoIGN1bnQgcG9vcCBwZW5pcyB2YWdpbmEgYm9vYiBuaWdnIGZhZ2cgd2hvcmUgc2x1dCBwb3JuIGRpbGRvIGRhbW4gcGlzcyB0d2F0IHdhbmsgaml6eiBob3JueSBib25lciB0aXRzIHRpdHR5IHRlc3RpYyBzY3JvdA==");
  // Blocked only as a whole word, because they hide inside clean words
  // (button, hello, scrap, pool, Essex, peacock).
  var WHOLE = {};
  decode("YXNzIGFzc2hvbGUgYXJzZSBidXR0IGJ1dHRzIGJ1dHRoZWFkIGJ1dHRmYWNlIGJ1dHRob2xlIGJ1dHRjaGVlayBidXR0Y2hlZWtzIGJ1bSBidW1zIGZhcnQgZmFydHMgZmFydGVkIGZhcnRpbmcgZmFydHkgZmFydGVyIGZhcnRmYWNlIHBlZSBwZWVzIHBlZWQgcGVlaW5nIHBlZXBlZSB3ZWV3ZWUgcG9vIHBvb3MgcG9vcG9vIGRvb2RvbyB0dXJkIHR1cmRzIGRpYXJyaGVhIGRpYXJyaG9lYSBjcmFwIGNyYXBzIGNyYXBweSBoZWxsIHNleCBzZXh5IHNleHVhbCBjb2NrIGNvY2tzIGRpY2sgZGlja3MgZGlja2hlYWQgcHVzc3kgcHVzc2llcyBwcmljayBwcmlja3MgYmFsbHNhY2sgbnV0c2FjayB0aXQgdGl0dGllcyBwYW50aWVzIHRob25nIG5ha2VkIG51ZGUgbnVkZXMgbmlwcGxlIG5pcHBsZXMgYnJlYXN0cyByZXRhcmQgcmV0YXJkZWQgcmV0YXJkcyBmYWcgZmFncyBob21vIGR5a2Ugc3BheiBuYXppIG5hemlzIGtrayBoaXRsZXIgYmFzdGFyZCBiYXN0YXJkcyBib2xsb2NrcyBkb3VjaGUgZG91Y2hlYmFnIGplcmtvZmYgc2thbmsgdGhvdCBtaWxmIHN0dXBpZCBpZGlvdCBkdW1iIGR1bW15IG1vcm9uIGxvc2Vy").forEach(function (w) { WHOLE[w] = true; });

  // Clean words that happen to contain a blocked piece.
  var ALLOW = {};
  decode("bmluY29tcG9vcCBwb29wZGVjayBuaWdnbGUgbmlnZ2xlcyBuaWdnbGluZyBzY3VudGhvcnBlIHNoaWl0YWtlIHNoaXRha2UgbWF0c3VzaGl0YQ==").forEach(function (w) { ALLOW[w] = true; });

  var LOOKS = { "0": "o", "1": "i", "!": "i", "|": "i", "3": "e", "4": "a", "@": "a", "5": "s", "$": "s", "7": "t", "8": "b", "9": "g", "+": "t" };
  function plain(w) {
    return w.toLowerCase().replace(/[01!|3457@$89+]/g, function (c) { return LOOKS[c]; }).replace(/[^a-z]/g, "");
  }
  // poooop -> poop (keeps real double letters), and poop -> pop for the stem check.
  function variants(w) {
    var two = w.replace(/(.)\1{2,}/g, "$1$1"), one = w.replace(/(.)\1+/g, "$1");
    return [w, two, one];
  }
  function isBad(w) {
    if (ALLOW[w]) return false;
    var vs = variants(w);
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      if (WHOLE[v] || WHOLE[v.replace(/(es|s|y|ie|ies|ed|ing)$/, "")]) return true;
      for (var j = 0; j < STEMS.length; j++) if (v.indexOf(STEMS[j]) >= 0) return true;
    }
    return false;
  }
  // Returns the first blocked word in the text, or "".
  function blocked(text) {
    var words = String(text || "").split(/[\s\-_.,]+/).filter(Boolean);
    for (var i = 0; i < words.length; i++) if (isBad(plain(words[i]))) return words[i];
    // Letters typed with gaps, like "p o o p": check them joined up too.
    var joined = plain(String(text || ""));
    if (words.length > 1 && words.every(function (w) { return w.length <= 2; }) && isBad(joined)) return String(text).trim();
    return "";
  }
  window.WordFilter = { blocked: blocked };
})();

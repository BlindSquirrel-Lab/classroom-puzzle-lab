// Small shared helpers for the 4th grade number games (Area Model Builder, Rectangle
// Cutter, Missing Digit Detective, Estimate and Check, Fraction Line-Up, Place Value Vault).
(function () {
  var el = PuzzleLab.el;

  function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  // A number with n digits. noZero: no 0 digits anywhere (so every place has a part).
  function digits(n, noZero) {
    var s = String(rand(1, 9));
    for (var i = 1; i < n; i++) s += String(noZero ? rand(1, 9) : rand(0, 9));
    return Number(s);
  }
  // 1234567 -> "1,234,567"; 0.5 -> "0.5"
  function fmt(n) { return Number(n).toLocaleString("en-US", { maximumFractionDigits: 6 }); }
  // What a student typed -> a number, or NaN. Allows commas and spaces: "1, 200" -> 1200.
  function parseNum(text) {
    var t = String(text || "").replace(/[,\s]/g, "");
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
    return Number(t);
  }
  // A text box for a whole number answer (the number keyboard on tablets).
  function numInput(label, cls, extra) {
    var attrs = { type: "text", inputmode: "numeric", autocomplete: "off", spellcheck: "false", class: "mk-in" + (cls ? " " + cls : ""), "aria-label": label };
    Object.keys(extra || {}).forEach(function (k) { attrs[k] = extra[k]; });
    return el("input", attrs);
  }
  function mark(input, ok) {
    input.classList.remove("good", "bad");
    if (ok === true) input.classList.add("good");
    else if (ok === false) input.classList.add("bad");
  }
  // 234 -> [200, 30, 4] (zero places are left out: 305 -> [300, 5])
  function expand(n) {
    var s = String(n), out = [];
    for (var i = 0; i < s.length; i++) { var d = Number(s[i]); if (d) out.push(d * Math.pow(10, s.length - 1 - i)); }
    return out;
  }
  // 30 × 200: "Think 3 × 2 = 6, then put on 3 zeros: 6,000."
  function zerosHint(a, b) {
    function split(n) { var z = 0; while (n % 10 === 0 && n > 0) { n /= 10; z++; } return [n, z]; }
    var x = split(a), y = split(b), z = x[1] + y[1];
    if (!z) return "Multiply " + fmt(a) + " × " + fmt(b) + ".";
    return "Think " + x[0] + " × " + y[0] + " = " + fmt(x[0] * y[0]) + ", then put on " + z + " zero" + (z === 1 ? "" : "s") + ".";
  }
  // The greatest place of n, rounded: 1,081 -> 1,000; 2,560 -> 3,000; 47 -> 50
  function roundLead(n) {
    if (n < 10) return Math.round(n);
    var p = Math.pow(10, String(Math.floor(n)).length - 1);
    return Math.round(n / p) * p;
  }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  window.MathKit = { rand: rand, digits: digits, fmt: fmt, parseNum: parseNum, numInput: numInput, mark: mark, expand: expand, zerosHint: zerosHint, roundLead: roundLead, gcd: gcd };
})();

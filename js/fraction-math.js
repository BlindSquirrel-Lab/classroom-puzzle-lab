// Fraction math for Fraction Lab: exact fractions (no decimals), making
// problems, reading what students type, and checking answers kindly.
// Used by the game and by the Teacher page (to check teacher problems).
(function () {
  // ---------- Basic math ----------
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  function lcmAll(list) { return list.reduce(function (acc, x) { return lcm(acc, x); }, 1); }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } return { n: n, d: d }; }
  function reduce(f) { var g = gcd(f.n, f.d); return frac(f.n / g, f.d / g); }
  function add(a, b) { return reduce(frac(a.n * b.d + b.n * a.d, a.d * b.d)); }
  function sub(a, b) { return reduce(frac(a.n * b.d - b.n * a.d, a.d * b.d)); }
  function equal(a, b) { return a.n * b.d === b.n * a.d; }
  function cmp(a, b) { var x = a.n * b.d, y = b.n * a.d; return x < y ? "<" : x > y ? ">" : "="; }
  function randInt(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }

  // Text for a fraction: "3/4", "2", or mixed "1 1/2".
  function text(f, mixed) {
    f = reduce(f);
    if (f.d === 1) return String(f.n);
    if (mixed && Math.abs(f.n) > f.d) {
      var w = Math.trunc(f.n / f.d), r = Math.abs(f.n % f.d);
      return w + " " + r + "/" + f.d;
    }
    return f.n + "/" + f.d;
  }
  function raw(f) { return f.n + "/" + f.d; } // without simplifying

  // ---------- Reading what a student or teacher types ----------
  // Accepts "3/4", "7", "1 1/2", "1-1/2". Returns { ok, value, simplest } or { ok: false, message }.
  function parseNumber(str) {
    var s = String(str).trim().replace(/\s+/g, " ").replace(/[−–]/g, "-").replace(/÷/g, "/");
    if (!s) return { ok: false, message: "Type your answer first." };
    if (/^-?\d+\.\d+$/.test(s)) return { ok: false, message: "Please write it as a fraction, like 3/4, not a decimal." };
    var m;
    if ((m = /^(-?\d+)$/.exec(s))) {
      return { ok: true, value: frac(Number(m[1]), 1), simplest: true, whole: true };
    }
    if ((m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s))) {
      var n = Number(m[1]), d = Number(m[2]);
      if (d === 0) return { ok: false, message: "The bottom number can't be 0." };
      return { ok: true, value: frac(n, d), simplest: gcd(n, d) === 1 && d !== 1, num: n, den: d };
    }
    if ((m = /^(\d+)(?:\s+|\s*-\s*)(\d+)\s*\/\s*(\d+)$/.exec(s))) {
      var w = Number(m[1]), a = Number(m[2]), b = Number(m[3]);
      if (b === 0) return { ok: false, message: "The bottom number can't be 0." };
      return { ok: true, value: frac(w * b + a, b), simplest: a > 0 && a < b && gcd(a, b) === 1, num: w * b + a, den: b, mixed: true };
    }
    return { ok: false, message: "Type a fraction like 3/4, a whole number like 2, or a mixed number like 1 1/2." };
  }

  // ---------- Problems ----------
  // Problem types: lcd, equivalent, simplify, compare, add, subtract.
  // Each problem has: type, prompt parts, answer, and explain() steps.

  function lcdProblem(fracs) {
    var dens = fracs.map(function (f) { return f.d; });
    return { type: "lcd", fracs: fracs, answer: lcmAll(dens) };
  }
  function equivalentProblem(f, newDen) {
    return { type: "equivalent", frac: f, newDen: newDen, answer: f.n * newDen / f.d };
  }
  function simplifyProblem(f) { return { type: "simplify", frac: f, answer: reduce(f) }; }
  function compareProblem(a, b) { return { type: "compare", a: a, b: b, answer: cmp(a, b) }; }
  function addProblem(a, b, op, mixedDisplay) {
    return { type: op === "-" ? "subtract" : "add", a: a, b: b, mixed: !!mixedDisplay, answer: op === "-" ? sub(a, b) : add(a, b) };
  }

  // Limits for each level. A teacher's maxDenominator can lower them.
  var LIMITS = {
    easy:      { den: 6,  lcd: 30,  equivDen: 12, simplifyDen: 24, mixed: false, lcdCount: 2 },
    medium:    { den: 12, lcd: 60,  equivDen: 24, simplifyDen: 48, mixed: false, lcdCount: 2 },
    challenge: { den: 20, lcd: 120, equivDen: 48, simplifyDen: 60, mixed: true,  lcdCount: 3 }
  };

  function randomProperFraction(maxDen) {
    var d = randInt(2, maxDen), n = randInt(1, d - 1);
    return reduce(frac(n, d));
  }

  function generate(type, level, teacherMax) {
    var L = LIMITS[level], maxDen = Math.max(3, Math.min(L.den, teacherMax || 20));
    for (var tries = 0; tries < 200; tries++) {
      var p = null;
      if (type === "lcd") {
        var count = L.lcdCount, dens = [];
        while (dens.length < count) { var d = randInt(2, maxDen); if (dens.indexOf(d) === -1) dens.push(d); }
        var fs = dens.map(function (d2) { var n = randInt(1, d2 - 1); while (gcd(n, d2) !== 1) n = randInt(1, d2 - 1); return frac(n, d2); });
        p = lcdProblem(fs);
        // Skip boring ones (one denominator already works) most of the time, and huge ones.
        if (p.answer > L.lcd || (p.answer === Math.max.apply(null, dens) && Math.random() < 0.7)) p = null;
      } else if (type === "equivalent") {
        var f = randomProperFraction(maxDen), k = randInt(2, 5), nd = f.d * k;
        if (nd <= Math.max(L.equivDen, maxDen)) p = equivalentProblem(f, nd);
      } else if (type === "simplify") {
        var g = randomProperFraction(maxDen), m = randInt(2, 6), big = frac(g.n * m, g.d * m);
        if (big.d <= L.simplifyDen) p = simplifyProblem(big);
      } else if (type === "compare") {
        var a = randomProperFraction(maxDen), b;
        if (Math.random() < 0.2) { var k2 = randInt(2, 4); b = frac(a.n * k2, a.d * k2); if (b.d > maxDen * 2) b = null; }
        else { b = randomProperFraction(maxDen); if (b.d === a.d || equal(a, b)) b = null; }
        if (b) p = compareProblem(a, b);
      } else if (type === "add" || type === "subtract") {
        var x = randomProperFraction(maxDen), y = randomProperFraction(maxDen), mixed = false;
        if (x.d === y.d) continue;
        if (L.mixed && Math.random() < 0.5) {
          x = add(x, frac(randInt(1, 3), 1));
          if (type === "add" && Math.random() < 0.5) y = add(y, frac(randInt(1, 2), 1));
          mixed = true;
        }
        if (type === "subtract" && cmp(x, y) !== ">") { var t = x; x = y; y = t; if (cmp(x, y) !== ">") continue; }
        if (lcm(x.d, y.d) > L.lcd) continue;
        p = addProblem(x, y, type === "subtract" ? "-" : "+", mixed);
      }
      if (p) return p;
    }
    return null;
  }

  // Teacher-written problems, like "1/3 + 1/4", "LCD 1/4 1/6", "LCD 4, 6",
  // "simplify 6/8", "compare 3/5 2/3", "2/3 = ?/12".
  function parseProblem(str) {
    var s = String(str).trim().replace(/\s+/g, " ").replace(/[−–]/g, "-").replace(/×/g, "x");
    var m, f, a, b;
    var num = function (t) { var r = parseNumber(t); return r.ok ? r.value : null; };
    if ((m = /^lcd\s*(?:of)?\s*(.+)$/i.exec(s))) {
      var items = m[1].split(/\s*(?:,|and|\s)\s*/i).filter(Boolean);
      var fracs = [];
      for (var i = 0; i < items.length; i++) {
        if (/^\d+$/.test(items[i])) fracs.push(frac(1, Number(items[i])));
        else { f = num(items[i]); if (!f) return { ok: false, message: "\"" + items[i] + "\" is not a fraction." }; fracs.push(f); }
      }
      if (fracs.length < 2) return { ok: false, message: "LCD problems need at least 2 fractions or denominators." };
      if (fracs.some(function (x) { return x.d < 1; })) return { ok: false, message: "Denominators must be more than 0." };
      return { ok: true, problem: lcdProblem(fracs) };
    }
    if ((m = /^simplify\s+(.+)$/i.exec(s))) {
      var r = parseNumber(m[1]);
      if (!r.ok || r.whole) return { ok: false, message: "Write the fraction to simplify, like: simplify 6/8" };
      return { ok: true, problem: simplifyProblem(frac(r.num, r.den)) };
    }
    if ((m = /^compare\s+(\S+(?: \d+\/\d+)?)\s*(?:and|,|\s)\s*(\S+(?: \d+\/\d+)?)$/i.exec(s))) {
      a = num(m[1]); b = num(m[2]);
      if (!a || !b) return { ok: false, message: "Write two fractions, like: compare 3/5 2/3" };
      return { ok: true, problem: compareProblem(a, b) };
    }
    if ((m = /^(\d+)\s*\/\s*(\d+)\s*=\s*\?\s*\/\s*(\d+)$/.exec(s))) {
      f = frac(Number(m[1]), Number(m[2]));
      var nd = Number(m[3]);
      if (!f.d || !nd) return { ok: false, message: "Denominators can't be 0." };
      if ((f.n * nd) % f.d !== 0) return { ok: false, message: "\"" + s + "\" has no whole-number answer. Check the denominators." };
      return { ok: true, problem: equivalentProblem(f, nd) };
    }
    // "1/3 + 1/4", "1/3+1/4", "1 1/2 + 2/3", "3/4-1/6"
    var NUM = "(\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+)";
    if ((m = new RegExp("^" + NUM + "\\s*([+-])\\s*" + NUM + "$").exec(s)) || (m = /^(.+?)\s([+-])\s(.+)$/.exec(s))) {
      a = num(m[1]); b = num(m[3]);
      if (!a || !b) return { ok: false, message: "Write it like 1/3 + 1/4." };
      var isMixed = /\d \d|^\d+$/.test(m[1].trim()) || /\d \d|^\d+$/.test(m[3].trim());
      if (m[2] === "-" && cmp(a, b) === "<") return { ok: false, message: "\"" + s + "\" has a negative answer. Put the bigger fraction first." };
      return { ok: true, problem: addProblem(a, b, m[2], isMixed) };
    }
    return { ok: false, message: "Could not read \"" + s + "\". Examples: 1/3 + 1/4, LCD 4 6, simplify 6/8, compare 3/5 2/3, 2/3 = ?/12" };
  }

  // ---------- Showing problems ----------
  function prompt(p) {
    switch (p.type) {
      case "lcd": return "What is the least common denominator (LCD) of these fractions?";
      case "equivalent": return "Fill in the missing number to make the fractions equal.";
      case "simplify": return "Write this fraction in simplest form.";
      case "compare": return "Which sign goes in the box: <, >, or =?";
      case "add": return "Add. Write your answer as a fraction or mixed number.";
      case "subtract": return "Subtract. Write your answer as a fraction or mixed number.";
    }
    return "";
  }

  function multiples(d, upTo) { var out = []; for (var x = d; x <= upTo; x += d) out.push(x); return out; }

  // Step-by-step explanation, as a list of short sentences.
  function explain(p) {
    var steps = [];
    if (p.type === "lcd") {
      p.fracs.forEach(function (f) { steps.push("Multiples of " + f.d + ": " + multiples(f.d, p.answer).join(", ")); });
      steps.push("The smallest number in every list is " + p.answer + ", so the LCD is " + p.answer + ".");
    } else if (p.type === "equivalent") {
      var k = p.newDen / p.frac.d;
      steps.push(p.frac.d + " × " + k + " = " + p.newDen + ", so the bottom was multiplied by " + k + ".");
      steps.push("Multiply the top by " + k + " too: " + p.frac.n + " × " + k + " = " + p.answer + ".");
      steps.push(raw(p.frac) + " = " + p.answer + "/" + p.newDen);
    } else if (p.type === "simplify") {
      var g = gcd(p.frac.n, p.frac.d);
      steps.push("The biggest number that divides both " + p.frac.n + " and " + p.frac.d + " is " + g + ".");
      steps.push(p.frac.n + " ÷ " + g + " = " + p.answer.n + " and " + p.frac.d + " ÷ " + g + " = " + p.answer.d + ".");
      steps.push("So " + raw(p.frac) + " = " + text(p.answer) + ".");
    } else if (p.type === "compare") {
      var L = lcm(p.a.d, p.b.d);
      var an = p.a.n * L / p.a.d, bn = p.b.n * L / p.b.d;
      steps.push("Use a common denominator, " + L + ": " + raw(p.a) + " = " + an + "/" + L + " and " + raw(p.b) + " = " + bn + "/" + L + ".");
      steps.push(an + " " + p.answer + " " + bn + ", so " + raw(p.a) + " " + p.answer + " " + raw(p.b) + ".");
    } else {
      var sign = p.type === "add" ? "+" : "−";
      if (p.mixed) {
        [p.a, p.b].forEach(function (f) { if (f.n > f.d) steps.push("Change " + text(f, true) + " to an improper fraction: " + raw(f) + "."); });
      }
      var D = lcm(p.a.d, p.b.d), x = p.a.n * D / p.a.d, y = p.b.n * D / p.b.d;
      steps.push("The LCD of " + p.a.d + " and " + p.b.d + " is " + D + ".");
      if (p.a.d !== D || p.b.d !== D) steps.push(raw(p.a) + " = " + x + "/" + D + " and " + raw(p.b) + " = " + y + "/" + D + ".");
      var top = p.type === "add" ? x + y : x - y;
      steps.push(x + "/" + D + " " + sign + " " + y + "/" + D + " = " + top + "/" + D + ".");
      var simple = text(p.answer, p.mixed);
      if (simple !== top + "/" + D) steps.push("Simplify: " + top + "/" + D + " = " + simple + ".");
    }
    return steps;
  }

  function answerText(p) {
    if (p.type === "lcd") return String(p.answer);
    if (p.type === "equivalent") return p.answer + "/" + p.newDen;
    if (p.type === "compare") return raw(p.a) + " " + p.answer + " " + raw(p.b);
    return text(p.answer, p.mixed);
  }

  // ---------- Checking typed answers ----------
  // Returns { status, message }. status is:
  //   "correct" - right (message may add a friendly note)
  //   "almost"  - right value but needs simplifying, or a common denominator that is not the least.
  //               Not a mistake: the student tries again.
  //   "retry"   - could not read the answer. Not a mistake.
  //   "wrong"   - a real mistake.
  // opts.level: "medium" accepts unsimplified answers with a note; "challenge" asks once to simplify.
  // opts.askedToSimplify: true after one "almost" for simplifying on this question.
  function check(p, input, opts) {
    opts = opts || {};
    if (p.type === "compare") {
      var c = String(input).trim();
      return c === p.answer ? { status: "correct", message: "" } : { status: "wrong", message: "" };
    }
    var r = parseNumber(input);
    if (!r.ok) return { status: "retry", message: r.message };

    if (p.type === "lcd") {
      if (!r.whole) return { status: "retry", message: "The LCD is a whole number, like 12." };
      var v = r.value.n;
      if (v === p.answer) return { status: "correct", message: "" };
      var common = v > 0 && p.fracs.every(function (f) { return v % f.d === 0; });
      if (common) return { status: "almost", message: "Almost! " + v + " works as a common denominator, but is there a smaller one?" };
      return { status: "wrong", message: "" };
    }

    if (p.type === "equivalent") {
      if (r.whole && r.value.n === p.answer) return { status: "correct", message: "" };
      if (!r.whole && r.den === p.newDen && r.num === p.answer) return { status: "correct", message: "" };
      if (!r.whole && equal(r.value, p.frac)) return { status: "almost", message: "Almost! That's equal, but the bottom number needs to be " + p.newDen + ". What goes on top?" };
      return { status: "wrong", message: "" };
    }

    if (!equal(r.value, p.answer)) return { status: "wrong", message: mistakeHint(p, r.value) };

    if (r.simplest) return { status: "correct", message: "" };

    // Right value, not in simplest form.
    var simple = text(p.answer, r.mixed || p.mixed);
    if (p.type === "simplify") {
      return { status: "almost", message: "Almost! " + String(input).trim() + " is equal, but it can be simplified more. Try again." };
    }
    if (opts.level === "challenge" && !opts.askedToSimplify) {
      return { status: "almost", message: "Almost! " + String(input).trim() + " is right, but can you simplify it?", simplify: true };
    }
    return { status: "correct", message: "In simplest form, that's " + simple + "." };
  }

  // Spot common mistakes so the feedback can help.
  function mistakeHint(p, value) {
    if (p.type === "add" || p.type === "subtract") {
      var topBottom = p.type === "add" ? frac(p.a.n + p.b.n, p.a.d + p.b.d) : frac(p.a.n - p.b.n, Math.abs(p.a.d - p.b.d) || 1);
      if (equal(value, topBottom)) return "It looks like you " + (p.type === "add" ? "added" : "subtracted") + " the tops and the bottoms. First find a common denominator.";
    }
    if (p.type === "simplify" && !equal(value, p.frac)) return "When you simplify, divide the top and bottom by the same number.";
    return "";
  }

  // ---------- Hints after a first wrong answer ----------
  // A nudge toward the method, based on the student's actual answer when possible.
  // Hints never give away the answer. Easy hints say the most; Challenge hints say the least.
  function smallestCommonFactor(a, b) {
    for (var k = 2; k <= Math.min(a, b); k++) if (a % k === 0 && b % k === 0) return k;
    return 0;
  }

  function hint(p, input, level) {
    var r = p.type === "compare" ? null : parseNumber(input);
    var v = r && r.ok ? r.value : null;
    var easy = level === "easy", challenge = level === "challenge";
    var dens, D, k;

    if (p.type === "lcd") {
      dens = p.fracs.map(function (f) { return f.d; });
      var big = Math.max.apply(null, dens);
      var others = dens.filter(function (d) { return d !== big; }).join(" and ");
      // When the biggest denominator IS the answer, don't name it in the hint.
      var bigIsAnswer = big === p.answer;
      if (v && v.d === 1 && v.n > 0) {
        var works = dens.filter(function (d) { return v.n % d === 0; });
        var fails = dens.filter(function (d) { return v.n % d !== 0; });
        if (works.length && fails.length) {
          return bigIsAnswer
            ? v.n + " works for " + works.join(" and ") + ", but not for every denominator. Keep looking!"
            : v.n + " works for " + works.join(" and ") + ", but " + fails.join(" and ") + " does not go into " + v.n + " evenly. Keep looking!";
        }
        if (v.n < big) return bigIsAnswer ? "The LCD can't be smaller than the biggest denominator." : "The LCD can't be smaller than the biggest denominator, " + big + ".";
      }
      if (bigIsAnswer) return "Look closely at the biggest denominator. Do " + others + " go into it evenly? Sometimes a denominator is already the LCD!";
      if (challenge) return "Look for the smallest number that " + dens.join(", ") + " all divide into evenly.";
      if (!easy) return "Count by " + big + "s. Stop at the first number that " + others + " also goes into.";
      return "Count by " + big + "s: " + big + ", " + big * 2 + ", " + big * 3 + "… Stop at the first number that " + others + " also goes into.";
    }

    if (p.type === "equivalent") {
      k = p.newDen / p.frac.d;
      if (v && v.d === 1 && v.n === p.frac.n + (p.newDen - p.frac.d)) return "It looks like you added. For equal fractions, multiply the top and the bottom by the same number.";
      if (challenge) return "What number times " + p.frac.d + " makes " + p.newDen + "? Do the same thing to the top.";
      return "The bottom changed from " + p.frac.d + " to " + p.newDen + ". " + p.frac.d + " × ? = " + p.newDen + ". Multiply the top by that same number.";
    }

    if (p.type === "simplify") {
      var f = smallestCommonFactor(p.frac.n, p.frac.d);
      var start = v && !equal(v, p.frac) ? "Your answer isn't equal to " + raw(p.frac) + ". Divide the top AND the bottom by the same number. " : "";
      if (challenge) return start + "Find a number that divides both " + p.frac.n + " and " + p.frac.d + " evenly.";
      return start + "Both " + p.frac.n + " and " + p.frac.d + " can be divided by " + f + ". Try that, then check if you can divide again.";
    }

    if (p.type === "compare") {
      if (p.a.n === p.b.n) return "The tops are the same. When the bottom is bigger, the pieces are smaller.";
      if (p.a.d === p.b.d) return "The bottoms are the same, so compare the tops.";
      D = lcm(p.a.d, p.b.d);
      if (challenge) return "Rewrite both fractions with the same denominator, then compare the tops.";
      return "Change both fractions to " + D + "ths (both " + p.a.d + " and " + p.b.d + " go into " + D + "). Then compare the tops.";
    }

    // add / subtract
    D = lcm(p.a.d, p.b.d);
    if (v) {
      var topBottom = p.type === "add" ? frac(p.a.n + p.b.n, p.a.d + p.b.d) : frac(p.a.n - p.b.n, Math.abs(p.a.d - p.b.d) || 1);
      if (equal(v, topBottom)) return "It looks like you " + (p.type === "add" ? "added" : "subtracted") + " the tops and the bottoms. You can only " + (p.type === "add" ? "add" : "subtract") + " the tops when the bottoms match. Find a common denominator first.";
      if (p.type === "subtract" && equal(v, add(p.a, p.b))) return "Check the sign. This one is subtract.";
      if (p.type === "add" && equal(v, sub(p.a, p.b))) return "Check the sign. This one is add.";
      if (r.den === D && !r.mixed) return "Your denominator, " + D + ", is right! Now check the tops: rewrite each fraction as ?/" + D + ".";
    }
    if (p.mixed) return "Try changing the mixed numbers to improper fractions first. For example, 1 1/2 = 3/2.";
    if (challenge) return "Find a common denominator, rewrite both fractions, then " + (p.type === "add" ? "add" : "subtract") + " the tops.";
    if (p.a.d === D || p.b.d === D) {
      var other = p.a.d === D ? p.b : p.a;
      return D + " can be the common denominator. Rewrite " + raw(other) + " as ?/" + D + ", then " + (p.type === "add" ? "add" : "subtract") + " the tops.";
    }
    return "Use " + D + " as the common denominator. Rewrite " + raw(p.a) + " and " + raw(p.b) + " as ?/" + D + ", then " + (p.type === "add" ? "add" : "subtract") + " the tops.";
  }

  // ---------- Multiple choice (Easy level) ----------
  function choices(p) {
    var right = answerText(p), list = [right], guard = 0;
    function addChoice(s) { if (s && list.indexOf(s) === -1 && list.length < 4) list.push(s); }
    function addFrac(f) {
      if (!f || f.d <= 0 || f.n <= 0) return;
      if (p.type !== "equivalent" && p.type !== "lcd" && equal(f, p.answer)) return; // never a second right answer
      addChoice(p.type === "equivalent" ? f.n + "/" + p.newDen : text(f, p.mixed));
    }
    if (p.type === "lcd") {
      var dens = p.fracs.map(function (f) { return f.d; });
      var product = dens.reduce(function (a, b) { return a * b; }, 1);
      if (product !== p.answer) addChoice(String(product));
      addChoice(String(Math.max.apply(null, dens)));
      addChoice(String(p.answer * 2));
      while (list.length < 4 && guard++ < 50) {
        var guess = p.answer + randInt(1, 6) * (Math.random() < 0.5 ? -1 : 1);
        if (guess > 1) addChoice(String(guess));
      }
    } else if (p.type === "equivalent") {
      [p.frac.n + (p.newDen - p.frac.d), p.frac.n, p.answer + 1, p.answer - 1, p.answer + 2].forEach(function (n) {
        if (n > 0 && n !== p.answer) addChoice(n + "/" + p.newDen);
      });
    } else {
      var a = p.answer;
      if (p.type === "add") addFrac(frac(p.a.n + p.b.n, p.a.d + p.b.d));
      if (p.type === "subtract" && p.a.d !== p.b.d) addFrac(frac(Math.abs(p.a.n - p.b.n) || 1, Math.abs(p.a.d - p.b.d)));
      if (p.type === "simplify") { addFrac(frac(p.frac.n, p.frac.d / gcd(p.frac.n, p.frac.d))); addFrac(frac(a.n + 1, a.d)); }
      while (list.length < 4 && guard++ < 50) {
        var tweak = randInt(0, 2);
        if (tweak === 0) addFrac(reduce(frac(a.n + (Math.random() < 0.5 ? 1 : -1), a.d)));
        else if (tweak === 1) addFrac(reduce(frac(a.n, a.d + randInt(1, 3))));
        else addFrac(reduce(frac(a.n + randInt(1, 2), a.d + randInt(1, 2))));
      }
    }
    // Shuffle
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
    return list;
  }

  window.FractionMath = {
    gcd: gcd, lcm: lcm, frac: frac, reduce: reduce, equal: equal, text: text, raw: raw,
    parseNumber: parseNumber, parseProblem: parseProblem, generate: generate,
    prompt: prompt, explain: explain, answerText: answerText, check: check, choices: choices, hint: hint,
    SKILLS: ["lcd", "equivalent", "simplify", "compare", "add", "subtract"],
    SKILL_NAMES: { lcd: "Least common denominator", equivalent: "Equivalent fractions", simplify: "Simplify", compare: "Compare", add: "Add", subtract: "Subtract" }
  };
})();

// Demo scripts: one for each game. Each demo plays the Easy level by itself,
// slowly, with captions. The helpers (say, click, typeKeys ...) come from js/demo.js.
// A script returns the closing caption.
(function () {
  var FM = window.FractionMath;

  function byText(list, text) { return list.filter(function (b) { return b.textContent.trim() === text; })[0] || null; }
  function sharedLetters(a, b) { var n = 0; for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) !== -1) n++; return n; }

  // ---------- Word Guess ----------
  Demo.register("word-guess", async function (d) {
    var p = d.peek(), answer = p.answer;
    var key = function (ch) { return byText(d.$$(".keyboard .key"), ch); };
    await d.say("Word Guess hides a word. Your job is to find it.", d.$(".wg-board"));
    var hint = d.$(".wg-hint");
    if (hint && !hint.hidden) await d.say("On Easy, you get a clue and the first letter.", hint);
    var others = p.words.map(function (w) { return w.word; }).filter(function (w) { return w.length === answer.length && w !== answer; });
    others.sort(function (a, b) { return sharedLetters(b, answer) - sharedLetters(a, answer); });
    var guess = others[0] || answer.split("").reverse().join("");
    await d.say("Type a guess with the letter keys, then press Enter.", d.$(".keyboard"));
    for (var i = 0; i < guess.length; i++) await d.click(key(guess[i]), 280);
    await d.click(byText(d.$$(".keyboard .key"), "Enter"));
    await d.say("Green means the right letter in the right spot. Yellow means the letter is in the word, but in a different spot. Gray means it is not in the word.", d.$(".wg-row"));
    await d.say("The keys change color too, so you can see which letters are left.", d.$(".keyboard"));
    await d.say("Use what the colors tell you to make a better guess.");
    for (var j = 0; j < answer.length; j++) await d.click(key(answer[j]), 280);
    await d.click(byText(d.$$(".keyboard .key"), "Enter"));
    await d.say("All green! You found the word.", d.$(".wg-side .message"));
    return "That's Word Guess! On Medium, the clue is hidden until you ask for it.";
  });

  // ---------- Category Match ----------
  Demo.register("category-match", async function (d) {
    var p = d.peek().puzzle, g = p.groups;
    var word = function (t) { return byText(d.$$(".cm-word"), t); };
    var pickAll = async function (list, pause) { for (var i = 0; i < list.length; i++) await d.click(word(list[i]), pause); };
    await d.say("Here are 16 words. Find 4 groups of 4 words that go together.", d.$(".cm-grid"));
    var names = d.$(".cm-names");
    if (names && !names.hidden) await d.say("On Easy, the names of the groups are shown.", names);
    await d.say("Pick 4 words you think go together, then press Check.");
    await pickAll(g[0].words.slice(0, 3).concat(g[1].words[0]), 450);
    await d.click(d.button("Check"));
    await d.say("“So close” means 3 words are right, and 1 is in the wrong group. You lose one mistake dot.", d.$(".cm-mistakes"));
    await d.click(d.button("Deselect all"));
    await d.say("Let's swap that word for the right one.");
    await pickAll(g[0].words, 400);
    await d.click(d.button("Check"));
    await d.say("Yes! A found group moves to the top.", d.$(".cm-solved"));
    await d.say("Keep going until you find all 4 groups.");
    for (var k = 1; k < g.length; k++) { await pickAll(g[k].words, 180); await d.click(d.button("Check"), 250); }
    await d.say("All 4 groups found!", d.$(".message"));
    return "That's Category Match! On Medium, the group names are hidden.";
  });

  // ---------- Number Logic ----------
  Demo.register("number-logic", async function (d) {
    var p = d.peek(), n = p.n, sol = p.solution, givens = p.givens;
    var cell = function (i) { return d.$$(".nl-cell")[i]; };
    var pad = function (v) { return byText(d.$$(".nl-pad .btn"), String(v)); };
    await d.say("Fill the grid with the numbers 1 to " + n + ". Each row and each column uses each number only once.", d.$(".nl-board"));
    await d.say("The gray numbers are given. Pick an empty box, then pick a number.", d.$(".nl-pad"));
    // Show a mistake: a number that is already in the same row.
    var demoCell = -1, wrongV = 0;
    for (var i = 0; i < n * n && demoCell < 0; i++) {
      if (givens[i]) continue;
      var r = Math.floor(i / n);
      for (var c = 0; c < n; c++) { var v = givens[r * n + c]; if (v && v !== sol[i]) { demoCell = i; wrongV = v; break; } }
    }
    if (demoCell >= 0) {
      await d.click(cell(demoCell));
      await d.click(pad(wrongV));
      await d.say("Oops! " + wrongV + " is already in this row, so it turns red.", cell(demoCell));
      await d.click(cell(demoCell), 300);
      await d.click(pad(sol[demoCell]));
      await d.say("That's better. No repeats in this row or column.", cell(demoCell));
    }
    await d.say("Tip: look for a row or column with only one empty box. Start there!");
    for (var j = 0; j < n * n; j++) {
      if (givens[j] || j === demoCell) continue;
      await d.click(cell(j), 180);
      await d.click(pad(sol[j]), 150);
    }
    await d.say("Solved!", d.$(".nl-side .message"));
    return "That's Number Logic! Medium adds cages: groups of boxes that must make a target number.";
  });

  // ---------- Fraction Lab ----------
  Demo.register("fraction-lab", async function (d) {
    function choices() { return d.$$(".fl-choice"); }
    function isRight(b) { var cur = d.peek().current; return FM.check(cur, b.textContent.trim(), { level: "easy" }).status === "correct"; }
    await d.say("Fraction Lab asks 5 questions. 4 points wins the round.", d.$(".fl-progress"));
    await d.say("Read the question. On Easy, there are fraction bar pictures and answer buttons.", d.$(".fl-card"));
    var how = d.button("Show me how");
    if (how) {
      await d.click(how);
      await d.say("Show me how gives you the steps.", d.$(".fl-steps"));
    }
    await d.click(choices().filter(isRight)[0]);
    await d.say("Correct! That's 1 point.", d.$(".fl-feedback"));
    await d.click(d.button("Next question"));
    await d.say("A new question. Let's see what happens with a wrong answer.", d.$(".fl-card"));
    var wrong = choices().filter(function (b) { return !isRight(b) && !b.disabled; })[0];
    if (wrong) {
      await d.click(wrong);
      await d.say("A wrong answer gets a hint and one more try.", d.$(".fl-feedback"));
    }
    await d.click(choices().filter(function (b) { return isRight(b) && !b.disabled; })[0]);
    await d.say("Right after a hint is worth half a point.", d.$(".fl-feedback"));
    return "That's Fraction Lab! Answer all 5 questions to finish a round.";
  });

  // ---------- Crossword and Cross-Number (same board) ----------
  function gridDemo(intro, typeWhat, end) {
    return async function (d) {
      var b = d.peek().board, n = b.entryCount();
      var clue = function (i) { return d.$$(".gp-clue")[i]; };
      await d.say(intro, d.$(".gp-cluelists"));
      var bank = d.$(".cw-bank");
      if (bank) await d.say("On Easy, there is a word bank, and the first letter of each word is given.", bank);
      await d.click(clue(0));
      await d.say("Clicking a clue picks its squares. Then type the " + typeWhat + ".", d.$(".gp-board"));
      await d.typeKeys(b.restOfEntry(0), 260);
      if (n > 1) {
        var right = b.entryAnswer(1);
        var last = right[right.length - 1];
        var wrongCh = /[0-9]/.test(last) ? String((Number(last) + 3) % 10) : (last === "E" ? "A" : "E");
        await d.click(clue(1));
        var rest = b.restOfEntry(1);
        await d.typeKeys(rest.slice(0, -1) + wrongCh, 220);
        await d.click(d.button("Check"));
        await d.say("Check marks squares that are wrong. Let's fix that one.", d.$(".gp-board"));
        await d.click(clue(1));
        await d.typeKeys(b.restOfEntry(1), 160);
      }
      await d.say("Where words cross, they share a square. Keep going!");
      for (var i = 2; i < n; i++) { await d.click(clue(i), 200); await d.typeKeys(b.restOfEntry(i), 90); }
      await d.say("Every square is filled in and correct!");
      return end;
    };
  }
  Demo.register("crossword", gridDemo("Read a clue, then fill in its word. Words cross and share letters.", "word", "That's Crossword! Medium has more words and no word bank."));
  Demo.register("cross-number", gridDemo("Every clue is a math problem. Work it out, then fill in the answer.", "answer", "That's Cross-Number! Medium adds multiplying and bigger numbers."));

  // ---------- Word Search ----------
  Demo.register("word-search", async function (d) {
    var P = d.peek().puzzle;
    var cell = function (i) { return d.$('.ws-cell[data-i="' + i + '"]'); };
    await d.say("Find each word in the grid. On Easy, words go across or down.", d.$(".ws-grid"));
    await d.say("These are the words to find.", d.$(".ws-words"));
    var w = P.words[0];
    await d.say("Click the first letter of a word...", cell(w.cells[0]));
    await d.click(cell(w.cells[0]));
    await d.say("...then click the last letter. You can also drag across the word.", cell(w.cells[w.cells.length - 1]));
    await d.click(cell(w.cells[w.cells.length - 1]));
    await d.say("Found it! The word is crossed off the list.", d.$(".ws-words"));
    var hint = d.button("Hint");
    if (hint) { await d.click(hint); await d.say("Stuck? Hint flashes the first letter of a word.", d.$(".ws-grid")); }
    for (var i = 1; i < P.words.length; i++) {
      var x = P.words[i];
      if (x.found) continue;
      await d.click(cell(x.cells[0]), 250);
      await d.click(cell(x.cells[x.cells.length - 1]), 250);
    }
    await d.say("Every word found!", d.$(".ws-side .message"));
    return "That's Word Search! Medium adds words that go on a slant.";
  });

  // ---------- Factor Drop ----------
  Demo.register("factor-drop", async function (d) {
    var btn = function (label) { return d.$('.fd-pad-btn[aria-label="' + label + '"]'); };
    function best(st) {
      var grid = st.grid, piece = st.piece, W = st.W, H = st.H, top = null;
      piece.shapes.forEach(function (s, si) {
        for (var x = 0; x + s.cols <= W; x++) {
          var fit = function (y) { if (y + s.rows > H) return false; for (var r = 0; r < s.rows; r++) for (var c = 0; c < s.cols; c++) if (grid[y + r][x + c]) return false; return true; };
          if (!fit(0)) continue;
          var y = 0; while (fit(y + 1)) y++;
          var holes = 0; for (var c2 = 0; c2 < s.cols; c2++) for (var yy = y + s.rows; yy < H && !grid[yy][x + c2]; yy++) holes++;
          var score = -y + holes * 3;
          if (!top || score < top.score) top = { score: score, si: si, x: x };
        }
      });
      return top;
    }
    async function place(pause) {
      var st = d.peek(); if (!st.running) return false;
      var b = best(st);
      if (b) {
        for (var g = 0; g < 8 && d.peek().piece.si !== b.si; g++) await d.click(btn("Change shape"), pause);
        for (var m = 0; m < 14 && d.peek().piece.x !== b.x; m++) await d.click(btn(d.peek().piece.x > b.x ? "Move left" : "Move right"), pause);
      }
      await d.click(btn("Drop to the bottom"), pause);
      return true;
    }
    await d.say("Number blocks fall onto the board. Fill whole rows to clear them.", d.$(".fd-board"));
    await d.click(d.$(".fd-overlay button"));
    var st = d.peek();
    await d.say("This block is " + st.piece.value + ". It is shown as rows × columns.", d.$(".fd-label"));
    if (st.piece.shapes.length > 1) {
      await d.say("Press Shape to change it to another factor pair. You can change it until it lands.", btn("Change shape"));
      await d.click(btn("Change shape"), 300);
      await d.wait(700);
      if (st.piece.shapes.length > 2) { await d.click(btn("Change shape"), 300); await d.wait(700); }
    }
    await d.say("Move it with ◀ and ▶, then press Drop.", d.$(".fd-pad"));
    await place(260);
    await d.say("Each new block is a new number. Look at Next to plan ahead.", d.$(".fd-next"));
    var saidRow = false;
    for (var k = 0; k < 10; k++) {
      if (!(await place(130))) break;
      if (!saidRow && d.peek().cleared > 0) { saidRow = true; await d.say("A full row clears!", d.$(".fd-stats")); }
    }
    if (d.peek().running) await d.click(btn("Pause"));
    return "That's Factor Drop! Keys: ← → move, ↑ changes the shape, Space drops.";
  });

  // ---------- Balance Mobiles ----------
  function countSides(tree, k) {
    var c = function (node) {
      var out = []; for (var i = 0; i < k; i++) out.push(0);
      (function walk(n) { if (n.bar) { walk(n.left); walk(n.right); } else n.items.forEach(function (it) { if (it.shape !== undefined) out[it.shape]++; }); })(node);
      return out;
    };
    return { left: c(tree.left), right: c(tree.right) };
  }

  Demo.register("balance-mobiles", async function (d) {
    var st = d.peek(), p = st.puzzle, ins = st.inputs;
    var sides = countSides(p.tree, p.k), off = 0;
    for (var i = 0; i < p.k; i++) if (sides.left[i] !== sides.right[i]) { off = i; break; }
    await d.say("This is a mobile. Every bar balances: both sides weigh the same.", d.$(".mb-stage"));
    if (p.topLabel) await d.say("The number at the top is the weight of the whole mobile: " + p.total + ".", d.$(".mb-stage"));
    await d.say("Each shape has a weight. Let's try a guess.", d.$(".mb-answers"));
    for (var j = 0; j < p.k; j++) await d.typeInto(ins[j].field, String(j === off ? p.values[j] + 1 : p.values[j]));
    await d.say("Look: one side tips down. The heavier side drops, so a guess is too big.", d.$(".mb-stage"));
    await d.typeInto(ins[off].field, String(p.values[off]));
    await d.say("Now the bar is level. Both sides weigh the same.", d.$(".mb-stage"));
    await d.click(d.button("Check"));
    await d.say("Balanced! Every weight is right.", d.$(".mb-side .message"));
    return "That's Balance Mobiles! Medium and Challenge add more bars and shapes.";
  });

  // ---------- Fraction Mobiles ----------
  Demo.register("fraction-mobiles", async function (d) {
    var mode = function (name) { return byText(d.$$(".mb-modes button"), name); };
    if (mode("Missing fraction").getAttribute("aria-pressed") !== "true") await d.click(mode("Missing fraction"), 200);
    var st = d.peek(), b = st.puzzle.blanks[0], inp = st.inputs[0];
    var right = b.hide === "n" ? b.n : b.d;
    await d.say("Both sides of a bar weigh the same, so the two fractions must be equal.", d.$(".mb-stage"));
    await d.say("Find the missing number in A.", d.$(".mb-answers"));
    await d.typeInto(inp.field, String(right + 1));
    await d.say("Not quite: the mobile tips. The heavier side drops.", d.$(".mb-stage"));
    await d.typeInto(inp.field, String(right));
    await d.say("Now it's level. These are equivalent fractions: they weigh the same.", d.$(".mb-stage"));
    await d.click(d.button("Check"));
    await d.say("Balanced!", d.$(".mb-side .message"));
    await d.say("There is a second kind of puzzle: Fraction shapes.", mode("Fraction shapes"));
    await d.click(mode("Fraction shapes"));
    st = d.peek();
    var p = st.puzzle;
    await d.say("Here the whole mobile weighs 1. Find the fraction each shape weighs.", d.$(".mb-stage"));
    for (var i = 0; i < p.k; i++) {
      var f = FM.reduce({ n: p.values[i], d: p.total });
      await d.typeInto(st.inputs[i].field, i === 0 ? (f.n * 2) + "/" + (f.d * 2) : f.n + "/" + f.d);
    }
    await d.click(d.button("Check"));
    await d.say("Any equal fraction counts. The game shows the simplest form too.", d.$(".mb-side .message"));

    // Fraction pieces: hang pieces until both sides balance.
    await d.say("The third kind of puzzle is Fraction pieces.", mode("Fraction pieces"));
    await d.click(mode("Fraction pieces"));
    p = d.peek().puzzle;
    var M = PuzzleLab._mobiles, need = p.sides[0].need;
    var tray = function (f) { return d.$('.mb-tray-btn[aria-label="Hang a 1/' + f.d + ' piece"]'); };
    var hang = async function (list) { for (var j = 0; j < list.length; j++) await d.click(tray(list[j]), 450); };
    await d.say("One side holds a shaded shape. The shaded part is its weight: " + (p.target.d === 1 ? "1 whole" : p.target.n + "/" + p.target.d) + ".", d.$(".mb-stage"));
    await d.say("The dotted line shows the part that is not shaded.", d.$(".mb-stage"));
    await d.say("Tap or drag fraction pieces to hang them on the empty side.", d.$(".mb-tray"));
    var sol = M.fewest(need, p.tray, true) || [];
    await hang(sol.slice(0, 1));
    await d.say("Not sure how much is on so far? Press Add it up.", d.button("Add it up"));
    await d.click(d.button("Add it up"));
    await d.say("All the pieces gather into one shape. Blue is the total so far. The dotted line marks the goal. Past the goal turns red.", d.$(".mb-pc-sum"));
    await hang(sol.slice(1));
    await d.say("Watch the level in the middle of the bar. The bubble floats to the lighter side. Green means it balances. Press Check.", d.$(".mb-stage"));
    await d.click(d.button("Check"));
    await d.say("The pieces join together. They make the same amount!", d.$(".mb-stage"));
    // Another way: split one piece into two smaller pieces, if the tray has them.
    var alt = null;
    sol.forEach(function (f, i) {
      if (alt) return;
      if (p.tray.indexOf(f.d * 2) !== -1) { alt = sol.slice(0, i).concat([{ n: 1, d: f.d * 2 }, { n: 1, d: f.d * 2 }], sol.slice(i + 1)); }
    });
    if (alt) {
      await d.say("There is more than one right answer. Let's find another way.", d.button("Find another way"));
      await d.click(d.button("Find another way"));
      await hang(alt);
      await d.click(d.button("Check"));
      await d.say("Balanced again! Any set of pieces that balances is right.", d.$(".mb-side .message"));
    }
    return "That's Fraction Mobiles! Pick Missing fraction, Fraction shapes, or Fraction pieces at the top.";
  });

  // Cipher Lab, Easy Caesar: read the wheel, type real letters, check.
  Demo.register("cipher-lab", async function (d) {
    if (d.button("Crack a message")) await d.click(d.button("Crack a message"));
    if (d.button("Caesar")) await d.click(d.button("Caesar"));
    var st = d.peek();
    await d.say("This message is in secret code. Each letter was moved forward " + st.key + " places in the alphabet.", d.$(".cl-paper"));
    await d.say("The wheel is the key. The middle shows the key number: " + st.key + ".", d.$(".cl-wheel"));
    await d.say("Find a code letter on the outer ring. The real letter is right inside it, on the inner ring.", d.$(".cl-wheel"));
    var letters = st.plain.toUpperCase().split("").filter(function (c) { return c >= "A" && c <= "Z"; });
    var boxes = d.$$(".cl-box");
    for (var i = 0; i < boxes.length && i < letters.length; i++) {
      if (boxes[i].value) continue;
      await d.typeInto(boxes[i], letters[i]);
      if (i === 0) await d.say("Typing a letter fills every box with the same code letter.", d.$(".cl-paper"));
    }
    await d.click(d.button("Check"));
    await d.say("Cracked! Medium hides the key. Challenge uses letter counts to find it.", d.$(".cl-main .message") || d.$(".cl-paper"));
    return "That's Cipher Lab! Try Atbash and Pigpen too, or Make a code for a partner.";
  });

  // Energy into Motion, Easy: one round of each activity.
  Demo.register("energy-motion", async function (d) {
    var act = function (name) { return d.$$(".em-acts .btn").filter(function (b) { return b.textContent === name; })[0]; };
    var choice = function (value) { return d.$$(".em-choice").filter(function (b) { return b.getAttribute("data-value") === value || b.textContent === value; })[0]; };
    if (act("More energy, more speed")) await d.click(act("More energy, more speed"));
    await d.say("Each wind of the key stores energy in a sub. The green bars show the stored energy.", d.$(".em-stage"));
    await d.say("First, predict which sub will go farther.", d.$(".em-controls"));
    await d.click(choice(d.peek().answer));
    await d.click(d.button("Race!"));
    await d.wait(3800);
    await d.say("More winds, more stored energy, so that sub went faster and farther.", d.$(".em-wrap .message"));
    if (act("Where did the energy go?")) {
      await d.say("Next: Where did the energy go?", act("Where did the energy go?"));
      await d.click(act("Where did the energy go?"));
      await d.say("Something moving slows down. Watch its motion energy bar drain into three buckets.", d.$(".em-flow"));
      await d.click(d.button("Watch again"));
      await d.wait(3600);
      var right = d.peek().answer;
      for (var i = 0; i < right.length; i++) await d.click(choice(right[i]), 400);
      await d.click(d.button("Check"));
      await d.say("The energy didn't disappear. It moved into pushing, heat and sound.", d.$(".em-wrap .message"));
    }
    if (act("Bump!")) {
      await d.say("Last: Bump! The blue ball rolls down a ramp (or gets a push) and passes its energy to the red ball.", act("Bump!"));
      await d.click(act("Bump!"));
      await d.say("Predict which bump sends the red ball farther. The green bars show motion energy.", d.$(".em-stage"));
      await d.click(choice(d.peek().answer));
      await d.click(d.button("Roll it!"));
      await d.wait(6000);
      await d.say("A higher start or a heavier ball gives more energy to pass on, so the red ball rolls farther.", d.$(".em-wrap .message"));
    }
    return "That's Energy into Motion! Try Medium and Challenge for harder rounds.";
  });

  // Chain Reaction Machine, Easy: read the goal, add parts in order, run it.
  Demo.register("chain-reaction", async function (d) {
    var st = d.peek();
    var part = function (id) { return d.$('.cr-part[data-id="' + id + '"]'); };
    await d.say("The goal: get the marble far enough to ring the bell, without spending more energy than you have.", d.$(".cr-goal"));
    await d.say("Each part shows what it costs in energy and how many units it moves the marble.", d.$(".cr-tray"));
    await d.say("Tap a part to put it in the next slot of your machine.", part(st.solution[0]));
    for (var i = 0; i < st.solution.length; i++) await d.click(part(st.solution[i]), 500);
    await d.say("The colored bar shows how far the machine will go, and the bell marks the goal. The two trackers add up the distance and the energy for you.", d.$(".cr-ruler"));
    await d.click(d.button("Run machine"));
    // Wait for the animation to finish (up to 40 seconds).
    for (var w = 0; w < 160 && d.$(".cr-skip") && !d.$(".cr-skip").hidden; w++) await d.wait(250);
    await d.say("Ding! Each part passed its energy along to the next one until the bell rang.", d.$(".cr-wrap .message"));
    await d.say("On Medium, order matters: each part needs a roll or a push, and every hand-off loses 1 energy to heat and sound.", d.button("New machine"));
    return "That's Chain Reaction Machine! Challenge adds a time goal and a sneaky sponge.";
  });

  // ---------- 6th-grade 3D shapes ----------
  // Turn a 3D viewer with arrow-key presses, a little at a time.
  async function spin(d, svg, key, n) {
    for (var i = 0; i < n && svg; i++) {
      svg.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true, cancelable: true }));
      await d.wait(60);
    }
  }
  // Tap a part of a drawing (an SVG shape has no .click()).
  async function tap(d, target) {
    if (!target) return;
    await d.point(target);
    target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await d.wait(450);
  }
  function msgText(d, sel) { var m = d.$(sel); return m ? m.textContent : ""; }
  function areaText(a) { return String(Math.round(a * 100) / 100); }

  // 3D Shape Field Guide: pick, spin, unfold, see-through, read the card.
  Demo.register("shape-guide", async function (d) {
    var stageSvg = function () { return d.$(".sg-stage svg"); };
    await d.say("The Field Guide lets you hold 3D shapes. Pick a shape with these buttons.", d.$(".sg-picker"));
    await d.click(d.button("Square pyramid"));
    await d.say("Drag the shape to spin it, like turning it in your hand. The arrow keys work too.", d.$(".sg-stage"));
    await spin(d, stageSvg(), "ArrowRight", 6);
    await spin(d, stageSvg(), "ArrowDown", 2);
    await d.say("Every face has a letter. The card counts the faces, edges and vertices.", d.$(".sg-tiles"));
    await d.click(d.button("Unfold"));
    await d.wait(2200);
    await d.say("Unfold opens the shape into its net: the flat pattern that folds up into the shape.", d.$(".sg-stage"));
    var slider = d.$("#sg-open");
    await d.say("Slide this to fold it back up slowly and watch where each face goes.", d.$(".sg-open-row"));
    for (var v = 100; v >= 0 && slider; v -= 4) {
      slider.value = v; slider.dispatchEvent(new Event("input", { bubbles: true }));
      await d.wait(90);
    }
    await d.click(d.$("#sg-xray"));
    await d.say("See-through shows the edges hiding at the back, so you can count every one.", d.$(".sg-stage"));
    await d.click(d.$("#sg-xray"));
    await d.say("The card also tells you the base, how to spot the shape, real-world examples, and how to find its surface area.", d.$(".sg-card"));
    return "That's the Field Guide! Try every shape, and compare prisms and pyramids at the bottom of the page.";
  });

  // Surface Area Workshop, Easy: turn it, unfold it, find each face, add them up.
  Demo.register("surface-area", async function (d) {
    var p = d.peek().p;
    await d.say("Surface area is the area of every face of a shape, added up.", d.$(".sa-prompt"));
    await d.say("Drag the shape to turn it. Each face has a letter, and the measurements sit on its edges.", d.$(".sa-stage"));
    await spin(d, d.$(".sa-stage svg"), "ArrowRight", 5);
    await d.click(d.button("Unfold"));
    await d.wait(2200);
    await d.say("Unfold it to see every face at once. This flat pattern is the shape's net.", d.$(".sa-stage"));
    await d.say("Each row is one face. On Easy, the formula is shown for you: base × height.", d.$(".sa-row"));
    var inputs = d.$$(".sa-faces .sa-input");
    for (var i = 0; i < inputs.length && i < p.faces.length; i++) {
      inputs[i].focus();
      await d.typeInto(inputs[i], areaText(p.faces[i].area));
      if (i === 0) await d.say("While you work on a face, it lights up on the shape.", d.$(".sa-stage"));
      if (i === 1) await d.say("Faces come in matching pairs: top and bottom, front and back, left and right.", d.$(".sa-faces"));
    }
    var total = p.faces.reduce(function (a, f, j) { return a + (p.counts[j] ? f.area : 0); }, 0);
    await d.say("Now add all the faces together.", d.$(".sa-total"));
    await d.typeInto(d.$("#sa-total"), areaText(total));
    await d.click(d.button("Check"));
    await d.say(msgText(d, ".sa-work .message") || "Every face is checked.", d.$(".sa-work .message"));
    return "That's Surface Area Workshop! Medium adds triangular prisms. Challenge adds pyramids and word problems.";
  });

  // Net or Not?, Easy: decide, then watch it fold, two times.
  Demo.register("net-or-not", async function (d) {
    await d.say("Here is a flat pattern. Will it fold up into a cube?", d.$(".nn-question"));
    await d.say("Count the faces first. A cube needs exactly 6 squares, and each one needs its own side.", d.$(".nn-stage"));
    for (var j = 0; j < 2; j++) {
      var folds = d.peek().kind === "net";
      if (j === 1) await d.say("Your turn to think: will this one fold up?", d.$(".nn-stage"));
      await d.click(folds ? d.$(".nn-yes") : d.$(".nn-no"));
      await d.wait(2600);
      await d.say("Watch it fold to check. " + msgText(d, ".nn-main .message"), d.$(".nn-stage"));
      if (j === 0) await d.click(d.button("Next pattern"));
    }
    await d.say("Drag the folded shape to look all around it. Then press Next pattern.", d.$(".nn-stage"));
    return "That's Net or Not? Get 5 of 6 right to win a round. Medium moves a face to the wrong spot, and Challenge uses prisms and pyramids.";
  });

  // Build the Net, Easy (cube): add faces with the + spots, then fold it.
  Demo.register("build-the-net", async function (d) {
    await d.say("Build a net for a cube, one face at a time. The first face is placed for you.", d.$(".bn-board"));
    await d.say("Each + is a spot where a new face can attach.", d.$(".bn-plus"));
    for (var n = 0; n < 8; n++) {
      var st = d.peek(), used = st.pieces.map(function (q) { return q.face; });
      if (st.pieces.length >= 6) break;
      var pick = -1;
      st.spots.forEach(function (s, i) { if (pick < 0 && s.parent === 0 && used.indexOf(s.face) === -1) pick = i; });
      if (pick < 0) st.spots.forEach(function (s, i) { if (pick < 0 && used.indexOf(s.face) === -1) pick = i; });
      if (pick < 0) break;
      await tap(d, d.$$(".bn-plus")[pick]);
      if (n === 0) await d.say("Tap a + to attach a face on that edge. Tap the last face on an arm to take it off again.", d.$(".bn-board"));
    }
    await d.say("6 faces, one for every side of the cube. Now press Fold it to test the net.", d.$(".bn-count"));
    await d.click(d.button("Fold it"));
    await d.wait(2800);
    await d.say(msgText(d, ".bn-main .message"), d.$(".bn-fold"));
    await d.say("If two faces land in the same spot, they turn red, and you can go back and fix your net.", d.button("Try a different net") || d.$(".bn-fold"));
    return "That's Build the Net! A cube has 11 different nets. Can you find them all? Medium and Challenge use prisms and pyramids.";
  });

  // Shape Detective, Easy: read clues, cross one off, solve the case.
  Demo.register("shape-detective", async function (d) {
    var st = d.peek(), c = st.c;
    var tile = function (k) { return d.$$(".sd-tile")[st.order.indexOf(k)]; };
    await d.say("A mystery shape is hiding. Read the first clue on the card.", d.$(".sd-card"));
    await d.say("The suspects are in the lineup.", d.$(".sd-lineup"));
    await d.click(d.button("Another clue"));
    await d.say("Not sure yet? Ask for another clue.", d.$(".sd-clues"));
    var shown = c.clues.slice(0, 2);
    var wrong = st.order.filter(function (k) { return k !== c.key && shown.some(function (cl) { return !cl.test(st.shapes[k]); }); })[0];
    if (wrong) {
      await d.say("Let's try a guess: the " + st.shapes[wrong].name + ".", tile(wrong));
      await d.click(tile(wrong));
      await d.say("Wrong guesses get crossed off, and the message tells you which clue they break.", d.$(".sd-main .message"));
    }
    await d.say("Which shape fits every clue?", d.$(".sd-clues"));
    await d.click(tile(c.key));
    await d.wait(800);
    await d.say(msgText(d, ".sd-main .message"), d.$(".sd-main .message"));
    await d.say("You can spin the shape to check the clues for yourself.", d.$(".sd-reveal"));
    return "That's Shape Detective! Solve cases on your first guess to win a round. Medium and Challenge have harder clues.";
  });

  // ---------- Silly Stories ----------
  Demo.register("silly-stories", async function (d) {
    var items = d.$$(".ss-item");
    await d.say("Silly Stories asks you for words, but it keeps the story a secret until the end.", d.$(".ss-list"));
    await d.say("Each box says what kind of word to type, with a hint. This one wants a " + items[0].querySelector(".ss-label").textContent.toLowerCase() + ".", items[0]);
    await d.say("On Easy, you can tap a word from the word bank, or type your own.", items[0].querySelector(".ss-bank"));
    for (var i = 0; i < items.length; i++) {
      var chips = Array.prototype.slice.call(items[i].querySelectorAll(".ss-chip"));
      if (i === 1) await d.typeInto(items[i].querySelector(".ss-input"), chips.length ? chips[0].textContent : "giggle");
      else await d.click(chips[i % chips.length], 350);
    }
    await d.say("Every blank has a word. Now press Show my story.");
    await d.click(d.button("Show my story"));
    await d.say("Here's the story! The words you picked are highlighted.", d.$(".ss-story"));
    var read = d.button("🔊");
    if (read) await d.say("Press Read it to me to hear it out loud.", read);
    await d.say("Change my words lets you try different words in the same story. New story gives you a different one.", d.button("Change my words"));
    return "That's Silly Stories! Medium adds plural nouns, places, numbers and -ing verbs. Intermediate and Challenge add even more kinds of words.";
  });
  // ---------- 4th grade math games (added 2026-12-13) ----------
  var MK = window.MathKit;
  function msg(d) { return d.$(".message"); }

  // ---------- Area Model Builder ----------
  Demo.register("area-model", async function (d) {
    var p = d.peek();
    await d.say("Area Model Builder: multiply " + MK.fmt(p.a) + " × " + MK.fmt(p.b) + " by splitting it into easy parts.", d.$(".mk-problem"));
    await d.say("The top number is split by place value: " + p.top.map(MK.fmt).join(" + ") + ". Each part gets its own box.", d.$(".am-grid"));
    var ins = d.$$(".am-in"), k = 0;
    for (var r = 0; r < p.side.length; r++) for (var c = 0; c < p.top.length; c++) {
      var a = p.top[c], b = p.side[r];
      await d.say("This box is " + MK.fmt(a) + " × " + MK.fmt(b) + " = " + MK.fmt(a * b) + ".", ins[k]);
      await d.typeInto(ins[k], String(a * b));
      k++;
    }
    await d.say("Now add the boxes together to get the answer.", d.$(".mk-total"));
    await d.typeInto(d.$(".mk-total"), String(p.answer));
    await d.click(d.button("Check"));
    await d.say(msg(d).textContent, msg(d));
    await d.say("Stuck? Wrong boxes get a hint, and Show me fills in the answer.");
    return "That's Area Model Builder! Get 4 of 5 problems clean to win. Medium, Challenge and Expert use bigger numbers.";
  });

  // ---------- Rectangle Cutter ----------
  Demo.register("rect-cutter", async function (d) {
    var p = d.peek();
    await d.say("Rectangle Cutter: find the area of this " + p.w + " by " + p.h + " rectangle by cutting it into easy pieces.", d.$(".rc-pic"));
    var tens = Math.floor(p.w / 10) * 10;
    if (tens > 0 && tens < p.w && tens !== p.cutX) {
      await d.say("Cutting at a ten makes the math easier. Drag the dashed line, or type where to cut.", d.$(".rc-cut-in"));
      await d.typeInto(d.$(".rc-cut-in"), String(tens));
      await d.wait(600);
    } else {
      await d.say("The dashed line cuts it into pieces. Drag the line, or type where to cut.", d.$(".rc-cut-in"));
    }
    var ins = d.$$(".rc-in");
    for (var i = 0; i < ins.length; i++) {
      var w = ins[i].dataset.w, h = ins[i].dataset.h;
      await d.say("Piece " + "ABCD"[i] + " is " + w + " × " + h + " = " + MK.fmt(w * h) + ".", ins[i]);
      await d.typeInto(ins[i], String(w * h));
    }
    await d.say("Add the pieces to get the whole rectangle's area.", d.$(".mk-total"));
    await d.typeInto(d.$(".mk-total"), String(p.w * p.h));
    await d.click(d.button("Check"));
    await d.say(msg(d).textContent, msg(d));
    return "That's Rectangle Cutter! Medium cuts both ways. Expert works backward from the areas to find the sides.";
  });

  // ---------- Missing Digit Detective ----------
  Demo.register("missing-digit", async function (d) {
    var p = d.peek(), want = [];
    p.strs.forEach(function (s, i) { for (var j = 0; j < s.length; j++) if (p.hidden.some(function (h) { return h[0] === i && h[1] === j; })) want.push(s[j]); });
    await d.say("Missing Digit Detective: some digits are hiding. Find them so the math is true.", d.$(".md-board"));
    await d.say("Tip: start with the ones place. It's the easiest clue.");
    var boxes = d.$$(".md-box");
    for (var i = 0; i < boxes.length; i++) {
      await d.point(boxes[i]);
      await d.typeInto(boxes[i], want[i]);
    }
    await d.say("Every box has a digit. Press Check.", d.button("Check"));
    await d.click(d.button("Check"));
    await d.say(msg(d).textContent, msg(d));
    await d.say("Hint fills in one digit if you're stuck. Show me fills in all of them.");
    return "That's Missing Digit Detective! Crack 4 of 5 cleanly to win. Harder levels hide more digits and add division.";
  });

  // ---------- Estimate and Check ----------
  Demo.register("estimate-check", async function (d) {
    var p = d.peek();
    await d.say("Estimate and Check: first guess about how big " + MK.fmt(p.a) + " " + p.op + " " + MK.fmt(p.b) + " is.", d.$(".mk-problem"));
    var best = byText(d.$$(".ec-choice"), "about " + MK.fmt(p.best));
    await d.say("Round the numbers to make it easy. The best estimate is about " + MK.fmt(p.best) + ".", best);
    await d.click(best);
    await d.say(msg(d).textContent, msg(d));
    await d.say("Step 2: work out the exact answer.", d.$(".mk-total"));
    await d.typeInto(d.$(".mk-total"), String(p.answer));
    await d.click(d.button("Check"));
    await d.say(msg(d).textContent, msg(d));
    return "That's Estimate and Check! You get a point for a good estimate and a point for the exact answer.";
  });

  // ---------- Fraction Line-Up ----------
  Demo.register("fraction-lineup", async function (d) {
    var p = d.peek();
    await d.say("Fraction Line-Up: put each fraction card where it belongs on the number line.", d.$(".fl2-tray"));
    await d.say("Use 0, 1/2 and 1 as landmarks. Is the fraction more or less than one half?", d.$(".fl2-line"));
    for (var i = 0; i < p.cards.length; i++) {
      var c = p.cards[i], card = byText(d.$$(".fl2-card"), c.label);
      if (!card) continue;
      await d.say("Tap " + c.label + ", then tap its spot on the line." + (c.value < 0.5 ? " It's less than 1/2." : c.value > 0.5 ? " It's more than 1/2." : ""), card);
      await d.click(card, 400);
      var svgEl = d.$(".fl2-svg"), r = svgEl.getBoundingClientRect();
      var x = r.left + (36 + 568 * c.value / p.max) * r.width / 640, y = r.top + r.height * 0.65;
      await d.point(svgEl);
      svgEl.dispatchEvent(new MouseEvent("click", { clientX: x, clientY: y, bubbles: true }));
      await d.wait(500);
    }
    await d.say("You can drag a card to move it. When they're all placed, press Check.", d.button("Check"));
    await d.click(d.button("Check"));
    await d.say(msg(d).textContent, msg(d));
    return "That's Fraction Line-Up! Medium mixes the denominators. Challenge goes up to 2, with mixed numbers and decimals.";
  });

  // ---------- Place Value Vault ----------
  Demo.register("place-value-vault", async function (d) {
    var p = d.peek();
    await d.say("Place Value Vault: some dials of this number are hidden. Read the clues to set them.", d.$(".pv-dials"));
    var dials = d.$$(".pv-in");
    var hid = p.exps.filter(function (e) { return p.hidden.indexOf(e) !== -1; });
    for (var i = 0; i < dials.length; i++) {
      await d.say("Find the clue about the " + dials[i].getAttribute("aria-label").replace(" digit", "") + " place.", d.$(".pv-clues"));
      await d.typeInto(dials[i], String(p.digs[hid[i]]));
    }
    await d.click(d.button("Try the lock"));
    await d.say(msg(d).textContent, msg(d));
    var v = 0; p.exps.forEach(function (e) { v += p.digs[e] * Math.pow(10, e); });
    var step = Math.pow(10, p.roundE), rounded = Math.round(v / step) * step;
    await d.say("Look at the digit to the right of the rounding place. 5 or more rounds up.", d.$(".mk-total"));
    await d.typeInto(d.$(".mk-total"), String(rounded));
    await d.click(d.button("Open the vault"));
    await d.say(msg(d).textContent, msg(d));
    return "That's Place Value Vault! Open 4 of 5 vaults cleanly to win. Challenge adds decimals and fractions.";
  });

  // ---------- ESL games ----------
  function eslMsg(d) { return d.$(".esl-area .message"); }
  function eslReason(d) { return d.$(".esl-reason"); }

  Demo.register("sentence-builder", async function (d) {
    var ans = d.peek().answer;
    var pic = d.$(".esl-pic");
    if (pic) await d.say("The picture shows what the sentence is about.", pic);
    await d.say("The words are mixed up. Find the first part. It starts with a capital letter.", d.$(".esl-bank"));
    for (var i = 0; i < ans.length; i++) {
      var t = d.$$(".esl-bank .esl-tile").filter(function (b) { return b.textContent === ans[i]; })[0];
      await d.click(t, 450);
    }
    await d.say("All the words are in the line. Now press Check.", d.button("Check"));
    await d.click(d.button("Check"));
    await d.say(eslMsg(d).textContent, eslMsg(d));
    return "That's Sentence Builder! If a word turns red, tap it to send it back. Medium and Challenge use one word per tile.";
  });

  Demo.register("listen-tap", async function (d) {
    var word = d.peek().word;
    await d.say("Press Listen to hear a word. Turn your sound on.", d.$(".esl-play"));
    await d.click(d.$(".esl-play"));
    await d.say("The word was \"" + word + "\". Tap the picture that matches.", d.$(".esl-pics"));
    await d.click(d.$('.esl-choice[data-word="' + word + '"]'));
    await d.say(eslMsg(d).textContent, eslMsg(d));
    await d.say("Press Slow to hear the word more slowly.");
    return "That's Listen and Tap! Medium hides the words under the pictures. Challenge plays two words that sound almost the same.";
  });

  Demo.register("fix-mistake", async function (d) {
    var p = d.peek();
    await d.say("Two sentences. One of them has a mistake.", d.$(".esl-stage"));
    await d.say("Read both. Which one sounds right?");
    await d.click(d.$('.esl-sentence[data-ok="1"]'));
    await d.say(eslMsg(d).textContent, eslMsg(d));
    await d.say("The reason explains the rule.", eslReason(d));
    return "That's Fix the Mistake! On Medium and Challenge, you tap the wrong word, then pick the right one.";
  });

  Demo.register("verb-tense", async function (d) {
    var it = d.peek().item;
    await d.say("Read the sentence. The verb is missing.", d.$(".esl-paper"));
    var mark = d.$(".esl-mark");
    if (mark) await d.say("\"" + it[4] + "\" is a time clue. It tells you when.", mark);
    var right = d.$$(".esl-bank .esl-tile").filter(function (b) { return it[2].indexOf(b.textContent) !== -1; })[0];
    await d.say("Pick the verb that fits that time.", d.$(".esl-bank"));
    await d.click(right);
    await d.say(eslMsg(d).textContent, eslReason(d));
    return "That's Verb Tense Sort! Medium has no highlighted clue. On Challenge, you type the verb yourself.";
  });

  Demo.register("odd-one-out", async function (d) {
    var it = d.peek().item;
    await d.say("Three of these words go together. One does not.", d.$(".esl-odd"));
    await d.say("Ask yourself: what group could three of them be in?");
    await d.click(d.$$(".esl-odd .esl-tile").filter(function (b) { return b.textContent === it[1]; })[0]);
    await d.say(eslMsg(d).textContent, eslMsg(d));
    await d.say("The reason tells you the group.", eslReason(d));
    return "That's Odd One Out! On Medium and Challenge, you also pick what the other three have in common.";
  });

  // ---------- Sudoku ----------
  Demo.register("sudoku", async function (d) {
    var p = d.peek(), n = p.n;
    await d.say("Sudoku: each row, each column and each box (thick lines) needs the numbers 1 to " + n + ", once each.", d.$(".sd-board"));
    var empty = []; p.givens.forEach(function (v, i) { if (!v) empty.push(i); });
    for (var k = 0; k < empty.length; k++) {
      var i = empty[k], cell = d.$('.sd-cell[data-i="' + i + '"]');
      if (k === 0) await d.say("Tap an empty square. Look at its row, column and box. Which number is missing?", cell);
      await d.click(cell, k < 2 ? 500 : 150);
      if (k === 0) await d.say("Then tap the number on the pad.", d.$(".sd-pad"));
      await d.click(d.$('.sd-pad [data-v="' + p.solution[i] + '"]'), k < 2 ? 500 : 150);
    }
    await d.say(d.$(".sd-side .message").textContent, d.$(".sd-side .message"));
    return "That's Sudoku! Use Notes to pencil in small possible numbers. Expert goes up to 16 by 16 and 18 by 18.";
  });
})();

// Cipher Lab: decode secret messages written in Caesar, Atbash, or Pigpen code.
// Messages come from the Teacher Content Pack ("cipherLab") plus built-in ones.
//
// Levels:
//   Easy      - short words with a clue. Caesar key is given. Pigpen shows each
//               letter's symbol. Typing a letter fills every matching box.
//   Medium    - short sentences. Caesar key is hidden, with one letter as a hint.
//               Pigpen shows the grid key instead of the symbol list.
//   Challenge - two-sentence messages with a short clue, no hints. Caesar: crack the key with
//               letter counts and short words. Also "Make a code" for a partner.
//   ESL       - same help as Easy, with short everyday English sentences.
(function () {
  var el = PuzzleLab.el;
  var A = 65, ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var CODES = {
    caesar: { name: "Caesar", tip: "Each letter slides along the alphabet by the key number." },
    atbash: { name: "Atbash", tip: "The alphabet is flipped: A and Z swap, B and Y swap, and so on." },
    pigpen: { name: "Pigpen", tip: "Each letter is drawn as the shape of the lines around it in the grid." }
  };
  var VIEW_KEY = "puzzleLab.cipherView";

  // ---------- Built-in messages (kid-friendly, grades 3 to 8) ----------
  var BUILT_IN = {
    easy: [
      ["FROG LEAP", "What a frog does"], ["SNOW DAY", "No school today!"], ["RED BARN", "Where a cow might sleep"],
      ["MOON", "It glows at night"], ["READ A BOOK", "Something to do in the library"], ["HELLO FRIEND", "A friendly greeting"],
      ["PIZZA PARTY", "A cheesy celebration"], ["SUNNY SKY", "Good weather"], ["FAST CAR", "It zooms down the road"],
      ["HAPPY CAT", "A purring pet"], ["LUNCH TIME", "Time to eat at school"], ["GREEN TREE", "It grows leaves"],
      ["SEE YOU SOON", "A way to say goodbye"], ["BRAVE KNIGHT", "A hero in armor"], ["TOP SECRET", "Don't tell anyone!"],
      ["OCEAN WAVE", "Water that rolls to the beach"], ["SUBMARINE", "A ship that goes under water"],
      ["PROPELLER", "It spins to push a submarine"], ["ROCKET", "It blasts into space"], ["MAGIC TRICK", "Now you see it, now you don't"]
    ],
    medium: [
      ["MEET ME AT THE LIBRARY", "A place to meet"], ["THE TREASURE IS UNDER THE SLIDE", "Where to dig"],
      ["A SUBMARINE USES ENERGY TO MOVE", "Science fact"], ["OWLS CAN TURN THEIR HEADS VERY FAR", "Animal fact"],
      ["BRING A PENCIL TO CLASS", "A reminder"], ["THE PASSWORD IS PURPLE BANANA", "A silly password"],
      ["PENGUINS CANNOT FLY BUT THEY SWIM FAST", "Bird fact"], ["READING IS MY SUPERPOWER", "A motto"],
      ["HONEYBEES TALK BY DANCING", "Insect fact"], ["THE SUN IS A STAR", "Space fact"],
      ["OCTOPUSES HAVE THREE HEARTS", "Ocean fact"], ["LOOK UNDER YOUR CHAIR", "A surprise"],
      ["SPIDERS ARE NOT INSECTS", "Animal fact"], ["A PROPELLER PUSHES WATER BACKWARD", "Science fact"],
      ["THE SECRET MEETING STARTS AT NOON", "When to meet"]
    ],
    challenge: [
      ["THE SUN IS HOT AND THE SEA IS BLUE. THE BIRDS SING IN THE TREES AND THE FISH SWIM IN THE WATER.", "A summer day outside"],
      ["A SUBMARINE CAN DIVE DEEP UNDER THE SEA. IT FILLS ITS TANKS WITH WATER TO SINK AND PUSHES THE WATER OUT TO RISE.", "How something goes down and up underwater"],
      ["THE TREASURE IS HIDDEN NEAR THE OLD TREE. WALK TEN STEPS EAST, THEN LOOK UNDER THE FLAT GREEN STONE.", "Directions to something hidden"],
      ["ENERGY CANNOT BE MADE OR DESTROYED. IT ONLY CHANGES FROM ONE KIND TO ANOTHER, LIKE STORED ENERGY TO MOTION.", "A rule about energy"],
      ["WHEN THE BELL RINGS, MEET ME BY THE FENCE. BRING THE SECRET MAP AND DO NOT TELL ANYONE WHERE WE ARE GOING.", "A secret plan for after class"],
      ["THE MOON HAS NO LIGHT OF ITS OWN. WE SEE IT BECAUSE THE SUN SHINES ON IT AND THE LIGHT BOUNCES BACK TO EARTH.", "Why something in the night sky glows"],
      ["HONEYBEES VISIT MANY FLOWERS EVERY DAY. THEY CARRY POLLEN FROM ONE FLOWER TO THE NEXT, AND THAT HELPS NEW SEEDS GROW.", "A small insect's big job"],
      ["THE FASTEST LAND ANIMAL IS THE CHEETAH. IT CAN RUN AS FAST AS A CAR ON THE HIGHWAY, BUT ONLY FOR A SHORT TIME.", "A record-setting animal"],
      ["EVERY SECRET AGENT NEEDS A CODE NAME. CHOOSE ONE THAT NOBODY WILL GUESS, AND KEEP IT HIDDEN IN A SAFE PLACE.", "Advice for spies"],
      ["THE PROPELLER SPINS AND PUSHES WATER BACK. THE WATER PUSHES THE SUBMARINE FORWARD, AND THE SUBMARINE MOVES AHEAD.", "What makes a sub move forward"]
    ]
  };

  // ---------- The codes ----------
  function isLetter(ch) { return ch >= "A" && ch <= "Z"; }
  function shift(ch, n) { return String.fromCharCode(A + (((ch.charCodeAt(0) - A + n) % 26) + 26) % 26); }
  function encodeLetter(code, ch, key) {
    if (code === "caesar") return shift(ch, key);
    if (code === "atbash") return String.fromCharCode(A + 25 - (ch.charCodeAt(0) - A));
    return ch; // Pigpen: the letter is drawn as a symbol
  }
  function decodeLetter(code, ch, key) { return code === "caesar" ? shift(ch, -key) : encodeLetter(code, ch, key); }
  function encodeText(code, text, key) {
    return text.split("").map(function (ch) { return isLetter(ch) ? encodeLetter(code, ch, key) : ch; }).join("");
  }
  function decodeText(code, text, key) {
    return text.split("").map(function (ch) { return isLetter(ch) ? decodeLetter(code, ch, key) : ch; }).join("");
  }

  // Pigpen: A-I in grid 1, J-R in grid 2 (with dots), S-V in X 1, W-Z in X 2 (with dots).
  // Each symbol is the lines that touch the letter's pen.
  function pigpenSvg(letter, size, cls) {
    var i = letter.charCodeAt(0) - A, s = size || 28, p = 3, m = s - p, c = s / 2, d = "", dot = false;
    if (i < 18) {
      dot = i >= 9;
      var k = i % 9, r = Math.floor(k / 3), col = k % 3;
      if (r > 0) d += "M" + p + " " + p + "H" + m;     // top line
      if (r < 2) d += "M" + p + " " + m + "H" + m;     // bottom line
      if (col > 0) d += "M" + p + " " + p + "V" + m;   // left line
      if (col < 2) d += "M" + m + " " + p + "V" + m;   // right line
    } else {
      dot = i >= 22;
      var w = (i - 18) % 4; // 0 top (V), 1 left (>), 2 right (<), 3 bottom (^)
      if (w === 0) d = "M" + p + " " + p + "L" + c + " " + m + "L" + m + " " + p;
      if (w === 1) d = "M" + p + " " + p + "L" + m + " " + c + "L" + p + " " + m;
      if (w === 2) d = "M" + m + " " + p + "L" + p + " " + c + "L" + m + " " + m;
      if (w === 3) d = "M" + p + " " + m + "L" + c + " " + p + "L" + m + " " + m;
    }
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + s + " " + s);
    svg.setAttribute("width", s); svg.setAttribute("height", s);
    svg.setAttribute("class", "cl-pig" + (cls ? " " + cls : ""));
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
    if (dot) {
      var circle = document.createElementNS(ns, "circle");
      circle.setAttribute("cx", c); circle.setAttribute("cy", c); circle.setAttribute("r", Math.max(2, s / 12));
      svg.appendChild(circle);
    }
    return svg;
  }

  function letterCount(text) { return text.replace(/[^A-Z]/g, "").length; }

  // ---------- The game ----------
  function mount(root, pack, levelInfo) {
    var cfg = pack.cipherLab || { codes: ["caesar", "atbash", "pigpen"], messages: [], useOnlyMyMessages: false };
    // The ESL level plays like Easy, with English-learner messages.
    var esl = levelInfo.level === "esl";
    var level = esl ? "easy" : levelInfo.level;
    var codes = cfg.codes.filter(function (c) { return CODES[c]; });
    if (!codes.length) codes = ["caesar"];
    var code = codes[0];
    var mode = "crack";            // Challenge only: "crack" or "make"
    var view = PackLoader.safeGet(VIEW_KEY) === "strip" ? "strip" : "wheel";
    var msg, key, wheelKey, boxes, solved, attempted, hintCard, touched = false;
    var hintsUsed = 0;   // hints past hintLimit() still work, but the round no longer counts as a win
    var checksUsed = 0;  // Challenge: checks past checkLimit() still work, but the round no longer counts as a win
    var used = {};

    root.appendChild(el("p", { class: "how-to", text: "Crack the secret message! Use the code key to turn each code letter back into a real letter." }));
    var levels = PuzzleLab.levelPicker("cipher-lab", levelInfo, function (lv) { esl = lv === "esl"; level = esl ? "easy" : lv; mode = "crack"; used = {}; fillWordMenu(); drawModeRow(); newMessage(); });
    root.appendChild(levels);

    // Words menu: the secret messages, or a word pack (ESL packs at the ESL
    // level, grade packs at the other levels). A pack word's meaning is the clue.
    var kit = window.WordKit, wordChoice = "";
    var wordSel = el("select", { id: "cl-words", onchange: function () {
      if (attempted && !solved) levels.mastery.result(false);
      wordChoice = wordSel.value; used = {}; newMessage();
    } });
    var wordWrap = el("div", { class: "select-wrap" }, [el("label", { class: "label", for: "cl-words", text: "Words:" }), wordSel]);
    root.appendChild(wordWrap);
    function wordPacks() { return kit ? (esl ? kit.esl : kit.grades) : []; }
    function fillWordMenu() {
      wordSel.innerHTML = "";
      wordSel.appendChild(el("option", { value: "", text: esl ? "ESL messages" : "Secret messages" }));
      wordPacks().forEach(function (pk) { wordSel.appendChild(el("option", { value: pk.id, text: pk.name + " words" })); });
      if (!wordPacks().some(function (pk) { return pk.id === wordChoice; })) wordChoice = "";
      wordSel.value = wordChoice;
      wordWrap.hidden = !kit;
    }
    function packMessages(id) {
      var pk = wordPacks().filter(function (x) { return x.id === id; })[0];
      if (!pk) return [];
      return pk.words.filter(function (w) { return /^[a-z]+( [a-z]+)*$/i.test(w.term) && w.term.length <= 24; })
        .map(function (w) { return { text: w.term.toUpperCase(), clue: w.meaning }; });
    }
    fillWordMenu();

    var codeRow = el("div", { class: "button-row cl-codes", role: "group", "aria-label": "Code" });
    var codeButtons = {};
    codes.forEach(function (c) {
      codeButtons[c] = el("button", { type: "button", class: "btn", text: CODES[c].name, onclick: function () {
        if (code === c) return;
        if (attempted && !solved) levels.mastery.result(false);
        code = c; newMessage();
      } });
      codeRow.appendChild(codeButtons[c]);
    });
    root.appendChild(codeRow);
    var modeRow = el("div", { class: "button-row cl-modes", role: "group", "aria-label": "Activity" });
    var crackBtn = el("button", { type: "button", class: "btn", text: "Crack a message", onclick: function () { if (mode !== "crack") { mode = "crack"; drawModeRow(); newMessage(); } } });
    var makeBtn = el("button", { type: "button", class: "btn", text: "Make a code", onclick: function () { if (mode !== "make") { mode = "make"; drawModeRow(); drawMake(); } } });
    modeRow.appendChild(crackBtn); modeRow.appendChild(makeBtn);
    root.appendChild(modeRow);

    var keyPanel = el("div", { class: "cl-keypanel" });
    var paper = el("div", { class: "cl-paper" });
    var side = el("div", { class: "cl-side" });
    var message = el("div", { class: "message", role: "status", "aria-live": "polite" });
    var checkBtn = el("button", { type: "button", class: "btn btn-primary", text: "Check", onclick: check });
    var hintBtn = el("button", { type: "button", class: "btn", text: "Hint", onclick: hint });
    var showBtn = el("button", { type: "button", class: "btn", text: "Show answer", onclick: showAnswer });
    var newBtn = el("button", { type: "button", class: "btn", text: "New message", onclick: function () {
      if (mode === "make") { printIt(); return; }
      if (attempted && !solved) levels.mastery.result(false);
      newMessage();
    } });
    var buttons = el("div", { class: "button-row cl-buttons" }, [checkBtn, hintBtn, showBtn, newBtn]);
    // Express answer: a student who has guessed the message can type it all at once.
    var expressInput = el("input", { type: "text", class: "cl-express-input", autocomplete: "off", spellcheck: "false", placeholder: "Type the whole message here", "aria-label": "Type the whole message" });
    var expressBtn = el("button", { type: "button", class: "btn", text: "Check my answer", onclick: expressCheck });
    expressInput.addEventListener("keydown", function (e) { if (e.key === "Enter") expressCheck(); });
    var express = el("div", { class: "cl-express" }, [el("label", { class: "label", text: "Know the whole message? Type your answer here:" }), el("div", { class: "cl-express-row" }, [expressInput, expressBtn])]);
    var crackPanel = el("div", { class: "cl-crack", hidden: true });
    var layout = el("div", { class: "cl-layout" }, [keyPanel, el("div", { class: "cl-main" }, [side, paper, express, buttons, message, crackPanel])]);
    root.appendChild(layout);

    // ---------- Code key panel ----------
    var wheelSvg, keyInput, keyLabel, stripBox, viewBtn, outerLetters = [], innerLetters = [], pickWedge = null, pickedSpot = -1, drawnKey = 0, anim = 0;

    function drawKeyPanel() {
      keyPanel.innerHTML = "";
      cancelAnimationFrame(anim);
      if (code === "caesar") drawCaesarKey();
      else if (code === "atbash") drawAtbashKey();
      else drawPigpenKey();
    }

    function drawCaesarKey() {
      var keyHidden = level !== "easy" && mode === "crack";
      keyPanel.appendChild(el("p", { class: "cl-keytitle", text: "Code key: " + (view === "wheel" ? "turn the outer ring" : "slide the bottom row") }));
      keyInput = el("input", { type: "number", min: "0", max: "25", inputmode: "numeric", class: "cl-keyinput", "aria-label": "Key number", readonly: level === "easy" && mode === "crack" ? true : null });
      keyInput.addEventListener("input", function () {
        var n = parseInt(keyInput.value, 10);
        if (isNaN(n)) return;
        n = ((n % 26) + 26) % 26;
        setWheelKey(n, true);
        if (mode === "make") drawMakeOutput();
      });
      if (view === "wheel") {
        var wrap = el("div", { class: "cl-wheel" });
        wheelSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        wheelSvg.setAttribute("viewBox", "0 0 300 300");
        wheelSvg.setAttribute("class", "cl-wheel-svg");
        wheelSvg.setAttribute("role", "img");
        wrap.appendChild(wheelSvg);
        keyLabel = el("div", { class: "cl-wheel-center" }, [el("span", { class: "cl-keyword", text: "Key" }), keyInput]);
        wrap.appendChild(keyLabel);
        keyPanel.appendChild(wrap);
        buildWheel();
        enableDrag(wheelSvg);
      } else {
        stripBox = el("div", { class: "cl-strip", role: "img" });
        keyPanel.appendChild(stripBox);
        keyPanel.appendChild(el("div", { class: "cl-strip-key" }, [el("span", { class: "cl-keyword", text: "Key" }), keyInput]));
      }
      var turnRow = el("div", { class: "button-row cl-turn" }, [
        el("button", { type: "button", class: "btn btn-small", "aria-label": "Turn key down one", text: "◀", disabled: keyInput.readOnly, onclick: function () { setWheelKey((wheelKey + 25) % 26, true); } }),
        el("button", { type: "button", class: "btn btn-small", "aria-label": "Turn key up one", text: "▶", disabled: keyInput.readOnly, onclick: function () { setWheelKey((wheelKey + 1) % 26, true); } })
      ]);
      keyPanel.appendChild(turnRow);
      viewBtn = el("button", { type: "button", class: "btn btn-small", text: view === "wheel" ? "Switch to strip" : "Switch to wheel", onclick: function () {
        view = view === "wheel" ? "strip" : "wheel";
        PackLoader.safeSet(VIEW_KEY, view);
        drawKeyPanel();
      } });
      keyPanel.appendChild(el("p", { class: "cl-keynote", text: "Outer letters are code. Inner letters are real." }));
      keyPanel.appendChild(viewBtn);
      drawnKey = wheelKey;
      keyInput.value = keyHidden && wheelKey === 0 && !touched ? "" : String(wheelKey);
      if (keyHidden && wheelKey === 0) keyInput.placeholder = "?";
      paintKey(wheelKey);
    }

    function buildWheel() {
      var ns = "http://www.w3.org/2000/svg", svg = wheelSvg;
      svg.innerHTML = "";
      function add(tag, attrs) { var n = document.createElementNS(ns, tag); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); svg.appendChild(n); return n; }
      add("circle", { cx: 150, cy: 150, r: 146, class: "cl-ring-outer" });
      add("circle", { cx: 150, cy: 150, r: 108, class: "cl-ring-inner" });
      add("circle", { cx: 150, cy: 150, r: 70, class: "cl-ring-center" });
      add("path", { d: "M138 2 L162 2 L158 78 L142 78 Z", class: "cl-window" }); // highlight at the top: real A and its code letter
      pickWedge = add("path", { d: "M138 2 L162 2 L158 78 L142 78 Z", class: "cl-pick-wedge", visibility: "hidden" }); // the pair a student clicked
      innerLetters = [];
      for (var i = 0; i < 26; i++) {
        var a = (i * 360 / 26 - 90) * Math.PI / 180;
        var it = add("text", { x: 150 + 89 * Math.cos(a), y: 150 + 89 * Math.sin(a) + 6, "text-anchor": "middle", class: "cl-inner-letter" });
        it.textContent = ABC[i];
        innerLetters.push(it);
      }
      pickedSpot = -1;
      outerLetters = [];
      for (var j = 0; j < 26; j++) {
        var t = add("text", { "text-anchor": "middle", class: "cl-outer-letter" });
        t.textContent = ABC[j];
        outerLetters.push(t);
      }
    }

    // Draw the outer ring (or strip) for a key that may be part-way between whole numbers while turning.
    function paintKey(k) {
      if (view === "wheel" && outerLetters.length) {
        for (var j = 0; j < 26; j++) {
          var a = ((j - k) * 360 / 26 - 90) * Math.PI / 180;
          outerLetters[j].setAttribute("x", (150 + 127 * Math.cos(a)).toFixed(1));
          outerLetters[j].setAttribute("y", (150 + 127 * Math.sin(a) + 6).toFixed(1));
        }
        var whole = ((Math.round(k) % 26) + 26) % 26;
        wheelSvg.setAttribute("aria-label", "Cipher wheel with key " + whole + ": real A is code " + ABC[whole]);
      } else if (stripBox) {
        var whole2 = ((Math.round(k) % 26) + 26) % 26;
        stripBox.setAttribute("aria-label", "Code strip with key " + whole2);
        fillStrip(stripBox, function (i) { return ABC[(i + whole2) % 26]; });
      }
    }

    function setWheelKey(n, fromStudent) {
      if (n !== wheelKey) clearPick();
      wheelKey = n;
      if (keyInput && document.activeElement !== keyInput) keyInput.value = String(n);
      if (fromStudent) touched = true;
      var from = drawnKey, to = n;
      if (to - from > 13) from += 26; else if (from - to > 13) from -= 26;
      var start = performance.now();
      cancelAnimationFrame(anim);
      (function step(now) {
        var t = Math.min(1, (now - start) / 250);
        drawnKey = from + (to - from) * t;
        paintKey(drawnKey);
        if (t < 1) anim = requestAnimationFrame(step); else drawnKey = n;
      })(start);
      if (mode === "crack") drawPreview();
    }

    // Drag the outer ring around to turn it.
    function enableDrag(svg) {
      var dragging = false, startAngle = 0, startKey = 0, moved = false, downAt = null;
      function angleOf(e) {
        var r = svg.getBoundingClientRect();
        return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
      }
      svg.addEventListener("pointerdown", function (e) {
        downAt = { x: e.clientX, y: e.clientY }; moved = false;
        if (keyInput.readOnly) return;
        var r = svg.getBoundingClientRect();
        var dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / (r.width / 300);
        if (dist < 108) return; // only the outer ring turns
        dragging = true; startAngle = angleOf(e); startKey = wheelKey;
        cancelAnimationFrame(anim);
        svg.setPointerCapture(e.pointerId);
      });
      svg.addEventListener("pointermove", function (e) {
        if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) moved = true;
        if (!dragging || !moved) return;
        var delta = angleOf(e) - startAngle;
        drawnKey = startKey - delta * 26 / 360;
        paintKey(drawnKey);
      });
      function end() {
        if (!dragging) return;
        dragging = false;
        var n = ((Math.round(drawnKey) % 26) + 26) % 26;
        touched = true;
        setWheelKey(n, true);
        if (mode === "make") drawMakeOutput();
      }
      svg.addEventListener("pointerup", end);
      svg.addEventListener("pointercancel", end);
      // A tap (not a drag) on a letter picks that pair: code letter outside, real letter inside.
      svg.addEventListener("click", function (e) {
        if (moved) { moved = false; return; }
        var r = svg.getBoundingClientRect(), scale = r.width / 300;
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        var dist = Math.hypot(dx, dy) / scale;
        if (dist < 70 || dist > 148) return; // the middle (key box) and outside the wheel don't pick
        var deg = Math.atan2(dy, dx) * 180 / Math.PI + 90;
        var spot = ((Math.round(deg * 26 / 360) % 26) + 26) % 26;
        pickSpot(spot);
      });
    }

    // Light up one pair on the wheel and put its real letter in the answer.
    function pickSpot(spot) {
      clearPick();
      pickedSpot = spot;
      var codeLetter = ABC[(spot + wheelKey) % 26];
      if (pickWedge) { pickWedge.setAttribute("transform", "rotate(" + (spot * 360 / 26) + " 150 150)"); pickWedge.setAttribute("visibility", "visible"); }
      if (innerLetters[spot]) innerLetters[spot].classList.add("picked");
      if (outerLetters[(spot + wheelKey) % 26]) outerLetters[(spot + wheelKey) % 26].classList.add("picked");
      enterLetter(ABC[spot], codeLetter);
    }
    function clearPick() {
      pickedSpot = -1;
      if (pickWedge) pickWedge.setAttribute("visibility", "hidden");
      innerLetters.concat(outerLetters).forEach(function (t) { t.classList.remove("picked"); });
      keyPanel.querySelectorAll(".picked").forEach(function (n) { n.classList.remove("picked"); });
    }

    // Clicking a pair fills every box under that code letter with its real letter, like typing it there.
    function enterLetter(real, codeLetter) {
      if (mode !== "crack" || solved || !boxes || !boxes.length) return;
      var what = code === "pigpen" ? "That symbol" : "Code " + codeLetter;
      var b = boxes.filter(function (x) { return x.code === codeLetter; })[0];
      if (!b) { setMessage(code === "pigpen" ? "That symbol isn't in this message." : "There's no code " + codeLetter + " in this message.", "bad"); return; }
      if (b.input.readOnly) return;
      b.input.value = real;
      var dup = typed(b);
      if (!dup) setMessage(what + " = real " + real + ".", "");
    }

    // Two blocks (A to M, then N to Z), each a real row with its code row right under it.
    function fillStrip(box, codeFor) {
      box.innerHTML = "";
      [0, 13].forEach(function (startAt) {
        var top = el("div", { class: "cl-strip-row real" }), bottom = el("div", { class: "cl-strip-row code" });
        for (var i = startAt; i < startAt + 13; i++) {
          (function (i) {
            var realEl = el("span", { text: ABC[i] }), codeEl = el("span", { text: codeFor(i) });
            var pick = function () { clearPick(); realEl.classList.add("picked"); codeEl.classList.add("picked"); enterLetter(ABC[i], codeFor(i)); };
            realEl.addEventListener("click", pick); codeEl.addEventListener("click", pick);
            top.appendChild(realEl); bottom.appendChild(codeEl);
          })(i);
        }
        box.appendChild(el("span", { class: "cl-strip-label", text: "Real" })); box.appendChild(top);
        box.appendChild(el("span", { class: "cl-strip-label", text: "Code" })); box.appendChild(bottom);
      });
    }

    function drawAtbashKey() {
      keyPanel.appendChild(el("p", { class: "cl-keytitle", text: "Code key: the alphabet flipped" }));
      var box = el("div", { class: "cl-strip", role: "img", "aria-label": "Atbash chart: A swaps with Z, B with Y, and so on" });
      fillStrip(box, function (i) { return ABC[25 - i]; });
      keyPanel.appendChild(box);
      keyPanel.appendChild(el("p", { class: "cl-keynote", text: CODES.atbash.tip + " It works the same both ways." }));
    }

    function drawPigpenKey() {
      if (level === "easy" || mode === "make") {
        keyPanel.appendChild(el("p", { class: "cl-keytitle", text: "Code key: each letter and its symbol" }));
        var grid = el("div", { class: "cl-pig-table" });
        for (var i = 0; i < 26; i++) (function (i) {
          var cell = el("div", { class: "cl-pig-cell" }, [el("span", { text: ABC[i] }), pigpenSvg(ABC[i], 26)]);
          cell.addEventListener("click", function () { clearPick(); cell.classList.add("picked"); enterLetter(ABC[i], ABC[i]); });
          grid.appendChild(cell);
        })(i);
        keyPanel.appendChild(grid);
      } else {
        keyPanel.appendChild(el("p", { class: "cl-keytitle", text: "Code key: the pigpen grids" }));
        var ns = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 300 260"); svg.setAttribute("class", "cl-pig-grids");
        svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Pigpen key: two tic-tac-toe grids and two X shapes; the second of each has dots");
        function line(x1, y1, x2, y2) { var l = document.createElementNS(ns, "line"); l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2); svg.appendChild(l); }
        function txt(x, y, s) { var t = document.createElementNS(ns, "text"); t.setAttribute("x", x); t.setAttribute("y", y); t.setAttribute("text-anchor", "middle"); t.textContent = s; svg.appendChild(t); }
        function dot(x, y) { var c = document.createElementNS(ns, "circle"); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 3); svg.appendChild(c); }
        [[10, 0], [160, 9]].forEach(function (g) {
          var x0 = g[0], off = g[1];
          line(x0 + 43, 10, x0 + 43, 130); line(x0 + 87, 10, x0 + 87, 130); line(x0, 50, x0 + 130, 50); line(x0, 90, x0 + 130, 90);
          for (var k = 0; k < 9; k++) {
            var cx = x0 + 22 + (k % 3) * 44, cy = 36 + Math.floor(k / 3) * 40;
            txt(cx - (off ? 7 : 0), cy, ABC[off + k]);
            if (off) dot(cx + 8, cy - 5);
          }
        });
        [[75, 18], [225, 22]].forEach(function (g) {
          var cx = g[0], cy = 200, off = g[1];
          line(cx - 45, cy - 45, cx + 45, cy + 45); line(cx + 45, cy - 45, cx - 45, cy + 45);
          var spots = [[0, -26], [-28, 4], [28, 4], [0, 34]];
          spots.forEach(function (sp, n) { txt(cx + sp[0] - (off === 22 ? 6 : 0), cy + sp[1], ABC[off + n]); if (off === 22) dot(cx + sp[0] + 8, cy + sp[1] - 5); });
        });
        keyPanel.appendChild(svg);
        keyPanel.appendChild(el("p", { class: "cl-keynote", text: "Find the pen with the same shape. A dot means the second grid or X." }));
      }
    }

    // ---------- Messages ----------
    function pool() {
      if (wordChoice) { var words = packMessages(wordChoice); if (words.length) return words; }
      if (esl) return ((window.ESL_CONTENT && window.ESL_CONTENT.cipher) || BUILT_IN.easy).map(function (m) { return { text: m[0], clue: m[1] }; });
      var mine = PuzzleLab.forLevel(cfg.messages || [], level).map(function (m) { return { text: m.text, clue: m.clue }; });
      var built = BUILT_IN[level].map(function (m) { return typeof m === "string" ? { text: m, clue: "" } : { text: m[0], clue: m[1] }; });
      if (cfg.useOnlyMyMessages && mine.length) return mine;
      return mine.concat(built);
    }

    function pickMessage() {
      var list = pool();
      var fresh = list.filter(function (m) { return !used[m.text]; });
      if (!fresh.length) { used = {}; fresh = list; }
      var m = PuzzleLab.pick(fresh);
      used[m.text] = true;
      return m;
    }

    function newMessage() {
      Object.keys(codeButtons).forEach(function (c) { codeButtons[c].setAttribute("aria-pressed", c === code ? "true" : "false"); });
      drawModeRow();
      if (mode === "make") { drawMake(); return; }
      msg = pickMessage();
      key = code !== "caesar" ? 0 : level === "easy" ? 1 + Math.floor(Math.random() * 6) : 1 + Math.floor(Math.random() * 25);
      wheelKey = level === "easy" ? key : 0;
      solved = false; attempted = false; touched = false; hintsUsed = 0; checksUsed = 0;
      setMessage("", "");
      drawKeyPanel();
      drawPaper();
      drawSide();
      drawCrack();
      checkBtn.hidden = false; hintBtn.hidden = level === "challenge"; showBtn.hidden = false; newBtn.textContent = "New message";
      express.hidden = false; expressInput.value = "";
      labelHint(); labelCheck();
    }

    function drawModeRow() {
      modeRow.hidden = level !== "challenge";
      crackBtn.setAttribute("aria-pressed", mode === "crack" ? "true" : "false");
      makeBtn.setAttribute("aria-pressed", mode === "make" ? "true" : "false");
    }

    function setMessage(text, kind) { message.textContent = text; message.className = "message" + (kind ? " " + kind : ""); }

    // ---------- The parchment with the coded message ----------
    function drawPaper() {
      paper.innerHTML = "";
      paper.className = "cl-paper" + (letterCount(msg.text) > 50 ? " long" : "");
      paper.appendChild(el("p", { class: "cl-paper-title", text: "A secret message" }));
      paper.appendChild(el("span", { class: "cl-seal", "aria-hidden": "true", text: "C" }));
      var coded = encodeText(code, msg.text, key);
      var lines = el("div", { class: "cl-words" });
      boxes = [];
      coded.split(" ").forEach(function (word, wi) {
        var w = el("div", { class: "cl-word" });
        word.split("").forEach(function (ch) {
          if (!isLetter(ch)) { w.appendChild(el("div", { class: "cl-cell punct" }, [el("span", { class: "cl-code", text: ch }), el("span", { class: "cl-punct", text: ch })])); return; }
          var plain = decodeLetter(code, ch, key);
          var input = el("input", { type: "text", maxlength: "1", class: "cl-box", autocomplete: "off", autocapitalize: "characters", spellcheck: "false",
            "aria-label": "Code " + (code === "pigpen" ? "symbol for letter number " + (boxes.length + 1) : "letter " + ch) + ", your letter" });
          var codeEl = code === "pigpen" ? el("span", { class: "cl-code pig" }, [pigpenSvg(ch, 30)]) : el("span", { class: "cl-code", text: ch });
          var cell = el("div", { class: "cl-cell" }, [codeEl, input]);
          var b = { code: ch, plain: plain, input: input, cell: cell };
          boxes.push(b);
          input.addEventListener("input", function () { typed(b); });
          input.addEventListener("keydown", function (e) { keyed(b, e); });
          input.addEventListener("focus", function () { highlight(b.code); input.select(); });
          w.appendChild(cell);
        });
        lines.appendChild(w);
        if (wi < coded.split(" ").length - 1) lines.appendChild(el("div", { class: "cl-space", "aria-hidden": "true" }));
      });
      paper.appendChild(lines);
      if (msg.clue) paper.appendChild(el("p", { class: "cl-clue", text: "Clue: " + msg.clue }));
    }

    function highlight(c) { boxes.forEach(function (b) { b.cell.classList.toggle("same", b.code === c); }); }

    // Typing a letter fills every box with the same code letter, then jumps ahead.
    function typed(b) {
      var v = (b.input.value || "").toUpperCase().replace(/[^A-Z]/g, "");
      v = v.slice(-1);
      attempted = true;
      boxes.forEach(function (o) { if (o.code === b.code) { o.input.value = v; o.cell.classList.remove("wrong"); } });
      setMessage("", "");
      var dup = markDuplicates(b, v);
      if (dup) setMessage(v + " is already used for " + (code === "pigpen" ? "a different symbol" : "code " + dup) + ". Each real letter goes with only one code letter.", "bad");
      if (v) {
        var i = boxes.indexOf(b);
        for (var k = 1; k <= boxes.length; k++) {
          var n = boxes[(i + k) % boxes.length];
          if (!n.input.value) { n.input.focus(); return dup; }
        }
      }
      return dup;
    }

    // Easy only: mark (in orange) any real letter used for two different code letters.
    // Medium and Challenge expect students to remember the rule themselves.
    // Returns another code letter that already uses v, if any.
    function markDuplicates(b, v) {
      boxes.forEach(function (o) { o.cell.classList.remove("dup"); });
      if (level !== "easy") return null;
      var byReal = {};
      boxes.forEach(function (o) { if (o.input.value) { byReal[o.input.value] = byReal[o.input.value] || {}; byReal[o.input.value][o.code] = true; } });
      boxes.forEach(function (o) { if (o.input.value && Object.keys(byReal[o.input.value]).length > 1) o.cell.classList.add("dup"); });
      if (!b || !v) return null;
      var others = Object.keys(byReal[v] || {}).filter(function (c) { return c !== b.code; });
      return others.length ? others[0] : null;
    }

    function keyed(b, e) {
      var i = boxes.indexOf(b);
      if (e.key === "Backspace" && !b.input.value && i > 0) { e.preventDefault(); boxes[i - 1].input.focus(); }
      else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); boxes[i - 1].input.focus(); }
      else if (e.key === "ArrowRight" && i < boxes.length - 1) { e.preventDefault(); boxes[i + 1].input.focus(); }
      else if (e.key === "Enter") { e.preventDefault(); check(); }
    }

    function fillAnswer(mark) {
      boxes.forEach(function (b) { b.input.value = b.plain; b.input.readOnly = true; b.cell.classList.remove("wrong"); b.cell.classList.remove("dup"); if (mark) b.cell.classList.add("right"); });
    }

    // ---------- Side notes: hint card and tips ----------
    function drawSide() {
      side.innerHTML = "";
      hintCard = null;
      if (code === "caesar" && level === "medium") {
        var letters = msg.text.replace(/[^A-Z]/g, "");
        var real = letters.indexOf("E") !== -1 ? "E" : letters[0];
        hintCard = el("div", { class: "cl-hintcard", text: "Hint: code " + shift(real, key) + " = real " + real + ". Turn the key until they line up." });
        side.appendChild(hintCard);
      }
      side.appendChild(el("p", { class: "cl-tip", text: CODES[code].tip }));
    }

    // ---------- Challenge: crack a Caesar message ----------
    var chosenBar = null;
    function drawCrack() {
      crackPanel.innerHTML = "";
      crackPanel.hidden = !(code === "caesar" && level === "challenge" && mode === "crack");
      if (crackPanel.hidden) return;
      var coded = encodeText(code, msg.text, key);
      var counts = {};
      coded.replace(/[^A-Z]/g, "").split("").forEach(function (c) { counts[c] = (counts[c] || 0) + 1; });
      var order = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || (a < b ? -1 : 1); }).slice(0, 10);
      var max = counts[order[0]] || 1;
      crackPanel.appendChild(el("h3", { class: "cl-crack-title", text: "Crack it: how many times each code letter appears" }));
      crackPanel.appendChild(el("p", { class: "cl-tip", text: "In English, E is the most common letter, then T, A, and O. Tap a tall bar, then try it as E." }));
      var bars = el("div", { class: "cl-bars", role: "group", "aria-label": "Letter counts" });
      chosenBar = order[0];
      var tryBtn = el("button", { type: "button", class: "btn btn-primary" });
      function paintBars() {
        Array.prototype.forEach.call(bars.children, function (b) { b.setAttribute("aria-pressed", b.dataset.letter === chosenBar ? "true" : "false"); });
        tryBtn.textContent = "Try " + chosenBar + " as E";
      }
      order.forEach(function (c) {
        var b = el("button", { type: "button", class: "cl-bar", "aria-label": c + " appears " + counts[c] + " times", onclick: function () { chosenBar = c; paintBars(); } }, [
          el("span", { class: "cl-bar-count", text: String(counts[c]) }),
          el("span", { class: "cl-bar-fill", style: "height:" + Math.round(16 + 84 * counts[c] / max) + "px" }),
          el("span", { class: "cl-bar-letter", text: c })
        ]);
        b.dataset.letter = c;
        bars.appendChild(b);
      });
      crackPanel.appendChild(bars);
      tryBtn.addEventListener("click", function () { attempted = true; setWheelKey(((chosenBar.charCodeAt(0) - 69) % 26 + 26) % 26, true); });
      crackPanel.appendChild(el("div", { class: "button-row cl-try" }, [tryBtn]));
      paintBars();

      // Short words: a common 3-letter word is often THE; 1-letter words are A or I.
      var words = coded.replace(/[^A-Z ]/g, "").split(" ").filter(Boolean);
      var byLen = { 1: {}, 2: {}, 3: {} };
      words.forEach(function (w) { if (byLen[w.length]) byLen[w.length][w] = (byLen[w.length][w] || 0) + 1; });
      var shortRow = el("div", { class: "cl-short" });
      function top(len) { return Object.keys(byLen[len]).sort(function (a, b) { return byLen[len][b] - byLen[len][a]; }); }
      var three = top(3), one = top(1), two = top(2);
      if (three.length) {
        shortRow.appendChild(el("span", { class: "cl-short-words", text: "3-letter words: " + three.slice(0, 4).map(function (w) { return w + (byLen[3][w] > 1 ? " (x" + byLen[3][w] + ")" : ""); }).join(", ") }));
        shortRow.appendChild(el("button", { type: "button", class: "btn btn-small", text: "Try " + three[0] + " as THE", onclick: function () { attempted = true; setWheelKey(((three[0].charCodeAt(0) - 84) % 26 + 26) % 26, true); } }));
      }
      if (one.length) {
        shortRow.appendChild(el("span", { class: "cl-short-words", text: "1-letter words: " + one.join(", ") + " (A or I?)" }));
        shortRow.appendChild(el("button", { type: "button", class: "btn btn-small", text: "Try " + one[0] + " as A", onclick: function () { attempted = true; setWheelKey(((one[0].charCodeAt(0) - 65) % 26 + 26) % 26, true); } }));
      } else if (two.length) {
        shortRow.appendChild(el("span", { class: "cl-short-words", text: "2-letter words: " + two.slice(0, 4).join(", ") + " (IS, IT, TO, OF?)" }));
      }
      crackPanel.appendChild(shortRow);
      crackPanel.appendChild(el("p", { class: "cl-preview", "aria-live": "polite" }));
      drawPreview();
    }

    function drawPreview() {
      var p = crackPanel.querySelector(".cl-preview");
      if (!p || crackPanel.hidden || !msg) return;
      if (!touched) { p.textContent = "Turn the wheel or try a bar to see a preview here."; return; }
      var guess = decodeText("caesar", encodeText("caesar", msg.text, key), wheelKey);
      p.textContent = "Preview with key " + wheelKey + ": " + guess + "  (Does it read like English? If not, try the next tallest bar.)";
    }

    // ---------- Check, hint, show ----------
    function check() {
      if (solved || mode !== "crack") return;
      attempted = true;
      if (level === "challenge") { checksUsed++; labelCheck(); }
      var tooManyChecks = level === "challenge" && checksUsed > checkLimit();
      var crackByKey = code === "caesar" && level === "challenge" && touched && wheelKey === key;
      var empty = boxes.filter(function (b) { return !b.input.value; }).length;
      var wrong = boxes.filter(function (b) { return b.input.value && b.input.value !== b.plain; });
      if (crackByKey || (!empty && !wrong.length)) {
        solved = true;
        fillAnswer(true);
        checkBtn.hidden = true; hintBtn.hidden = true; showBtn.hidden = true; express.hidden = true;
        if (tooManyChecks) {
          setMessage("You finished the message! You used more than " + plural(checkLimit(), "check") + ", so this one doesn't count toward stars. Try a new message: use the letter counts to need fewer checks.", "");
          levels.mastery.result(false);
          return;
        }
        if (hintsUsed > hintLimit()) {
          setMessage("You finished the message, but with more than " + plural(hintLimit(), "hint") + ", so it doesn't count as a win. Try a new message and use fewer hints!", "");
          levels.mastery.result(false);
          return;
        }
        setMessage(crackByKey && (empty || wrong.length) ? "You cracked it! The key is " + key + ". Here is the message." : "You cracked the code!" + (code === "caesar" ? " The key was " + key + "." : ""), "good");
        levels.mastery.result(true);
        checkBtn.hidden = true; hintBtn.hidden = true; showBtn.hidden = true; express.hidden = true;
        return;
      }
      if (level !== "challenge") wrong.forEach(function (b) { b.cell.classList.add("wrong"); });
      var parts = [];
      if (wrong.length) parts.push(wrong.length + (wrong.length === 1 ? " letter is" : " letters are") + " not right" + (level !== "challenge" ? " (marked in red)" : ""));
      if (empty) parts.push(empty + (empty === 1 ? " box is" : " boxes are") + " still empty");
      setMessage("Not quite: " + parts.join(", and ") + "." +
        (level === "challenge" && checksUsed === checkLimit() ? " That was your last check that counts. You can keep going, but this message won't earn a star." : ""), "bad");
    }

    function hint() {
      if (solved || mode !== "crack") return;
      var open = boxes.filter(function (b) { return b.input.value !== b.plain; });
      if (!open.length) return;
      var b = PuzzleLab.pick(open);
      attempted = true;
      boxes.forEach(function (o) { if (o.code === b.code) { o.input.value = o.plain; o.cell.classList.remove("wrong"); o.cell.classList.add("hinted"); } });
      markDuplicates(null, "");
      hintsUsed++;
      var over = hintsUsed > hintLimit();
      setMessage("Hint: every " + (code === "pigpen" ? "symbol like that" : "code " + b.code) + " is a real " + b.plain + "." +
        (over ? " That's more than " + plural(hintLimit(), "hint") + ", so this message won't count as a win." : ""), over ? "bad" : "");
      labelHint();
    }

    // Up to a third of the different code letters can be hinted (at least 1) and the round still counts.
    function hintLimit() {
      var seen = {};
      (boxes || []).forEach(function (b) { seen[b.code] = true; });
      return Math.max(1, Math.floor(Object.keys(seen).length / 3));
    }
    function labelHint() {
      var left = hintLimit() - hintsUsed;
      hintBtn.textContent = left > 0 ? "Hint (" + left + " left)" : "Hint (won't count)";
    }
    // Express answer: compare letters only (spaces, punctuation and capitals don't matter).
    // Right: fill the paper and check it like a finished message. Wrong: say how many words are right.
    // On Challenge each try uses a check, the same as the Check button.
    function expressCheck() {
      if (solved || mode !== "crack" || !boxes) return;
      var guess = expressInput.value.toUpperCase();
      if (!guess.replace(/[^A-Z]/g, "")) { setMessage("Type the whole message in the box first.", "bad"); expressInput.focus(); return; }
      if (guess.replace(/[^A-Z]/g, "") === boxes.map(function (b) { return b.plain; }).join("")) {
        boxes.forEach(function (b) { b.input.value = b.plain; b.cell.classList.remove("wrong"); });
        check();
        return;
      }
      attempted = true;
      if (level === "challenge") { checksUsed++; labelCheck(); }
      var words = function (t) { return t.split(/\s+/).map(function (w) { return w.replace(/[^A-Z]/g, ""); }).filter(Boolean); };
      var real = words(msg.text.toUpperCase()), mine = words(guess);
      var right = real.filter(function (w, i) { return mine[i] === w; }).length;
      setMessage("Not quite: " + right + " of " + real.length + " words are right and in the right place. Keep going!" +
        (level === "challenge" && checksUsed === checkLimit() ? " That was your last check that counts. You can keep going, but this message won't earn a star." : ""), "bad");
    }

    // Challenge: as many checks as the most common letter in the message appears (3 E's = 3 checks).
    function checkLimit() {
      var count = {}, most = 0;
      (boxes || []).forEach(function (b) { count[b.code] = (count[b.code] || 0) + 1; most = Math.max(most, count[b.code]); });
      return Math.max(1, most);
    }
    function labelCheck() {
      if (level !== "challenge") { checkBtn.textContent = "Check"; return; }
      var left = checkLimit() - checksUsed;
      checkBtn.textContent = left > 0 ? "Check (" + left + " left)" : "Check (won't count)";
    }
    function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

    function showAnswer() {
      if (solved || mode !== "crack") return;
      solved = true;
      fillAnswer(false);
      if (code === "caesar") setWheelKey(key, false);
      setMessage("Here is the answer" + (code === "caesar" ? ". The key was " + key : "") + ". Try another one!", "");
      if (attempted) levels.mastery.result(false);
      checkBtn.hidden = true; hintBtn.hidden = true; showBtn.hidden = true; express.hidden = true;
    }

    // ---------- Challenge: make a code for a partner ----------
    var makeText = "MEET AT THE LIBRARY", makeOut;
    function drawMake() {
      Object.keys(codeButtons).forEach(function (c) { codeButtons[c].setAttribute("aria-pressed", c === code ? "true" : "false"); });
      setMessage("", "");
      crackPanel.hidden = true;
      if (code === "caesar" && (wheelKey === undefined || wheelKey === 0)) wheelKey = 7;
      drawKeyPanel();
      touched = true;
      if (keyInput) { keyInput.readOnly = false; keyInput.value = String(wheelKey); }
      paper.innerHTML = "";
      paper.className = "cl-paper make";
      paper.appendChild(el("p", { class: "cl-paper-title", text: "Write your secret message" }));
      var area = el("textarea", { class: "cl-make-input", rows: "3", maxlength: "160", spellcheck: "false", "aria-label": "Your message" });
      area.value = makeText;
      area.addEventListener("input", function () { makeText = area.value.toUpperCase(); drawMakeOutput(); });
      paper.appendChild(area);
      paper.appendChild(el("p", { class: "cl-paper-title", text: "Coded for your partner" + (code === "caesar" ? " (tell them the key, or let them crack it!)" : "") }));
      makeOut = el("div", { class: "cl-make-out cl-print" });
      paper.appendChild(makeOut);
      drawMakeOutput();
      side.innerHTML = "";
      side.appendChild(el("p", { class: "cl-tip", text: code === "caesar" ? "Pick any key from 1 to 25 in the middle of the wheel." : CODES[code].tip }));
      checkBtn.hidden = true; hintBtn.hidden = true; showBtn.hidden = true; express.hidden = true;
      newBtn.textContent = "Print it";
    }

    function drawMakeOutput() {
      if (!makeOut) return;
      makeOut.innerHTML = "";
      var text = (makeText || "").toUpperCase();
      if (code === "pigpen") {
        text.split(" ").forEach(function (word) {
          var w = el("span", { class: "cl-make-word" });
          word.split("").forEach(function (ch) { if (isLetter(ch)) w.appendChild(pigpenSvg(ch, 28)); else if (ch.trim()) w.appendChild(el("span", { text: ch })); });
          makeOut.appendChild(w);
        });
      } else {
        makeOut.appendChild(el("span", { class: "cl-make-text", text: encodeText(code, text, wheelKey || 0) }));
      }
      if (code !== "pigpen") {
        makeOut.appendChild(el("div", { class: "button-row cl-make-buttons" }, [
          el("button", { type: "button", class: "btn btn-small", text: "Copy", onclick: function (e) {
            var t = encodeText(code, text, wheelKey || 0), btn = e.target;
            var done = function () { btn.textContent = "Copied!"; setTimeout(function () { btn.textContent = "Copy"; }, 1500); };
            if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, function () {}); else done();
          } })
        ]));
      }
    }

    // "New message" becomes "Print it" in Make a code: prints only the coded message.
    function printIt() {
      document.body.classList.add("cl-printing");
      var off = function () { document.body.classList.remove("cl-printing"); window.removeEventListener("afterprint", off); };
      window.addEventListener("afterprint", off);
      window.print();
    }

    newMessage();
    if (levelInfo.demo) levelInfo.demo.peek = function () { return { key: key, plain: msg.text, code: code }; };
    return function () { cancelAnimationFrame(anim); document.body.classList.remove("cl-printing"); };
  }

  PuzzleLab.registerGame({
    id: "cipher-lab",
    tagline: "Crack secret codes",
    settingsKey: "cipherLab",
    esl: true,
    defaultLevel: "easy",
    demoLevel: "easy",
    title: "Cipher Lab",
    description: "Crack secret messages in Caesar, Atbash, and Pigpen code.",
    accent: 2,
    mount: mount
  });

  window.CipherLab = { encodeText: encodeText, decodeText: decodeText, BUILT_IN: BUILT_IN };
})();

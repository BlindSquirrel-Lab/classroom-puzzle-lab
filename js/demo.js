// Demo player: plays a game by itself, slowly, with a caption for each step.
// Each game's demo script lives in js/demos.js and uses the helpers below.
// A demo never counts toward stars. The student can Pause, skip to the Next
// step, or Stop at any time. While a demo runs, clicks and keys on the game
// are blocked so the demo isn't mixed up by accident.
(function () {
  var scripts = {};
  var STOP = { stop: true };

  function register(id, fn) { scripts[id] = fn; }
  function has(id) { return !!scripts[id]; }

  function run(game, holder, hooks, pack) {
    var el = PuzzleLab.el;
    var paused = false, stopped = false, skipping = false, ended = false;

    // ----- the caption bar -----
    var caption = el("p", { class: "demo-caption", "aria-live": "polite" });
    var pauseBtn = el("button", { type: "button", class: "btn", text: "Pause", onclick: function () {
      paused = !paused; pauseBtn.textContent = paused ? "Play" : "Pause";
    } });
    var nextBtn = el("button", { type: "button", class: "btn", text: "Next step", onclick: function () { skipping = true; paused = false; pauseBtn.textContent = "Pause"; } });
    var stopBtn = el("button", { type: "button", class: "btn btn-primary", text: "Stop demo", onclick: function () { location.hash = "#" + game.id; } });
    var buttons = el("div", { class: "demo-buttons" }, [pauseBtn, nextBtn, stopBtn]);
    var bar = el("div", { class: "demo-bar", role: "region", "aria-label": "Demo" }, [
      el("span", { class: "demo-tag", text: "Demo" }), caption, buttons
    ]);
    document.body.appendChild(bar);
    document.body.classList.add("demo-on");

    // ----- block the student's own clicks and keys on the game -----
    holder.classList.add("demo-locked");
    var shield = el("div", { class: "demo-shield", title: "This is a demo. Press Stop demo to play." });
    holder.appendChild(shield);
    function blockKeys(e) {
      if (!e.isTrusted) return; // the demo's own key presses
      if (bar.contains(e.target)) return;
      if (e.key === "Escape") { location.hash = "#" + game.id; return; }
      if (e.key === "Tab") return;
      e.stopImmediatePropagation(); e.preventDefault();
    }
    document.addEventListener("keydown", blockKeys, true);

    // ----- the highlight ring -----
    var ring = el("div", { class: "demo-ring", hidden: true });
    document.body.appendChild(ring);
    function ringOn(target) {
      if (!target || !target.getBoundingClientRect) { ring.hidden = true; return; }
      var r = target.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - bar.offsetHeight - 10) {
        target.scrollIntoView({ block: "center" });
        r = target.getBoundingClientRect();
      }
      ring.style.left = (r.left + window.scrollX - 6) + "px";
      ring.style.top = (r.top + window.scrollY - 6) + "px";
      ring.style.width = (r.width + 12) + "px";
      ring.style.height = (r.height + 12) + "px";
      ring.hidden = false;
    }

    // ----- timing -----
    function gate() {
      if (stopped) return Promise.reject(STOP);
      if (!paused) return Promise.resolve();
      return new Promise(function (res, rej) {
        (function tick() { if (stopped) rej(STOP); else if (!paused) res(); else setTimeout(tick, 100); })();
      });
    }
    function wait(ms) {
      return gate().then(function () {
        return new Promise(function (res, rej) {
          var left = ms;
          (function tick() {
            if (stopped) return rej(STOP);
            if (skipping || left <= 0) return res();
            if (!paused) left -= 50;
            setTimeout(tick, 50);
          })();
        });
      }).then(gate);
    }

    // ----- helpers for demo scripts -----
    var d = {
      pack: pack,
      root: holder,
      peek: function () { return hooks.peek ? hooks.peek() : {}; },
      $: function (sel) { return holder.querySelector(sel); },
      $$: function (sel) { return Array.prototype.slice.call(holder.querySelectorAll(sel)); },
      button: function (text) {
        return d.$$("button").filter(function (b) { return !b.hidden && b.offsetParent !== null && b.textContent.trim().indexOf(text) === 0; })[0] || null;
      },
      wait: wait,
      // Show a caption, point at something, and give time to read.
      say: function (text, target) {
        return gate().then(function () {
          skipping = false;
          caption.textContent = text;
          ringOn(target || null);
          return wait(1600 + text.length * 45);
        });
      },
      point: function (target) { return gate().then(function () { ringOn(target); return wait(500); }); },
      click: function (target, pause) {
        return gate().then(function () {
          if (!target) return;
          ringOn(target);
          return wait(pause === undefined ? 550 : pause).then(function () { target.click(); return wait(250); });
        });
      },
      key: function (k, pause) {
        return gate().then(function () {
          document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
          return wait(pause === undefined ? 220 : pause);
        });
      },
      typeKeys: function (text, pause) {
        var p = Promise.resolve();
        text.split("").forEach(function (ch) { p = p.then(function () { return d.key(ch, pause); }); });
        return p;
      },
      typeInto: function (input, text) {
        return gate().then(function () {
          ringOn(input);
          input.value = "";
          var p = wait(300);
          text.split("").forEach(function (ch) {
            p = p.then(function () { input.value += ch; input.dispatchEvent(new Event("input", { bubbles: true })); return wait(180); });
          });
          return p;
        });
      }
    };

    function finish(text) {
      if (stopped) return;
      ended = true;
      ring.hidden = true;
      caption.textContent = text || "That's how to play!";
      buttons.innerHTML = "";
      buttons.appendChild(el("button", { type: "button", class: "btn", text: "Watch again", onclick: function () { location.hash = "#" + game.id + "?demo=" + Date.now(); } }));
      buttons.appendChild(el("button", { type: "button", class: "btn btn-primary", text: "Play it myself", onclick: function () { location.hash = "#" + game.id; } }));
    }

    setTimeout(function () {
      Promise.resolve().then(function () { return scripts[game.id](d); })
        .then(function (endText) { finish(endText); })
        .catch(function (err) {
          if (err === STOP) return;
          if (window.console) console.error("Demo stopped:", err);
          finish("The demo could not finish. Press Play it myself to try the game.");
        });
    }, 300);

    return function cleanup() {
      stopped = true;
      document.removeEventListener("keydown", blockKeys, true);
      bar.remove(); ring.remove();
      document.body.classList.remove("demo-on");
    };
  }

  window.Demo = { register: register, has: has, run: run };
})();

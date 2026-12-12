// Automated answer-key checks for prototypes/orbital-filler.html.
// Run on a Mac (no node needed):  osascript -l JavaScript tools/chem-checks/orbital-filler-check.js
// Or paste everything below the "checks" line into the browser console on the Orbital Filler page.
// It loads the game's own chemistry code (between CORE-START and CORE-END) and checks it
// against a configuration table typed in by hand, separately from the game's code.

function loadCore() {
  ObjC.import('Foundation');
  var here = $.NSString.stringWithString($.NSProcessInfo.processInfo.arguments.js.map(function (a) { return a.js; }).filter(function (a) { return /orbital-filler-check\.js$/.test(a); })[0] || 'tools/chem-checks/orbital-filler-check.js');
  var root = here.stringByDeletingLastPathComponent.stringByDeletingLastPathComponent.stringByDeletingLastPathComponent.js;
  var path = (root ? root + '/' : '') + 'prototypes/orbital-filler.html';
  var html = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null).js;
  var core = html.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
  return new Function(core + '\nreturn {SYM,NAME,SUBS,NG,cfg,cfgText,shortcut,cfgCheck,LEVELS,newBoard,tryMove,nextMove,placed,lowestOpen,quantumQ};')();
}

// ----- checks -----
// Ground-state configurations, Z = 1 to 36, written by hand from a standard periodic table.
// Chromium and copper are the two real exceptions in this range.
var TABLE = {
  1: '1s1', 2: '1s2', 3: '1s2 2s1', 4: '1s2 2s2', 5: '1s2 2s2 2p1', 6: '1s2 2s2 2p2', 7: '1s2 2s2 2p3', 8: '1s2 2s2 2p4', 9: '1s2 2s2 2p5', 10: '1s2 2s2 2p6',
  11: '1s2 2s2 2p6 3s1', 12: '1s2 2s2 2p6 3s2', 13: '1s2 2s2 2p6 3s2 3p1', 14: '1s2 2s2 2p6 3s2 3p2', 15: '1s2 2s2 2p6 3s2 3p3', 16: '1s2 2s2 2p6 3s2 3p4', 17: '1s2 2s2 2p6 3s2 3p5', 18: '1s2 2s2 2p6 3s2 3p6',
  19: '1s2 2s2 2p6 3s2 3p6 4s1', 20: '1s2 2s2 2p6 3s2 3p6 4s2',
  21: '1s2 2s2 2p6 3s2 3p6 4s2 3d1', 22: '1s2 2s2 2p6 3s2 3p6 4s2 3d2', 23: '1s2 2s2 2p6 3s2 3p6 4s2 3d3',
  24: '1s2 2s2 2p6 3s2 3p6 4s1 3d5', // chromium: real exception
  25: '1s2 2s2 2p6 3s2 3p6 4s2 3d5', 26: '1s2 2s2 2p6 3s2 3p6 4s2 3d6', 27: '1s2 2s2 2p6 3s2 3p6 4s2 3d7', 28: '1s2 2s2 2p6 3s2 3p6 4s2 3d8',
  29: '1s2 2s2 2p6 3s2 3p6 4s1 3d10', // copper: real exception
  30: '1s2 2s2 2p6 3s2 3p6 4s2 3d10', 31: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p1', 32: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p2', 33: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p3',
  34: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p4', 35: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p5', 36: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6'
};
var SHORT = { // noble gas shortcut, by hand
  11: '[Ne] 3s1', 12: '[Ne] 3s2', 13: '[Ne] 3s2 3p1', 14: '[Ne] 3s2 3p2', 15: '[Ne] 3s2 3p3', 16: '[Ne] 3s2 3p4', 17: '[Ne] 3s2 3p5', 18: '[Ne] 3s2 3p6', 19: '[Ar] 4s1', 20: '[Ar] 4s2',
  21: '[Ar] 4s2 3d1', 22: '[Ar] 4s2 3d2', 23: '[Ar] 4s2 3d3', 25: '[Ar] 4s2 3d5', 26: '[Ar] 4s2 3d6', 27: '[Ar] 4s2 3d7', 28: '[Ar] 4s2 3d8', 30: '[Ar] 4s2 3d10',
  31: '[Ar] 4s2 3d10 4p1', 32: '[Ar] 4s2 3d10 4p2', 33: '[Ar] 4s2 3d10 4p3', 34: '[Ar] 4s2 3d10 4p4', 35: '[Ar] 4s2 3d10 4p5', 36: '[Ar] 4s2 3d10 4p6'
};
var NAMES = 'hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminum silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton'.split(' ');

function runChecks(C, log) {
  var fails = 0, passes = 0;
  function ok(cond, what) { if (cond) passes++; else { fails++; log('FAIL: ' + what); } }
  var CAPN = { '1s': 2, '2s': 2, '2p': 6, '3s': 2, '3p': 6, '4s': 2, '3d': 10, '4p': 6 };
  var sublevelTotals = function (str) { var m = {}; str.split(' ').forEach(function (t) { var k = t.slice(0, 2); m[k] = (m[k] || 0) + +t.slice(2); }); return m; };
  var sameTotals = function (a, b) { var keys = Object.keys(a).concat(Object.keys(b)); return keys.every(function (k) { return (a[k] || 0) === (b[k] || 0); }); };

  // 1. Names and symbols line up.
  for (var z = 1; z <= 36; z++) ok(C.NAME[z] === NAMES[z - 1], 'name for Z=' + z);

  // 2. Every element the game uses gets the right configuration; Cr and Cu are never used.
  var used = [];
  C.LEVELS.forEach(function (lv) { used = used.concat(lv.zs); });
  ok(used.indexOf(24) < 0 && used.indexOf(29) < 0, 'chromium and copper are left out');
  ok(JSON.stringify(C.LEVELS[0].zs) === JSON.stringify([1,2,3,4,5,6,7,8,9,10]), 'Easy is hydrogen to neon');
  ok(JSON.stringify(C.LEVELS[1].zs) === JSON.stringify([11,12,13,14,15,16,17,18,19,20]), 'Medium is sodium to calcium');
  ok(JSON.stringify(C.LEVELS[2].zs) === JSON.stringify([21,22,23,25,26,27,28,30,31,32,33,34,35,36]), 'Challenge is scandium to krypton without Cr, Cu');
  used.forEach(function (Z) {
    ok(C.cfgText(C.cfg(Z)) === TABLE[Z], 'configuration for Z=' + Z + ': game ' + C.cfgText(C.cfg(Z)) + ' vs table ' + TABLE[Z]);
    ok(C.cfgCheck(TABLE[Z], Z, false).ok, 'typed full config accepted, Z=' + Z);
    if (SHORT[Z]) {
      var sc = C.shortcut(Z);
      ok('[' + sc.core + '] ' + C.cfgText(sc.rest) === SHORT[Z], 'shortcut for Z=' + Z);
      ok(C.cfgCheck(SHORT[Z], Z, true).ok, 'typed shortcut accepted, Z=' + Z);
      ok(!C.cfgCheck(TABLE[Z], Z, true).ok, 'Medium rejects the full config when the shortcut is asked for, Z=' + Z);
    }
    // Wrong answers must be rejected: one electron too many or too few, and a swapped order.
    var parts = TABLE[Z].split(' '), lastT = parts[parts.length - 1], n = +lastT.slice(2);
    var more = parts.slice(0, -1).concat(lastT.slice(0, 2) + (n + 1)).join(' ');
    var less = parts.slice(0, -1).concat(n > 1 ? [lastT.slice(0, 2) + (n - 1)] : []).join(' ');
    ok(!C.cfgCheck(more, Z, false).ok, 'rejects one extra electron, Z=' + Z);
    if (less) ok(!C.cfgCheck(less, Z, false).ok, 'rejects one missing electron, Z=' + Z);
  });
  // Specific wrong answers students make.
  ok(!C.cfgCheck('1s2 2s2 2p6 3s2 3p6 3d3', 21, false).ok, 'scandium with 3d instead of 4s is rejected');
  ok(C.cfgCheck('1s2 2s2 2p6 3s2 3p6 3d1 4s2', 21, false).ok, 'scandium written in n order (3d before 4s) is accepted');
  ok(!C.cfgCheck('[Ne] 3s2 3p6 4s1', 19, true).ok, 'potassium with [Ne] instead of [Ar] is rejected for the shortcut');
  ok(!C.cfgCheck('1s2 2s3 2p2', 7, false).ok, '2s3 is rejected (s holds 2)');

  // 3. Filling the boxes. Play every element many times with random allowed moves,
  //    and check every possible tap at every moment against the three rules, worked out here on their own.
  var seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  C.LEVELS.forEach(function (lv) {
    lv.zs.forEach(function (Z) {
      for (var run = 0; run < 30; run++) {
        var b = C.newBoard(lv), guard = 0;
        while (C.placed(b, lv) < Z && guard++ < 100) {
          // expected outcome for every box
          var low = null; lv.subs.forEach(function (s) { var t = b[s].reduce(function (x, y) { return x + y; }, 0); if (low === null && t < CAPN[s]) low = s; });
          var allowed = [];
          lv.subs.forEach(function (s) {
            b[s].forEach(function (k, i) {
              var expect;
              if (k >= 2) expect = 'pauli';
              else if (s !== low) expect = 'aufbau';
              else if (k === 1 && b[s].indexOf(0) >= 0) expect = 'hund';
              else expect = 'ok';
              var copy = JSON.parse(JSON.stringify(b));
              var r = C.tryMove(copy, lv, Z, s, i);
              ok((r.ok ? 'ok' : r.rule) === expect, 'Z=' + Z + ' tap ' + s + ' box ' + (i + 1) + ': expected ' + expect + ', got ' + (r.ok ? 'ok' : r.rule));
              if (!r.ok) ok(JSON.stringify(copy) === JSON.stringify(b), 'a blocked move changes nothing, Z=' + Z);
              if (expect === 'ok') allowed.push([s, i]);
            });
          });
          var nm = C.nextMove(b, lv, Z);
          ok(allowed.some(function (a) { return a[0] === nm[0] && a[1] === nm[1]; }), 'the hint box is an allowed move, Z=' + Z);
          var pickA = allowed[Math.floor(rnd() * allowed.length)];
          C.tryMove(b, lv, Z, pickA[0], pickA[1]);
        }
        // Finished board: totals match the table, no box over 2, Hund's rule in every sublevel.
        var tot = {}; lv.subs.forEach(function (s) { tot[s] = b[s].reduce(function (x, y) { return x + y; }, 0); });
        var want = sublevelTotals(TABLE[Z]);
        var core = sublevelTotals(TABLE[lv.core] || '1s0');
        lv.subs.forEach(function (s) { ok(tot[s] === (want[s] || 0) - (core[s] || 0), 'Z=' + Z + ' ' + s + ' has ' + tot[s]); });
        ok(Object.keys(core).every(function (s) { return lv.core === 0 || core[s] === (want[s] || 0); }), 'core is full for Z=' + Z);
        lv.subs.forEach(function (s) {
          var t = tot[s], boxes = b[s].length, paired = b[s].filter(function (k) { return k === 2; }).length, single = b[s].filter(function (k) { return k === 1; }).length;
          var expPaired = Math.max(0, t - boxes), expSingle = t - 2 * expPaired;
          ok(paired === expPaired && single === expSingle, 'Hund pattern in ' + s + ' for Z=' + Z);
        });
        var r2 = C.tryMove(b, lv, Z, lv.subs[0], 0);
        ok(!r2.ok && r2.rule === 'done', 'no more moves once all electrons are placed, Z=' + Z);
      }
    });
  });

  // 4. Quantum numbers: exactly one set breaks a rule, and it is the answer.
  function allowedSet(s) {
    var m = s.match(/^n = (\d), l = (\d), mₗ = (−?\d), mₛ = (.+)$/); if (!m) return null;
    var n = +m[1], l = +m[2], ml = +m[3].replace('−', '-'), ms = m[4];
    return n >= 1 && l >= 0 && l <= n - 1 && ml >= -l && ml <= l && (ms === '+½' || ms === '−½');
  }
  for (var q = 0; q < 3000; q++) {
    var Q = C.quantumQ(rnd);
    ok(Q.options.length === 4 && new Set(Q.options).size === 4, 'four different choices');
    ok(allowedSet(Q.bad) === false, 'the answer is not allowed: ' + Q.bad);
    Q.ok.forEach(function (o) { ok(allowedSet(o) === true, 'the other choices are allowed: ' + o); });
  }
  log((fails ? 'FAILED ' + fails + ' checks' : 'ALL PASSED') + ' (' + passes + ' checks passed)');
  return fails;
}

if (typeof ObjC !== 'undefined') {
  var out = [];
  runChecks(loadCore(), function (s) { out.push(s); });
  out.slice(-40).join('\n');
}

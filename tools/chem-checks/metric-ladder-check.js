// Automated answer-key checks for prototypes/metric-ladder.html.
// Run on a Mac (no node needed):  osascript -l JavaScript tools/chem-checks/metric-ladder-check.js
// It loads the game's own code (between CORE-START and CORE-END) and checks it against
// tables typed in by hand, separately from the game's code.
function readRepo(rel) {
  ObjC.import('Foundation');
  var args = $.NSProcessInfo.processInfo.arguments.js.map(function (a) { return a.js; });
  var me = args.filter(function (a) { return /metric-ladder-check\.js$/.test(a); })[0] || 'tools/chem-checks/metric-ladder-check.js';
  var root = $.NSString.stringWithString(me).stringByDeletingLastPathComponent.stringByDeletingLastPathComponent.stringByDeletingLastPathComponent.js;
  return $.NSString.stringWithContentsOfFileEncodingError((root ? root + '/' : '') + rel, $.NSUTF8StringEncoding, null).js;
}
function loadCore(page, names) {
  var kit = readRepo('prototypes/chem-kit.js');
  var CK = new Function('window', 'document', kit + '\nreturn window.CK;')({ addEventListener: function () {} }, {});
  var core = readRepo('prototypes/' + page).split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
  return new Function('CK', core + '\nreturn {' + names + '};')(CK);
}
var pass = 0, fail = 0, fails = [];
function ok(cond, what) { if (cond) pass++; else { fail++; if (fails.length < 40) fails.push(what); } }
function report(title) { return title + ': ' + pass + ' checks passed, ' + fail + ' failed.' + (fails.length ? '\n' + fails.join('\n') : ''); }

var G = loadCore('metric-ladder.html', 'PRE,shiftDec,normNum,cmpDec,digitRow,makeProblem,makeBigger,makeCancel,unit');
// Reference: exact decimal math with BigInt (whole number + number of decimal places).
function toBig(s) { var p = s.split('.'), f = p[1] || ''; return { n: BigInt(p[0] + f), d: f.length }; }
function fromBig(n, d) { var s = n.toString(); if (d <= 0) return s + '0'.repeat(-d); while (s.length <= d) s = '0' + s; var r = s.slice(0, s.length - d) + '.' + s.slice(s.length - d); r = r.replace(/0+$/, '').replace(/\.$/, ''); return r; }
function refShift(v, k) { var b = toBig(v); return fromBig(b.n, b.d - k); }
ok(G.PRE.map(function (p) { return p[0]; }).join(',') === 'k,h,da,,d,c,m', 'ladder is k h da base d c m');
var VALS = ['1', '7', '25', '250', '1000', '3600', '0.5', '0.25', '0.035', '2.5', '12.75', '0.001', '9.99', '100.01', '45.6', '0.0072', '608', '1.04'];
for (var i = 0; i < 7; i++) for (var j = 0; j < 7; j++) VALS.forEach(function (v) {
  var k = j - i, got = G.shiftDec(v, k), want = refShift(v, k);
  ok(got === want, v + ' ' + G.PRE[i][0] + '→' + G.PRE[j][0] + ': game ' + got + ', exact ' + want);
  var dr = G.digitRow(v, k), placed = dr.digits.slice(0, dr.newGap) + '.' + dr.digits.slice(dr.newGap);
  ok(G.normNum(placed) === want, v + ' shift ' + k + ': tapping the right gap gives ' + G.normNum(placed));
});
// examples written by hand
[['250', -2, '2.5'], ['2.5', 3, '2500'], ['0.035', 2, '3.5'], ['45', -3, '0.045'], ['1', 6, '1000000'], ['3600', -6, '0.0036']].forEach(function (e) { ok(G.shiftDec(e[0], e[1]) === e[2], e.join(' ')); });
['2.50', '02.5', '2.5 ', '.5', '0.50', '2,500'].forEach(function (s) { ok(G.normNum(s) !== null, 'normNum reads ' + s); });
ok(G.normNum('2.50') === '2.5' && G.normNum('.5') === '0.5' && G.normNum('2,500') === '2500', 'normNum forms');
ok(G.normNum('abc') === null && G.normNum('2.5.1') === null, 'normNum rejects junk');
for (var t = 0; t < 4000; t++) {
  var p = G.makeProblem(t % 2 ? 'easy' : 'medium'); ok(p.ans === refShift(p.v, p.to - p.from), 'random ' + p.v + ' ' + p.from + '→' + p.to);
  if (p.from === p.to) ok(false, 'from equals to');
  var b = G.makeBigger(), A = toBig(b.aBase), B = toBig(b.bBase), d = Math.max(A.d, B.d);
  var an = A.n * 10n ** BigInt(d - A.d), bn = B.n * 10n ** BigInt(d - B.d), c = an > bn ? 1 : an < bn ? -1 : 0;
  ok(c === b.cmp, 'bigger compare ' + b.A.v + ' vs ' + b.B.v);
  ok(b.aBase === refShift(b.A.v, 3 - b.A.i) && b.bBase === refShift(b.B.v, 3 - b.B.i), 'bigger base values');
  var q = G.makeCancel(), right = q.cards.filter(function (c) { return c.ok; });
  ok(right.length === 1, 'one right card');
  var fu = G.unit(q.from, q.b), tu = G.unit(q.to, q.b), n = Math.abs(q.to - q.from), pw = '1' + '0'.repeat(n);
  ok(right[0].bt.split(' ')[1] === fu && right[0].t.split(' ')[1] === tu, 'right card cancels ' + fu + ': ' + right[0].t + '/' + right[0].bt);
  var nums = [right[0].t.split(' ')[0], right[0].bt.split(' ')[0]].sort(); ok(nums[0] === '1' && nums[1] === pw, 'right card power ' + nums);
  q.cards.forEach(function (c) { if (!c.ok) ok(!!c.why, 'wrong card explains'); });
  var texts = q.cards.map(function (c) { return c.t + '/' + c.bt; }); ok(new Set(texts).size === 3, 'cards differ');
}
report('Metric Ladder');

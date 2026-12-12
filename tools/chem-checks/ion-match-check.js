// Automated answer-key checks for prototypes/ion-match.html.
// Run on a Mac (no node needed):  osascript -l JavaScript tools/chem-checks/ion-match-check.js
// It loads the game's own code (between CORE-START and CORE-END) and checks it against
// tables typed in by hand, separately from the game's code.
function readRepo(rel) {
  ObjC.import('Foundation');
  var args = $.NSProcessInfo.processInfo.arguments.js.map(function (a) { return a.js; });
  var me = args.filter(function (a) { return /ion-match-check\.js$/.test(a); })[0] || 'tools/chem-checks/ion-match-check.js';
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

var G = loadCore('ion-match.html', 'IONS,LEVELS,makeBoard');
// formula, charge, name written by hand
var HAND = 'OH -1 hydroxide|NH4 1 ammonium|CN -1 cyanide|C2H3O2 -1 acetate|MnO4 -1 permanganate|NO3 -1 nitrate|NO2 -1 nitrite|SO4 -2 sulfate|SO3 -2 sulfite|CO3 -2 carbonate|HCO3 -1 hydrogen carbonate|PO4 -3 phosphate|CrO4 -2 chromate|Cr2O7 -2 dichromate|ClO4 -1 perchlorate|ClO3 -1 chlorate|ClO2 -1 chlorite|ClO -1 hypochlorite';
var H = {}; HAND.split('|').forEach(function (r) { var p = r.split(' '); H[p[0]] = [+p[1], p.slice(2).join(' ')]; });
ok(G.IONS.length === Object.keys(H).length, '18 ions');
G.IONS.forEach(function (x) { ok(H[x[0]] && H[x[0]][0] === x[1] && H[x[0]][1] === x[2], x[0] + ' ' + x[1] + ' ' + x[2]); });
ok(new Set(G.IONS.map(function (x) { return x[2]; })).size === G.IONS.length, 'names are unique');
G.LEVELS.forEach(function (lv) {
  for (var t = 0; t < 2000; t++) {
    var b = G.makeBoard(lv), f = b.map(function (x) { return x[0]; });
    ok(b.length === lv.pairs, lv.id + ' board size ' + b.length);
    ok(new Set(f).size === b.length, lv.id + ' repeated ion');
    var fam = {}; b.forEach(function (x) { fam[x[3]] = (fam[x[3]] || 0) + 1; });
    var multi = Object.keys(fam).filter(function (k) { return fam[k] > 1; }).length;
    if (lv.id === 'easy') ok(multi === 0, 'easy board has look-alikes');
    else ok(multi >= 2, lv.id + ' board has fewer than 2 look-alike sets');
    if (lv.id === 'challenge') ok(['ClO4', 'ClO3', 'ClO2', 'ClO'].every(function (c) { return f.indexOf(c) >= 0; }), 'challenge has the chlorine set');
  }
});
report('Polyatomic Ion Match');

// Automated answer-key checks for prototypes/molecule-builder.html.
// Run on a Mac (no node needed):  osascript -l JavaScript tools/chem-checks/molecule-builder-check.js
// It loads the game's own code (between CORE-START and CORE-END) and checks it against
// tables typed in by hand, separately from the game's code.
function readRepo(rel) {
  ObjC.import('Foundation');
  var args = $.NSProcessInfo.processInfo.arguments.js.map(function (a) { return a.js; });
  var me = args.filter(function (a) { return /molecule-builder-check\.js$/.test(a); })[0] || 'tools/chem-checks/molecule-builder-check.js';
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

var G = loadCore('molecule-builder.html', 'VAL,MOLS,problems,solutions,totalValence,lone,around');
// Bond orders and total valence electrons written by hand.
var HAND = {H2:[[1],2],HCl:[[1],8],HF:[[1],8],H2O:[[1,1],8],NH3:[[1,1,1],8],CH4:[[1,1,1,1],8],PCl3:[[1,1,1],26],CCl4:[[1,1,1,1],32],H2S:[[1,1],8],NCl3:[[1,1,1],26],SiH4:[[1,1,1,1],8],
 O2:[[2],12],N2:[[3],10],CO2:[[2,2],16],HCN:[[1,3],10],CH2O:[[1,1,2],12],CS2:[[2,2],16],COCl2:[[2,1,1],24]};
var all = G.MOLS.easy.concat(G.MOLS.medium);
ok(all.length === Object.keys(HAND).length, 'every molecule has a hand answer');
all.forEach(function (m) {
  var f = m[0], sol = G.solutions(m);
  ok(sol.length === 1, f + ' has exactly one answer (' + sol.length + ')');
  ok(sol[0] && sol[0].join() === HAND[f][0].join(), f + ' bonds ' + (sol[0] || []).join());
  ok(G.totalValence(m) === HAND[f][1], f + ' valence electrons ' + G.totalValence(m));
  if (G.MOLS.easy.indexOf(m) >= 0) ok(HAND[f][0].every(function (b) { return b === 1; }), f + ' easy = single bonds');
  // electrons drawn (bonds x2 + dots) must equal the valence total, and formal charge 0 on every atom
  var b = sol[0] || [], cb = b.reduce(function (t, x) { return t + x; }, 0), drawn = G.lone(m[2], cb) + 2 * cb;
  m[3].forEach(function (s, i) { drawn += G.lone(s, b[i]); ok(G.lone(s, b[i]) >= 0, f + ' negative dots on ' + s); });
  ok(drawn === G.totalValence(m), f + ' electrons drawn ' + drawn);
});
ok(G.problems('O', [{ s: 'H', order: 1 }]).length > 0, 'OH alone is not accepted');
ok(G.problems('C', [{ s: 'O', order: 1 }, { s: 'O', order: 1 }]).length > 0, 'CO2 with single bonds is not accepted');
ok(G.problems('C', [{ s: 'H', order: 2 }, { s: 'N', order: 2 }]).some(function (p) { return p.kind === 'H'; }), 'a double bond to H is caught');
report('Molecule Builder');

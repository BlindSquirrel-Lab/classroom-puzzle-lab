// Automated answer-key checks for prototypes/acid-path.html.
// Run on a Mac (no node needed):  osascript -l JavaScript tools/chem-checks/acid-path-check.js
// It loads the game's own code (between CORE-START and CORE-END) and checks it against
// tables typed in by hand, separately from the game's code.
function readRepo(rel) {
  ObjC.import('Foundation');
  var args = $.NSProcessInfo.processInfo.arguments.js.map(function (a) { return a.js; });
  var me = args.filter(function (a) { return /acid-path-check\.js$/.test(a); })[0] || 'tools/chem-checks/acid-path-check.js';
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

var G = loadCore('acid-path.html', 'ACIDS,ION,pattern,buildName,buildFormula,nameToIon,PAT,nameTraps,trapWhy');
// The 17 acids, written by hand: formula, name.
var HAND = {HF:'hydrofluoric acid',HCl:'hydrochloric acid',HBr:'hydrobromic acid',HI:'hydroiodic acid',H2S:'hydrosulfuric acid',HCN:'hydrocyanic acid',HNO3:'nitric acid',HNO2:'nitrous acid',
 H2SO4:'sulfuric acid',H2SO3:'sulfurous acid',H3PO4:'phosphoric acid',H2CO3:'carbonic acid',HClO3:'chloric acid',HClO4:'perchloric acid',HClO2:'chlorous acid',HClO:'hypochlorous acid',HC2H3O2:'acetic acid'};
ok(G.ACIDS.length === 17, '17 acids');
ok(Object.keys(HAND).length === 17, 'hand table has 17');
G.ACIDS.forEach(function (a) {
  var f = a[0], name = a[1], k = a[2], noO = !!a[3];
  ok(HAND[f] === name, f + ' name in game: ' + name);
  ok(G.buildName(k, noO) === HAND[f], f + ' formula→name gives ' + G.buildName(k, noO));
  ok(G.buildFormula(k) === f, HAND[f] + ' name→formula gives ' + G.buildFormula(k));
  ok(G.nameToIon(HAND[f]) === k, HAND[f] + ' back to its ion');
  ok(noO === (k.indexOf('O') < 0), f + ' oxygen flag');
  var ionName = G.ION[k][0], p = G.pattern(k, noO);
  ok(noO ? p === 'hydro-ic' && /ide$/.test(ionName) : (/ate$/.test(ionName) ? p === 'ate-ic' : /ite$/.test(ionName) && p === 'ite-ous'), f + ' rule ' + p + ' for ' + ionName);
  var hCount = f.match(/^H(\d?)/)[1] || '1'; ok(+hCount === G.ION[k][1] || f === 'HC2H3O2' && G.ION[k][1] === 1, f + ' number of H equals the charge');
});
ok(G.buildName('CN', true) === 'hydrocyanic acid', 'HCN is hydrocyanic acid');
ok(G.nameToIon('hydrochloric acid') === 'Cl' && G.nameToIon('chloric acid') === 'ClO3' && G.nameToIon('chlorous acid') === 'ClO2', 'chlorine acids are told apart');
ok(G.nameToIon('hydrosulfuric acid') === 'S' && G.nameToIon('sulfuric acid') === 'SO4' && G.nameToIon('sulfurous acid') === 'SO3', 'sulfur acids are told apart');
ok(G.nameToIon('sulfuric') === null && G.nameToIon('hydronitric acid') === null, 'nonsense names are rejected');
// every wrong name names the rule it breaks
G.ACIDS.forEach(function (a) { var it = { acid: a }; var t = G.nameTraps(it); ok(t.length >= 2, a[0] + ' has wrong names');
  t.forEach(function (w) { ok(w !== a[1], a[0] + ' trap equals answer'); var why = G.trapWhy(it, w); ok(why !== 'Check the root and the ending.', a[0] + ' wrong name ' + w + ' gets a rule, not a generic hint'); }); });
report('Acid Name Path');

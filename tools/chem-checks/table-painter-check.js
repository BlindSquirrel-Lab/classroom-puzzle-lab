// Automated answer-key checks for prototypes/table-painter.html.
// Run on a Mac (no node needed):  osascript -l JavaScript tools/chem-checks/table-painter-check.js
// It loads the game's own code (between CORE-START and CORE-END) and checks it against
// tables typed in by hand, separately from the game's code.
function readRepo(rel) {
  ObjC.import('Foundation');
  var args = $.NSProcessInfo.processInfo.arguments.js.map(function (a) { return a.js; });
  var me = args.filter(function (a) { return /table-painter-check\.js$/.test(a); })[0] || 'tools/chem-checks/table-painter-check.js';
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

var G = loadCore('table-painter.html', 'SYM,pos,DATA,NOBLE,PROPS,METALLOIDS,NONMETALS,FAMILIES,rankTriples');
// Values typed by hand from Wikipedia's data pages (checked 2026-12-11): covalent radius pm (Cordero 2008),
// Pauling electronegativity x100, first ionization energy kJ/mol (C 1086.5 and Si 786.5 rounded half up).
var HAND = 'H 31 220 1312|Li 128 98 520|Be 96 157 900|B 84 204 801|C 76 255 1087|N 71 304 1402|O 66 344 1314|F 57 398 1681|Na 166 93 496|Mg 141 131 738|Al 121 161 578|Si 111 190 787|P 107 219 1012|S 105 258 1000|Cl 102 316 1251|K 203 82 419|Ca 176 100 590|Ga 122 181 579|Ge 120 201 762|As 119 218 947|Se 120 255 941|Br 120 296 1140|Rb 220 82 403|Sr 195 95 550|In 142 178 558|Sn 139 196 709|Sb 139 205 834|Te 138 210 869|I 139 266 1008';
var H = {}; HAND.split('|').forEach(function (r) { var p = r.split(' '); H[p[0]] = [+p[1], +p[2], +p[3]]; });
ok(Object.keys(G.DATA).length === Object.keys(H).length, 'same elements in the data table');
Object.keys(H).forEach(function (s) { for (var k = 0; k < 3; k++) ok(G.DATA[s] && G.DATA[s][k] === H[s][k], s + ' value ' + k + ': game ' + (G.DATA[s] || [])[k] + ', hand ' + H[s][k]); });
// positions written by hand: [period, group]
var POS = {H:[1,1],He:[1,18],Li:[2,1],B:[2,13],Ne:[2,18],Na:[3,1],Al:[3,13],Ar:[3,18],K:[4,1],Sc:[4,3],Zn:[4,12],Ga:[4,13],Kr:[4,18],Rb:[5,1],Y:[5,3],Cd:[5,12],In:[5,13],I:[5,17],Xe:[5,18]};
Object.keys(POS).forEach(function (s) { var p = G.pos(G.SYM.indexOf(s)); ok(p[0] === POS[s][0] && p[1] === POS[s][1], s + ' position ' + p); });
var seen = {}; for (var z = 1; z <= 54; z++) { var k = G.pos(z).join(); ok(!seen[k], 'two elements at ' + k); seen[k] = 1; }
ok(G.METALLOIDS.slice().sort().join() === 'As,B,Ge,Sb,Si,Te', 'metalloids are B Si Ge As Sb Te');
ok(G.NONMETALS.slice().sort().join() === 'Ar,Br,C,Cl,F,H,He,I,Kr,N,Ne,O,P,S,Se,Xe', 'nonmetals in rows 1-5');
ok(G.FAMILIES['halogens'].join() === 'F,Cl,Br,I' && G.FAMILIES['noble gases'].join() === 'He,Ne,Ar,Kr,Xe' && G.FAMILIES['alkali metals'].join() === 'Li,Na,K,Rb' && G.FAMILIES['alkaline earth metals'].join() === 'Be,Mg,Ca,Sr', 'families');
ok(G.FAMILIES['transition metals'].length === 20, '20 transition metals in rows 4-5');
['period', 'group', 'L'].forEach(function (shape) {
  var T = G.rankTriples(shape); ok(T.length > 10, shape + ' has rank questions (' + T.length + ')');
  T.forEach(function (t) {
    var tag = shape + ' ' + G.PROPS[t.p].name + ' ' + t.answer.join('>');
    t.answer.forEach(function (s) { ok(G.NOBLE.indexOf(s) < 0, tag + ' has a noble gas'); ok(!!H[s], tag + ' has no data for ' + s); });
    ok(H[t.answer[0]][t.p] > H[t.answer[1]][t.p] && H[t.answer[1]][t.p] > H[t.answer[2]][t.p], tag + ' does not match the data');
    // the key must also be what the textbook trend predicts
    var pp = t.answer.map(function (s) { return G.pos(G.SYM.indexOf(s)); });
    for (var a = 0; a < 2; a++) { var A = pp[a], B = pp[a + 1];
      var trendOK = t.p === 0 ? (A[0] > B[0] || (A[0] === B[0] && A[1] < B[1])) : (A[0] < B[0] || (A[0] === B[0] && A[1] > B[1]));
      if (shape !== 'L') ok(trendOK, tag + ' disagrees with the trend'); }
  });
});
// known exceptions must never be asked
var bad = G.rankTriples('period').filter(function (t) { return t.p === 2 && ((t.els.indexOf('Be') >= 0 && t.els.indexOf('B') >= 0) || (t.els.indexOf('N') >= 0 && t.els.indexOf('O') >= 0) || (t.els.indexOf('Mg') >= 0 && t.els.indexOf('Al') >= 0) || (t.els.indexOf('P') >= 0 && t.els.indexOf('S') >= 0)); });
ok(bad.length === 0, 'ionization-energy dips (Be/B, N/O, Mg/Al, P/S) are never asked: ' + bad.length);
// the task makers' filters always find questions
[[['period','group'],[0]],[['period'],[0,1,2]],[['group'],[0,1,2]],[['period','group'],[1,2]],[['L'],[0]],[['L'],[1]],[['L'],[2]]].forEach(function (c) {
  var n = c[0].reduce(function (t, sh) { return t + G.rankTriples(sh).filter(function (x) { return c[1].indexOf(x.p) >= 0; }).length; }, 0); ok(n > 0, 'questions for ' + c[0] + ' / ' + c[1]); });
report('Periodic Table Painter');

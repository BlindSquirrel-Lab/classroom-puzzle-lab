// Automated answer-key checks for prototypes/ion-pieces.html.
// Run on a Mac (no node needed):  osascript -l JavaScript tools/chem-checks/ion-pieces-check.js
// It loads the game's own code (between CORE-START and CORE-END) and checks it against
// tables typed in by hand, separately from the game's code.
function readRepo(rel) {
  ObjC.import('Foundation');
  var args = $.NSProcessInfo.processInfo.arguments.js.map(function (a) { return a.js; });
  var me = args.filter(function (a) { return /ion-pieces-check\.js$/.test(a); })[0] || 'tools/chem-checks/ion-pieces-check.js';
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

var G = loadCore('ion-pieces.html', 'CAT,TM,AN,isPoly,LEVELS,compound,pairs,nameChoices,SKIP,gcd');
// Formulas and names written by hand.
var HAND = [
 ['Na',1,'Cl',null,'NaCl','sodium chloride'],['Mg',2,'Cl',null,'MgCl2','magnesium chloride'],['Al',3,'O',null,'Al2O3','aluminum oxide'],['Ca',2,'F',null,'CaF2','calcium fluoride'],
 ['Li',1,'N',null,'Li3N','lithium nitride'],['Mg',2,'N',null,'Mg3N2','magnesium nitride'],['Al',3,'N',null,'AlN','aluminum nitride'],['K',1,'S',null,'K2S','potassium sulfide'],['Ba',2,'O',null,'BaO','barium oxide'],
 ['Ca',2,'NO3',null,'Ca(NO3)2','calcium nitrate'],['NH4',1,'PO4',null,'(NH4)3PO4','ammonium phosphate'],['Al',3,'SO4',null,'Al2(SO4)3','aluminum sulfate'],['NH4',1,'Cl',null,'NH4Cl','ammonium chloride'],
 ['Ag',1,'NO3',null,'AgNO3','silver nitrate'],['Zn',2,'O',null,'ZnO','zinc oxide'],['Zn',2,'Cl',null,'ZnCl2','zinc chloride'],['Ag',1,'O',null,'Ag2O','silver oxide'],['Cd',2,'Cl',null,'CdCl2','cadmium chloride'],
 ['Mg',2,'OH',null,'Mg(OH)2','magnesium hydroxide'],['Na',1,'HCO3',null,'NaHCO3','sodium hydrogen carbonate'],['Ca',2,'PO4',null,'Ca3(PO4)2','calcium phosphate'],['Al',3,'PO4',null,'AlPO4','aluminum phosphate'],
 ['NH4',1,'SO4',null,'(NH4)2SO4','ammonium sulfate'],['Zn',2,'C2H3O2',null,'Zn(C2H3O2)2','zinc acetate'],['K',1,'MnO4',null,'KMnO4','potassium permanganate'],['Na',1,'OH',null,'NaOH','sodium hydroxide'],
 ['Fe',3,'Cl','iron','FeCl3','iron(III) chloride'],['Fe',2,'Cl','iron','FeCl2','iron(II) chloride'],['Fe',3,'O','iron','Fe2O3','iron(III) oxide'],['Fe',2,'O','iron','FeO','iron(II) oxide'],
 ['Cu',1,'O','copper','Cu2O','copper(I) oxide'],['Cu',2,'O','copper','CuO','copper(II) oxide'],['Pb',4,'O','lead','PbO2','lead(IV) oxide'],['Sn',4,'Cl','tin','SnCl4','tin(IV) chloride'],
 ['Cu',2,'NO3','copper','Cu(NO3)2','copper(II) nitrate'],['Fe',3,'SO4','iron','Fe2(SO4)3','iron(III) sulfate'],['Cr',3,'OH','chromium','Cr(OH)3','chromium(III) hydroxide'],['Co',2,'Br','cobalt','CoBr2','cobalt(II) bromide']];
HAND.forEach(function (h) { var x = G.compound(h[0], h[1], h[2], h[3]); ok(x.f === h[4], h[4] + ': game gives ' + x.f); ok(x.name === h[5], h[5] + ': game gives ' + x.name); });
var parsePart = function (s) { var m, out = [], re = /\(([A-Za-z0-9]+)\)(\d+)|([A-Z][a-z]?)(\d*)/g; while ((m = re.exec(s))) out.push(m); return out; };
G.LEVELS.forEach(function (lv) {
  var ps = G.pairs(lv); ok(ps.length >= 8, lv.id + ' has at least 8 pairs (' + ps.length + ')');
  ps.forEach(function (x) {
    var tag = lv.id + ' ' + x.f;
    ok(x.nc * x.c === x.na * x.a, tag + ' is not neutral');
    ok(G.gcd(x.nc, x.na) === 1, tag + ' is not in lowest terms');
    var poly = G.isPoly(x.anSym);
    if (poly && x.na >= 2) ok(x.f.indexOf('(' + x.anSym + ')' + x.na) >= 0, tag + ' needs parentheses');
    if (poly && x.na === 1) ok(x.f.slice(-x.anSym.length) === x.anSym && x.f.indexOf('(' + x.anSym) < 0, tag + ' should have no parentheses');
    if (x.catSym === 'NH4') ok((x.nc >= 2) === (x.f.indexOf('(NH4)') === 0), tag + ' ammonium parentheses');
    if (!poly && x.na >= 2) ok(x.f.slice(-(x.anSym.length + String(x.na).length)) === x.anSym + x.na, tag + ' anion subscript');
    var noRoman = ['Zn', 'Ag', 'Cd'].indexOf(x.catSym) >= 0 || !!G.CAT[x.catSym];
    if (noRoman) ok(x.name.indexOf('(') < 0, tag + ' must not have a Roman numeral');
    if (G.TM[x.catSym]) ok(x.name.indexOf('(' + ['', 'I', 'II', 'III', 'IV'][x.c] + ')') > 0, tag + ' Roman numeral');
    for (var t = 0; t < 4; t++) {
      var ch = G.nameChoices(x), right = ch.filter(function (c) { return !c[1]; });
      ok(right.length === 1 && right[0][0] === x.name, tag + ' exactly one right name');
      var names = ch.map(function (c) { return c[0]; });
      ok(names.length === new Set(names).size, tag + ' duplicate name choices');
      ok(ch.length >= 2, tag + ' has a wrong choice');
      ch.forEach(function (c) { if (c[1]) ok(c[1].length > 10, tag + ' wrong choice explains a rule'); });
    }
  });
});
// Challenge: each formula must point to one charge of the metal.
var chall = G.pairs(G.LEVELS[2]);
chall.forEach(function (x) { var other = G.TM[x.catSym][1].filter(function (c) { return c !== x.c; })[0]; var y = G.compound(x.catSym, other, x.anSym, x.tmBase); ok(y.f !== x.f, x.f + ' is ambiguous between two charges'); });
report('Ion Puzzle Pieces');

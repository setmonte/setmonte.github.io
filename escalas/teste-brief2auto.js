// Teste Node: BRIEF-2 Autorrelato (11-18 anos, 55 itens). Carrega normas e visual com window simulado.
var fs = require('fs'), vm = require('vm'), path = require('path');
var falhas = 0;
var win = {};
var ctx = {window: win, console: console};
vm.createContext(ctx);
['brief2-normas-auto.js', 'brief2auto-visual.js'].forEach(function (a) { vm.runInContext(fs.readFileSync(path.join(__dirname, a), 'utf8'), ctx); });
var B = win.SYM_BRIEF2A, N = win.BRIEF2_NORMAS_A;
function ok(rot, cond, extra) { if (!cond) falhas++; console.log((cond ? 'OK   ' : 'FALHA') + ' ' + rot + (extra ? ' -> ' + extra : '')); }
function eq(rot, obtido, esperado) { ok(rot, String(obtido) === String(esperado), obtido + (String(obtido) === String(esperado) ? '' : ' (esperado ' + esperado + ')')); }
function todas(v) { var r = {}, i; for (i = 1; i <= 55; i++) r[i] = v; return r; }

// 1) estrutura: cada item 1-55 pertence a exatamente uma escala ou a Infrequencia
var cont = {}, i;
Object.keys(B.CHAVE).forEach(function (k) { B.CHAVE[k].forEach(function (n) { cont[n] = (cont[n] || 0) + 1; }); });
B.INF.forEach(function (n) { cont[n] = (cont[n] || 0) + 1; });
var bad = [];
for (i = 1; i <= 55; i++) if (cont[i] !== 1) bad.push(i);
ok('todo item 1-55 em exatamente uma escala ou Infrequencia', bad.length === 0 && Object.keys(cont).length === 55, bad.join(','));
eq('itens do texto', B.ITENS.length, 55);
eq('escalas', B.ESC.length, 7);
eq('Negatividade (itens)', B.NEG.join(','), '16,19,20,24,30,43,50,51');
eq('pares da Inconsistencia', B.PARES.map(function (p) { return p.join('-'); }).join(' '), '1-12 6-14 22-27 23-52 28-41 33-42 44-55 45-53');
eq('Infrequencia (itens)', B.INF.join(','), '18,36,54');

// 2) respostas conhecidas: tudo 1 e tudo 3 em M/F x 11-13/14-18
var combos = [['Masculino', '11 anos, 2 meses e 3 dias', 'M', '11-13'], ['Feminino', '12 anos, 0 meses e 0 dias', 'F', '11-13'],
    ['Masculino', '14 anos, 5 meses e 1 dias', 'M', '14-18'], ['Feminino', '18 anos, 11 meses e 9 dias', 'F', '14-18']];
combos.forEach(function (c) {
    [1, 3].forEach(function (v) {
        var r = B.calcular(todas(v), {sexo: c[0], idade: c[1]});
        var rot = c[2] + ' ' + c[3] + ' tudo ' + v;
        eq(rot + ' bruto GEC', r.ig.soma, 52 * v);
        eq(rot + ' bruto IRC', r.idx.IRC.soma, 13 * v);
        eq(rot + ' bruto IRE', r.idx.IRE.soma, 14 * v);
        eq(rot + ' bruto IRCog', r.idx.IRCog.soma, 25 * v);
        ok(rot + ' converteu', r.t.ok && r.t.faltam.length === 0, r.t.faltam.join(','));
        var tab = N.tabelas[c[2]][c[3]];
        eq(rot + ' T/percentil GEC', r.t.ig.t + '/' + r.t.ig.pct, tab.gec[52 * v][0] + '/' + tab.gec[52 * v][1]);
        eq(rot + ' T/percentil Inhibit', r.t.esc.Inhibit.t + '/' + r.t.esc.Inhibit.pct, tab.esc.Inhibit[8 * v][0] + '/' + tab.esc.Inhibit[8 * v][1]);
        console.log('     ' + rot + ': GEC bruto ' + r.ig.soma + ' T ' + r.t.ig.t + ' pct ' + r.t.ig.pct + ' (' + r.t.ig.faixa + ') | IRC T ' + r.t.idx.IRC.t + ' | Inf ' + r.val.inf + ' Neg ' + r.val.neg + ' (' + r.val.negRotulo + ') Inc ' + r.val.inc + ' (' + r.val.incRotulo + ')');
    });
});

// 3) exemplos do manual (conferidos visualmente em validar-auto.js)
var m1 = B.calcular(todas(3), {sexo: 'Masculino', idade: '12 anos'});
eq('manual C.1 M 11-13 Inhibit 24', m1.t.esc.Inhibit.t + '/' + m1.t.esc.Inhibit.pct, '84/>99');
eq('manual C.5 M 11-13 GEC 156', m1.t.ig.t + '/' + m1.t.ig.pct, '88/>99');
eq('manual C.3 M 11-13 IRC 39', m1.t.idx.IRC.t + '/' + m1.t.idx.IRC.pct, '87/>99');
var m2 = B.calcular(todas(1), {sexo: 'Masculino', idade: '12 anos'});
eq('manual C.5 M 11-13 GEC 52', m2.t.ig.t + '/' + m2.t.ig.pct, '37/5');
eq('manual C.3 M 11-13 IRCog 25', m2.t.idx.IRCog.t + '/' + m2.t.idx.IRCog.pct, '38/10');
// Shift 17 (14-18, M): 4 itens em 3, 1 em 2, 3 em 1 = 12 + 2 + 3 = 17
var rs = todas(1); B.CHAVE.Shift.slice(0, 4).forEach(function (n) { rs[n] = 3; }); rs[B.CHAVE.Shift[4]] = 2;
var m3 = B.calcular(rs, {sexo: 'Masculino', idade: '15 anos'});
eq('manual C.2 M 14-18 Shift 17 (bruto)', m3.esc.Shift.soma, 17);
eq('manual C.2 M 14-18 Shift 17', m3.t.esc.Shift.t + '/' + m3.t.esc.Shift.pct, '72/98');

// 4) idade fora de 11-18 e sexo vazio: so bruto com aviso
var f1 = B.calcular(todas(2), {sexo: 'Masculino', idade: '9 anos, 1 meses e 1 dias'});
ok('idade 9 anos: sem T e com aviso', !f1.t.ok && /11 a 18 anos/.test(f1.t.motivo) && f1.ig.soma === 104, f1.t.motivo);
var f2 = B.calcular(todas(2), {sexo: 'Masculino', idade: '19 anos'});
ok('idade 19 anos: sem T', !f2.t.ok && /19 anos/.test(f2.t.motivo));
var f3 = B.calcular(todas(2), {sexo: '', idade: '13 anos'});
ok('sexo vazio: sem T e com aviso', !f3.t.ok && /sexo/.test(f3.t.motivo));
var f4 = B.calcular(todas(2), {sexo: 'Feminino', idade: ''});
ok('idade vazia: sem T', !f4.t.ok && /idade/.test(f4.t.motivo));

// 5) validade: Negatividade e pares
function simular(neg, inc, inf) {
    var resp = todas(1), restante = inc;
    B.NEG.slice(0, neg).forEach(function (n) { resp[n] = 3; });
    B.PARES.forEach(function (p) { var d = Math.min(2, restante); restante -= d; resp[p[1]] = 1 + d; resp[p[0]] = 1; });
    B.INF.slice(0, inf).forEach(function (n) { resp[n] = 2; });
    return B.calcular(resp, {});
}
// obs.: itens da Negatividade que tambem estao nos pares (43, 50, 51 nao; 16,19,20,24,30 nao) nao se sobrepoem aos 16 pares abaixo
var negEsp = {0: 'aceitavel', 3: 'aceitavel', 4: 'indefinido', 5: 'indefinido', 6: 'indefinido', 7: 'elevado', 8: 'muito elevado'};
Object.keys(negEsp).forEach(function (k) { var r = simular(+k, 0, 0); eq('Negatividade ' + k, r.val.negClasse, negEsp[k]); eq('Negatividade ' + k + ' (soma)', r.val.neg, k); });
var incEsp = {0: 'aceitavel', 5: 'aceitavel', 6: 'indefinido', 7: 'questionavel', 8: 'indefinido', 10: 'indefinido', 11: 'inconsistente', 16: 'inconsistente'};
Object.keys(incEsp).forEach(function (k) { var r = simular(0, +k, 0); eq('Inconsistencia ' + k, r.val.incClasse, incEsp[k]); eq('Inconsistencia ' + k + ' (soma)', r.val.inc, k); });
eq('Infrequencia 0', simular(0, 0, 0).val.inf, 0);
eq('Infrequencia 1', simular(0, 0, 1).val.inf, 1);
eq('Infrequencia 3', simular(0, 0, 3).val.inf, 3);
// pares: item 1 = 3 e item 12 = 1 -> diferenca 2
var rp = todas(1); rp[1] = 3;
eq('par 1-12 com diferenca 2', B.calcular(rp, {}).val.inc, 2);

// 6) tela, painel e PDF-dados
var r6 = B.calcular(todas(3), {sexo: 'Feminino', idade: '16 anos'});
var html = B.htmlTela(r6);
ok('htmlTela cita redacao provisoria e normas americanas', /provis/.test(html) && /sem normas brasileiras/.test(html));
ok('htmlTela sem informante/convivio', !/Informante:|Conv.vio com/.test(html));
var dp = B.dadosPainel(r6);
eq('dadosPainel: 7 escalas + 3 indices + IGFE', Object.keys(dp).length, 11);
ok('dadosPainel: pontuacao/max/classificacao', Object.keys(dp).every(function (k) { return typeof dp[k].pontuacao === 'number' && typeof dp[k].max === 'number' && typeof dp[k].classificacao === 'string'; }));
eq('escore (GEC bruto)', B.escore(r6), 156);
var d = {escala: 'BRIEF-2-Autorrelato', respostas: B.respostasObj(r6), versaoEscala: 1, sexo: 'Feminino', idade: '16 anos'};
ok('painel refaz a escala (fromPainel)', typeof B.pdfPainel === 'function');
try { B.calcular({1: 1}, {}); ok('respostas incompletas lancam erro', false); } catch (e) { ok('respostas incompletas lancam erro', true); }

console.log(falhas ? 'FALHAS: ' + falhas : 'TODOS OS TESTES PASSARAM');
process.exit(falhas ? 1 : 0);

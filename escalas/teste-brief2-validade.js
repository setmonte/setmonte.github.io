// Teste Node: classificacao das escalas de validade do BRIEF-2 (Negatividade e Inconsistencia).
var fs = require('fs'), vm = require('vm'), path = require('path');
var falhas = 0;
function carregar(arq, glob) {
    var win = {};
    var ctx = {window: win, console: console};
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(__dirname, arq), 'utf8'), ctx);
    return win[glob];
}
function esperar(tipo, rot, obtido, esperado) {
    var ok = obtido === esperado;
    if (!ok) falhas++;
    console.log((ok ? 'OK   ' : 'FALHA') + ' ' + tipo + ' ' + rot + ' -> ' + obtido + (ok ? '' : ' (esperado ' + esperado + ')'));
}
function simular(B, neg, inc, inf) {
    var info = B, resp = {}, i;
    for (i = 1; i <= 63; i++) resp[i] = 1;
    info.NEG.slice(0, neg).forEach(function (n) { resp[n] = 3; });
    // cada par: diferenca 2 (1 x 3), ate somar inc; resto fica igual
    var restante = inc;
    info.PARES.forEach(function (p) {
        var d = Math.min(2, restante); restante -= d;
        resp[p[1]] = 1 + d;
        if (d) resp[p[0]] = 1;
    });
    info.INF.slice(0, inf).forEach(function (n) { resp[n] = 2; });
    return B.calcular(resp, {});
}
var casos = [
    {arq: 'brief2pais-visual.js', glob: 'SYM_BRIEF2P', nome: 'Pais',
     neg: {0: 'aceitavel', 5: 'aceitavel', 6: 'aceitavel', 7: 'elevado', 8: 'muito elevado'},
     inc: {0: 'aceitavel', 6: 'aceitavel', 7: 'questionavel', 10: 'questionavel', 11: 'inconsistente', 16: 'inconsistente'}},
    {arq: 'brief2prof-visual.js', glob: 'SYM_BRIEF2T', nome: 'Professores',
     neg: {0: 'aceitavel', 5: 'aceitavel', 6: 'indefinido', 7: 'elevado', 8: 'muito elevado'},
     inc: {0: 'aceitavel', 5: 'aceitavel', 6: 'indefinido', 7: 'questionavel', 9: 'questionavel', 10: 'indefinido', 11: 'inconsistente', 16: 'inconsistente'}}
];
casos.forEach(function (c) {
    var B = carregar(c.arq, c.glob);
    if (!B) { console.log('FALHA nao carregou ' + c.arq); falhas++; return; }
    var k, r;
    for (k in c.neg) { r = simular(B, +k, 0, 0); esperar(c.nome, 'Negatividade ' + k, r.val.negClasse, c.neg[k]); esperar(c.nome, 'Negatividade ' + k + ' (soma)', String(r.val.neg), k); console.log('     rotulo: ' + r.val.negRotulo); }
    for (k in c.inc) { r = simular(B, 0, +k, 0); esperar(c.nome, 'Inconsistencia ' + k, r.val.incClasse, c.inc[k]); esperar(c.nome, 'Inconsistencia ' + k + ' (soma)', String(r.val.inc), k); console.log('     rotulo: ' + r.val.incRotulo); }
    r = simular(B, 0, 0, 0); esperar(c.nome, 'Infrequencia 0', String(r.val.inf), '0');
    r = simular(B, 0, 0, 1); esperar(c.nome, 'Infrequencia 1', String(r.val.inf), '1');
    r = simular(B, 6, 7, 0);
    var h = B.htmlTela(r);
    esperar(c.nome, 'htmlTela cita faixas', String(/Faixas usadas/.test(h)), 'true');
    esperar(c.nome, 'alerta Neg 6', String(r.val.negAtinge), c.nome === 'Pais' ? 'false' : 'true');
});
console.log(falhas ? 'FALHAS: ' + falhas : 'TODOS OS TESTES PASSARAM');
process.exit(falhas ? 1 : 0);


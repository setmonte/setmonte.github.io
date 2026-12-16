// ============================================================
// LAUANA NO PAINEL - AVISOS PROATIVOS (08/12/2026)
// A Lauana "puxa assunto" com o profissional logado: links aguardando resposta e os dias que faltam,
// testes aguardando processamento, resultado novo, creditos acabando, CRP, marcos, dicas por aba.
// Regras (padrao mensagens-usuarios): NUNCA cita paciente (so quantidade, tipo e dias).
// Cuidados: no maximo 2 avisos por entrada, cada um com "x" (dispensa por 24 h), tudo em silencio se falhar.
// Convencao do site: texto com acento so em escapes \uXXXX, ES5, sem template literal.
// Este arquivo entra ANTES de lauana.js (os dois com defer) e preenche window.LAUANA_CONFIG.
// ============================================================
(function () {
  'use strict';
  var cfg = window.LAUANA_CONFIG;
  if (!cfg) { return; }
  var ADMIN = 'setmonte@gmail.com';
  var PROGS = { tecfe: 'TECFE', bae: 'BAE', trmv: 'TRMV', taav: 'TAAV', tref: 'TREF', tflod: 'TFLOD', ideia: 'IDEIA', reocupa: 'REOCUPA', smart: 'SMART', lermais: 'LERMAIS', brpi: 'BRPI', prontuario: 'Prontu\u00e1rio' };
  var MARCOS = [10, 25, 50, 100, 200, 300, 500, 1000, 2000];
  var DIA = 86400000;

  // ---------- utilidades ----------
  function api() { return (typeof API_URL !== 'undefined') ? API_URL : ''; }
  function postar(rota, corpo) {
    return fetch(api() + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.ok ? r.json() : null; }, function () { return null; })
      .then(function (j) { return j; }, function () { return null; });
  }
  function pegar(rota) {
    return fetch(api() + rota).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; });
  }
  function lerEstado(em) { try { return JSON.parse(window.localStorage.getItem('lauana_st_' + em) || '{}') || {}; } catch (e) { return {}; } }
  function atualizar(em, fn) { try { var st = lerEstado(em); fn(st); window.localStorage.setItem('lauana_st_' + em, JSON.stringify(st)); } catch (e) {} }
  function pl(n, um, varios) { return n === 1 ? um : varios; }

  // ---------- avisos de entrada (cada funcao devolve um item ou null) ----------
  // 1) Links aguardando resposta + dias que faltam (prazo de 30 dias)
  function avisoPendentes(d) {
    var sess = (d && d.sessions) || [];
    var n = sess.length; if (!n) { return null; }
    var min = null, tipoMin = '', urg = 0, i, s;
    for (i = 0; i < n; i++) {
      s = sess[i];
      if (typeof s.diasRestantes === 'number') {
        if (min === null || s.diasRestantes < min) { min = s.diasRestantes; tipoMin = s.tipoSessao || ''; }
        if (s.diasRestantes <= 2) { urg++; }
      }
    }
    var proximo = (min === null) ? '' : (min === 0 ? 'vence hoje' : 'vence em ' + min + pl(min, ' dia', ' dias'));
    var bolha;
    if (urg > 0) {
      bolha = 'Aten\u00e7\u00e3o: ' + urg + pl(urg, ' link est\u00e1 perto de vencer', ' links est\u00e3o perto de vencer') + ' (o mais pr\u00f3ximo ' + proximo + ').';
    } else {
      bolha = 'Voc\u00ea tem ' + n + pl(n, ' link aguardando resposta.', ' links aguardando resposta.') + (min !== null ? ' O mais pr\u00f3ximo ' + proximo + '.' : '');
    }
    return {
      id: urg > 0 ? 'pend-urgente' : 'pend', prio: urg > 0 ? 1 : 4, bolha: bolha,
      msg: bolha + ' Os links valem por 30 dias depois de gerados. Se o prazo acabar, \u00e9 preciso gerar um novo.',
      acoes: [{ rotulo: 'Ver links pendentes', destino: tipoMin ? ('tipo:' + tipoMin) : 'pacientes' }]
    };
  }
  // 2) Testes IDEIA com audio recebido, esperando o clique em Processar
  function avisoProcessamento(d) {
    var n = d && d.aguardandoProcessamento;
    if (typeof n !== 'number' || n < 1) { return null; }
    // 16/12/2026: vale para TODOS os testes que gravam audio e esperam o clique em Processar (hoje TFLOD e IDEIA).
    // A Lambda manda aguardandoPorTipo; se vier so o total (versao antiga), conta tudo como IDEIA.
    var pt = (d && d.aguardandoPorTipo) || null;
    var nI = pt ? (pt.ideia || 0) : n, nT = pt ? (pt.tflod || 0) : 0;
    var partes = [], acoes = [];
    if (nT > 0) { partes.push(nT + ' TFLOD'); acoes.push({ rotulo: 'Abrir o TFLOD', destino: 'prog:tflod' }); }
    if (nI > 0) { partes.push(nI + ' IDEIA'); acoes.push({ rotulo: 'Abrir o IDEIA', destino: 'prog:ideia' }); }
    if (!acoes.length) { return null; }
    var t = 'Voc\u00ea tem ' + n + pl(n, ' teste com o \u00e1udio j\u00e1 recebido', ' testes com o \u00e1udio j\u00e1 recebido') + ' (' + partes.join(' e ') + '), esperando voc\u00ea clicar em Processar.';
    return { id: 'proc-' + nI + '-' + nT, prio: 2, bolha: t, msg: t, acoes: acoes };
  }
  // 3) Resultado novo (links respondidos desde a ultima vez que olhamos)
  function avisoResultadoNovo(d, em, opc) {
    var cur = d && d.enviados;
    if (typeof cur !== 'number') { return null; }
    var st = lerEstado(em);
    if (typeof st.enviados !== 'number') { atualizar(em, function (s) { s.enviados = cur; }); return null; }
    if (cur < st.enviados) { atualizar(em, function (s) { s.enviados = cur; }); return null; }
    var delta = cur - st.enviados;
    if (delta < 1) { return null; }
    var t = opc && opc.retorno
      ? (delta === 1 ? 'Acabou de chegar 1 resultado novo.' : 'Acabaram de chegar ' + delta + ' resultados novos.')
      : (delta === 1 ? 'Chegou 1 resultado novo desde a sua \u00faltima visita.' : 'Chegaram ' + delta + ' resultados novos desde a sua \u00faltima visita.');
    return {
      id: 'novo-' + cur, prio: 3, bolha: t, msg: t + ' Voc\u00ea pode ver no hist\u00f3rico do paciente, na aba Pacientes.',
      acoes: [{ rotulo: 'Ver pacientes', destino: 'pacientes' }],
      aoMostrar: function () { atualizar(em, function (s) { s.enviados = cur; }); }
    };
  }
  // 4) Creditos acabando / acabaram (compara com a ultima vez; quem acabou de ganhar 1 credito de boas-vindas nao e incomodado)
  function avisoCreditos(em) {
    var st = lerEstado(em), prev = st.cred || {}, agora = {}, baixos = [], zerados = [], k, e, v, p;
    for (k in PROGS) {
      if (!PROGS.hasOwnProperty(k)) { continue; }
      e = document.getElementById(k + 'CreditsCount'); if (!e) { continue; }
      v = parseInt(e.textContent, 10); if (isNaN(v)) { continue; }
      agora[k] = v; p = prev[k];
      if (typeof p === 'number') {
        if (p >= 3 && v >= 1 && v <= 2) { baixos.push(k); }
        else if (p > 0 && v === 0) { zerados.push(k); }
      }
    }
    var sinalizados = baixos.concat(zerados);
    // o que nao gerou aviso so atualiza a memoria; o que gerou, atualiza quando o aviso for mostrado
    atualizar(em, function (s) { s.cred = s.cred || {}; for (var q in agora) { if (agora.hasOwnProperty(q) && sinalizados.indexOf(q) < 0) { s.cred[q] = agora[q]; } } });
    if (!sinalizados.length) { return null; }
    var partes = [];
    if (baixos.length) { partes.push('seus cr\u00e9ditos de ' + baixos.map(function (b) { return PROGS[b] + ' (' + agora[b] + ')'; }).join(', ') + ' est\u00e3o acabando'); }
    if (zerados.length) { partes.push('os cr\u00e9ditos de ' + zerados.map(function (b) { return PROGS[b]; }).join(', ') + ' acabaram'); }
    var t = 'Aviso r\u00e1pido: ' + partes.join(' e ') + '.';
    return {
      id: 'cred-' + sinalizados.map(function (b) { return b + agora[b]; }).join('-'), prio: 5, bolha: t,
      msg: t + ' Quando quiser repor, \u00e9 s\u00f3 abrir o programa e ver os planos.',
      acoes: [{ rotulo: 'Ver ' + PROGS[sinalizados[0]], destino: 'prog:' + sinalizados[0] }],
      aoMostrar: function () { atualizar(em, function (s) { s.cred = s.cred || {}; sinalizados.forEach(function (b) { s.cred[b] = agora[b]; }); }); }
    };
  }
  // 5) Liberacao do TECFE por CRP: avisa quando o pedido foi decidido
  function avisoCrp(em) {
    if (em === ADMIN || typeof _crpBuscarStatus !== 'function') { return Promise.resolve(null); }
    return _crpBuscarStatus().then(function (s) {
      if (!s || s === 'erro') { return null; }
      var st = lerEstado(em), prev = st.crp;
      if (prev === undefined || prev === s) { if (prev === undefined) { atualizar(em, function (x) { x.crp = s; }); } return null; }
      if (prev === 'pendente' && (s === 'aprovado' || s === 'recusado')) {
        var t = (s === 'aprovado')
          ? 'Boa not\u00edcia! Seu CRP foi conferido e o TECFE est\u00e1 liberado para voc\u00ea.'
          : 'Seu pedido de libera\u00e7\u00e3o do TECFE precisa de aten\u00e7\u00e3o. Abra a aba do TECFE para ver o que fazer.';
        return { id: 'crp-' + s, prio: 2, bolha: t, msg: t, acoes: [{ rotulo: 'Abrir o TECFE', destino: 'prog:tecfe' }], aoMostrar: function () { atualizar(em, function (x) { x.crp = s; }); } };
      }
      atualizar(em, function (x) { x.crp = s; });
      return null;
    }, function () { return null; });
  }
  // 6) Marcos de links respondidos
  function avisoMarco(d, em) {
    var cur = d && d.enviados;
    if (typeof cur !== 'number') { return null; }
    var melhor = 0, i;
    for (i = 0; i < MARCOS.length; i++) { if (cur >= MARCOS[i]) { melhor = MARCOS[i]; } }
    var st = lerEstado(em);
    if (!melhor || (st.marco || 0) >= melhor) { return null; }
    var t = 'Parab\u00e9ns! Seus pacientes j\u00e1 responderam ' + melhor + ' links ou mais pelo painel.';
    return { id: 'marco-' + melhor, prio: 7, bolha: t, msg: t + ' Obrigada pela confian\u00e7a! \ud83d\udc9a', acoes: [], aoMostrar: function () { atualizar(em, function (s) { s.marco = melhor; }); } };
  }
  // 7) Boas-vindas / "que bom te ver de volta" (so olha o relogio deste computador)
  function avisoBoasVindas(em) {
    var st = lerEstado(em), agora = Date.now(), item = null, dias;
    if (!st.entrada) {
      item = { id: 'bv-primeira', prio: 6, bolha: 'Seja bem-vindo(a) ao painel! Se quiser um passeio r\u00e1pido, \u00e9 s\u00f3 me chamar.', acoes: [] };
    } else if (agora - st.entrada >= 7 * DIA) {
      dias = Math.floor((agora - st.entrada) / DIA);
      item = { id: 'bv-volta', prio: 6, bolha: 'Que bom te ver de volta! Faz ' + dias + ' dias desde a \u00faltima vez que voc\u00ea passou por aqui.', acoes: [] };
    }
    atualizar(em, function (s) { s.entrada = agora; });
    return item;
  }
  // 8) Novidade do site: LAUANA_CONFIG.novidade = { id, texto, msg, rotulo, destino } (cada pessoa ve 1 vez)
  function avisoNovidade(em) {
    var n = cfg.novidade;
    if (!n || !n.id || !n.texto) { return null; }
    var st = lerEstado(em);
    if ((st.nov || []).indexOf(n.id) >= 0) { return null; }
    return {
      id: 'nov-' + n.id, prio: 6, bolha: n.texto, msg: n.msg || n.texto,
      acoes: n.rotulo ? [{ rotulo: n.rotulo, destino: n.destino || 'pacientes' }] : [],
      aoMostrar: function () { atualizar(em, function (s) { s.nov = (s.nov || []).concat([n.id]); }); }
    };
  }
  // 9) Resumo do dia para o administrador
  function avisoAdmin(em) {
    if (em !== ADMIN) { return Promise.resolve(null); }
    return Promise.all([postar('/admin-crp-listar', { filtro: 'pendente', email: em }), pegar('/admin-lauana?email=' + encodeURIComponent(em))]).then(function (r) {
      var crpN = (r[0] && r[0].lista) ? r[0].lista.length : 0;
      var recN = (r[1] && r[1].recados) ? r[1].recados.filter(function (x) { return !x.lido; }).length : 0;
      if (!crpN && !recN) { return null; }
      var partes = [], acoes = [];
      if (crpN) { partes.push(crpN + pl(crpN, ' pedido de CRP aguardando', ' pedidos de CRP aguardando')); acoes.push({ rotulo: 'Ver pedidos de CRP', destino: 'admin-crp' }); }
      if (recN) { partes.push(recN + pl(recN, ' recado novo da Lauana', ' recados novos da Lauana')); acoes.push({ rotulo: 'Ver recados', destino: 'admin' }); }
      var t = 'Resumo de hoje: ' + partes.join(' e ') + '.';
      return { id: 'adm-' + crpN + '-' + recN, prio: 1, bolha: t, msg: t, acoes: acoes };
    }, function () { return null; });
  }

  // ---------- junta tudo (a Lauana escolhe os 2 mais importantes) ----------
  cfg.avisos = function (em, opc) {
    opc = opc || {};
    return Promise.all([
      postar('/list-pendentes-por-tipo', { tipo: 'todos', email: em }),
      opc.retorno ? null : avisoCrp(em),
      opc.retorno ? null : avisoAdmin(em)
    ]).then(function (r) {
      var d = r[0], itens = [];
      function add(x) { if (x) { itens.push(x); } }
      try {
        if (!opc.retorno) { add(avisoPendentes(d)); }
        add(avisoProcessamento(d));
        add(avisoResultadoNovo(d, em, opc));
        if (!opc.retorno) {
          add(avisoCreditos(em)); add(r[1]); add(avisoMarco(d, em));
          if (em !== ADMIN) { add(avisoBoasVindas(em)); }
          add(avisoNovidade(em)); add(r[2]);
        }
      } catch (e) {}
      return itens;
    });
  };

  // ---------- atalhos: levam o profissional ao lugar certo ----------
  function trocarAba(aba) { if (typeof switchTab === 'function') { switchTab(aba); } }
  function irAoPrograma(k) {
    var e = document.getElementById(k + 'CreditsCount'), aba = '', sub = '', t, s, m;
    if (e && e.closest) {
      t = e.closest('.tab-content'); if (t) { aba = String(t.id).replace(/Tab$/, ''); }
      s = e.closest('.sub-tab-content'); if (s) { m = /^sub(.+)Content$/.exec(String(s.id)); if (m) { sub = m[1].charAt(0).toLowerCase() + m[1].slice(1); } }
    }
    if (!aba) { trocarAba('pacientes'); return; }
    trocarAba(aba);
    if (sub && typeof switchSubTab === 'function') { try { switchSubTab(aba, sub); } catch (x) {} }
  }
  cfg.irPara = function (dest) {
    dest = String(dest || '');
    if (dest.indexOf('prog:') === 0) { irAoPrograma(dest.slice(5)); return; }
    if (dest.indexOf('tipo:') === 0) {
      var t = dest.slice(5);
      if (PROGS.hasOwnProperty(t)) { irAoPrograma(t); } else { trocarAba('pacientes'); }
      return;
    }
    if (dest === 'admin-crp') {
      trocarAba('admin');
      try { if (typeof adminSubTab === 'function') { adminSubTab('crp'); } if (typeof crpAdminCarregar === 'function') { crpAdminCarregar(); } } catch (x) {}
      return;
    }
    trocarAba(dest || 'pacientes');
  };

  // ---------- dicas por aba (1 por vez, no maximo 3 por visita e 2 por aba na vida) ----------
  var DICAS = {
    pacientes: 'Dica: clique em "Ver" ao lado do paciente para abrir o hist\u00f3rico. Os links ainda sem resposta aparecem l\u00e1, com os dias que faltam.',
    escalas: 'Dica: depois de gerar o link de uma escala, os que ainda n\u00e3o foram respondidos ficam listados na pr\u00f3pria escala, com os dias que faltam e o bot\u00e3o Cancelar.',
    funcExec: 'Dica: na aba de cada teste, os links enviados e ainda sem resposta aparecem no quadro de pendentes, com os dias que faltam.',
    atencao: 'Dica: na aba de cada teste, os links enviados e ainda sem resposta aparecem no quadro de pendentes, com os dias que faltam.',
    memoria: 'Dica: na aba de cada teste, os links enviados e ainda sem resposta aparecem no quadro de pendentes, com os dias que faltam.'
  };
  var dicasVisita = 0, ultimaDica = 0, abaAnterior = '', ini = Date.now();
  setInterval(function () {
    try {
      var em = window.currentUser;
      if (!em || typeof window.lauanaAvisar !== 'function' || Date.now() - ini < 60000) { return; }
      var t = document.querySelector('.tab-content.active'), aba = t ? String(t.id).replace(/Tab$/, '') : '';
      if (aba === abaAnterior) { return; }
      abaAnterior = aba;
      var txt = DICAS[aba];
      if (!txt || dicasVisita >= 3 || Date.now() - ultimaDica < 180000) { return; }
      var vistas = (lerEstado(em).dicas || {})[aba] || 0;
      if (vistas >= 2) { return; }
      if (window.lauanaAvisar({ id: 'dica-' + aba, bolha: txt, msg: txt, acoes: [] })) {
        dicasVisita++; ultimaDica = Date.now();
        atualizar(em, function (s) { s.dicas = s.dicas || {}; s.dicas[aba] = (s.dicas[aba] || 0) + 1; });
      }
    } catch (e) {}
  }, 2000);

  // ---------- ajuda quando o profissional fica parado na tela de gerar link ----------
  var aplicAberta = null, ultimaInteracao = 0, ajudou = false, ajudasVisita = 0;
  ['click', 'input', 'change', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (aplicAberta && aplicAberta.contains(e.target)) { ultimaInteracao = Date.now(); } }, true);
  });
  setInterval(function () {
    try {
      var secs = document.querySelectorAll('[id^="new"][id$="Section"]'), vis = null, i;
      for (i = 0; i < secs.length; i++) { if (secs[i].getClientRects().length > 0) { vis = secs[i]; break; } }
      if (vis !== aplicAberta) { aplicAberta = vis; ultimaInteracao = Date.now(); ajudou = false; return; }
      if (!vis || ajudou || ajudasVisita >= 2 || typeof window.lauanaAvisar !== 'function') { return; }
      if (Date.now() - ultimaInteracao < 90000) { return; }
      var msg = 'Para gerar o link: preencha o nome e a data de nascimento do paciente e escolha "Gerar Link". Depois \u00e9 s\u00f3 enviar o endere\u00e7o ao paciente. Ele vale por 30 dias.';
      if (window.lauanaAvisar({ id: 'ajuda-link', bolha: 'Precisa de ajuda para gerar o link? Clique em mim.', msg: msg, acoes: [] })) { ajudou = true; ajudasVisita++; }
    } catch (e) {}
  }, 3000);
})();

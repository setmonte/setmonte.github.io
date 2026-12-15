// tecfe-var-ai.js
// Laudo clinico via Gemini AI (via Lambda proxy) - copia parametrizada de tecfe-v7-ai.js para TECFE-64 e TECFE-Mini
// SEM acentos nos comentarios/strings do codigo

var TECFEAIV = (function () {

  var API_URL = 'https://ccdzxqdclufzryxzgtvq7t5wsi0javug.lambda-url.sa-east-1.on.aws/generate-ai';

  var CFGBASE = window.TECFE_CFG || { id: 'completa', nome: 'TECFE', totalCartas: 128, consecutivos: 10, maxCategorias: 6 };
  // Configuracao a partir do proprio resultado gravado (stats.versao...): permite ao painel gerar o PDF de qualquer versao
  function cfgDeStats(st) {
    if (st && st.versao) return { id: st.versao, nome: st.versaoNome || CFGBASE.nome, totalCartas: st.totalCartas || CFGBASE.totalCartas, consecutivos: st.consecutivos || CFGBASE.consecutivos, maxCategorias: st.maxCategorias || CFGBASE.maxCategorias };
    return CFGBASE;
  }

  // Descricao da versao para o prompt
  function descVersao(CFGV) {
    if (CFGV.id === 'curta') return 'TECFE-64 (versao curta do TECFE, 64 cartas, criterio de 10 acertos consecutivos por categoria, inspirada no WCST-64 de Kongs, Thompson, Iverson e Heaton, 2000)';
    if (CFGV.id === 'mini') return 'TECFE-Mini (versao mini do TECFE, 48 cartas sem ambiguidade, criterio de 6 acertos consecutivos por categoria, ordem das regras definida pelas escolhas do paciente, aviso falado e escrito quando a regra muda, falha em manter o set a partir de 3 acertos, inspirada na M-WCST de Nelson, 1976)';
    return 'Teste Eletronico de Classificacao de Cartas (TECFE), versao computadorizada do Wisconsin Card Sorting Test';
  }

  function buildPrompt(formData, stats, abandoned) {
    var CFGV = cfgDeStats(stats);
    var status = 'completo';
    if (abandoned === 'interrompido') status = 'interrompido inesperadamente';
    else if (abandoned) status = 'abandonado pelo avaliador';
    else if (stats.trialsPerformed < CFGV.totalCartas && stats.completedCategories < CFGV.maxCategorias) status = 'parcial (cartas esgotadas)';

    var prompt = 'Voce e um neuropsicologo experiente. Gere um LAUDO CLINICO breve (maximo 8 linhas) ' +
      'baseado nos resultados abaixo do ' + descVersao(CFGV) + '.\n\n' +
      'DADOS DO PACIENTE:\n' +
      '- Idade: ' + formData.idade + '\n' +
      '- Escolaridade: ' + formData.escolaridade + '\n' +
      '- Sexo: ' + (formData.sexo || 'N/I') + '\n\n' +
      'RESULTADOS:\n' +
      '- Status do teste: ' + status + '\n' +
      '- Tentativas: ' + stats.trialsPerformed + '/' + CFGV.totalCartas + '\n' +
      '- Categorias completadas: ' + stats.completedCategories + '/' + CFGV.maxCategorias + '\n' +
      '- Total de erros: ' + stats.totalErrors + ' (' + stats.pctErrors.toFixed(1) + '%)\n' +
      '- Erros perseverativos: ' + stats.persevErrors + ' (' + stats.pctPersevErr.toFixed(1) + '%)\n' +
      '- Respostas perseverativas: ' + stats.persevResponses + ' (' + stats.pctPersevResp.toFixed(1) + '%)\n' +
      '- Nivel conceitual: ' + stats.pctConceptual.toFixed(1) + '%\n' +
      (CFGV.id === 'completa' ? ('- Escore T: ' + stats.escoreT + '\n' + '- Escore Padrao: ' + stats.escorePadrao + '\n') : '') +
      '- Ensaios 1a categoria: ' + stats.trialsToFirst + '\n' +
      '- Fracasso em manter contexto: ' + stats.failMaintain + '\n' +
      '- Aprendendo a aprender: ' + (stats.learningToLearn !== null ? stats.learningToLearn.toFixed(2) : 'N/A') + '\n' +
      '- Impulsividade: ' + stats.impulsivityIndex.toFixed(2) + '\n';

    if (stats.randomAlerts && stats.randomAlerts.length > 0) {
      prompt += '- ALERTA: Padrao de resposta aleatoria detectado em ' + stats.randomAlerts.length + ' bloco(s)\n';
    }

    prompt += '\nSEQUENCIA DE RESPOSTAS (categoria vigente | match | resultado):\n';
    var results = (typeof WCSTEngineV !== 'undefined' && WCSTEngineV.state) ? (WCSTEngineV.state.results || []) : [];
    var maxShow = Math.min(results.length, 40);
    for (var i = 0; i < maxShow; i++) {
      var r = results[i];
      prompt += (i+1) + ': ' + r.category + ' | ' + r.match + ' | ' + (r.correct ? 'OK' : 'ERRO') + (r.perseverative ? ' (persev)' : '') + '\n';
    }
    if (results.length > 40) prompt += '... (mais ' + (results.length - 40) + ' tentativas)\n';

    if (CFGV.id !== 'completa') {
      prompt += '\nATENCAO SOBRE A VERSAO: esta e uma versao REDUZIDA, sem normas brasileiras proprias neste instrumento. ' +
        'Nao classifique o paciente como normal, limitrofe ou prejudicado com base em tabelas normativas; ' +
        'descreva qualitativamente o desempenho, considerando a idade e a escolaridade informadas, e cite a necessidade de cautela e de integracao com outros instrumentos. ' +
        'Com poucas categorias possiveis, um resultado baixo pode refletir o tamanho reduzido da tarefa.\n';
    }
    if (abandoned) {
      prompt += '\nO TESTE FOI INTERROMPIDO antes do fim: nao classifique a estrategia. Na ultima linha escreva exatamente: ESTRATEGIA: Inconclusiva - teste interrompido antes do fim\n';
    }
    prompt += '\nINSTRUCOES:\n' +
      '- Escreva em portugues brasileiro, linguagem tecnica mas acessivel\n' +
      '- Mencione funcoes executivas avaliadas (flexibilidade cognitiva, controle inibitorio, formacao de conceitos)\n' +
      '- Interprete os indicadores em relacao ao esperado para a faixa etaria\n' +
      '- Se houver alerta de resposta aleatoria, mencione que pode comprometer a validade\n' +
      '- NAO inclua recomendacoes de tratamento\n' +
      '- NAO repita os numeros, interprete-os clinicamente\n' +
      '- Termine com uma conclusao sobre o funcionamento executivo global\n' +
      '- Na ULTIMA LINHA, escreva EXATAMENTE neste formato (sem mais nada depois):\n' +
      '  ESTRATEGIA: [classificacao] - [descricao breve]\n' +
      '  Classificacoes possiveis: Sistematica, Sistematica por eliminacao, Parcialmente sistematica, Tentativa e erro, Perseverativa, Aleatoria, Impulsiva\n' +
      '  Exemplo: ESTRATEGIA: Sistematica por eliminacao - descartou hipoteses apos feedback negativo';

    return prompt;
  }

  function generateReport(formData, stats, abandoned) {
    return new Promise(function (resolve, reject) {
      var prompt = buildPrompt(formData, stats, abandoned);

      // === ANONIMIZACAO INVISIVEL ===
      var anonResult = (typeof Anonimizador !== 'undefined') ? Anonimizador.mascararPrompt(prompt, { paciente: formData.nome || '' }) : { textoLimpo: prompt, mapa: {} };
      var promptSeguro = anonResult.textoLimpo;
      var mapaAnon = anonResult.mapa;
      // === FIM ANONIMIZACAO ===

      fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptSeguro })
      })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        var text = (data.text || '').trim();
        // === DESANONIMIZACAO INVISIVEL ===
        if (typeof Anonimizador !== 'undefined' && mapaAnon && Object.keys(mapaAnon).length > 0) {
          text = Anonimizador.desmascarar(text, mapaAnon);
        }
        // === FIM DESANONIMIZACAO ===
        var estrategia = '';
        var laudo = text;
        var idx = text.indexOf('ESTRATEGIA:');
        if (idx >= 0) {
          estrategia = text.substring(idx).replace(/^ESTRAT[EÉ]GIA:\s*/i, '').trim();
          laudo = text.substring(0, idx).trim();
        }
        resolve({ laudo: laudo, estrategia: estrategia });
      })
      .catch(function (err) {
        reject(err);
      });
    });
  }

  return {
    generateReport: generateReport,
    buildPrompt: buildPrompt
  };

})();

// ============================================================
// COLETA ANONIMA DE DADOS NORMATIVOS - v4 (UNIVERSAL)
// ============================================================
// Funciona em ESCALAS e TESTES ONLINE
// Detecta conclusao por multiplas estrategias
// ============================================================

(function() {
    var _COLETA_URL = 'https://script.google.com/macros/s/AKfycbzYl7-ageXnHHyvrKMb6iS_7gX2l6ZBngPpbCHNfj7YYbXylcZ_vQ9iJkrbko8ICPcW/exec';
    var _jaEnviou = false;

    function _extrairEmailProfissional() {
        // Modo demo (amostra publica) - marcar com [AMOSTRA]
        if (window._demoMode) {
            var demoEmail = window._demoEmail || '';
            if (demoEmail) return '[AMOSTRA] ' + demoEmail;
            return '[AMOSTRA] Publ.';
        }
        if (window._sessionInfo && window._sessionInfo.email) return window._sessionInfo.email;
        if (window.sessionData && window.sessionData.email) return window.sessionData.email;
        if (window.sessionInfo && window.sessionInfo.email) return window.sessionInfo.email;
        if (window.currentUser) return window.currentUser;
        if (window._sessionInfoSmi && window._sessionInfoSmi.email) return window._sessionInfoSmi.email;
        if (window._sessionInfoYsq && window._sessionInfoYsq.email) return window._sessionInfoYsq.email;
        return '';
    }

    function _extrairIdadeAnos() {
        var campo = document.getElementById('idadeCalculada') || document.getElementById('idade');
        if (campo && campo.value) {
            var match = campo.value.match(/(\d+)\s*ano/);
            if (match) return parseInt(match[1]);
            var num = parseInt(campo.value);
            if (!isNaN(num)) return num;
        }
        // Fallback: idade guardada no proprio _escalaDados (pode ser texto "X anos..." ou numero)
        if (window._escalaDados && window._escalaDados.idade) {
            var ie = String(window._escalaDados.idade);
            var mi = ie.match(/(\d+)\s*ano/);
            if (mi) return parseInt(mi[1]);
            var ni = parseInt(ie);
            if (!isNaN(ni) && ni > 0 && ni < 120) return ni;
        }
        // resultadosBAE (BAE online)
        if (window.resultadosBAE && window.resultadosBAE.paciente) {
            if (window.resultadosBAE.paciente.idadeAnos) return window.resultadosBAE.paciente.idadeAnos;
            if (window.resultadosBAE.paciente.idade) {
                var m2 = window.resultadosBAE.paciente.idade.match(/(\d+)\s*ano/);
                if (m2) return parseInt(m2[1]);
            }
        }
        // sessionData (testes online via link)
        if (window.sessionData && window.sessionData.birthDate) {
            var nasc = new Date(window.sessionData.birthDate);
            var hoje = new Date();
            var id = hoje.getFullYear() - nasc.getFullYear();
            if (hoje.getMonth() < nasc.getMonth() || (hoje.getMonth() === nasc.getMonth() && hoje.getDate() < nasc.getDate())) id--;
            if (id > 0 && id < 120) return id;
        }
        // sessionInfo (TREF, TFLOD)
        if (window.sessionInfo && window.sessionInfo.birthDate) {
            var nasc2 = new Date(window.sessionInfo.birthDate);
            var hoje2 = new Date();
            var id2 = hoje2.getFullYear() - nasc2.getFullYear();
            if (hoje2.getMonth() < nasc2.getMonth() || (hoje2.getMonth() === nasc2.getMonth() && hoje2.getDate() < nasc2.getDate())) id2--;
            if (id2 > 0 && id2 < 120) return id2;
        }
        // Campo oculto dataNascimento
        var dnCampo = document.getElementById('dataNascimento');
        if (dnCampo && dnCampo.value) {
            var nasc3 = new Date(dnCampo.value);
            var hoje3 = new Date();
            var id3 = hoje3.getFullYear() - nasc3.getFullYear();
            if (hoje3.getMonth() < nasc3.getMonth() || (hoje3.getMonth() === nasc3.getMonth() && hoje3.getDate() < nasc3.getDate())) id3--;
            if (id3 > 0 && id3 < 120) return id3;
        }
        return null;
    }

    function _extrairSexo() {
        var campo = document.getElementById('sexo');
        if (campo && campo.value) return campo.value;
        if (window.resultadosBAE && window.resultadosBAE.paciente) return window.resultadosBAE.paciente.sexo || '';
        if (window.sessionData && window.sessionData.sex) return window.sessionData.sex;
        if (window.sessionInfo && window.sessionInfo.sex) return window.sessionInfo.sex;
        return '';
    }

    function _extrairEscolaridade() {
        var campo = document.getElementById('escolaridade');
        if (campo && campo.value) return campo.value;
        if (window.resultadosBAE && window.resultadosBAE.paciente) return window.resultadosBAE.paciente.escolaridade || '';
        if (window.sessionData && window.sessionData.education) return window.sessionData.education;
        if (window.sessionInfo && window.sessionInfo.education) return window.sessionInfo.education;
        return '';
    }

    function _identificarInstrumento() {
        // Prioridade 1: window._escalaDados (fonte mais confiavel)
        if (window._escalaDados && window._escalaDados.escala) return window._escalaDados.escala;
        if (window.resultadosBAE && (window.resultadosBAE.concentrada || window.resultadosBAE.seletiva || window.resultadosBAE.dividida || window.resultadosBAE.alternada || window.resultadosBAE.sustentada)) return 'BAE';
        // NAO usar titulo da pagina como fallback - pode gerar siglas invalidas
        return '';
    }

    function _formatarDominios(dominios) {
        if (!dominios) return '';
        var partes = [];
        Object.keys(dominios).forEach(function(nome) {
            var d = dominios[nome];
            var media;
            if (typeof d === 'object') {
                // Verificar explicitamente contra null/undefined (0 e falso sao valores validos)
                if (d.pontuacao !== undefined && d.pontuacao !== null) media = d.pontuacao;
                else if (d.media !== undefined && d.media !== null) media = d.media;
                else if (d.score !== undefined && d.score !== null) media = d.score;
                else if (d.acertos !== undefined && d.acertos !== null) media = d.acertos;
                else media = '';
            } else {
                media = d;
            }
            partes.push(nome + ':' + media);
        });
        return partes.join('; ');
    }

    function _formatarResultadosBAE() {
        var r = window.resultadosBAE || {};
        var partes = [];
        var testes = ['concentrada', 'seletiva', 'dividida', 'alternada', 'sustentada'];
        testes.forEach(function(t) {
            if (r[t]) {
                var ac = r[t].acertos !== undefined ? r[t].acertos : (r[t].corretas !== undefined ? r[t].corretas : '');
                var er = r[t].erros !== undefined ? r[t].erros : '';
                var om = r[t].omissoes !== undefined ? r[t].omissoes : '';
                partes.push(t + '(ac:' + ac + ' er:' + er + ' om:' + om + ')');
            }
        });
        return partes.join('; ');
    }

    function _enviarDadosAnonimos() {
        if (_jaEnviou || window._jaEnviou) return;
        try {
            var idade = _extrairIdadeAnos();
            var sexo = _extrairSexo();
            var escolaridade = _extrairEscolaridade();
            var instrumento = _identificarInstrumento();

            // Validacoes obrigatorias para nao contaminar a coleta
            if (!instrumento) { window._coletaStatus = 'bloqueado: sem instrumento (_escalaDados.escala)'; return; }
            if (instrumento.length < 3) { window._coletaStatus = 'bloqueado: sigla curta (' + instrumento + ')'; return; }
            if (!idade) { window._coletaStatus = 'bloqueado: sem idade'; return; }

            var pontuacao = '';
            var dominios = '';
            var classificacao = '';

            if (window._escalaDados) {
                pontuacao = (window._escalaDados.escore !== undefined && window._escalaDados.escore !== null) ? parseFloat(window._escalaDados.escore).toFixed(2) : '';
                dominios = _formatarDominios(window._escalaDados.dominios);
                classificacao = window._escalaDados.classificacao || '';
            } else if (window.resultadosBAE && (window.resultadosBAE.concentrada || window.resultadosBAE.seletiva || window.resultadosBAE.dividida || window.resultadosBAE.alternada || window.resultadosBAE.sustentada)) {
                dominios = _formatarResultadosBAE();
                classificacao = 'BAE';
            }

            // Sem pontuacao E sem dominios = teste nao foi calculado, nao enviar
            if (!pontuacao && !dominios) { window._coletaStatus = 'bloqueado: sem pontuacao e sem dominios'; return; }

            var pacote = {
                email: _extrairEmailProfissional(),
                escala: instrumento,
                idade: idade,
                sexo: sexo,
                escolaridade: escolaridade,
                pontuacao: pontuacao,
                dominios: dominios,
                classificacao: classificacao
            };

            // Envio robusto: tenta sendBeacon primeiro. Diferente do fetch,
            // o sendBeacon NAO e cancelado quando a aba fecha ou troca de pagina,
            // garantindo que o dado chegue mesmo se o paciente fechar logo apos enviar.
            var _enviado = false;
            try {
                if (navigator.sendBeacon) {
                    var _blob = new Blob([JSON.stringify(pacote)], { type: 'text/plain' });
                    _enviado = navigator.sendBeacon(_COLETA_URL, _blob);
                }
            } catch(e) { _enviado = false; }
            // Fallback: se sendBeacon nao existir ou falhar, usa fetch comum.
            if (!_enviado) {
                fetch(_COLETA_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'text/plain' },
                    body: JSON.stringify(pacote)
                }).catch(function() {});
            }

            window._coletaStatus = 'ENVIADO: ' + instrumento + ' | idade ' + idade + ' | pont ' + pontuacao;
            _jaEnviou = true;
        } catch(e) { window._coletaStatus = 'erro: ' + (e && e.message ? e.message : e); }
    }

    // Expor a coleta para que escalas possam disparar diretamente (reforco, alem da interceptacao).
    // Seguro: a propria funcao respeita _jaEnviou e todas as validacoes internas.
    window._coletaForcar = _enviarDadosAnonimos;

    // ============================================================
    // ESTRATEGIAS DE DETECCAO
    // ============================================================

    function _interceptar() {
        // 1. calcularResultados (escalas modo profissional)
        if (typeof window.calcularResultados === 'function' && !window._cr_interceptado) {
            var _orig_cr = window.calcularResultados;
            window.calcularResultados = function() {
                _orig_cr.apply(this, arguments);
                setTimeout(_enviarDadosAnonimos, 500);
            };
            window._cr_interceptado = true;
        }

        // 2. _enviarResultadosPainel (escalas modo painel)
        if (typeof window._enviarResultadosPainel === 'function' && !window._erp_interceptado) {
            var _orig_erp = window._enviarResultadosPainel;
            window._enviarResultadosPainel = function() {
                setTimeout(_enviarDadosAnonimos, 500);
                return _orig_erp.apply(this, arguments);
            };
            window._erp_interceptado = true;
        }

        // 2b. enviarResultadosPainel (sem underscore - fallback para escalas legadas)
        if (typeof window.enviarResultadosPainel === 'function' && !window._erp2_interceptado) {
            var _orig_erp2 = window.enviarResultadosPainel;
            window.enviarResultadosPainel = function() {
                setTimeout(_enviarDadosAnonimos, 500);
                return _orig_erp2.apply(this, arguments);
            };
            window._erp2_interceptado = true;
        }

        // 3. salvarResultadoLambda (TREF)
        if (typeof window.salvarResultadoLambda === 'function' && !window._srl_interceptado) {
            var _orig_srl = window.salvarResultadoLambda;
            window.salvarResultadoLambda = function() {
                setTimeout(_enviarDadosAnonimos, 500);
                return _orig_srl.apply(this, arguments);
            };
            window._srl_interceptado = true;
        }

        // 4. finalizarTeste (TRMV)
        if (typeof window.finalizarTeste === 'function' && !window._ft_interceptado) {
            var _orig_ft = window.finalizarTeste;
            window.finalizarTeste = function() {
                setTimeout(_enviarDadosAnonimos, 500);
                return _orig_ft.apply(this, arguments);
            };
            window._ft_interceptado = true;
        }

        // 5. finalizarGravacao (TFLOD)
        if (typeof window.finalizarGravacao === 'function' && !window._fg_interceptado) {
            var _orig_fg = window.finalizarGravacao;
            window.finalizarGravacao = function() {
                setTimeout(_enviarDadosAnonimos, 1000);
                return _orig_fg.apply(this, arguments);
            };
            window._fg_interceptado = true;
        }

        // 6. mostrarResultados (TREF alternativo) - DESATIVADO: salvarResultadoLambda ja cobre TREF
        // A interceptacao dupla causava envio duplicado na coleta anonima

        // 7. showEndScreen (TECFE)
        if (typeof window.showEndScreen === 'function' && !window._ses_interceptado) {
            var _orig_ses = window.showEndScreen;
            window.showEndScreen = function() {
                _orig_ses.apply(this, arguments);
                setTimeout(_enviarDadosAnonimos, 500);
            };
            window._ses_interceptado = true;
        }

        // 8. _prepararDadosEEnviar (CORSI modo painel)
        if (typeof window._prepararDadosEEnviar === 'function' && !window._pde_interceptado) {
            var _orig_pde = window._prepararDadosEEnviar;
            window._prepararDadosEEnviar = function() {
                var result = _orig_pde.apply(this, arguments);
                setTimeout(_enviarDadosAnonimos, 1500);
                return result;
            };
            window._pde_interceptado = true;
        }

        // 9. enviarResultados (BAE online)
        if (typeof window.enviarResultados === 'function' && !window._er_interceptado) {
            var _orig_er = window.enviarResultados;
            window.enviarResultados = function() {
                var result = _orig_er.apply(this, arguments);
                setTimeout(_enviarDadosAnonimos, 1500);
                return result;
            };
            window._er_interceptado = true;
        }
    }

    // Tenta interceptar varias vezes (scripts carregam async)
    _interceptar();
    setTimeout(_interceptar, 500);
    setTimeout(_interceptar, 1500);
    setTimeout(_interceptar, 3000);
    setTimeout(_interceptar, 5000);
    setTimeout(_interceptar, 8000);
    setTimeout(_interceptar, 12000);

    // Estrategia extra: observar navegacao para pagina-concluido (TAAV, TRMV)
    function _observarNavegacao() {
        if (typeof window.navegarPara === 'function' && !window._nav_interceptado) {
            var _orig_nav = window.navegarPara;
            window.navegarPara = function(id) {
                _orig_nav.apply(this, arguments);
                if (id === 'pagina-concluido') {
                    setTimeout(_enviarDadosAnonimos, 2000);
                }
            };
            window._nav_interceptado = true;
        }
    }
    setTimeout(_observarNavegacao, 500);
    setTimeout(_observarNavegacao, 2000);
    setTimeout(_observarNavegacao, 5000);

    // Fallback: observa #resultados (escalas), #endPage (BAE)
    setTimeout(function() {
        var resultados = document.getElementById('resultados');
        if (resultados) {
            var obs = new MutationObserver(function() {
                if (resultados.style.display === 'block' && !_jaEnviou) {
                    setTimeout(_enviarDadosAnonimos, 1000);
                }
            });
            obs.observe(resultados, { attributes: true, childList: true });
        }
        var endPage = document.getElementById('endPage');
        if (endPage) {
            var obs2 = new MutationObserver(function() {
                if (endPage.style.display === 'block' || endPage.style.display === 'flex') {
                    setTimeout(_enviarDadosAnonimos, 2000);
                }
            });
            obs2.observe(endPage, { attributes: true });
        }
    }, 2000);

    // ============================================================
    // REDE DE SEGURANCA: polling em window._escalaDados
    // Se a interceptacao falhou (timing), mas os dados existem, enviar.
    // Verifica a cada 3s por ate 2 minutos apos o carregamento.
    // ============================================================
    var _pollingCount = 0;
    var _pollingMax = 40; // 40 x 3s = 120s
    var _pollingTimer = setInterval(function() {
        _pollingCount++;
        if (_jaEnviou || _pollingCount >= _pollingMax) {
            clearInterval(_pollingTimer);
            return;
        }
        // Se _escalaDados existe, o calculo ja foi feito — tentar enviar
        if (window._escalaDados && window._escalaDados.escala) {
            _enviarDadosAnonimos();
        }
        // Se resultadosBAE existe com subtestes, tentar enviar
        if (window.resultadosBAE && (window.resultadosBAE.concentrada || window.resultadosBAE.seletiva || window.resultadosBAE.dividida || window.resultadosBAE.alternada || window.resultadosBAE.sustentada)) {
            _enviarDadosAnonimos();
        }
    }, 3000);

})();

// Lauana (atendente virtual): so o rostinho, nas paginas de paciente. Quem decide se aparece e ../lauana/paciente.js (nao grava nem envia nada).
(function(){try{var s=document.createElement('script');s.src='../lauana/paciente.js?v=3';(document.body||document.documentElement).appendChild(s);}catch(e){}})();
// ============================================================
// AVISO NO RODAPE (27/11/2026): informa que o e-mail do profissional vai junto com os dados anonimos.
// Troca o texto do rodape padrao ("Dados anonimos ... pesquisa e normatizacao") pelo texto completo.
// Nao mexe em nenhuma pagina: atua so se o rodape padrao existir.
// ============================================================
(function () {
    var NOVO = 'Dados an\u00f4nimos e n\u00e3o identific\u00e1veis (idade, sexo, escolaridade e resultados) podem ser utilizados para fins de pesquisa e normatiza\u00e7\u00e3o. Junto com eles \u00e9 registrado o e-mail do profissional que aplicou, para eventual diverg\u00eancia de controle: confirmar quem aplicou e validar os resultados. Nome, data de nascimento e CPF do paciente n\u00e3o s\u00e3o enviados.';
    function _avisoRodape() {
        try {
            var ds = document.getElementsByTagName('div');
            for (var i = ds.length - 1; i >= 0; i--) {
                var el = ds[i];
                if (el.children.length === 0 && !el.getAttribute('data-aviso-email') && (el.textContent || '').indexOf('podem ser utilizados para fins de pesquisa') >= 0) {
                    el.setAttribute('data-aviso-email', '1');
                    el.textContent = NOVO;
                }
            }
        } catch (e) {}
    }
    if (document.readyState === 'complete') { _avisoRodape(); }
    else { window.addEventListener('load', _avisoRodape); setTimeout(_avisoRodape, 1500); }
})();
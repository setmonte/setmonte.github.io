(function () {
    'use strict';
// core.src.js - Base comum dos relatorios das escalas (tela + PDF a partir dos MESMOS blocos).
// Cada escala fornece: cfg.blocks(r) -> lista de blocos; este nucleo desenha a tela (HTML) e o PDF (jsPDF) iguais.
// Tipos de bloco: hero, cards, faixas, barras, textos, tabela, aviso, refs (refs so no PDF; a pagina ja mostra as suas).
// IMPORTANTE: o arquivo final e gerado 100% ASCII (acentos como \uXXXX) pelo build.
function symMake(cfg) {
    'use strict';
    var CW = 180, ML = 15, AC = cfg.cor, AC2 = cfg.cor2 || '#455a64', ID = 'sv' + cfg.id;

    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function rgb(hx) { hx = hx.replace('#', ''); return [parseInt(hx.substr(0, 2), 16), parseInt(hx.substr(2, 2), 16), parseInt(hx.substr(4, 2), 16)]; }
    function F(doc, hx) { var c = rgb(hx); doc.setFillColor(c[0], c[1], c[2]); }
    function T(doc, hx) { var c = rgb(hx); doc.setTextColor(c[0], c[1], c[2]); }
    function D(doc, hx) { var c = rgb(hx); doc.setDrawColor(c[0], c[1], c[2]); }
    function pt(s) {
        return String(s == null ? '' : s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-')
            .replace(/\u0151/g, 'o').replace(/\u0150/g, 'O').replace(/\u0171/g, 'u').replace(/\u0170/g, 'U').replace(/\u2026/g, '...').replace(/\u2265/g, '>=').replace(/\u2264/g, '<=').replace(/\u00a0/g, ' ').replace(/[^\x20-\x7E\xA0-\xFF]/g, '').trim();
    }
    function dataBR(s) { if (!s) return new Date().toLocaleDateString('pt-BR'); var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(s); }

    // ===================== TELA (HTML) =====================
    var CSS = '' +
        '.' + ID + ' h2{color:' + AC + ';margin-bottom:16px;text-align:center}' +
        '.' + ID + ' h3{color:' + AC + ';margin:26px 0 10px;font-size:1.12em}' +
        '.' + ID + '-hero{padding:16px;border-radius:12px;text-align:center;margin:10px 0;font-weight:700;border:3px solid}' +
        '.' + ID + '-hero b{font-size:1.45em;display:block}.' + ID + '-hero small{display:block;font-weight:400;font-size:.8em;margin-top:2px}' +
        '.' + ID + '-cards{display:flex;gap:12px;flex-wrap:wrap;margin:10px 0}' +
        '.' + ID + '-card{flex:1;min-width:120px;background:#fff;padding:14px;border-radius:10px;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.06);border-top:4px solid ' + AC + '}' +
        '.' + ID + '-card b{display:block;font-size:2em}' +
        '.' + ID + '-box{background:#fff;padding:15px 18px;border-radius:10px;box-shadow:0 3px 10px rgba(0,0,0,.06);margin-bottom:10px;font-size:.93em;color:#444;line-height:1.7}' +
        '.' + ID + '-bar{position:relative;height:20px;background:#e0e0e0;border-radius:10px;margin:6px 0 2px}.' + ID + '-bar>div{height:20px;border-radius:10px}' +
        '.' + ID + '-mk{position:absolute;top:-4px;width:3px;height:28px;background:#37474f}' +
        '.' + ID + '-fx{display:flex;height:22px;border-radius:11px;overflow:hidden;margin:8px 0 4px;position:relative}.' + ID + '-fx>div{height:22px}' +
        '.' + ID + '-pino{position:absolute;top:-5px;width:4px;height:32px;background:#000;border-radius:2px}' +
        '.' + ID + '-tag{display:inline-block;padding:2px 10px;border-radius:10px;font-size:.8em;font-weight:700;color:#fff;margin-bottom:6px}' +
        '.' + ID + '-tab{width:100%;border-collapse:collapse;font-size:.86em;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 3px 10px rgba(0,0,0,.06)}' +
        '.' + ID + '-tab th{background:' + AC + ';color:#fff;padding:7px 4px}.' + ID + '-tab td{padding:6px;border-bottom:1px solid #eee;vertical-align:top}' +
        '.' + ID + '-disc{background:#fff3e0;padding:15px;border-radius:8px;margin-top:20px;border-left:4px solid #ff9800;font-size:.85em;color:#e65100;line-height:1.6}';
    function injetarCSS() {
        if (typeof document === 'undefined' || document.getElementById(ID + '-css')) return;
        var st = document.createElement('style'); st.id = ID + '-css'; st.appendChild(document.createTextNode(CSS));
        (document.head || document.body).appendChild(st);
    }
    function htmlBloco(b) {
        var h = '', i;
        if (b.t === 'hero') {
            return '<div class="' + ID + '-hero" style="background:' + b.fundo + ';border-color:' + b.borda + ';color:' + b.cor + '"><b>' + esc(b.titulo) + '</b>' + (b.sub ? '<small>' + esc(b.sub) + '</small>' : '') + '</div>';
        }
        if (b.t === 'cards') {
            h = '<div class="' + ID + '-cards">';
            b.itens.forEach(function (c) { h += '<div class="' + ID + '-card" style="border-top-color:' + (c.cor || AC) + '"><small>' + esc(c.rot) + '</small><b>' + esc(c.valor) + '</b><small>' + esc(c.de || '') + '</small></div>'; });
            return h + '</div>';
        }
        if (b.t === 'faixas') {
            var span = b.max - b.min;
            h = '<div class="' + ID + '-box"><b>' + esc(b.titulo) + '</b><div class="' + ID + '-fx">';
            b.faixas.forEach(function (f, ix) { h += '<div style="width:' + ((f.ate - f.de) / span * 100) + '%;background:' + f.cor + ';opacity:' + (ix === b.ativo ? 1 : 0.35) + '"></div>'; });
            h += '<div class="' + ID + '-pino" style="left:calc(' + Math.max(0, Math.min(99.5, (b.pino - b.min) / span * 100)) + '% - 2px)"></div></div><div style="font-size:.8em;color:#555">';
            b.faixas.forEach(function (f, ix) { h += '<span style="display:inline-block;margin-right:12px"><span style="display:inline-block;width:10px;height:10px;background:' + f.cor + ';border-radius:2px"></span> ' + esc(f.rot) + (ix === b.ativo ? ' <b>(aqui)</b>' : '') + '</span>'; });
            return h + '</div></div>';
        }
        if (b.t === 'barras') {
            h = (b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '') + '<div class="' + ID + '-box">';
            b.itens.forEach(function (it) {
                h += '<div style="margin:8px 0 12px"><b>' + esc(it.rot) + '</b>' + (it.txt ? ': ' + esc(it.txt) : '') + '<div class="' + ID + '-bar"><div style="width:' + Math.max(1, Math.min(100, it.pct)) + '%;background:' + it.cor + '"></div>' + (it.cortes || []).map(function (ct) { return '<div class="' + ID + '-mk" style="left:' + ct.pct + '%" title="' + esc(ct.rot || '') + '"></div>'; }).join('') + '</div></div>';
            });
            if (b.nota) h += '<div style="font-size:.8em;color:#666">' + esc(b.nota) + '</div>';
            return h + '</div>';
        }
        if (b.t === 'textos') {
            h = b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '';
            b.itens.forEach(function (it) {
                h += '<div class="' + ID + '-box">' + (it.tag ? '<span class="' + ID + '-tag" style="background:' + (it.tagCor || AC2) + '">' + esc(it.tag) + '</span><br>' : '') + '<b>' + esc(it.t) + ':</b> ' + esc(it.x) + '</div>';
            });
            return h;
        }
        if (b.t === 'tabela') {
            h = (b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '') + '<div style="overflow-x:auto"><table class="' + ID + '-tab"><thead><tr>';
            b.cols.forEach(function (c) { h += '<th' + (c.al === 'l' ? ' style="text-align:left"' : '') + '>' + esc(c.h) + '</th>'; });
            h += '</tr></thead><tbody>';
            b.linhas.forEach(function (ln) {
                if (ln.grupo != null) { h += '<tr><td colspan="' + b.cols.length + '" style="background:#eceff1;font-weight:700;color:#37474f">' + esc(ln.grupo) + '</td></tr>'; return; }
                h += '<tr>'; ln.c.forEach(function (cel, ix) { h += '<td style="text-align:' + (b.cols[ix].al === 'l' ? 'left' : 'center') + (ix === 0 ? ';font-weight:700' : '') + '">' + esc(cel) + '</td>'; }); h += '</tr>';
            });
            return h + '</tbody></table></div>';
        }
        if (b.t === 'regua') {
            h = (b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '') + '<div class="' + ID + '-box">';
            b.itens.forEach(function (it) {
                h += '<div style="margin:10px 0 18px"><b>' + esc(it.rot) + '</b>: ' + esc(it.txt) + ' <span class="' + ID + '-tag" style="background:' + it.cor + ';margin:0 0 0 6px">' + esc(it.faixa) + '</span>' +
                    '<div style="position:relative;height:16px;border-radius:8px;margin:8px 0 2px;background:linear-gradient(90deg,#43a047 0%,#43a047 25%,#fdd835 41%,#fb8c00 58%,#e53935 75%,#e53935 100%)">' +
                    [33, 50, 67].map(function (p) { return '<div style="position:absolute;top:0;left:' + p + '%;width:1px;height:16px;background:rgba(0,0,0,.45)"></div>'; }).join('') +
                    '<div style="position:absolute;top:-5px;left:calc(' + Math.max(0, Math.min(100, it.pct)) + '% - 2px);width:4px;height:26px;background:#000;border-radius:2px"></div></div>' +
                    '<div style="position:relative;height:14px;font-size:.72em;color:#555"><span style="position:absolute;left:0">0%</span><span style="position:absolute;left:33%;transform:translateX(-50%)">33%</span><span style="position:absolute;left:50%;transform:translateX(-50%)">50%</span><span style="position:absolute;left:67%;transform:translateX(-50%)">67%</span><span style="position:absolute;right:0">100%</span></div></div>';
            });
            if (b.nota) h += '<div style="font-size:.8em;color:#666">' + esc(b.nota) + '</div>';
            return h + '</div>';
        }
        if (b.t === 'aviso') return '<div class="' + ID + '-disc"><b>IMPORTANTE:</b> ' + esc(b.x) + '</div>';
        return '';
    }
    function htmlTela(r) {
        injetarCSS();
        var h = '<div class="' + ID + '"><h2>&#128203; Resultados &#8212; ' + esc(cfg.nome) + '</h2>';
        cfg.blocks(r).forEach(function (b) { h += htmlBloco(b); });
        return h + '</div>';
    }

    // ===================== PDF =====================
    function Ctx(doc) { this.doc = doc; this.y = 20; }
    Ctx.prototype.need = function (h) { if (this.y + h > 276) { this.doc.addPage(); this.y = 20; } };
    function secao(c, t) { c.need(16); F(c.doc, AC); c.doc.rect(ML, c.y, 1.6, 6.2, 'F'); T(c.doc, AC); c.doc.setFont(undefined, 'bold'); c.doc.setFontSize(11); c.doc.text(pt(t), ML + 4, c.y + 4.8); c.y += 10; }
    function pdfBloco(c, b) {
        var doc = c.doc, i, y0;
        if (b.t === 'hero') {
            doc.setFont(undefined, 'bold'); doc.setFontSize(13);
            var tl = doc.splitTextToSize(pt(b.titulo), CW - 10); doc.setFont(undefined, 'normal'); doc.setFontSize(8.8);
            var sl = b.sub ? doc.splitTextToSize(pt(b.sub), CW - 10) : [], hh = 6 + tl.length * 6 + sl.length * 4.2 + 3;
            c.need(hh + 4);
            F(doc, b.fundo); doc.rect(ML, c.y, CW, hh, 'F'); D(doc, b.borda); doc.setLineWidth(0.7); doc.rect(ML, c.y, CW, hh, 'S');
            T(doc, b.cor); doc.setFont(undefined, 'bold'); doc.setFontSize(13); doc.text(tl, 105, c.y + 7, {align: 'center'});
            doc.setFont(undefined, 'normal'); doc.setFontSize(8.8); if (sl.length) doc.text(sl, 105, c.y + 7 + tl.length * 6, {align: 'center'});
            c.y += hh + 5; return;
        }
        if (b.t === 'cards') {
            c.need(28); var n = b.itens.length, w = (CW - (n - 1) * 5) / n;
            b.itens.forEach(function (it, ix) {
                var x = ML + ix * (w + 5);
                F(doc, '#f6f7fb'); doc.rect(x, c.y, w, 22, 'F'); F(doc, it.cor || AC); doc.rect(x, c.y, w, 1.6, 'F');
                T(doc, '#555555'); doc.setFont(undefined, 'bold'); doc.setFontSize(8); doc.text(pt(it.rot), x + w / 2, c.y + 7, {align: 'center'});
                T(doc, '#111111'); doc.setFontSize(16); doc.text(pt(it.valor), x + w / 2, c.y + 15, {align: 'center'});
                T(doc, '#777777'); doc.setFont(undefined, 'normal'); doc.setFontSize(7.5); doc.text(pt(it.de || ''), x + w / 2, c.y + 20, {align: 'center'});
            });
            c.y += 28; return;
        }
        if (b.t === 'faixas') {
            secao(c, b.titulo); c.need(24);
            var x0 = ML + 2, w0 = CW - 4, yb = c.y + 3, hb = 6, span = b.max - b.min;
            b.faixas.forEach(function (f, ix) { F(doc, ix === b.ativo ? f.cor : '#e6e6e6'); doc.rect(x0 + w0 * (f.de - b.min) / span, yb, w0 * (f.ate - f.de) / span, hb, 'F'); });
            var px = x0 + w0 * Math.max(0, Math.min(1, (b.pino - b.min) / span));
            D(doc, '#000000'); doc.setLineWidth(1.0); doc.line(px, yb - 1.8, px, yb + hb + 1.8);
            doc.setFont(undefined, 'normal'); doc.setFontSize(6.6); T(doc, '#555555');
            b.faixas.forEach(function (f) { doc.text(pt(f.rot), x0 + w0 * ((f.de + f.ate) / 2 - b.min) / span, yb + hb + 4.2, {align: 'center'}); });
            c.y += 21; return;
        }
        if (b.t === 'barras') {
            if (b.titulo) { c.need(34); secao(c, b.titulo); }
            var xb = ML + 2, wb = CW - 4;
            b.itens.forEach(function (it) {
                var temC = it.cortes && it.cortes.length;
                c.need(temC ? 16 : 12);
                T(doc, '#222222'); doc.setFont(undefined, 'bold'); doc.setFontSize(8.6); doc.text(pt(it.rot + (it.txt ? ': ' + it.txt : '')), xb, c.y + 3.6);
                var yb2 = c.y + 5;
                F(doc, '#e0e0e0'); doc.roundedRect(xb, yb2, wb, 5, 2.5, 2.5, 'F');
                F(doc, it.cor); doc.roundedRect(xb, yb2, Math.max(2, wb * Math.min(100, it.pct) / 100), 5, 2.5, 2.5, 'F');
                (it.cortes || []).forEach(function (ct) {
                    var cx = xb + wb * ct.pct / 100;
                    D(doc, '#37474f'); doc.setLineWidth(0.7); doc.line(cx, yb2 - 1.2, cx, yb2 + 6.2);
                    if (ct.rot) { T(doc, '#37474f'); doc.setFont(undefined, 'normal'); doc.setFontSize(6.6); doc.text(pt(ct.rot), cx, yb2 + 9.4, {align: 'center'}); }
                });
                c.y += temC ? 15 : 12;
            });
            if (b.nota) { T(doc, '#666666'); doc.setFont(undefined, 'normal'); doc.setFontSize(7.2); doc.text(pt(b.nota), ML + 2, c.y + 4); c.y += 9; }
            c.y += 2; return;
        }
        if (b.t === 'textos') {
            if (b.titulo) { c.need(42); secao(c, b.titulo); }
            b.itens.forEach(function (it) {
                doc.setFont(undefined, 'normal'); doc.setFontSize(8.8);
                var ln = doc.splitTextToSize(pt(it.x), CW - 10), h = 5.5 + (it.tag ? 6 : 0) + ln.length * 4.1 + 5;
                c.need(h + 2);
                F(doc, '#f6f7fb'); D(doc, '#e3e6ee'); doc.setLineWidth(0.2); doc.roundedRect(ML, c.y, CW, h, 2, 2, 'FD');
                var yy = c.y + 4.6;
                T(doc, AC); doc.setFont(undefined, 'bold'); doc.setFontSize(9); doc.text(pt(it.t), ML + 5, yy); yy += 5;
                if (it.tag) { F(doc, it.tagCor || AC2); doc.roundedRect(ML + 5, yy - 3.4, Math.max(22, pt(it.tag).length * 1.9 + 6), 4.6, 1.6, 1.6, 'F'); T(doc, '#ffffff'); doc.setFontSize(7); doc.text(pt(it.tag), ML + 8, yy); yy += 5; }
                T(doc, '#333333'); doc.setFont(undefined, 'normal'); doc.setFontSize(8.8); doc.text(ln, ML + 5, yy);
                c.y += h + 3;
            });
            return;
        }
        if (b.t === 'tabela') {
            c.need(b.minAltura || 30); if (b.titulo) secao(c, b.titulo);
            var xs = [], xa = ML; b.cols.forEach(function (cl) { xs.push(xa); xa += cl.w; });
            F(doc, AC); doc.rect(ML, c.y, CW, 7, 'F'); T(doc, '#ffffff'); doc.setFont(undefined, 'bold'); doc.setFontSize(7.4);
            b.cols.forEach(function (cl, ix) { if (cl.al === 'l') doc.text(pt(cl.h), xs[ix] + 2, c.y + 4.7); else doc.text(pt(cl.h), xs[ix] + cl.w / 2, c.y + 4.7, {align: 'center'}); });
            c.y += 7; var zebra = 0;
            b.linhas.forEach(function (ln) {
                if (ln.grupo != null) { c.need(14); F(doc, '#eceff1'); doc.rect(ML, c.y, CW, 5.6, 'F'); T(doc, '#37474f'); doc.setFont(undefined, 'bold'); doc.setFontSize(7.6); doc.text(pt(String(ln.grupo).toUpperCase()), ML + 2, c.y + 4); c.y += 5.6; zebra = 0; return; }
                doc.setFont(undefined, 'normal'); doc.setFontSize(7.4);
                var cel = ln.c.map(function (tx, ix) { return doc.splitTextToSize(pt(tx), b.cols[ix].w - 3); });
                var mx = 1; cel.forEach(function (a) { if (a.length > mx) mx = a.length; });
                var rh = Math.max(5.4, mx * 3.3 + 2.4);
                c.need(rh);
                if (zebra++ % 2 === 0) { F(doc, '#f6f7fb'); doc.rect(ML, c.y, CW, rh, 'F'); }
                cel.forEach(function (a, ix) {
                    T(doc, ix === 0 ? '#000000' : '#333333'); doc.setFont(undefined, ix === 0 ? 'bold' : 'normal');
                    if (b.cols[ix].al === 'l') doc.text(a, xs[ix] + 2, c.y + 3.5); else doc.text(a, xs[ix] + b.cols[ix].w / 2, c.y + (a.length > 1 ? 3.5 : rh / 2 + 1), {align: 'center'});
                });
                c.y += rh;
            });
            c.y += 6; return;
        }
        if (b.t === 'regua') {
            if (b.titulo) { c.need(44); secao(c, b.titulo); }
            var xr = ML + 2, wr = CW - 4, NSEG = 80, swr = wr / NSEG;
            var STOPS = [[0, [67, 160, 71]], [25, [67, 160, 71]], [41, [253, 216, 53]], [58, [251, 140, 0]], [75, [229, 57, 53]], [100, [229, 57, 53]]];
            var corRegua = function (p) {
                for (var k = 1; k < STOPS.length; k++) {
                    if (p <= STOPS[k][0]) {
                        var a = STOPS[k - 1], bb = STOPS[k], t = (p - a[0]) / ((bb[0] - a[0]) || 1);
                        return [0, 1, 2].map(function (j) { return Math.round(a[1][j] + (bb[1][j] - a[1][j]) * t); });
                    }
                }
                return STOPS[STOPS.length - 1][1];
            };
            b.itens.forEach(function (it) {
                c.need(21);
                T(doc, '#222222'); doc.setFont(undefined, 'bold'); doc.setFontSize(8.6); doc.text(pt(it.rot + ': ' + it.txt), xr, c.y + 3.6);
                var tg = pt(it.faixa), tw = Math.max(22, tg.length * 1.75 + 6);
                F(doc, it.cor); doc.roundedRect(xr + wr - tw, c.y, tw, 5, 1.6, 1.6, 'F');
                T(doc, '#ffffff'); doc.setFontSize(7); doc.text(tg, xr + wr - tw / 2, c.y + 3.5, {align: 'center'});
                var yr = c.y + 8, hr = 5, k2;
                for (k2 = 0; k2 < NSEG; k2++) { var col = corRegua((k2 + 0.5) / NSEG * 100); doc.setFillColor(col[0], col[1], col[2]); doc.rect(xr + k2 * swr, yr, swr + 0.15, hr, 'F'); }
                D(doc, '#37474f'); doc.setLineWidth(0.25);
                T(doc, '#555555'); doc.setFont(undefined, 'normal'); doc.setFontSize(6.4);
                [33, 50, 67].forEach(function (p) { var cx = xr + wr * p / 100; doc.line(cx, yr, cx, yr + hr); doc.text(p + '%', cx, yr + hr + 3.4, {align: 'center'}); });
                doc.text('0%', xr, yr + hr + 3.4); doc.text('100%', xr + wr, yr + hr + 3.4, {align: 'right'});
                var px = xr + wr * Math.max(0, Math.min(100, it.pct)) / 100;
                D(doc, '#000000'); doc.setLineWidth(1.0); doc.line(px, yr - 1.2, px, yr + hr + 1.2);
                F(doc, '#000000'); doc.triangle(px - 1.4, yr - 3.6, px + 1.4, yr - 3.6, px, yr - 1.0, 'F');
                c.y += 21;
            });
            if (b.nota) { doc.setFont(undefined, 'normal'); doc.setFontSize(7.2); var nl = doc.splitTextToSize(pt(b.nota), CW - 4); T(doc, '#666666'); doc.text(nl, ML + 2, c.y + 3); c.y += nl.length * 3.4 + 4; }
            c.y += 2; return;
        }
        if (b.t === 'aviso') {
            doc.setFont(undefined, 'normal'); doc.setFontSize(7.8);
            var avl = doc.splitTextToSize(pt(b.x), CW - 8), hv = avl.length * 3.8 + 8;
            c.need(hv + 2);
            F(doc, '#fff3e0'); doc.rect(ML, c.y, CW, hv, 'F'); F(doc, '#ff9800'); doc.rect(ML, c.y, 1.4, hv, 'F');
            T(doc, '#b45a00'); doc.setFont(undefined, 'bold'); doc.text('IMPORTANTE', ML + 4, c.y + 4.6);
            doc.setFont(undefined, 'normal'); doc.text(avl, ML + 4, c.y + 8.6);
            c.y += hv + 6; return;
        }
        if (b.t === 'refs') {
            c.need(40); secao(c, 'REFER\u00caNCIAS');
            T(doc, '#282828'); doc.setFont(undefined, 'normal'); doc.setFontSize(8.6);
            b.itens.forEach(function (rf) {
                var rl = doc.splitTextToSize(pt(rf), CW - 4);
                c.need(rl.length * 4.2 + 4); doc.text(rl, ML + 2, c.y + 3); c.y += rl.length * 4.2 + 4;
            });
        }
    }
    function pdf(r, info) {
        info = info || {};
        var doc = new window.jspdf.jsPDF(), c = new Ctx(doc);
        F(doc, AC); doc.rect(0, 0, 210, 35, 'F'); F(doc, AC2); doc.rect(0, 33, 210, 2, 'F');
        T(doc, '#ffffff'); doc.setFontSize(15); doc.setFont(undefined, 'bold'); doc.text(pt(cfg.nome + ' - RELAT\u00d3RIO'), 105, 14, {align: 'center'});
        doc.setFontSize(9); doc.setFont(undefined, 'normal');
        doc.text(pt(cfg.sub1 || ''), 105, 22, {align: 'center'}); doc.text(pt(cfg.sub2 || ''), 105, 28, {align: 'center'});
        var extra = cfg.dadosExtra ? cfg.dadosExtra(r, info) : [], hd = 20 + extra.length * 5, y = 41;
        F(doc, '#f8f9fa'); doc.rect(ML, y, CW, hd, 'F'); F(doc, AC); doc.rect(ML, y, 1.6, hd, 'F');
        T(doc, AC); doc.setFontSize(10); doc.setFont(undefined, 'bold'); doc.text(pt(cfg.dadosTitulo || 'DADOS DO PACIENTE'), 20, y + 6);
        T(doc, '#000000'); doc.setFontSize(9); doc.setFont(undefined, 'normal');
        doc.text(pt('Nome: ' + (info.nome || '') + '   |   Sexo: ' + (info.sexo || '')), 20, y + 12);
        doc.text(pt('Idade: ' + (info.idade || '') + '   |   Data: ' + dataBR(info.dataAval) + (info.idPaciente ? '   |   ID: ' + info.idPaciente : '')), 20, y + 17);
        extra.forEach(function (ln, ix) { doc.text(pt(ln), 20, y + 22 + ix * 5); });
        c.y = y + hd + 6;
        cfg.blocks(r).forEach(function (b) { pdfBloco(c, b); });
        if (cfg.refs && cfg.refs.length) pdfBloco(c, {t: 'refs', itens: cfg.refs});
        if (typeof info.extra === 'function') { try { info.extra(doc, c); } catch (eExtra) {} }
        var tot = doc.getNumberOfPages();
        for (var pg = 1; pg <= tot; pg++) {
            doc.setPage(pg); doc.setFillColor(80, 80, 80); doc.rect(0, 285, 210, 12, 'F');
            doc.setTextColor(200, 200, 200); doc.setFontSize(7); doc.setFont(undefined, 'normal');
            doc.text('SYM Online | ' + pt(cfg.nome) + ' | Gerado em ' + new Date().toLocaleString('pt-BR') + ' | Pag. ' + pg + '/' + tot, 105, 291, {align: 'center'});
        }
        var ts = new Date();
        var tsStr = ts.getFullYear() + String(ts.getMonth() + 1).padStart(2, '0') + String(ts.getDate()).padStart(2, '0') + String(ts.getHours()).padStart(2, '0') + String(ts.getMinutes()).padStart(2, '0');
        doc.save(pt(cfg.nome).replace(/\s+/g, '') + '_' + pt(info.nome || 'Paciente').replace(/\s+/g, '_') + '_' + tsStr + '.pdf');
    }
    function pdfPainel(d, rec, extra) {
        if (!d || !d.respostas) return false;
        var nm = String(d.escala || '').toUpperCase();
        if ((cfg.escalaPainel || [cfg.nome.toUpperCase()]).indexOf(nm) < 0) return false;
        var r;
        try { r = cfg.fromPainel(d); } catch (e) { return false; }
        if (!r) return false;
        pdf(r, {nome: d.paciente || '', sexo: d.sexo || '', idade: d.idade || '', idPaciente: d.idPaciente || '',
            dataAval: (rec && rec.date) ? new Date(rec.date).toLocaleDateString('pt-BR') : '', extra: extra});
        return true;
    }
    return {htmlTela: htmlTela, pdf: pdf, pdfPainel: pdfPainel};
}

// brief2 visual (Pais e Professores) - BRIEF-2 (Gioia, Isquith, Guy, Kenworthy, 2015), 63 itens, Nunca=1 / As vezes=2 / Frequentemente=3.
// CHAVE (itens por escala), validade (Infrequencia, Negatividade, Inconsistencia) e indices: relatorios interpretativos de exemplo da PAR
// (BRIEF2_Parent_PiC_Interpretive_Sample_Report.pdf e BRIEF2_Teacher_PiC_Interpretive_Sample_Report.pdf). Conferido: as somas dos indices dos exemplos batem.
// Escore T e percentil: conversao pelas tabelas do manual (Gioia, Isquith, Guy & Kenworthy, BRIEF2 Professional Manual, PAR, 2015),
// arquivos brief2-normas-pais.js (Apendice A) e brief2-normas-prof.js (Apendice B). Sem normas, sexo ou idade 5-18: so a pontuacao bruta.
// d.respostas: chaves 1..63 (numero do item) com 1-3. versaoEscala:2 (a chave antiga do site estava errada).
// IMPORTANTE: este arquivo e gerado 100% ASCII (acentos como \uXXXX).

var FORM = {"tipo":"pais","id":"brief2pais","nome":"BRIEF-2 Pais","escala":"BRIEF-2-PAIS","global":"SYM_BRIEF2P","formulario":"Formul\u00e1rio dos Pais","negCorte":6,"negElev":7,"negMuito":8,"negIndef":[],"incQuest":7,"incInconsist":11,"incIndef":[],"incFaixas":"Aceit\u00e1vel de 0 a 6, Question\u00e1vel de 7 a 10, Inconsistente de 11 a 16"};
var ITENS = ["\u00c9 inquieto, n\u00e3o para quieto.","Resiste ou tem dificuldade em aceitar outra forma de resolver um problema na escola, com amigos ou em tarefas.","Quando recebe tr\u00eas instru\u00e7\u00f5es, lembra apenas da primeira ou da \u00faltima.","N\u00e3o percebe como seu comportamento afeta ou incomoda os outros.","Apresenta trabalhos ou tarefas mal feitos, com descuido.","Tem explos\u00f5es de raiva ou acessos de f\u00faria.","N\u00e3o se organiza com anteced\u00eancia para os trabalhos escolares.","Tem dificuldade para encontrar objetos no quarto ou na carteira da escola.","N\u00e3o toma iniciativa por conta pr\u00f3pria.","Age sem pensar antes (\u00e9 impulsivo).","Tem dificuldade para se adaptar a novas situa\u00e7\u00f5es (como novas turmas, grupos ou amigos).","Tem pouco tempo de aten\u00e7\u00e3o.","N\u00e3o compreende bem seus pr\u00f3prios pontos fortes e fracos.","Tem explos\u00f5es por pequenos motivos.","Se prende aos detalhes e perde a no\u00e7\u00e3o do todo.","Perde o controle com mais facilidade do que outras crian\u00e7as.","Fica preso em um \u00fanico assunto ou atividade.","Esquece coisas simples, como o pr\u00f3prio nome.","Tem dificuldade para realizar tarefas que exigem mais de um passo.","N\u00e3o percebe quando suas atitudes incomodam os outros.","Sua produ\u00e7\u00e3o escrita \u00e9 desorganizada.","Reage de forma exagerada a acontecimentos pequenos.","Tem boas ideias, mas n\u00e3o consegue lev\u00e1-las at\u00e9 o fim.","Fala em momentos inadequados.","Tem dificuldade para terminar tarefas (como deveres de casa ou afazeres).","N\u00e3o percebe quando seu comportamento causa rea\u00e7\u00f5es negativas.","Reage com mais intensidade do que outras crian\u00e7as em certas situa\u00e7\u00f5es.","Esquece as coisas com facilidade, mesmo ap\u00f3s pouco tempo.","Comete erros por descuido ou falta de aten\u00e7\u00e3o.","Levanta-se em momentos inadequados.","Fica muito incomodado com situa\u00e7\u00f5es novas.","Tem dificuldade para manter a concentra\u00e7\u00e3o nas tarefas ou nos estudos.","Tem letra feia ou dif\u00edcil de entender.","O humor muda com frequ\u00eancia.","Tem boas ideias, mas n\u00e3o consegue coloc\u00e1-las no papel.","Tem dificuldade at\u00e9 para contar at\u00e9 tr\u00eas.","Deixa bagun\u00e7a que precisa ser arrumada por outras pessoas.","Precisa ser incentivado para come\u00e7ar uma tarefa, mesmo quando quer fazer.","Fica agitado ou 'fora de controle'.","Pensa muito sobre o mesmo t\u00f3pico/assunto.","Esquece o que estava fazendo.","N\u00e3o revisa o que fez para corrigir erros.","Suas explos\u00f5es de raiva ou choro s\u00e3o intensas, mas passam rapidamente.","Fica sobrecarregado com tarefas grandes.","Perde objetos com frequ\u00eancia (como lancheira, dinheiro do lanche, bilhetes da escola, li\u00e7\u00e3o de casa etc.).","Precisa da ajuda de um adulto para manter o foco.","Esquece de entregar o dever de casa, mesmo quando j\u00e1 fez.","Tem dificuldade para 'frear' suas a\u00e7\u00f5es.","Resiste a mudan\u00e7as de rotina, alimenta\u00e7\u00e3o, lugares, etc.","Tem dificuldade para come\u00e7ar tarefas ou deveres de casa.","Seu humor muda facilmente dependendo da situa\u00e7\u00e3o.","Subestima o tempo necess\u00e1rio para terminar tarefas.","N\u00e3o leva para casa o que precisa (li\u00e7\u00e3o de casa, bilhetes, materiais etc.).","N\u00e3o consegue encontrar a porta da frente de casa (desorienta\u00e7\u00e3o).","N\u00e3o toma iniciativa.","Fica chateado com facilidade.","Deixa para come\u00e7ar as tarefas na \u00faltima hora.","Tem dificuldade para mudar de uma atividade para outra.","Tem dificuldade em colocar em pr\u00e1tica as a\u00e7\u00f5es para alcan\u00e7ar metas (como juntar dinheiro, estudar para nota boa, etc.).","Fica desorganizado com mudan\u00e7as de professor ou turma.","Tem dificuldade para organizar atividades com amigos.","Fica bobo ou age de forma muito infantil em momentos inadequados.","Vai deixando seus pertences espalhados por onde passa."];
var CHAVE = {"Inhibit":[1,10,16,24,30,39,48,62],"SelfMonitor":[4,13,20,26],"Shift":[2,11,17,31,40,49,58,60],"EmotionalControl":[6,14,22,27,34,43,51,56],"Initiate":[9,38,50,55,61],"WorkingMemory":[3,12,19,25,28,32,41,46],"PlanOrganize":[7,15,23,35,44,52,57,59],"TaskMonitor":[5,21,29,33,42],"OrgMaterials":[8,37,45,47,53,63]};
var NEG = [14,28,30,34,39,41,58,60];
var INF = [18,36,54];
var PARES = [[5,21],[9,55],[10,48],[17,40],[20,26],[22,56],[25,50],[37,63]];

var RESP = ['Nunca', '\u00c0s vezes', 'Frequentemente'];
var ESC = [
    {k: 'Inhibit', nome: 'Inibi\u00e7\u00e3o', idx: 'IRC', desc: 'Controle de impulsos: conseguir parar o pr\u00f3prio comportamento na hora certa e resistir a agir sem pensar.'},
    {k: 'SelfMonitor', nome: 'Automonitoramento', idx: 'IRC', desc: 'Perceber o efeito do pr\u00f3prio comportamento sobre os outros e em grupo.'},
    {k: 'Shift', nome: 'Flexibilidade', idx: 'IRE', desc: 'Mudar com facilidade de uma situa\u00e7\u00e3o, atividade ou jeito de resolver um problema para outro; aceitar mudan\u00e7as de rotina.'},
    {k: 'EmotionalControl', nome: 'Controle Emocional', idx: 'IRE', desc: 'Regular as rea\u00e7\u00f5es emocionais: explos\u00f5es, mudan\u00e7as de humor e rea\u00e7\u00f5es exageradas a pequenos eventos.'},
    {k: 'Initiate', nome: 'Iniciativa', idx: 'IRCog', desc: 'Come\u00e7ar uma tarefa ou atividade por conta pr\u00f3pria e ter ideias ou formas de resolver problemas.'},
    {k: 'WorkingMemory', nome: 'Mem\u00f3ria Operacional', idx: 'IRCog', desc: 'Manter informa\u00e7\u00f5es na mente enquanto se faz algo: lembrar instru\u00e7\u00f5es, seguir tarefas com v\u00e1rios passos e sustentar a aten\u00e7\u00e3o.'},
    {k: 'PlanOrganize', nome: 'Planejamento/Organiza\u00e7\u00e3o', idx: 'IRCog', desc: 'Organizar as tarefas de agora e as futuras, com ordem, anteced\u00eancia e vis\u00e3o do conjunto.'},
    {k: 'TaskMonitor', nome: 'Monitoramento da Tarefa', idx: 'IRCog', desc: 'Conferir o pr\u00f3prio trabalho, perceber erros e checar se o resultado est\u00e1 certo.'},
    {k: 'OrgMaterials', nome: 'Organiza\u00e7\u00e3o de Materiais', idx: 'IRCog', desc: 'Ordem nos objetos e espa\u00e7os: materiais escolares, quarto, pertences.'}
];
var IDX = {
    IRC: {nome: 'IRC - \u00cdndice de Regula\u00e7\u00e3o Comportamental', cur: 'IRC', cor: '#00796b', esc: ['Inhibit', 'SelfMonitor']},
    IRE: {nome: 'IRE - \u00cdndice de Regula\u00e7\u00e3o Emocional', cur: 'IRE', cor: '#ef6c00', esc: ['Shift', 'EmotionalControl']},
    IRCog: {nome: 'IRCog - \u00cdndice de Regula\u00e7\u00e3o Cognitiva', cur: 'IRCog', cor: '#6a1b9a', esc: ['Initiate', 'WorkingMemory', 'PlanOrganize', 'TaskMonitor', 'OrgMaterials']}
};
var COR = '#4527a0';
var REFS = [
    'GIOIA, G. A.; ISQUITH, P. K.; GUY, S. C.; KENWORTHY, L. Behavior Rating Inventory of Executive Function, Second Edition (BRIEF2). Lutz, FL: PAR, 2015.',
    'GIOIA, G. A.; ISQUITH, P. K.; GUY, S. C.; KENWORTHY, L. BRIEF2: Behavior Rating Inventory of Executive Function, Second Edition. Professional Manual. Lutz, FL: PAR, 2015. (tabelas de normas dos Ap\u00eandices ' + (FORM.tipo === 'pais' ? 'A' : 'B') + ' e E).',
    'PAR. BRIEF2 ' + (FORM.tipo === 'pais' ? 'Parent' : 'Teacher') + ' Form: Interpretive Report (relat\u00f3rio de exemplo). Lutz, FL: PAR, 2015. Dispon\u00edvel em: https://www.acer.org/files/BRIEF2_' + (FORM.tipo === 'pais' ? 'Parent' : 'Teacher') + '_PiC_Interpretive_Sample_Report.pdf.'
];
var AVISO = 'O BRIEF-2 descreve como o informante (' + (FORM.tipo === 'pais' ? 'pai, m\u00e3e ou cuidador' : 'professor') + ') v\u00ea as fun\u00e7\u00f5es executivas da crian\u00e7a ou do adolescente no dia a dia. Este relat\u00f3rio mostra a pontua\u00e7\u00e3o bruta e uma faixa de rastreio pela frequ\u00eancia dos itens marcados "frequentemente", por analogia \u00e0 regra de 6 de 9 sintomas do DSM-5-TR. Quando h\u00e1 sexo e idade de 5 a 18 anos, converte a pontua\u00e7\u00e3o bruta em escore T e percentil pelas tabelas do manual americano (Gioia, Isquith, Guy e Kenworthy, BRIEF2 Professional Manual, PAR, 2015); a faixa por T \u00e9 apenas descritiva, conforme os relat\u00f3rios interpretativos de exemplo da PAR (60 a 64 levemente elevado, 65 a 69 potencialmente clinicamente elevado, 70 ou mais clinicamente elevado). Os cortes das escalas de validade (Negatividade e Inconsist\u00eancia) foram inferidos dos percentis do Ap\u00eandice D do manual e n\u00e3o foram confirmados em texto oficial. N\u00e3o h\u00e1 normas brasileiras publicadas confirmadas. A tradu\u00e7\u00e3o dos itens para o portugu\u00eas n\u00e3o \u00e9 uma vers\u00e3o oficial confirmada. Os indicadores de validade apenas ajudam a conferir o preenchimento. N\u00e3o \u00e9 diagn\u00f3stico e nenhum instrumento isolado descreve a crian\u00e7a por inteiro: o resultado deve ser interpretado por profissional qualificado, junto com a hist\u00f3ria, a observa\u00e7\u00e3o e outras fontes (' + (FORM.tipo === 'pais' ? 'escola, outros cuidadores' : 'pais, outros professores') + ').';

// --- Conversao bruto -> escore T e percentil (tabelas do manual: Apendice A = Pais, Apendice B = Professores) ---
// Sem tabela, sem valor impresso para o bruto, idade fora de 5-18 ou sexo nao informado: devolve null (nunca estima).
function faixaEtaria(anos) {
    if (anos === null || anos === undefined || isNaN(anos)) return null;
    if (anos >= 5 && anos <= 7) return '5-7';
    if (anos >= 8 && anos <= 10) return '8-10';
    if (anos >= 11 && anos <= 13) return '11-13';
    if (anos >= 14 && anos <= 18) return '14-18';
    return null;
}
function sexoChave(s) {
    var x = String(s === null || s === undefined ? '' : s).replace(/^\s+|\s+$/g, '').toLowerCase();
    if (x === 'masculino' || x === 'm') return 'M';
    if (x === 'feminino' || x === 'f') return 'F';
    return null;
}
function anosDe(txt) {
    var m = /^\s*(\d+)\s*anos?/i.exec(String(txt === null || txt === undefined ? '' : txt));
    return m ? parseInt(m[1], 10) : null;
}
function normasDoForm() { return FORM.tipo === 'pais' ? window.BRIEF2_NORMAS_P : window.BRIEF2_NORMAS_T; }
// Classificacao DESCRITIVA pelos limiares 60, 65 e 70, conforme os relatorios interpretativos de exemplo da PAR (60-64 levemente elevado, 65-69 potencialmente clinicamente elevado, >=70 clinicamente elevado). Cortes de validade: inferidos dos percentis do Apendice D, nao confirmados em texto oficial.
function classifT(t) {
    var m = /^\s*([<>]?)\s*(\d+(?:\.\d+)?)\s*$/.exec(String(t));
    if (!m) return '';
    var n = parseFloat(m[2]);
    if (m[1] === '>') n += 0.5;
    if (m[1] === '<') n -= 0.5;
    if (n < 60) return 'dentro do esperado';
    if (n < 65) return 'levemente elevado';
    if (n < 70) return 'potencialmente clinicamente elevado';
    return 'clinicamente elevado';
}
// tipo: 'esc' (escala), 'idx' (IRC/IRE/IRCog) ou 'gec' (geral, chave ignorada)
function converter(tipo, chave, bruto, sexo, anos) {
    var N = normasDoForm();
    if (!N || !N.tabelas) return null;
    var fx = faixaEtaria(anos), sx = sexoChave(sexo);
    if (!fx || !sx) return null;
    var tb = N.tabelas[sx] && N.tabelas[sx][fx];
    if (!tb || !tb[tipo]) return null;
    var tab = tipo === 'gec' ? tb.gec : tb[tipo][chave];
    var par = tab ? tab[bruto] : null;
    if (!par) return null;
    return {t: par[0], pct: par[1], faixa: classifT(par[0])};
}
function converterTudo(r, ctx) {
    var t = {ok: false, esc: {}, idx: {}, ig: null, motivo: '', faltam: []};
    var N = normasDoForm(), sx = sexoChave(ctx.sexo), anos = anosDe(ctx.idade), fx = faixaEtaria(anos);
    var pre = 'Convers\u00e3o para escore T e percentil n\u00e3o calculada: ';
    if (!N || !N.tabelas) t.motivo = pre + 'as tabelas de normas n\u00e3o foram carregadas.';
    else if (!sx) t.motivo = pre + 'sexo n\u00e3o informado como Masculino ou Feminino.';
    else if (anos === null) t.motivo = pre + 'idade n\u00e3o informada.';
    else if (!fx) t.motivo = pre + 'as tabelas do manual cobrem de 5 a 18 anos (idade informada: ' + anos + ' anos).';
    if (t.motivo) { t.motivo += ' Fica apenas a pontua\u00e7\u00e3o bruta.'; return t; }
    ESC.forEach(function (e) { var c = converter('esc', e.k, r.esc[e.k].soma, sx, anos); t.esc[e.k] = c; if (!c) t.faltam.push(e.nome); });
    Object.keys(IDX).forEach(function (k) { var c = converter('idx', k, r.idx[k].soma, sx, anos); t.idx[k] = c; if (!c) t.faltam.push(k); });
    t.ig = converter('gec', '', r.ig.soma, sx, anos);
    if (!t.ig) t.faltam.push('IGFE');
    t.ok = true; t.faixa = fx; t.sexo = sx; t.anos = anos;
    if (t.faltam.length) t.motivo = 'A tabela do manual n\u00e3o traz valor impresso (ou ele n\u00e3o foi transcrito) para: ' + t.faltam.join(', ') + '. Nesses casos fica s\u00f3 a pontua\u00e7\u00e3o bruta, sem estimativa.';
    return t;
}
function tcard(c) { return c ? ' | T ' + c.t : ''; }

function fmt(n) { return String(n); }
// Faixas por FREQUENCIA: proporcao de itens marcados "Frequentemente" (3). Limiar vermelho = 6 de 9 do DSM-5-TR (2/3).
// Comparacao feita com inteiros (sem arredondar): 1/3, 1/2 e 2/3 dos itens da escala.
var BANDAS = [
    {rot: 'Sem indicativo', cor: '#2e7d32'},
    {rot: 'Leve', cor: '#f9a825'},
    {rot: 'Moderado', cor: '#ef6c00'},
    {rot: 'Elevado (limiar DSM)', cor: '#c62828'}
];
function faixaFreq(freq, n) {
    var i = (freq * 3 < n) ? 0 : (freq * 2 < n) ? 1 : (freq * 3 < n * 2) ? 2 : 3;
    return {i: i, p: n ? freq / n * 100 : 0, rot: BANDAS[i].rot, cor: BANDAS[i].cor};
}
function txtFreq(s) { var f = faixaFreq(s.freq, s.n); return s.freq + ' de ' + s.n + ' itens "Frequentemente" (' + Math.round(f.p) + '%)'; }
function classifNeg(n) {
    if (FORM.negIndef.indexOf(n) >= 0) return {cod: 'indefinido', rot: 'Limite (faixa n\u00e3o confirmada)'};
    if (n >= FORM.negMuito) return {cod: 'muito elevado', rot: 'Muito elevado'};
    if (n >= FORM.negElev) return {cod: 'elevado', rot: 'Elevado'};
    return {cod: 'aceitavel', rot: 'Aceit\u00e1vel'};
}
function classifInc(n) {
    if (FORM.incIndef.indexOf(n) >= 0) return {cod: 'indefinido', rot: 'Faixa n\u00e3o confirmada (' + (n < FORM.incQuest ? 'Aceit\u00e1vel ou Question\u00e1vel' : 'Question\u00e1vel ou Inconsistente') + ')'};
    if (n >= FORM.incInconsist) return {cod: 'inconsistente', rot: 'Inconsistente'};
    if (n >= FORM.incQuest) return {cod: 'questionavel', rot: 'Question\u00e1vel'};
    return {cod: 'aceitavel', rot: 'Aceit\u00e1vel'};
}
function calcular(resp, ctx) {
    if (!resp) throw new Error('BRIEF-2: respostas incompletas');
    var r = {v: {}, esc: {}, idx: {}, ctx: ctx || {}}, i;
    for (i = 1; i <= ITENS.length; i++) {
        var x = parseInt(resp[i], 10);
        if (!(x >= 1 && x <= 3)) throw new Error('BRIEF-2: resposta invalida no item ' + i);
        r.v[i] = x;
    }
    var tot = 0, totMax = 0, totMin = 0, totF = 0;
    ESC.forEach(function (e) {
        var s = 0, its = CHAVE[e.k];
        var fe = 0;
        its.forEach(function (n) { s += r.v[n]; if (r.v[n] === 3) fe++; });
        r.esc[e.k] = {soma: s, n: its.length, min: its.length, max: its.length * 3, freq: fe};
        totF += fe;
        tot += s; totMin += its.length; totMax += its.length * 3;
    });
    Object.keys(IDX).forEach(function (k) {
        var s = 0, mn = 0, mx = 0, fi = 0;
        IDX[k].esc.forEach(function (c) { s += r.esc[c].soma; mn += r.esc[c].min; mx += r.esc[c].max; fi += r.esc[c].freq; });
        r.idx[k] = {soma: s, min: mn, max: mx, n: mn, freq: fi};
    });
    r.ig = {soma: tot, min: totMin, max: totMax, n: totMin, freq: totF};
    var inf = 0, neg = 0, dif = 0;
    INF.forEach(function (n) { if (r.v[n] >= 2) inf++; });
    NEG.forEach(function (n) { if (r.v[n] === 3) neg++; });
    r.pares = PARES.map(function (p) { var d = Math.abs(r.v[p[0]] - r.v[p[1]]); dif += d; return {a: p[0], b: p[1], d: d}; });
    var cn = classifNeg(neg), ci = classifInc(dif);
    r.val = {inf: inf, neg: neg, inc: dif, negCorte: FORM.negCorte, negAtinge: cn.cod !== 'aceitavel', negClasse: cn.cod, negRotulo: cn.rot, incClasse: ci.cod, incRotulo: ci.rot};
    try { r.t = converterTudo(r, r.ctx); } catch (eT) { r.t = {ok: false, esc: {}, idx: {}, ig: null, faltam: [], motivo: 'Convers\u00e3o para escore T e percentil n\u00e3o calculada. Fica apenas a pontua\u00e7\u00e3o bruta.'}; }
    return r;
}
function escore(r) { return r.ig.soma; }
function classifGeral(r) { return faixaFreq(r.ig.freq, r.ig.n).rot + ' - ' + txtFreq(r.ig) + '; pontua\u00e7\u00e3o bruta ' + r.ig.soma + ' (de ' + r.ig.min + ' a ' + r.ig.max + ')'; }
function dadosPainel(r) {
    var o = {}, tt = r.t || {esc: {}, idx: {}, ig: null};
    var juntaT = function (obj, c) { if (c) { obj.t = c.t; obj.percentil = c.pct; obj.classificacao += ' | T=' + c.t + ' (' + c.faixa + ')'; } return obj; };
    ESC.forEach(function (e) { var s = r.esc[e.k]; o[e.nome] = juntaT({pontuacao: s.soma, max: s.max, media: Math.round(s.soma / s.n * 100) / 100, classificacao: faixaFreq(s.freq, s.n).rot + ' - ' + txtFreq(s) + ' (' + e.idx + ')'}, tt.esc[e.k]); });
    Object.keys(IDX).forEach(function (k) { var s = r.idx[k]; o[k] = juntaT({pontuacao: s.soma, max: s.max, classificacao: faixaFreq(s.freq, s.n).rot + ' - ' + txtFreq(s)}, tt.idx[k]); });
    o.IGFE = juntaT({pontuacao: r.ig.soma, max: r.ig.max, classificacao: faixaFreq(r.ig.freq, r.ig.n).rot + ' - ' + txtFreq(r.ig)}, tt.ig);
    return o;
}
function respostasObj(r) { var o = {}, i; for (i = 1; i <= ITENS.length; i++) o[i] = r.v[i]; return o; }
function pct(s) { return (s.soma - s.min) / (s.max - s.min) * 100; }
function blocks(r) {
    var b = [], V = r.val, c = r.ctx || {};
    b.push({t: 'hero', fundo: '#ede7f6', borda: COR, cor: '#311b92', titulo: 'Pontua\u00e7\u00e3o bruta total: ' + r.ig.soma + ' (de ' + r.ig.min + ' a ' + r.ig.max + ')', sub: 'Soma dos 60 itens das nove escalas. A leitura por faixas (r\u00e9gua do verde ao vermelho) usa a frequ\u00eancia dos itens marcados "frequentemente".'});
    b.push({t: 'cards', itens: [
        {rot: 'GERAL (IGFE)', valor: String(r.ig.soma), de: 'de ' + r.ig.min + ' a ' + r.ig.max + tcard(r.t.ig), cor: COR},
        {rot: 'IRC', valor: String(r.idx.IRC.soma), de: 'de ' + r.idx.IRC.min + ' a ' + r.idx.IRC.max + tcard(r.t.idx.IRC), cor: IDX.IRC.cor},
        {rot: 'IRE', valor: String(r.idx.IRE.soma), de: 'de ' + r.idx.IRE.min + ' a ' + r.idx.IRE.max + tcard(r.t.idx.IRE), cor: IDX.IRE.cor},
        {rot: 'IRCog', valor: String(r.idx.IRCog.soma), de: 'de ' + r.idx.IRCog.min + ' a ' + r.idx.IRCog.max + tcard(r.t.idx.IRCog), cor: IDX.IRCog.cor}
    ]});
    var quem = [];
    if (c.informante) quem.push('Informante: ' + c.informante);
    if (c.convivio) quem.push('Conv\u00edvio com a crian\u00e7a: ' + c.convivio);
    b.push({t: 'textos', titulo: 'Como ler este resultado', itens: [
        {t: 'O que o BRIEF-2 mede', x: 'Como ' + (FORM.tipo === 'pais' ? 'quem cuida da crian\u00e7a' : 'o professor') + ' observa, nos \u00faltimos 6 meses, comportamentos ligados \u00e0s fun\u00e7\u00f5es executivas: controle de impulsos, flexibilidade, emo\u00e7\u00f5es, iniciativa, mem\u00f3ria de trabalho, planejamento, confer\u00eancia do trabalho e organiza\u00e7\u00e3o de materiais.'},
        {t: 'Como a pontua\u00e7\u00e3o \u00e9 feita', x: 'Cada item vale 1 (nunca \u00e9 um problema), 2 (\u00e0s vezes) ou 3 (frequentemente \u00e9 um problema). Quanto maior a soma, mais o informante relata problemas naquela \u00e1rea. S\u00e3o 60 itens em nove escalas, agrupadas em tr\u00eas \u00edndices: Regula\u00e7\u00e3o Comportamental (IRC: Inibi\u00e7\u00e3o e Automonitoramento), Regula\u00e7\u00e3o Emocional (IRE: Flexibilidade e Controle Emocional) e Regula\u00e7\u00e3o Cognitiva (IRCog: as outras cinco escalas). A soma dos tr\u00eas \u00e9 o \u00edndice geral (IGFE). Os itens 18, 36 e 54 n\u00e3o entram na soma: servem s\u00f3 como checagem.'},
        {t: 'Como a faixa \u00e9 definida', x: 'Conta-se a propor\u00e7\u00e3o de itens marcados como "frequentemente" em cada escala, \u00edndice e no geral. No DSM-5-TR, o crit\u00e9rio de frequ\u00eancia (sintomas presentes "com frequ\u00eancia" por pelo menos 6 meses) exige 6 de 9 sintomas em crian\u00e7as e adolescentes at\u00e9 16 anos, ou seja, cerca de 67%. Esse \u00e9 o limite da faixa vermelha. Abaixo de 33%: sem indicativo (verde). De 33% a menos de 50%: leve (amarelo). De 50% a menos de 67%: moderado (laranja). A partir de 67%: elevado (vermelho). Os cortes de 33% e 50% s\u00e3o divis\u00f5es do caminho at\u00e9 esse limite, escolha deste site: o DSM n\u00e3o define leve e moderado por n\u00famero de itens, e sim pelo preju\u00edzo na vida da crian\u00e7a, que s\u00f3 o profissional avalia.'},
        {t: 'O que este resultado n\u00e3o diz', x: 'N\u00e3o \u00e9 diagn\u00f3stico de nenhuma condi\u00e7\u00e3o . A faixa por frequ\u00eancia n\u00e3o compara a crian\u00e7a com as da mesma idade (isso s\u00f3 \u00e9 feito pelo escore T, quando dispon\u00edvel). Ela \u00e9 um rastreio por analogia \u00e0 regra de frequ\u00eancia do DSM-5-TR: os itens do BRIEF-2 medem fun\u00e7\u00f5es executivas e n\u00e3o s\u00e3o sintomas do DSM, ent\u00e3o a faixa n\u00e3o indica gravidade nem fecha diagn\u00f3stico. \u00c9 a vis\u00e3o de uma pessoa, e deve ser comparada com a de outros informantes e com a observa\u00e7\u00e3o direta.'}
    ].concat(quem.length ? [{t: 'Quem respondeu', x: quem.join(' | ')}] : [])});
    b.push({t: 'barras', titulo: 'Pontua\u00e7\u00e3o bruta por escala', nota: 'Cada barra vai do m\u00ednimo ao m\u00e1ximo poss\u00edvel. Cores: verde = IRC, laranja = IRE, roxo = IRCog.', itens: ESC.map(function (e) {
        var s = r.esc[e.k];
        return {rot: e.nome + ' (' + s.n + ' itens)', txt: s.soma + ' de ' + s.max + ' pontos (m\u00ednimo ' + s.min + ')', pct: pct(s), cor: IDX[e.idx].cor};
    })});
    var tt = r.t || {ok: false, esc: {}, idx: {}, ig: null, motivo: ''};
    if (tt.ok) {
        var linT = [];
        var addT = function (nome, bruto, c) { linT.push({c: [nome, String(bruto), c ? String(c.t) : '-', c ? String(c.pct) : '-', c ? c.faixa : '-']}); };
        ESC.forEach(function (e) { addT(e.nome, r.esc[e.k].soma, tt.esc[e.k]); });
        Object.keys(IDX).forEach(function (k) { addT(k, r.idx[k].soma, tt.idx[k]); });
        addT('Geral (IGFE)', r.ig.soma, tt.ig);
        b.push({t: 'tabela', titulo: 'Escore T e percentil (tabelas do manual)', minAltura: 60, cols: [{h: 'Escala / \u00edndice', w: 62, al: 'l'}, {h: 'Bruto', w: 18, al: 'c'}, {h: 'T', w: 18, al: 'c'}, {h: 'Percentil', w: 24, al: 'c'}, {h: 'Faixa de T (descritiva)', w: 58, al: 'c'}], linhas: linT});
        b.push({t: 'aviso', x: 'Escore T e percentil obtidos pelas tabelas do manual americano (Gioia, Isquith, Guy e Kenworthy, BRIEF2 Professional Manual, PAR, 2015), para ' + (tt.sexo === 'M' ? 'meninos' : 'meninas') + ' de ' + tt.faixa + ' anos. A faixa de T \u00e9 apenas descritiva, pelos limiares 60, 65 e 70 do Ap\u00eandice E; o texto do manual que define essas faixas n\u00e3o est\u00e1 dispon\u00edvel aqui. N\u00e3o h\u00e1 normas brasileiras.' + (tt.motivo ? ' ' + tt.motivo : '')});
    } else if (tt.motivo) {
        b.push({t: 'aviso', x: tt.motivo});
    }
    var itemRegua = function (rot, s) { var f = faixaFreq(s.freq, s.n); return {rot: rot, txt: txtFreq(s), pct: f.p, faixa: f.rot, cor: f.cor}; };
    var notaRegua = 'O marcador preto mostra a propor\u00e7\u00e3o de itens marcados "frequentemente". As linhas em 33%, 50% e 67% separam as faixas; 67% equivale a 6 de 9 sintomas, regra do DSM-5-TR para crian\u00e7as. \u00c9 um rastreio, n\u00e3o um diagn\u00f3stico.';
    b.push({t: 'regua', titulo: 'R\u00e9gua de frequ\u00eancia: geral e \u00edndices', nota: notaRegua, itens: [itemRegua('Geral (IGFE)', r.ig), itemRegua('IRC - Regula\u00e7\u00e3o Comportamental', r.idx.IRC), itemRegua('IRE - Regula\u00e7\u00e3o Emocional', r.idx.IRE), itemRegua('IRCog - Regula\u00e7\u00e3o Cognitiva', r.idx.IRCog)]});
    b.push({t: 'regua', titulo: 'R\u00e9gua de frequ\u00eancia: cada escala', itens: ESC.map(function (e) { return itemRegua(e.nome, r.esc[e.k]); })});
    b.push({t: 'textos', titulo: 'O que cada escala mostra', itens: ESC.map(function (e) {
        return {t: e.nome + ' - itens ' + CHAVE[e.k].join(', '), x: e.desc};
    })});
    var cNeg = 'Classifica\u00e7\u00e3o: ' + V.negRotulo + '. ' + (V.negClasse === 'aceitavel' ? '' : 'O informante marcou muitos comportamentos no n\u00edvel m\u00e1ximo, e a vis\u00e3o pode estar mais negativa do que o usual. Vale conferir com outras fontes. ') + 'Os nomes das faixas (Aceit\u00e1vel, Elevado, Muito elevado) v\u00eam do BRIEF original e os cortes (Aceit\u00e1vel at\u00e9 ' + (FORM.negElev - 1) + (FORM.negIndef.length ? ', com o valor ' + FORM.negIndef.join(' e ') + ' sem faixa confirmada' : '') + ') foram inferidos dos percentis do Ap\u00eandice D do manual; n\u00e3o foram confirmados em texto oficial.';
    var cInf = V.inf >= 1 ? 'Em menos de 1% da amostra de padroniza\u00e7\u00e3o o escore foi 1 ou mais. Vale conferir se as perguntas foram entendidas e se o preenchimento foi atento. A editora n\u00e3o publica o nome da faixa; o site apenas alerta.' : 'Nenhum dos tr\u00eas itens raros foi marcado como "\u00e0s vezes" ou "frequentemente": \u00e9 o esperado.';
    var parTxt = r.pares.map(function (p) { return p.a + 'x' + p.b + ': ' + (r.v[p.a] === r.v[p.b] ? 'iguais' : 'diferen\u00e7a ' + p.d); }).join('; ');
    b.push({t: 'textos', titulo: 'Confer\u00eancia do preenchimento (validade)', itens: [
        {t: 'Infrequ\u00eancia - escore ' + V.inf + ' (itens ' + INF.join(', ') + ')', x: 'Mede se foram marcados como "\u00e0s vezes" ou "frequentemente" comportamentos rar\u00edssimos (' + ITENS[INF[0] - 1].replace(/\.$/, '') + '; ' + ITENS[INF[1] - 1].replace(/\.$/, '') + '; ' + ITENS[INF[2] - 1].replace(/\.$/, '') + '). ' + cInf},
        {t: 'Negatividade - escore ' + V.neg + ' de ' + NEG.length + ' (itens ' + NEG.join(', ') + ')', x: 'Conta quantos desses itens foram marcados como "frequentemente". Em menos de 3% das pessoas da amostra cl\u00ednica o escore foi ' + V.negCorte + ' ou mais. ' + cNeg},
        {t: 'Inconsist\u00eancia - soma das diferen\u00e7as ' + V.inc + ' (m\u00e1ximo ' + (PARES.length * 2) + ')', x: 'S\u00e3o ' + PARES.length + ' pares de itens com significado muito parecido; para cada par se calcula a diferen\u00e7a entre as duas respostas (de 0 a 2) e somam-se as diferen\u00e7as. Quanto maior a soma, mais as respostas se contradisseram. Pares: ' + parTxt + '. Classifica\u00e7\u00e3o: ' + V.incRotulo + '. Faixas usadas: ' + FORM.incFaixas + '. Os nomes das faixas (Aceit\u00e1vel, Question\u00e1vel, Inconsistente) constam nos relat\u00f3rios da PAR; os cortes foram inferidos dos percentis do Ap\u00eandice D do manual e de planilha de apoio, n\u00e3o foram confirmados em texto oficial.'}
    ]});
    var nomeDe = {};
    ESC.forEach(function (e) { CHAVE[e.k].forEach(function (n) { nomeDe[n] = e.nome; }); });
    INF.forEach(function (n) { nomeDe[n] = 'Infrequ\u00eancia'; });
    var linhas = ITENS.map(function (t, i) { var n = i + 1; return {c: [String(n), nomeDe[n], t, RESP[r.v[n] - 1], INF.indexOf(n) >= 0 ? '-' : String(r.v[n])]}; });
    b.push({t: 'tabela', titulo: 'Respostas', minAltura: 110, cols: [{h: '#', w: 6, al: 'c'}, {h: 'Escala', w: 34, al: 'c'}, {h: 'Afirma\u00e7\u00e3o', w: 96, al: 'l'}, {h: 'Resposta', w: 28, al: 'c'}, {h: 'Pontos', w: 16, al: 'c'}], linhas: linhas});
    b.push({t: 'aviso', x: AVISO});
    return b;
}
function fromPainel(d) {
    try {
        if (d.versaoEscala !== 2) return null;
        return calcular(d.respostas, {informante: d.informante || '', convivio: d.convivio || '', sexo: d.sexo || '', idade: d.idade || ''});
    } catch (e) { return null; }
}
var base = symMake({
    id: FORM.id, nome: FORM.nome, cor: COR, cor2: '#311b92', escalaPainel: [FORM.escala],
    sub1: 'Invent\u00e1rio de Avalia\u00e7\u00e3o Comportamental das Fun\u00e7\u00f5es Executivas - Segunda edi\u00e7\u00e3o (BRIEF-2) - ' + FORM.formulario + ' - 63 itens',
    sub2: 'Gioia, Isquith, Guy e Kenworthy (2015)',
    dadosExtra: function (r) { var o = []; if (r.ctx && r.ctx.informante) o.push('Informante: ' + r.ctx.informante); if (r.ctx && r.ctx.convivio) o.push('Conv\u00edvio: ' + r.ctx.convivio); return o; },
    blocks: blocks, refs: REFS, fromPainel: fromPainel
});
window[FORM.global] = {calcular: calcular, htmlTela: base.htmlTela, pdf: base.pdf, pdfPainel: base.pdfPainel, dadosPainel: dadosPainel, classifGeral: classifGeral, respostasObj: respostasObj, escore: escore, ITENS: ITENS, CHAVE: CHAVE, NEG: NEG, INF: INF, PARES: PARES, ESC: ESC, converter: converter, faixaEtaria: faixaEtaria, sexoChave: sexoChave, anosDe: anosDe, classifT: classifT};

})();

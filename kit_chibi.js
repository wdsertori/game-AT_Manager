/* =====================================================================
   personagens.js — kit de personagens chibi isométricos (SVG em código)
   Jogo "Conserta ou Gambiarra". JS puro de navegador, sem módulos.
   Expõe o objeto global CHIBI. Ver NOTAS.md para a API completa.
   Convenção: origem (0,0) = chão, entre os pés. Altura ~178 unidades.
   vira=1 → olha para baixo-esquerda (3/4); vira=-1 → espelhado.
   ===================================================================== */
(function (G) {
  'use strict';

  // ---------- cores e utilidades ----------
  var OL = '#3B2A20';            // contorno escuro (olhos, boca, detalhes)
  var SW = 1.5;                  // espessura base dos contornos (unidades)
  var TEAL = '#1F9E95', TEAL2 = '#16766f', LAR = '#F28C38', CREME = '#FFF3E0';
  var cacheCor = {};
  function rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function hx(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }
  function mix(a, b, k) {
    var key = a + b + k; if (cacheCor[key]) return cacheCor[key];
    var A = rgb(a), B = rgb(b);
    return (cacheCor[key] = '#' + hx(A[0] + (B[0] - A[0]) * k) + hx(A[1] + (B[1] - A[1]) * k) + hx(A[2] + (B[2] - A[2]) * k));
  }
  function esc(c, k) { return mix(c, '#2a1209', k); }   // escurece puxando para marrom quente
  function cla(c, k) { return mix(c, '#fff8ec', k); }   // clareia puxando para creme
  function r1(n) { return Math.round(n * 10) / 10; }
  var sin = Math.sin, cos = Math.cos, PI = Math.PI, RAD = PI / 180;

  // primitivas (contorno = tom escuro da própria cor → visual macio)
  function P(d, f, s, w, x) {
    return '<path d="' + d + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || SW) + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (x || '') + '/>';
  }
  function Ln(d, c, w, x) {
    return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>';
  }
  function E(cx, cy, rx, ry, f, s, w, x) {
    return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || SW) + '"' : '') + (x || '') + '/>';
  }
  function C(cx, cy, r, f, s, w, x) { return E(cx, cy, r, r, f, s, w, x); }
  function G_(tr, inner) { return '<g transform="' + tr + '">' + inner + '</g>'; }

  // ---------- defs (gradientes genéricos de volume; ids com prefixo chb-) ----------
  function defs() {
    var dk = '#2a1209';
    return '' +
      // volume lateral: luz à esquerda, sombra à direita (e versão invertida p/ personagem espelhado)
      '<linearGradient id="chb-v" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".58" stop-color="' + dk + '" stop-opacity="0"/><stop offset="1" stop-color="' + dk + '" stop-opacity=".36"/></linearGradient>' +
      '<linearGradient id="chb-vi" x1="1" y1="0" x2="0" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".58" stop-color="' + dk + '" stop-opacity="0"/><stop offset="1" stop-color="' + dk + '" stop-opacity=".36"/></linearGradient>' +
      // volume esférico (cabeça, boné, cabelo)
      '<radialGradient id="chb-c" cx=".33" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="' + dk + '" stop-opacity="0"/><stop offset="1" stop-color="' + dk + '" stop-opacity=".34"/></radialGradient>' +
      '<radialGradient id="chb-ci" cx=".67" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="' + dk + '" stop-opacity="0"/><stop offset="1" stop-color="' + dk + '" stop-opacity=".34"/></radialGradient>' +
      '<radialGradient id="chb-h" cx=".33" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="' + dk + '" stop-opacity="0"/><stop offset="1" stop-color="' + dk + '" stop-opacity=".3"/></radialGradient>' +
      '<radialGradient id="chb-hi" cx=".67" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="' + dk + '" stop-opacity="0"/><stop offset="1" stop-color="' + dk + '" stop-opacity=".3"/></radialGradient>' +
      // sombra de contato no chão
      '<radialGradient id="chb-sombra"><stop offset="0" stop-color="#3B2A20" stop-opacity=".42"/><stop offset=".55" stop-color="#3B2A20" stop-opacity=".2"/><stop offset="1" stop-color="#3B2A20" stop-opacity="0"/></radialGradient>' +
      // rubor de raiva (sobe do queixo)
      '<linearGradient id="chb-raiva" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E23B2E" stop-opacity=".55"/><stop offset="1" stop-color="#E23B2E" stop-opacity="0"/></linearGradient>';
  }

  // ---------- expressões ----------
  // olho: ponto (olho escuro fofo) | branco (arregalado) | arco (^^ feliz)
  // so: [deslocY, ângulo]  ângulo>0 = sobrancelha em V (raiva); <0 = ponta interna para cima (preocupação)
  var EXPR = {
    neutro:     { olho: 'ponto', so: [0, 0],    sw: 2.4, boca: 'sorriso', bl: .38 },
    feliz:      { olho: 'arco',  so: [-3, -4],  sw: 2.4, boca: 'riso', bl: .6 },
    preocupado: { olho: 'ponto', k: .92, so: [-3, -22], sw: 2.4, boca: 'onda', bl: .25, gota: 1 },
    bravo:      { olho: 'ponto', palp: 1, so: [3, 26], sw: 3.6, boca: 'dentes', bl: 0, rubor: .4, veia: 1 },
    urgente:    { olho: 'branco', k: 1.08, pup: 3.4, so: [-6, -10], sw: 2.6, boca: 'o', bl: .2, gota: 1 },
    susto:      { olho: 'branco', k: 1.32, pup: 2.0, so: [-9, -14], sw: 2.6, boca: 'grito', bl: 0, gota: 2, palido: 1 },
    furia:      { olho: 'branco', k: 1.05, pup: 1.9, palp: 1, so: [3, 34], sw: 4.2, boca: 'berro', bl: 0, rubor: 1, veia: 1, tinta: 1 }
  };
  // pose + efeito sugeridos para cada expressão (atalho para o jogo)
  var SUGESTAO = {
    neutro: { pose: 'parado' }, feliz: { pose: 'tchau' }, preocupado: { pose: 'bochecha', efeito: 'gota' },
    bravo: { pose: 'cintura' }, urgente: { pose: 'relogio', efeito: 'alerta' },
    susto: { pose: 'maos', efeito: 'fumaca' }, furia: { pose: 'aponta', efeito: ['alerta2', 'vapor'] }
  };

  // ---------- poses (ângulos em graus; 0 = braço caído) ----------
  // ae/be = ombro/cotovelo do braço de trás (lado esquerdo da tela)
  // ad/bd = ombro/cotovelo do braço da frente (lado direito da tela)
  // fe:1 → braço de trás desenhado na frente do corpo; mov = movimento interno
  var POSES = {
    parado:   { ae: 7, be: -8, ad: -7, bd: 8 },
    tchau:    { ae: 7, be: -8, ad: -118, bd: -52, mov: 'acena' },
    cintura:  { ae: 42, be: -84, ad: -42, bd: 84, mov: 'bate' },
    bochecha: { ae: -42, be: -26, ad: 40, bd: 18, fe: 1, mov: 'aflito' },   // mãos juntas no peito, nervoso
    relogio:  { ae: -38, be: -70, ad: 24, bd: 80, fe: 1, mov: 'relogio' },
    maos:     { ae: 122, be: 34, ad: -122, bd: -34, fe: 1, mov: 'treme' },
    aponta:   { ae: 84, be: -4, ad: -42, bd: 84, fe: 1, dedo: 1, mov: 'pisa' },
    vibra:    { ae: 140, be: 18, ad: -140, bd: -18, fe: 1, mov: 'pula' },
    anda:     { ae: 7, be: -10, ad: -7, bd: 10, mov: 'anda' },
    segura:   { ae: -34, be: -36, ad: 30, bd: 44, fe: 1, mov: 'segura' },
    conserta: { ae: 62, be: -38, ad: 30, bd: 50, fe: 1, mov: 'conserta' },
    sentado:  { ae: -10, be: -40, ad: 22, bd: 44, fe: 1, mov: 'sentado' }
  };

  // ---------- geometria base ----------
  var HX = -2, HY = -128, RX = 37, RY = 34;       // cabeça
  var EY = -117, EXF = -27, EXN = -4;              // olhos (longe / perto)
  var MX = -15, MY = -102;                         // boca
  var OMB_E = [-21, -87], OMB_D = [23, -87];        // ombros
  var L1 = 15, L2 = 14, MR = 6.8;                  // braço, antebraço, raio da mão
  var DIR = [-1, .6];
  var ESC_CAB = 1.1;                               // cabeça um pouco maior (chibi)                              // direção do olhar no chão (baixo-esquerda)

  // ---------- rosto ----------
  function rosto(o, x, t, cor) {
    var s = '', k = x.k || 1, pisca = false;
    if (x.olho === 'ponto') {                       // piscar natural, defasado por personagem
      var ph = (t + (o.seed || 0) * 1.37) % 4.3; pisca = ph > 4.15;
    }
    var olhos = [[EXF, .84, -1], [EXN, 1, 1]];
    for (var i = 0; i < 2; i++) {
      var ox = olhos[i][0], f = olhos[i][1], lado = olhos[i][2];
      if (x.olho === 'arco') {
        s += Ln('M' + r1(ox - 5.5 * f) + ' ' + (EY + 2) + 'Q' + ox + ' ' + (EY - 6) + ' ' + r1(ox + 5.5 * f) + ' ' + (EY + 2), OL, 2.8);
      } else if (pisca) {
        s += Ln('M' + r1(ox - 5 * f) + ' ' + EY + 'Q' + ox + ' ' + (EY + 3) + ' ' + r1(ox + 5 * f) + ' ' + EY, OL, 2.4);
      } else if (x.olho === 'ponto') {
        s += E(ox, EY, 4.9 * f * k, 6.8 * k, '#2B1A12') +
             E(ox + 1.3, EY - 2.6 * k, 2 * k, 2.3 * k, '#fff') + C(ox - 1.6 * f, EY + 2.8 * k, 1.05, '#fff');
      } else { // branco
        var px = ox - 1.2, py = EY + .6;
        if (x.olho === 'branco' && o._treme) px += sin(t * 60) * .6;
        s += E(ox, EY, 5.6 * f * k, 7.4 * k, '#fff', OL, 1.4) + C(px, py, x.pup * (f > .9 ? 1 : .9), '#2B1A12') + C(px + .9, py - 1.2, .8, '#fff');
      }
      if (x.palp && x.olho !== 'arco' && !pisca) {    // pálpebra de raiva, inclinada como a sobrancelha
        var hi = EY - 9 * k, lo = EY - 2.4 * k + (x.olho === 'branco' ? -1 : 0), w = 7 * f * k + 1;
        var yl = lado < 0 ? hi : lo, yr = lado < 0 ? lo : hi;
        s += P('M' + r1(ox - w) + ' ' + r1(EY - 12 * k) + 'L' + r1(ox + w) + ' ' + r1(EY - 12 * k) + 'L' + r1(ox + w) + ' ' + r1(yr) + 'L' + r1(ox - w) + ' ' + r1(yl) + 'Z', cor.pele) +
             Ln('M' + r1(ox - w + .5) + ' ' + r1(yl) + 'L' + r1(ox + w - .5) + ' ' + r1(yr), OL, 2.2);
      }
    }
    // bochechas
    if (x.bl) s += E(-34, -106, 4.6, 2.8, '#F2735F', 0, 0, ' opacity="' + x.bl + '"') + E(7, -106, 5.6, 3.2, '#F2735F', 0, 0, ' opacity="' + x.bl + '"');
    // nariz (bem discreto)
    s += Ln('M-18.5 -108.5q1.6 1.6 3.4 .2', esc(cor.pele, .35), 1.5);
    // boca
    var mx = MX, my = MY, sh;
    switch (x.boca) {
      case 'sorriso': s += Ln('M' + (mx - 4.5) + ' ' + (my - 1) + 'Q' + mx + ' ' + (my + 3) + ' ' + (mx + 4.5) + ' ' + (my - 1), OL, 2); break;
      case 'riso':
        s += P('M' + (mx - 7) + ' ' + (my - 3) + 'Q' + mx + ' ' + (my - 4.5) + ' ' + (mx + 7) + ' ' + (my - 3) + 'Q' + (mx + 6) + ' ' + (my + 7) + ' ' + mx + ' ' + (my + 7) + 'Q' + (mx - 6) + ' ' + (my + 7) + ' ' + (mx - 7) + ' ' + (my - 3) + 'Z', '#5A1E14', OL, 1.4) +
             E(mx, my + 4, 3.8, 2.2, '#F06B5B'); break;
      case 'onda': s += Ln('M' + (mx - 6) + ' ' + (my + 1) + 'q3-3 6 0t6 0', OL, 2); break;
      case 'dentes': // careta: dentes cerrados, cantos para baixo
        s += P('M' + (mx - 8.5) + ' ' + (my + 2.5) + 'Q' + mx + ' ' + (my - 3.5) + ' ' + (mx + 8.5) + ' ' + (my + 2.5) + 'L' + (mx + 7.5) + ' ' + (my + 5.5) + 'Q' + mx + ' ' + (my + 2) + ' ' + (mx - 7.5) + ' ' + (my + 5.5) + 'Z', '#fff', OL, 1.6) +
             Ln('M' + (mx - 7.5) + ' ' + (my + 2.8) + 'Q' + mx + ' ' + (my - .6) + ' ' + (mx + 7.5) + ' ' + (my + 2.8) + 'M' + (mx - 3) + ' ' + (my - .3) + 'v4M' + (mx + 3) + ' ' + (my - .3) + 'v4', OL, 1); break;
      case 'o': s += E(mx, my + 1, 3.2, 4, '#5A1E14', OL, 1.4); break;
      case 'grito':
        sh = 1 + sin(t * 30) * .06;
        s += E(mx, my + 3, 6 * sh, 9 * sh, '#5A1E14', OL, 1.5) + E(mx, my + 8, 3.6, 2.4, '#F06B5B'); break;
      case 'berro': // boca aberta gritando, quadrada, com dentes em cima
        sh = 1 + sin(t * 16) * .12;
        var bh = 11 * sh;
        s += P('M' + (mx - 11) + ' ' + (my - 4) + 'Q' + mx + ' ' + (my - 7) + ' ' + (mx + 11) + ' ' + (my - 4) + 'L' + (mx + 7) + ' ' + r1(my + bh) + 'Q' + mx + ' ' + r1(my + bh + 2) + ' ' + (mx - 7) + ' ' + r1(my + bh) + 'Z', '#5A1E14', OL, 1.6) +
             P('M' + (mx - 9.5) + ' ' + (my - 3.6) + 'Q' + mx + ' ' + (my - 6.3) + ' ' + (mx + 9.5) + ' ' + (my - 3.6) + 'L' + (mx + 9) + ' ' + (my - 1) + 'Q' + mx + ' ' + (my - 3) + ' ' + (mx - 9) + ' ' + (my - 1) + 'Z', '#fff') +
             E(mx, r1(my + bh - 2), 4.5, 2.4, '#F06B5B'); break;
    }
    // rubor de raiva (faixa vermelha abaixo dos olhos) e tinta vermelha no rosto todo (fúria)
    if (x.rubor) s += E(-15, -106, 25, 8, '#E5483A', 0, 0, ' opacity="' + (x.rubor * .38) + '"');
    if (x.tinta) s += E(HX, HY + 10, RX - 1, RY - 9, 'url(#chb-raiva)');
    if (x.palido) s += E(-12, -133, 24, 9, '#7FA6E8', 0, 0, ' opacity=".35"');
    return s;
  }
  function sobrancelhas(x, cor) {
    var s = '', A = x.so[1], dy = x.so[0], c = cor.sobr, w = x.sw || 2.4;
    var by = EY - 12 + dy, curva = A > 10 ? 'M-6.5 1L6.5 -.5' : 'M-6 .8Q0 -2.6 6 .8';
    s += G_('translate(' + EXF + ' ' + by + ') rotate(' + A + ') scale(.86 1)', Ln(curva, c, w));
    s += G_('translate(' + EXN + ' ' + (by - .5) + ') rotate(' + (-A) + ') scale(-1 1)', Ln(curva, c, w));
    return s;
  }
  function extrasRosto(x, t) {
    var s = '';
    if (x.gota) {
      var g = (t * .8) % 1;
      s += P('M31 ' + r1(-146 + g * 6) + 'q5.5 8 0 11.5q-5.5-3.5 0-11.5z', '#A8E0F2', '#4E9FC0', 1.3, ' opacity="' + r1(1 - g * .5) + '"');
      if (x.gota > 1) s += P('M-46 -132q4.5 7 0 10q-4.5-3 0-10z', '#A8E0F2', '#4E9FC0', 1.3);
    }
    
    if (x.veia) { // "veia saltando" estilo mangá, flutuando ao lado da cabeça
      var p = 1 + Math.max(0, sin(t * 9)) * .18;
      s += G_('translate(42 -150) scale(' + r1(p) + ')', Ln('M-6-2q3.5 0 3.5-4M2-6q0 3.5 4 3.5M6 2q-3.5 0-3.5 4M-2 6q0-3.5-4-3.5', '#D93A2E', 2.6));
    }
    return s;
  }

  // ---------- cabelo e boné ----------
  function cabeloTras(o, cor, V) {          // camadas atrás da cabeça
    var e = o.cabelo.estilo, c = cor.cab, s = '';
    if (e === 'liso_longo' && !o._bone) {
      s += P('M-41 -130C-46 -104 -44 -88 -36 -80Q-4 -74 32 -80C42 -92 43 -112 38 -132Z', esc(c, .12), esc(c, .45), SW);
    }
    if (e === 'liso_longo' && o._bone) {     // rabo de cavalo saindo do boné
      s += P('M26 -140C46 -140 52 -122 46 -104C43 -96 36 -94 34 -100C38 -112 36 -124 24 -128Z', c, esc(c, .45), SW) +
           Ln('M38 -132q6 10 2 24', cla(c, .25), 1.6, ' opacity=".7"');
    }
    if (e === 'coque' && !o._bone) s += C(20, -162, 12, c, esc(c, .45)) + C(20, -162, 12, 'url(#' + V.h + ')');
    return s;
  }
  function cabeloFrente(o, cor, V) {
    var e = o.cabelo.estilo, c = cor.cab, k = esc(c, .45), s = '';
    if (o._bone) {   // só o que escapa do boné: costeleta e nuca
      if (e === 'cacheado') s += P('M20 -134a7 7 0 1 1 12 -4a7 7 0 1 1 6 10a6 6 0 1 1 -4 10a6 6 0 0 1 -9 -4Q26 -126 20 -134Z', c, k);
      else s += P('M18 -134Q34 -136 38 -126Q38 -116 32 -112Q30 -124 18 -134Z', c, k);
      if (e === 'liso_longo') s += P('M-40 -134Q-44 -118 -40 -100Q-37 -98 -36 -102Q-37 -118 -33 -134Z', c, k);  // mecha lateral
      else s += P('M-40 -132Q-42 -122 -38 -116Q-36 -126 -33 -133Z', c, k);  // costeleta da frente
      return s;
    }
    if (e === 'curto' || e === 'coque') {
      s += P('M-41 -122C-46 -150 -28 -168 -2 -168C26 -168 42 -152 38 -116C36 -110 33 -110 31 -114C32 -126 27 -134 19 -138C8 -132 -10 -134 -22 -142C-26 -134 -32 -132 -36 -132C-38 -128 -39 -125 -41 -122Z', c, k) +
           P('M-41 -122C-46 -150 -28 -168 -2 -168C26 -168 42 -152 38 -116C36 -110 33 -110 31 -114C32 -126 27 -134 19 -138C8 -132 -10 -134 -22 -142C-26 -134 -32 -132 -36 -132C-38 -128 -39 -125 -41 -122Z', 'url(#' + V.h + ')') +
           Ln('M-20 -158q12 -6 26 -3', cla(c, .4), 2, ' opacity=".7"');
    } else if (e === 'cacheado') {
      var d = 'M-40 -124a9 9 0 0 1 2 -17a10 10 0 0 1 10 -15a11 11 0 0 1 18 -8a11 11 0 0 1 19 1a10 10 0 0 1 15 10a9 9 0 0 1 6 15a8 8 0 0 1 -2 14a7 7 0 0 1 -6 9C32 -126 28 -132 20 -136a8 8 0 0 1 -14 -2a8 8 0 0 1 -14 0a8 8 0 0 1 -14 2a7 7 0 0 1 -9 6a6 6 0 0 1 -9 6Z';
      s += P(d, c, k) + P(d, 'url(#' + V.h + ')') +
           Ln('M-27 -150a5 5 0 0 1 8 -3M-6 -160a5 5 0 0 1 9 0M17 -154a5 5 0 0 1 7 4M-36 -136a4 4 0 0 1 5 -4', cla(c, .35), 1.6, ' opacity=".8"');
    } else if (e === 'liso_longo') {
      s += P('M-42 -118C-48 -150 -28 -168 -2 -168C28 -168 44 -150 38 -110C36 -98 34 -92 32 -90C32 -112 28 -128 16 -138C2 -134 -16 -132 -30 -138C-34 -128 -38 -116 -40 -100C-43 -104 -43 -112 -42 -118Z', c, k) +
           P('M-42 -118C-48 -150 -28 -168 -2 -168C28 -168 44 -150 38 -110C36 -98 34 -92 32 -90C32 -112 28 -128 16 -138C2 -134 -16 -132 -30 -138C-34 -128 -38 -116 -40 -100C-43 -104 -43 -112 -42 -118Z', 'url(#' + V.h + ')') +
           Ln('M-22 -158q14 -6 28 -2M26 -140q6 14 5 30', cla(c, .4), 1.8, ' opacity=".7"');
    } else if (e === 'calvo') {   // careca em cima, cabelo nas laterais
      s += P('M24 -152Q38 -144 39.5 -127Q39 -112 31 -104Q27 -106 26 -110Q31 -126 20 -146Z', c, k) +
           Ln('M30 -142q5 8 4 20', cla(c, .4), 1.4, ' opacity=".8"') +
           P('M-39.5 -134Q-41.5 -124 -38.5 -114Q-35.5 -124 -35 -133Z', c, k);
    }
    return s;
  }
  function bone(cor, V) {
    var c = cor.bone, k = esc(c, .42), s = '';
    var cup = 'M-42 -131C-44 -156 -24 -168 0 -168C26 -168 44 -154 40 -126C26 -136 -14 -140 -42 -131Z';
    s += P(cup, c, k) + P(cup, 'url(#' + V.c + ')');
    s += Ln('M2 -167C-8 -160 -14 -150 -14 -137', esc(c, .25), 1.4) +            // costura
         Ln('M40 -127C26 -136 -14 -140 -42 -131', cla(c, .15), 2.2) +           // faixa da borda
         E(-16, -160, 9, 4.2, '#fff', 0, 0, ' opacity=".3" transform="rotate(-22 -16 -160)"');  // brilho
    // aba para a frente-esquerda (vista de cima, em 3/4)
    s += P('M-40 -136C-54 -141 -67 -136 -70 -128C-67 -119 -53 -118 -41 -123C-32 -127 -25 -132 -18 -138Z', esc(c, .06), k) +
         Ln('M-66 -124C-56 -120 -44 -123 -32 -130', esc(c, .32), 1.4, ' opacity=".7"') +
         C(2, -167.5, 3.2, cor.botao, esc(cor.botao, .4), 1.2);
    return s;
  }

  // ---------- braço (ombro + cotovelo), sólido (sem gradiente em traço) ----------
  function braco(ox, oy, a, b, manga, mangaEsc, pele, peleEsc, longa, opc) {
    opc = opc || {};
    var ante = longa ? manga : pele, anteK = longa ? mangaEsc : peleEsc;
    var mao = C(0, L2 + 2, MR, pele, peleEsc, SW);
    if (opc.dedo) mao = P('M-1 ' + (L2 + 2) + 'h3.5v13a2.3 2.3 0 0 1 -4.6 0Z', pele, peleEsc, SW) + mao;   // indicador apontando
    if (opc.relogio) mao += '<rect x="-5" y="' + (L2 - 6) + '" width="10" height="4.5" rx="1.6" fill="' + LAR + '" stroke="' + esc(LAR, .45) + '" stroke-width="1"/>';
    if (opc.celular) mao += '<rect x="-5.5" y="' + (L2 - 2) + '" width="11" height="16" rx="2.4" fill="#2E3447" stroke="#161a24" stroke-width="1.2" transform="rotate(' + (-a - b + (opc.celAng || 0)) + ' 0 ' + (L2 + 6) + ')"/>';
    var ant = G_('translate(0 ' + L1 + ') rotate(' + r1(b) + ')',
      P('M-5 -2V' + L2 + 'a5 5 0 0 0 10 0V-2Z', ante, anteK, SW) + mao);
    var mg = P('M-7 -4Q-8.2 6 -7.6 ' + (L1 + 2) + 'Q0 ' + (L1 + 4.5) + ' 7.6 ' + (L1 + 2) + 'Q8.2 6 7 -4Q0 -9 -7 -4Z', manga, mangaEsc, SW);
    if (opc.punho) mg += Ln('M-7.4 ' + (L1 + 1.4) + 'Q0 ' + (L1 + 4) + ' 7.4 ' + (L1 + 1.4), opc.punho, 2);
    return G_('translate(' + r1(ox) + ' ' + r1(oy) + ') rotate(' + r1(a) + ')', ant + mg);
  }
  // posição da mão (para itens), em coordenadas locais
  function posMao(ox, oy, a, b) {
    var A = a * RAD, B = (a + b) * RAD;
    return [ox - L1 * sin(A) - (L2 + 2) * sin(B), oy + L1 * cos(A) + (L2 + 2) * cos(B)];
  }

  function capsula(a, b, w, f, k) {   // segmento arredondado entre dois pontos
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, r = w / 2;
    return P('M' + r1(a[0] + nx) + ' ' + r1(a[1] + ny) + 'L' + r1(b[0] + nx) + ' ' + r1(b[1] + ny) + 'A' + r + ' ' + r + ' 0 0 0 ' + r1(b[0] - nx) + ' ' + r1(b[1] - ny) + 'L' + r1(a[0] - nx) + ' ' + r1(a[1] - ny) + 'A' + r + ' ' + r + ' 0 0 0 ' + r1(a[0] + nx) + ' ' + r1(a[1] + ny) + 'Z', f, k);
  }
  // ---------- pernas e tênis ----------
  function perna(hx_, hy, fx, fy, w, cor, corK) {
    return P('M' + r1(hx_ - w / 2) + ' ' + hy + 'L' + r1(fx - w / 2 + .5) + ' ' + r1(fy) + 'Q' + r1(fx) + ' ' + r1(fy + 2.5) + ' ' + r1(fx + w / 2 - .5) + ' ' + r1(fy) + 'L' + r1(hx_ + w / 2) + ' ' + hy + 'Z', cor, corK);
  }
  function tenis(x, y, cor, sola, tras) {
    // bico apontando para baixo-esquerda (direção do olhar)
    var up = 'M8 -6Q2 -10.5 -6 -7.5Q-14 -4 -14.5 1Q-14 4.6 -6 4Q5 3.4 9.5 -.6Q11 -4 8 -6Z';
    var so = 'M9.8 -1Q5 4.6 -6 5.4Q-14 5.8 -15 1.4L-15 3.2Q-14 7.6 -6 7.2Q6 6.6 10.4 1Z';
    var cU = tras ? esc(cor, .1) : cor;
    return G_('translate(' + r1(x) + ' ' + r1(y) + ')', P(up, cU, esc(cor, .4), SW) + P(so, sola, esc(sola, .4), 1.1) +
      Ln('M-6 -5.4Q-2 -1 4 -2.6', sola, 1.8));
  }

  // ---------- tronco ----------
  function tronco(o, cor, V, dy) {
    var r = o.roupa, c = cor.roupa, k = esc(c, .42), s = '';
    var d = 'M-26 -85Q-28 -95 -13 -96H15Q29 -95 27 -84L26 -55Q25 -48 18 -48H-18Q-25 -48 -25 -55Z';
    s += P(d, c, k) + P(d, 'url(#' + V.v + ')') + E(-2, -93, 21, 5, '#2a1209', 0, 0, ' opacity=".2"');   // sombra do queixo
    var tipo = r.tipo;
    if (tipo === 'polo') {
      s += P('M-14 -96L-6 -84L2 -96Z', cor.det, esc(cor.det, .4), 1.2) +                       // V da gola
           P('M-16 -97Q-12 -90 -6 -84Q-11 -86 -18 -90Z M4 -97Q0 -90 -6 -84Q-1 -86 6 -90Z', cla(c, .08), k, 1.2) +  // abas da gola
           Ln('M-6 -84V-72', k, 1.2) + C(-6, -76, .9, cla(c, .6)) +
           Ln('M-25 -53Q0 -48 26 -53', esc(c, .2), 2.6);                                  // barra
    } else if (tipo === 'camisa') {
      s += P('M-15 -97L-6 -86L-10 -84L-18 -92Z M3 -97L-6 -86L-2 -84L6 -92Z', '#fffaf2', esc(c, .4), 1.1) +
           Ln('M-6 -86V-50', k, 1.1) + C(-6, -78, .9, k) + C(-6, -66, .9, k);
      if (o._cracha) s += Ln('M-14 -95L-9 -72M2 -95L-3 -72', LAR, 1.6) + '<rect x="-11" y="-74" width="9" height="11" rx="1.6" fill="#fff" stroke="' + esc(LAR, .4) + '" stroke-width="1"/>' + Ln('M-9 -66h5', TEAL, 1.4);
    } else { // camiseta
      s += Ln('M-14 -95.5Q-6 -88 2 -95.5', k, 1.6);
      if (r.estampa !== false) s += C(-6, -74, 5.2, cor.det, esc(cor.det, .4), 1.1) + Ln('M-8.5 -74l1.8 2 3.2-4', '#fff', 1.5);
    }
    return s;
  }

  // ---------- acessórios ----------
  function mochilaTras(cor) {
    var c = cor.moch, k = esc(c, .45);
    return P('M14 -94Q40 -96 42 -78L41 -52Q40 -45 30 -45H16Z', c, k) + P('M14 -94Q40 -96 42 -78L41 -52Q40 -45 30 -45H16Z', 'url(#chb-v)') + P('M28 -74Q40 -74 41 -64L40 -54Q35 -51 28 -52Z', esc(c, .15), k, 1.1) + Ln('M18 -90Q36 -92 38 -80', LAR, 2);
  }
  function mochilaAlca(cor) { return Ln('M17 -96Q11 -80 16 -62', esc(cor.moch, .1), 3.4); }
  function bolsa(cor) {
    var c = cor.bolsa;
    return Ln('M13 -95L-14 -60', esc(c, .2), 2.2) + P('M-24 -64h18q2 0 2 2v12q0 3 -3 3h-16q-3 0 -3 -3v-12q0-2 2-2Z', c, esc(c, .45)) + Ln('M-24 -59h20', esc(c, .25), 1.2);
  }
  function fone(cor) {
    return Ln('M29 -128Q24 -172 -24 -166', '#2E3447', 3) + P('M24 -132a6 7 0 1 1 10 6a6 7 0 1 1 -10 -6Z', '#2E3447') + Ln('M28 -122Q22 -106 2 -104', '#2E3447', 1.6) + C(1, -104, 2, LAR);
  }
  function oculos() {
    return P('M-35 -124h15a2.5 2.5 0 0 1 2.5 2.5v6a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-6a2.5 2.5 0 0 1 2.5 -2.5ZM-12 -124h15a2.5 2.5 0 0 1 2.5 2.5v6a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-6a2.5 2.5 0 0 1 2.5 -2.5Z', '#ffffff', OL, 1.6, ' fill-opacity=".22"') +
      Ln('M-17.5 -120q2.5-2 5.5 0M5.5 -120L24 -124', OL, 1.6);
  }
  function banco() {   // banquinho baixo (assento em y≈-31)
    var st = 'M-34 -31Q-34 -38 -22 -38H16Q28 -38 28 -31V-28Q28 -24 21 -24H-27Q-34 -24 -34 -28Z';
    return Ln('M-27 -26V-1M21 -26V-3M-4 -26V2', esc('#E07B2C', .15), 4.4) + P(st, TEAL, esc(TEAL, .4)) + P(st, 'url(#chb-v)');
  }
  function item(nome, x, y) {
    if (!nome) return '';
    if (nome === 'caixa') return G_('translate(' + r1(x) + ' ' + r1(y) + ')', P('M-15 -12L-1 -17L15 -11L15 6L-1 12L-15 6Z', '#D9A066', '#8a5a2b') + P('M-15 -12L-1 -6L15 -11M-1 -6V12', 'none', '#8a5a2b', 1.2) + Ln('M-8 -14.5L8 -9', '#f3d3a3', 2.4));
    if (nome === 'aparelho') return G_('translate(' + r1(x) + ' ' + r1(y) + ')', P('M-14 -16h26a3 3 0 0 1 3 3v22a3 3 0 0 1 -3 3h-26a3 3 0 0 1 -3 -3v-22a3 3 0 0 1 3 -3Z', '#E8ECEC', '#7d8a8c') + C(-1, -3, 6, '#2E3447', '#161a24', 1) + C(9, 8, 2, LAR));
    return G_('translate(' + r1(x) + ' ' + r1(y) + ')', nome);   // string SVG livre
  }

  // ---------- normalização das opções ----------
  var PADRAO_PELE = '#F2BE96';
  function prepara(o) {
    o = o || {};
    var tipo = o.tipo || 'cliente';
    var cab = o.cabelo || {};
    var roupa = o.roupa || {};
    var q = {
      tipo: tipo, pele: o.pele || PADRAO_PELE,
      cabelo: { cor: cab.cor || '#5A3420', estilo: cab.estilo || (tipo === 'tecnico' ? 'cacheado' : 'curto') },
      roupa: {
        cor: roupa.cor || (tipo === 'tecnico' ? TEAL : tipo === 'adm' ? '#FFF3E0' : '#F5F1E8'),
        cor2: roupa.cor2 || (tipo === 'tecnico' ? '#2E3447' : tipo === 'adm' ? TEAL2 : '#3E6FA8'),
        det: roupa.det || LAR,
        tipo: roupa.tipo || (tipo === 'tecnico' ? 'polo' : tipo === 'adm' ? 'camisa' : 'camiseta'),
        baixo: roupa.baixo || 'calca', longa: !!roupa.longa, estampa: roupa.estampa
      },
      acessorio: o.acessorio === undefined ? null : o.acessorio,
      e: EXPR[o.e] ? o.e : 'neutro',
      pose: o.pose || 'parado', vira: o.vira === -1 ? -1 : 1, t: o.t || 0, seed: o.seed || 0,
      item: o.item || null, oculos: !!o.oculos, bigode: !!o.bigode, fone: !!o.fone, banco: !!o.banco,
      tenis: o.tenis || '#FFFAF2', sola: o.sola || LAR, mochila: o.mochila || '#2E3447', bolsaCor: o.bolsaCor || '#B5653A',
      x: o.x, y: o.y, esc: o.esc
    };
    q._ac = {}; [].concat(q.acessorio || []).forEach(function (a) { q._ac[a] = 1; });
    q._bone = o.bone !== undefined ? !!o.bone : (tipo === 'tecnico' || q.cabelo.estilo === 'bone');
    q._cracha = o.cracha !== undefined ? !!o.cracha : tipo === 'adm';
    q.boneCor = o.boneCor || TEAL;
    return q;
  }
  function posePara(q) {
    var p = q.pose, base;
    if (typeof p === 'string') base = POSES[p] || POSES.parado;
    else { base = Object.assign({}, POSES.parado, p); }
    return Object.assign({}, base, { nome: typeof p === 'string' ? p : (p.nome || 'livre') });
  }

  // ---------- desenho principal ----------
  function desenha(opts) {
    var o = prepara(opts), x = EXPR[o.e], p = posePara(o), t = o.t;
    var V = o.vira > 0 ? { v: 'chb-v', c: 'chb-c', h: 'chb-h' } : { v: 'chb-vi', c: 'chb-ci', h: 'chb-hi' };
    var pele = o.pele;
    var cor = {
      pele: pele, peleK: esc(pele, .4), peleT: esc(pele, .12), peleTK: esc(pele, .45),
      cab: o.cabelo.cor, sobr: esc(o.cabelo.cor === '#5A3420' ? '#4a2c1a' : o.cabelo.cor, .35),
      roupa: o.roupa.cor, det: o.roupa.det, bone: o.boneCor, botao: LAR,
      calca: o.roupa.cor2, moch: o.mochila, bolsa: o.bolsaCor
    };
    if (mix(o.cabelo.cor, '#000000', 0) && rgb(o.cabelo.cor)[0] > 170) cor.sobr = esc(o.cabelo.cor, .45); // cabelo claro/grisalho
    var mov = p.mov, ae = p.ae, be = p.be, ad = p.ad, bd = p.bd;
    var pulo = 0, dx = 0, rot = 0, pe = 0, respira = sin(t * 2.2 + o.seed) * .8;
    var pes = { tx: -10, ty: -5, fx: 6, fy: -1.5 };   // pés (trás / frente)
    var sentado = mov === 'sentado';
    var w = 2 * PI;

    // movimentos internos
    if (mov === 'acena') bd += sin(t * 11) * 24;
    else if (mov === 'bate') pe = Math.max(0, sin(t * 13)) * 4;
    else if (mov === 'aflito') { ae += sin(t * 7) * 4; ad -= sin(t * 7) * 4; dx = sin(t * 3) * .8; }
    else if (mov === 'relogio') { be += Math.max(0, sin(t * 10)) * -16; }
    else if (mov === 'treme') { dx = sin(t * 55) * 1.6; o._treme = 1; }
    else if (mov === 'pisa') { pe = Math.max(0, sin(t * 9)) * 7; pulo = Math.max(0, sin(t * 9 - .6)) * 3; dx = sin(t * 47) * 1.1; be += sin(t * 14) * 6; }
    else if (mov === 'pula') { var j = Math.abs(sin(t * 6)); pulo = j * 22; ae += sin(t * 12) * 8; ad -= sin(t * 12) * 8; }
    else if (mov === 'anda') {
      var ph = t * w * 1.6, sw_ = sin(ph);
      pes.tx = -10 + DIR[0] * sw_ * 7; pes.ty = -5 + DIR[1] * sw_ * 7 - Math.max(0, cos(ph)) * 4;
      pes.fx = 6 - DIR[0] * sw_ * 7; pes.fy = -1.5 - DIR[1] * sw_ * 7 - Math.max(0, -cos(ph)) * 4;
      ae = 7 - sw_ * 26; ad = -7 - sw_ * 26; pulo = Math.abs(sin(ph)) * 2.5; rot = sin(ph) * 1.2;
    }
    else if (mov === 'conserta') { be += sin(t * 9) * 10; bd += sin(t * 9 + 2) * 12; rot = -3; }
    else if (mov === 'segura') { respira *= .5; }
    if (pe) pes.fy -= pe;

    var s = '';
    // sombra de contato (fica no chão mesmo pulando)
    var ss = 1 - pulo / 70;
    s += E(1, 0, 31 * ss, 10 * ss, 'url(#chb-sombra)');
    if (o.banco) s += banco();

    var corpo = '';
    var oy = sentado ? 20 : 7, coxas = '';   // 7 = pernas curtas de chibi                       // sentado: tronco e cabeça descem
    // camadas de trás
    if (o._ac.mochila) corpo += G_('translate(0 ' + oy + ')', mochilaTras(cor));
    // pernas
    var calca = cor.calca, calcaK = esc(calca, .45), baixo = o.roupa.baixo;
    var hipT = [-10, -50 + oy], hipF = [9, -50 + oy];
    if (sentado) {
      // sentado num banquinho baixo: canelas atrás, coxas (na frente do tronco) apontando para baixo-esquerda
      var kT = [-22, -25], kF = [-10, -20];
      pes = { tx: -23, ty: -2, fx: -11, fy: 2.5 };
      var calT = esc(calca, .12), cur = baixo !== 'calca';
      corpo += perna(kT[0], kT[1], pes.tx + 1, pes.ty - 3, cur ? 10 : 14, cur ? cor.peleT : calT, cur ? cor.peleTK : calcaK) + tenis(pes.tx, pes.ty, o.tenis, o.sola, 1);
      corpo += perna(kF[0], kF[1], pes.fx + 1, pes.fy - 3, cur ? 10.5 : 15, cur ? pele : calca, cur ? cor.peleK : calcaK) + tenis(pes.fx, pes.fy, o.tenis, o.sola, 0);
      if (!cur) coxas = capsula([-4, -31], kT, 17, calT, calcaK) + capsula([10, -29], kF, 18, calca, calcaK) + capsula([10, -29], kF, 18, 'url(#' + V.v + ')');
      else {   // bermuda/saia: coxa de pele com o tecido só perto do quadril
        var mT = [(-4 + kT[0]) / 2, (-31 + kT[1]) / 2], mF = [(10 + kF[0]) / 2 + 1, (-29 + kF[1]) / 2];
        coxas = capsula([-4, -31], kT, 13, cor.peleT, cor.peleTK) + capsula([-4, -31], mT, 18, calT, calcaK) +
                capsula([10, -29], kF, 14, pele, cor.peleK) + capsula([10, -29], mF, 19, calca, calcaK) + capsula([10, -29], mF, 19, 'url(#' + V.v + ')');
      }
    } else {
      var curta = baixo !== 'calca';
      var pT = curta ? cor.peleT : esc(calca, .14), pTK = curta ? cor.peleTK : calcaK;
      var pF = curta ? pele : calca, pFK = curta ? cor.peleK : calcaK;
      corpo += perna(hipT[0], hipT[1], pes.tx + 1, pes.ty - 3, curta ? 10 : 15, pT, pTK) + tenis(pes.tx, pes.ty, o.tenis, o.sola, 1);
      corpo += perna(hipF[0], hipF[1], pes.fx + 1, pes.fy - 3, curta ? 10.5 : 16, pF, pFK);
      if (!curta) corpo += P('M' + (hipF[0] - 8) + ' ' + hipF[1] + 'L' + r1(pes.fx - 7) + ' ' + r1(pes.fy - 3) + 'L' + r1(pes.fx + 9) + ' ' + r1(pes.fy - 3) + 'L' + (hipF[0] + 8) + ' ' + hipF[1] + 'Z', 'url(#' + V.v + ')');
      corpo += tenis(pes.fx, pes.fy, o.tenis, o.sola, 0);
      if (baixo === 'bermuda') corpo += P('M-21 -58H23L24 -34Q14 -31 4 -34L1 -44L-2 -36Q-12 -33 -22 -37Z', calca, calcaK) + P('M-21 -58H23L24 -34Q14 -31 4 -34L1 -44L-2 -36Q-12 -33 -22 -37Z', 'url(#' + V.v + ')');
      if (baixo === 'saia') corpo += P('M-20 -58H22L28 -32Q2 -26 -27 -33Z', calca, calcaK) + P('M-20 -58H22L28 -32Q2 -26 -27 -33Z', 'url(#' + V.v + ')');
    }
    // tronco + braços + cabeça (sobem e descem juntos)
    var sup = '';
    var inc = { feliz: -3, preocupado: 4, bravo: -2, furia: -5, susto: 0, urgente: 2 }[o.e] || 0;   // inclinação da cabeça
    if (mov === 'anda') inc += sin(t * w * 1.6) * 1.2;
    var trCab = 'rotate(' + r1(inc) + ' 0 -96) translate(0 ' + r1(respira * .5) + ') translate(0 -94) scale(' + ESC_CAB + ') translate(0 94)';
    var tras = cabeloTras(o, cor, V);
    if (tras) sup += G_(trCab, tras);
    var manga = o.roupa.cor, mangaK = esc(manga, .42), mangaT = esc(manga, .14), mangaTK = esc(manga, .5);
    var punho = o.roupa.tipo === 'polo' ? cor.det : null;
    var opE = { punho: punho, dedo: p.dedo, relogio: p.nome === 'relogio' };
    var opD = { punho: punho, celular: o._ac.celular && !p.fe ? 1 : (o._ac.celular && (p.nome === 'sentado' || p.nome === 'segura')) };
    if (o._ac.celular && (p.nome === 'sentado' || p.nome === 'segura')) opD.celAng = 0;
    var bE = braco(OMB_E[0], OMB_E[1], ae, be, mangaT, mangaTK, cor.peleT, cor.peleTK, o.roupa.longa, opE);
    var bD = braco(OMB_D[0], OMB_D[1], ad, bd, manga, mangaK, pele, cor.peleK, o.roupa.longa, opD);
    if (!p.fe) sup += bE;
    sup += tronco(o, cor, V);
    if (o._ac.mochila) sup += mochilaAlca(cor);
    if (o._ac.bolsa) sup += bolsa(cor);
    // cabeça
    var cab = '';
    var orelha = E(30, -122, 6, 8, pele, cor.peleK) + Ln('M30 -126q-3 3 0 7', cor.peleK, 1.3);
    var orelhaFrente = !o._bone && (o.cabelo.estilo === 'calvo' || o.cabelo.estilo === 'curto' || o.cabelo.estilo === 'coque');
    if (!orelhaFrente) cab += orelha;
    cab += E(HX, HY, RX, RY, pele, cor.peleK) + E(HX, HY, RX, RY, 'url(#' + V.c + ')');                // cabeça + volume
    cab += rosto(o, x, t, cor);
    if (o.bigode) cab += P('M-24 -106q4 -4 9 -1q5 -3 9 1q-3 3 -9 1q-6 2 -9 -1Z', cor.cab, esc(cor.cab, .45), 1.1);
    cab += cabeloFrente(o, cor, V);
    if (orelhaFrente) cab += orelha;
    if (o._bone) cab += E(-18, -134, 22, 5, '#2a1209', 0, 0, ' opacity=".14"') + bone(cor, V);   // sombra da aba na testa
    cab += sobrancelhas(x, cor);
    if (o.oculos) cab += oculos();
    if (o.fone) cab += fone(cor);
    cab += extrasRosto(x, t);
    sup += G_(trCab, cab);
    if (p.fe) {
      if (p.nome === 'segura' || p.nome === 'sentado') {
        var m = posMao(OMB_D[0], OMB_D[1], ad, bd), m2 = posMao(OMB_E[0], OMB_E[1], ae, be);
        sup += bE + item(o.item, (m[0] + m2[0]) / 2, (m[1] + m2[1]) / 2 - 4);
      } else sup += bE;
    }
    sup += bD;
    corpo += G_('translate(0 ' + r1(oy + respira * .4) + ')', sup);
    if (coxas) corpo += coxas + (p.fe ? '' : '');

    s += G_('translate(' + r1(dx) + ' ' + r1(-pulo) + ') rotate(' + r1(rot) + ' 0 -40)', corpo);
    var g = o.vira < 0 ? G_('scale(-1 1)', s) : s;
    if (o.x !== undefined || o.esc !== undefined) {
      var e_ = o.esc || 1;
      return '<g transform="translate(' + r1(o.x || 0) + ' ' + r1(o.y || 0) + ') scale(' + e_ + ')">' + g + '</g>';
    }
    return '<g>' + g + '</g>';
  }

  // ---------- âncoras: onde colocar efeitos em relação ao personagem ----------
  function ancora(opts, x, y, e) {
    opts = opts || {}; e = e || 1; x = x || 0; y = y || 0;
    var v = opts.vira === -1 ? -1 : 1, oy = (opts.pose === 'sentado') ? 22 : 7;
    var f = function (lx, ly) { return { x: r1(x + lx * v * e), y: r1(y + ly * e) }; };
    var h = function (lx, ly) { return f(lx * ESC_CAB, (ly + 94) * ESC_CAB - 94 + oy); };   // ponto da cabeça
    var bl = h(HX, -190); bl.x = r1(x + 48 * e);   // balão sempre à direita, acima da cabeça (não espelha)
    return { cabeca: h(HX, HY), topo: h(HX, -172), balao: bl, orelhaE: h(-42, -122), orelhaD: h(34, -122), mao: f(OMB_D[0] + 4, -52 + oy), pes: f(0, 0) };
  }

  // ---------- efeitos (coordenadas absolutas da cena) ----------
  function exclam(x, y, h) {   // ponto de exclamação desenhado (sem depender de fonte)
    return P('M' + (x - 4.5) + ' ' + (y - h) + 'h9l-2 ' + (h - 12) + 'h-5Z', LAR, esc(LAR, .25), 1.5) + C(x, y - 3, 4.2, LAR);
  }
  function balao(dupla, t, escala) {
    var w = dupla ? 52 : 40;
    var s = P('M' + (-w) + ' -66h' + (2 * w) + 'a16 16 0 0 1 16 16v28a16 16 0 0 1 -16 16h-' + (w - 14) + 'l-20 18v-18h-' + (w + 6) + 'a16 16 0 0 1 -16 -16v-28a16 16 0 0 1 16 -16Z', '#FFFAF2', LAR, 5);
    if (dupla) s += exclam(-14, -16, 40) + exclam(14, -16, 40); else s += exclam(0, -16, 40);
    s += Ln('M' + (-w - 12) + ' -66l-12 -10M' + (-w + 6) + ' -78l-5 -14M' + (w + 12) + ' -66l12 -10', LAR, 5);
    return s;
  }
  function efeito(nome, x, y, t, e) {
    e = e || 1; t = t || 0;
    var s = '', i, q, a;
    switch (nome) {
      case 'alerta': {   // balão "!" (cauda aponta para baixo-esquerda: posicione acima/à direita da cabeça)
        var pop = 1 + Math.max(0, sin(t * 6)) * .06;
        return G_('translate(' + r1(x) + ' ' + r1(y) + ') scale(' + r1(e * pop) + ') rotate(' + r1(sin(t * 5) * 5) + ')', balao(false, t));
      }
      case 'alerta2': {  // "!!" tremendo (retorno bravo)
        return G_('translate(' + r1(x + sin(t * 40) * 3 * e) + ' ' + r1(y) + ') scale(' + e + ') rotate(' + r1(sin(t * 22) * 7) + ')', balao(true, t));
      }
      case 'vapor': {    // fumaça saindo das DUAS orelhas: x,y = centro da cabeça
        for (var sx = -1; sx <= 1; sx += 2) for (i = 0; i < 3; i++) {
          q = (t * 1.3 + i / 3) % 1;
          s += C(x + sx * (44 + q * 34) * e, y - (q * 46) * e, (6 + q * 11) * e, '#FFFAF2', '#c9bba8', 1.5 * e, ' opacity="' + r1(1 - q) + '"');
        }
        return s;
      }
      case 'fumaca': {   // coluna de fumaça (aparelho queimando): x,y = base
        for (i = 0; i < 5; i++) {
          q = (t * .7 + i / 5) % 1;
          s += C(x + sin(q * 7 + i) * 10 * e, y - q * 140 * e, (9 + q * 22) * e, q < .25 ? '#8b8178' : '#d9d2c7', 0, 0, ' opacity="' + r1((1 - q) * .85) + '"');
        }
        return s;
      }
      case 'estrelas': { // explosão de estrelas (comemoração): x,y = centro
        for (i = 0; i < 8; i++) {
          q = (t * .8 + i / 8) % 1; a = i * 45 * RAD + .3;
          s += G_('translate(' + r1(x + cos(a) * (40 + q * 90) * e) + ' ' + r1(y + sin(a) * (30 + q * 70) * e) + ') scale(' + r1(e * (.7 + q * .6)) + ') rotate(' + r1(q * 90) + ')',
            P('M0 -11L3.2 -3.4L11 -3.2L5 1.8L7 10L0 5.4L-7 10L-5 1.8L-11 -3.2L-3.2 -3.4Z', i % 2 ? '#FFD23F' : LAR, i % 2 ? '#d49a00' : esc(LAR, .3), 1.2, ' opacity="' + r1(1 - q) + '"'));
        }
        return s;
      }
      case 'gota': {     // gota de suor caindo: x,y = têmpora
        q = (t * .9) % 1;
        return G_('translate(' + r1(x) + ' ' + r1(y + q * 14 * e) + ') scale(' + e + ')', P('M0 -9q7 10 0 14q-7 -4 0 -14z', '#A8E0F2', '#4E9FC0', 1.4, ' opacity="' + r1(1 - q * .6) + '"'));
      }
      case 'zzz': {
        for (i = 0; i < 3; i++) {
          q = (t * .5 + i / 3) % 1; var k = (.6 + q * .7) * e;
          s += G_('translate(' + r1(x + q * 30 * e) + ' ' + r1(y - q * 60 * e) + ') scale(' + r1(k) + ')', Ln('M-6 -6h12l-12 12h12', TEAL2, 3, ' opacity="' + r1(1 - q) + '"'));
        }
        return s;
      }
      case 'faisca': {   // faísca elétrica (gambiarra)
        var fl = Math.floor(t * 12) % 3;
        for (i = 0; i < 5; i++) {
          a = (i * 72 + fl * 25) * RAD; var r = (14 + ((i + fl) % 3) * 6) * e;
          s += Ln('M' + r1(x + cos(a) * 6 * e) + ' ' + r1(y + sin(a) * 6 * e) + 'L' + r1(x + cos(a + .25) * r * .6) + ' ' + r1(y + sin(a + .25) * r * .6) + 'L' + r1(x + cos(a) * r) + ' ' + r1(y + sin(a) * r), '#FFD23F', 3 * e);
        }
        return s + C(x, y, 5 * e, '#fff6c2');
      }
      case 'coracao': {
        q = (t * .7) % 1;
        return G_('translate(' + r1(x) + ' ' + r1(y - q * 40 * e) + ') scale(' + r1(e * (1 + q * .3)) + ')', P('M0 6C-14 -4 -8 -14 0 -7C8 -14 14 -4 0 6Z', '#F06B5B', '#b63c2f', 1.4, ' opacity="' + r1(1 - q) + '"'));
      }
    }
    return '';
  }

  // ---------- presets ----------
  var PRESETS = {
    tecnico: { tipo: 'tecnico', pele: '#F2BE96', cabelo: { cor: '#5A3420', estilo: 'cacheado' }, roupa: { cor: TEAL, cor2: '#2E3447' } },
    tecnica: { tipo: 'tecnico', pele: '#C98B5E', cabelo: { cor: '#2F1D14', estilo: 'liso_longo' }, roupa: { cor: TEAL, cor2: '#2E3447' } },
    adm: { tipo: 'adm', pele: '#8D5A3B', cabelo: { cor: '#1F1410', estilo: 'coque' }, roupa: { cor: '#FFF3E0', cor2: TEAL2, baixo: 'saia' }, fone: true },
    cliente_mochila: { tipo: 'cliente', pele: '#7A4A2E', cabelo: { cor: '#1F1410', estilo: 'cacheado' }, roupa: { cor: '#FFFAF2', cor2: TEAL, baixo: 'bermuda', det: LAR }, acessorio: 'mochila', mochila: '#2E3447', item: null, celular: true },
    cliente_mulher: { tipo: 'cliente', pele: '#F7D2B4', cabelo: { cor: '#8A5A34', estilo: 'liso_longo' }, roupa: { cor: '#EE7B6A', cor2: '#3E6FA8', det: '#FFF3E0', estampa: false }, acessorio: 'bolsa', bolsaCor: '#B5653A' },
    cliente_idoso: { tipo: 'cliente', pele: '#E2A983', cabelo: { cor: '#CFC9C0', estilo: 'calvo' }, roupa: { cor: '#8E6BB0', cor2: '#6B5A4A', tipo: 'camisa', longa: true }, oculos: true, bigode: true, tenis: '#6B4A33', sola: '#3B2A20' },
    cliente_moco: { tipo: 'cliente', pele: '#F2BE96', cabelo: { cor: '#D9A441', estilo: 'curto' }, roupa: { cor: '#5B8DEF', cor2: '#2E3447', det: '#FFD23F' }, acessorio: 'celular' }
  };
  // o preset 'cliente_mochila' usa mochila; o celular vai na mão quando acessorio='celular'
  PRESETS.cliente_mochila.acessorio = ['mochila', 'celular'];

  function preset(nome, extra) {
    var b = PRESETS[nome] || PRESETS.tecnico, r = {};
    for (var k in b) r[k] = b[k];
    if (extra) for (var k2 in extra) r[k2] = extra[k2];
    return r;
  }
  // cliente aleatório (determinístico pela semente)
  function aleatorio(seed) {
    var s = seed || 1; var rnd = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    var pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    var est = pick(['cacheado', 'liso_longo', 'coque', 'curto', 'curto', 'calvo']);
    return {
      tipo: 'cliente', seed: seed, pele: pick(['#F7D2B4', '#F2BE96', '#E2A983', '#C98B5E', '#8D5A3B', '#6B4128']),
      cabelo: { cor: est === 'calvo' ? pick(['#CFC9C0', '#9a9086']) : pick(['#1F1410', '#2F1D14', '#5A3420', '#8A5A34', '#D9A441']), estilo: est },
      roupa: { cor: pick(['#EE7B6A', '#5B8DEF', '#F2B035', '#8E6BB0', '#FFFAF2', '#7BC47F', '#E86A9A']), cor2: pick(['#3E6FA8', '#2E3447', '#6B5A4A', '#1F9E95']), det: pick([LAR, '#FFF3E0', '#FFD23F']), baixo: pick(['calca', 'calca', 'bermuda', 'saia']) },
      acessorio: pick([null, 'mochila', 'bolsa', 'celular']), oculos: est === 'calvo' || rnd() < .15, bigode: est === 'calvo' && rnd() < .5
    };
  }

  G.CHIBI = {
    versao: '1.0',
    desenha: desenha, efeito: efeito, defs: defs, ancora: ancora, preset: preset, aleatorio: aleatorio,
    EXPRESSOES: Object.keys(EXPR), POSES_NOMES: Object.keys(POSES), POSES: POSES, EXPR: EXPR, SUGESTAO: SUGESTAO,
    PRESETS: PRESETS, ALTURA: 178, DIR: DIR
  };
})(typeof window !== 'undefined' ? window : this);

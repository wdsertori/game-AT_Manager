/* =====================================================================
   abertura.js — telas iniciais e abertura da empresa (fachada isométrica)
   Jogo "Mestre da Gambiarra Tycoon". JS puro de navegador, sem módulos.
   Depende só de CHIBI (kit_chibi.js) e ISO (kit_iso.js). Expõe ABERT.
   Coordenadas das fachadas = pixels das imagens fach_*.webp (1024x1536).
   Nenhuma função mexe no estado do jogo: devolvem strings SVG/HTML,
   exceto animaAbre/placa, que só escrevem no elemento recebido.
   ===================================================================== */
(function (G) {
  'use strict';
  var IW = 1024, IH = 1536, CREME = '#FFF3E0', TEAL = '#1F9E95', TEAL2 = '#16766f', LAR = '#F28C38', OL = '#3B2A20';
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  var escH = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cid = 0;

  // ---------- medidas de cada fachada ----------
  // porta: canto de cima à esquerda (x,y), largura w ao longo da parede, altura h, inclinação k da parede
  // placa: centro (cx,cy), área útil w x h, inclinação k
  // foco: retângulo que sempre tem de aparecer (placa + porta); focoL: mais justo, para telas deitadas (celular)
  // anda: linha da calçada (para gente), esc: escala das pessoas
  var F = [
    { nome: 'garagem', img: 'fach_garagem.webp', tipo: 'enrolar',
      porta: { x: 605, y: 666, w: 240, h: 298, k: -0.5625 },
      placa: { cx: 690, cy: 476, w: 330, h: 92, k: -0.53 },
      lado: 'esq', foco: [430, 270, 950, 1010], focoL: [470, 300, 930, 900], anda: [[300, 1215], [960, 850]], esc: 1.1, cor: '#CDBBA8' },
    { nome: 'loja', img: 'fach_loja.webp', tipo: 'vidro',
      porta: { x: 360, y: 750, w: 168, h: 345, k: -0.576 },
      placa: { cx: 616, cy: 440, w: 380, h: 92, k: -0.53 },
      lado: 'dir', foco: [320, 230, 900, 1120], focoL: [340, 280, 880, 960], anda: [[420, 1240], [1010, 905]], esc: 1.1, cor: '#f3c98a' },
    { nome: 'galpao', img: 'fach_galpao.webp', tipo: 'secoes',
      porta: { x: 519, y: 656, w: 356, h: 344, k: -0.507 },
      placa: { cx: 646, cy: 440, w: 440, h: 104, k: -0.49 },
      lado: 'esq', foco: [330, 200, 970, 1040], focoL: [380, 240, 940, 900], anda: [[380, 1215], [990, 880]], esc: 1.1, cor: TEAL }
  ];
  F.forEach(function (d) { d.W = IW; d.H = IH; d.vert = true; d.fora = [1, 0.57]; });
  // panorâmicas 2048x1024 (rua dos lados): usadas quando a tela é mais deitada que ~1,1
  // anda: segmento da calçada em frente à porta (gente.u 0..1), fora: direção "para a rua" (gente.lado e luz no chão)
  var P = [
    { nome: 'garagem', img: 'pano_garagem.webp', tipo: 'enrolar', W: 2048, H: 1024, lado: 'esq',
      porta: { x: 965, y: 540, w: 230, h: 202, k: 0.313 },
      placa: { cx: 1073, cy: 480, w: 215, h: 70, k: 0.235 },
      foco: [900, 370, 1250, 850], anda: [[880, 790], [1250, 870]], fora: [-0.62, 0.42], esc: 0.72 },
    { nome: 'loja', img: 'pano_loja.webp', tipo: 'batente', W: 2048, H: 1024, lado: 'dir',
      porta: { x: 952, y: 565, w: 146, h: 212, k: 0 },
      placa: { cx: 1031, cy: 337, w: 262, h: 76, k: 0 },
      foco: [850, 255, 1215, 830], anda: [[780, 850], [1330, 850]], fora: [0, 0.6], esc: 0.74 },
    { nome: 'galpao', img: 'pano_galpao.webp', tipo: 'secoes', W: 2048, H: 1024, lado: 'esq',
      porta: { x: 881, y: 490, w: 184, h: 205, k: -0.206 },
      placa: { cx: 980, cy: 368, w: 188, h: 74, k: -0.14 },
      foco: [840, 290, 1120, 740], anda: [[760, 770], [1230, 680]], fora: [0.3, 0.55], esc: 0.72 }
  ];
  // interiores vistos pelo vão (768x1024; box = parte de dentro da moldura de madeira)
  var INT = { garagem: { img: 'int_garagem.webp', box: [74, 144, 628, 774] }, loja: { img: 'int_loja.webp', box: [64, 136, 642, 782] }, galpao: { img: 'int_galpao.webp', box: [60, 140, 652, 778] } };
  [F, P].forEach(function (L) { L[0].int = INT.garagem; L[1].int = INT.loja; L[2].int = INT.galpao; });
  var LIMPANO = 1.1; // proporção (largura/altura) a partir da qual a panorâmica entra
  function forma(pr, asp, o) {
    var f = o && o.forma; if (f === 'pano') return P[pr]; if (f === 'vert') return F[pr];
    return asp >= LIMPANO ? P[pr] : F[pr];
  }

  // ---------- utilidades ----------
  function cantos(P) { // 4 cantos da porta em coordenadas da imagem
    return [[P.x, P.y], [P.x + P.w, P.y + P.k * P.w], [P.x + P.w, P.y + P.k * P.w + P.h], [P.x, P.y + P.h]];
  }
  function poli(pts) { return pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join(' '); }
  function centroPorta(P) { return [P.x + P.w / 2, P.y + P.k * P.w / 2 + P.h / 2]; }
  // viewBox que mostra o foco inteiro numa tela de proporção asp (largura/altura)
  function vbFoco(pr, asp, folga, D) {
    D = D || forma(pr, asp);
    if (!D.vert) return vbPano(D, asp, folga);
    var IW = D.W, IH = D.H;
    var f = asp > 1.25 ? D.focoL : D.foco, fw = f[2] - f[0], fh = f[3] - f[1], cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2, w, h;
    folga = folga || 1.04; fw *= folga; fh *= folga;
    if (fw / fh > asp) { w = fw; h = fw / asp; } else { h = fh; w = fh * asp; }
    if (h > IH) { h = IH; w = h * asp; }
    // tela muito deitada: não deixa a arte ficar pequenina no meio do fundo; corta embaixo e prioriza a placa
    var WMAX = 1120;
    if (w > WMAX) { w = WMAX; h = w / asp; cy = Math.max(D.placa.cy - 40 + h / 2 - 160, D.placa.cy + h * 0.18); }
    var y = Math.max(0, Math.min(IH - h, cy - h / 2)), x = cx - w / 2;
    if (w <= IW) x = Math.max(0, Math.min(IW - w, x)); // cabe na arte: não mostra a borda
    else x = (IW - w) / 2 + (cx - IW / 2) * 0.4;        // tela larga: centraliza a arte, puxando um pouco para o foco
    return [x, y, w, h];
  }
  // panorâmica: mostra o foco e completa com a rua; nunca sai da imagem
  function vbPano(D, asp, folga) {
    var f = D.foco, fw = (f[2] - f[0]) * (folga || 1.12), fh = (f[3] - f[1]) * (folga || 1.12), cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2, w, h;
    if (fw / fh > asp) { w = fw; h = fw / asp; } else { h = fh; w = fh * asp; }
    if (w > D.W) { w = D.W; h = w / asp; }
    if (h > D.H) { h = D.H; w = h * asp; }
    if (h < fh) cy = Math.max(D.placa.cy + h * 0.2, D.placa.cy - D.placa.h + h / 2 - 20); // baixa demais: prioriza a placa e o alto da porta
    return [Math.max(0, Math.min(D.W - w, cx - w / 2)), Math.max(0, Math.min(D.H - h, cy - h / 2)), w, h];
  }
  // faixa do cabeçalho: centrada na placa
  function vbPlaca(D, asp) {
    var h = D.placa.h * 3, w = h * asp;
    if (w > D.W) { w = D.W; h = w / asp; }
    return [Math.max(0, Math.min(D.W - w, D.placa.cx - w / 2)), Math.max(0, Math.min(D.H - h, D.placa.cy - h / 2)), w, h];
  }
  function vbPorta(pr, asp, D) { // enquadra só o vão (fim do zoom)
    D = D || forma(pr, asp);
    var P = D.porta, c = cantos(P), xs = c.map(function (p) { return p[0]; }), ys = c.map(function (p) { return p[1]; });
    // termina por dentro do vão: só o interior na tela (o retângulo cabe no paralelogramo da porta)
    var W0 = P.w * 0.86, H0 = (P.h - Math.abs(P.k) * P.w) * 0.94, m = centroPorta(P), w, h;
    if (asp > W0 / H0) { w = W0; h = W0 / asp; } else { h = H0; w = H0 * asp; }
    // tela deitada: a janela final é baixa; sobe para a parede do fundo (acima da cabeça de quem está no vão)
    if (h < H0) m = [m[0], m[1] - H0 / 2 + h / 2 + H0 * 0.04];
    return [m[0] - w / 2, m[1] - h / 2, w, h];
  }

  // ---------- nome na placa: encolhe e quebra em 2 linhas se precisar ----------
  var FONTE = "'Baloo 2','Fredoka','Nunito','Barlow Condensed',system-ui,sans-serif";
  var LARG = 0.56; // largura média de uma letra em em (Baloo 2 800)
  function linhas(nome) {
    var t = String(nome || '').replace(/\s+/g, ' ').trim();
    var um = { l: [t], fs: 0 }, dois = null, i, best = -1, melhor = 1e9;
    var pal = t.split(' ');
    if (pal.length > 1) {
      for (i = 1; i < pal.length; i++) { var a = pal.slice(0, i).join(' '), b = pal.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < melhor) { melhor = m; best = i; } }
      dois = { l: [pal.slice(0, best).join(' '), pal.slice(best).join(' ')] };
    }
    return [um, dois];
  }
  function placaSVG(pr, nome, D) {
    var PL = (D || F[pr]).placa, t = String(nome || '').trim();
    if (!t) return '';
    var op = linhas(t), um = op[0], dois = op[1];
    um.fs = Math.min(PL.h * 0.86, PL.w / (LARG * Math.max(3, t.length)));
    if (dois) { var m = Math.max(dois.l[0].length, dois.l[1].length); dois.fs = Math.min(PL.h * 0.47, PL.w / (LARG * Math.max(3, m))); }
    var esc = dois && dois.fs > um.fs * 1.12 ? dois : um, fs = esc.fs, n = esc.l.length, s = '';
    esc.l.forEach(function (ln, i) {
      // textLength fixa a largura: o nome cabe na placa seja qual for a fonte carregada
      var y = (i - (n - 1) / 2) * fs * 1.02, est = Math.min(PL.w, ln.length * LARG * fs), tl = ' textLength="' + r1(est) + '" lengthAdjust="spacingAndGlyphs"';
      var base = '<text x="0" y="' + r1(y) + '" text-anchor="middle" dominant-baseline="central" font-family="' + FONTE + '" font-weight="800" font-size="' + r1(fs) + '"' + tl;
      s += base + ' dx="0" dy="' + r1(fs * 0.07) + '" fill="#3B2A20" opacity=".22">' + escH(ln) + '</text>';
      s += base + ' fill="' + TEAL2 + '" stroke="' + CREME + '" stroke-width="' + r1(Math.max(3, fs * 0.1)) + '" stroke-linejoin="round" paint-order="stroke">' + escH(ln) + '</text>';
    });
    return '<g transform="matrix(1 ' + PL.k + ' 0 1 ' + PL.cx + ' ' + PL.cy + ')">' + s + '</g>';
  }

  // ---------- interior visto pelo vão ----------
  function interior(pr, P, id, D, base) {
    var w = P.w, h = P.h, s = '';
    if (D && D.int) {
      // foto do interior recortada na moldura, cobrindo o vão no plano da parede (verticais em pé)
      var b = D.int.box, al = w / h > b[2] / b[3] ? 'xMidYMid slice' : 'xMidYMax slice';
      s += '<svg width="' + w + '" height="' + h + '" viewBox="' + b.join(' ') + '" preserveAspectRatio="' + al + '"><image href="' + base + D.int.img + '" width="768" height="1024"/></svg>';
      s += '<rect width="' + w + '" height="' + h + '" fill="#FFD9A0" opacity=".08"/>';
      s += '<rect width="' + w + '" height="' + r1(h * 0.14) + '" fill="url(#' + id + '-som)"/>';
      s += '<rect width="' + r1(w * 0.05) + '" height="' + h + '" fill="#2a1a10" opacity=".22"/><rect x="' + r1(w * 0.95) + '" width="' + r1(w * 0.05) + '" height="' + h + '" fill="#2a1a10" opacity=".14"/>';
      return '<g transform="matrix(1 ' + P.k + ' 0 1 ' + P.x + ' ' + P.y + ')">' + s + '</g>';
    }
    s += '<rect width="' + w + '" height="' + h + '" fill="url(#' + id + '-in)"/>';
    // parede do fundo: prateleira com caixas e ferramentas
    var sx = w * 0.12, sw = w * 0.5, sy = h * 0.2;
    s += '<rect x="' + r1(sx) + '" y="' + r1(sy) + '" width="' + r1(sw) + '" height="' + r1(h * 0.42) + '" rx="6" fill="#8a5a34" opacity=".55"/>';
    for (var i = 0; i < 3; i++) {
      var yy = sy + h * (0.13 + i * 0.13);
      s += '<rect x="' + r1(sx - 4) + '" y="' + r1(yy) + '" width="' + r1(sw + 8) + '" height="7" rx="3" fill="#6b3f22"/>';
      var cs = [[LAR, 0.08], [TEAL, 0.38], ['#F2C230', 0.7]];
      cs.forEach(function (c, j) { if ((i + j) % 3 !== 2) s += '<rect x="' + r1(sx + sw * c[1]) + '" y="' + r1(yy - h * 0.085) + '" width="' + r1(sw * 0.22) + '" height="' + r1(h * 0.085) + '" rx="4" fill="' + c[0] + '" stroke="' + OL + '" stroke-width="2" opacity=".85"/>'; });
    }
    // piso: tábuas que fogem para o fundo
    for (var j = 1; j < 5; j++) s += '<path d="M' + r1(w * j / 5) + ' ' + r1(h * 0.65) + 'L' + r1(w * (j / 5 - 0.5) * 1.6 + w * 0.5) + ' ' + h + '" stroke="#D9A866" stroke-width="2" opacity=".6"/>';
    s += '<path d="M0 ' + r1(h * 0.65) + 'H' + w + '" stroke="#B9773F" stroke-width="3" opacity=".5"/>';
    // bancada à direita
    s += '<rect x="' + r1(w * 0.62) + '" y="' + r1(h * 0.6) + '" width="' + r1(w * 0.4) + '" height="' + r1(h * 0.12) + '" rx="6" fill="#c98f52" stroke="' + OL + '" stroke-width="2.5"/>';
    s += '<rect x="' + r1(w * 0.66) + '" y="' + r1(h * 0.72) + '" width="' + r1(w * 0.32) + '" height="' + r1(h * 0.24) + '" fill="#9c6436" stroke="' + OL + '" stroke-width="2.5"/>';
    // luminária pendurada com halo
    s += '<path d="M' + r1(w * 0.5) + ' 0v' + r1(h * 0.1) + '" stroke="' + OL + '" stroke-width="3"/><circle cx="' + r1(w * 0.5) + '" cy="' + r1(h * 0.15) + '" r="' + r1(h * 0.17) + '" fill="url(#' + id + '-hal)"/>';
    s += '<path d="M' + r1(w * 0.5 - 16) + ' ' + r1(h * 0.14) + 'q16-18 32 0z" fill="' + TEAL2 + '" stroke="' + OL + '" stroke-width="2"/>';
    // sombra do batente em cima e nas laterais (luz vem de dentro e de cima)
    s += '<rect width="' + w + '" height="' + r1(h * 0.16) + '" fill="url(#' + id + '-som)"/>';
    s += '<rect width="10" height="' + h + '" fill="#2a1a10" opacity=".28"/><rect x="' + (w - 10) + '" width="10" height="' + h + '" fill="#2a1a10" opacity=".18"/>';
    return '<g transform="matrix(1 ' + P.k + ' 0 1 ' + P.x + ' ' + P.y + ')">' + s + '</g>';
  }
  function defsPorta(id) {
    return '<linearGradient id="' + id + '-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9773F"/><stop offset=".5" stop-color="#F0B66E"/><stop offset=".64" stop-color="#F6CC8E"/><stop offset=".66" stop-color="#FBE0B2"/><stop offset="1" stop-color="#FFEBC8"/></linearGradient>' +
      '<radialGradient id="' + id + '-hal"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + '-som" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3018" stop-opacity=".5"/><stop offset="1" stop-color="#2a1a10" stop-opacity="0"/></linearGradient>';
  }

  // folha de porta girando na dobradiça (hx,hy): s=1 dobradiça à esquerda, -1 à direita; p 0..1
  function giro(hx, hy, sn, k, p) {
    var a = p * 1.35, c = Math.cos(a), e = k * (c - 1) + sn * Math.sin(a) * 0.32;
    return 'translate(' + r1(hx) + ' ' + r1(hy) + ') matrix(' + c.toFixed(3) + ' ' + e.toFixed(3) + ' 0 1 0 0) translate(' + r1(-hx) + ' ' + r1(-hy) + ')';
  }
  // ---------- fachada ----------
  // o: {nome, porta 0..1, t, gente:[{p:'cliente_mulher'|obj, u:0..1, lado:-1|1, e, pose, vira}], dentro: obj chibi,
  //     convite: true (bolinha "Toque para abrir"), asp ou w/h (proporção da tela), base: pasta das imagens, id}
  function fachada(pr, o) {
    o = o || {}; pr = Math.max(0, Math.min(2, pr | 0));
    var asp = o.asp || (o.w && o.h ? o.w / o.h : 1.48), D = forma(pr, asp, o), IW = D.W, IH = D.H;
    var P = D.porta, p = Math.max(0, Math.min(1, +o.porta || 0)), t = o.t || 0;
    var id = o.id || ('ab' + (++cid)), base = o.base != null ? o.base : ABERT.base;
    var vb = o.vb || vbFoco(pr, asp, 0, D);
    var href = base + D.img, c = cantos(P), m = centroPorta(P);
    var s = '<svg class="ab-fach" data-pr="' + pr + '" data-forma="' + (D.vert ? 'vert' : 'pano') + '" data-id="' + id + '" viewBox="' + vb.map(r1).join(' ') + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Fachada da empresa ' + escH(o.nome || '') + '" font-family="' + FONTE + '">';
    s += '<defs>' + defsPorta(id) +
      '<linearGradient id="' + id + '-fx" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="' + id + '-mk" maskUnits="userSpaceOnUse" x="0" y="0" width="' + IW + '" height="' + IH + '"><rect width="' + IW + '" height="' + IH + '" fill="url(#' + id + '-fx)"/></mask>' +
      '<clipPath id="' + id + '-v"><polygon points="' + poli(c) + '"/></clipPath>' +
      '<clipPath id="' + id + '-a"><polygon points="' + poli([c[0], [c[0][0] + P.w / 2, c[0][1] + P.k * P.w / 2], [c[3][0] + P.w / 2, c[3][1] + P.k * P.w / 2], c[3]]) + '"/></clipPath>' +
      '<clipPath id="' + id + '-b"><polygon points="' + poli([[c[0][0] + P.w / 2, c[0][1] + P.k * P.w / 2], c[1], c[2], [c[3][0] + P.w / 2, c[3][1] + P.k * P.w / 2]]) + '"/></clipPath>' +
      '<filter id="' + id + '-bl" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="' + r1(P.w * 0.05) + '"/></filter>' +
      '<radialGradient id="' + id + '-lz"><stop offset="0" stop-color="#FFD58A" stop-opacity=".7"/><stop offset=".6" stop-color="#FFD58A" stop-opacity=".25"/><stop offset="1" stop-color="#FFD58A" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // fundo além da imagem (telas muito largas): creme com manchas como as da arte
    s += '<rect x="' + r1(vb[0] - 10) + '" y="' + r1(vb[1] - 10) + '" width="' + r1(vb[2] + 20) + '" height="' + r1(vb[3] + 20) + '" fill="#FCEBD6"/>';
    if (D.vert && (vb[0] < 0 || vb[0] + vb[2] > IW)) {
      s += '<path d="M-60 120q-160 40-200 180t-240 120v-420h440z" fill="#CBE8D9"/><ellipse cx="-260" cy="1160" rx="300" ry="170" fill="#CBE8D9"/><ellipse cx="-120" cy="760" rx="160" ry="110" fill="#FFDDB6"/>';
      s += '<ellipse cx="1300" cy="300" rx="320" ry="190" fill="#CBE8D9"/><ellipse cx="1220" cy="1180" rx="260" ry="160" fill="#FFDDB6"/><ellipse cx="1400" cy="820" rx="150" ry="100" fill="#CBE8D9"/>';
    }
    s += '<image href="' + href + '" width="' + IW + '" height="' + IH + '"' + (D.vert ? ' mask="url(#' + id + '-mk)"' : '') + '/>';
    // porta: o vão com o interior e a porta (recortada da própria arte) andando
    var op = p > 0 ? 1 : 0, vet;
    s += '<g clip-path="url(#' + id + '-v)"><g data-o="1" opacity="' + op + '">' + (D.tipo === 'batente' && !D.int ?
      '<image href="' + href + '" width="' + IW + '" height="' + IH + '" filter="url(#' + id + '-bl)"/><polygon points="' + poli(c) + '" fill="#FFE2A8" opacity=".35"/>' +
      '<polygon points="' + poli([c[0], c[1], [c[1][0], c[1][1] + P.h * 0.14], [c[0][0], c[0][1] + P.h * 0.14]]) + '" fill="#5a3018" opacity=".25"/>' : interior(pr, P, id, D, base));
    if (o.dentro && G.CHIBI) {
      var dx = P.w * (P.w / P.h > 0.7 ? 0.3 : 0.1), bx = m[0] - dx, by = m[1] + P.h / 2 - P.k * dx - 6, ec = Math.min(P.h * 0.56, P.w * 1.1) / 178; // de lado no vão: o interior aparece no fim do zoom
      s += G.CHIBI.desenha(Object.assign({ e: 'feliz', pose: 'tchau', vira: 1, t: t }, o.dentro, { x: r1(bx), y: r1(by), esc: r1(ec * 100) / 100 }));
    }
    s += '</g>';
    if (D.tipo === 'batente') s += '</g>'; // as folhas giram para fora: ficam fora do recorte do vão
    if (D.tipo === 'batente') {
      // duas folhas de vidro com dobradiça nas laterais, abrindo para a rua
      s += '<g data-sw="' + r1(c[0][0]) + ' ' + r1(c[0][1]) + ' 1 ' + P.k + '" transform="' + giro(c[0][0], c[0][1], 1, P.k, p) + '"><image href="' + href + '" width="' + IW + '" height="' + IH + '" clip-path="url(#' + id + '-a)"/>' +
        '<g data-o="1" opacity="' + op + '"><polygon points="' + poli([c[0], [c[0][0] + P.w / 2, c[0][1] + P.k * P.w / 2], [c[3][0] + P.w / 2, c[3][1] + P.k * P.w / 2], c[3]]) + '" fill="#3B2A20" opacity=".12"/></g></g>';
      s += '<g data-sw="' + r1(c[1][0]) + ' ' + r1(c[1][1]) + ' -1 ' + P.k + '" transform="' + giro(c[1][0], c[1][1], -1, P.k, p) + '"><image href="' + href + '" width="' + IW + '" height="' + IH + '" clip-path="url(#' + id + '-b)"/>' +
        '<g data-o="1" opacity="' + op + '"><polygon points="' + poli([[c[0][0] + P.w / 2, c[0][1] + P.k * P.w / 2], c[1], c[2], [c[3][0] + P.w / 2, c[3][1] + P.k * P.w / 2]]) + '" fill="#3B2A20" opacity=".12"/></g></g>';
    } else if (D.tipo === 'vidro') {
      var d = P.w / 2 * 0.96;
      s += '<g data-v="' + r1(-d) + ' ' + r1(-d * P.k) + '" transform="translate(' + r1(-d * p) + ' ' + r1(-d * P.k * p) + ')"><image href="' + href + '" width="' + IW + '" height="' + IH + '" clip-path="url(#' + id + '-a)"/></g>';
      s += '<g data-v="' + r1(d) + ' ' + r1(d * P.k) + '" transform="translate(' + r1(d * p) + ' ' + r1(d * P.k * p) + ')"><image href="' + href + '" width="' + IW + '" height="' + IH + '" clip-path="url(#' + id + '-b)"/></g>';
    } else {
      vet = -(P.h + 6);
      s += '<g data-v="0 ' + vet + '" transform="translate(0 ' + r1(vet * p) + ')"><image href="' + href + '" width="' + IW + '" height="' + IH + '" clip-path="url(#' + id + '-v)"/>' +
        '<g data-o="1" opacity="' + op + '"><polygon points="' + poli([[c[3][0], c[3][1] - 7], [c[2][0], c[2][1] - 7], c[2], c[3]]) + '" fill="' + OL + '" opacity=".55"/></g></g>';
    }
    if (D.tipo !== 'batente') s += '</g>';
    // luz de dentro derramando na calçada: elipse no plano do chão (u ao longo da parede, v para fora)
    s += '<g data-o="1" opacity="' + op + '" style="mix-blend-mode:screen"><g transform="matrix(1 ' + P.k + ' ' + D.fora[0] + ' ' + D.fora[1] + ' ' + r1(c[3][0]) + ' ' + r1(c[3][1]) + ')">' +
      '<clipPath id="' + id + '-ch"><rect x="-600" y="0" width="1600" height="900"/></clipPath>' +
      '<ellipse cx="' + r1(P.w / 2) + '" cy="0" rx="' + r1(P.w * 0.75) + '" ry="' + r1(Math.min(220, P.w * 0.8)) + '" fill="url(#' + id + '-lz)" clip-path="url(#' + id + '-ch)"/></g></g>';
    s += '<g class="ab-placa">' + placaSVG(pr, o.nome, D) + '</g>';
    // gente na calçada (de trás para frente)
    if (o.gente && o.gente.length && G.CHIBI) {
            o.gente.map(function (g, i) {
        // u: 0 = bem à esquerda da porta, 0.5 = meio da porta, 1 = bem à direita; lado: afasta da parede (0..1)
        var u = g.u != null ? g.u : (i + 0.5) / o.gente.length, x, y;
        if (D.vert) { var d = (u * 1.8 - 0.4) * P.w, fora = 60 + (g.lado || 0) * 90; x = c[3][0] + d + fora; y = c[3][1] + P.k * d + fora * 0.57; }
        else { var A = D.anda, fo = (g.lado || 0) * 110; x = A[0][0] + (A[1][0] - A[0][0]) * u + D.fora[0] * fo; y = A[0][1] + (A[1][1] - A[0][1]) * u + D.fora[1] * fo; }
        return { g: g, x: x, y: y };
      }).sort(function (a, b) { return a.y - b.y; }).forEach(function (q) {
        var g = q.g, ob = typeof g.p === 'string' ? G.CHIBI.preset(g.p) : (g.p || G.CHIBI.aleatorio(g.seed || 3));
        s += G.CHIBI.desenha(Object.assign({}, ob, { e: g.e || 'neutro', pose: g.pose || 'parado', vira: g.vira || 1, t: t, seed: g.seed || 1, x: r1(q.x), y: r1(q.y), esc: g.esc || D.esc }));
      });
    }
    if (o.convite && p === 0) {
      // tamanho acompanha o enquadramento: o botão fica do mesmo tamanho na tela do celular e do computador
      var cy0, kc = r1(Math.max(0.6, Math.min(2.4, 0.5 * vb[3] / 180, o.h ? 0.62 * vb[3] / o.h : vb[3] / 820)) * 100) / 100, cy0 = m[1] + P.h * 0.12, cy = Math.max(vb[1] + 70 * kc, Math.min(cy0, vb[1] + vb[3] * 0.64)), apert = cy < cy0 - 1, ld = 1;
      if (apert) { // rótulo ao lado do botão: do lado oposto ao mascote, encolhendo para caber na tela
        var esp = function (l) { return l > 0 ? vb[0] + vb[2] - m[0] : m[0] - vb[0]; };
        ld = D.lado === 'dir' ? -1 : 1; if (esp(ld) < 360 * 0.75 && esp(-ld) > esp(ld)) ld = -ld;
        var kl = (esp(ld) - 16) / 362; if (kl < kc * 0.85) ld = 0; else kc = r1(Math.min(kc, kl) * 100) / 100; // sem espaço: só o botão
        cy = Math.max(vb[1] + 70 * kc, Math.min(cy0, vb[1] + vb[3] * 0.64));
      }
      s += '<g class="ab-conv" transform="translate(' + r1(m[0]) + ' ' + r1(cy) + ') scale(' + kc + ')"><circle class="ab-pulso" r="58" fill="' + LAR + '" opacity=".28"/><circle r="40" fill="' + LAR + '" stroke="' + CREME + '" stroke-width="7"/><path d="M-13 8 0-6 13 8" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
        (apert && !ld ? '' : '<g transform="translate(' + (apert ? (ld < 0 ? '-210 0' : '210 0') : '0 -92') + ')"><rect x="-150" y="-30" width="300" height="58" rx="29" fill="#FFFAF2" stroke="' + TEAL2 + '" stroke-width="5"/><text y="1" text-anchor="middle" dominant-baseline="central" font-weight="800" font-size="31" fill="' + OL + '" textLength="236" lengthAdjust="spacingAndGlyphs">' + escH(o.convite === true ? 'Toque para abrir' : o.convite) + '</text></g>') + '<title>' + escH(o.convite === true ? 'Toque para abrir' : o.convite) + '</title></g>';
    }
    return s + '</svg>';
  }

  // troca só o nome na placa de uma fachada já desenhada (para digitar ao vivo sem piscar a imagem)
  function placa(el, nome) {
    var sv = el && (el.matches && el.matches('svg.ab-fach') ? el : el.querySelector('svg.ab-fach'));
    if (!sv) return false;
    var pr = +sv.getAttribute('data-pr'), g = sv.querySelector('.ab-placa');
    if (g) g.innerHTML = placaSVG(pr, nome, sv.getAttribute('data-forma') === 'pano' ? P[pr] : F[pr]);
    return true;
  }

  // ---------- animação: porta abre -> zoom para dentro -> fim() ----------
  var calmo = function () { return !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var eio = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
  var ein = function (x) { return x * x * x; };
  function animaAbre(el, pr, nome, fim, o) {
    o = o || {}; pr = Math.max(0, Math.min(2, pr | 0));
    var feito = false, acaba = function () { if (feito) return; feito = true; try { fim && fim(); } catch (e) { setTimeout(function () { throw e; }); } };
    if (!el) { acaba(); return function () { }; }
    if (calmo()) { el.innerHTML = ''; acaba(); return function () { }; }
    var W = el.clientWidth || 393, H = el.clientHeight || 265, asp = W / H;
    var D = forma(pr, asp, o), v0 = vbFoco(pr, asp, 0, D), v1 = vbPorta(pr, asp, D);
    el.style.opacity = ''; el.style.transition = '';
    el.innerHTML = fachada(pr, Object.assign({}, o, { nome: nome, porta: 0, asp: asp, vb: v0, forma: D.vert ? 'vert' : 'pano' })) + '<div class="ab-clarao"></div>';
    var sv = el.querySelector('svg'), sw = [].slice.call(sv.querySelectorAll('[data-sw]')).map(function (g) { return [g].concat(g.getAttribute('data-sw').split(' ').map(Number)); }), mov = [].slice.call(sv.querySelectorAll('[data-v]')), luz = [].slice.call(sv.querySelectorAll('[data-o]')), cl = el.querySelector('.ab-clarao');
    var vs = mov.map(function (g) { return g.getAttribute('data-v').split(' ').map(Number); });
    var T = o.dur || 2200, t0 = null, raf = 0, lat = D.tipo === 'vidro';
    function quadro(now) {
      if (t0 == null) t0 = now;
      var ms = now - t0, x = ms / T;
      // 0-9%: tranco (destrava); 9-58%: porta abre; 46-80%: câmera entra; 80-86%: interior parado; 86-100%: clarão quente
      var tr = x < .09 ? Math.sin(x / .09 * Math.PI * 3) * 3 * (1 - x / .09) : 0;
      var p = eio(Math.max(0, Math.min(1, (x - .09) / .49)));
      mov.forEach(function (g, i) { g.setAttribute('transform', 'translate(' + r1(vs[i][0] * p + (lat ? tr : 0)) + ' ' + r1(vs[i][1] * p + (lat ? 0 : tr)) + ')'); });
      sw.forEach(function (q) { q[0].setAttribute('transform', giro(q[1], q[2], q[3], q[4], p + (x < .09 ? tr * 0.004 : 0))); });
      luz.forEach(function (g) { g.setAttribute('opacity', Math.min(1, p * 4).toFixed(2)); });
      var z = eio(Math.max(0, Math.min(1, (x - .46) / .34)));
      sv.setAttribute('viewBox', [0, 1, 2, 3].map(function (k) { return r1(v0[k] + (v1[k] - v0[k]) * z); }).join(' '));
      cl.style.opacity = Math.max(0, Math.min(1, (x - .86) / .14)).toFixed(2);
      if (ms < T) raf = requestAnimationFrame(quadro);
      else { acaba(); el.style.transition = 'opacity .35s ease'; el.style.opacity = '0'; setTimeout(function () { if (el.style.opacity === '0') { el.innerHTML = ''; el.style.opacity = ''; el.style.transition = ''; } }, 380); }
    }
    raf = requestAnimationFrame(quadro);
    return function cancela() { cancelAnimationFrame(raf); acaba(); };
  }

  // ---------- faixa do cabeçalho (#hf): panorâmica centrada na placa, proporções 3:1 a 6:1 ----------
  function faixa(pr, o) {
    o = o || {}; pr = Math.max(0, Math.min(2, pr | 0));
    var asp = o.asp || (o.w && o.h ? o.w / o.h : 4.5);
    return fachada(pr, { nome: o.nome, asp: asp, forma: 'pano', vb: vbPlaca(P[pr], asp), base: o.base, id: o.id }).replace('class="ab-fach"', 'class="ab-fach ab-faixa"');
  }
  // ---------- ramos: cenazinha com os aparelhos no estilo do jogo ----------
  var RAMOS = {
    med: { eq: ['autoclave', 'ultrassom'], cor: '#BFE6DF', n: 'Equipamentos médicos' },
    eletro: { eq: ['fryer', 'cafe'], cor: '#FFE0B8', n: 'Eletrodomésticos' },
    ar: { eq: ['split', 'jan'], cor: '#CFE6F5', n: 'Ar-condicionado' },
    frio: { eq: ['geladeira', 'freezer'], cor: '#D9EEF0', n: 'Refrigeração' },
    vei: { eq: ['moto', 'bike'], cor: '#F6D3C4', n: 'Veículos' }
  };
  function ramo(r, o) {
    o = o || {}; var R = RAMOS[r] || RAMOS.med, s = '', I = G.ISO;
    var top = R.cor, lado = '#E2C9A4', lado2 = '#C9AC85';
    // piso em losango (massinha): tampo + duas faces
    s += '<ellipse cx="120" cy="150" rx="96" ry="14" fill="' + OL + '" opacity=".12"/>';
    s += '<path d="M120 76 220 120 120 164 20 120z" fill="' + top + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M20 120v10l100 44v-10z" fill="' + lado + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/><path d="M220 120v10l-100 44v-10z" fill="' + lado2 + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M44 120 120 87 196 120" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>';
    if (I) {
      var pos = [[86, 128], [156, 126]], alt = [104, 82];
      R.eq.forEach(function (id, i) {
        var inf = I.info(id), b = inf.bbox, k = Math.min(alt[i] / (b[3] - b[1] - 30), 92 / (b[2] - b[0]));
        s += '<g transform="translate(' + pos[i][0] + ' ' + pos[i][1] + ') scale(' + (Math.round(k * 1000) / 1000) + ')">' + I.eq(id, 'ok', {}) + '</g>';
      });
    }
    return '<svg class="ab-ramo" viewBox="6 26 228 152" role="img" aria-label="' + escH(R.n) + '">' + s + '</svg>';
  }

  // ---------- mascote com balão (HTML, para pôr por cima da cena) ----------
  // o: {fala (HTML), lado:'esq'|'dir' ou pr (0..2: usa o lado livre daquela fachada), tam (CSS, ex. '40%'), base}
  // expr: acenando, apontando, comemorando, explicando, joinha, pensando, preocupado
  function masc(expr, o) {
    o = o || {}; var lado = o.lado || (o.pr != null && F[o.pr] ? F[o.pr].lado : 'esq'); lado = lado === 'dir' ? 'dir' : 'esq';
    return '<div class="ab-masc ab-' + lado + '"' + (o.tam ? ' style="--ab-m:' + o.tam + '"' : '') + '><img src="' + (o.base != null ? o.base : ABERT.base) + 'masc/' + escH(expr || 'acenando') + '.webp" alt="Mascote ' + escH(o.nomeMasc || '') + '" draggable="false">' +
      (o.fala ? '<div class="ab-bal">' + o.fala + '</div>' : '') + '</div>';
  }

  var CSS = '.ab-fach{display:block;width:100%;height:100%;overflow:hidden!important}' +
    '.ab-conv .ab-pulso{transform-box:fill-box;transform-origin:center;animation:abPulso 1.4s ease-in-out infinite}' +
    '@keyframes abPulso{0%,100%{transform:scale(.85);opacity:.35}50%{transform:scale(1.2);opacity:.12}}' +
    '.ab-clarao{position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,#FFF3D6,#FFD99A);opacity:0;pointer-events:none}' +
    '.ab-masc{--ab-m:min(50%,250px);position:absolute;bottom:0;height:var(--ab-m);pointer-events:none;z-index:2;animation:abSobe .5s cubic-bezier(.2,1.4,.4,1) both}' +
    '.ab-masc img{display:block;height:100%;width:auto;filter:drop-shadow(0 4px 6px #3b2a2040)}' +
    '.ab-esq{left:1.5%}.ab-dir{right:1.5%}.ab-dir img{transform:scaleX(-1)}' +
    '.ab-bal{position:absolute;bottom:8%;left:86%;width:max-content;max-width:min(62vw,300px);background:#FFFAF2;border:3px solid #16766f;border-radius:16px;padding:6px 11px;font:800 clamp(12px,1.7vh,16px)/1.25 "Baloo 2",Nunito,system-ui,sans-serif;color:#3B2A20;box-shadow:0 3px 0 #c9b79c}' +
    '.ab-bal:after{content:"";position:absolute;left:-11px;bottom:12px;border:8px solid transparent;border-right:10px solid #16766f;border-left:0}' +
    '.ab-dir .ab-bal{left:auto;right:86%}.ab-dir .ab-bal:after{left:auto;right:-11px;border-right:0;border-left:10px solid #16766f}' +
    '@keyframes abSobe{from{transform:translateY(40%);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.ab-masc,.ab-conv .ab-pulso{animation:none}}';

  var ABERT = {
    versao: '1.0', base: '', F: F, RAMOS: RAMOS, CSS: CSS,
    fachada: fachada, placa: placa, animaAbre: animaAbre, ramo: ramo, masc: masc, faixa: faixa,
    vb: vbFoco, nomePlaca: placaSVG, P: P, forma: forma, LIMPANO: LIMPANO,
    estilo: function () { if (typeof document === 'undefined' || document.getElementById('ab-css')) return; var st = document.createElement('style'); st.id = 'ab-css'; st.textContent = CSS; document.head.appendChild(st); }
  };
  G.ABERT = ABERT;
  try { ABERT.estilo(); } catch (e) { }
})(typeof window !== 'undefined' ? window : globalThis);

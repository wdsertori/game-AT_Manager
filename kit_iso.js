/* Conserta ou Gambiarra — kit isométrico de equipamentos e móveis (SVG em código)
   Uso: incluir este arquivo (script comum, sem módulos). Global: ISO.
   Ver NOTAS.md para convenções. */
(function (G) {
'use strict';
const T = '#3B2A20', SW = 2;
const C = {
  teal: '#1F9E95', teal2: '#16766f', tealC: '#2BB5AA', lar: '#F28C38', lar2: '#d9711f',
  creme: '#FFF3E0', mad: '#E8B07D', bran: '#F7F3EC', cre2: '#F4EDE2', inox: '#c9cfd2',
  cinza: '#9aa3a8', graf: '#4a4f57', preto: '#363a40', tela: '#24343a', verm: '#E54B4B',
  verde: '#5cc46b', azul: '#6fc3e8', cobre: '#d9873f', placa: '#3f9b5a', kraft: '#D9A86C'
};

/* ---------- cores ---------- */
const hx = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
const _mc = {};
function mix(a, b, t) {
  const k = a + b + t; if (_mc[k]) return _mc[k];
  const x = hx(a), y = hx(b);
  return (_mc[k] = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''));
}
const lt = (c, t) => mix(c, '#fffaf0', t), dk = (c, t) => mix(c, '#2a1c14', t);

/* ---------- projeção ---------- */
// u = eixo da parede direita (desce para a direita), v = eixo da parede esquerda (desce para a esquerda), z = altura.
// tela: x = a*u + b*v ; y = c*u + d*v - z
const FUNDOS = {
  padrao: { ku: .63, kv: .63 },
  garagem: { ku: .60, kv: .66, canto: [523, 710], esc: 1.3 },
  loja: { ku: .70, kv: .633, canto: [540, 662], esc: 1 }
};
let BASE = FUNDOS.padrao, BASEN = 'padrao';
let PR = { a: 1, b: -1, c: .63, d: .63 };
let B = [1e9, 1e9, -1e9, -1e9];
let FX = 1;               // sinal do eixo x local do plano atual (para texto não sair espelhado)
let ICON = false;
function setPR(vira) {
  if (ICON) PR = { a: 1, b: -.42, c: 0, d: .36 };
  else if (vira === -1) PR = { a: -1, b: 1, c: BASE.kv, d: BASE.ku };
  else PR = { a: 1, b: -1, c: BASE.ku, d: BASE.kv };
}
const n = v => Math.round(v * 10) / 10;
const n3 = v => Math.round(v * 1000) / 1000;
function P(u, v, z) {
  const x = PR.a * u + PR.b * v, y = PR.c * u + PR.d * v - z;
  if (x < B[0]) B[0] = x; if (y < B[1]) B[1] = y; if (x > B[2]) B[2] = x; if (y > B[3]) B[3] = y;
  return [x, y];
}
const pp = p => n(p[0]) + ' ' + n(p[1]);
function rp(pts, r) { // polígono com cantos arredondados
  if (!r) return 'M' + pts.map(pp).join('L') + 'Z';
  let s = ''; const N = pts.length;
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
    const ra = Math.min(r, da / 2.2), rb = Math.min(r, db / 2.2);
    const p1 = [p[0] + (a[0] - p[0]) * ra / da, p[1] + (a[1] - p[1]) * ra / da];
    const p2 = [p[0] + (b[0] - p[0]) * rb / db, p[1] + (b[1] - p[1]) * rb / db];
    s += (i ? 'L' : 'M') + pp(p1) + 'Q' + pp(p) + ' ' + pp(p2);
  }
  return s + 'Z';
}
const pl = pts => 'M' + pts.map(pp).join('L');

/* ---------- primitivas ---------- */
function box(u0, v0, z0, du, dv, dz, col, o = {}) {
  const u1 = u0 + du, v1 = v0 + dv, z1 = z0 + dz, r = o.r == null ? 3 : o.r;
  const A = P(u0, v0, z1), Bq = P(u1, v0, z1), Cc = P(u1, v1, z1), D = P(u0, v1, z1),
    E = P(u0, v1, z0), F = P(u1, v1, z0), Gg = P(u1, v0, z0);
  const esq = PR.a > 0;
  const cT = o.top || lt(col, .24), cF = o.front || (esq ? col : dk(col, .12)), cS = o.side || (esq ? dk(col, .15) : col);
  const sil = [A, Bq, Gg, F, E, D];
  let s = `<path d="${rp(sil, r)}" fill="${cS}"/>`;
  if (dz > .5) s += `<path d="${rp([D, Cc, F, E], r * .7)}" fill="${cF}"/>`;
  s += `<path d="${rp([A, Bq, Cc, D], r * .7)}" fill="${cT}"/>`;
  if (o.sheen && dz > 16) s += `<path d="${rp([D, Cc, F, E], r * .7)}" fill="url(#iso-gv)"/><path d="${rp([Cc, Bq, Gg, F], r * .7)}" fill="url(#iso-gv)"/>`;
  if (o.aresta !== false && dz > 3) s += `<path d="${pl([D, Cc, Bq])}M${pp(Cc)}L${pp(F)}" fill="none" stroke="${lt(col, .55)}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="${rp(sil, r)}" fill="none" stroke="${T}" stroke-width="${o.sw || SW}" stroke-linejoin="round"/>`;
  return s;
}
function arcos(u, v, z0, z1, r0, r1) { // pontos do contorno de um cilindro vertical (pode ser cônico)
  const t1 = Math.atan2(PR.b, PR.a);
  const m = t1 + Math.PI / 2, dir = (PR.c * Math.cos(m) + PR.d * Math.sin(m)) > 0 ? 1 : -1;
  const N = 14, F = [], Bk = [], top = [];
  for (let i = 0; i <= N; i++) { const t = t1 + dir * Math.PI * i / N; F.push(P(u + r0 * Math.cos(t), v + r0 * Math.sin(t), z0)); }
  for (let i = 0; i <= N; i++) { const t = t1 + Math.PI + dir * Math.PI * i / N; Bk.push(P(u + r1 * Math.cos(t), v + r1 * Math.sin(t), z1)); }
  for (let i = 0; i < 2 * N; i++) { const t = Math.PI * i / N; top.push(P(u + r1 * Math.cos(t), v + r1 * Math.sin(t), z1)); }
  return { F, Bk, top };
}
function cil(u, v, z0, r, h, col, o = {}) {
  const r1 = o.r1 == null ? r : o.r1, a = arcos(u, v, z0, z0 + h, r, r1);
  const body = pl(a.F.concat(a.Bk)) + 'Z';
  let s = `<path d="${body}" fill="${o.lado || col}" stroke="${T}" stroke-width="${o.sw || SW}" stroke-linejoin="round"/>`;
  if (o.brilho !== false) s += `<path d="${body}" fill="url(#iso-cil)"/>`;
  s += `<path d="${pl(a.top)}Z" fill="${o.top || lt(col, .22)}" stroke="${T}" stroke-width="${(o.sw || SW) * .8}" stroke-linejoin="round"/>`;
  return s;
}
function elipse(u, v, z, r, fill, extra = '') { // círculo deitado no plano z
  const pts = []; for (let i = 0; i < 24; i++) { const t = Math.PI * i / 12; pts.push(P(u + r * Math.cos(t), v + r * Math.sin(t), z)); }
  return `<path d="${pl(pts)}Z" fill="${fill}" ${extra}/>`;
}
// grupos com o plano de uma face: conteúdo 2D desenhado em coordenadas locais (x à direita, y para baixo)
function fr(v, u0, zt, fn) { const o = P(u0, v, zt), f0 = FX; FX = PR.a; const s = fn(); FX = f0; return `<g transform="matrix(${n3(PR.a)} ${n3(PR.c)} 0 1 ${n(o[0])} ${n(o[1])})">${s}</g>`; }
function sd(u, v0, zt, fn) { const o = P(u, v0, zt), f0 = FX; FX = PR.b; const s = fn(); FX = f0; return `<g transform="matrix(${n3(PR.b)} ${n3(PR.d)} 0 1 ${n(o[0])} ${n(o[1])})">${s}</g>`; }
function tp(z, u0, v0, fn) { const o = P(u0, v0, z), f0 = FX; FX = PR.a; const s = fn(); FX = f0; return `<g transform="matrix(${n3(PR.a)} ${n3(PR.c)} ${n3(PR.b)} ${n3(PR.d)} ${n(o[0])} ${n(o[1])})">${s}</g>`; }
const R = (x, y, w, h, rx, f, sw = 1.6, st = T) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${sw ? ` stroke="${st}" stroke-width="${sw}"` : ''}/>`;
const Ci = (x, y, r, f, sw = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${sw ? ` stroke="${T}" stroke-width="${sw}"` : ''}/>`;
const Ln = (d, c = T, w = 1.6, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const Pa = (d, f, sw = 1.6, x = '') => `<path d="${d}" fill="${f}"${sw ? ` stroke="${T}" stroke-width="${sw}" stroke-linejoin="round"` : ''} ${x}/>`;
function tx(x, y, s, sz, cor) { // texto legível mesmo com o item espelhado
  const fl = FX < 0 ? ' scale(-1 1)' : '';
  return `<text transform="translate(${x} ${y})${fl}" text-anchor="middle" font-family="'Baloo 2',Nunito,system-ui,sans-serif" font-weight="800" font-size="${sz}" fill="${cor}">${s}</text>`;
}
function tubo(pts, col, w, o = {}) { // tubo/haste em 3D (contorno + cor)
  const d = pl(pts.map(p => P(p[0], p[1], p[2])));
  return Ln(d, T, w + 3.2) + Ln(d, col, w) + (o.luz ? Ln(d, '#fff', Math.max(1, w * .25), 'opacity=".45"') : '');
}
function sombra(du, dv, e = 10, op = 1) {
  const pts = [P(-du / 2 - e + 6, -dv / 2 - e, 0), P(du / 2 + e + 6, -dv / 2 - e, 0), P(du / 2 + e + 6, dv / 2 + e + 4, 0), P(-du / 2 - e + 6, dv / 2 + e + 4, 0)];
  return `<path d="${rp(pts, 14)}" fill="url(#iso-sombra)" opacity="${op}"/>`;
}
function sombraLinha(u0, u1, w) { // sombra de contato alongada (veículos)
  const a = [P(u0, -w, 0), P(u1, -w, 0), P(u1 + 6, w, 0), P(u0 + 6, w, 0)], b = [P(u0 + 14, -w * .45, 0), P(u1 - 10, -w * .45, 0), P(u1 - 6, w * .45, 0), P(u0 + 18, w * .45, 0)];
  return `<path d="${rp(a, 30)}" fill="${T}" opacity=".1"/><path d="${rp(b, 14)}" fill="${T}" opacity=".13"/>`;
}
const quebr = st => st === 'quebrado' || st === 'fumaca';
function led(x, y, st, r = 3) {
  const q = quebr(st), c = q ? C.verm : C.verde;
  return (q ? `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${C.verm}" opacity=".3"/>` : '') + Ci(x, y, r, c, 1.2) + `<circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .35}" fill="#fff" opacity=".8"/>`;
}
const trinca = (x, y, k = 1) => Ln(`M${x} ${y}l${5 * k} ${4 * k}l${-3 * k} ${5 * k}l${6 * k} ${5 * k}m${-6 * k} ${-5 * k}l${-5 * k} ${3 * k}`, T, 2);
function cavidade(x, y, w, h) { // interior genérico (placa, fios, componentes) em coords locais
  return R(x, y, w, h, 4, '#2f3b40', 1.6) +
    R(x + w * .08, y + h * .12, w * .42, h * .45, 2, C.placa, 1.2) +
    R(x + w * .14, y + h * .2, w * .1, h * .1, 1, '#1e2a2e', 0) + R(x + w * .3, y + h * .22, w * .12, h * .14, 1, '#1e2a2e', 0) +
    Ci(x + w * .2, y + h * .45, Math.min(w, h) * .06, C.lar, 1) +
    R(x + w * .58, y + h * .14, w * .3, h * .62, Math.min(w, h) * .1, C.inox, 1.2) +
    Ln(`M${x + w * .5} ${y + h * .4}C${x + w * .56} ${y + h * .7} ${x + w * .4} ${y + h * .8} ${x + w * .62} ${y + h * .84}`, C.lar, 2.2) +
    Ln(`M${x + w * .45} ${y + h * .55}C${x + w * .5} ${y + h * .85} ${x + w * .7} ${y + h * .7} ${x + w * .75} ${y + h * .9}`, C.verm, 2);
}
function parafusos(u, v) { // parafusos soltos na mesa (estado aberto)
  return [[0, 0], [9, 5], [3, 11]].map(([a, b]) => elipse(u + a, v + b, 0, 2.6, C.cinza, `stroke="${T}" stroke-width="1"`)).join('');
}
function estrela(x, y, k) {
  const d = `M${n(x)} ${n(y - 10 * k)}Q${n(x + 2 * k)} ${n(y - 2 * k)} ${n(x + 10 * k)} ${n(y)}Q${n(x + 2 * k)} ${n(y + 2 * k)} ${n(x)} ${n(y + 10 * k)}Q${n(x - 2 * k)} ${n(y + 2 * k)} ${n(x - 10 * k)} ${n(y)}Q${n(x - 2 * k)} ${n(y - 2 * k)} ${n(x)} ${n(y - 10 * k)}Z`;
  return Pa(d, '#FFE27A', 1.4);
}

/* ======================= EQUIPAMENTOS ======================= */
// cada modelo: frente na face v+ ; origem = centro da base ; H = altura ; fum = ponto [u,v,z] da fumaça
const EQ = {};

EQ.autoclave = { nome: 'Autoclave', cat: 'med', pe: [120, 94], H: 88, fum: [12, -12, 88], f(st) {
  const q = quebr(st), ab = st === 'aberto', cr = C.cre2;
  let s = box(-60, -47, 0, 120, 94, 10, C.teal, { r: 3, aresta: false });
  s += box(-58, -45, 8, 116, 90, 80, cr, { r: 7, sheen: 1 });
  s += tp(88, -58, -45, () => Ln('M66 16h32M66 24h32M66 32h32', dk(cr, .3), 2.4) + (q ? trinca(14, 50, 1.2) : ''));
  s += fr(45, -58, 88, () => {
    let f = '';
    if (ab) f += Ci(44, 40, 30, '#d5dadd', 2) + Ci(44, 40, 23, '#2f3b40', 1.6) + Ln('M26 44h36M28 52h32', C.inox, 2.4) + `<ellipse cx="44" cy="30" rx="16" ry="5" fill="${C.cobre}" opacity=".5"/>`;
    else {
      const rot = q ? ' transform="rotate(-7 44 40) translate(-2 2)"' : '';
      f += `<g${rot}>` + Ci(44, 40, 30, '#d5dadd', 2) + Ci(44, 40, 22, '#a7b2b8', 1.6) + `<path d="M30 34a16 16 0 0 1 18-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>` + R(72, 33, 7, 15, 3.5, C.lar, 1.4) + '</g>';
      if (q) f += Ln('M18 22l6 6', T, 1.6);
    }
    const prot = q ? ' transform="rotate(5 98 38)"' : '';
    f += `<g${prot}>` + R(86, 10, 25, 58, 5, lt(cr, .4), 1.5) + R(89, 15, 19, 12, 2, C.tela, 0) +
      tx(98.5, 24.5, q ? 'E2' : '134', 9, q ? '#ff6b6b' : '#7CFFB2') +
      Ci(93, 37, 3.6, C.lar, 1.2) + Ci(104, 37, 3.6, C.teal, 1.2) + led(98.5, 56, st, 3) + '</g>';
    return f;
  });
  if (ab) {
    s += sd(58, -45, 88, () => cavidade(6, 6, 78, 68));
    s += sd(-46, 45, 88, () => Ci(32, 40, 30, '#e3e7ea', 2) + Ci(32, 40, 22, '#c3cbd0', 1.4) + R(52, 33, 7, 15, 3.5, C.lar, 1.4));
    s += parafusos(70, 40);
  }
  return s;
} };

EQ.ultrassom = { nome: 'Ultrassom odontológico', cat: 'med', pe: [80, 64], H: 34, fum: [0, 0, 34], f(st) {
  const q = quebr(st), ab = st === 'aberto', cr = C.cre2;
  const h = ab ? 16 : 34;
  let s = cil(-25, -18, 0, 10, ab ? 16 : 34, cr, { brilho: false }); // pé da garrafa (escondido)
  s += box(-40, -32, 0, 80, 64, h, cr, { r: 7, sheen: 1, top: ab ? '#2f3b40' : null });
  if (ab) {
    s += tp(16, -40, -32, () => R(8, 8, 34, 26, 2, C.placa, 1.2) + R(14, 14, 7, 6, 1, '#1e2a2e', 0) + R(26, 12, 9, 9, 1, '#1e2a2e', 0) + Ln('M44 20C54 24 50 40 62 44', C.lar, 2.2));
    s += box(8, -22, 16, 22, 20, 14, '#8a8f96', { r: 2 }) + cil(-10, 12, 16, 9, 7, C.cobre);
    s += parafusos(50, 30);
  } else {
    s += tp(34, -40, -32, () => R(6, 6, 68, 52, 9, C.teal, 0) + R(10, 10, 60, 44, 7, lt(C.teal, .15), 0));
    s += cil(-24, -17, 34, 9, 38, q ? '#e8f4f7' : '#bfe6ef', { r1: 9 }) + cil(-24, -17, 72, 5, 6, C.teal);
  }
  const zf = h;
  s += fr(32, -40, zf, () => {
    const k = ab ? .55 : 1;
    return `<g transform="scale(1 ${k})">` + Ci(20, 16, 9, C.lar, 1.6) + Ln(q ? 'M20 16l6 6' : 'M20 16l-4-7', T, 2) +
      led(40, 14, st, 3) + Ci(62, 18, 4.5, '#3a3f45', 1.2) + Ln('M32 26h16', dk(cr, .25), 2) + '</g>';
  });
  const sock = P(22, 32, ab ? 8 : 16), hp = P(28, -10, 46);
  s += cil(28, -12, h, 6, 12, '#d5dadd');
  s += Ln(`M${pp(sock)}C${n(sock[0] + 26)} ${n(sock[1] + 26)} ${n(hp[0] + 46)} ${n(hp[1] + 20)} ${pp(P(29, -11, h + 10))}`, '#5f8f96', 2.6);
  if (q) s += tubo([[29, -11, h + 8], [31, -8, h + 46]], '#f3f3f3', 7) + tubo([[31, -8, h + 46], [33, -5, h + 52]], C.inox, 3) + Ln(pl([P(31, -8, h + 32), P(34, -8, h + 27)]), T, 1.4);
  else s += tubo([[29, -11, h + 8], [31, -8, h + 52]], '#f3f3f3', 7, { luz: 1 }) + tubo([[31, -8, h + 52], [33, -4, h + 62]], C.inox, 3);
  return s;
} };

EQ.foto = { nome: 'Fotopolimerizador', cat: 'med', pe: [48, 48], H: 98, fum: [-4, 4, 88], f(st) {
  const q = quebr(st), ab = st === 'aberto';
  let s = cil(0, 6, 0, 24, 16, C.cre2) + cil(0, 6, 16, 14, 7, C.teal);
  const L = P(17, 23, 8);
  s += (quebr(st) ? `<circle cx="${n(L[0])}" cy="${n(L[1])}" r="7" fill="${C.verm}" opacity=".3"/>` : '') + Ci(n(L[0]), n(L[1]), 3, q ? C.verm : C.verde, 1.2);
  if (ab) {
    s += tubo([[-30, 40, 6], [22, 40, 6]], C.cre2, 13, { luz: 1 }) + tubo([[22, 40, 6], [30, 40, 6]], C.teal, 13);
    s += tubo([[36, 40, 6], [56, 40, 6]], '#5cc46b', 9) + Ln(pl([P(38, 40, 10), P(40, 40, 12)]), '#fff', 1.4);
    s += tubo([[-30, 40, 6], [-44, 40, 12]], C.inox, 5);
    s += parafusos(-40, 10);
  } else {
    s += tubo([[0, 6, 18], [-3, 3, 80]], C.cre2, 14, { luz: 1 });
    s += tubo([[-1, 5, 44], [-2, 4, 62]], C.teal, 15);
    s += tubo([[-3, 3, 80], [-4, 18, 94]], C.cre2, 13);
    if (q) s += tubo([[-4, 18, 94], [-4, 26, 92]], C.inox, 6) + Ln(pl([P(-2, 4, 70), P(1, 4, 64), P(-1, 4, 58)]), T, 1.4) + tubo([[20, 30, 1], [30, 34, 1]], C.inox, 4);
    else s += tubo([[-4, 18, 94], [-4, 34, 90]], C.inox, 6);
    const b = P(-2, 10, 70); s += Ci(n(b[0]), n(b[1]), 3.4, C.lar, 1.2);
    if (st === 'pronto') { const tip = P(-4, 36, 89); s += `<circle cx="${n(tip[0])}" cy="${n(tip[1])}" r="12" fill="#59a8ff" opacity=".35"/>` + Ci(n(tip[0]), n(tip[1]), 4, '#8fd0ff', 1.2); }
  }
  return s;
} };

EQ.bisturi = { nome: 'Bisturi elétrico', cat: 'med', pe: [120, 86], H: 56, fum: [10, -10, 56], f(st) {
  const q = quebr(st), ab = st === 'aberto', cz = '#E9EEF0';
  let s = box(-60, -43, 0, 120, 86, 56, cz, { r: 7, sheen: 1, top: ab ? '#2f3b40' : null });
  s += fr(43, -60, 56, () => {
    const rot = q ? ' transform="rotate(4 60 28)"' : '';
    return `<g${rot}>` + R(4, 4, 112, 48, 6, C.teal, 1.6) + R(11, 10, 30, 17, 2, C.tela, 0) + R(47, 10, 30, 17, 2, C.tela, 0) +
      tx(26, 23, q ? '--' : '40', 13, q ? '#ff6b6b' : '#FFD23F') + tx(62, 23, q ? '--' : '30', 13, q ? '#ff6b6b' : '#8fd0ff') +
      Pa('M17 40l5-6 5 6z', C.lar, 1) + Pa('M30 34l5 6 5-6z', C.lar, 1) + Pa('M53 40l5-6 5 6z', C.lar, 1) + Pa('M66 34l5 6 5-6z', C.lar, 1) +
      Ci(94, 17, 5.5, '#3a3f45', 1.2) + `<circle cx="94" cy="17" r="2.4" fill="#FFD23F"/>` + Ci(106, 17, 5.5, '#3a3f45', 1.2) + `<circle cx="106" cy="17" r="2.4" fill="#8fd0ff"/>` +
      led(100, 38, st, 3) + '</g>' + (q ? trinca(8, 6, 1) : '');
  });
  if (ab) {
    s += tp(56, -60, -43, () => R(56, 10, 50, 30, 2, C.placa, 1.2) + R(62, 16, 8, 8, 1, '#1e2a2e', 0) + R(76, 14, 10, 10, 1, '#1e2a2e', 0) + Ln('M40 40C50 56 70 50 84 64', C.lar, 2.2) + Ln('M30 60C44 70 60 62 70 74', C.verm, 2));
    s += box(-50, -34, 56, 30, 28, 14, '#8a8f96', { r: 2 }) + box(-48, -2, 56, 26, 8, 12, C.cobre, { r: 2 });
    s += box(-10, 14, 56, 34, 20, 10, C.inox, { r: 1 });
    s += parafusos(72, 46);
  } else {
    s += tubo([[-34, -14, 58], [16, -4, 58]], '#f3f3f3', 7, { luz: 1 }) + tubo([[16, -4, 58], [24, -2, 58]], '#FFD23F', 3);
    const a = P(-34, -14, 58), b = P(34, 43, 39);
    s += Ln(`M${pp(a)}C${n(a[0] - 40)} ${n(a[1] + 10)} ${n(b[0] - 30)} ${n(b[1] - 40)} ${pp(b)}`, '#5f8f96', 2.4);
  }
  return s;
} };

EQ.incubadora = { nome: 'Incubadora neonatal', cat: 'med', chao: 1, H: 205, fum: [0, -30, 140], f(st) {
  const q = quebr(st), ab = st === 'aberto';
  let s = sombra(120, 76);
  for (const [u, v] of [[-50, -30], [50, -30], [-50, 30], [50, 30]]) s += cil(u, v, 0, 6, 9, C.preto, { brilho: false });
  s += box(-56, -36, 8, 112, 72, 12, '#d5dadd', { r: 3 });
  s += box(-10, -10, 20, 20, 20, 82, C.inox, { r: 2 });
  s += box(-62, -40, 100, 124, 80, 42, C.cre2, { r: 7, sheen: 1 });
  s += fr(40, -62, 142, () => {
    if (ab) return cavidade(64, 6, 54, 32) + R(8, 8, 50, 6, 3, C.teal, 0);
    const rot = q ? ' transform="rotate(-4 34 20)"' : '';
    return R(4, 6, 116, 7, 3.5, C.teal, 0) + `<g${rot}>` + R(10, 18, 40, 18, 3, C.tela, 1.4) + tx(30, 31.5, q ? 'ALM' : '36.5°', 10, q ? '#ff6b6b' : '#7CFFB2') + '</g>' +
      Ci(62, 27, 5, C.lar, 1.2) + Ci(76, 27, 5, C.teal, 1.2) + led(94, 27, st, 3.2);
  });
  s += box(-52, -32, 142, 104, 64, 6, '#FFD9CC', { r: 3, aresta: false });
  const hz = ab ? 172 : 148;
  if (ab) s += Ln(pl([P(-56, -36, 150), P(-56, -36, hz)]), C.inox, 3) + Ln(pl([P(56, -36, 150), P(56, -36, hz)]), C.inox, 3);
  // cúpula de acrílico
  const u0 = -60, u1 = 60, v0 = -38, v1 = 38, z0 = hz, z1 = hz + 58;
  const A = P(u0, v0, z1), Bq = P(u1, v0, z1), Cc = P(u1, v1, z1), D = P(u0, v1, z1), E = P(u0, v1, z0), F = P(u1, v1, z0), Gg = P(u1, v0, z0);
  s += `<path d="${rp([A, Bq, Gg, F, E, D], 12)}" fill="#dff4f7" opacity=".42"/>`;
  s += `<path d="${rp([A, Bq, Cc, D], 9)}" fill="#fff" opacity=".35"/>`;
  s += Ln(pl([D, Cc, Bq]) + 'M' + pp(Cc) + 'L' + pp(F), '#fff', 2, 'opacity=".8"');
  s += fr(38, -60, z1, () => Ci(32, 30, 12, 'none', 0) + `<circle cx="32" cy="30" r="12" fill="none" stroke="${C.lar}" stroke-width="3.2"/><circle cx="88" cy="30" r="12" fill="none" stroke="${C.lar}" stroke-width="3.2"/>` +
    Ln('M8 10l14-6M10 18l8-3', '#fff', 2.2, 'opacity=".9"') + (q ? Ln('M60 12l6 8-4 6 7 8', T, 1.3) : ''));
  s += `<path d="${rp([A, Bq, Gg, F, E, D], 12)}" fill="none" stroke="${T}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  return s;
} };

EQ.cafe = { nome: 'Cafeteira espresso', cat: 'eletro', pe: [100, 80], H: 112, fum: [0, -14, 112], f(st) {
  const q = quebr(st), ab = st === 'aberto', ix = C.inox;
  let s = box(-50, -40, 0, 100, 46, 112, ix, { r: 6, sheen: 1, top: ab ? '#2f3b40' : null });
  s += box(-46, 6, 0, 92, 32, 12, C.graf, { r: 3 });
  s += tp(12, -46, 6, () => Ln('M8 8h76M8 15h76M8 22h76', '#2a2d31', 2) + (q ? `<ellipse cx="34" cy="16" rx="16" ry="7" fill="#6b3f22" opacity=".8"/>` : ''));
  s += cil(-14, 22, 12, 8, 13, '#fff', { top: '#7a4a2e' });
  s += cil(-14, 22, 50, 12, 11, C.cinza) + cil(-14, 22, 44, 10, 6, ix);
  s += tubo([[-14, 26, 47], [-14, 58, 44]], C.preto, 7);
  s += box(-50, 6, 72, 100, 34, 40, ix, { r: 6, sheen: 1, top: ab ? '#2f3b40' : null });
  s += tubo([[36, 30, 72], [38, 34, 46], [40, 38, 40]], '#b7bfc4', 3.4);
  s += fr(40, -50, 112, () => {
    const rot = q ? ' transform="rotate(-4 50 18)"' : '';
    return `<g${rot}>` + R(4, 5, 92, 28, 6, C.teal, 1.4) + Ci(22, 19, 10, '#fff', 1.4) +
      Ln(q ? 'M22 19l7 3' : 'M22 19l-4-6', q ? C.verm : T, 1.8) + `<path d="M15 13a9 9 0 0 1 4-2.6" stroke="${C.verm}" stroke-width="2" fill="none"/>` +
      Ci(46, 19, 4.4, C.lar, 1.2) + Ci(58, 19, 4.4, C.lar, 1.2) + Ci(70, 19, 4.4, lt(C.lar, .3), 1.2) + led(86, 19, st, 3) + '</g>' + (q ? trinca(6, 32, 1) : '');
  });
  if (ab) {
    s += cil(14, -20, 112, 16, 20, C.cobre) + box(-38, -30, 112, 24, 22, 14, '#5c88a6', { r: 3 }) + cil(-24, 20, 112, 6, 8, '#8a8f96');
    s += Ln(pl([P(-14, -20, 126), P(0, -10, 122), P(4, -20, 132)]), C.lar, 2.4) + Ln(pl([P(-20, 14, 120), P(6, 12, 118), P(10, -6, 124)]), C.verm, 2.2);
    s += parafusos(58, 30);
  } else {
    s += tp(112, -50, -40, () => Ln('M10 8h80M10 16h80M10 24h80', dk(ix, .22), 1.6));
    s += cil(-26, -22, 112, 7, 9, '#fff', { top: '#f1ece4' }) + cil(-6, -26, 112, 7, 9, C.lar);
  }
  return s;
} };

EQ.fryer = { nome: 'Airfryer', cat: 'eletro', pe: [78, 82], H: 100, fum: [0, -6, 100], f(st) {
  const q = quebr(st), ab = st === 'aberto', b = C.bran;
  let s = box(-39, -41, 0, 78, 82, 100, b, { r: 13, sheen: 1 });
  s += tp(100, -39, -41, () => Ln('M22 26h34M22 34h34M22 42h34', dk(b, .25), 2.4));
  s += fr(41, -39, 100, () => {
    let f = Ci(39, 22, 13, C.tela, 1.6) + tx(39, 26.5, q ? 'E1' : '180°', 10, q ? '#ff6b6b' : C.lar) + led(62, 14, st, 2.6) + Ci(16, 22, 5, C.teal, 1.2);
    if (ab) f += R(6, 44, 66, 50, 8, '#2f3437', 1.6) + Ln('M12 52l6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5', C.cobre, 2.6);
    else {
      const rot = q ? ' transform="rotate(3 39 70) translate(0 3)"' : '';
      f += `<g${rot}>` + R(6, 44, 66, 50, 9, C.teal, 2) + R(24, 60, 30, 10, 5, C.lar, 1.6) + Ln('M12 50h54', lt(C.teal, .4), 2) + '</g>';
      if (q) f += trinca(60, 30, 1);
    }
    return f;
  });
  if (ab) {
    s += box(-33, 42, 4, 66, 46, 40, C.teal, { r: 6 });
    s += tp(44, -29, 46, () => R(0, 0, 58, 38, 6, '#2f3437', 1.4) + `<rect x="4" y="4" width="50" height="30" rx="4" fill="url(#iso-grade)"/>`);
    s += fr(88, -33, 44, () => R(18, 12, 30, 10, 5, C.lar, 1.6));
    s += parafusos(56, 50);
  }
  return s;
} };

EQ.split = { nome: 'Ar-condicionado split', cat: 'ar', pe: [170, 44], H: 56, fum: [30, 0, 56], f(st) {
  const q = quebr(st), ab = st === 'aberto', b = C.bran;
  let s = box(-85, -22, 0, 170, 44, 56, b, { r: 13, sheen: 1 });
  s += tp(56, -85, -22, () => Ln('M16 10h138M16 18h138M16 26h138M16 34h138', dk(b, .18), 1.6));
  s += fr(22, -85, 56, () => {
    if (ab) return R(6, 4, 158, 32, 4, 'url(#iso-aletas)', 1.4) + R(10, 38, 150, 13, 6.5, '#3a3f45', 1.4) + Ln('M20 44.5h130', '#62676e', 6, 'stroke-dasharray="3 4"');
    let f = R(10, 36, 150, 14, 7, '#3a3f45', 1.4);
    f += q ? `<g transform="rotate(7 14 40)">${R(12, 38, 146, 7, 3.5, '#dcd6cc', 1.4)}</g>` : R(12, 38, 146, 7, 3.5, '#dcd6cc', 1.4);
    f += R(14, 14, 40, 4, 2, C.teal, 0) + R(118, 12, 30, 13, 3, C.tela, 0) + tx(133, 22.5, q ? 'E5' : '23°', 9, q ? '#ff6b6b' : '#7ef0e4') + led(110, 18.5, st, 2.8);
    if (q) f += trinca(70, 8, 1);
    return f;
  });
  if (ab) {
    s += `<path d="${rp([P(-85, 24, 56), P(85, 24, 56), P(85, 2, 98), P(-85, 2, 98)], 6)}" fill="${lt(b, .2)}" stroke="${T}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    s += Ln(pl([P(-80, 20, 63), P(80, 20, 63)]), dk(b, .2), 1.6);
    s += parafusos(96, 30);
  }
  if (q) { const d = P(-20, 24, 0); for (let i = 0; i < 3; i++) s += Pa(`M${n(d[0] + i * 26)} ${n(d[1] + 8 + i * 6)}q4 6 0 9q-4-3 0-9z`, '#8fd0ff', 1.2); }
  return s;
} };

EQ.jan = { nome: 'Ar de janela', cat: 'ar', pe: [100, 110], H: 72, fum: [24, -30, 70], f(st) {
  const q = quebr(st), ab = st === 'aberto', mt = '#d8cfbf';
  let s = box(-48, -55, 0, 96, 80, 68, mt, { r: 5, sheen: 1 });
  s += sd(48, -55, 68, () => Ln('M10 12v42M18 12v42M26 12v42M34 12v42M42 12v42M50 12v42M58 12v42M66 12v42', dk(mt, .35), 2.2));
  s += tp(68, -48, -55, () => Ln('M14 16h68M14 24h68', dk(mt, .25), 2));
  if (ab) {
    s += fr(25, -48, 68, () => R(4, 4, 56, 58, 3, 'url(#iso-aletas)', 1.4) + Ci(78, 33, 14, '#3a3f45', 1.4) +
      Pa('M78 33l-3-12q6 0 7 6zM78 33l12 3q-1 6-7 7zM78 33l-9 9q-4-5 0-10z', C.teal, 1) + Ci(78, 33, 3, C.lar, 1));
    s += box(-50, 52, 0, 100, 12, 72, C.bran, { r: 5 });
    s += parafusos(60, 70);
  } else {
    s += box(-50, 25, 0, 100, 30, 72, C.bran, { r: 6, sheen: 1 });
    s += fr(55, -50, 72, () => {
      let f = R(6, 8, 62, 56, 5, '#e6dfd3', 1.6);
      for (let i = 0; i < 7; i++) f += i === 3 && q ? Ln('M10 37q10 6 20 0t20 0t14 2', dk(C.bran, .4), 2.4) : Ln(`M10 ${16 + i * 7}h54`, dk(C.bran, .4), 2.4);
      f += Ci(84, 20, 7, C.lar, 1.4) + Ln('M84 20v-5', T, 1.6) + Ci(84, 40, 7, C.teal, 1.4) + led(84, 58, st, 3);
      if (q) f += trinca(70, 4, 1);
      return f;
    });
  }
  return s;
} };

EQ.geladeira = { nome: 'Geladeira', cat: 'ar', chao: 1, H: 250, fum: [20, -24, 250], f(st) {
  const q = quebr(st), ab = st === 'aberto', b = C.bran;
  let s = sombra(96, 88);
  if (q) s += elipse(10, 64, 0, 26, '#8fd0ff', 'opacity=".55"');
  s += box(-48, -44, 0, 96, 88, 250, b, { r: 9, sheen: 1 });
  s += fr(44, -48, 250, () => {
    let f = Ln(q ? 'M3 80L93 76' : 'M3 80h90', T, 2) + R(8, 236, 80, 8, 3, dk(b, .3), 0) + R(80, 44, 7, 28, 3.5, C.lar, 1.4) + R(4, 6, 88, 5, 2.5, C.teal, 0);
    if (ab) f += R(4, 84, 88, 148, 6, '#e9f6f8', 1.6) + Ln('M8 130h80M8 176h80', '#b7d6dc', 3) + R(14, 108, 10, 20, 3, '#fff', 1.2) + R(30, 112, 10, 16, 2, C.lar, 1.2) + R(50, 150, 26, 24, 4, C.verde, 1.2) + R(18, 196, 30, 28, 5, '#ffd9cc', 1.2);
    else f += R(80, 92, 7, 60, 3.5, C.lar, 1.4) + R(20, 100, 28, 17, 3, C.tela, 0) + tx(34, 112.5, q ? '12°' : '4°', 11, q ? '#ff6b6b' : '#7ef0e4') + led(56, 108, st, 3) + (q ? trinca(60, 140, 1.4) : '');
    return f;
  });
  if (ab) s += sd(-48, 44, 168, () => R(0, 0, 86, 152, 6, lt(b, .1), 2) + R(8, 20, 70, 6, 3, C.teal, 1.2) + R(8, 70, 70, 6, 3, C.teal, 1.2) + R(8, 120, 70, 6, 3, C.teal, 1.2) + R(16, 54, 10, 16, 3, '#fff', 1) + R(40, 104, 12, 16, 3, C.lar, 1));
  return s;
} };

EQ.freezer = { nome: 'Freezer horizontal', cat: 'ar', chao: 1, H: 108, fum: [40, 0, 108], f(st) {
  const q = quebr(st), ab = st === 'aberto', b = C.bran;
  let s = sombra(150, 80);
  if (q) s += elipse(-20, 56, 0, 24, '#8fd0ff', 'opacity=".55"');
  if (ab) s += box(-77, -48, 96, 154, 12, 84, lt(b, .05), { r: 6 });
  s += box(-75, -40, 0, 150, 80, 96, b, { r: 7, sheen: 1, top: ab ? '#cfe8ee' : null });
  s += fr(40, -75, 96, () => Ln('M110 80h30M110 86h30', dk(b, .35), 2.4) + R(0, 24, 150, 4, 0, C.teal, 0) + led(20, 12, st, 3) + Ci(34, 12, 5, C.lar, 1.2) + (q ? trinca(80, 40, 1.4) : ''));
  if (ab) s += tp(96, -75, -40, () => R(8, 6, 134, 66, 6, '#e6f5f8', 1.4) + R(70, 12, 64, 40, 3, 'url(#iso-grade)', 1.2) + Pa('M14 14q10-6 20 0', '#fff', 0));
  else {
    const du = q ? 5 : 0;
    s += box(-77 + du, -42, 96, 154, 84, 12, lt(b, .05), { r: 6 });
    s += fr(42, -77 + du, 108, () => R(60, 4, 34, 5, 2.5, C.teal, 1.2));
  }
  return s;
} };

EQ.moto = { nome: 'Moto', cat: 'veic', chao: 1, H: 140, fum: [-104, 12, 40], f(st) {
  const q = quebr(st), ab = st === 'aberto';
  let s = sombraLinha(-118, 118, 22);
  if (q) s += elipse(-6, 16, 0, 20, '#3a2a1e', 'opacity=".55"') + elipse(-12, 12, 0, 7, '#fff', 'opacity=".25"');
  const pneu = (cx, cy, flat) => flat ? Pa(`M${cx - 32} ${cy}a32 32 0 0 1 64 0q0 26-14 30h-36q-14-4-14-30z`, C.preto, 2) : Ci(cx, cy, 32, C.preto, 2);
  s += fr(-6, -120, 140, () => pneu(40, 108) + pneu(200, 108, q));
  s += box(-36, -9, 34, 52, 18, 32, '#5a5f66', { r: 6, aresta: false });
  s += fr(6, -120, 140, () => {
    let f = pneu(40, 108) + pneu(200, 108, q) + Ci(40, 108, 19, C.inox, 1.6) + Ci(200, 108, 19, C.inox, 1.6) + Ci(40, 108, 6, C.graf, 1.4) + Ci(200, 108, 6, C.graf, 1.4);
    f += Ln('M40 108L96 72L150 62', T, 9) + Ln('M40 108L96 72L150 62', C.graf, 5.5);
    f += `<g transform="rotate(-6 50 100)">${R(14, 94, 68, 11, 5.5, C.inox, 1.6)}</g>`;
    if (ab) f += R(76, 66, 64, 44, 8, '#6b7078', 1.6) + Ln('M86 66v-8M98 66v-8M110 66v-8', T, 3) + Ln('M96 80c10-14 30-4 40-20', C.verm, 2.4) + Ln('M90 90c20 4 34-6 52-24', C.lar, 2.4) + Ci(120, 56, 4, '#fff', 1.2);
    else f += R(78, 70, 58, 40, 9, '#6b7078', 1.6) + Ln('M88 76v28M98 76v28M108 76v28', '#4a4f55', 2.4) + Pa('M96 62Q110 40 150 44Q168 46 165 64Z', C.teal, 1.8) + Pa('M104 52Q122 46 146 48', 'none', 0) + Ln('M106 52Q124 46 144 49', lt(C.teal, .5), 3);
    f += Pa('M40 64Q60 54 100 58L98 68Q70 72 42 72Z', '#3a2f2a', 1.8);
    f += Pa('M6 80Q34 50 74 64L72 72Q38 60 14 86Z', C.teal, 1.6);
    f += Ln('M200 108L178 38', T, 9) + Ln('M200 108L178 38', C.inox, 5.5);
    f += Pa('M168 92Q198 62 230 86L226 92Q198 72 174 98Z', C.teal, 1.6);
    f += Ci(184, 46, 9, '#FFE27A', 1.8) + (q ? Ln('M180 41l4 5-3 5', T, 1.4) : '');
    f += Ln('M84 112l-14 28', T, 3.5);
    return f;
  });
  s += tubo([[54, -24, 106], [56, 24, 106]], C.preto, 4) + tubo([[56, 20, 106], [57, 28, 106]], C.lar, 6);
  const dash = P(54, 2, 110); s += led(n(dash[0]), n(dash[1]), st, 3);
  if (ab) s += tp(0, -50, 34, () => Pa('M0 10Q14-6 50-2Q64 0 62 12Z', C.teal, 1.6)) + parafusos(20, 40);
  return s;
} };

EQ.bike = { nome: 'Bicicleta', cat: 'veic', chao: 1, H: 112, fum: [-10, 0, 36], f(st) {
  const q = quebr(st), ab = st === 'aberto';
  let s = sombraLinha(-96, 96, 16);
  if (ab) s += tp(0, 6, 16, () => `<circle cx="36" cy="36" r="34" fill="none" stroke="${T}" stroke-width="8"/><circle cx="36" cy="36" r="34" fill="none" stroke="#3a3f45" stroke-width="5"/><circle cx="36" cy="36" r="28" fill="none" stroke="${C.inox}" stroke-width="2"/>` + Ln('M8 36h56M36 8v56', C.inox, 1.2) + Ci(36, 36, 4, C.graf, 1.2));
  s += fr(0, -95, 110, () => {
    const roda = (cx, cy, flat, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="36" ry="${ry || 36}" fill="none" stroke="${T}" stroke-width="8"/><ellipse cx="${cx}" cy="${cy}" rx="36" ry="${ry || 36}" fill="none" stroke="#3a3f45" stroke-width="5"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="30" ry="${(ry || 36) - 6}" fill="none" stroke="${C.inox}" stroke-width="2"/>` + Ln(`M${cx - 30} ${cy}h60M${cx} ${cy - 30}v60M${cx - 21} ${cy - 21}l42 42M${cx + 21} ${cy - 21}l-42 42`, C.inox, 1.1) + Ci(cx, cy, 4, C.graf, 1.2) +
      (flat ? Pa(`M${cx - 18} ${cy + 33}h36l-6 6h-24z`, '#3a3f45', 1.4) : '');
    let f = roda(33, 74, q);
    if (!ab) f += roda(157, 74, false, q ? 32 : 36);
    const fr2 = 'M33 74L85 76L74 28ZM85 76L140 32L76 34';
    f += Pa(fr2, 'none', 0) + Ln(fr2, T, 8.5) + Ln(fr2, C.teal, 5);
    f += Ln('M140 26L157 74', T, 7) + Ln('M140 26L157 74', C.inox, 4);
    f += Ln('M74 28L72 18', T, 5) + Pa('M60 14Q74 10 88 14L86 20Q74 18 62 20Z', '#3a2f2a', 1.4);
    f += q ? Ln('M85 85Q60 110 40 86', '#6b6f75', 2.2) : Ln('M85 67L33 70M85 85L33 78', '#6b6f75', 2.2);
    f += Ci(85, 76, 9, C.inox, 1.6) + Ln('M85 76l8 12M85 76l-8-12', T, 3) + R(88, 86, 12, 4, 2, C.lar, 1) + R(70, 60, 12, 4, 2, C.lar, 1);
    return f;
  });
  s += tubo([[45, -16, 88], [47, 16, 88]], C.preto, 3.4) + tubo([[47, 12, 88], [48, 20, 88]], C.lar, 5) + tubo([[45, -20, 88], [45, -14, 88]], C.lar, 5);
  return s;
} };

/* ======================= MÓVEIS ======================= */
const MV = {};
const TAM = { g: 320, p: 210 };
MV.bancada = { nome: 'Bancada', H: 140, f(o) {
  const L = TAM[o.tam || 'g'] || 320, D = 100, H = 140, tl = C.teal;
  let s = sombra(L, D, 8);
  s += box(L / 2 - 20, -D / 2 + 6, 0, 12, 12, H - 12, tl, { r: 2, aresta: false });
  s += box(-L / 2 + 6, -D / 2 + 6, 0, 88, D - 14, H - 12, tl, { r: 4, sheen: 1 });
  s += fr(D / 2 - 8, -L / 2 + 6, H - 12, () => [6, 42, 78].map((y, i) => R(6, y, 76, i === 2 ? 42 : 32, 4, lt(tl, .1), 1.6) + R(26, y + 10, 36, 7, 3.5, C.lar, 1.3)).join(''));
  s += box(-L / 2 + 94, -D / 2 + 8, 18, L - 114, D - 18, 7, C.teal2, { r: 2, aresta: false });
  s += box(L / 2 - 20, D / 2 - 18, 0, 12, 12, H - 12, tl, { r: 2, aresta: false });
  s += box(-L / 2, -D / 2, H - 12, L, D, 12, C.mad, { r: 5 });
  s += tp(H, -L / 2, -D / 2, () => Ln(`M20 26h${L * .3}M${L * .45} 60h${L * .35}M40 80h${L * .2}`, dk(C.mad, .12), 1.4, 'opacity=".7"'));
  return s;
}, slots(o, nq) {
  const L = TAM[o.tam || 'g'] || 320, out = [];
  for (let i = 0; i < nq; i++) out.push([-L / 2 + L * (i + .5) / nq, -6, 140]);
  return out;
} };

MV.prateleira = { nome: 'Prateleira', H: 214, f(o) {
  const L = 150, D = 52, tl = C.teal, Z = [20, 108, 196];
  let s = sombra(L, D, 6);
  s += box(-L / 2, -D / 2, 0, 7, 7, 214, tl, { r: 2, aresta: false }) + box(L / 2 - 7, -D / 2, 0, 7, 7, 214, tl, { r: 2, aresta: false });
  const sl = o.slots || [];
  Z.forEach((z, i) => {
    s += box(-L / 2 + 2, -D / 2 + 1, z - 8, L - 4, D - 2, 8, C.mad, { r: 3 });
    const it = sl[i] || [];
    it.forEach((e, j) => { s += aninha(e, -L / 2 + L * (j + .5) / it.length, -2, z, .55); });
  });
  s += box(-L / 2, D / 2 - 7, 0, 7, 7, 214, tl, { r: 2, aresta: false }) + box(L / 2 - 7, D / 2 - 7, 0, 7, 7, 214, tl, { r: 2, aresta: false });
  return s;
} };

MV.pegboard = { nome: 'Painel de ferramentas', H: 320, parede: 1, f(o) {
  const W = 170, Hb = 160, z0 = 150, cor = o.cor === 'teal' ? C.teal : '#F2A65A', z1 = z0 + Hb;
  let s = box(-W / 2, 0, z0, W, 6, Hb, cor, { r: 6, aresta: false, front: cor, side: dk(cor, .2) });
  s += fr(6, -W / 2, z1, () => {
    let f = R(8, 30, W - 16, Hb - 38, 4, 'url(#iso-furos)', 0);
    [[18, C.lar], [30, C.teal], [42, C.lar], [54, '#E54B4B']].forEach(([x, c]) => f += Ln(`M${x + 4} 60v26`, C.cinza, 3) + R(x, 40, 8, 22, 4, c, 1.3));
    f += Ln('M84 40v44', T, 8) + Ln('M84 40v44', C.inox, 5) + Ci(84, 38, 7, C.inox, 1.6) + Ci(84, 88, 5, C.inox, 1.6);
    f += Ln('M106 44l14 40M122 44l-14 40', T, 4.4) + Ln('M106 44l14 40M122 44l-14 40', C.inox, 2.4) + R(101, 74, 8, 20, 4, C.lar, 1.2) + R(119, 74, 8, 20, 4, C.lar, 1.2);
    f += `<circle cx="146" cy="70" r="13" fill="none" stroke="${T}" stroke-width="6"/><circle cx="146" cy="70" r="13" fill="none" stroke="#3a3f45" stroke-width="3.5"/>`;
    f += Ln('M30 104v40', T, 7) + Ln('M30 104v40', C.mad, 4.5) + R(18, 98, 26, 10, 3, C.graf, 1.4);
    f += Ln('M70 108l20 30M90 108l-20 30', C.inox, 3) + Ci(70, 140, 5, 'none', 2.2) + Ci(90, 140, 5, 'none', 2.2);
    f += R(112, 108, 40, 30, 5, C.teal2, 1.4) + R(118, 114, 28, 6, 3, C.lar, 0);
    return f;
  });
  s += box(-W / 2 + 14, 6, z1 - 30, 120, 22, 6, o.cor === 'teal' ? C.lar : C.teal, { r: 2, aresta: false });
  s += cil(-W / 2 + 34, 17, z1 - 24, 6, 18, C.lar) + box(-W / 2 + 56, 10, z1 - 24, 16, 14, 14, C.teal, { r: 2 }) + cil(-W / 2 + 92, 17, z1 - 24, 7, 22, '#bfe6ef') + cil(-W / 2 + 92, 17, z1 - 2, 3.5, 5, C.lar);
  return s;
} };

MV.luminaria = { nome: 'Luminária', H: 104, f(o) {
  let s = '';
  if (o.acesa !== false) { s += elipse(20, 34, 0, 34, 'url(#iso-luz)'); }
  s += cil(0, 0, 0, 15, 6, C.preto);
  s += tubo([[0, 0, 6], [-8, -8, 72]], C.lar, 5) + tubo([[-8, -8, 72], [14, 26, 98]], C.lar, 5);
  const j = P(-8, -8, 72); s += Ci(n(j[0]), n(j[1]), 5, C.preto, 1.4);
  s += cil(18, 32, 80, 16, 16, C.preto, { r1: 7 });
  if (o.acesa !== false) s += elipse(18, 32, 80, 13, '#FFE9A8', `stroke="${T}" stroke-width="1"`);
  return s;
} };

MV.banquinho = { nome: 'Banquinho', H: 82, f() {
  let s = sombra(48, 48, 4);
  const lg = (u, v) => box(u, v, 0, 6, 6, 72, C.mad, { r: 2, aresta: false, sw: 1.6 });
  s += lg(-22, -22) + lg(16, -22) + lg(-22, 16);
  s += box(-19, 17, 24, 38, 4, 4, C.mad, { r: 1, aresta: false, sw: 1.4 }) + box(17, -19, 24, 4, 38, 4, C.mad, { r: 1, aresta: false, sw: 1.4 });
  s += lg(16, 16);
  s += box(-25, -25, 72, 50, 50, 10, C.lar, { r: 6 });
  return s;
} };

MV.caixa_ferramentas = { nome: 'Carrinho de ferramentas', H: 104, f() {
  let s = sombra(80, 55, 6);
  for (const [u, v] of [[-32, -20], [32, -20], [-32, 20], [32, 20]]) s += cil(u, v, 0, 5, 9, C.preto, { brilho: false, sw: 1.6 });
  s += box(-40, -27, 8, 80, 55, 90, '#3d4148', { r: 6, sheen: 1 });
  s += fr(28, -40, 98, () => [6, 26, 46, 66].map(y => R(5, y, 70, 17, 3, C.teal, 1.4) + R(26, y + 6, 28, 5, 2.5, C.lar, 1.1)).join(''));
  s += tubo([[40, -16, 84], [47, -16, 84], [47, 16, 84], [40, 16, 84]], C.inox, 3);
  s += tp(98, -40, -27, () => Ln('M14 20l30 12', T, 6) + Ln('M14 20l30 12', C.inox, 3.4) + Ci(14, 20, 4, C.inox, 1.4));
  return s;
} };

MV.sofa = { nome: 'Sofá 2 lugares', H: 96, f() {
  let s = sombra(176, 76, 6);
  for (const [u, v] of [[-80, -30], [74, -30], [-80, 26], [74, 26]]) s += box(u, v, 0, 6, 6, 9, C.mad, { r: 1, aresta: false, sw: 1.4 });
  s += box(-86, -36, 8, 172, 72, 30, C.teal2, { r: 6 });
  s += box(-74, -36, 36, 148, 20, 60, C.teal, { r: 10, sheen: 1 });
  s += box(-88, -38, 8, 16, 76, 58, C.mad, { r: 7 });
  s += box(-72, -15, 36, 72, 52, 15, C.tealC, { r: 7 }) + box(0, -15, 36, 72, 52, 15, C.tealC, { r: 7 });
  s += box(-64, -30, 50, 26, 10, 28, C.lar, { r: 8 });
  s += box(72, -38, 8, 16, 76, 58, C.mad, { r: 7 });
  return s;
} };

MV.mesinha = { nome: 'Mesinha de centro', H: 58, f(o) {
  let s = sombra(80, 80, 0, .8);
  s += cil(0, 0, 0, 26, 5, C.teal) + cil(0, 0, 5, 6, 44, C.teal2) + cil(0, 0, 49, 44, 8, C.mad);
  if (o.itens !== false) {
    s += box(-6, 6, 57, 22, 15, 4, C.teal, { r: 1, aresta: false, sw: 1.4 });
    s += cil(16, -12, 57, 8, 9, C.cre2) + folhas(16, -12, 66, .45, 2);
    s += cil(-16, -6, 57, 6, 11, '#fff', { top: '#7a4a2e' });
    const m = P(-10, -6, 62); s += `<path d="M${n(m[0] + 2)} ${n(m[1] - 3)}q7 0 6 5t-6 4" fill="none" stroke="${T}" stroke-width="1.8"/>`;
  }
  return s;
} };

function folhas(u, v, z, k, tipo) {
  const o = P(u, v, z), x = o[0], y = o[1], sx = PR.a;
  B[0] = Math.min(B[0], x - 58 * k); B[2] = Math.max(B[2], x + 58 * k); B[1] = Math.min(B[1], y - 66 * k);
  const g = '#4caf6a', g2 = '#2f8a50';
  if (tipo === 2) {
    let f = '';
    [[-10, -50, -6], [0, -64, 2], [10, -46, 8], [-4, -38, -14], [6, -56, 12]].forEach(([dx, h, b]) => {
      f += Pa(`M${dx - 5} 0Q${dx - 7 + b * .3} ${h * .5} ${dx + b * .4} ${h}Q${dx + 7 + b * .3} ${h * .5} ${dx + 5} 0Z`, g, 1.6) + Ln(`M${dx} -2Q${dx + b * .15} ${h * .5} ${dx + b * .4} ${h + 4}`, '#a8dc7a', 1.2, 'opacity=".8"');
    });
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n3(k * sx)} ${n3(k)})">${f}</g>`;
  }
  let f = '';
  [[-150, 46, g2], [-30, 48, g2], [-120, 52, g], [-60, 54, g], [-90, 58, g], [-170, 36, g], [-10, 38, g]].forEach(([a, L, c]) => {
    const r = a * Math.PI / 180, ex = Math.cos(r) * L, ey = Math.sin(r) * L * .9 - 6;
    const px = -Math.sin(r) * 14, py = Math.cos(r) * 14;
    f += Pa(`M0 -4Q${n(ex * .5 + px)} ${n(ey * .5 + py)} ${n(ex)} ${n(ey)}Q${n(ex * .5 - px)} ${n(ey * .5 - py)} 0 -4Z`, c, 1.6) + Ln(`M0 -4L${n(ex * .85)} ${n(ey * .85)}`, '#a8dc7a', 1.2, 'opacity=".7"');
  });
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n3(k * sx)} ${n3(k)})">${f}</g>`;
}
MV.planta = { nome: 'Planta', H: 110, f(o) {
  const v2 = o.v === 2;
  let s = sombra(40, 40, 2, .8);
  s += cil(0, 0, 0, v2 ? 14 : 16, v2 ? 26 : 30, v2 ? C.teal : C.lar, { r1: v2 ? 17 : 21 });
  s += elipse(0, 0, v2 ? 25 : 29, v2 ? 14 : 17.5, '#6b4a30');
  s += folhas(0, 0, v2 ? 26 : 30, v2 ? 1 : 1.05, v2 ? 2 : 1);
  return s;
} };

MV.balcao = { nome: 'Balcão', H: 128, f() {
  let s = sombra(200, 70, 6);
  s += box(-100, -35, 0, 200, 70, 8, C.teal2, { r: 2, aresta: false });
  s += box(-98, -33, 6, 196, 66, 92, C.cre2, { r: 6, sheen: 1 });
  s += fr(33, -98, 98, () => R(10, 10, 176, 66, 10, C.teal, 1.6) + R(10, 40, 176, 8, 0, C.lar, 0) + Ci(98, 44, 16, C.creme, 1.6) +
    Ln('M90 52l14-14', T, 4.2) + Ln('M90 52l14-14', C.lar, 2.4) + Ci(105, 37, 4, 'none', 2));
  s += box(-104, -39, 98, 208, 78, 10, C.mad, { r: 5 });
  s += box(40, -18, 108, 34, 26, 14, C.preto, { r: 3 }) + fr(8, 40, 122, () => R(4, 3, 26, 8, 2, '#7ef0e4', 0));
  s += cil(-50, 0, 108, 9, 4, C.inox) + cil(-50, 0, 112, 6, 6, '#e0b84a');
  return s;
} };

MV.caixa = { nome: 'Caixas de papelão', H: 72, f(o) {
  const k = C.kraft; let s = sombra(60, 50, 4);
  const cx = (u0, v0, z0, du, dv, dz) => box(u0, v0, z0, du, dv, dz, k, { r: 3 }) + tp(z0 + dz, u0, v0, () => Ln(`M${du / 2} 0v${dv}`, '#c08a4a', 5)) + fr(v0 + dv, u0, z0 + dz, () => Ln(`M${du / 2} 0v10`, '#c08a4a', 5) + R(6, dz - 14, 14, 9, 1, '#fff', 0));
  s += cx(-30, -25, 0, 60, 50, 40);
  if ((o.n || 2) > 1) s += cx(-22, -18, 40, 44, 36, 30);
  return s;
} };

MV.lixeira = { nome: 'Lixeira', H: 52, f() {
  let s = sombra(34, 34, 2, .8);
  s += cil(0, 0, 0, 15, 46, '#3d4148', { r1: 18 }) + cil(0, 0, 46, 19, 5, '#2c2f34');
  const p = P(12, 12, 4); s += R(n(p[0] - 5), n(p[1] - 2), 10, 4, 2, C.inox, 1.2);
  return s;
} };

/* ---------- itens aninhados (bancada / prateleira) ---------- */
let VIRA = 1;
function aninha(e, u, v, z, sDef) {
  if (typeof e === 'string') e = { id: e };
  const sc = e.s || sDef || 1, o = P(u, v, z);
  const saveB = B.slice();
  const inner = EQ[e.id] ? EQ[e.id].f(e.estado || 'ok', e) + fxEstado(e.id, e.estado || 'ok') : (MV[e.id] ? MV[e.id].f(e) : '');
  B = saveB;
  return `<g transform="translate(${n(o[0])} ${n(o[1])}) scale(${sc})"${EQ[e.id] ? ` data-eq="${e.id}"` : ''}>${inner}</g>`;
}

/* ---------- efeitos de estado ---------- */
function fxEstado(id, st) {
  const m = EQ[id]; if (!m) return '';
  let s = '';
  if (st === 'fumaca') { const f = m.fum, p = P(f[0], f[1], f[2]); s += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="18" ry="9" fill="url(#iso-fuligem)"/>`; }
  return s;
}
function brilhos(bb) {
  const w = bb[2] - bb[0], h = bb[3] - bb[1], k = Math.max(.7, Math.min(1.5, Math.max(w, h) / 120));
  return `<g class="iso-brilho">` + estrela(bb[2] - w * .12, bb[1] + h * .08, k) + estrela(bb[0] + w * .1, bb[1] + h * .3, k * .65) + estrela(bb[2] + 4, bb[1] + h * .45, k * .5) + '</g>';
}

/* ---------- API ---------- */
function render(id, estado, o, tipo) {
  o = o || {};
  const prev = PR, pb = B.slice();
  VIRA = o.vira === -1 ? -1 : 1; setPR(VIRA);
  B = [1e9, 1e9, -1e9, -1e9];
  let s = '', bb, extra = {};
  if (tipo === 'eq') {
    const m = EQ[id]; if (!m) throw new Error('ISO: equipamento desconhecido ' + id);
    estado = estado || 'ok';
    s = (m.chao ? '' : sombra(m.pe[0], m.pe[1], 0, .6)) + m.f(estado, o) + fxEstado(id, estado);
    bb = B.slice();
    if (estado === 'pronto') s += brilhos(bb);
    extra.topo = P(0, 0, m.H); extra.fumacaXY = P(m.fum[0], m.fum[1], m.fum[2]);
  } else {
    const m = MV[id]; if (!m) throw new Error('ISO: móvel desconhecido ' + id);
    s = m.f(o); bb = B.slice();
    if (m.slots) {
      const nq = (o.slots || []).length;
      if (nq) { const sl = m.slots(o, nq); sl.forEach((p, i) => { const e = o.slots[i]; s += aninha(e, (e && e.u != null) ? e.u : p[0], p[1], p[2], o.escSlots); }); }
      extra.slotsFn = k => m.slots(o, k).map(p => P(p[0], p[1], p[2]));
    }
    extra.topo = P(0, 0, m.H);
  }
  const out = { svg: s, bb, extra };
  PR = prev; B = pb;
  return out;
}
const nn = p => [n(p[0]), n(p[1])];
const ISO = {
  versao: '1.0',
  cores: C,
  FUNDOS,
  equipamentos: Object.keys(EQ),
  moveis: Object.keys(MV),
  estados: ['ok', 'quebrado', 'fumaca', 'aberto', 'pronto'],
  nome: id => (EQ[id] || MV[id] || {}).nome || id,
  proj(f) { BASE = typeof f === 'string' ? (FUNDOS[f] || FUNDOS.padrao) : Object.assign({}, FUNDOS.padrao, f); BASEN = typeof f === 'string' ? f : 'custom'; return BASE; },
  // converte coordenadas de piso (u ao longo da parede direita, v ao longo da parede esquerda, px) em pixels do fundo 1024x1536
  // projeta um ponto em coordenadas do modelo (origem = centro da base do item) -> px locais do item
  ponto(u, v, z, o) { const prev = PR, pb = B.slice(); setPR(o && o.vira === -1 ? -1 : 1); const r = P(u, v, z || 0); PR = prev; B = pb; return nn(r); },
  piso(u, v, z = 0) { const c = BASE.canto || [512, 700]; return [n(c[0] + u - v), n(c[1] + BASE.ku * u + BASE.kv * v - z)]; },
  defs() {
    return `<defs>
<linearGradient id="iso-cil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#2a1c14" stop-opacity="0"/><stop offset="1" stop-color="#2a1c14" stop-opacity=".22"/></linearGradient>
<linearGradient id="iso-gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1c14" stop-opacity=".12"/></linearGradient>
<radialGradient id="iso-sombra"><stop offset="0" stop-color="#3B2A20" stop-opacity=".34"/><stop offset=".6" stop-color="#3B2A20" stop-opacity=".16"/><stop offset="1" stop-color="#3B2A20" stop-opacity="0"/></radialGradient>
<radialGradient id="iso-luz"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".75"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
<radialGradient id="iso-fuligem"><stop offset="0" stop-color="#2a1c14" stop-opacity=".5"/><stop offset="1" stop-color="#2a1c14" stop-opacity="0"/></radialGradient>
<pattern id="iso-furos" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.7" fill="#3B2A20" opacity=".35"/></pattern>
<pattern id="iso-aletas" width="4" height="10" patternUnits="userSpaceOnUse"><rect width="4" height="10" fill="#d3dadd"/><path d="M1 0v10" stroke="#8d979d" stroke-width="1.2"/></pattern>
<pattern id="iso-grade" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#3a3f45"/><path d="M0 0h6M0 0v6" stroke="#9aa3a8" stroke-width="1.2"/></pattern>
</defs>`;
  },
  eq(id, estado, o) { const r = render(id, estado, o, 'eq'); return `<g class="iso-eq" data-id="${id}" data-estado="${estado || 'ok'}">${r.svg}</g>`; },
  movel(id, o) { const r = render(id, null, o, 'mv'); return `<g class="iso-movel" data-id="${id}">${r.svg}</g>`; },
  info(id, o) {
    o = o || {};
    const isEq = !!EQ[id], r = render(id, o.estado || 'ok', o, isEq ? 'eq' : 'mv'), b = r.bb;
    const res = { w: n(b[2] - b[0]), h: n(b[3] - b[1]), bbox: b.map(n), topo: nn(r.extra.topo) };
    if (isEq) { res.fumacaXY = nn(r.extra.fumacaXY); res.chao = !!EQ[id].chao; }
    if (r.extra.slotsFn) { const prev = PR; setPR(o.vira === -1 ? -1 : 1); res.slots = r.extra.slotsFn(o.n || 3).map(nn); PR = prev; }
    return res;
  },
  icone(id, estado, tam) {
    tam = tam || 80; ICON = true;
    let r; try { r = render(id, estado || 'ok', {}, EQ[id] ? 'eq' : 'mv'); } finally { ICON = false; }
    const b = r.bb, w = b[2] - b[0], h = b[3] - b[1], pad = 6, k = Math.min((tam - 2 * pad) / w, (tam - 2 * pad) / h);
    const tx0 = tam / 2 - (b[0] + w / 2) * k, ty0 = tam / 2 - (b[1] + h / 2) * k;
    return `<svg class="iso-icone" viewBox="0 0 ${tam} ${tam}" width="${tam}" height="${tam}" role="img" aria-label="${ISO.nome(id)}"><g transform="translate(${n(tx0)} ${n(ty0)}) scale(${n3(k)})">${r.svg}</g></svg>`;
  }
};
G.ISO = ISO;
})(typeof window !== 'undefined' ? window : globalThis);

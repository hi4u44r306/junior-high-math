/* 共用：單元資料陣列 U 與畫圖小工具 */
var U = [];
var M = (function () {
  const F = 28;
  const r1 = n => Math.round(n * 10) / 10;
  const P = p => r1(p[0]) + ',' + r1(p[1]);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const len = a => Math.hypot(a[0], a[1]);
  const dist = (a, b) => len(sub(a, b));
  const unit = a => mul(a, 1 / len(a));
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const mid = (a, b) => lerp(a, b, 0.5);
  const perp = a => [-a[1], a[0]];
  const foot = (p, a, b) => { const d = sub(b, a), t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return lerp(a, b, t); };
  const inter = (a, b, c, d) => { const x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1], x3 = c[0], y3 = c[1], x4 = d[0], y4 = d[1]; const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den; return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)]; };
  const circum = (a, b, c) => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); const s = p => p[0] * p[0] + p[1] * p[1]; return [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d, (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d]; };
  const incen = (a, b, c) => { const la = dist(b, c), lb = dist(a, c), lc = dist(a, b), s = la + lb + lc; return [(la * a[0] + lb * b[0] + lc * c[0]) / s, (la * a[1] + lb * b[1] + lc * c[1]) / s]; };
  const cent = (a, b, c) => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  /* 極座標：角度用數學方向（逆時針、0 度向右） */
  const pt = (c, r, deg) => [c[0] + r * Math.cos(deg * Math.PI / 180), c[1] - r * Math.sin(deg * Math.PI / 180)];
  const ext = (a, b, k) => lerp(a, b, k); // 沿 a→b 延伸到 k 倍

  const L = (a, b, k = '') => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" class="k ${k}"/>`;
  const PL = (pts, k = '') => `<polyline points="${pts.map(P).join(' ')}" class="k ${k}"/>`;
  const PG = (pts, k = '') => `<polygon points="${pts.map(P).join(' ')}" class="k ${k}"/>`;
  const FG = (pts, k = 'pb') => `<polygon points="${pts.map(P).join(' ')}" class="${k}" stroke="none"/>`;
  const RC = (x, y, w, h, k = '', rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="k ${k}"/>`;
  const T = (p, s, k = '', z = F, a = 'middle') => `<text x="${r1(p[0])}" y="${r1(p[1])}" font-size="${z}" text-anchor="${a}" dominant-baseline="middle" class="t ${k}">${s}</text>`;
  const TL = (p, s, k = '', z = F) => T(p, s, k, z, 'start');
  const C = (c, r, k = '') => `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}" class="k ${k}"/>`;
  const D = (p, k = 'fk', r = 7) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" class="${k}"/>`;
  const HO = (p, k = 'sb', r = 8) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" class="k hol ${k}"/>`;
  /* 弧：數學角度 a1→a2（逆時針） */
  const AR = (c, r, a1, a2, k = '') => { const p = pt(c, r, a1), q = pt(c, r, a2); return `<path d="M${P(p)} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${P(q)}" class="k ${k}"/>`; };
  const SEC = (c, r, a1, a2, k = 'pb') => { const p = pt(c, r, a1), q = pt(c, r, a2); return `<path d="M${P(c)} L${P(p)} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${P(q)} Z" class="${k}" stroke="none"/>`; };
  /* 角記號：頂點 V，從 VP 到 VQ 的較小角 */
  const ANG = (V, Pp, Q, r = 40, k = 'sr', n = 1) => { const u = unit(sub(Pp, V)), v = unit(sub(Q, V)); const cr = u[0] * v[1] - u[1] * v[0]; let s = ''; for (let i = 0; i < n; i++) { const rr = r + i * 8; s += `<path d="M${P(add(V, mul(u, rr)))} A${rr} ${rr} 0 0 ${cr > 0 ? 1 : 0} ${P(add(V, mul(v, rr)))}" class="k ${k}"/>`; } return s; };
  const ANGF = (V, Pp, Q, r = 40, k = 'pr') => { const u = unit(sub(Pp, V)), v = unit(sub(Q, V)); const cr = u[0] * v[1] - u[1] * v[0]; return `<path d="M${P(V)} L${P(add(V, mul(u, r)))} A${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${P(add(V, mul(v, r)))} Z" class="${k}" stroke="none"/>`; };
  const ALBL = (V, Pp, Q, s, r = 70, k = 'fr', z = 26) => { const u = unit(sub(Pp, V)), v = unit(sub(Q, V)); const m = unit(add(u, v)); return T(add(V, mul(m, r)), s, k, z); };
  const RA = (V, Pp, Q, s = 22, k = '') => { const u = mul(unit(sub(Pp, V)), s), v = mul(unit(sub(Q, V)), s); return PL([add(V, u), add(add(V, u), v), add(V, v)], k + ' w2'); };
  const TK = (a, b, n = 1, k = 'sr') => { const m = mid(a, b), d = unit(sub(b, a)), p = mul(perp(d), 12); let s = ''; for (let i = 0; i < n; i++) { const o = add(m, mul(d, (i - (n - 1) / 2) * 9)); s += L(add(o, p), sub(o, p), k + ' w2'); } return s; };
  const AW = (a, b, k = 'sb', w = '') => { const d = unit(sub(b, a)), n = perp(d); const h1 = add(sub(b, mul(d, 20)), mul(n, 10)), h2 = sub(sub(b, mul(d, 20)), mul(n, 10)); const fk = k.replace(/\bs([a-z])\b/, 'f$1'); return L(a, sub(b, mul(d, 12)), k + ' ' + w) + `<polygon points="${P(b)} ${P(h1)} ${P(h2)}" class="${fk}"/>`; };
  const CV = (a, b, h, k = 'sb') => { const m = mid(a, b), n = unit(perp(sub(b, a))), c = add(m, mul(n, h)); const d = unit(sub(b, c)); const nn = perp(d); const h1 = add(sub(b, mul(d, 18)), mul(nn, 9)), h2 = sub(sub(b, mul(d, 18)), mul(nn, 9)); const fk = k.replace(/\bs([a-z])\b/, 'f$1'); return `<path d="M${P(a)} Q${P(c)} ${P(b)}" class="k ${k}"/><polygon points="${P(b)} ${P(h1)} ${P(h2)}" class="${fk}"/>`; };
  /* 數線：x 值→畫面 */
  const NL = (o) => { const X = v => o.x + (v - o.a) * o.u; let s = L([o.x - 30, o.y], [X(o.b) + 30, o.y]) + `<polygon points="${P([X(o.b) + 44, o.y])} ${P([X(o.b) + 24, o.y - 10])} ${P([X(o.b) + 24, o.y + 10])}" class="fk"/>`; for (let v = o.a; v <= o.b; v += (o.st || 1)) { s += L([X(v), o.y - 10], [X(v), o.y + 10]); if (!o.nol) s += T([X(v), o.y + 38], v < 0 ? '−' + (-v) : v, v === 0 ? '' : 'tm', o.z || 24); } return { svg: s, X }; };
  /* 坐標平面 */
  const AXES = (o) => { const X = v => o.ox + v * o.u, Y = v => o.oy - v * o.u; let s = ''; for (let i = o.x0; i <= o.x1; i++) s += L([X(i), Y(o.y0)], [X(i), Y(o.y1)], 'sm w1'); for (let j = o.y0; j <= o.y1; j++) s += L([X(o.x0), Y(j)], [X(o.x1), Y(j)], 'sm w1'); s += AW([X(o.x0) - 10, Y(0)], [X(o.x1) + 30, Y(0)], '', 'w2') + AW([X(0), Y(o.y0) + 10], [X(0), Y(o.y1) - 30], '', 'w2'); s += T([X(o.x1) + 30, Y(0) + 28], 'x', '', 24) + T([X(0) + 24, Y(o.y1) - 30], 'y', '', 24) + T([X(0) - 16, Y(0) + 20], 'O', 'tm', 20); if (o.lab !== false) { for (let i = o.x0; i <= o.x1; i++) if (i) s += T([X(i), Y(0) + 22], i < 0 ? '−' + (-i) : i, 'tm', 18); for (let j = o.y0; j <= o.y1; j++) if (j) s += T([X(0) - 16, Y(j)], j < 0 ? '−' + (-j) : j, 'tm', 18); } return { svg: s, X, Y, p: (x, y) => [X(x), Y(y)] }; };
  /* 斜視方塊 */
  const CUBE = (o, i, j, kk, s, k = 'pb') => { const x = o[0] + i * s + j * s * .5, y = o[1] - kk * s - j * s * .5, h = s * .5; return `<polygon points="${P([x, y])} ${P([x + s, y])} ${P([x + s, y - s])} ${P([x, y - s])}" class="k ${k}"/><polygon points="${P([x, y - s])} ${P([x + s, y - s])} ${P([x + s + h, y - s - h])} ${P([x + h, y - s - h])}" class="k ps"/><polygon points="${P([x + s, y])} ${P([x + s + h, y - h])} ${P([x + s + h, y - s - h])} ${P([x + s, y - s])}" class="k py"/>`; };
  const S = (s, svg, e = 99) => ({ s, e, svg });
  return { F, add, sub, mul, len, dist, unit, lerp, mid, perp, foot, inter, circum, incen, cent, pt, ext, L, PL, PG, FG, RC, T, TL, C, D, HO, AR, SEC, ANG, ANGF, ALBL, RA, TK, AW, CV, NL, AXES, CUBE, S };
})();

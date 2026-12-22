/* 互動教具：每個教具有「看講解（動畫）」「動手玩」「練習」三個模式 */
var TOOLS = {};
(function () {
  const { T, TL, C, D, mid, add, sub, mul, unit, dist, lerp, foot, circum, incen, cent } = M;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const tween = (ms, fn) => new Promise(r => { const t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / ms); fn(p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2); p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  const r1 = n => Math.round(n * 10) / 10;
  const neg = n => n < 0 ? '−' + (-n) : '' + n;
  const par = n => n < 0 ? '(−' + (-n) + ')' : '' + n;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const svgPt = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  const ln = (a, b, k = '', delay) => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" class="k ${k}${delay != null ? ' dr' : ''}" pathLength="1"${delay != null ? ` style="animation-delay:${delay}s"` : ''}/>`;

  /* 共用外框：三個模式按鈕、畫面、下方面板 */
  function frame(el, title, vb, modes) {
    el.innerHTML = `<div class="tool"><div class="thead"><span>${title}</span><div class="tmodes">${['看講解', '動手玩', '練習'].map((m, i) => `<button data-m="${i}">${m}</button>`).join('')}</div></div><svg class="tsvg" viewBox="${vb}"></svg><div class="tpanel"></div></div>`;
    const svg = el.querySelector('svg'), panel = el.querySelector('.tpanel');
    const F = { svg, panel, el, tok: 0, alive: () => el.isConnected };
    F.mode = m => { F.tok++; panel.onclick = null; svg.onpointerdown = svg.onpointermove = svg.onpointerup = null; el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === m)); modes[m](F, F.tok); };
    el.querySelector('.tmodes').onclick = e => { const b = e.target.closest('[data-m]'); if (b) F.mode(+b.dataset.m); };
    F.live = t => t === F.tok && F.alive();
    F.fixed = el.dataset.mode != null ? +el.dataset.mode : 0;
    if (el.dataset.mode != null) el.querySelector('.thead').hidden = true;
    return F;
  }

  /* ========== 國一：數線加減 ========== */
  TOOLS['g7-1'] = [{
    t: '數線加減',
    init(el) {
      const X = v => 60 + (v + 10) * 44, iX = x => (x - 60) / 44 - 10;
      const S = { a: 3, b: 2, op: '+', pos: 3, arcs: [], eq: '', drag: true, ghost: null };
      let F;
      const draw = () => {
        let s = `<line x1="30" y1="260" x2="975" y2="260" class="k"/><polygon points="985,260 965,250 965,270" class="fk"/>`;
        for (let v = -10; v <= 10; v++) s += `<line x1="${X(v)}" y1="250" x2="${X(v)}" y2="270" class="k"/>` + T([X(v), 300], neg(v), v ? 'tm' : '', v ? 20 : 24);
        S.arcs.forEach(([f, t]) => { const k = t > f ? 'sg' : 'so'; s += `<path d="M${X(f)},244 Q${(X(f) + X(t)) / 2},180 ${X(t)},244" class="k ${k} w5"/>`; });
        s += `<circle cx="${X(S.a)}" cy="260" r="9" class="fk" opacity=".35"/>`;
        if (S.ghost != null) s += `<circle cx="${X(S.ghost)}" cy="260" r="16" class="k sb hol w5"/>`;
        s += `<circle cx="${X(S.pos)}" cy="260" r="17" class="fr"/>` + T([X(S.pos), 335], neg(Math.round(S.pos)), 'fr', 28);
        s += T([500, 80], S.eq, '', 44);
        F.svg.innerHTML = s;
      };
      const dir = () => Math.sign(S.b) * (S.op === '+' ? 1 : -1);
      const expr = () => `${par(S.a)} ${S.op === '+' ? '+' : '−'} ${par(S.b)}`;
      const walk = async t => {
        S.arcs = []; S.pos = S.a; S.eq = expr() + ' = ?'; draw();
        const d = dir();
        for (let i = 0; i < Math.abs(S.b); i++) {
          if (!F.live(t)) return false;
          const p0 = S.pos; S.arcs.push([p0, p0 + d]);
          await tween(380, p => { if (F.live(t)) { S.pos = p0 + d * p; draw(); } });
          await wait(120);
        }
        if (!F.live(t)) return false; S.pos = Math.round(S.pos); S.eq = expr() + ' = ' + neg(S.pos); draw(); return true;
      };
      const script = [
        [3, 2, '+', '3 + 2：加<b>正數</b>，往<b>右</b>走 2 格，到 5。'],
        [3, -2, '+', '3 + (−2)：加<b>負數</b>，往<b>左</b>走 2 格，到 1。'],
        [3, 2, '−', '3 − 2：減正數，往左走 2 格，到 1。'],
        [3, -2, '−', '3 − (−2)：<b>減號 = 反方向</b>。−2 本來往左，反過來就往右走 2 格，到 5。所以 3 − (−2) = 3 + 2。'],
        [-4, -3, '−', '(−4) − (−3)：減負數，一樣反方向，往右走 3 格，到 −1。']
      ];
      const lesson = async (F, t) => {
        let i = 0;
        const go = async () => { const [a, b, op, cap] = script[i]; Object.assign(S, { a, b, op, ghost: null }); F.panel.innerHTML = `<p class="tcap">${cap}</p><div class="tbtn"><button id="lp">← 上一個</button><button id="lr">再播一次</button><button id="ln" class="pri">下一個 →</button></div><p class="tnote">${i + 1} / ${script.length}</p>`; bind(); await walk(t); };
        const bind = () => { F.panel.querySelector('#lp').onclick = () => { if (i > 0) { i--; F.tok++; t = F.tok; go(); } }; F.panel.querySelector('#ln').onclick = () => { if (i < script.length - 1) { i++; F.tok++; t = F.tok; go(); } }; F.panel.querySelector('#lr').onclick = () => { F.tok++; t = F.tok; go(); }; };
        go();
      };
      const play = (F, t) => {
        S.ghost = null; S.arcs = []; S.pos = S.a; S.eq = '拖紅點選起點'; draw();
        const ui = () => { F.panel.innerHTML = `<div class="trow"><span class="tl">起點</span><button data-d="a-">−</button><b class="tv">${neg(S.a)}</b><button data-d="a+">+</button><span class="tl">　</span><button data-d="op" class="opb">${S.op === '+' ? '加 ＋' : '減 －'}</button><span class="tl">　</span><button data-d="b-">−</button><b class="tv">${par(S.b)}</b><button data-d="b+">+</button><button data-d="go" class="pri">走！</button></div><p class="tnote">正數往右、負數往左；遇到減號就反方向。紅點可以直接拖。</p>`; };
        ui();
        F.panel.onclick = async e => { const d = e.target.closest('[data-d]')?.dataset.d; if (!d) return; if (d === 'a-') S.a = Math.max(-10, S.a - 1); if (d === 'a+') S.a = Math.min(10, S.a + 1); if (d === 'b-') S.b = Math.max(-9, S.b - 1); if (d === 'b+') S.b = Math.min(9, S.b + 1); if (d === 'op') S.op = S.op === '+' ? '−' : '+'; ui(); if (d === 'go') { if (S.a + dir() * Math.abs(S.b) > 10 || S.a + dir() * Math.abs(S.b) < -10) { S.eq = '超出數線了，換小一點的數'; draw(); return; } F.tok++; await walk(F.tok); } else { S.arcs = []; S.pos = S.a; S.eq = expr(); draw(); } };
        dragOn(v => { S.a = v; S.pos = v; S.arcs = []; S.eq = expr(); draw(); ui(); });
      };
      const practice = (F, t) => {
        const q = () => { let a, b, op, ans; do { a = rnd(-8, 8); b = rnd(-7, 7); op = pick(['+', '−']); ans = op === '+' ? a + b : a - b; } while (!b || ans < -10 || ans > 10); Object.assign(S, { a, b, op, ghost: null, arcs: [], pos: a }); S.eq = expr() + ' = ?'; draw();
          F.panel.innerHTML = `<p class="tcap">把紅點拖到答案的位置，再按「檢查」。</p><div class="tbtn"><button id="pc" class="pri">檢查</button><button id="pn">下一題 →</button></div><p class="tfb" id="fb"></p>`;
          F.panel.querySelector('#pc').onclick = async () => { const me = Math.round(S.pos); S.ghost = me; F.tok++; const ok = await walk(F.tok); if (!ok) return; const fb = F.panel.querySelector('#fb'); if (me === ans) { fb.innerHTML = '<span class="ok">答對了！</span>'; } else { fb.innerHTML = `藍圈是你的答案 ${neg(me)}，正確是 <b>${neg(ans)}</b>。看綠色、橘色的箭頭怎麼走。`; } };
          F.panel.querySelector('#pn').onclick = () => { F.tok++; q(); };
          dragOn(v => { S.pos = v; S.arcs = []; S.ghost = null; draw(); }); };
        q();
      };
      const dragOn = fn => { let on = false; F.svg.onpointerdown = e => { on = true; F.svg.setPointerCapture(e.pointerId); move(e); }; const move = e => { if (!on) return; const v = Math.max(-10, Math.min(10, Math.round(iX(svgPt(F.svg, e)[0])))); fn(v); }; F.svg.onpointermove = move; F.svg.onpointerup = () => { on = false; }; };
      F = frame(el, '數線加減', '0 0 1000 380', [(F, t) => { F.svg.onpointerdown = null; lesson(F, t); }, play, practice]); F.mode(F.fixed);
    }
  }];

  /* ========== 國二：配方法拼圖 ========== */
  TOOLS['g8-4'] = [{
    t: '配方法拼圖',
    init(el) {
      const x0 = 110, y0 = 70, X = 230, u = 22;
      const S = { b: 6, st: 0, p: 0 };
      let F;
      const setSt = async st => { const f = S.p, to = st >= 1 ? 1 : 0; if (f !== to) { S.st = -1; await tween(900, q => { S.p = f + (to - f) * q; draw(); }); } S.st = st; draw(); };
      const draw = () => {
        const hb = S.b / 2, w = hb * u;
        const p = S.p, tx = x0 + X + w + (x0 - x0 - X - w) * p, ty = y0 + (X + w) * p, t2 = `translate(${r1(tx)} ${r1(ty)}) rotate(${r1(-90 * p)})`;
        let s = `<rect x="${x0}" y="${y0}" width="${X}" height="${X}" class="k pb"/>` + T([x0 + X / 2, y0 + X / 2], 'x²', '', 44);
        s += `<rect x="${x0 + X}" y="${y0}" width="${w}" height="${X}" class="k po"/>`;
        s += `<g transform="${t2}"><rect x="0" y="0" width="${w}" height="${X}" class="k po"/></g>`;
        s += T([x0 + X / 2, y0 - 24], 'x', '', 26) + T([x0 - 24, y0 + X / 2], 'x', '', 26);
        if (S.st === 0) s += T([x0 + X + w, y0 - 24], S.b, 'fo', 26) + T([x0 + X + w, y0 + X + 40], S.b + 'x', 'fo', 30);
        else if (S.st > 0) s += T([x0 + X + w / 2, y0 - 24], hb, 'fo', 26) + T([x0 - 24, y0 + X + w / 2], hb, 'fo', 26) + T([x0 + X + w / 2, y0 + X / 2], hb + 'x', '', 24) + T([x0 + X / 2, y0 + X + w / 2], hb + 'x', '', 24);
        if (S.st === 2) s += `<rect x="${x0 + X}" y="${y0 + X}" width="${w}" height="${w}" class="k sr d nf blink"/>` + T([x0 + X + w / 2, y0 + X + w / 2], '?', 'fr', 30);
        if (S.st === 3) s += `<rect x="${x0 + X}" y="${y0 + X}" width="${w}" height="${w}" class="k pr pop"/>` + T([x0 + X + w / 2, y0 + X + w / 2], hb * hb, 'fr', 26) + `<path d="M${x0},${y0 + X + w + 20} V${y0 + X + w + 34} H${x0 + X + w} V${y0 + X + w + 20}" class="k sr"/>` + T([x0 + (X + w) / 2, y0 + X + w + 62], `x + ${hb}`, 'fr', 30);
        const eq = S.st <= 0 ? `x² + ${S.b}x` : S.st === 1 ? `x² + ${hb}x + ${hb}x` : S.st === 2 ? `x² + ${hb}x + ${hb}x + <tspan class="fr">?</tspan>` : `x² + ${S.b}x + <tspan class="fr">${hb * hb}</tspan>`;
        s += TL([640, 140], eq, '', 38);
        if (S.st === 3) s += TL([640, 210], `= (x + ${hb})²`, 'fr', 44) + TL([640, 280], `補的角 = (${S.b} ÷ 2)² = ${hb * hb}`, 'tm', 26);
        F.svg.innerHTML = s;
      };
      const caps = ['x² + 6x：一個 x 乘 x 的正方形，加上 6 乘 x 的長方形。想把它拼成<b>大正方形</b>。', '把 6x <b>切成兩半</b>，各 3x，一塊轉下來放到下面。', '還缺右下角一塊，大小是 3 × 3 = <b>9</b>。', '補上 9，就是邊長 x + 3 的正方形：<b>x² + 6x + 9 = (x + 3)²</b>。要加的數 = (一次項係數 ÷ 2)²。'];
      const lesson = async (F, t) => {
        S.b = 6; let i = 0;
        const go = () => { setSt(i); F.panel.innerHTML = `<p class="tcap">${caps[i]}</p><div class="tbtn"><button id="lp">← 上一步</button><button id="ln" class="pri">下一步 →</button></div><p class="tnote">${i + 1} / ${caps.length}</p>`; F.panel.querySelector('#lp').onclick = () => { if (i) { i--; go(); } }; F.panel.querySelector('#ln').onclick = () => { if (i < caps.length - 1) { i++; go(); } }; };
        S.st = 0; S.p = 0; draw(); go();
      };
      const play = F => {
        S.st = 0; S.p = 0; draw();
        F.panel.innerHTML = `<div class="trow"><span class="tl">x² + </span><input id="sb" type="range" min="2" max="12" step="2" value="${S.b}"><b class="tv" id="bv">${S.b}</b><span class="tl">x</span></div><div class="tbtn"><button data-s="1">切兩半</button><button data-s="2">缺哪塊？</button><button data-s="3" class="pri">補角</button><button data-s="0">重來</button></div>`;
        F.panel.querySelector('#sb').oninput = e => { S.b = +e.target.value; F.panel.querySelector('#bv').textContent = S.b; draw(); };
        F.panel.onclick = e => { const b = e.target.closest('[data-s]'); if (b) setSt(+b.dataset.s); };
      };
      const practice = F => {
        F.panel.onclick = null;
        const q = () => { S.b = pick([2, 4, 8, 10, 12]); S.st = 0; S.p = 0; draw();
          F.panel.innerHTML = `<p class="tcap">x² + ${S.b}x + <input id="i1" inputmode="numeric" class="tin"> = (x + <input id="i2" inputmode="numeric" class="tin">)²</p><div class="tbtn"><button id="pc" class="pri">檢查</button><button id="pn">下一題 →</button></div><p class="tfb" id="fb"></p>`;
          F.panel.querySelector('#pc').onclick = async () => { const a1 = +F.panel.querySelector('#i1').value, a2 = +F.panel.querySelector('#i2').value, hb = S.b / 2; await setSt(2); await wait(900); await setSt(3); F.panel.querySelector('#fb').innerHTML = a1 === hb * hb && a2 === hb ? '<span class="ok">答對了！</span>' : `正確是 <b>${hb * hb}</b> 和 <b>${hb}</b>：${S.b} 切兩半是 ${hb}，補的角是 ${hb} × ${hb} = ${hb * hb}。`; };
          F.panel.querySelector('#pn').onclick = q; };
        q();
      };
      F = frame(el, '配方法拼圖', '0 0 1000 520', [lesson, play, practice]); F.mode(F.fixed);
    }
  }];

  /* ========== 國三：三心 ========== */
  TOOLS['g9-3'] = [{
    t: '三心：拖拖看',
    init(el) {
      const S = { A: [460, 110], B: [280, 470], C: [720, 470], m: 'O' };
      let F;
      const ang = (V, P, Q) => { const a = unit(sub(P, V)), b = unit(sub(Q, V)); return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) * 180 / Math.PI; };
      const far = (m, d, k) => ln(add(m, mul(d, -900)), add(m, mul(d, 900)), k);
      const perpDir = (P, Q) => { const d = unit(sub(Q, P)); return [-d[1], d[0]]; };
      /* 每個心的作圖步驟：回傳到第 n 步為止的圖 */
      const build = (m, n, anim) => {
        const { A, B, C } = S; let s = '';
        const dl = i => anim && i === n ? 0 : null;
        const L2 = (a, b, k, i) => ln(a, b, k, dl(i));
        if (m === 'O') {
          const O = circum(A, B, C), R = dist(O, A);
          [[B, C, 'sb'], [C, A, 'sg'], [A, B, 'so']].forEach(([P, Q, k], i) => { if (n > i) { const M_ = mid(P, Q), d = perpDir(P, Q); s += L2(add(M_, mul(d, -700)), add(M_, mul(d, 700)), k + ' w2', i + 1) + D(M_, k.replace('s', 'f'), 6); } });
          if (n > 2) s += D(O, 'fr', 10) + T(add(O, [22, -18]), 'O', 'fr', 30);
          if (n > 3) s += `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="k sr d"/>` + [A, B, C].map(P => ln(O, P, 'sr w2')).join('');
        }
        if (m === 'I') {
          const I = incen(A, B, C);
          [[B, 'sb'], [C, 'sg'], [A, 'so']].forEach(([P, k], i) => { if (n > i) s += L2(P, lerp(P, I, 1.35), k + ' w2', i + 1); });
          if (n > 2) s += D(I, 'fr', 10) + T(add(I, [22, -18]), 'I', 'fr', 30);
          if (n > 3) { const fs = [foot(I, B, C), foot(I, C, A), foot(I, A, B)], r = dist(I, fs[0]); s += `<circle cx="${I[0]}" cy="${I[1]}" r="${r}" class="k sr d"/>` + fs.map(f => ln(I, f, 'sr w2')).join(''); }
        }
        if (m === 'G') {
          const G = cent(A, B, C), Dd = mid(B, C);
          [[A, mid(B, C), 'sb'], [B, mid(C, A), 'sg'], [C, mid(A, B), 'so']].forEach(([P, Q, k], i) => { if (n > i) s += L2(P, Q, k + ' w2', i + 1) + D(Q, k.replace('s', 'f'), 7); });
          if (n > 2) s += D(G, 'fr', 10) + T(add(G, [24, -14]), 'G', 'fr', 30);
          if (n > 3) s += ln(A, G, 'sr w5') + ln(G, Dd, 'sp w5') + T(add(lerp(A, G, .5), [-36, 0]), '2', 'fr', 30) + T(add(lerp(G, Dd, .5), [-30, 0]), '1', 'fp', 30);
        }
        return s;
      };
      const base = () => { const { A, B, C } = S; return `<polygon points="${[A, B, C].map(p => p.join(',')).join(' ')}" class="k w5" style="fill:none"/>` + [[A, 'A', [0, -32]], [B, 'B', [-30, 18]], [C, 'C', [30, 18]]].map(([p, l, o]) => `<circle cx="${p[0]}" cy="${p[1]}" r="16" class="fk" opacity=".15"/>` + D(p) + T(add(p, o), l, '', 30)).join(''); };
      const info = () => { const { A, B, C } = S, a = ang(A, B, C); let s = `∠A = ${Math.round(a)}°`;
        if (S.m === 'O') { const O = circum(A, B, C), bo = ang(O, B, C); const real = a > 90 ? 360 - 2 * a : 2 * a; s += `　∠BOC = ${Math.round(a > 90 ? 360 - bo : bo)}°　${a > 90 ? '360° − 2∠A' : '2∠A'} = ${Math.round(real)}°`; if (Math.abs(a - 90) < 2) s += '　直角：O 在斜邊中點'; else if (a > 90) s += '　鈍角：O 跑到外面'; }
        if (S.m === 'I') { const I = incen(A, B, C); s += `　∠BIC = ${Math.round(ang(I, B, C))}°　90° + ½∠A = ${Math.round(90 + a / 2)}°`; }
        if (S.m === 'G') { const G = cent(A, B, C), Dd = mid(B, C); s += `　AG = ${Math.round(dist(A, G) / 10)}　GD = ${Math.round(dist(G, Dd) / 10)}　→ 2 : 1`; }
        return s; };
      const NM = { O: '外心', I: '內心', G: '重心' };
      const steps = {
        O: ['畫 BC 的<b>中垂線</b>（過中點、垂直 BC）。線上每一點到 B、C 一樣遠。', '再畫 CA 的中垂線。線上每一點到 C、A 一樣遠。', '第三條也交在同一點 → <b>外心 O</b>。', 'O 到三個<b>頂點</b>一樣遠 → 可以畫出<b>外接圓</b>。'],
        I: ['畫 ∠B 的<b>角平分線</b>。線上每一點到 AB、BC 一樣遠。', '再畫 ∠C 的角平分線。', '第三條也交在同一點 → <b>內心 I</b>（一定在裡面）。', 'I 到三條<b>邊</b>一樣遠 → 可以畫出<b>內切圓</b>。'],
        G: ['從 A 連到 BC 的<b>中點</b>：這是<b>中線</b>（不用垂直）。', '再畫 B 到 CA 中點的中線。', '三條中線交在同一點 → <b>重心 G</b>。', '重心把中線分成 <b>2 : 1</b>（靠頂點那段比較長）。']
      };
      const mb = () => `<div class="tbtn">${['O', 'I', 'G'].map(k => `<button data-c="${k}" aria-pressed="${S.m === k}">${NM[k]}</button>`).join('')}</div>`;
      const lesson = F => {
        let n = 1; F.svg.onpointerdown = null;
        const go = () => { F.svg.innerHTML = base() + build(S.m, n, true); F.panel.innerHTML = mb() + `<p class="tcap">${steps[S.m][n - 1]}</p><div class="tbtn"><button id="lp">← 上一步</button><button id="ln" class="pri">下一步 →</button></div><p class="tnote">${NM[S.m]}　${n} / 4</p>`;
          F.panel.querySelector('#lp').onclick = () => { if (n > 1) { n--; go(); } }; F.panel.querySelector('#ln').onclick = () => { if (n < 4) { n++; go(); } }; };
        F.panel.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { S.m = b.dataset.c; n = 1; go(); } };
        go();
      };
      const play = F => {
        const draw = () => { F.svg.innerHTML = base() + build(S.m, 4, false); const i = F.panel.querySelector('#inf'); if (i) i.textContent = info(); };
        F.panel.innerHTML = mb() + `<p class="tcap" id="inf"></p><p class="tnote">拖動 A、B、C 三個頂點，看${'三心'}怎麼跟著動。拉成直角、鈍角試試看。</p>`;
        F.panel.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { S.m = b.dataset.c; F.panel.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); } };
        let hold = null;
        F.svg.onpointerdown = e => { const p = svgPt(F.svg, e); hold = ['A', 'B', 'C'].find(k => dist(S[k], p) < 40); if (hold) F.svg.setPointerCapture(e.pointerId); };
        F.svg.onpointermove = e => { if (!hold) return; const p = svgPt(F.svg, e); S[hold] = [Math.max(30, Math.min(970, p[0])), Math.max(40, Math.min(570, p[1]))]; draw(); };
        F.svg.onpointerup = () => { hold = null; };
        draw();
      };
      const practice = F => {
        F.svg.onpointerdown = null; F.panel.onclick = null;
        const setIso = a => { const w = Math.min(230, 430 * Math.tan(a * Math.PI / 360)); S.A = [500, 520 - w / Math.tan(a * Math.PI / 360)]; S.B = [500 - w, 520]; S.C = [500 + w, 520]; };
        const q = () => {
          const kind = pick(['I', 'O', 'G']); let txt, ans, a;
          if (kind === 'I') { a = pick([40, 50, 60, 70, 80, 100]); txt = `I 是△ABC 的內心，∠A = ${a}°，∠BIC = ? 度`; ans = 90 + a / 2; }
          if (kind === 'O') { a = pick([40, 50, 60, 70, 80]); txt = `O 是△ABC 的外心，∠A = ${a}°，∠BOC = ? 度`; ans = 2 * a; }
          if (kind === 'G') { a = 60; const n = pick([9, 12, 15, 18, 21]); txt = `G 是△ABC 的重心，中線 AD = ${n}，AG = ?`; ans = n * 2 / 3; }
          setIso(a); S.m = kind; F.svg.innerHTML = base();
          F.panel.innerHTML = `<p class="tcap">${txt}</p><div class="trow"><input id="pi" inputmode="decimal" class="tin wide"><button id="pc" class="pri">檢查</button><button id="pn">下一題 →</button></div><p class="tfb" id="fb"></p>`;
          F.panel.querySelector('#pc').onclick = async () => { const me = +F.panel.querySelector('#pi').value; for (let n = 1; n <= 4; n++) { F.svg.innerHTML = base() + build(kind, n, true); await wait(700); if (!F.alive()) return; }
            const why = kind === 'I' ? `∠B + ∠C = ${180 - a}°，各取一半 = ${(180 - a) / 2}°，∠BIC = 180° − ${(180 - a) / 2}° = ${ans}°（90° + ½∠A）` : kind === 'O' ? `O 是外接圓圓心，∠BOC 是圓心角 = 2 × 圓周角 ∠A = ${ans}°` : `重心 2 : 1，AG 占 3 份裡的 2 份 = ${ans}`;
            F.panel.querySelector('#fb').innerHTML = (me === ans ? '<span class="ok">答對了！</span> ' : `正確是 <b>${ans}</b>。`) + why; };
          F.panel.querySelector('#pn').onclick = q;
        };
        q();
      };
      F = frame(el, '三心', '0 0 1000 600', [lesson, play, practice]); F.mode(F.fixed);
    }
  }];

  /* ========== 國三：二次函數 ========== */
  TOOLS['g9-4'] = [{
    t: '二次函數滑桿',
    init(el) {
      const ox = 330, oy = 350, u = 44, YT = 7.5, YB = -3.5;
      const P = (x, y) => [ox + x * u, oy - y * u];
      const S = { a: 1, h: 0, k: 0, tgt: null };
      let F;
      const fmtA = a => a === 1 ? '' : a === -1 ? '−' : a === .5 ? '½' : a === -.5 ? '−½' : neg(a);
      const eq = (a, h, k) => { h = Math.round(h * 10) / 10; k = Math.round(k * 10) / 10; a = Math.round(a * 10) / 10; const inner = h === 0 ? 'x²' : `(x ${h > 0 ? '−' : '+'} ${Math.abs(h)})²`; return `y = ${fmtA(a)}${inner}${k === 0 ? '' : k > 0 ? ' + ' + k : ' − ' + (-k)}`; };
      const curve = (a, h, k, cls) => { let d = ''; for (let x = -6.2; x <= 6.2; x += .05) { const y = a * (x - h) ** 2 + k; if (y > YT + .1 || y < YB - .1) { d += ' '; continue; } const p = P(x, y); d += (d.endsWith(' ') || !d ? 'M' : 'L') + r1(p[0]) + ',' + r1(p[1]); } return `<path d="${d.replace(/\s+/g, ' ').trim()}" class="k ${cls}"/>`; };
      const draw = () => {
        let s = '';
        for (let x = -6; x <= 6; x++) s += `<line x1="${P(x, YB)[0]}" y1="${P(x, YB)[1]}" x2="${P(x, YT)[0]}" y2="${P(x, YT)[1]}" class="k sm w1" opacity=".4"/>` + (x ? T(add(P(x, 0), [0, 20]), neg(x), 'tm', 16) : '');
        for (let y = -3; y <= 7; y++) s += `<line x1="${P(-6.2, y)[0]}" y1="${P(-6.2, y)[1]}" x2="${P(6.2, y)[0]}" y2="${P(6.2, y)[1]}" class="k sm w1" opacity=".4"/>` + (y ? T(add(P(0, y), [-16, 0]), neg(y), 'tm', 16) : '');
        s += `<line x1="${P(-6.3, 0)[0]}" y1="${oy}" x2="${P(6.3, 0)[0]}" y2="${oy}" class="k w2"/><line x1="${ox}" y1="${P(0, YB)[1]}" x2="${ox}" y2="${P(0, YT)[1]}" class="k w2"/>`;
        s += curve(1, 0, 0, 'sm w2 d');
        if (S.tgt) s += curve(S.tgt[0], S.tgt[1], S.tgt[2], 'sg w5 d');
        s += curve(S.a, S.h, S.k, 'sb w5');
        const v = P(S.h, S.k); s += `<line x1="${v[0]}" y1="${P(0, YB)[1]}" x2="${v[0]}" y2="${P(0, YT)[1]}" class="k sr d w2"/>` + D(v, 'fr', 10) + TL(add(v, [14, S.a > 0 ? 28 : -24]), `(${neg(Math.round(S.h * 10) / 10)}, ${neg(Math.round(S.k * 10) / 10)})`, 'fr', 24);
        const hh = Math.round(S.h * 10) / 10, kk = Math.round(S.k * 10) / 10;
        s += TL([640, 90], eq(S.a, S.h, S.k), '', 40) + TL([640, 180], `頂點 (${neg(hh)}, ${neg(kk)})`, 'fr', 30) + TL([640, 235], `對稱軸 x = ${neg(hh)}`, 'fr', 30) + TL([640, 290], `開口向${S.a > 0 ? '上' : '下'}`, '', 30) + TL([640, 345], `${S.a > 0 ? '最小值' : '最大值'} = ${neg(kk)}`, '', 30);
        F.svg.innerHTML = s;
      };
      const anim = async (key, to, ms, t) => { const f = S[key]; await tween(ms, p => { if (F.live(t)) { S[key] = f + (to - f) * p; draw(); } }); S[key] = to; if (F.live(t)) draw(); };
      const script = [
        [{ a: 1, h: 0, k: 0 }, null, 'y = x²：開口向上，頂點在原點 (0, 0)。灰色虛線是它，等一下拿來比較。'],
        [null, ['h', 2], 'y = (x − 2)²：<b>讓括號 = 0</b> → x = 2，頂點跑到 x = 2，整條往<b>右</b>移 2。'],
        [null, ['k', 1], 'y = (x − 2)² + 1：後面 +1，整條往<b>上</b>移 1。頂點 (2, 1)，最小值 = 1。'],
        [null, ['a', 2], 'a 從 1 變 2：頂點不動，開口變<b>窄</b>。|a| 越大越窄。'],
        [null, ['a', -1], 'a 變成負的：開口<b>向下</b>，頂點變成最高點 → 有<b>最大值</b> 1。']
      ];
      const lesson = async (F, t) => {
        let i = 0; S.tgt = null; Object.assign(S, { a: 1, h: 0, k: 0 }); draw();
        const go = async back => { const tt = ++F.tok; if (back) { Object.assign(S, { a: 1, h: 0, k: 0 }); for (let j = 1; j < i; j++) { const [, m] = script[j]; S[m[0]] = m[1]; } draw(); }
          const [set, mv, cap] = script[i]; F.panel.innerHTML = `<p class="tcap">${cap}</p><div class="tbtn"><button id="lp">← 上一步</button><button id="ln" class="pri">下一步 →</button></div><p class="tnote">${i + 1} / ${script.length}</p>`;
          F.panel.querySelector('#lp').onclick = () => { if (i) { i--; go(true); } }; F.panel.querySelector('#ln').onclick = () => { if (i < script.length - 1) { i++; go(false); } };
          if (set) { Object.assign(S, set); draw(); } if (mv) await anim(mv[0], mv[1], 1400, tt); };
        go(false);
      };
      const sliders = (F, onch) => { F.panel.innerHTML = `<div class="trow"><span class="tl">a</span><input id="sa" type="range" min="-3" max="3" step=".5" value="${S.a}"><span class="tl">h</span><input id="sh" type="range" min="-4" max="4" step="1" value="${S.h}"><span class="tl">k</span><input id="sk" type="range" min="-3" max="7" step="1" value="${S.k}"></div>`;
        const up = () => { const a = +F.panel.querySelector('#sa').value; S.a = a === 0 ? (S.a > 0 ? -.5 : .5) : a; F.panel.querySelector('#sa').value = S.a; S.h = +F.panel.querySelector('#sh').value; S.k = +F.panel.querySelector('#sk').value; draw(); onch && onch(); };
        F.panel.querySelectorAll('input').forEach(i => i.oninput = up); up(); };
      const play = F => { S.tgt = null; sliders(F); F.panel.insertAdjacentHTML('beforeend', '<p class="tnote">拉 a、h、k 三個滑桿，看拋物線怎麼動。a 不能是 0。</p>'); };
      const practice = F => {
        const q = () => { S.tgt = [pick([1, -1, 2, -2, .5]), rnd(-3, 3), rnd(-3, 4)]; Object.assign(S, { a: 1, h: 0, k: 0 }); sliders(F);
          F.panel.insertAdjacentHTML('afterbegin', `<p class="tcap">用滑桿畫出 <b>${eq(...S.tgt)}</b></p>`);
          const tg = S.tgt; S.tgt = null; draw();
          F.panel.insertAdjacentHTML('beforeend', `<div class="tbtn"><button id="pc" class="pri">檢查</button><button id="pn">下一題 →</button></div><p class="tfb" id="fb"></p>`);
          F.panel.querySelector('#pc').onclick = () => { S.tgt = tg; draw(); const ok = S.a === tg[0] && S.h === tg[1] && S.k === tg[2]; F.panel.querySelector('#fb').innerHTML = ok ? '<span class="ok">答對了！綠色虛線就是正確答案，跟你的重疊。</span>' : `綠色虛線是正確的：頂點 (${neg(tg[1])}, ${neg(tg[2])})，a = ${tg[0]}。${tg[1] < 0 ? `提醒：括號裡是「x − h」，(x + ${-tg[1]}) 代表 h = ${neg(tg[1])}。` : ''}`; };
          F.panel.querySelector('#pn').onclick = q; };
        q();
      };
      F = frame(el, '二次函數', '0 0 1000 560', [lesson, play, practice]); F.mode(F.fixed);
    }
  }];
})();

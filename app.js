{
  const $ = id => document.getElementById(id);
  const GN = { 7: '國一', 8: '國二', 9: '國三' };
  const LET = 'ABCD';
  let u = null, S = [], i = 0, sub = 0;

  /* 字體 */
  let z = 1;
  try { z = +localStorage.getItem('mz') || 1; } catch (e) { }
  const setZ = v => { z = Math.min(1.8, Math.max(0.7, Math.round(v * 10) / 10)); document.documentElement.style.setProperty('--z', z); try { localStorage.setItem('mz', z); } catch (e) { } };
  setZ(z);

  /* 把一個單元變成一張張投影片。每張：{h: (sub)=>html, n: 這張要按幾下} */
  function build(x) {
    const s = [], tag = `${GN[x.g]}${x.sem} · 第 ${x.n} 單元`;
    s.push({ n: 1, h: () => `<p class="lab">${tag}</p><p class="huge">${x.t}</p>` });
    (TOOLS[x.id] || []).forEach(t => s.push({ n: 1, tool: t, h: () => `<div class="tw"></div>` }));
    const cls = x.cls || [];
    cls.filter(c => c.k === 'hook').forEach(c => s.push({ n: 2, k: c, h: k => `<p class="lab">猜猜看</p><p class="big">${c.q}</p><ul class="opts">${c.opts.map((o, j) => `<li data-o="${j}" class="${k && j === c.a ? 'right' : ''}"><span>${LET[j]}</span>${o}</li>`).join('')}</ul><p class="mid ${k ? '' : 'hide'}">${c.ex}</p>` }));
    x.figs.forEach(f => s.push({ n: f.caps.length, fig: f, h: k => `<svg class="fig" viewBox="${f.vb || '0 0 900 520'}" role="img" aria-label="${f.t}">${f.L.map(l => `<g data-s="${l.s}" data-e="${l.e}">${l.svg}</g>`).join('')}</svg><p class="cap">${f.caps[k]}</p>` }));
    x.key.forEach((t, j) => s.push({ n: 1, h: () => `<p class="lab">重點 ${j + 1} / ${x.key.length}</p><p class="big">${t}</p>` }));
    x.terms.forEach(t => s.push({ n: 1, h: () => `<p class="lab">名詞</p><p class="term">${t[0]}</p><p class="mid">${t[1]}</p>` }));
    x.why.forEach(t => s.push({ n: 2, h: k => `<p class="lab">為什麼？</p><p class="big">${t[0]}</p><p class="mid ${k ? '' : 'hide'}">${t[1]}</p>` }));
    x.traps.forEach(t => s.push({ n: 2, h: k => `<p class="lab">這樣對嗎？</p><p class="big ${k ? 'x' : ''}">${t[0]}</p><p class="mid o ${k ? '' : 'hide'}">${t[1]}</p>` }));
    cls.forEach(c => {
      if (c.k === 'quick') c.items.forEach((q, j) => s.push({ n: 2, h: k => `<p class="lab">搶答 ${j + 1} / ${c.items.length}</p><p class="huge c">${q[0]}</p><p class="huge c ok ${k ? '' : 'hide'}" style="margin-top:.4em">${q[1]}</p>` }));
      if (c.k === 'bug') s.push({ n: 2, h: k => `<p class="lab">哪一行錯了？</p><p class="big">${c.q}</p><div class="lines">${c.lines.map((l, j) => `<div class="${k && j === c.bad ? 'bad' : ''}">${l}</div>`).join('')}</div><p class="mid ${k ? '' : 'hide'}">${c.fix}</p>` });
      if (c.k === 'end') s.push({ n: 2, h: k => `<p class="lab">下課前一題</p><p class="huge c">${c.q}</p><p class="big c ok ${k ? '' : 'hide'}" style="margin-top:.5em">${c.a}</p>` });
    });
    return s;
  }

  function show(anim) {
    const sl = S[i];
    if (sl.fig) {
      if (!$('s').querySelector('svg') || anim) $('s').innerHTML = sl.h(sub);
      else $('s').querySelector('.cap').innerHTML = sl.fig.caps[sub];
      const st = sub + 1;
      $('s').querySelectorAll('svg > g').forEach(g => { const a = +g.dataset.s, e = +g.dataset.e, on = a <= st && st <= e; g.style.display = on ? '' : 'none'; g.classList.toggle('new', on && a === st); });
    } else if (sl.tool) { if (anim || !$('s').querySelector('.tool')) { $('s').innerHTML = sl.h(sub); sl.tool.init($('s').querySelector('.tw')); } }
    else $('s').innerHTML = sl.h(sub);
    $('pg').textContent = `${i + 1} / ${S.length}`;
    $('pv').disabled = i === 0 && sub === 0;
  }
  function next() {
    if (sub < S[i].n - 1) { sub++; show(); }
    else if (i < S.length - 1) { i++; sub = 0; show(true); }
    else { const j = U.indexOf(u); if (U[j + 1]) location.hash = U[j + 1].id; }
  }
  function prev() {
    if (sub > 0) { sub--; show(); }
    else if (i > 0) { i--; sub = S[i].fig ? S[i].n - 1 : 0; show(true); }
  }

  function open(x) { u = x; S = build(x); i = 0; sub = 0; show(true); $('ov').hidden = true; }
  function route() { const x = U.find(v => v.id === location.hash.slice(1)) || U[0]; if (x !== u) open(x); else $('ov').hidden = true; }

  function menu() {
    $('gl').innerHTML = [7, 8, 9].map(g => {
      let last = '', h = `<div><h2>${GN[g]}</h2>`;
      U.filter(x => x.g === g).forEach(x => { if (x.sem !== last) { h += `<h3>${x.sem}學期</h3>`; last = x.sem; } h += `<button data-u="${x.id}" aria-current="${x === u}">${x.n}. ${x.t}</button>`; });
      return h + '</div>';
    }).join('');
    $('ov').hidden = false;
  }

  $('menu').onclick = menu;
  $('cl').onclick = () => { $('ov').hidden = true; };
  $('nx').onclick = next;
  $('pv').onclick = prev;
  $('zm').onclick = () => { setZ(z - 0.1); };
  $('zp').onclick = () => { setZ(z + 0.1); };
  $('fs').onclick = () => { try { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => { }); } catch (e) { } };
  $('gl').onclick = e => { const b = e.target.closest('button[data-u]'); if (!b) return; if (location.hash.slice(1) === b.dataset.u) { $('ov').hidden = true; return; } location.hash = b.dataset.u; };
  /* 點選項或點算式那一行，就直接公布 */
  $('s').onclick = e => {
    const o = e.target.closest('[data-o]');
    if (o && sub === 0) { const c = S[i].k; if (+o.dataset.o === c.a) next(); else o.classList.add('wrong'); return; }
    if (e.target.closest('.lines div') && sub === 0) next();
  };
  document.addEventListener('keydown', e => {
    if (!$('ov').hidden) { if (e.key === 'Escape') $('ov').hidden = true; return; }
    if (e.target.closest && e.target.closest('.tool, input')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { next(); e.preventDefault(); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { prev(); e.preventDefault(); }
    if (e.key === 'm' || e.key === 'M') menu();
  });
  addEventListener('hashchange', route);
  U.forEach(x => { x.g = +x.id.slice(1, 2); });
  route();
}

{
  /* 一個單元＝一頁，往下捲就好：教具（看動畫／動手玩／練習）→ 重點 → 名詞 → 分步圖解 → 為什麼 → 常錯 → 題目 */
  const $ = id => document.getElementById(id);
  const GN = { 7: '國一', 8: '國二', 9: '國三' };
  const LET = 'ABCD';
  let u = null;

  let z = 1;
  try { z = +localStorage.getItem('mz') || 1; } catch (e) { }
  const setZ = v => { z = Math.min(1.8, Math.max(0.7, Math.round(v * 10) / 10)); document.documentElement.style.setProperty('--z', z); try { localStorage.setItem('mz', z); } catch (e) { } };
  setZ(z);

  const ans = (q, a) => `<div class="qa"><div class="q">${q}</div><button class="see">看答案</button><div class="a" hidden>${a}</div></div>`;
  const sec = (t, body) => body ? `<section><h2>${t}</h2>${body}</section>` : '';

  function page(x) {
    const tag = `${GN[x.g]}${x.sem} · 第 ${x.n} 單元`;
    const tools = TOOLS[x.id] || [];
    const cls = x.cls || [];
    let h = `<header><p class="lab">${tag}</p><h1>${x.t}</h1></header>`;
    tools.forEach((t, ti) => {
      h += sec('看動畫', `<div class="tw" data-t="${ti}" data-mode="0"></div>`);
      h += sec('動手玩', `<div class="tw" data-t="${ti}" data-mode="1"></div>`);
      h += sec('練習', `<div class="tw" data-t="${ti}" data-mode="2"></div>`);
    });
    if (!tools.length) h += sec('分步圖解', x.figs.map((f, j) => figBlock(f, j)).join(''));
    h += sec('重點', `<ol class="keys">${x.key.map(k => `<li>${k}</li>`).join('')}</ol>`);
    h += sec('名詞', `<dl class="terms">${x.terms.map(t => `<dt>${t[0]}</dt><dd>${t[1]}</dd>`).join('')}</dl>`);
    if (tools.length) h += sec('分步圖解', x.figs.map((f, j) => figBlock(f, j)).join(''));
    h += sec('為什麼？', x.why.map(t => ans(t[0], t[1])).join(''));
    h += sec('常錯', x.traps.map(t => `<div class="trap"><p class="x">${t[0]}</p><p class="o">${t[1]}</p></div>`).join(''));
    let qs = '';
    cls.forEach(c => {
      if (c.k === 'hook') qs += `<div class="qa"><div class="q">${c.q}</div><ul class="opts" data-a="${c.a}">${c.opts.map((o, j) => `<li data-o="${j}"><span>${LET[j]}</span>${o}</li>`).join('')}</ul><div class="a" hidden>${c.ex}</div></div>`;
      if (c.k === 'quick') qs += `<div class="quick">${c.items.map(q => ans(q[0], q[1])).join('')}</div>`;
      if (c.k === 'bug') qs += `<div class="qa"><div class="q">哪一行錯了？${c.q}</div><div class="lines" data-bad="${c.bad}">${c.lines.map((l, j) => `<div data-l="${j}">${l}</div>`).join('')}</div><button class="see">看答案</button><div class="a" hidden>${c.fix}</div></div>`;
      if (c.k === 'end') qs += ans('下課前一題：' + c.q, c.a);
    });
    h += sec('題目', qs);
    const j = U.indexOf(x), nx = U[j + 1];
    h += `<footer>${nx ? `<a href="#${nx.id}">下一單元：${nx.t} →</a>` : ''}</footer>`;
    return h;
  }
  function figBlock(f, j) {
    return `<div class="figb" data-f="${j}" data-st="1"><p class="ft">${f.t}</p><svg class="fig" viewBox="${f.vb || '0 0 900 520'}" role="img" aria-label="${f.t}">${f.L.map(l => `<g data-s="${l.s}" data-e="${l.e}">${l.svg}</g>`).join('')}</svg><p class="cap"></p><div class="fnav"><button data-fs="-1">← 上一步</button><span></span><button data-fs="1" class="pri">下一步 →</button></div></div>`;
  }
  function figShow(b) {
    const f = u.figs[+b.dataset.f], st = +b.dataset.st;
    b.querySelectorAll('svg > g').forEach(g => { const a = +g.dataset.s, e = +g.dataset.e, on = a <= st && st <= e; g.style.display = on ? '' : 'none'; g.classList.toggle('new', on && a === st); });
    b.querySelector('.cap').innerHTML = f.caps[st - 1];
    b.querySelector('.fnav span').textContent = `${st} / ${f.caps.length}`;
  }

  function open(x) {
    u = x; $('s').innerHTML = page(x); $('ov').hidden = true; scrollTo(0, 0);
    $('s').querySelectorAll('.tw').forEach(el => { const t = (TOOLS[x.id] || [])[+el.dataset.t]; if (t) t.init(el); });
    $('s').querySelectorAll('.figb').forEach(figShow);
    document.title = x.t + '｜國中數學';
  }
  function route() { const x = U.find(v => v.id === location.hash.slice(1)) || U[0]; if (x !== u) open(x); else $('ov').hidden = true; }

  function menu() {
    $('gl').innerHTML = [7, 8, 9].map(g => {
      let last = '', h = `<div><h2>${GN[g]}</h2>`;
      U.filter(x => x.g === g).forEach(x => { if (x.sem !== last) { h += `<h3>${x.sem}學期</h3>`; last = x.sem; } h += `<button data-u="${x.id}" aria-current="${x === u}">${x.n}. ${x.t}${TOOLS[x.id] ? '　★' : ''}</button>`; });
      return h + '</div>';
    }).join('');
    $('ov').hidden = false;
  }

  $('menu').onclick = menu;
  $('cl').onclick = () => { $('ov').hidden = true; };
  $('zm').onclick = () => { setZ(z - 0.1); };
  $('zp').onclick = () => { setZ(z + 0.1); };
  $('fs').onclick = () => { try { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => { }); } catch (e) { } };
  $('gl').onclick = e => { const b = e.target.closest('button[data-u]'); if (!b) return; if (location.hash.slice(1) === b.dataset.u) { $('ov').hidden = true; return; } location.hash = b.dataset.u; };
  $('s').onclick = e => {
    if (e.target.closest('.tool')) return;
    const see = e.target.closest('.see');
    if (see) { const a = see.parentNode.querySelector('.a'); a.hidden = !a.hidden; see.textContent = a.hidden ? '看答案' : '收起來'; const ln = see.parentNode.querySelector('.lines'); if (ln) ln.children[+ln.dataset.bad].classList.toggle('bad', !a.hidden); return; }
    const o = e.target.closest('[data-o]');
    if (o) { const ul = o.parentNode, ok = +o.dataset.o === +ul.dataset.a; o.classList.add(ok ? 'right' : 'wrong'); if (ok) ul.parentNode.querySelector('.a').hidden = false; return; }
    const l = e.target.closest('[data-l]');
    if (l) { const ln = l.parentNode; if (+l.dataset.l === +ln.dataset.bad) { l.classList.add('bad'); const qa = ln.parentNode; qa.querySelector('.a').hidden = false; qa.querySelector('.see').textContent = '收起來'; } else l.classList.add('nope'); return; }
    const fb = e.target.closest('.figb');
    if (fb) { const d = e.target.closest('[data-fs]') ? +e.target.closest('[data-fs]').dataset.fs : e.target.closest('svg') ? 1 : 0; if (!d) return; const n = u.figs[+fb.dataset.f].caps.length; fb.dataset.st = Math.max(1, Math.min(n, +fb.dataset.st + d)); figShow(fb); }
  };
  document.addEventListener('keydown', e => {
    if (!$('ov').hidden) { if (e.key === 'Escape') $('ov').hidden = true; return; }
    if (e.target.closest && e.target.closest('input')) return;
    if (e.key === 'm' || e.key === 'M') menu();
  });
  addEventListener('hashchange', route);
  U.forEach(x => { x.g = +x.id.slice(1, 2); });
  route();
}

{
  const $ = id => document.getElementById(id);
  const GN = { 7: '國一', 8: '國二', 9: '國三' };
  const SEC = [['key', '重點'], ['terms', '專有名詞'], ['why', '為什麼'], ['traps', '常錯'], ['figs', '分步圖解']];
  let u = null, sec = 'key', fi = 0, si = 1, ci = 0, qi = 0;
  const secs = () => (u.cls ? [['cls', '上課闖關']] : []).concat(SEC);

  /* 字體大小 */
  let z = 1;
  try { z = +localStorage.getItem('mz') || 1; } catch (e) { }
  const setZ = v => { z = Math.min(1.8, Math.max(0.8, Math.round(v * 10) / 10)); document.documentElement.style.setProperty('--z', z); try { localStorage.setItem('mz', z); } catch (e) { } };
  setZ(z);
  $('zm').onclick = () => setZ(z - 0.1);
  $('zp').onclick = () => setZ(z + 0.1);
  $('fs').onclick = () => { try { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => { }); } catch (e) { } };

  const grade = id => +id.slice(1, 2);
  const unitsOf = g => U.filter(x => x.g === g);

  function drawUnits() {
    const g = u.g;
    document.querySelectorAll('#grades button').forEach(b => b.setAttribute('aria-current', +b.dataset.g === g));
    let last = '', h = '';
    unitsOf(g).forEach(x => {
      if (x.sem !== last) { h += `<span class="sem">${GN[g]}${x.sem}</span>`; last = x.sem; }
      h += `<button data-u="${x.id}" aria-current="${x === u}">${x.n}. ${x.t}</button>`;
    });
    $('units').innerHTML = h;
  }

  function panel() {
    if (sec === 'cls') return clsPanel();
    if (sec === 'key') return `<ol class="key">${u.key.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`;
    if (sec === 'terms') return `<dl class="terms">${u.terms.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
    if (sec === 'why') return `<div class="bar"><button id="wo">全部打開</button><button id="wc">全部收起</button></div><div class="why">${u.why.map(x => `<details><summary>${x[0]}</summary><div>${x[1]}</div></details>`).join('')}</div><p class="hint">先讓學生想，再點開答案。</p>`;
    if (sec === 'traps') return `<div class="traps">${u.traps.map(x => `<div class="trap"><p class="x"><span>${x[0]}</span></p><p class="o"><span>${x[1]}</span></p></div>`).join('')}</div>`;
    const f = u.figs[fi];
    return (u.figs.length > 1 ? `<div class="fsel">${u.figs.map((x, i) => `<button data-f="${i}" aria-current="${i === fi}">${i + 1}. ${x.t}</button>`).join('')}</div>` : `<div class="fsel"><button aria-current="true">${f.t}</button></div>`)
      + `<figure><svg class="fig" id="svg" viewBox="${f.vb || '0 0 900 520'}" role="img" aria-label="${f.t}">${f.L.map(l => `<g data-s="${l.s}" data-e="${l.e}">${l.svg}</g>`).join('')}</svg></figure>`
      + `<p class="cap" id="cap" aria-live="polite"></p><div class="ctl"><button id="pv">上一步</button><button id="nx" class="nx">下一步</button><button id="rs">從頭</button><div class="dots" id="dots"></div></div>`
      + `<p class="hint">鍵盤：← → 換步驟。</p>`;
  }

  const LET = 'ABCD';
  const KN = { hook: '猜猜看', quick: '搶答', bug: '抓錯', end: '下課前一題' };
  function clsPanel() {
    const L = u.cls, c = L[ci];
    let h = `<div class="cnav">${L.map((x, i) => `<button data-c="${i}" aria-current="${i === ci}"><b>${i + 1}</b> ${x.t || KN[x.k]}</button>`).join('')}</div>`;
    h += `<div class="stage st-${c.k}"><div class="sk">${c.t || KN[c.k]}</div>`;
    if (c.k === 'hook') {
      h += `<p class="bigq">${c.q}</p><p class="vote">先讓全班舉手投票，再按選項</p><div class="opts">${c.opts.map((o, i) => `<button class="opt" data-o="${i}"><span>${LET[i]}</span>${o}</button>`).join('')}</div>`
        + `<div class="row"><button class="go" id="rv">公布答案</button>${c.fig != null ? `<button class="go2" data-gofig="${c.fig}">看圖解</button>` : ''}</div><div class="ex" id="ex" hidden>${c.ex}</div>`;
    } else if (c.k === 'quick' || c.k === 'end') {
      const items = c.items || [[c.q, c.a]], it = items[qi];
      h += (items.length > 1 ? `<p class="cnt">第 ${qi + 1} 題 / ${items.length} 題</p>` : '') + `<p class="hugeq">${it[0]}</p>`
        + `<div class="tbar"><i id="tb"></i></div><p class="tup" id="tup" hidden>時間到！</p>`
        + `<div class="row"><button class="go2" id="tm">開始倒數 ${c.sec || 15} 秒</button><button class="go" id="qa">看答案</button>${qi < items.length - 1 ? '<button class="go2" id="qn">下一題 →</button>' : ''}</div><p class="ans" id="ans" hidden>${it[1]}</p>`;
    } else if (c.k === 'bug') {
      h += `<p class="bigq">${c.q}</p><p class="vote">哪一行錯了？請學生上台指出來，再點那一行</p><div class="work">${c.lines.map((l, i) => `<button class="ln" data-l="${i}">${l}</button>`).join('')}</div>`
        + `<div class="row"><button class="go" id="bv">公布答案</button></div><div class="ex" id="ex" hidden>${c.fix}</div>`;
    }
    h += `</div><div class="ctl cctl"><button id="cp"${ci ? '' : ' disabled'}>← 上一關</button><button id="cn" class="nx"${ci < L.length - 1 ? '' : ' disabled'}>下一關 →</button></div>`;
    return h;
  }
  function clsClick(b) {
    const c = u.cls[ci];
    if (b.dataset.c) { ci = +b.dataset.c; qi = 0; $('panel').innerHTML = panel(); return true; }
    if (b.id === 'cn' || b.id === 'cp') { ci += b.id === 'cn' ? 1 : -1; qi = 0; $('panel').innerHTML = panel(); return true; }
    if (b.dataset.o) { const i = +b.dataset.o; b.classList.add(i === c.a ? 'right' : 'wrong'); if (i === c.a) { $('ex').hidden = false; } return true; }
    if (b.id === 'rv') { document.querySelector(`.opt[data-o="${c.a}"]`).classList.add('right'); $('ex').hidden = false; return true; }
    if (b.dataset.gofig) { sec = 'figs'; fi = +b.dataset.gofig; si = 1; render(); document.querySelector('.tabs').scrollIntoView({ block: 'start' }); return true; }
    if (b.id === 'tm') { const t = $('tb'); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = `tick ${c.sec || 15}s linear forwards`; $('tup').hidden = true; t.onanimationend = () => { $('tup').hidden = false; }; return true; }
    if (b.id === 'qa') { $('ans').hidden = false; $('tb').style.animationPlayState = 'paused'; return true; }
    if (b.id === 'qn') { qi++; $('panel').innerHTML = panel(); return true; }
    if (b.dataset.l) { const i = +b.dataset.l; b.classList.add(i === c.bad ? 'right' : 'ok'); if (i === c.bad) $('ex').hidden = false; return true; }
    if (b.id === 'bv') { document.querySelector(`.ln[data-l="${c.bad}"]`).classList.add('right'); $('ex').hidden = false; return true; }
    return false;
  }

  function step() {
    const f = u.figs[fi], n = f.caps.length;
    document.querySelectorAll('#svg > g').forEach(g => {
      const s = +g.dataset.s, e = +g.dataset.e, on = s <= si && si <= e;
      g.style.display = on ? '' : 'none';
      g.classList.toggle('new', on && s === si);
    });
    $('cap').innerHTML = f.caps[si - 1];
    $('pv').disabled = si <= 1;
    $('nx').disabled = si >= n;
    $('dots').innerHTML = f.caps.map((_, i) => `<i class="${i < si ? 'on' : ''}"></i>`).join('');
  }

  function render() {
    const i = U.indexOf(u), pr = U[i - 1], nx = U[i + 1];
    $('main').innerHTML = `<div class="uh"><span>${GN[u.g]}${u.sem} · 第 ${u.n} 單元</span><h2>${u.t}</h2></div>`
      + `<div class="tabs" role="tablist">${secs().map(s => `<button role="tab" data-s="${s[0]}" aria-selected="${s[0] === sec}">${s[1]}${s[0] === 'figs' ? ' (' + u.figs.length + ')' : ''}</button>`).join('')}</div>`
      + `<section id="panel" role="tabpanel">${panel()}</section>`
      + (u.note ? `<div class="note">${u.note}</div>` : '')
      + `<div class="pager">${pr ? `<button data-u="${pr.id}">← ${GN[pr.g]} ${pr.t}</button>` : '<span></span>'}${nx ? `<button data-u="${nx.id}">${GN[nx.g]} ${nx.t} →</button>` : '<span></span>'}</div>`;
    if (sec === 'figs') step();
    drawUnits();
  }

  function open(x, keepSec) {
    u = x; if (!keepSec) sec = u.cls ? 'cls' : 'key'; fi = 0; si = 1; ci = 0; qi = 0;
    render();
  }

  function route() {
    const h = location.hash.slice(1);
    let x = U.find(v => v.id === h);
    if (!x) x = U[0];
    if (x !== u) open(x);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (sec === 'cls' && clsClick(b)) return;
    if (b.dataset.g) { const x = unitsOf(+b.dataset.g)[0]; if (x) location.hash = x.id; return; }
    if (b.dataset.u) { location.hash = b.dataset.u; scrollTo({ top: 0 }); return; }
    if (b.dataset.s) { sec = b.dataset.s; fi = 0; si = 1; render(); if (sec === 'figs') document.querySelector('.tabs').scrollIntoView({ block: 'start' }); return; }
    if (b.dataset.f) { fi = +b.dataset.f; si = 1; $('panel').innerHTML = panel(); step(); return; }
    if (b.id === 'nx') { si = Math.min(si + 1, u.figs[fi].caps.length); step(); }
    if (b.id === 'pv') { si = Math.max(si - 1, 1); step(); }
    if (b.id === 'rs') { si = 1; step(); }
    if (b.id === 'wo' || b.id === 'wc') document.querySelectorAll('.why details').forEach(d => d.open = b.id === 'wo');
  });
  document.addEventListener('keydown', e => {
    if (sec !== 'figs' || e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight' && si < u.figs[fi].caps.length) { si++; step(); e.preventDefault(); }
    if (e.key === 'ArrowLeft' && si > 1) { si--; step(); e.preventDefault(); }
  });
  addEventListener('hashchange', route);
  U.forEach(x => { x.g = grade(x.id); });
  route();
}

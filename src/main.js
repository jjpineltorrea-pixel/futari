import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { StatusBar, Style } from '@capacitor/status-bar';
import { S, load, save, uid, today, daysBetween, touch } from './store.js';
import { $, $$, esc, toast, modal } from './ui.js';
import { t, fmtDate, loc } from './i18n.js';
import { ICON, PATTERNS, crane, cranes } from './art.js';
import { sfx, buzz } from './fx.js';
import * as P from './places-api.js';
import * as photos from './photos.js';
import { CREDITS } from './credits.js';
import { sync, connected } from './sync.js';
import { gift, door, letter, tour, welcome } from './gift.js';

/* global __VERSION__, __BUILD__ */
const REPO = 'jjpineltorrea-pixel/futari', MOVE = '2027-08-01';
const app = $('#app'), native = Capacitor.isNativePlatform();
const TYPES = ['nature', 'temple', 'castle', 'art', 'onsen', 'geek', 'shop', 'active'];
let stack = ['home'], q = null, wx = null, tab = 'plans', skip = [], from = P.TOKYO, here = false, busy = false;

// ---------- Navegación ----------
const VIEWS = {};
function go(v, arg) { stack.push([v, arg]); render(); }
function back() {
  const m = $('.modal-bg'); if (m) { $$('[data-i]', m)[0]?.click(); return; }
  if (busy) return; if (stack.length > 1) { stack.pop(); render(); } else if (native) App.exitApp();
}
function home() { stack = ['home']; render(); }
function render() {
  const top = stack[stack.length - 1], [v, arg] = Array.isArray(top) ? top : [top];
  app.innerHTML = ''; const scr = document.createElement('main'); scr.className = `screen v-${v}`; app.appendChild(scr); VIEWS[v](scr, arg); hydrate(scr);
}
const head = (title, sub = '') => `<header class="head"><button class="ib" data-act="back" aria-label="${t('back')}">${ICON.back}</button><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
app.addEventListener('click', (e) => { if (e.target.closest('[data-act=back]')) { buzz(); back(); } });

// Pone las fotos vuestras cuando estén leídas del móvil.
function hydrate(root) { $$('[data-photo]', root).forEach(async (el) => { const u = await photos.url(el.dataset.photo); if (u) { el.style.backgroundImage = `url("${u}")`; el.classList.add('has'); } }); }
const PAT = ['seigaiha', 'asanoha', 'shippo', 'yabane', 'kikko'];
const cover = (p, cls = '') => {
  if (P.isPhoto(p)) return `<div class="cover ${cls}" style="background-image:url(photos/${p.id}.jpg)"></div>`;
  const n = [...p.id].reduce((s, c) => s + c.charCodeAt(0), 0) % PAT.length;
  return `<div class="cover pat ${cls}" style="--pat:${PATTERNS[PAT[n]].replace(/"/g, "'")}"></div>`;
};
const yen = (y) => (y == null ? '' : y === 0 ? t('y_0') : '¥'.repeat(y));
const stamp = (p) => (p.back ? `<span class="hanko" title="${esc(t('backWith'))}" lang="ja">再</span>` : '');
const open = (url) => { if (native) window.location.href = url; else window.open(url, '_blank'); };

// ---------- Portada ----------
function theme() { document.documentElement.dataset.dye = S.dye; document.documentElement.lang = S.lang; if (native) StatusBar.setStyle({ style: Style.Dark }).catch(() => {}); }
const tile = (k, ic, pat, cls = '') => `<button class="tile ${cls}" data-go="${k}" data-tour="${k}" style="--pat:${PATTERNS[pat].replace(/"/g, "'")}"><span class="ti">${ICON[ic]}</span><b>${t(k)}</b><small>${t(k + 'S')}</small></button>`;
VIEWS.home = (el) => {
  const left = daysBetween(today(), MOVE), n = Math.abs(left);
  el.innerHTML = `<section class="hero"><div class="bg"></div><div class="veil"></div>
    <div class="brand">${cranes(58)}<span>Futari</span></div><button class="ib gear" data-go="settings" aria-label="${t('settings')}">${ICON.gear}</button>
    <div class="count" data-tour="count"><strong>${left > 0 ? n : n + 1}</strong><span>${left > 0 ? t(n === 1 ? 'day1' : 'days') : t('livedays')}</span><div class="wx"></div></div></section>
    <nav class="tiles">${tile('plan', 'plan', 'seigaiha', 'wide')}${tile('surprise', 'surprise', 'asanoha')}${tile('eat', 'eat', 'shippo')}${tile('want', 'want', 'yabane')}${tile('ours', 'ours', 'kikko')}</nav>
    <section class="soon" data-tour="soon"><h2>${t('soon')}</h2>${['album', 'dinner', 'events'].map((k) => `<div><b>${t(k)}</b><span>${t(k + 'S')}</span></div>`).join('')}</section>`;
  el.onclick = (e) => { const b = e.target.closest('[data-go]'); if (!b) return; buzz(); const k = b.dataset.go; if (k === 'plan') { q = { when: '', what: [], far: 9, io: 'x', y: 9 }; skip = []; } if (k === 'ours') tab = P.plans().some((p) => !p.done) ? 'plans' : 'todo'; go(k); };
  const mem = P.plans().filter((p) => p.done && p.photo), bg = $('.bg', el);
  if (mem.length) photos.url(mem[Math.floor(Math.random() * mem.length)].photo).then((u) => { if (u) bg.style.backgroundImage = `url("${u}")`; });
  clock(); if (!wx || Date.now() - wx.at > 9e5) weather();
};
function clock() {
  const el = $('.wx'); if (!el) return;
  const h = new Intl.DateTimeFormat(loc(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tokyo' }).format(new Date());
  el.innerHTML = `<span>${t('now')}</span><b>${h}</b>${wx ? `<b class="w">${ICON[wx.kind]}${Math.round(wx.temp)}°</b>` : ''}`;
}
setInterval(clock, 15000);
async function weather() {
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=35.68&longitude=139.76&current=temperature_2m,weather_code&timezone=Asia%2FTokyo'), c = (await r.json()).current, w = c.weather_code;
    wx = { at: Date.now(), temp: c.temperature_2m, kind: w <= 1 ? 'sun' : w <= 48 ? 'cloud' : (w >= 71 && w <= 77) || w === 85 || w === 86 ? 'snow' : 'rain' }; clock();
  } catch { /* sin conexión: se queda solo la hora */ }
}

// ---------- Nuevo plan ----------
VIEWS.plan = (el) => {
  el.innerHTML = head(t('when')) + `<div class="list">${['t', 'd', 'f', 'v'].map((k) => `<button class="opt" data-k="${k}"><b>${t('w_' + k)}</b></button>`).join('')}</div>`;
  $('.list', el).onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { q.when = b.dataset.k; buzz(); go('what'); } };
};
VIEWS.what = (el) => {
  el.innerHTML = head(t('what'), t('whatS')) + `<div class="grid2">${TYPES.map((k) => `<button class="opt ic" data-k="${k}" aria-pressed="${q.what.includes(k)}">${ICON[k]}<b>${t('c_' + k)}</b></button>`).join('')}</div><footer class="foot"><button class="btn">${q.what.length ? t('next') : t('any')}</button></footer>`;
  $('.grid2', el).onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; q.what = q.what.includes(k) ? q.what.filter((x) => x !== k) : [...q.what, k]; b.setAttribute('aria-pressed', q.what.includes(k)); $('.btn', el).textContent = q.what.length ? t('next') : t('any'); buzz(); };
  $('.btn', el).onclick = () => { if (q.when === 'f' || q.when === 'v') q.far = 9; go('details'); locate(); };
};
const seg = (name, cur, opts) => `<div class="seg" data-seg="${name}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`;
VIEWS.details = (el) => {
  el.innerHTML = head(t('details')) + `<div class="fields"><h2>${t('far')}</h2>${seg('far', q.far, [1, 2, 3, 9].map((v) => [v, t('f_' + v)]))}<p class="note fromnote">${here ? t('fromHere') : t('fromTokyo')}</p>
    <h2>${t('io')}</h2>${seg('io', q.io, ['i', 'o', 'x'].map((v) => [v, t('io_' + v)]))}<h2>${t('budget')}</h2>${seg('y', q.y, [[0, t('y_0')], [1, '¥'], [2, '¥¥'], [3, '¥¥¥'], [9, t('y_9')]])}</div><footer class="foot"><button class="btn">${t('see')}</button></footer>`;
  $('.fields', el).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const s = b.closest('.seg'); q[s.dataset.seg] = s.dataset.seg === 'io' ? b.dataset.v : +b.dataset.v; $$('button', s).forEach((x) => x.setAttribute('aria-pressed', x === b)); buzz(); };
  $('.btn', el).onclick = () => { q.res = P.propose(q, from, skip); go('three'); };
};
async function locate() {
  try {
    if (native) { const p = await Geolocation.checkPermissions(); if (p.coarseLocation !== 'granted' && p.location !== 'granted') { const r = await Geolocation.requestPermissions({ permissions: ['coarseLocation'] }); if (r.coarseLocation !== 'granted') return; } }
    else if (!navigator.geolocation) return;
    const g = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 8000, maximumAge: 6e5 }), c = { lat: g.coords.latitude, lng: g.coords.longitude };
    if (P.inJapan(c)) { from = c; here = true; const n = $('.fromnote'); if (n) n.textContent = t('fromHere'); } else { from = P.TOKYO; here = false; }
  } catch { /* sin permiso o sin señal: se mide desde la estación de Tokio */ }
}
const season = (p) => P.inSeason(p, new Date().getMonth() + 1);
const card = (p, extra = '') => `<button class="pcard" data-id="${p.id}">${cover(p)}<span class="tx"><b>${esc(P.nameOf(p))}</b>${p.jp ? `<i lang="ja">${p.jp}</i>` : ''}<span class="meta">${[p.area, yen(p.y)].filter(Boolean).map((x) => `<em>${esc(x)}</em>`).join('')}</span>${season(p) ? `<span class="tag">${t('season')}</span>` : ''}${extra}</span>${stamp(p)}</button>`;
VIEWS.three = (el) => {
  el.innerHTML = head(t('three')) + `<div class="cards">${q.res.map(({ p, miss }) => card(p, miss.length ? `<span class="miss">${t('notall')} ${miss.map((m) => t('m_' + m)).join(', ')}</span>` : '')).join('')}</div><footer class="foot"><button class="btn ghost">${t('again')}</button></footer>`;
  $('.cards', el).onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) { buzz(); go('place', b.dataset.id); } };
  $('.btn', el).onclick = () => { skip = [...new Set([...skip, ...q.res.map((r) => r.p.id)])]; if (skip.length > 12) skip = q.res.map((r) => r.p.id); q.res = P.propose(q, from, skip); render(); };
};

// ---------- Ficha ----------
VIEWS.place = (el, id) => {
  const p = P.get(id); if (!p) return home();
  const pl = P.plans().filter((x) => x.place === id), next = pl.find((x) => !x.done), done = pl.filter((x) => x.done);
  el.innerHTML = `<div class="top">${cover(p, 'big')}<button class="ib" data-act="back" aria-label="${t('back')}">${ICON.back}</button>${stamp(p)}</div><article class="info">
    <h1>${esc(P.nameOf(p))}</h1><p class="jp">${p.jp ? `<span lang="ja">${p.jp}</span>` : ''}</p><p class="meta">${[p.area, yen(p.y)].filter(Boolean).map((x) => `<em>${esc(x)}</em>`).join('')}</p>
    ${p.back ? `<p class="backnote">${t('backWith')}</p>` : ''}${p.first ? `<p class="backnote">${t('first')}</p>` : ''}
    ${P.L(p, 'why') ? `<p class="lead">${esc(P.L(p, 'why'))}</p><dl><dt>${t('best')}</dt><dd>${esc(P.L(p, 'best'))}</dd><dt>${t('how')} <small>${t('howFrom')}</small></dt><dd>${esc(P.L(p, 'how'))}</dd></dl>` : ''}
    ${next ? `<p class="planned">${ICON.plan}${esc(fmtDate(next.date))}</p>` : ''}${done.map((x) => memory(x)).join('')}</article>
    <footer class="foot two"><button class="btn ghost" data-a="maps">${ICON.out}${t('maps')}</button>${next ? `<button class="btn" data-a="done">${t('markDone')}</button>` : `<button class="btn" data-a="choose">${t('choose')}</button>`}</footer>
    ${p.custom && !pl.length ? `<button class="link" data-a="del">${t('del')}</button>` : ''}`;
  el.onclick = async (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; buzz();
    if (a === 'maps') open(P.mapsUrl(p));
    if (a === 'done') go('done', next.id);
    if (a === 'choose') { const d = await askDate(t('date'), today(), { min: today(), check: (v) => (P.closedOn(p, v) ? t('closedThen') : '') }); if (!d) return; const rec = { id: 'p' + uid(), place: id, date: d, done: false }; S.plans.push(rec); touch(rec); sfx('open'); toast(t('saved')); tab = 'plans'; stack = ['home', ['ours']]; render(); bgSync(); }
    if (a === 'del' && await modal(`<h2>${t('delQ')}</h2>`, [{ label: t('cancel'), value: false, cls: 'btn ghost' }, { label: t('del'), value: true, cls: 'btn' }])) { const c = S.custom.find((x) => x.id === id); if (c) { c.deleted = true; touch(c); } else if (p.custom) { const x = { ...p, deleted: true }; S.custom.push(x); S.sheet = (S.sheet || []).filter((y) => y.id !== id); touch(x); } stack.pop(); render(); bgSync(); }
  };
};
const memory = (x) => `<figure class="mem">${x.photo ? `<div class="ph" data-photo="${x.photo}"></div>` : ''}<figcaption>${esc(fmtDate(x.doneDate, { day: 'numeric', month: 'long', year: 'numeric' }))}</figcaption></figure>`;
async function askDate(title, val, { min = '', max = '', check = () => '' } = {}) {
  let v = val; const pr = modal(`<h2>${title}</h2><input type="date" value="${val}" ${min ? `min="${min}"` : ''} ${max ? `max="${max}"` : ''} aria-label="${title}"><p class="warn" role="alert"></p>`, [{ label: t('cancel'), value: 0, cls: 'btn ghost' }, { label: t('save'), value: 1 }]);
  const i = $('.modal input'), w = $('.modal .warn'), ok = $('.modal [data-i="1"]'); const f = () => { v = i.value; const bad = !v || (min && v < min) || (max && v > max), c = v && check(v); w.textContent = c || ''; ok.disabled = !!(bad || c); }; i.oninput = f; f();
  return (await pr) ? v : null;
}

// ---------- Ya hemos ido ----------
VIEWS.done = (el, id) => {
  const pl = S.plans.find((x) => x.id === id), p = P.get(pl.place); let data = null;
  el.innerHTML = head(esc(P.nameOf(p))) + `<div class="fields"><label class="drop">${ICON.camera}<b>${t('photo')}</b><input type="file" accept="image/*"></label><h2>${t('doneQ')}</h2><input type="date" class="dt" value="${pl.date < today() ? pl.date : today()}" max="${today()}" aria-label="${t('doneQ')}"></div><footer class="foot"><button class="btn">${t('addMem')}</button></footer>`;
  const dr = $('.drop', el), bt = $('.btn', el);
  $('input[type=file]', el).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; bt.disabled = true; try { data = await photos.shrink(f); dr.style.backgroundImage = `url(data:image/jpeg;base64,${data})`; dr.classList.add('has'); $('b', dr).textContent = t('photoCh'); } catch { toast(t('photoBad')); } bt.disabled = false; };
  bt.onclick = async () => {
    const d = $('.dt', el).value; if (!d || d > today()) return $('.dt', el).focus(); bt.disabled = true;
    if (data) { const pid = 'f' + uid(); try { await photos.put(pid, data); pl.photo = pid; pl.fileId = ''; } catch { toast(t('photoBad')); bt.disabled = false; return; } }
    pl.done = true; pl.doneDate = d; touch(pl); sfx('open'); buzz(true); toast(t('memOk')); tab = 'done'; stack = ['home', ['ours']]; render(); bgSync();
  };
};

// ---------- Nuestros sitios ----------
VIEWS.ours = (el) => {
  const pl = P.plans(), done = P.doneIds(), next = pl.filter((x) => !x.done).sort((a, b) => a.date.localeCompare(b.date)), mem = pl.filter((x) => x.done).sort((a, b) => b.doneDate.localeCompare(a.doneDate));
  const todo = P.all().filter((p) => !done.has(p.id)).sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || (b.custom ? 1 : 0) - (a.custom ? 1 : 0) || (b.back ? 1 : 0) - (a.back ? 1 : 0));
  const body = tab === 'plans' ? (next.length ? next.map((x) => { const p = P.get(x.place); return p ? `<div class="when">${esc(fmtDate(x.date))}</div>${card(p)}<button class="link sm" data-del="${x.id}">${t('del')}</button>` : ''; }).join('') : `<p class="empty">${t('noPlans')}</p>`)
    : tab === 'todo' ? todo.map((p) => card(p, p.first ? `<span class="tag">${t('first')}</span>` : '')).join('')
      : mem.length ? `<div class="prints">${mem.map((x, i) => { const p = P.get(x.place); return `<button class="print" data-id="${x.place}" style="--r:${[-1.6, 1.2, .8, -1][i % 4]}deg">${x.photo ? `<span class="ph" data-photo="${x.photo}"></span>` : `<span class="ph none">${cranes(70)}</span>`}<b>${esc(P.nameOf(p))}</b><small>${esc(fmtDate(x.doneDate, { day: 'numeric', month: 'short', year: 'numeric' }))}</small></button>`; }).join('')}</div>` : `<p class="empty">${t('noDone')}</p>`;
  el.innerHTML = head(t('ours')) + `<div class="tabs" role="tablist">${[['plans', next.length], ['todo', todo.length], ['done', mem.length]].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${t('t_' + k)} <small>${n}</small></button>`).join('')}</div><div class="cards">${body}</div>`;
  el.onclick = async (e) => {
    const T = e.target.closest('[data-tab]'), c = e.target.closest('[data-id]'), d = e.target.closest('[data-del]');
    if (T) { tab = T.dataset.tab; buzz(); render(); } else if (c) { buzz(); go('place', c.dataset.id); } else if (d && await modal(`<h2>${t('delQ')}</h2>`, [{ label: t('cancel'), value: false, cls: 'btn ghost' }, { label: t('del'), value: true }])) { const x = S.plans.find((y) => y.id === d.dataset.del); x.deleted = true; touch(x); render(); bgSync(); }
  };
};

// ---------- Gachapon ----------
const CAPS = ['#e7b7c4', '#f2d492', '#9cc5d8', '#b9d3a8', '#d9c3e6'];
const cap = (x, y, r, c, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="${r}" fill="#fff"/><path d="M${-r} 0A${r} ${r} 0 0 0 ${r} 0Z" fill="${c}"/><path d="M${-r} 0H${r}" stroke="#14284b" stroke-opacity=".25" stroke-width="1.5"/></g>`;
VIEWS.surprise = (el) => {
  let res = null, st = 'idle';
  const col = CAPS[Math.floor(Math.random() * CAPS.length)];
  const pile = [[62, 150], [98, 156], [134, 152], [170, 156], [202, 146], [80, 120], [116, 124], [152, 122], [186, 116], [98, 92], [134, 92], [168, 88]];
  el.innerHTML = head(t('surprise')) + `<div class="gacha"><svg viewBox="0 0 260 400" aria-hidden="true">
    <ellipse cx="130" cy="388" rx="104" ry="8" fill="#000" opacity=".12"/><rect x="24" y="24" width="212" height="164" rx="26" class="g1"/><rect x="36" y="36" width="188" height="142" rx="16" fill="#dfe9f5"/>
    <g class="pile">${pile.map(([x, y], i) => cap(x, y, 19, CAPS[i % 5], (i * 67) % 360)).join('')}</g><path d="M50 50L96 50L58 128Z" fill="#fff" opacity=".35"/>
    <path d="M24 176H236V360Q236 382 214 382H46Q24 382 24 360Z" class="g2"/><text x="130" y="207" text-anchor="middle" class="gt" lang="ja">ふたり</text>
    <g class="crank"><circle cx="130" cy="256" r="35" fill="#f4f7fb"/><rect x="100" y="248" width="60" height="16" rx="8" class="g1"/><circle cx="130" cy="256" r="6" fill="#f4f7fb"/></g>
    <path d="M88 312H172V366H88Z" fill="#0f1f3b"/><path d="M82 362H178V372H82Z" fill="#f4f7fb"/><g class="ball">${cap(130, 342, 21, col, 24)}</g></svg></div>
    <p class="hint">&nbsp;</p><footer class="foot"><button class="btn">${t('crank')}</button></footer>`;
  const g = $('.gacha', el), bt = $('.btn', el), hint = $('.hint', el);
  const turn = async () => {
    if (st !== 'idle') return; st = 'run'; bt.disabled = true; g.classList.add('turn'); sfx('crank'); buzz(true);
    await new Promise((r) => setTimeout(r, 1000)); if (!g.isConnected) return; sfx('drop'); buzz(); g.classList.add('fell');
    res = P.surprise(wx, S.lastSurprise); S.lastSurprise = res.p.id; save();
    await new Promise((r) => setTimeout(r, 800)); st = 'ready'; hint.textContent = t('tapCap'); bt.disabled = false; bt.textContent = t('tapCap');
  };
  const openCap = () => { if (st !== 'ready') return; st = 'open'; sfx('open'); buzz(true);
    const o = document.createElement('div'); o.className = 'reveal'; o.style.setProperty('--cap', col);
    o.innerHTML = `<div class="half a"></div><div class="half b"></div><div class="rc">${card(res.p, `<span class="miss why">${t(res.why)}</span>`)}<button class="btn ghost">${t('another')}</button></div>`; el.appendChild(o);
    $('.pcard', o).onclick = () => { stack.pop(); go('place', res.p.id); }; $('.btn', o).onclick = () => render(); };
  bt.onclick = () => (st === 'ready' ? openCap() : turn()); g.onclick = bt.onclick;
};

// ---------- A comer ----------
const FOOD = [['ramen', 'Ramen', 'Ramen'], ['sushi', 'Sushi', 'Sushi'], ['izakaya', 'Izakaya', 'Izakaya'], ['yakiniku', 'Yakiniku', 'Yakiniku'], ['okonomiyaki', 'Okonomiyaki', 'Okonomiyaki'], ['tempura', 'Tempura', 'Tempura'], ['japanese curry', 'Curry', 'Curry'], ['udon soba', 'Udon y soba', 'Udon and soba'], ['cafe', 'Café', 'Café'], ['dessert', 'Dulces', 'Sweets']];
let f = { food: '', near: true, zone: '', y: 9 };
VIEWS.eat = (el) => {
  el.innerHTML = head(t('hungry')) + `<div class="fields"><div class="chips">${FOOD.map(([k, a, b]) => `<button data-f="${k}" aria-pressed="${f.food === k}">${S.lang === 'es' ? a : b}</button>`).join('')}</div>
    <h2>${t('where')}</h2>${seg('near', f.near, [[true, t('near')], [false, t('other')]])}<input class="zone" ${f.near ? 'hidden' : ''} value="${esc(f.zone)}" placeholder="${t('zone')}" aria-label="${t('zone')}" enterkeyhint="done">
    <h2>${t('budget')}</h2>${seg('y', f.y, [[1, '¥'], [2, '¥¥'], [3, '¥¥¥'], [9, t('y_9')]])}</div><footer class="foot"><button class="btn" ${f.food ? '' : 'disabled'}>${ICON.out}${t('findEat')}</button></footer>`;
  const z = $('.zone', el); z.oninput = () => { f.zone = z.value; };
  $('.fields', el).onclick = (e) => {
    const c = e.target.closest('[data-f]'), v = e.target.closest('[data-v]'); if (!c && !v) return; buzz();
    if (c) { f.food = c.dataset.f; $$('[data-f]', el).forEach((x) => x.setAttribute('aria-pressed', x === c)); $('.foot .btn', el).disabled = false; }
    if (v) { const s = v.closest('.seg'); if (s.dataset.seg === 'near') { f.near = v.dataset.v === 'true'; z.hidden = f.near; if (!f.near) z.focus(); } else f.y = +v.dataset.v; $$('button', s).forEach((x) => x.setAttribute('aria-pressed', x === v)); }
  };
  $('.foot .btn', el).onclick = () => { if (!f.near && !f.zone.trim()) return z.focus(); const s = `${{ 1: 'cheap ', 3: 'high-end ' }[f.y] || ''}${f.food}${f.food === 'cafe' || f.food === 'dessert' ? '' : ' restaurant'} ${f.near ? 'near me' : `in ${f.zone.trim()}, Japan`}`; open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s)}`); };
};

// ---------- ¡Quiero ir aquí! ----------
VIEWS.want = (el) => {
  el.innerHTML = head(t('wantQ')) + `<form class="fields"><input maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="${t('wantP')}" aria-label="${t('wantP')}"><button class="btn">${t('save')}</button></form>`;
  const i = $('input', el); setTimeout(() => i.focus(), 60);
  $('form', el).onsubmit = (e) => { e.preventDefault(); const v = i.value.trim(); if (!v) return; const r = P.addCustom(v); i.blur(); if (r.dup) { toast(t('wantDup')); stack.pop(); go('place', r.dup.id); return; } sfx('open'); buzz(); toast(t('wantOk')); tab = 'todo'; stack = ['home', ['ours']]; render(); bgSync(); };
};

// ---------- Ajustes ----------
VIEWS.settings = (el) => {
  el.innerHTML = head(t('settings')) + `<div class="fields"><h2>${t('lang')}</h2>${seg('lang', S.lang, [['es', 'Español'], ['en', 'English']])}
    <h2>${t('dye')}</h2><div class="dyes">${['indigo', 'grana', 'sakura', 'forest'].map((d) => `<button data-dye-set="${d}" class="dye ${d}" aria-pressed="${S.dye === d}"><i></i>${t('dye_' + d)}</button>`).join('')}</div>
    <h2>${t('sound')}</h2>${seg('sound', S.sound, [[true, t('on')], [false, t('off')]])}
    <h2>${t('gift')}</h2><div class="rows"><button data-a="letter">${t('letter')}</button><button data-a="door">${t('replay')}</button><button data-a="tour">${t('tour')}</button></div>
    <h2>${t('drive')}</h2><p class="note">${t('driveS')}</p>${connected() ? `<p class="note ok">${S.drive.last ? `${t('lastSync')} ${new Intl.DateTimeFormat(loc(), { dateStyle: 'medium', timeStyle: 'short' }).format(S.drive.last)}` : ''}</p><div class="rows"><button data-a="sync">${t('syncNow')}</button><button data-a="unlink">${t('disconnect')}</button></div>` : `<form class="drv"><input name="url" inputmode="url" autocomplete="off" autocapitalize="none" placeholder="${t('driveU')}" aria-label="${t('driveU')}"><input name="key" autocomplete="off" autocapitalize="none" placeholder="${t('driveK')}" aria-label="${t('driveK')}"><button class="btn">${t('connect')}</button></form>`}
    <h2>Futari</h2><div class="rows"><button data-a="up">${t('updates')}</button><button data-a="cred">${t('credits')}</button></div><p class="note">${t('version')} ${__VERSION__}<br>${t('weatherBy')}</p></div>`;
  el.onclick = async (e) => {
    const v = e.target.closest('[data-v]'), d = e.target.closest('[data-dye-set]'), a = e.target.closest('[data-a]')?.dataset.a;
    if (v) { const k = v.closest('.seg').dataset.seg; S[k] = k === 'sound' ? v.dataset.v === 'true' : v.dataset.v; save(); theme(); redraw(el); }
    if (d) { S.dye = d.dataset.dyeSet; save(); theme(); redraw(el); }
    if (a === 'letter') run(() => letter({ last: false })); if (a === 'door') run(door); if (a === 'tour') { home(); run(async () => { await welcome(); await tour(); }); }
    if (a === 'sync') doSync(true); if (a === 'unlink') { S.drive = { url: '', key: '', last: 0 }; save(); redraw(el); }
    if (a === 'up') checkUpdate(false); if (a === 'cred') go('credits');
  };
  const fm = $('.drv', el);
  if (fm) fm.onsubmit = async (e) => { e.preventDefault(); const url = fm.url.value.trim(), key = fm.key.value.trim(); if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) || !key) return toast(t('syncBad')); const b = $('.btn', fm); b.disabled = true; S.drive = { url, key, last: 0 };
    for (const p of S.plans) S.dirty[p.id] = 1; for (const c of S.custom) S.dirty[c.id] = 1;
    if (!(await doSync(true))) { S.drive = { url: '', key: '', last: 0 }; save(); b.disabled = false; } };
};
const redraw = (el) => { const y = el.scrollTop; render(); $('.screen').scrollTop = y; };
const run = async (fn) => { busy = true; try { await fn(); } finally { busy = false; } };
async function doSync(loud) { try { await sync(); if (loud) toast(t('syncOk')); if (stack.length > 1 && ['settings', 'ours'].includes(stack[stack.length - 1][0]) && !busy && !$('.modal-bg')) render(); return true; } catch (e) { console.warn(e); if (loud) toast(t(e.message === 'key' ? 'syncKey' : 'syncBad'), 4000); return false; } }
const bgSync = () => { if (connected()) doSync(false); };
VIEWS.credits = (el) => { el.innerHTML = head(t('credits')) + `<div class="fields creds">${Object.entries(CREDITS).map(([, c]) => `<p><b>${esc(c.title)}</b><br>${esc(c.author)}<br><button class="link in" data-u="${esc(c.page)}">Wikimedia Commons</button> <button class="link in" data-u="${esc(c.licurl || c.page)}">${esc(c.lic)}</button></p>`).join('')}</div>`; el.onclick = (e) => { const u = e.target.closest('[data-u]')?.dataset.u; if (u) Browser.open({ url: u }).catch(() => {}); }; };
async function checkUpdate(silent) {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`); if (!r.ok) throw 0; const j = await r.json(), n = +(String(j.tag_name).match(/(\d+)$/)?.[1] || 0);
    if (n > __BUILD__) { if (busy) return; if (await modal(`<h2>${t('upNew')}</h2><p>1.0.${n}</p>`, [{ label: t('close'), value: false, cls: 'btn ghost' }, { label: t('upGet'), value: true }])) Browser.open({ url: `https://github.com/${REPO}/releases/latest/download/Futari.apk` }).catch(() => {}); } else if (!silent) toast(t('upOk'));
  } catch { if (!silent) toast(t('noNet')); }
}

(async () => {
  await load(); theme(); App.addListener('backButton', back); App.addListener('resume', () => { clock(); weather(); bgSync(); });
  weather();
  if (!S.giftDone) run(() => gift(home, (r) => { home(); if (r?.place) toast(t('wantOk')); }));
  else { home(); bgSync(); if (native) checkUpdate(true); }
})();

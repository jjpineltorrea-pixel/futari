// El regalo: puerta del calendario, Fuji-chan, visita guiada, carta y primer sitio.
import { S, save, today } from './store.js';
import { $, esc } from './ui.js';
import { t } from './i18n.js';
import { calendarArt, cranes, ICON } from './art.js';
import { fujiSVG } from './fuji.js';
import { sfx, buzz, particles } from './fx.js';
import { barsOver } from './bars.js';
import { addCustom } from './places-api.js';

const es = () => S.lang === 'es';
const T = (a, b) => (es() ? a : b);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const layer = (cls, html) => { const d = document.createElement('div'); d.className = `layer ${cls}`; d.innerHTML = html; document.body.appendChild(d); const c = cls.split(' ')[0]; barsOver(c === 'welcome' ? 'LIGHT' : 'DARK', c === 'welcome' ? 'LIGHT' : 'DARK'); requestAnimationFrame(() => d.classList.add('in')); return d; };
const leave = async (d) => { d.classList.remove('in'); await wait(420); d.remove(); if (!document.querySelector('.layer')) barsOver(null); };

// Textual, tal y como la aprobó Juan. Siempre en inglés.
const LETTER = ['Julia,',
  'The day we met, I was shaking like a flan. Now look at us: we\'re moving to Tokyo.',
  'Since I\'ve been with you, I have reasons to smile and adventures to plan.',
  'This is the last gift of our first advent calendar together, and I hope it becomes our tradition. I couldn\'t buy you much this year, so I made you something instead, little by little, alongside Fuji-chan.',
  'It\'s only a prototype, and it\'s still almost empty. That\'s the best part: we\'ll fill it together.',
  'I\'ve already been to some of these places. What I want most is to see them again, this time with you.',
  'I love you very much.', 'Juan'];

export function door() {
  return new Promise((res) => {
    const d = layer('advent', `<div class="card">${calendarArt()}
      <div class="hole"><div class="glow"></div><div class="inside">${cranes(150)}<b lang="ja">ふたり</b></div></div>
      <button class="door" aria-label="${T('Abrir la puerta', 'Open the door')}"><span class="front"><span class="clip">${calendarArt()}</span><span class="perf"></span><span class="names">Juan<i>&amp;</i>Julia</span><span class="yr">Tokyo 2027</span><span class="thumb"></span></span><span class="rear"></span></button></div>
      <p class="hint">${T('Queda una puerta por abrir', 'One last door to open')}</p>`);
    const snow = particles(d, { kind: 'snow', n: 80 }), btn = $('.door', d);
    // El dibujo de la puerta casa con el del cartón.
    const fit = () => { const c = $('.card', d), a = $('.clip .calart', d); Object.assign(a.style, { width: c.clientWidth + 'px', height: c.clientHeight + 'px', left: -btn.offsetLeft + 'px', top: -btn.offsetTop + 'px' }); };
    fit(); addEventListener('resize', fit);
    let open = false, sx = null, ang = 0;
    const set = (a) => { ang = a; btn.style.transform = `rotateY(${-a}deg)`; };
    const go = async () => {
      if (open) return; open = true; btn.classList.add('ease'); set(148); d.classList.add('opened'); sfx('gift'); buzz(true);
      await wait(380); const r = $('.hole', d).getBoundingClientRect(); snow.burst(r.left + r.width / 2, r.top + r.height / 2, 110);
      await wait(4200); d.classList.add('through'); await wait(900); res(); await leave(d); snow.stop(); removeEventListener('resize', fit);
    };
    btn.addEventListener('pointerdown', (e) => { if (open) return; sx = e.clientX; btn.classList.remove('ease', 'nudge'); btn.setPointerCapture(e.pointerId); });
    btn.addEventListener('pointermove', (e) => { if (sx == null || open) return; set(Math.max(0, Math.min(70, (sx - e.clientX) / btn.clientWidth * 80))); if (ang > 48) go(); });
    const up = () => { if (sx == null) return; sx = null; if (!open) go(); };
    btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', () => { sx = null; if (!open) { btn.classList.add('ease'); set(0); } });
    btn.addEventListener('click', go);
    setTimeout(() => !open && btn.classList.add('nudge'), 1600);
  });
}

export function welcome() {
  const pages = [
    ['cheer', T('¡Hola, Julia!', 'Hi, Julia!'), T('Sí, soy yo, Fuji-chan. Hoy no hay lección: Juan me ha pedido que te enseñe una cosa.', 'Yes, it\'s me, Fuji-chan. No lesson today: Juan asked me to show you something.')],
    ['happy', T('Esto es Futari', 'This is Futari'), T('Futari significa "los dos". Es vuestra app para decidir qué hacer en Japón y guardar lo que viváis allí.', '"Futari" means "the two of you". It\'s your app for deciding what to do in Japan, and for keeping what you live there.')],
    ['wink', T('Ven, te la enseño', 'Come on, I\'ll show you around'), T('Tiene cinco botones. Es un momento.', 'It has five buttons. It only takes a minute.')]];
  return new Promise((res) => {
    let i = 0;
    const d = layer('welcome', '<div class="track"></div><div class="dots"></div><button class="btn"></button>');
    const draw = () => { const [m, h, p] = pages[i]; $('.track', d).innerHTML = `<div class="pg">${fujiSVG({ mood: m, acc: 'winter', size: 230 })}<h1>${h}</h1><p>${p}</p></div>`; $('.dots', d).innerHTML = pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join(''); $('.btn', d).textContent = i === pages.length - 1 ? T('Vamos', 'Let\'s go') : t('next'); };
    const mv = async (k) => { if (k < 0) return; if (k >= pages.length) { res(); return leave(d); } i = k; draw(); };
    $('.btn', d).onclick = () => mv(i + 1);
    let x = null; d.addEventListener('pointerdown', (e) => { x = e.target.closest('.btn') ? null : e.clientX; }); d.addEventListener('pointerup', (e) => { if (x == null) return; const dx = e.clientX - x; x = null; if (Math.abs(dx) > 50) mv(Math.min(pages.length, i + (dx < 0 ? 1 : -1))); });
    draw();
  });
}

export function tour() {
  const steps = [
    ['[data-tour=count]', 'happy', T('Aquí van los días que faltan para Tokio, y la hora y el tiempo que hace allí ahora mismo.', 'These are the days left until Tokyo, with the time and weather there right now.')],
    ['[data-tour=plan]', 'happy', T('Nuevo plan: dices cuánto tiempo tenéis y qué os apetece, y te propone tres.', 'New plan: say how much time you have and what you fancy, and it suggests three.')],
    ['[data-tour=surprise]', 'cheer', T('¿No sabéis qué hacer? Gira el gachapon y que decida él.', 'Can\'t decide? Turn the gachapon and let it choose for you.')],
    ['[data-tour=eat]', 'kawaii', T('¿Hambre? Elige qué te apetece y te abre Google Maps con la búsqueda hecha.', 'Hungry? Pick what you feel like and it opens Google Maps with the search ready.')],
    ['[data-tour=want]', 'wink', T('¿Has visto un sitio que te gusta? Escribe el nombre y queda guardado para los dos.', 'Seen a place you love? Type its name and it\'s saved for the two of you.')],
    ['[data-tour=ours]', 'happy', T('Aquí están todos: los planes, los pendientes y los que ya habéis visitado, con vuestra foto.', 'They all live here: your plans, the ones to visit and the ones you\'ve been to, with your photo.')],
    ['[data-tour=soon]', 'think', T('Y esto está en camino: un álbum de recuerdos, cenas de temporada y eventos del finde.', 'And this is on the way: a scrapbook, seasonal dinners and weekend events.')],
    [null, 'cheer', T('Lo mejor: aún se puede cambiar todo. Si se te ocurre algo, díselo a Juan y lo añadirá.', 'The best bit: everything can still change. If you have an idea, tell Juan and he\'ll add it.')]];
  return new Promise((res) => {
    let i = 0; const scr = $('.screen');
    const d = layer('tour', '<div class="spot"></div><div class="say"><div class="who"></div><div class="tx"><p></p><div class="row"><small></small><button class="btn sm"></button></div></div></div>');
    const draw = async () => {
      const [sel, mood, txt] = steps[i], el = sel && $(sel), say = $('.say', d), spot = $('.spot', d);
      $('.who', d).innerHTML = fujiSVG({ mood, acc: 'winter', size: 84 }); $('p', d).textContent = txt; $('small', d).textContent = `${i + 1} / ${steps.length}`; $('.btn', d).textContent = i === steps.length - 1 ? T('¡Me encanta!', 'Love it!') : t('next');
      if (!el) { spot.style.cssText = 'left:50%;top:40%;width:0;height:0'; say.style.cssText = 'top:50%;transform:translateY(-50%)'; return; }
      const r0 = el.getBoundingClientRect(), sh = say.offsetHeight + 28, vh = innerHeight;
      if (r0.top < 60 || r0.bottom + sh > vh) scr.scrollTop += r0.height + sh > vh - 60 ? r0.top - 60 : r0.top - Math.max(60, (vh - sh - r0.height) / 2);
      const r = el.getBoundingClientRect(), g = 6;
      spot.style.cssText = `left:${r.left - g}px;top:${r.top - g}px;width:${r.width + 2 * g}px;height:${r.height + 2 * g}px`;
      say.style.cssText = r.bottom + sh < vh ? `top:${r.bottom + 18}px` : `top:${Math.max(12, r.top - sh + 8)}px`;
    };
    $('.btn', d).onclick = () => { if (++i >= steps.length) { scr.scrollTop = 0; res(); leave(d); } else draw(); };
    draw();
  });
}

export function letter({ last = true } = {}) {
  return new Promise((res) => {
    const d = layer('mail', `<div class="lead">${last ? `<div>${fujiSVG({ mood: 'kawaii', acc: 'winter', size: 92 })}</div><p>${T('Una última cosa. Juan ha dejado esto para ti.', 'One last thing. Juan left this for you.')}</p>` : ''}</div>
      <button class="env" aria-label="${T('Abrir el sobre', 'Open the envelope')}"><span class="eback"></span><span class="sheet"></span><span class="efront"></span><span class="flap"></span><span class="seal" lang="ja">二人</span><span class="to">Julia</span></button>
      <p class="hint">${T('Toca el sello', 'Tap the seal')}</p>
      <div class="paper"><div class="in">${LETTER.map((p, i) => `<p class="${i === LETTER.length - 1 ? 'sign' : ''}">${esc(p)}</p>`).join('')}</div><button class="btn">${last ? T('Seguir', 'Continue') : t('close')}</button></div>`);
    let on = false;
    $('.env', d).onclick = async () => { if (on) return; on = true; sfx('paper'); buzz(); d.classList.add('open'); await wait(1500); sfx('open'); d.classList.add('read'); };
    $('.paper .btn', d).onclick = () => { res(); leave(d); };
  });
}

export function firstPlace() {
  return new Promise((res) => {
    const d = layer('welcome first', `<div class="pg">${fujiSVG({ mood: 'happy', acc: 'winter', size: 150 })}<h1>${T('¿Adónde quieres ir primero?', 'Where do you want to go first?')}</h1><p>${T('Será el primer sitio de vuestra lista.', 'It will be the first place on your list.')}</p>
      <form><input maxlength="80" autocomplete="off" enterkeyhint="done" aria-label="${t('wantP')}" placeholder="${t('wantP')}"><button class="btn">${T('Guardarlo', 'Save it')}</button></form><button class="link">${t('skip')}</button></div>`);
    const end = async (r) => { res(r); await leave(d); };
    $('form', d).onsubmit = (e) => { e.preventDefault(); const v = $('input', d).value.trim(); if (!v) return $('input', d).focus(); const r = addCustom(v, true); sfx('open'); buzz(); end(r); };
    $('.link', d).onclick = () => end(null);
  });
}

// Recorrido completo de la primera vez. home() pinta la portada debajo.
export async function gift(home, onEnd) {
  await door(); home(); await welcome(); await tour(); await letter(); const r = await firstPlace();
  S.giftDone = S.giftDone || today(); save(); onEnd(r);
}

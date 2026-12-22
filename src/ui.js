// Utilidades de interfaz.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function toast(msg, ms = 2400) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
}

// Ventana modal. buttons: [{label, cls, value}]. Devuelve una promesa con el value pulsado.
export function modal(html, buttons = [{ label: 'OK', value: true, cls: 'btn' }], { cls = '' } = {}) {
  return new Promise((res) => {
    const m = document.createElement('div');
    m.className = 'modal-bg';
    m.innerHTML = `<div class="modal ${cls}">${html}<div class="modal-btns">${buttons.map((b, i) => `<button class="${b.cls || 'btn'}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    document.body.appendChild(m);
    requestAnimationFrame(() => m.classList.add('show'));
    m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      m.classList.remove('show');
      setTimeout(() => m.remove(), 200);
      res(buttons[+b.dataset.i].value);
    });
  });
}
export const closeModals = () => $$('.modal-bg').forEach((m) => m.remove());

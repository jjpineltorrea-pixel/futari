// Estado de la app, guardado en el móvil.
import { Preferences } from '@capacitor/preferences';
const KEY = 'futari_v1';
const fresh = () => ({
  v: 1, lang: (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en',
  dye: 'indigo', sound: true, giftDone: false,
  sheet: null,    // sitios que vienen del Drive (si está conectado)
  custom: [],     // sitios apuntados con "¡Quiero ir aquí!"
  plans: [],      // { id, place, date, done, doneDate, photo, fileId, updated, deleted }
  dirty: {},      // ids de sitios y planes pendientes de subir al Drive
  drive: { url: '', key: '', last: 0 },
});
export let S = fresh();
export async function load() {
  try { const { value } = await Preferences.get({ key: KEY }); if (value) { const j = JSON.parse(value); S = { ...fresh(), ...j, drive: { ...fresh().drive, ...j.drive } }; } } catch (e) { console.warn(e); }
}
let queue = Promise.resolve();
export function save() { const value = JSON.stringify(S); queue = queue.then(() => Preferences.set({ key: KEY, value })).catch((e) => console.warn(e)); return queue; }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, '0');
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const daysBetween = (a, b) => { const f = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }; return f(b) - f(a); };
export function touch(rec) { rec.updated = Date.now(); S.dirty[rec.id] = 1; save(); }

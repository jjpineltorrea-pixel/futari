// Lista completa de sitios (los de la app, los del Drive y los apuntados) y cómo se eligen.
import { PLACES } from './places.js';
import { S, uid, touch, today } from './store.js';

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function all() {
  const m = new Map(PLACES.map((p) => [p.id, p]));
  for (const r of S.sheet || []) { if (r.deleted) m.delete(r.id); else m.set(r.id, { ...(m.get(r.id) || {}), ...r }); }
  for (const c of S.custom) { if (c.deleted) m.delete(c.id); else if (!m.has(c.id)) m.set(c.id, c); }
  return [...m.values()];
}
export const get = (id) => all().find((p) => p.id === id) || S.custom.find((p) => p.id === id) || PLACES.find((p) => p.id === id);
export const L = (p, k) => (p[S.lang] || {})[k] || (p.en || {})[k] || (p.es || {})[k] || '';
export const nameOf = (p) => (p ? p[S.lang]?.name || p.name : '?');
export const isPhoto = (p) => PLACES.some((x) => x.id === p.id);
export const plans = () => S.plans.filter((p) => !p.deleted);
export const doneIds = () => new Set(plans().filter((p) => p.done).map((p) => p.place));
export const plannedIds = () => new Set(plans().filter((p) => !p.done).map((p) => p.place));

export function addCustom(name, first = false) {
  name = name.trim().replace(/\s+/g, ' ').slice(0, 80);
  const dup = all().find((p) => [p.name, p.jp, p.es?.name, p.en?.name].some((n) => n && norm(n) === norm(name)));
  if (dup) return { dup };
  const c = { id: 'c' + uid(), name, custom: true, first, types: [], when: '', io: 'b', y: null, best: [], created: today() };
  S.custom.push(c); touch(c); return { place: c };
}
export const mapsUrl = (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.jp ? `${p.jp} ${p.area || ''}` : `${p.name} Japan`)}`;

export const TOKYO = { lat: 35.6812, lng: 139.7671 };
export const km = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
export const inJapan = (p) => p.lat > 24 && p.lat < 46 && p.lng > 122 && p.lng < 146 && !(p.lng < 129.2 && p.lat > 34.9);
export const FAR = { 1: 5, 2: 15, 3: 90, 9: 1e9 };
export const inSeason = (p, month) => (p.best || []).includes(month);
export const closedOn = (p, d) => !!p.closed && d >= p.closed[0] && d <= p.closed[1];

const rnd = () => Math.random();
// Tres propuestas: primero las que encajan en todo; si faltan, las que fallan en menos cosas (y se dice en qué).
export function propose(q, from, skip = []) {
  const done = doneIds(), planned = plannedIds(), month = new Date().getMonth() + 1;
  const list = all().filter((p) => p.types?.length && !done.has(p.id) && !planned.has(p.id)).map((p) => {
    const miss = [];
    if (q.what.length && !q.what.some((w) => p.types.includes(w))) miss.push('what');
    if (q.when && !p.when.includes(q.when)) miss.push('when');
    if (q.far !== 9 && p.lat && km(from, p) > FAR[q.far]) miss.push('far');
    if (q.io !== 'x' && p.io !== 'b' && p.io !== q.io) miss.push('io');
    if (q.y !== 9 && p.y != null && (q.y === 0 ? p.y > 0 : p.y > q.y)) miss.push('y');
    const weight = { what: 3, when: 2.5, far: 1.5, io: 1, y: 1 };
    const bad = miss.reduce((s, m) => s + weight[m], 0);
    return { p, miss, s: bad * 10 + (skip.includes(p.id) ? 4 : 0) - (inSeason(p, month) ? 1.5 : 0) - (p.back ? .5 : 0) + rnd() * 2.5 };
  });
  return list.sort((a, b) => a.s - b.s).slice(0, 3);
}
// Gachapon: al azar, con más peso si es buena época y a cubierto si llueve o hace mucho calor.
export function surprise(wx, last) {
  const done = doneIds(), month = new Date().getMonth() + 1;
  const wet = wx && wx.kind === 'rain', hot = wx && wx.temp >= 32;
  let list = all().filter((p) => !done.has(p.id) && p.id !== last); if (!list.length) list = all();
  const W = list.map((p) => { let w = 1, why = 'r_luck';
    if (p.custom) { w = 1.6; why = 'r_wish'; } if (p.back) { w = 1.5; why = 'r_back'; }
    if (inSeason(p, month)) { w *= 1.8; why = 'r_season'; }
    if (wet || hot) { if (p.io === 'i') { w *= 2.5; why = wet ? 'r_rain' : 'r_hot'; } else if (p.io === 'o') w *= .25; }
    return { p, w, why }; });
  let r = rnd() * W.reduce((s, x) => s + x.w, 0);
  for (const x of W) { r -= x.w; if (r <= 0) return x; }
  return W[W.length - 1];
}

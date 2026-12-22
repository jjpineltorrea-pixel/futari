// Puente con el Google Drive de Juan (drive/Codigo.gs). La clave solo está en los móviles, nunca en este repositorio.
import { S, save } from './store.js';
import { get } from './places-api.js';
import { PLACES } from './places.js';
import * as photos from './photos.js';
export const connected = () => !!(S.drive.url && S.drive.key);
export async function call(body, d = S.drive) {
  const c = new AbortController(), to = setTimeout(() => c.abort(), 60000);
  try {
    const r = await fetch(d.url, { method: 'POST', body: JSON.stringify({ key: d.key, ...body }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: c.signal });
    const j = await r.json(); if (!j.ok) throw new Error(j.error || 'error'); return j;
  } finally { clearTimeout(to); }
}
let running = null;
export function sync() { if (!connected()) return Promise.resolve(false); return (running ||= run().finally(() => { running = null; })); }
async function run() {
  // 1. Fotos nuevas de este móvil.
  for (const p of S.plans.filter((x) => x.photo && !x.fileId && !x.deleted)) {
    const pl = get(p.place), stamp = p.photo;
    const r = await call({ op: 'putPhoto', id: stamp, name: `${p.doneDate || p.date} ${pl?.name || ''}`.trim(), data: await photos.read(stamp) });
    if (p.photo === stamp) { p.fileId = r.fileId; p.updated = Date.now(); S.dirty[p.id] = 1; await save(); }
  }
  // 2. Cambios de la lista. El Drive devuelve la lista completa.
  const sent = { ...S.dirty }, at = Date.now();
  let r = await call({ op: 'sync', places: S.custom.filter((c) => sent[c.id]), plans: S.plans.filter((p) => sent[p.id]).map((p) => ({ ...p, name: get(p.place)?.name || '' })) });
  // Hoja recién creada: se rellena con los sitios de la app.
  if (!r.places.some((x) => PLACES.some((p) => p.id === x.id))) r = await call({ op: 'sync', places: PLACES, plans: [] });
  S.sheet = r.places;
  const have = new Set(r.places.map((p) => p.id));
  S.custom = S.custom.filter((c) => !have.has(c.id) || c.updated > at);
  const mine = new Map(S.plans.map((p) => [p.id, p]));
  for (const p of r.plans) { const m = mine.get(p.id); if (!m || (m.updated || 0) <= (p.updated || 0)) mine.set(p.id, { ...p }); }
  S.plans = [...mine.values()];
  for (const id of Object.keys(sent)) { const rec = S.plans.find((p) => p.id === id) || S.custom.find((c) => c.id === id); if (!rec || (rec.updated || 0) <= at) delete S.dirty[id]; }
  // 3. Fotos que ha subido el otro móvil.
  for (const p of S.plans.filter((x) => x.fileId && x.photo && !x.deleted)) {
    if (!(await photos.url(p.photo))) { const f = await call({ op: 'getPhoto', fileId: p.fileId }); await photos.put(p.photo, f.data); }
  }
  S.drive.last = Date.now(); await save(); return true;
}

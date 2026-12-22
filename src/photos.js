// Fotos vuestras: se guardan en el almacenamiento privado de la app, reducidas a 1600 px.
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
const cache = new Map();
const path = (id) => `fotos/${id}.jpg`;
export async function shrink(file, max = 1600) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { src = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); }); }
  const w = src.width, h = src.height, k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .84).split(',')[1];
}
export async function put(id, b64) { await Filesystem.writeFile({ path: path(id), data: b64, directory: Directory.Data, recursive: true }); cache.delete(id); }
export async function read(id) { const r = await Filesystem.readFile({ path: path(id), directory: Directory.Data }); return typeof r.data === 'string' ? r.data.replace(/^data:[^,]+,/, '') : ''; }
export async function url(id) {
  if (cache.has(id)) return cache.get(id);
  let u = '';
  try {
    if (Capacitor.isNativePlatform()) { await Filesystem.stat({ path: path(id), directory: Directory.Data }); const r = await Filesystem.getUri({ path: path(id), directory: Directory.Data }); u = Capacitor.convertFileSrc(r.uri); }
    else u = 'data:image/jpeg;base64,' + await read(id);
  } catch { return ''; }
  cache.set(id, u); return u;
}
export const del = (id) => { cache.delete(id); return Filesystem.deleteFile({ path: path(id), directory: Directory.Data }).catch(() => {}); };

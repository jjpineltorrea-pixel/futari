/**
 * Futari: puente privado entre la app y el Google Drive de Juan.
 * 1) Ejecutar "instalar" una vez: crea la carpeta "Futari", la hoja y la clave.
 * 2) Implementar como aplicación web (ejecutar como: yo; acceso: cualquier usuario).
 * Sin la clave, nadie puede leer ni escribir nada.
 */
const COLS = ['id', 'nombre', 'nombre_es', 'nombre_en', 'nombre_ja', 'zona', 'tipos', 'cuando', 'interior_exterior', 'presupuesto', 'meses', 'lat', 'lng', 'por_que', 'por_que_en', 'mejor_momento', 'mejor_momento_en', 'como_llegar', 'como_llegar_en', 'volver', 'primero', 'creado', 'borrado'];
const PLAN = ['id', 'sitio', 'fecha', 'hecho', 'fecha_hecho', 'foto', 'archivo_foto', 'actualizado', 'borrado', 'nombre_sitio'];

function instalar() {
  const P = PropertiesService.getScriptProperties();
  if (!P.getProperty('CARPETA')) {
    const dir = DriveApp.createFolder('Futari'), fotos = dir.createFolder('Fotos');
    const ss = SpreadsheetApp.create('Futari - sitios y planes');
    DriveApp.getFileById(ss.getId()).moveTo(dir);
    const a = ss.getSheets()[0].setName('Sitios'), b = ss.insertSheet('Planes');
    [[a, COLS], [b, PLAN]].forEach(function (x) {
      x[0].getRange(1, 1, x[0].getMaxRows(), x[1].length).setNumberFormat('@');
      x[0].getRange(1, 1, 1, x[1].length).setValues([x[1]]).setFontWeight('bold').setBackground('#1f4079').setFontColor('#ffffff');
      x[0].setFrozenRows(1);
    });
    P.setProperties({ CARPETA: dir.getId(), FOTOS: fotos.getId(), HOJA: ss.getId(), CLAVE: Utilities.getUuid().replace(/-/g, '').slice(0, 16) });
  }
  Logger.log('CLAVE PARA LA APP: ' + P.getProperty('CLAVE'));
}

function doGet() { return out({ ok: true, app: 'futari' }); }

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents), P = PropertiesService.getScriptProperties().getProperties();
    if (!P.CLAVE || q.key !== P.CLAVE) return out({ ok: false, error: 'key' });
    if (q.op === 'getPhoto') return out({ ok: true, data: getPhoto(P, q.fileId) });
    const lock = LockService.getScriptLock(); lock.waitLock(25000);
    try {
      if (q.op === 'putPhoto') return out({ ok: true, fileId: putPhoto(P, q) });
      if (q.op === 'sync') return out(sync(P, q));
      return out({ ok: false, error: 'op' });
    } finally { lock.releaseLock(); }
  } catch (err) { return out({ ok: false, error: String(err && err.message || err) }); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function getPhoto(P, id) {
  const f = DriveApp.getFileById(id), padres = f.getParents();
  let mia = false; while (padres.hasNext()) if (padres.next().getId() === P.FOTOS) mia = true;
  if (!mia) throw new Error('foto');
  return Utilities.base64Encode(f.getBlob().getBytes());
}
function putPhoto(P, q) {
  const dir = DriveApp.getFolderById(P.FOTOS), marca = 'futari:' + q.id;
  const nombre = String(q.name || 'foto').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 90) + '.jpg';
  const it = dir.getFilesByName(nombre);
  while (it.hasNext()) { const f = it.next(); if (f.getDescription() === marca) return f.getId(); }
  const f = dir.createFile(Utilities.newBlob(Utilities.base64Decode(q.data), 'image/jpeg', nombre)); f.setDescription(marca); return f.getId();
}

function leer(sh, cols) {
  const n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, cols.length).getDisplayValues().map(function (r, i) { const o = { _fila: i + 2 }; cols.forEach(function (c, j) { o[c] = r[j]; }); return o; });
}
// Todo se guarda como texto: un nombre que empiece por = no se convierte en fórmula.
function escribir(sh, cols, fila, o) { sh.getRange(fila, 1, 1, cols.length).setNumberFormat('@').setValues([cols.map(function (c) { return o[c] === undefined || o[c] === null ? '' : String(o[c]); })]); }
const si = function (v) { return /^(s[ií]|x|true|verdadero|1)$/i.test(String(v).trim()); };
const lista = function (v) { return String(v || '').split(/[ ,;]+/).filter(String); };

function sync(P, q) {
  const ss = SpreadsheetApp.openById(P.HOJA), A = ss.getSheetByName('Sitios'), B = ss.getSheetByName('Planes');
  let sitios = leer(A, COLS);
  // Filas añadidas a mano en la hoja: basta con el nombre, aquí se les pone el id.
  sitios.forEach(function (s) { if (s.nombre && !s.id) { s.id = 's' + Utilities.getUuid().slice(0, 8); escribir(A, COLS, s._fila, s); } });
  (q.places || []).forEach(function (p) {
    const ya = sitios.filter(function (s) { return s.id === p.id; })[0];
    if (ya) { if (p.deleted) { ya.borrado = 'si'; escribir(A, COLS, ya._fila, ya); } return; }
    const o = aFila(p); o._fila = A.getLastRow() + 1; escribir(A, COLS, o._fila, o); sitios.push(o);
  });
  let planes = leer(B, PLAN);
  (q.plans || []).forEach(function (p) {
    const ya = planes.filter(function (s) { return s.id === p.id; })[0];
    if (ya && Number(ya.actualizado || 0) >= Number(p.updated || 0)) return;
    const s = sitios.filter(function (x) { return x.id === p.place; })[0];
    const o = { id: p.id, sitio: p.place, fecha: p.date, hecho: p.done ? 'si' : '', fecha_hecho: p.doneDate, foto: p.photo, archivo_foto: p.fileId, actualizado: p.updated, borrado: p.deleted ? 'si' : '', nombre_sitio: s ? s.nombre : (ya ? ya.nombre_sitio : '') };
    o._fila = ya ? ya._fila : B.getLastRow() + 1; escribir(B, PLAN, o._fila, o); if (ya) planes[planes.indexOf(ya)] = o; else planes.push(o);
  });
  return { ok: true, places: sitios.filter(function (s) { return s.id && s.nombre; }).map(deFila),
    plans: planes.filter(function (p) { return p.id; }).map(function (p) { return { id: p.id, place: p.sitio, date: p.fecha, done: si(p.hecho), doneDate: p.fecha_hecho || '', photo: p.foto || '', fileId: p.archivo_foto || '', updated: Number(p.actualizado || 0), deleted: si(p.borrado) }; }) };
}
function aFila(p) {
  const e = p.es || {}, i = p.en || {};
  return { id: p.id, nombre: p.name, nombre_es: e.name, nombre_en: i.name, nombre_ja: p.jp, zona: p.area, tipos: (p.types || []).join(' '), cuando: p.when, interior_exterior: p.io, presupuesto: p.y, meses: (p.best || []).join(' '), lat: p.lat, lng: p.lng, por_que: e.why, por_que_en: i.why, mejor_momento: e.best, mejor_momento_en: i.best, como_llegar: e.how, como_llegar_en: i.how, volver: p.back ? 'si' : '', primero: p.first ? 'si' : '', creado: p.created, borrado: p.deleted ? 'si' : '' };
}
function deFila(s) {
  const num = function (v) { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? undefined : n; };
  const o = { id: s.id, name: s.nombre, jp: s.nombre_ja || undefined, area: s.zona || undefined, types: lista(s.tipos), when: s.cuando || '', io: s.interior_exterior || 'b', y: num(s.presupuesto) === undefined ? null : num(s.presupuesto), best: lista(s.meses).map(Number), lat: num(s.lat), lng: num(s.lng), back: si(s.volver), first: si(s.primero), created: s.creado, deleted: si(s.borrado),
    es: { name: s.nombre_es || undefined, why: s.por_que, best: s.mejor_momento, how: s.como_llegar }, en: { name: s.nombre_en || undefined, why: s.por_que_en, best: s.mejor_momento_en, how: s.como_llegar_en } };
  o.custom = !s.por_que && !s.por_que_en; return o;
}

/**
 * Anexo 1 · Compartir NEXT — Backend en Google Apps Script
 * ------------------------------------------------------------------
 * - Sirve el formulario (Index.html) como Web App.
 * - Lee la lista de colegios (hoja "Colegios").
 * - Guarda y consulta el progreso por colegio (hojas "Progreso", "Historial", "Reportes").
 * - Toda llamada exige la CLAVE DE ACCESO guardada en Propiedades del script (nunca en el código).
 * - Las tareas en estado "Completo" NO se pueden modificar (se valida aquí, en el servidor).
 * - El progreso se liga SOLO al nombre del colegio (no se guarda el nombre del coach).
 *
 * Sin macros en el Excel: este código vive en Apps Script, no dentro del archivo.
 */

/* ======================= CONFIGURACIÓN ======================= */
const HOJAS = {
  COLEGIOS: 'Colegios',
  PROGRESO: 'Progreso',
  HISTORIAL: 'Historial',
  REPORTES: 'Reportes'
};
// Encabezados esperados (fila 1 de cada hoja)
const COL_PROGRESO = ['Clave', 'Colegio', 'Ruta', 'ID tarea', 'Tarea', 'Sesión', 'Estado', 'Fecha de la sesión', 'Última actualización'];
const COL_HISTORIAL = ['Registrado', 'Colegio', 'Ruta', 'ID tarea', 'Tarea', 'Estado anterior', 'Estado nuevo', 'Sesión', 'Fecha de la sesión'];
const COL_REPORTES = ['Registrado', 'Colegio', 'Fecha de la sesión', 'Duración', 'Ruta', 'Sesiones trabajadas', 'Áreas', 'N.° participantes', 'Tareas completas', 'Tareas pendientes', 'Sugerencia aplicada'];

// Catálogo de tareas válidas (debe coincidir con el formulario y con la hoja "Listas")
const RUTAS = { 'Tiene mallas propias': 'con', 'No tiene mallas propias': 'sin' };
const TAREAS = {
  con: {
    c1: 'Tarea 1. Revisar referentes curriculares',
    c2: 'Tarea 2. Mantener eje temático y completar contenidos programáticos',
    c3: 'Tarea 3. Seleccionar objetivos de aprendizaje',
    c4: 'Tarea 4. Seleccionar evidencias de aprendizaje',
    c5: 'Tarea 5. Organizar la evaluación',
    c6: '(Tarea 6) Metodologías y estrategias didácticas'
  },
  sin: {
    s1: 'Tarea 1. Reconocimiento de estructura Compartir',
    s2: 'Tarea 2. Verificación y adición de contenidos programáticos',
    s3: 'Tarea 3. Análisis de evidencias sugeridas',
    s4: 'Tarea 4. Construcción y adición de instrumentos para evidencias',
    s5: 'Tarea 5. Estrategias didácticas clave'
  }
};
const ESTADOS = ['Completo', 'Incompleto', 'Pendiente'];
const MAX_FALLOS = 10;           // intentos fallidos de clave antes de bloquear
const BLOQUEO_SEG = 15 * 60;     // 15 minutos

/* ======================= WEB APP ======================= */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Anexo 1 · Compartir NEXT')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT); // no se puede incrustar en otros sitios
}

/** Punto de entrada para la página publicada fuera de Apps Script (p. ej. GitHub Pages). */
function doPost(e) {
  let out;
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = api(body.action, body.key, body.data);
  } catch (err) {
    out = { error: 'Solicitud inválida' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Único punto de entrada (google.script.run y doPost). */
function api(action, key, data) {
  try {
    const auth = verificarClave_(key);
    if (auth !== true) return { error: auth };
    switch (action) {
      case 'colegios': return { data: listarColegios_() };
      case 'progreso': return { data: obtenerProgreso_(data || {}) };
      case 'guardar':  return { data: guardar_(data || {}) };
      default: return { error: 'Acción no permitida' };
    }
  } catch (err) {
    console.error(err);
    return { error: (err && err.publico) ? err.message : 'No fue posible procesar la solicitud' };
  }
}

/* ======================= SEGURIDAD ======================= */
function verificarClave_(key) {
  const cache = CacheService.getScriptCache();
  const fallos = Number(cache.get('fallos') || 0);
  if (fallos >= MAX_FALLOS) return 'LOCKED';
  const real = PropertiesService.getScriptProperties().getProperty('ACCESS_KEY');
  if (!real) throw publico_('El servidor no tiene clave configurada. Ejecute la función configurar().');
  const k = String(key || '');
  // comparación en tiempo constante
  let diff = k.length ^ real.length;
  for (let i = 0; i < real.length; i++) diff |= real.charCodeAt(i) ^ (k.charCodeAt(i) || 0);
  if (diff !== 0) {
    cache.put('fallos', String(fallos + 1), BLOQUEO_SEG);
    Utilities.sleep(400); // frena ataques de fuerza bruta
    return 'AUTH';
  }
  return true;
}
function publico_(msg) { const e = new Error(msg); e.publico = true; return e; }

/** Limpia texto: recorta, quita caracteres de control y evita inyección de fórmulas en la hoja. */
function limpiar_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
const clave_ = (colegio, id) => colegio.toLowerCase() + '|' + id;

/* ======================= DATOS ======================= */
function libro_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActive();
}
function hoja_(nombre, encabezados) {
  const ss = libro_();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    if (encabezados) sh.getRange(1, 1, 1, encabezados.length).setValues([encabezados]).setFontWeight('bold');
  }
  return sh;
}
function listarColegios_() {
  const sh = hoja_(HOJAS.COLEGIOS);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  // Columnas: A N.° | B Colegio | C Municipio / Ciudad | D Activo (Sí/No)
  const vals = sh.getRange(2, 1, n, 4).getValues();
  const set = {};
  vals.forEach(r => {
    const nombre = String(r[1] || '').trim().replace(/\s+/g, ' ');
    const activo = String(r[3] || 'Sí').trim().toLowerCase();
    if (nombre && activo !== 'no') set[nombre] = true;
  });
  return Object.keys(set).sort((a, b) => a.localeCompare(b, 'es'));
}
function colegioValido_(nombre) {
  const n = String(nombre || '').trim().replace(/\s+/g, ' ');
  const lista = listarColegios_();
  const hit = lista.find(c => c.toLowerCase() === n.toLowerCase());
  if (!hit) throw publico_('El colegio no está en la hoja "Colegios".');
  return hit;
}
function leerProgreso_() {
  const sh = hoja_(HOJAS.PROGRESO, COL_PROGRESO);
  const n = sh.getLastRow() - 1;
  return { sh, filas: n > 0 ? sh.getRange(2, 1, n, COL_PROGRESO.length).getValues() : [] };
}
function aFecha_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v || '');
}
function obtenerProgreso_(data) {
  const colegio = colegioValido_(data.colegio);
  const { filas } = leerProgreso_();
  const tareas = {};
  let ruta = '', ultima = 0;
  filas.forEach(r => {
    if (String(r[1]).toLowerCase() !== colegio.toLowerCase()) return;
    const id = String(r[3]);
    tareas[id] = { estado: String(r[6]), sesion: String(r[5]), fecha: aFecha_(r[7]), ruta: String(r[2]) };
    const t = r[8] instanceof Date ? r[8].getTime() : 0;
    if (t >= ultima) { ultima = t; ruta = String(r[2]); }
  });
  return { ruta, tareas };
}
function guardar_(d) {
  const colegio = colegioValido_(d.colegio);
  const rutaKey = RUTAS[d.ruta];
  if (!rutaKey) throw publico_('Ruta metodológica no válida.');
  const catalogo = TAREAS[rutaKey];
  const fechaSesion = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha || '')) ? String(d.fecha) : '';
  const tareas = Array.isArray(d.tareas) ? d.tareas.slice(0, 20) : [];

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { sh, filas } = leerProgreso_();
    const idx = {};
    filas.forEach((r, i) => { idx[String(r[0])] = i; });
    const ahora = new Date();
    const nuevas = [], historial = [], vistos = {};

    tareas.forEach(t => {
      const id = String(t.id || '');
      if (!catalogo[id] || vistos[id]) return;            // ID desconocido o repetido
      vistos[id] = true;
      const estado = ESTADOS.indexOf(t.estado) >= 0 ? t.estado : null;
      if (!estado) return;
      const sesion = limpiar_(t.sesion, 60);
      const k = clave_(colegio, id);
      const i = idx[k];
      const anterior = i != null ? String(filas[i][6]) : '';
      if (anterior === 'Completo') return;                // las completas quedan bloqueadas
      const fila = [k, colegio, d.ruta, id, catalogo[id], sesion, estado, fechaSesion, ahora];
      if (i != null) { filas[i] = fila; sh.getRange(i + 2, 1, 1, fila.length).setValues([fila]); }
      else nuevas.push(fila);
      if (anterior !== estado) historial.push([ahora, colegio, d.ruta, id, catalogo[id], anterior || '—', estado, sesion, fechaSesion]);
    });
    if (nuevas.length) sh.getRange(sh.getLastRow() + 1, 1, nuevas.length, COL_PROGRESO.length).setValues(nuevas);
    if (historial.length) {
      const hs = hoja_(HOJAS.HISTORIAL, COL_HISTORIAL);
      hs.getRange(hs.getLastRow() + 1, 1, historial.length, COL_HISTORIAL.length).setValues(historial);
    }
    // Resumen del reporte (sin nombres de personas ni firmas: minimización de datos)
    const prog = obtenerProgreso_({ colegio });
    const ids = Object.keys(catalogo);
    const completas = ids.filter(id => prog.tareas[id] && prog.tareas[id].estado === 'Completo').length;
    const rs = hoja_(HOJAS.REPORTES, COL_REPORTES);
    rs.appendRow([
      ahora, colegio, fechaSesion, limpiar_(d.duracion, 40), d.ruta,
      (Array.isArray(d.sesiones) ? d.sesiones : []).map(s => limpiar_(s, 40)).join(', '),
      (Array.isArray(d.areas) ? d.areas : []).map(s => limpiar_(s, 40)).join(', '),
      Math.max(0, Math.min(200, Number(d.participantes) || 0)),
      completas + ' de ' + ids.length, ids.length - completas, d.sugerencia ? 'Sí' : 'No'
    ]);
    SpreadsheetApp.flush();
    return prog;
  } finally {
    lock.releaseLock();
  }
}

/* ======================= CONFIGURACIÓN INICIAL ======================= */
/**
 * Ejecute UNA vez desde el editor (botón ▶ Ejecutar con "configurar").
 * - Si el script NO está vinculado a la hoja, escriba el ID de la hoja en SPREADSHEET_ID.
 * - Genera una clave de acceso aleatoria y la muestra en el registro de ejecución.
 */
function configurar() {
  soloPropietario_();
  const props = PropertiesService.getScriptProperties();
  const SPREADSHEET_ID = ''; // ← opcional: pegue aquí el ID si el script es independiente
  if (SPREADSHEET_ID) props.setProperty('SPREADSHEET_ID', SPREADSHEET_ID);
  if (!props.getProperty('ACCESS_KEY')) props.setProperty('ACCESS_KEY', nuevaClave_());
  hoja_(HOJAS.PROGRESO, COL_PROGRESO); hoja_(HOJAS.HISTORIAL, COL_HISTORIAL); hoja_(HOJAS.REPORTES, COL_REPORTES);
  console.log('Clave de acceso: ' + props.getProperty('ACCESS_KEY'));
  console.log('Compártala solo con los coaches autorizados. Para cambiarla ejecute rotarClave().');
}
/** Cambia la clave (todos deberán ingresar la nueva). */
function rotarClave() {
  soloPropietario_();
  const k = nuevaClave_();
  PropertiesService.getScriptProperties().setProperty('ACCESS_KEY', k);
  CacheService.getScriptCache().remove('fallos');
  console.log('Nueva clave de acceso: ' + k);
}
/** Las funciones de administración solo las puede ejecutar el propietario del script. */
function soloPropietario_() {
  const activo = Session.getActiveUser().getEmail();
  if (!activo || activo !== Session.getEffectiveUser().getEmail()) throw new Error('No autorizado');
}
function nuevaClave_() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now() + Math.random());
  let s = '';
  for (let i = 0; i < 14; i++) s += abc[(bytes[i] + 256) % abc.length];
  return s.slice(0, 4) + '-' + s.slice(4, 9) + '-' + s.slice(9, 14);
}

/** Menú en la hoja (solo si el script está vinculado a ella). */
function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('Anexo 1')
      .addItem('Ver clave de acceso', 'mostrarClave')
      .addItem('Generar nueva clave', 'rotarClaveMenu')
      .addToUi();
  } catch (e) { /* script independiente: sin menú */ }
}
function mostrarClave() {
  soloPropietario_();
  const k = PropertiesService.getScriptProperties().getProperty('ACCESS_KEY') || '(sin configurar: ejecute configurar)';
  SpreadsheetApp.getUi().alert('Clave de acceso del formulario', k, SpreadsheetApp.getUi().ButtonSet.OK);
}
function rotarClaveMenu() {
  soloPropietario_();
  const ui = SpreadsheetApp.getUi();
  if (ui.alert('¿Generar una nueva clave?', 'La clave anterior dejará de funcionar.', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  rotarClave(); mostrarClave();
}

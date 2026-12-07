/**
 * ActasNext · Anexo 1 · Compartir NEXT — Backend en Google Apps Script
 * ------------------------------------------------------------------
 * DÓNDE VA: Extensiones › Apps Script de la hoja de cálculo (archivo Código.gs).
 * La interfaz vive en https://actanext.juteach.org (GitHub Pages). Las llamadas
 * pasan por un Worker de Cloudflare que añade un secreto (PROXY_SECRET) y la IP
 * del usuario: este código rechaza cualquier llamada que no traiga ese secreto.
 *
 * - Expone el API privado del formulario a través de una aplicación web.
 * - Lee la lista de colegios (hoja "Colegios").
 * - Guarda y consulta el progreso por colegio + área + grado (hojas "Progreso", "Historial", "Reportes").
 *   Una tarea completada en Matemáticas 1°–5° sigue disponible para Matemáticas 6°–9° o para otra área.
 * - Guarda el perfil del colegio: ruta metodológica y grados a intervenir en el año (hoja "Perfil").
 * - Las llamadas generales exigen ACCESS_KEY; el tablero requiere una clave ADMIN_KEY independiente.
 * - Las tareas en estado "Completo" NO se pueden modificar (se valida aquí, en el servidor).
 * - El progreso se liga SOLO al nombre del colegio (no se guarda el nombre del coach).
 *
 * Sin macros en el Excel: este código vive en Apps Script, no dentro del archivo.
 */

/* ======================= CONFIGURACIÓN ======================= */
const HOJAS = {
  CLAVES: 'Claves',
  COLEGIOS: 'Colegios',
  PROGRESO: 'Progreso',
  HISTORIAL: 'Historial',
  REPORTES: 'Reportes',
  PDFS: 'PDFs',
  SEGUIMIENTO: 'Seguimiento',
  PERFIL: 'Perfil',
  TAREAS: 'Tareas',
  TEXTOS: 'Textos'
};
// Encabezados esperados (fila 1 de cada hoja)
// Progreso: una fila por colegio + área + grado + tarea (Área y Grado van al final para no romper hojas existentes)
const COL_PROGRESO = ['Clave', 'Colegio', 'Ruta', 'ID tarea', 'Tarea', 'Sesión', 'Estado', 'Fecha de la sesión', 'Última actualización', 'Área', 'Grado'];
const COL_HISTORIAL = ['Registrado', 'Colegio', 'Ruta', 'ID tarea', 'Tarea', 'Estado anterior', 'Estado nuevo', 'Sesión', 'Fecha de la sesión', 'Área', 'Grados'];
const COL_PERFIL = ['Colegio', 'Ruta', 'Grados del año', 'Actualizado'];
// Textos editables desde la hoja (si están vacíos se usan los de abajo)
const COL_TAREAS = ['ID (no cambiar)', 'Ruta', 'Sesión (1, 2 o 3)', 'Título', 'Descripción', 'Nombre corto (historial y hoja Progreso)'];
const COL_TEXTOS = ['Clave (no cambiar)', 'Texto', 'Para qué sirve'];
const TAREAS_POR_DEFECTO = [
  ["c1", "Con mallas", 1, "Tarea 1. Revisar referentes curriculares:", "Contrastar los estándares del plan y mallas institucionales con los de la malla tipo Compartir según grado y periodo; ajustar el plan institucional cuando se identifiquen incongruencias.", "Tarea 1. Revisar referentes curriculares"],
  ["c2", "Con mallas", 1, "• Tarea 2. Mantener eje temático y completar contenidos programáticos:", "Conservar el eje temático como organizador principal y agregar o completar la columna de Contenidos programáticos (temas, conceptos, habilidades y procedimientos) guiándose por la distribución por módulos en Compartir Conocimientos e integrando las evidencias priorizadas en las propuestas de acción de Improve.", "Tarea 2. Mantener eje temático y completar contenidos programáticos"],
  ["c3", "Con mallas", 2, "Tarea 3. Seleccionar objetivos de aprendizaje:", "Trasladar desde la malla Compartir los objetivos medibles que correspondan al grado, aprendizajes nucleares, contenidos, adaptándolos únicamente cuando el contexto institucional lo requiera.", "Tarea 3. Seleccionar objetivos de aprendizaje"],
  ["c4", "Con mallas", 2, "• Tarea 4. Seleccionar evidencias de aprendizaje:", "Seleccionar de la malla Compartir las evidencias (lo que demuestra el estudiante) diferenciándolas del producto o actividad (el medio), tomando en cuenta las afirmaciones señaladas en las propuestas de acción Improve.", "Tarea 4. Seleccionar evidencias de aprendizaje"],
  ["c5", "Con mallas", 2, "• Tarea 5. Organizar la evaluación:", "Clasificar los tres momentos evaluativos en la malla: Diagnóstica (saberes previos y prueba inicial Pleno), Formativa (actividades del libro, talleres Pleno, autoevaluación y coevaluación) y Sumativa (prueba de periodo, proyecto, exposición, quiz en Pleno, etc).", "Tarea 5. Organizar la evaluación"],
  ["c6", "Con mallas", 3, "(Tarea 6):", "Revisar que las metodologías y estrategias didácticas están alienadas al proyecto institucional estrategias activas por periodo (ej. lectura guiada, resolución de problemas, indagación, estudio de casos), y/o revisar y adaptar las consideraciones meso curriculares (metodologías de área) de las fichas curriculares (pastillas) – Resultados IMPROVE y adaptar las metodologías necesarias.", "Tarea 6. Metodologías y estrategias didácticas"],
  ["s1", "Sin mallas", 1, "Tarea 1. Reconocimiento de estructura Compartir:", "Explorar la organización de estándares, DBA y ejes temáticos en las mallas tipo Compartir.", "Tarea 1. Reconocimiento de estructura Compartir"],
  ["s2", "Sin mallas", 1, "Tarea 2. Verificación y adición de contenidos programáticos:", "Cruzar la secuencia temática de Compartir con las propuestas de acción de los informes Improve. Los docentes verifican la cobertura de aprendizajes y añaden contenidos programáticos específicos (conceptos o habilidades base) necesarios para superar las brechas detectadas", "Tarea 2. Verificación y adición de contenidos programáticos"],
  ["s3", "Sin mallas", 2, "Tarea 3. Análisis de evidencias sugeridas:", "Revisar las evidencias propuestas en la malla tipo Compartir distinguiendo el desempeño observable frente al producto esperado.", "Tarea 3. Análisis de evidencias sugeridas"],
  ["s4", "Sin mallas", 2, "Tarea 4. Construcción y adición de instrumentos para evidencias:", "Con base en los resultados Improve, los docentes diseñan y añaden instrumentos concretos para recoger evidencias (rúbricas analíticas, listas de cotejo, guías de observación, portafolios o reactivos en Pleno) articulados con los momentos diagnóstico, formativo y sumativo.", "Tarea 4. Construcción y adición de instrumentos para evidencias"],
  ["s5", "Sin mallas", 3, "Tarea 5.", "Seleccionar de la malla tipo Compartir las 2 o 3 estrategias didácticas clave que respaldarán el plan de intervención anual, teniendo en cuenta el PEI.", "Tarea 5. Estrategias didácticas clave"]
];
const TEXTOS_POR_DEFECTO = [
  ["sesion1_titulo", "Sesión 1:\nReferentes y contenidos programáticos", "Título de la Sesión 1 (use salto de línea con Alt+Enter)"],
  ["sesion1_insumo", "Propuestas de acción\n(Informes parciales)", "Insumo Improve de la Sesión 1"],
  ["sesion2_titulo", "Sesión 2:\nObjetivos, evidencias e instrumentos", "Título de la Sesión 2 (use salto de línea con Alt+Enter)"],
  ["sesion2_insumo", "Propuestas de acción\n(Informes parciales)", "Insumo Improve de la Sesión 2"],
  ["sesion3_titulo", "Sesión 3:\nEstrategias y ruta curricular adaptativa", "Título de la Sesión 3 (use salto de línea con Alt+Enter)"],
  ["sesion3_insumo", "Informe de cierre\nImprove", "Insumo Improve de la Sesión 3"],
  ["continuidad_titulo", "Continuidad", "Título de las sesiones de continuidad"],
  ["continuidad_insumo", "Tareas pendientes\nde sesiones anteriores", "Insumo de las sesiones de continuidad"],
  ["sugerencia_1", "Ajustes a partir de Ruta Curricular Adaptativa – Informe longitudinal (entregado por Improve): ", "Párrafo 1 de la sugerencia (deje vacío para quitarlo)"],
  ["sugerencia_2", "Analizar los aprendizajes del informe de cierre Improve, que indican hasta dónde llegó el aprendizaje y qué conviene hacer con cada uno para el siguiente año:", "Párrafo 2 de la sugerencia (deje vacío para quitarlo)"],
  ["sugerencia_3", "• RECUPERAR: Aprendizajes de menor o media complejidad que no alcanzaron el nivel esperado; se integran como nivelación o prerrequisitos.", "Párrafo 3 de la sugerencia (deje vacío para quitarlo)"],
  ["sugerencia_4", "• CONSOLIDAR: Aprendizajes en proceso de afianzamiento; requieren refuerzo sistemático y seguimiento formativo continuo.", "Párrafo 4 de la sugerencia (deje vacío para quitarlo)"],
  ["sugerencia_5", "• ACELERAR: Aprendizajes de mayor complejidad ya dominados; permiten avanzar hacia retos de profundización.", "Párrafo 5 de la sugerencia (deje vacío para quitarlo)"],
  ["anotacion_titulo", "Anotación: ", "Título de la anotación del acta"],
  ["anotacion", "En la sesión, el coach guio a los docentes en la construcción y/o revisión curricular, se recomienda a las directivas, coordinación académica y/o lideres de área verificar, validar y aprobar que los cambios realizados estén plenamente alineados con su Plan de estudios y su Proyecto Educativo Institucional (PEI). ", "Texto de la anotación del acta"]
];
const COL_REPORTES = ['Registrado', 'Colegio', 'Fecha de la sesión', 'Duración', 'Ruta', 'Sesiones trabajadas', 'Áreas', 'N.° participantes', 'Tareas completas', 'Tareas pendientes', 'Sugerencia aplicada'];
const COL_PDFS = ['Registrado', 'Colegio', 'Ruta', 'Fecha de la sesión', 'Archivo', 'ID de Drive'];
const COL_SEGUIMIENTO = ['Colegio', 'Nota', 'Actualizado'];
const MAX_PDF_BYTES = 5 * 1024 * 1024;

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
const AREAS = ['Lenguaje', 'Matemáticas', 'Ciencias Naturales', 'Ciencias Sociales'];
const GRADOS = ['1°', '2°', '3°', '4°', '5°', '6°', '7°', '8°', '9°', '10°', '11°'];
const ordenGrados_ = lista => GRADOS.filter(g => lista.indexOf(g) >= 0);
const MAX_FALLOS = 10;           // intentos fallidos de clave por dispositivo (IP) antes de bloquearlo
const MAX_FALLOS_GLOBAL = 100;   // freno general ante ataques desde muchas IP
const BLOQUEO_SEG = 15 * 60;     // 15 minutos
let CLIENTE_ = 'desconocido';    // IP del usuario, enviada por el Worker de Cloudflare

/* ======================= API WEB ======================= */
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({
    servicio: 'Compartir NEXT API',
    estado: 'activo'
  })).setMimeType(ContentService.MimeType.JSON);
}

/** Punto de entrada para la página publicada fuera de Apps Script (p. ej. GitHub Pages). */
function doPost(e) {
  let out;
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    // Solo se aceptan solicitudes que vienen del Worker de Cloudflare (secreto compartido).
    // Si alguien descubre la URL /exec y llama directo, se rechaza sin revisar la clave.
    if (!proxyValido_(body.proxy)) {
      Utilities.sleep(400);
      out = { error: 'Solicitud inválida' };
    } else {
      CLIENTE_ = String(body.ip || 'desconocido').slice(0, 64);
      out = api(body.action, body.key, body.data);
    }
  } catch (err) {
    out = { error: 'Solicitud inválida' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Valida la clave y enruta las acciones permitidas del API. */
function api(action, key, data) {
  try {
    const accionesAdmin = ['adminDashboard', 'adminColegio', 'guardarSeguimiento', 'descargarPdf', 'reiniciarProgresoColegio'];
    const esAdmin = claveCoincide_(key, PropertiesService.getScriptProperties().getProperty('ADMIN_KEY') || '\u0000');
    const auth = action === 'catalogo' && esAdmin ? true
      : accionesAdmin.indexOf(action) >= 0 ? verificarClaveAdministrador_(key) : verificarClave_(key);
    if (auth !== true) return { error: auth };
    switch (action) {
      case 'colegios': return { data: listarColegios_() };
      case 'catalogo': return { data: obtenerCatalogo_() };
      case 'progreso': return { data: obtenerProgreso_(data || {}) };
      case 'guardar':  return { data: guardar_(data || {}) };
      case 'guardarPdf': return { data: guardarPdf_(data || {}) };
      case 'adminDashboard': return { data: obtenerTableroAdministrador_() };
      case 'adminColegio': return { data: hojaDeVidaColegio_(data || {}) };
      case 'guardarSeguimiento': return { data: guardarSeguimiento_(data || {}) };
      case 'descargarPdf': return { data: descargarPdf_(data || {}) };
      case 'reiniciarProgresoColegio': return { data: reiniciarProgresoColegio_(data || {}) };
      default: return { error: 'Acción no permitida' };
    }
  } catch (err) {
    console.error(err);
    return {
      error: (err && err.publico) ? err.message : 'No fue posible procesar la solicitud',
      code: err && err.code ? err.code : ''
    };
  }
}

/* ======================= SEGURIDAD ======================= */
function verificarClave_(key) {
  return verificarCon_(key, 'ACCESS_KEY', 'AUTH', 'El servidor no tiene clave configurada. Ejecute la función configurar().');
}
function verificarClaveAdministrador_(key) {
  return verificarCon_(key, 'ADMIN_KEY', 'ADMIN_AUTH', 'La clave administrativa no está configurada. Ejecute configurar().');
}
/** Compara la clave y cuenta los fallos por IP (y en total) para frenar la fuerza bruta. */
function verificarCon_(key, propiedad, codigo, faltante) {
  const cache = CacheService.getScriptCache();
  const kIp = 'fallos:' + huella_(CLIENTE_), kGlobal = 'fallos:global';
  const fallosIp = Number(cache.get(kIp) || 0), fallosGlobal = Number(cache.get(kGlobal) || 0);
  if (fallosIp >= MAX_FALLOS || fallosGlobal >= MAX_FALLOS_GLOBAL) return 'LOCKED';
  const real = PropertiesService.getScriptProperties().getProperty(propiedad);
  if (!real) throw publico_(faltante);
  if (!claveCoincide_(key, real)) {
    cache.putAll({ [kIp]: String(fallosIp + 1), [kGlobal]: String(fallosGlobal + 1) }, BLOQUEO_SEG);
    Utilities.sleep(400);
    return codigo;
  }
  cache.remove(kIp);
  return true;
}
function huella_(v) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(v), Utilities.Charset.UTF_8)).slice(0, 32);
}
function proxyValido_(valor) {
  const real = PropertiesService.getScriptProperties().getProperty('PROXY_SECRET');
  return !!real && claveCoincide_(valor, real);
}
function claveCoincide_(key, real) {
  const k = String(key || '');
  let diff = k.length ^ real.length;
  for (let i = 0; i < real.length; i++) diff |= real.charCodeAt(i) ^ (k.charCodeAt(i) || 0);
  return diff === 0;
}
function publico_(msg, code) { const e = new Error(msg); e.publico = true; if (code) e.code = code; return e; }

/** Limpia texto: recorta, quita caracteres de control y evita inyección de fórmulas en la hoja. */
function limpiar_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
const clave_ = (colegio, area, grado, id) => [colegio, area, grado, id].join('|').toLowerCase();
function resetPropertyKey_(colegio) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(colegio).toLowerCase(),
    Utilities.Charset.UTF_8
  );
  return 'RESET_AT_' + Utilities.base64EncodeWebSafe(digest).replace(/=+$/g, '');
}
function resetAtColegio_(colegio) {
  return PropertiesService.getScriptProperties().getProperty(resetPropertyKey_(colegio)) || '';
}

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
  asegurarEncabezados_(sh, COL_PROGRESO);
  const n = sh.getLastRow() - 1;
  return { sh, filas: n > 0 ? sh.getRange(2, 1, n, COL_PROGRESO.length).getValues() : [] };
}
/** Si la hoja venía de la versión anterior (sin Área/Grado), agrega los encabezados que faltan. */
function asegurarEncabezados_(sh, encabezados) {
  const actuales = sh.getRange(1, 1, 1, encabezados.length).getValues()[0];
  if (encabezados.some((h, i) => String(actuales[i] || '') !== h)) {
    sh.getRange(1, 1, 1, encabezados.length).setValues([encabezados]).setFontWeight('bold');
  }
}
function aFecha_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v || '');
}
/* ---------- Textos editables: hojas "Tareas" y "Textos" ---------- */
/** Crea la hoja con los textos por defecto si no existe o está vacía. */
function hojaConDatos_(nombre, encabezados, filas) {
  const sh = hoja_(nombre, encabezados);
  if (sh.getLastRow() < 2) {
    sh.getRange(1, 1, 1, encabezados.length).setValues([encabezados]).setFontWeight('bold');
    sh.getRange(2, 1, filas.length, encabezados.length).setValues(filas);
    try { sh.setFrozenRows(1); sh.getRange(2, 1, filas.length, encabezados.length).setWrap(true).setVerticalAlignment('top'); } catch (e) { /* formato opcional */ }
  }
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, encabezados.length).getValues() : [];
}
/** Texto tal como se escribió en la hoja (sin la comilla que evita fórmulas), máx. 3000 caracteres. */
const textoHoja_ = v => String(v == null ? '' : v).replace(/\r\n/g, '\n').trim().slice(0, 3000);
function obtenerCatalogo_() {
  const validos = {};
  Object.keys(TAREAS).forEach(r => Object.keys(TAREAS[r]).forEach(id => { validos[id] = r; }));
  const tareas = [];
  hojaConDatos_(HOJAS.TAREAS, COL_TAREAS, TAREAS_POR_DEFECTO).forEach(r => {
    const id = String(r[0] || '').trim().toLowerCase();
    if (!validos[id]) return;                       // solo los ID que el sistema conoce
    const sesion = Number(r[2]);
    tareas.push({
      id, sesion: sesion >= 1 && sesion <= 3 ? Math.floor(sesion) : null,
      titulo: textoHoja_(r[3]), descripcion: textoHoja_(r[4]), corto: textoHoja_(r[5]).slice(0, 150)
    });
  });
  const textos = {};
  hojaConDatos_(HOJAS.TEXTOS, COL_TEXTOS, TEXTOS_POR_DEFECTO).forEach(r => {
    const k = String(r[0] || '').trim();
    if (/^[a-z0-9_]{3,40}$/.test(k)) textos[k] = textoHoja_(r[1]);
  });
  return { tareas, textos };
}
/** Nombres cortos para las hojas Progreso e Historial. */
function nombresTareas_() {
  const out = {};
  try {
    obtenerCatalogo_().tareas.forEach(t => { if (t.corto) out[t.id] = limpiar_(t.corto, 150); });
  } catch (e) { /* si la hoja falla se usan los nombres del código */ }
  return out;
}

/* ---------- Perfil del colegio: ruta y grados a intervenir en el año ---------- */
function leerPerfiles_() {
  const sh = hoja_(HOJAS.PERFIL, COL_PERFIL);
  const n = sh.getLastRow() - 1;
  return { sh, filas: n > 0 ? sh.getRange(2, 1, n, COL_PERFIL.length).getValues() : [] };
}
function perfilDe_(filas, colegio) {
  const r = filas.find(f => String(f[0]).toLowerCase() === colegio.toLowerCase());
  return r ? { ruta: String(r[1] || ''), gradosAnio: ordenGrados_(String(r[2] || '').split(',').map(g => g.trim())) } : { ruta: '', gradosAnio: [] };
}
/** Los grados del año se fijan la primera vez; después solo se pueden cambiar editando la hoja "Perfil". */
function guardarPerfil_(colegio, ruta, gradosAnio) {
  const { sh, filas } = leerPerfiles_();
  const i = filas.findIndex(f => String(f[0]).toLowerCase() === colegio.toLowerCase());
  const existentes = i >= 0 ? String(filas[i][2] || '').trim() : '';
  const fila = [colegio, ruta, existentes || gradosAnio.join(', '), new Date()];
  if (i >= 0) sh.getRange(i + 2, 1, 1, fila.length).setValues([fila]);
  else sh.appendRow(fila);
}

/**
 * Progreso del colegio. Devuelve:
 *  - ruta y gradosAnio (perfil)
 *  - registros: [{ area, grado, id, estado, sesion, fecha }] — uno por área + grado + tarea
 */
function obtenerProgreso_(data) {
  const colegio = colegioValido_(data.colegio);
  const { filas } = leerProgreso_();
  const perfil = perfilDe_(leerPerfiles_().filas, colegio);
  const registros = [];
  let ruta = perfil.ruta, ultima = 0;
  filas.forEach(r => {
    if (String(r[1]).toLowerCase() !== colegio.toLowerCase()) return;
    registros.push({
      area: String(r[9] || ''), grado: String(r[10] || ''), id: String(r[3]),
      estado: String(r[6]), sesion: String(r[5]), fecha: aFecha_(r[7])
    });
    const t = r[8] instanceof Date ? r[8].getTime() : 0;
    if (!perfil.ruta && t >= ultima) { ultima = t; ruta = String(r[2]); }
  });
  return { ruta, gradosAnio: perfil.gradosAnio, registros, resetAt: resetAtColegio_(colegio) };
}

/**
 * Guarda el avance de una sesión.
 *  d.trabajo: [{ area, grados:[...] }]  áreas y grados trabajados en esta sesión
 *  d.tareas:  [{ id, estado, sesion }]  estado de cada tarea en esta sesión
 * Cada tarea se registra para cada área + grado trabajado. Lo que ya está "Completo"
 * para esa área y grado no se modifica.
 */
function guardar_(d) {
  const colegio = colegioValido_(d.colegio);
  const rutaKey = RUTAS[d.ruta];
  if (!rutaKey) throw publico_('Ruta metodológica no válida.');
  const nombres = nombresTareas_();
  const catalogo = {};
  Object.keys(TAREAS[rutaKey]).forEach(id => { catalogo[id] = nombres[id] || TAREAS[rutaKey][id]; });
  const fechaSesion = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha || '')) ? String(d.fecha) : '';
  const tareas = Array.isArray(d.tareas) ? d.tareas.slice(0, 20) : [];
  const gradosAnio = ordenGrados_(Array.isArray(d.gradosAnio) ? d.gradosAnio.map(String) : []);

  // Áreas y grados válidos de esta sesión
  const trabajo = [];
  (Array.isArray(d.trabajo) ? d.trabajo.slice(0, AREAS.length) : []).forEach(t => {
    const area = AREAS.find(a => a === String(t && t.area));
    const grados = ordenGrados_(Array.isArray(t && t.grados) ? t.grados.map(String) : []);
    if (area && grados.length && !trabajo.some(x => x.area === area)) trabajo.push({ area, grados });
  });
  if (!trabajo.length) throw publico_('Seleccione al menos un área con sus grados en la parte 1.');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const resetAt = resetAtColegio_(colegio);
    if (resetAt && String(d.resetAt || '') !== resetAt) {
      throw publico_('El administrador reinició este colegio. Se actualizará el progreso antes de guardar.', 'RESET_REQUIRED');
    }
    const { sh, filas } = leerProgreso_();
    const idx = {};
    filas.forEach((r, i) => { idx[String(r[0]).toLowerCase()] = i; });
    const ahora = new Date();
    const nuevas = [], historial = [], vistos = {};
    let cambiosEnFilas = false;

    tareas.forEach(t => {
      const id = String(t.id || '');
      if (!catalogo[id] || vistos[id]) return;            // ID desconocido o repetido
      vistos[id] = true;
      const estado = ESTADOS.indexOf(t.estado) >= 0 ? t.estado : null;
      if (!estado) return;
      const sesion = limpiar_(t.sesion, 60);
      trabajo.forEach(({ area, grados }) => {
        const cambiados = [], anteriores = {};
        grados.forEach(grado => {
          const k = clave_(colegio, area, grado, id);
          const i = idx[k];
          const anterior = i != null ? String(filas[i][6]) : '';
          if (anterior === 'Completo') return;            // completa para esta área y grado: bloqueada
          const fila = [k, colegio, d.ruta, id, catalogo[id], sesion, estado, fechaSesion, ahora, area, grado];
          if (i != null) { filas[i] = fila; cambiosEnFilas = true; }
          else nuevas.push(fila);
          if (anterior !== estado) { cambiados.push(grado); anteriores[anterior || '—'] = true; }
        });
        if (cambiados.length) historial.push([ahora, colegio, d.ruta, id, catalogo[id], Object.keys(anteriores).join(' / '), estado, sesion, fechaSesion, area, cambiados.join(', ')]);
      });
    });
    if (cambiosEnFilas) sh.getRange(2, 1, filas.length, COL_PROGRESO.length).setValues(filas);
    if (nuevas.length) sh.getRange(sh.getLastRow() + 1, 1, nuevas.length, COL_PROGRESO.length).setValues(nuevas);
    if (historial.length) {
      const hs = hoja_(HOJAS.HISTORIAL, COL_HISTORIAL);
      asegurarEncabezados_(hs, COL_HISTORIAL);
      hs.getRange(hs.getLastRow() + 1, 1, historial.length, COL_HISTORIAL.length).setValues(historial);
    }
    if (gradosAnio.length) guardarPerfil_(colegio, d.ruta, gradosAnio);

    // Resumen sin nombres ni firmas. "Tareas completas" = completas para TODAS las áreas y grados de esta sesión.
    const prog = obtenerProgreso_({ colegio });
    const ids = Object.keys(catalogo);
    const completa = id => trabajo.every(({ area, grados }) => grados.every(g =>
      prog.registros.some(r => r.id === id && r.area === area && r.grado === g && r.estado === 'Completo')));
    const completas = ids.filter(completa).length;
    const rs = hoja_(HOJAS.REPORTES, COL_REPORTES);
    rs.appendRow([
      ahora, colegio, fechaSesion, limpiar_(d.duracion, 40), d.ruta,
      (Array.isArray(d.sesiones) ? d.sesiones : []).map(s => limpiar_(s, 40)).join(', '),
      trabajo.map(t => t.area + ' (' + t.grados.join(', ') + ')').join('; '),
      Math.max(0, Math.min(200, Number(d.participantes) || 0)),
      completas + ' de ' + ids.length, ids.length - completas, d.sugerencia ? 'Sí' : 'No'
    ]);
    SpreadsheetApp.flush();
    return prog;
  } finally {
    lock.releaseLock();
  }
}

function guardarPdf_(d) {
  const colegio = colegioValido_(d.colegio);
  const base64 = String(d.base64 || '');
  if (!base64 || base64.length > Math.ceil(MAX_PDF_BYTES * 4 / 3) + 8) throw publico_('El PDF está vacío o supera el tamaño permitido de 5 MB.');
  const bytes = Utilities.base64Decode(base64);
  if (!bytes.length || bytes.length > MAX_PDF_BYTES) throw publico_('El PDF supera el tamaño permitido de 5 MB.');
  const firma = bytes.slice(0, 5).map(b => String.fromCharCode((b + 256) % 256)).join('');
  if (firma !== '%PDF-') throw publico_('El archivo enviado no es un PDF válido.');

  const nombre = limpiar_(d.nombre, 140).replace(/[\\/:*?"<>|]/g, '_') || 'Reporte.pdf';
  const carpetaId = PropertiesService.getScriptProperties().getProperty('PDF_FOLDER_ID');
  if (!carpetaId) throw publico_('La carpeta privada de reportes no está configurada. Ejecute configurar().');
  const archivo = Drive.Files.create(
    { name: nombre, mimeType: 'application/pdf', parents: [carpetaId] },
    Utilities.newBlob(bytes, 'application/pdf', nombre),
    { fields: 'id,name' }
  );
  const sh = hoja_(HOJAS.PDFS, COL_PDFS);
  try {
    sh.appendRow([new Date(), colegio, limpiar_(d.ruta, 80), aFecha_(d.fecha), archivo.name, archivo.id]);
  } catch (err) {
    Drive.Files.update({ trashed: true }, archivo.id, null, { fields: 'id' });
    throw err;
  }
  return { nombre: archivo.name };
}

function obtenerTableroAdministrador_() {
  const progreso = {};
  listarColegios_().forEach(nombre => {
    progreso[nombre.toLowerCase()] = {
      colegio: nombre, ruta: '', gradosAnio: [], completas: 0, total: 0, porArea: [], ultimoCambio: '',
      _completas: {}, seguimiento: '', seguimientoActualizado: ''
    };
  });
  const perfiles = leerPerfiles_().filas;
  Object.keys(progreso).forEach(k => {
    const p = perfilDe_(perfiles, progreso[k].colegio);
    progreso[k].ruta = p.ruta; progreso[k].gradosAnio = p.gradosAnio;
  });
  const { filas } = leerProgreso_();
  filas.forEach(r => {
    const item = progreso[String(r[1]).toLowerCase()];
    if (!item) return;
    if (String(r[6]) === 'Completo') item._completas[[r[9], r[10], r[3]].join('|')] = true;
    const actualizado = r[8];
    if (actualizado instanceof Date && (!item._actualizado || actualizado.getTime() > item._actualizado.getTime())) {
      item._actualizado = actualizado;
      if (!item.ruta) item.ruta = String(r[2] || '');
    }
  });
  const shSeguimiento = hoja_(HOJAS.SEGUIMIENTO, COL_SEGUIMIENTO);
  const nSeguimiento = shSeguimiento.getLastRow() - 1;
  if (nSeguimiento > 0) {
    shSeguimiento.getRange(2, 1, nSeguimiento, COL_SEGUIMIENTO.length).getValues().forEach(r => {
      const item = progreso[String(r[0]).toLowerCase()];
      if (!item) return;
      item.seguimiento = String(r[1] || '');
      item.seguimientoActualizado = fechaHora_(r[2]);
    });
  }
  // Avance = tareas completas sobre (áreas × grados del año × tareas de la ruta)
  const colegios = Object.keys(progreso).map(k => {
    const item = progreso[k];
    const rutaKey = RUTAS[item.ruta];
    const ids = rutaKey ? Object.keys(TAREAS[rutaKey]) : [];
    item.porArea = AREAS.map(area => {
      let completas = 0;
      item.gradosAnio.forEach(g => ids.forEach(id => { if (item._completas[[area, g, id].join('|')]) completas++; }));
      return { area, completas, total: item.gradosAnio.length * ids.length };
    });
    item.total = item.porArea.reduce((s, a) => s + a.total, 0);
    item.completas = item.porArea.reduce((s, a) => s + a.completas, 0);
    item.ultimoCambio = fechaHora_(item._actualizado);
    delete item._completas;
    delete item._actualizado;
    return item;
  });

  const shPdfs = hoja_(HOJAS.PDFS, COL_PDFS);
  const nPdfs = shPdfs.getLastRow() - 1;
  const pdfs = nPdfs > 0 ? shPdfs.getRange(2, 1, nPdfs, COL_PDFS.length).getValues().slice(-300).reverse().map(r => ({
    fecha: fechaHora_(r[0]), colegio: String(r[1]), ruta: String(r[2]), fechaSesion: aFecha_(r[3]), nombre: String(r[4]), id: String(r[5])
  })) : [];
  return { colegios, pdfs };
}

/**
 * Hoja de vida de un colegio para el administrador: perfil, avance por área/grado/tarea,
 * actas registradas (Reportes), cambios (Historial), PDF archivados y nota de seguimiento.
 */
function hojaDeVidaColegio_(d) {
  const colegio = colegioValido_(d.colegio);
  const mismo = v => String(v || '').trim().replace(/\s+/g, ' ').toLowerCase() === colegio.toLowerCase();
  const leer = (nombre, cols) => {
    const sh = hoja_(nombre, cols);
    const n = sh.getLastRow() - 1;
    return n > 0 ? sh.getRange(2, 1, n, cols.length).getValues() : [];
  };
  // Municipio desde la hoja Colegios (A N.° | B Colegio | C Municipio | D Activo)
  const shC = hoja_(HOJAS.COLEGIOS);
  const nC = shC.getLastRow() - 1;
  const filaC = nC > 0 ? shC.getRange(2, 1, nC, 4).getValues().find(r => mismo(r[1])) : null;

  const prog = obtenerProgreso_({ colegio });
  const reportes = leer(HOJAS.REPORTES, COL_REPORTES).filter(r => mismo(r[1])).map(r => ({
    registrado: fechaHora_(r[0]), fecha: aFecha_(r[2]), duracion: String(r[3] || ''), ruta: String(r[4] || ''),
    sesiones: String(r[5] || ''), areas: String(r[6] || ''), participantes: Number(r[7]) || 0,
    completas: String(r[8] || ''), sugerencia: String(r[10] || '')
  }));
  const historial = leer(HOJAS.HISTORIAL, COL_HISTORIAL).filter(r => mismo(r[1])).slice(-200).map(r => ({
    registrado: fechaHora_(r[0]), id: String(r[3]), tarea: String(r[4]), anterior: String(r[5]), nuevo: String(r[6]),
    sesion: String(r[7]), fecha: aFecha_(r[8]), area: String(r[9] || ''), grados: String(r[10] || '')
  }));
  const pdfs = leer(HOJAS.PDFS, COL_PDFS).filter(r => mismo(r[1])).reverse().map(r => ({
    fecha: fechaHora_(r[0]), fechaSesion: aFecha_(r[3]), nombre: String(r[4]), id: String(r[5])
  }));
  const seg = leer(HOJAS.SEGUIMIENTO, COL_SEGUIMIENTO).find(r => mismo(r[0]));
  return {
    colegio,
    municipio: filaC ? String(filaC[2] || '') : '',
    ruta: prog.ruta,
    gradosAnio: prog.gradosAnio,
    registros: prog.registros,
    reportes, historial, pdfs,
    seguimiento: seg ? String(seg[1] || '') : '',
    seguimientoActualizado: seg ? fechaHora_(seg[2]) : ''
  };
}

function guardarSeguimiento_(d) {
  const colegio = colegioValido_(d.colegio);
  const nota = limpiar_(d.nota, 2000);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = hoja_(HOJAS.SEGUIMIENTO, COL_SEGUIMIENTO);
    const n = sh.getLastRow() - 1;
    const filas = n > 0 ? sh.getRange(2, 1, n, COL_SEGUIMIENTO.length).getValues() : [];
    const idx = filas.findIndex(r => String(r[0]).toLowerCase() === colegio.toLowerCase());
    const fila = [colegio, nota, new Date()];
    if (idx >= 0) sh.getRange(idx + 2, 1, 1, fila.length).setValues([fila]);
    else sh.appendRow(fila);
    return { guardado: true };
  } finally {
    lock.releaseLock();
  }
}

function reiniciarProgresoColegio_(d) {
  const colegio = colegioValido_(d.colegio);
  if (String(d.confirmacion || '').trim() !== colegio) {
    throw publico_('El nombre del colegio no coincide. No se modificó ningún dato.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    PropertiesService.getScriptProperties().setProperty(
      resetPropertyKey_(colegio),
      new Date().toISOString() + ':' + Utilities.getUuid()
    );
    const progreso = borrarFilasColegio_(HOJAS.PROGRESO, COL_PROGRESO, 2, colegio);
    const historial = borrarFilasColegio_(HOJAS.HISTORIAL, COL_HISTORIAL, 2, colegio);
    const reportes = borrarFilasColegio_(HOJAS.REPORTES, COL_REPORTES, 2, colegio);
    const seguimiento = borrarFilasColegio_(HOJAS.SEGUIMIENTO, COL_SEGUIMIENTO, 1, colegio);
    borrarFilasColegio_(HOJAS.PERFIL, COL_PERFIL, 1, colegio);
    return { colegio, progreso, historial, reportes, seguimiento, pdfsConservados: true };
  } finally {
    lock.releaseLock();
  }
}

function borrarFilasColegio_(nombreHoja, encabezados, columnaColegio, colegio) {
  const sh = hoja_(nombreHoja, encabezados);
  const ultimaFila = sh.getLastRow();
  if (ultimaFila < 2) return 0;
  const objetivo = String(colegio).trim().replace(/\s+/g, ' ').toLowerCase();
  const valores = sh.getRange(2, columnaColegio, ultimaFila - 1, 1).getValues();
  const filas = [];
  for (let i = valores.length - 1; i >= 0; i--) {
    if (String(valores[i][0] || '').trim().replace(/\s+/g, ' ').toLowerCase() === objetivo) filas.push(i + 2);
  }
  const eliminadas = filas.length;
  for (let i = 0; i < filas.length;) {
    const fin = filas[i];
    let inicio = fin;
    i++;
    while (i < filas.length && filas[i] === inicio - 1) {
      inicio = filas[i];
      i++;
    }
    sh.deleteRows(inicio, fin - inicio + 1);
  }
  return eliminadas;
}

function descargarPdf_(d) {
  const id = String(d.id || '');
  const sh = hoja_(HOJAS.PDFS, COL_PDFS);
  const n = sh.getLastRow() - 1;
  const ids = n > 0 ? sh.getRange(2, 6, n, 1).getValues().map(r => String(r[0])) : [];
  if (!id || ids.indexOf(id) < 0) throw publico_('El PDF no existe en el archivo administrativo.');
  const archivo = Drive.Files.get(id, { fields: 'id,name,mimeType,trashed' });
  if (archivo.trashed || archivo.mimeType !== 'application/pdf') throw publico_('El PDF archivado no está disponible.');
  const respuesta = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media', {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  if (respuesta.getResponseCode() !== 200) throw publico_('No fue posible descargar el PDF archivado.');
  return {
    nombre: archivo.name,
    base64: Utilities.base64Encode(respuesta.getBlob().getBytes())
  };
}

function fechaHora_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss");
  return String(v || '');
}

/* ======================= CONFIGURACIÓN INICIAL ======================= */
/**
 * Ejecute UNA vez desde el editor (botón ▶ Ejecutar con "configurar").
 * - Si el script NO está vinculado a la hoja, escriba el ID de la hoja en SPREADSHEET_ID.
 * - Inicializa claves aleatorias, la carpeta privada de PDF y la hoja para elegir claves propias.
 */
function configurar() {
  soloPropietario_();
  const props = PropertiesService.getScriptProperties();
  const SPREADSHEET_ID = ''; // ← opcional: pegue aquí el ID si el script es independiente
  if (SPREADSHEET_ID) props.setProperty('SPREADSHEET_ID', SPREADSHEET_ID);
  if (!props.getProperty('ACCESS_KEY')) props.setProperty('ACCESS_KEY', nuevaClave_());
  if (!props.getProperty('ADMIN_KEY')) props.setProperty('ADMIN_KEY', nuevaClave_());
  if (!props.getProperty('PROXY_SECRET')) props.setProperty('PROXY_SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!props.getProperty('PDF_FOLDER_ID')) {
    const carpeta = Drive.Files.create(
      { name: 'Anexo 1 - Reportes PDF privados', mimeType: 'application/vnd.google-apps.folder' },
      null,
      { fields: 'id' }
    );
    props.setProperty('PDF_FOLDER_ID', carpeta.id);
  }
  hoja_(HOJAS.PROGRESO, COL_PROGRESO); hoja_(HOJAS.HISTORIAL, COL_HISTORIAL); hoja_(HOJAS.REPORTES, COL_REPORTES);
  hoja_(HOJAS.PDFS, COL_PDFS); hoja_(HOJAS.SEGUIMIENTO, COL_SEGUIMIENTO); hoja_(HOJAS.PERFIL, COL_PERFIL);
  obtenerCatalogo_();   // crea las hojas "Tareas" y "Textos" con los textos actuales
  prepararHojaClaves_();
  console.log('Configuración completada. Use la hoja "Claves" para definir sus claves y el menú Anexo 1 para guardarlas de forma protegida.');
}
/** Cambia la clave (todos deberán ingresar la nueva). */
function rotarClave() {
  soloPropietario_();
  const k = nuevaClave_();
  PropertiesService.getScriptProperties().setProperty('ACCESS_KEY', k);
  CacheService.getScriptCache().remove('fallos:global');
  console.log('Nueva clave de acceso: ' + k);
}
function establecerClaveManual() {
  soloPropietario_();
  const ui = SpreadsheetApp.getUi();
  const respuesta = ui.prompt('Definir clave de acceso', 'Escriba una clave de al menos 12 caracteres. Todos los coaches deberán usarla.', ui.ButtonSet.OK_CANCEL);
  if (respuesta.getSelectedButton() !== ui.Button.OK) return;
  const clave = String(respuesta.getResponseText() || '').trim();
  if (clave.length < 12 || clave.length > 128) {
    ui.alert('La clave debe tener entre 12 y 128 caracteres.');
    return;
  }
  PropertiesService.getScriptProperties().setProperty('ACCESS_KEY', clave);
  CacheService.getScriptCache().remove('fallos:global');
  ui.alert('Clave actualizada. Comparta la nueva clave solo con los coaches autorizados.');
}
function prepararHojaClaves_() {
  const ss = libro_();
  let sh = ss.getSheetByName(HOJAS.CLAVES);
  if (!sh) {
    sh = ss.insertSheet(HOJAS.CLAVES);
    sh.getRange('A1:B3').setValues([
      ['Uso', 'Clave temporal para guardar'],
      ['Coach', ''],
      ['Administrador', '']
    ]);
    sh.getRange('A1:B1').setFontWeight('bold').setBackground('#010032').setFontColor('#ffffff');
    sh.setColumnWidth(1, 180);
    sh.setColumnWidth(2, 360);
    sh.getRange('A5:B7').merge();
    sh.getRange('A5').setValue('Escriba ambas claves en B2 y B3 y use Anexo 1 → Guardar claves desde esta hoja. Las celdas se vacían al guardarlas: las claves quedan en las propiedades privadas del script, no en la hoja.');
    sh.getRange('A5').setWrap(true).setVerticalAlignment('middle');
    sh.setRowHeight(5, 72);
  }
}
function crearHojaClavesMenu() {
  soloPropietario_();
  prepararHojaClaves_();
  SpreadsheetApp.getUi().alert('La hoja "Claves" ya está disponible. Escribe las claves temporales en B2 y B3 y usa "Guardar claves desde esta hoja".');
}
function guardarClavesDesdeHoja() {
  soloPropietario_();
  const sh = libro_().getSheetByName(HOJAS.CLAVES);
  if (!sh) throw new Error('No existe la hoja "Claves". Ejecute configurar() primero.');
  const coach = String(sh.getRange('B2').getValue() || '').trim();
  const admin = String(sh.getRange('B3').getValue() || '').trim();
  if (coach.length < 12 || coach.length > 128 || admin.length < 12 || admin.length > 128) {
    SpreadsheetApp.getUi().alert('Escriba dos claves de entre 12 y 128 caracteres en B2 y B3.');
    return;
  }
  if (coach === admin) {
    SpreadsheetApp.getUi().alert('Use claves distintas para Coach y Administrador.');
    return;
  }
  const props = PropertiesService.getScriptProperties();
  props.setProperties({ ACCESS_KEY: coach, ADMIN_KEY: admin });
  CacheService.getScriptCache().remove('fallos:global');
  sh.getRange('B2:B3').clearContent();
  SpreadsheetApp.getUi().alert('Claves guardadas en las propiedades privadas del script y borradas de la hoja.');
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

/**
 * Revisa que todo esté listo. Ejecútela desde el editor (▶ Ejecutar) o desde
 * el menú Anexo 1 › Verificar instalación. No muestra las claves.
 */
function verificarInstalacion() {
  soloPropietario_();
  const props = PropertiesService.getScriptProperties();
  const ss = libro_();
  const ok = v => (v ? '✅' : '❌');
  const lineas = [
    ok(ss) + ' Hoja de cálculo: ' + (ss ? ss.getName() : 'no encontrada'),
    ok(ss && ss.getSheetByName(HOJAS.COLEGIOS)) + ' Hoja "Colegios" (' + (ss && ss.getSheetByName(HOJAS.COLEGIOS) ? listarColegios_().length : 0) + ' colegios activos)',
    ok(props.getProperty('ACCESS_KEY')) + ' Clave de Coach configurada',
    ok(props.getProperty('ADMIN_KEY')) + ' Clave de Administrador configurada',
    ok(props.getProperty('PDF_FOLDER_ID')) + ' Carpeta privada de PDF en Drive',
    ok(props.getProperty('PROXY_SECRET')) + ' Secreto para Cloudflare (cópielo con el menú Anexo 1)',
    ok(ScriptApp.getService().isEnabled()) + ' Aplicación web implementada' +
      (ScriptApp.getService().isEnabled() ? ': ' + ScriptApp.getService().getUrl() : ' (Implementar › Nueva implementación)')
  ];
  const texto = lineas.join('\n');
  console.log(texto);
  try { SpreadsheetApp.getUi().alert('Estado de la instalación', texto, SpreadsheetApp.getUi().ButtonSet.OK); } catch (e) { /* ejecutado desde el editor */ }
  return texto;
}

/** Menú en la hoja (solo si el script está vinculado a ella). */
/** Crea las hojas "Tareas" y "Textos" con los textos actuales (si no existen o están vacías). */
function crearHojasTextos() {
  soloPropietario_();
  obtenerCatalogo_();
  try {
    SpreadsheetApp.getUi().alert('Listo',
      'En las hojas "Tareas" y "Textos" puede corregir títulos, descripciones y textos del acta.\n' +
      'No cambie la columna A (ID / Clave). Los cambios se ven la próxima vez que un coach entre al formulario.',
      SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (e) { /* desde el editor */ }
}

function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('Anexo 1')
      .addItem('Verificar instalación', 'verificarInstalacion')
      .addItem('Crear hojas de textos (Tareas y Textos)', 'crearHojasTextos')
      .addItem('Crear/mostrar hoja Claves', 'crearHojaClavesMenu')
      .addItem('Ver clave de acceso', 'mostrarClave')
      .addItem('Definir clave personalizada', 'establecerClaveManual')
      .addItem('Generar nueva clave', 'rotarClaveMenu')
      .addItem('Guardar claves desde esta hoja', 'guardarClavesDesdeHoja')
      .addItem('Ver clave administrativa', 'mostrarClaveAdministrador')
      .addSeparator()
      .addItem('Ver secreto para Cloudflare (PROXY_SECRET)', 'mostrarSecretoProxy')
      .addItem('Generar nuevo secreto para Cloudflare', 'rotarSecretoProxy')
      .addToUi();
  } catch (e) { /* script independiente: sin menú */ }
}
/** Secreto que se copia en el Worker de Cloudflare (variable PROXY_SECRET). */
function mostrarSecretoProxy() {
  soloPropietario_();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PROXY_SECRET')) props.setProperty('PROXY_SECRET', Utilities.getUuid() + Utilities.getUuid());
  SpreadsheetApp.getUi().alert('Secreto para Cloudflare',
    'Cópielo en el Worker › Settings › Variables and Secrets › PROXY_SECRET (tipo Secret):\n\n' + props.getProperty('PROXY_SECRET'),
    SpreadsheetApp.getUi().ButtonSet.OK);
}
function rotarSecretoProxy() {
  soloPropietario_();
  const ui = SpreadsheetApp.getUi();
  if (ui.alert('¿Generar un nuevo secreto?', 'La aplicación dejará de funcionar hasta que pegue el nuevo valor en Cloudflare.', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  PropertiesService.getScriptProperties().setProperty('PROXY_SECRET', Utilities.getUuid() + Utilities.getUuid());
  mostrarSecretoProxy();
}
function mostrarClaveAdministrador() {
  soloPropietario_();
  const k = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY') || '(sin configurar: ejecute configurar)';
  SpreadsheetApp.getUi().alert('Clave administrativa', k, SpreadsheetApp.getUi().ButtonSet.OK);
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

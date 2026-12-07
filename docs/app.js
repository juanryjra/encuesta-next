/* =====================================================================
   CONFIGURACIÓN — equivale a la hoja "Listas" del Excel
   ===================================================================== */
const CONFIG = {
  /* La URL del API se define en config.js (no se edita aquí). */
  apiUrl: (window.APP_CONFIG && String(window.APP_CONFIG.apiUrl || "").trim()) || "",
  rutas: ["Tiene mallas propias", "No tiene mallas propias"],
  rutaConMallas: "Tiene mallas propias",
  duraciones: [30,45,60,75,90,105,120,135,150,165,180,210,240,300,360,420,480], // minutos
  areas: ["Lenguaje", "Matemáticas", "Ciencias Naturales", "Ciencias Sociales"],
  grados: ["1°","2°","3°","4°","5°","6°","7°","8°","9°","10°","11°"],
  maxDocentes: 40,
  cargos: ["Rector", "Coordinación", "Líder de área", "Docente"],
  areasRegistro: ["Lenguaje", "Matemáticas", "Ciencias Naturales", "Ciencias Sociales", "Directivo / Todas las áreas"],
  sesiones: [
    { titulo: "Sesión 1:\nReferentes y contenidos programáticos", insumo: "Propuestas de acción\n(Informes parciales)" },
    { titulo: "Sesión 2:\nObjetivos, evidencias e instrumentos",   insumo: "Propuestas de acción\n(Informes parciales)" },
    { titulo: "Sesión 3:\nEstrategias y ruta curricular adaptativa", insumo: "Informe de cierre\nImprove" }
  ],
  continuidad: { titulo: "Continuidad", insumo: "Tareas pendientes\nde sesiones anteriores" },
  /* Los ID (c1…c6, s1…s5) enlazan cada tarea con la hoja "Progreso". No los cambie. */
  tareas: {
    con: [
      { id:"c1", sesion:0, t:"Tarea 1. Revisar referentes curriculares:", d:"Contrastar los estándares del plan y mallas institucionales con los de la malla tipo Compartir según grado y periodo; ajustar el plan institucional cuando se identifiquen incongruencias." },
      { id:"c2", sesion:0, t:"• Tarea 2. Mantener eje temático y completar contenidos programáticos:", d:"Conservar el eje temático como organizador principal y agregar o completar la columna de Contenidos programáticos (temas, conceptos, habilidades y procedimientos) guiándose por la distribución por módulos en Compartir Conocimientos e integrando las evidencias priorizadas en las propuestas de acción de Improve." },
      { id:"c3", sesion:1, t:"Tarea 3. Seleccionar objetivos de aprendizaje:", d:"Trasladar desde la malla Compartir los objetivos medibles que correspondan al grado, aprendizajes nucleares, contenidos, adaptándolos únicamente cuando el contexto institucional lo requiera." },
      { id:"c4", sesion:1, t:"• Tarea 4. Seleccionar evidencias de aprendizaje:", d:"Seleccionar de la malla Compartir las evidencias (lo que demuestra el estudiante) diferenciándolas del producto o actividad (el medio), tomando en cuenta las afirmaciones señaladas en las propuestas de acción Improve." },
      { id:"c5", sesion:1, t:"• Tarea 5. Organizar la evaluación:", d:"Clasificar los tres momentos evaluativos en la malla: Diagnóstica (saberes previos y prueba inicial Pleno), Formativa (actividades del libro, talleres Pleno, autoevaluación y coevaluación) y Sumativa (prueba de periodo, proyecto, exposición, quiz en Pleno, etc)." },
      { id:"c6", sesion:2, t:"(Tarea 6):", d:"Revisar que las metodologías y estrategias didácticas están alienadas al proyecto institucional estrategias activas por periodo (ej. lectura guiada, resolución de problemas, indagación, estudio de casos), y/o revisar y adaptar las consideraciones meso curriculares (metodologías de área) de las fichas curriculares (pastillas) – Resultados IMPROVE y adaptar las metodologías necesarias." }
    ],
    sin: [
      { id:"s1", sesion:0, t:"Tarea 1. Reconocimiento de estructura Compartir:", d:"Explorar la organización de estándares, DBA y ejes temáticos en las mallas tipo Compartir." },
      { id:"s2", sesion:0, t:"Tarea 2. Verificación y adición de contenidos programáticos:", d:"Cruzar la secuencia temática de Compartir con las propuestas de acción de los informes Improve. Los docentes verifican la cobertura de aprendizajes y añaden contenidos programáticos específicos (conceptos o habilidades base) necesarios para superar las brechas detectadas" },
      { id:"s3", sesion:1, t:"Tarea 3. Análisis de evidencias sugeridas:", d:"Revisar las evidencias propuestas en la malla tipo Compartir distinguiendo el desempeño observable frente al producto esperado." },
      { id:"s4", sesion:1, t:"Tarea 4. Construcción y adición de instrumentos para evidencias:", d:"Con base en los resultados Improve, los docentes diseñan y añaden instrumentos concretos para recoger evidencias (rúbricas analíticas, listas de cotejo, guías de observación, portafolios o reactivos en Pleno) articulados con los momentos diagnóstico, formativo y sumativo." },
      { id:"s5", sesion:2, t:"Tarea 5.", d:"Seleccionar de la malla tipo Compartir las 2 o 3 estrategias didácticas clave que respaldarán el plan de intervención anual, teniendo en cuenta el PEI." }
    ]
  },
  sugerencia: [
    "Ajustes a partir de Ruta Curricular Adaptativa – Informe longitudinal (entregado por Improve): ",
    "Analizar los aprendizajes del informe de cierre Improve, que indican hasta dónde llegó el aprendizaje y qué conviene hacer con cada uno para el siguiente año:",
    "• RECUPERAR: Aprendizajes de menor o media complejidad que no alcanzaron el nivel esperado; se integran como nivelación o prerrequisitos.",
    "• CONSOLIDAR: Aprendizajes en proceso de afianzamiento; requieren refuerzo sistemático y seguimiento formativo continuo.",
    "• ACELERAR: Aprendizajes de mayor complejidad ya dominados; permiten avanzar hacia retos de profundización."
  ],
  anotacionTitulo: "Anotación: ",
  anotacion: "En la sesión, el coach guio a los docentes en la construcción y/o revisión curricular, se recomienda a las directivas, coordinación académica y/o lideres de área verificar, validar y aprobar que los cambios realizados estén plenamente alineados con su Plan de estudios y su Proyecto Educativo Institucional (PEI). ",
  pdfLib: "vendor/html2pdf.bundle.min.js", /* html2pdf.js 0.10.1 alojado en el repositorio (sin CDN externo) */
  get logo(){ return document.querySelector(".brand img").src; }
};
const DRAFT_KEY = "anexo1_borrador_v2";
const LOCAL_PROGRESS_KEY = "anexo1_progreso_local_v2";
const SESSION_KEY = "anexo1_clave";
const SESSION_ADMIN_KEY = "anexo1_clave_admin";

/* =====================================================================
   UTILIDADES
   ===================================================================== */
const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, text) => { const n = document.createElement(tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const durLabel = m => m < 60 ? `${m} min` : `${Math.floor(m/60)}h ${String(m%60).padStart(2,"0")}m (${m} min)`;
const fmtDate = iso => { if (!iso) return ""; const [y,m,d] = String(iso).slice(0,10).split("-"); return d ? `${d}/${m}/${y}` : String(iso); };
const norm = s => String(s || "").trim().replace(/\s+/g, " ");
const store = {
  get(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} }
};
function toast(msg, ms = 3200){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), ms); }

/* =====================================================================
   CONEXIÓN (API / local)
   ===================================================================== */
const API = (() => {
  /* Solo se aceptan dos destinos: la URL /exec de Apps Script o el proxy "/api" del mismo dominio. */
  const apiValida = u => u === "/api" || /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u);
  const mode = apiValida(CONFIG.apiUrl) ? "remote" : "local";
  if (CONFIG.apiUrl && mode === "local") console.warn("config.js: apiUrl no es una URL /exec válida de Apps Script.");
  let offline = mode === "local";
  const getKey = () => { try{ return sessionStorage.getItem(SESSION_KEY) || ""; }catch(e){ return ""; } };
  const setKey = k => { try{ k ? sessionStorage.setItem(SESSION_KEY, k) : sessionStorage.removeItem(SESSION_KEY); }catch(e){} };
  function askKey(msg){
    return new Promise(resolve => {
      const m = $("#keyModal"), inp = $("#keyInput"); $("#keyErr").textContent = msg || ""; inp.value = "";
      m.classList.add("show"); setTimeout(() => inp.focus(), 50);
      const done = v => { m.classList.remove("show"); $("#keyOk").onclick = $("#keyCancel").onclick = inp.onkeydown = null; resolve(v); };
      $("#keyOk").onclick = () => done(inp.value.trim());
      inp.onkeydown = e => { if (e.key === "Enter") done(inp.value.trim()); };
      $("#keyCancel").onclick = () => done(null);
    });
  }
  async function raw(action, key, data){
    const r = await fetch(CONFIG.apiUrl, { method:"POST", redirect:"follow", credentials:"omit",
      headers:{ "Content-Type":"text/plain;charset=utf-8" }, body: JSON.stringify({ action, key, data }) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }
  /* Sin modo "sin conexión": siempre se exige la clave de Coach. Cancelar vuelve al inicio. */
  const cancelado = () => { if (typeof returnToPortal === "function") returnToPortal(); return Object.assign(new Error("Ingrese la clave de Coach para continuar."), { cancel:true }); };
  async function call(action, data){
    if (offline) return local(action, data);       // solo si config.js no tiene la URL del API (pruebas locales)
    let key = getKey();
    if (!key){ key = await askKey(); if (!key) throw cancelado(); setKey(key); }
    let res;
    try{ res = await raw(action, key, data); }
    catch(e){ throw new Error("No fue posible conectar con la hoja de colegios. Revise su conexión a internet e intente de nuevo."); }
    if (res && res.error === "AUTH"){
      setKey("");
      const k = await askKey("Clave incorrecta. Intente de nuevo.");
      if (!k) throw cancelado();
      setKey(k); return call(action, data);
    }
    if (res && res.error === "LOCKED") throw new Error("Demasiados intentos fallidos. Espere unos minutos.");
    if (res && res.code === "RESET_REQUIRED") throw new Error("RESET_REQUIRED");
    if (!res || res.error) throw new Error(res && res.error ? res.error : "Respuesta inválida del servidor");
    return res.data;
  }
  async function callAdmin(action, data, key){
    if (mode === "local") throw new Error("La vista administrativa requiere conexión con Apps Script.");
    let res;
    try{ res = await raw(action, key, data); }
    catch(e){ throw new Error("No fue posible conectar con la hoja de colegios."); }
    if (res && res.error === "ADMIN_AUTH") throw new Error("Clave administrativa incorrecta.");
    if (res && res.error === "LOCKED") throw new Error("Demasiados intentos fallidos. Espere unos minutos.");
    if (!res || res.error) throw new Error(res && res.error ? res.error : "Respuesta inválida del servidor");
    return res.data;
  }
  /* --- modo local: progreso en este dispositivo --- */
  function local(action, data){
    const all = store.get(LOCAL_PROGRESS_KEY) || {};
    const vacio = () => ({ ruta:"", gradosAnio:[], registros:[] });
    if (action === "colegios") return Object.values(all).map(x => x.nombre).sort((a,b) => a.localeCompare(b, "es"));
    if (action === "progreso"){ const d = all[norm(data.colegio).toLowerCase()]?.data; return d && Array.isArray(d.registros) ? d : vacio(); }
    if (action === "guardar"){
      const k = norm(data.colegio).toLowerCase();
      const cur = all[k]?.data && Array.isArray(all[k].data.registros) ? all[k].data : vacio();
      data.tareas.forEach(t => data.trabajo.forEach(({ area, grados }) => grados.forEach(grado => {
        const prev = cur.registros.find(r => r.id === t.id && r.area === area && r.grado === grado);
        if (prev && prev.estado === "Completo") return;             // las completas no se modifican
        const reg = { area, grado, id:t.id, estado:t.estado, sesion:t.sesion, fecha:data.fecha };
        if (prev) Object.assign(prev, reg); else cur.registros.push(reg);
      })));
      cur.ruta = data.ruta;
      if (data.gradosAnio.length) cur.gradosAnio = data.gradosAnio;
      all[k] = { nombre: norm(data.colegio), data: cur };
      store.set(LOCAL_PROGRESS_KEY, all);
      return cur;
    }
  }
  function paintConn(){
    const d = $("#connDot"), t = $("#connTxt");
    d.className = "dot " + (offline ? "local" : "on");
    t.textContent = offline ? "Sin conexión · progreso guardado en este dispositivo" : "Conectado a la hoja de colegios";
  }
  return { call, callAdmin, clearKey: () => setKey(""), mode: () => (offline ? "local" : mode), paintConn, isOnline: () => !offline };
})();

/* =====================================================================
   ESTADO
   ===================================================================== */
const blank = () => ({
  colegio:"", coach:"", directivo:"", ruta:"", fecha:"", duracion:"", resetAt:"",
  gradosAnio: [],        // grados a intervenir en el año escolar (perfil del colegio)
  gradosAnioFijo: false, // true cuando el colegio ya tiene grados configurados (no se cambian en el acta)
  comboGuardado: "",
  areas: CONFIG.areas.map(() => ({ sel:false, grados:[], docentes:"" })),
  participantes: [],
  sesiones: [false, false, false],
  cont: [],              // sesiones de continuidad: [{tareas:[{id, from}]}]
  owner: {},             // id tarea -> índice de sesión donde se trabaja (0-2 base, 3+ continuidad)
  tareas: {},            // id -> {hecha, estado}  (lo marcado en ESTA sesión)
  registros: [],         // progreso del colegio: [{area, grado, id, estado, sesion, fecha}]
  sugerencia:false,
  firmaCoachNombre:"", firmaCoachCargo:"Coach Académico", firmaCoachAuto:true,
  firmas: { coach:[] }   // trazos de firma: coach y p0, p1… (participantes)
});
let S = Object.assign(blank(), store.get(DRAFT_KEY) || {});
if (!Array.isArray(S.registros)) S.registros = [];
if (!Array.isArray(S.gradosAnio)) S.gradosAnio = [];
let saveTimer;
function save(){ clearTimeout(saveTimer); saveTimer = setTimeout(() => store.set(DRAFT_KEY, S), 250); }

const ordenGrados = lista => CONFIG.grados.filter(g => lista.includes(g));
const rutaKey = () => !S.ruta ? null : (S.ruta === CONFIG.rutaConMallas ? "con" : "sin");
const tareasRuta = () => rutaKey() ? CONFIG.tareas[rutaKey()] : [];
const todasTareas = [...CONFIG.tareas.con, ...CONFIG.tareas.sin];
/* Nombres cortos de las tareas (iguales a los de la hoja "Progreso") */
const NOMBRES_TAREA = {
  c1:"Tarea 1. Revisar referentes curriculares", c2:"Tarea 2. Mantener eje temático y completar contenidos programáticos",
  c3:"Tarea 3. Seleccionar objetivos de aprendizaje", c4:"Tarea 4. Seleccionar evidencias de aprendizaje",
  c5:"Tarea 5. Organizar la evaluación", c6:"Tarea 6. Metodologías y estrategias didácticas",
  s1:"Tarea 1. Reconocimiento de estructura Compartir", s2:"Tarea 2. Verificación y adición de contenidos programáticos",
  s3:"Tarea 3. Análisis de evidencias sugeridas", s4:"Tarea 4. Construcción y adición de instrumentos para evidencias",
  s5:"Tarea 5. Estrategias didácticas clave"
};
const nombreTarea = id => NOMBRES_TAREA[id] || (todasTareas.find(t => t.id === id)?.t || id).replace(/^•\s*/, "").replace(/:$/, "");
const tState = id => (S.tareas[id] ||= { hecha:false, estado:"" });
const ownerOf = t => S.owner[t.id] ?? t.sesion;
const sessionActive = i => i < 3 ? !!S.sesiones[i] : !!S.cont[i - 3];
const sessionName = i => i < 3 ? `Sesión ${i + 1}` : `Sesión ${i + 1} · Continuidad`;

/* ---- Progreso por área + grado ---- */
let REG = {};
function setRegistros(list){
  S.registros = Array.isArray(list) ? list : [];
  REG = {}; S.registros.forEach(r => { REG[`${r.area}|${r.grado}|${r.id}`] = r; });
}
setRegistros(S.registros);
/** Áreas y grados trabajados en esta sesión: [{area, grado}] */
const combos = () => CONFIG.areas.flatMap((area, i) => S.areas[i].sel ? ordenGrados(S.areas[i].grados).map(grado => ({ area, grado })) : []);
const regDe = (id, c) => REG[`${c.area}|${c.grado}|${id}`];
const combosCon = (id, estado) => combos().filter(c => regDe(id, c)?.estado === estado);
/** Bloqueada solo si ya está completa para TODAS las áreas y grados de esta sesión. */
const isLocked = t => { const cs = combos(); return cs.length > 0 && cs.every(c => regDe(t.id, c)?.estado === "Completo"); };
const isComplete = t => isLocked(t) || (tState(t.id).hecha && tState(t.id).estado === "Completo");
/** "Matemáticas (1°, 2°); Ciencias Sociales (6°)" */
function fmtCombos(list){
  const por = {}; list.forEach(c => (por[c.area] ||= []).push(c.grado));
  return Object.keys(por).map(a => `${a} (${ordenGrados(por[a]).join(", ")})`).join("; ");
}
const comboSig = () => JSON.stringify(combos());
/** Después de guardar, si se cambian las áreas o grados, las marcas de la parte 2 empiezan de cero
    (lo ya guardado queda en el historial y bloquea lo que corresponda). */
function onCombosChange(){
  if (S.comboGuardado && S.comboGuardado !== comboSig()){
    S.tareas = {}; S.cont = []; S.owner = {}; S.sugerencia = false; S.comboGuardado = "";
    toast("Nuevas áreas o grados: marque las tareas que se trabajan con este grupo.");
  }
}
const ultimaFecha = (id, list) => list.map(c => regDe(id, c)?.fecha || "").sort().pop() || "";

/* =====================================================================
   ENCABEZADO
   ===================================================================== */
CONFIG.rutas.forEach(r => $("#ruta").append(new Option(r, r)));
CONFIG.duraciones.forEach(m => $("#duracion").append(new Option(durLabel(m), m)));

function bindFields(){
  document.querySelectorAll("[data-k]").forEach(inp => {
    const k = inp.dataset.k;
    inp.value = S[k] ?? "";
    const ev = inp.tagName === "SELECT" || inp.type === "date" ? "change" : "input";
    inp.addEventListener(ev, () => {
      S[k] = inp.value;
      if (k === "firmaCoachNombre") S.firmaCoachAuto = inp.value === "";
      if (k === "coach" && S.firmaCoachAuto){ S.firmaCoachNombre = inp.value; $("#firmaCoachNombre").value = inp.value; }
      if (k === "ruta") onRutaChange();
      refresh(); save();
    });
  });
}
function onRutaChange(){
  // al cambiar de ruta se reinicia la parte 2 (las tareas son distintas)
  S.cont = []; S.owner = {}; S.tareas = {}; S.sugerencia = false;
  renderSessions();
}

/* ---- Colegio ---- */
async function renderColegio(){
  const box = $("#colegioBox"); box.innerHTML = "";
  let list = [];
  try{ list = await API.call("colegios"); }catch(e){ toast(e.message); if (e.cancel) return; }
  if (API.isOnline()){ await cargarCatalogo(false); renderSessions(); refresh(); }
  API.paintConn();
  let ctrl;
  if (API.isOnline()){
    ctrl = el("select", { id:"colegio", style:"width:100%" });
    ctrl.append(new Option("Seleccione el colegio…", ""));
    list.forEach(c => ctrl.append(new Option(c, c)));
    if (S.colegio && !list.includes(S.colegio)) ctrl.append(new Option(S.colegio + " (no está en la lista)", S.colegio));
    ctrl.value = S.colegio;
    ctrl.addEventListener("change", () => changeColegio(ctrl.value));
  } else {
    ctrl = el("input", { type:"text", id:"colegio", list:"colegiosList", autocomplete:"off", placeholder:"Escriba o elija el colegio" });
    const dl = el("datalist", { id:"colegiosList" }); list.forEach(c => dl.append(new Option(c, c)));
    ctrl.value = S.colegio;
    ctrl.addEventListener("change", () => changeColegio(norm(ctrl.value)));
    box.append(dl);
  }
  box.prepend(ctrl);
  if (S.colegio) loadProgreso(false);
}
async function changeColegio(name){
  if (name === S.colegio) return;
  S.colegio = name;
  // el progreso pertenece al colegio: se reinicia la parte 2 y se cargan su perfil e historial
  Object.assign(S, { ruta:"", gradosAnio:[], gradosAnioFijo:false, cont:[], owner:{}, tareas:{}, sesiones:[false,false,false], sugerencia:false, resetAt:"", comboGuardado:"" });
  $("#ruta").value = "";
  setRegistros([]);
  save(); await loadProgreso(true);
}
async function loadProgreso(adoptarPerfil){
  if (!S.colegio){ setRegistros([]); S.resetAt = ""; renderAll(); return; }
  try{
    const p = await API.call("progreso", { colegio:S.colegio });
    const resetAt = String(p.resetAt || "");
    // Solo es un reinicio si esta acta ya tenía una marca anterior y cambió.
    // (Antes también se borraba el acta al elegir un colegio reiniciado alguna vez.)
    if (resetAt && S.resetAt && String(S.resetAt) !== resetAt){
      const { colegio, coach, directivo, fecha, duracion, firmaCoachNombre, firmaCoachCargo, participantes, areas } = S;
      // se borra el avance de la parte 2, pero se conservan los datos que el coach ya escribió
      Object.assign(S, { ruta:"", gradosAnio:[], gradosAnioFijo:false, cont:[], owner:{}, tareas:{}, sesiones:[false,false,false], sugerencia:false, comboGuardado:"" },
        { colegio, coach, directivo, fecha, duracion, firmaCoachNombre, firmaCoachCargo, participantes, areas });
      $("#ruta").value = "";
      toast("El progreso de este colegio fue reiniciado por el administrador.");
    }
    S.resetAt = resetAt;
    setRegistros(p.registros);
    // La primera vez el coach llena ruta y grados; después se cargan solos desde la hoja "Perfil".
    if ((adoptarPerfil || !S.ruta) && p.ruta && !S.ruta){ S.ruta = p.ruta; $("#ruta").value = p.ruta; }
    // Los grados del año, una vez configurados para el colegio, quedan fijos en las siguientes actas.
    if (Array.isArray(p.gradosAnio) && p.gradosAnio.length){ setGradosAnio(p.gradosAnio); S.gradosAnioFijo = true; }
    else S.gradosAnioFijo = false;
  }catch(e){ toast(e.message); }
  save(); renderAll();
}

/* ---- Historial del colegio (por fecha, área y grados) ---- */
function historialAgrupado(){
  const grupos = {};
  S.registros.forEach(r => {
    const k = [r.fecha, r.area, r.id, r.estado].join("|");
    (grupos[k] ||= { fecha:r.fecha, area:r.area, id:r.id, estado:r.estado, sesion:r.sesion, grados:[] }).grados.push(r.grado);
  });
  return Object.values(grupos).map(g => ({ ...g, grados: ordenGrados(g.grados) }))
    .sort((a, b) => (a.fecha || "").localeCompare(b.fecha || "") || CONFIG.areas.indexOf(a.area) - CONFIG.areas.indexOf(b.area) || a.id.localeCompare(b.id));
}
const estadoTxt = e => e === "Completo" ? "Completada" : e === "Incompleto" ? "Incompleta" : "Pendiente";
function avancePorArea(){
  const ids = tareasRuta().map(t => t.id);
  return CONFIG.areas.map(area => {
    const total = S.gradosAnio.length * ids.length;
    let completas = 0;
    S.gradosAnio.forEach(g => ids.forEach(id => { if (REG[`${area}|${g}|${id}`]?.estado === "Completo") completas++; }));
    return { area, completas, total };
  });
}
function renderHistory(){
  const box = $("#history");
  if (!S.colegio || !S.registros.length){ box.hidden = true; box.innerHTML = ""; return; }
  box.hidden = false;
  const avance = rutaKey() && S.gradosAnio.length ? avancePorArea() : [];
  const chips = avance.map(a => `<span class="area-chip ${a.total && a.completas === a.total ? "ok" : ""}">${esc(a.area)} <b>${a.completas}/${a.total}</b></span>`).join("");
  const lista = historialAgrupado().reverse();
  const MAX = 12;
  box.innerHTML = `<div class="history-head"><strong>Historial del colegio · ${esc(S.colegio)}</strong>
      <span class="hint">Tareas ya aplicadas por área y grado. Una tarea completa en un área o grado sigue disponible para los demás.</span></div>
    ${chips ? `<div class="area-chips">${chips}</div>` : ""}`;
  const ul = el("ul");
  lista.slice(0, MAX).forEach(g => {
    const cls = g.estado === "Completo" ? "ok" : "warn";
    const li = el("li");
    li.innerHTML = `<span class="ico ${cls}">${g.estado === "Completo" ? "✔" : "!"}</span><div><b>${esc(nombreTarea(g.id))}</b>
      <span class="when">${esc(fmtDate(g.fecha) || "Sin fecha")} · ${esc(g.area || "Registro anterior sin área")}${g.grados.length && g.grados[0] ? " · " + esc(g.grados.join(", ")) : ""} · ${estadoTxt(g.estado)}</span></div>`;
    ul.append(li);
  });
  box.append(ul);
  if (lista.length > MAX) box.append(el("p", { class:"hint" }, `Y ${lista.length - MAX} registro(s) más. El historial completo aparece en el PDF.`));
}

/* =====================================================================
   1. ÁREAS Y PARTICIPANTES
   ===================================================================== */
function setGradosAnio(list){
  S.gradosAnio = ordenGrados(list);
  // los grados de cada área solo pueden ser grados del año
  S.areas.forEach(a => { a.grados = a.grados.filter(g => S.gradosAnio.includes(g)); });
}
function renderGradosAnio(){
  const box = $("#gradosAnio"); box.innerHTML = "";
  const fijo = !!S.gradosAnioFijo;
  box.classList.toggle("fijo", fijo);
  $("#gradosAnioHint").innerHTML = fijo
    ? `🔒 <b>Configurado para ${esc(S.colegio)}.</b> No se puede cambiar en las actas; si hay un error, el administrador lo corrige en la hoja «Perfil».`
    : S.colegio ? "Seleccione del 1° al 11° los grados que se intervienen este año. <b>Al guardar el acta quedan fijos para este colegio.</b>"
                : "Seleccione primero el colegio.";
  CONFIG.grados.forEach(g => {
    const w = el("label", { class:"grade" });
    const c = el("input", { type:"checkbox", "aria-label":`Grado ${g} a intervenir en el año` }); c.checked = S.gradosAnio.includes(g); c.disabled = fijo;
    c.addEventListener("change", () => {
      setGradosAnio(c.checked ? [...S.gradosAnio, g] : S.gradosAnio.filter(x => x !== g));
      onCombosChange(); renderAreas(); renderSessions(); refresh(); save();
    });
    w.append(c, el("span", {}, g)); box.append(w);
  });
}
function renderAreas(){
  const box = $("#areas"); box.innerHTML = "";
  CONFIG.areas.forEach((name, i) => {
    const a = S.areas[i];
    const row = el("div", { class:"area" + (a.sel ? " on" : ""), "data-area":i });
    const chk = el("input", { type:"checkbox", class:"chk", id:`area${i}`, "aria-label":`Seleccionar ${name}` }); chk.checked = a.sel;
    const lbl = el("label", { for:`area${i}`, class:"name" }, name);
    const gr = el("div", { class:"grades" });
    if (!S.gradosAnio.length) gr.append(el("span", { class:"hint" }, "Seleccione primero los grados del año en el encabezado."));
    S.gradosAnio.forEach(g => {
      const w = el("label", { class:"grade" });
      const c = el("input", { type:"checkbox", "aria-label":`${name} grado ${g}` }); c.checked = a.grados.includes(g); c.disabled = !a.sel;
      c.addEventListener("change", () => { a.grados = c.checked ? [...a.grados, g] : a.grados.filter(x => x !== g); onCombosChange(); renderSessions(); refresh(); save(); });
      w.append(c, el("span", {}, g)); gr.append(w);
    });
    const dw = el("div", { class:"docentes" });
    const sel = el("select", { "aria-label":`N.° Docentes ${name}` }); sel.append(new Option("N.°", ""));
    for (let n = 1; n <= CONFIG.maxDocentes; n++) sel.append(new Option(n, n));
    sel.value = a.docentes; sel.disabled = !a.sel;
    sel.addEventListener("change", () => { a.docentes = sel.value; refresh(); save(); });
    dw.append(sel);
    chk.addEventListener("change", () => { a.sel = chk.checked; onCombosChange(); renderAreas(); renderSessions(); refresh(); save(); });
    row.append(chk, lbl, gr, dw); box.append(row);
  });
}
const totalParticipantes = () => S.areas.reduce((s, a) => s + (a.sel && a.docentes ? +a.docentes : 0), 0);

function renderRoster(){
  const n = Math.min(totalParticipantes(), CONFIG.maxDocentes);
  const box = $("#roster");
  const areasSugeridas = [];
  S.areas.forEach((area, i) => {
    const cantidad = area.sel ? Math.min(Number(area.docentes) || 0, CONFIG.maxDocentes) : 0;
    for (let j = 0; j < cantidad && areasSugeridas.length < n; j++) areasSugeridas.push(CONFIG.areas[i]);
  });
  const rosterKey = JSON.stringify([n, areasSugeridas]);
  if (box._key === rosterKey) return;      // evita redibujar mientras se escribe
  box._key = rosterKey; box.innerHTML = "";
  if (!n){ box.append(el("div", { class:"empty" }, "Las filas se habilitan al seleccionar áreas y su N.° de docentes.")); return; }
  while (S.participantes.length < n) S.participantes.push({ nombre:"", cargo:"", area:"", areaAuto:false });
  const t = el("table", { class:"roster" });
  t.innerHTML = "<thead><tr><th>N.°</th><th>Nombre del participante</th><th style='width:22%'>Cargo</th><th style='width:27%'>Área / asignatura</th></tr></thead>";
  const tb = el("tbody");
  let autoAreaChanged = false;
  for (let i = 0; i < n; i++){
    const p = S.participantes[i];
    const P = () => (S.participantes[i] ||= { nombre:"", cargo:"", area:"", areaAuto:false });
    const areaSugerida = areasSugeridas[i] || "";
    if (p.areaAuto || (!p.area && areaSugerida)){
      if (p.area !== areaSugerida || p.areaAuto !== !!areaSugerida) autoAreaChanged = true;
      p.area = areaSugerida; p.areaAuto = !!areaSugerida;
    }
    const tr = el("tr"); tr.append(el("td", {}, i + 1));
    const tdN = el("td"); const inN = el("input", { type:"text", autocomplete:"off", placeholder:"Nombre completo", "aria-label":`Nombre participante ${i + 1}` }); inN.value = p.nombre;
    inN.addEventListener("input", () => { P().nombre = inN.value; syncPartSig(i); save(); }); tdN.append(inN);
    const mk = (opts, key, ph) => { const td = el("td"); const s = el("select", { "aria-label":`${ph} participante ${i + 1}` }); s.append(new Option(ph, "")); opts.forEach(o => s.append(new Option(o, o))); s.value = p[key]; s.addEventListener("change", () => { P()[key] = s.value; if (key === "area") P().areaAuto = false; syncPartSig(i); save(); }); td.append(s); return td; };
    tr.append(tdN, mk(CONFIG.cargos, "cargo", "Cargo"), mk(CONFIG.areasRegistro, "area", "Área / asignatura"));
    tb.append(tr);
  }
  t.append(tb); box.append(t);
  if (autoAreaChanged) save();
  if (totalParticipantes() > CONFIG.maxDocentes) box.append(el("p", { class:"hint" }, `Se registran máximo ${CONFIG.maxDocentes} participantes.`));
}

/* =====================================================================
   2. SESIONES, TAREAS Y CONTINUIDAD
   ===================================================================== */
function renderSessions(){
  const box = $("#sessions"); box.innerHTML = "";
  const rk = rutaKey();
  $("#routeTag").textContent = rk ? (rk === "con" ? "Con mallas" : "Sin mallas") : "";
  const total = 3 + S.cont.length;
  for (let i = 0; i < total; i++){
    const cont = i >= 3;
    const on = sessionActive(i);
    const sec = el("div", { class:"session" + (on ? " on" : "") + (cont ? " cont" : "") });
    const head = el("div", { class:"session-head" });
    const ti = el("div", { class:"session-title" });
    const ins = el("div", { class:"session-insumo" });
    if (cont){
      const box = el("span", { class:"chk", style:"background:var(--btn);border:0;display:grid;place-content:center;color:#fff;font-weight:800" }, "↻");
      ti.textContent = `Sesión ${i + 1}:\n${CONFIG.continuidad.titulo}`;
      const tag = el("span", { class:"tag" }, "Continuidad"); ti.append(tag);
      ins.innerHTML = "<small>Insumo</small>" + esc(CONFIG.continuidad.insumo);
      head.append(box, ti, ins); head.style.cursor = "default";
    } else {
      const s = CONFIG.sesiones[i];
      const chk = el("input", { type:"checkbox", class:"chk", "aria-label":`Seleccionar ${s.titulo.replace("\n", " ")}` }); chk.checked = on;
      chk.addEventListener("click", e => e.stopPropagation());
      chk.addEventListener("change", () => { S.sesiones[i] = chk.checked; renderSessions(); refresh(); save(); });
      head.addEventListener("click", () => chk.click());
      ti.textContent = s.titulo;
      ins.innerHTML = "<small>Insumo Improve utilizado</small>" + esc(s.insumo);
      head.append(chk, ti, ins);
    }
    const body = el("div", { class:"session-body" });
    if (!rk) body.append(el("div", { class:"blocked" }, "Seleccione primero la ruta metodológica aplicada en el encabezado."));
    else if (!combos().length) body.append(el("div", { class:"blocked" }, "Seleccione en la parte 1 las áreas y los grados que se trabajan en esta sesión: así se sabe qué tareas ya se aplicaron y cuáles faltan."));
    else {
      const list = cont ? S.cont[i - 3].tareas.map(x => tareasRuta().find(t => t.id === x.id)).filter(Boolean)
                        : tareasRuta().filter(t => t.sesion === i);
      list.forEach(t => body.append(renderTask(t, i)));
      if (cont){
        const isLast = i === total - 1;
        const rm = el("button", { type:"button", class:"remove-cont" }, isLast ? "Quitar esta sesión de continuidad" : "");
        if (isLast){ rm.addEventListener("click", removeCont); body.append(rm); }
      }
    }
    sec.append(head, body); box.append(sec);
  }
}
function renderTask(t, sessionIdx){
  const st = tState(t.id);
  const locked = isLocked(t);
  const movedTo = ownerOf(t);
  const moved = movedTo !== sessionIdx;              // la tarea pasó a una sesión de continuidad posterior
  const row = el("div", { class:"task" + (locked || moved ? " readonly" : "") });
  const p = el("p"); p.innerHTML = `<b>${esc(t.t)}</b> ${esc(t.d)}`;
  if (!locked){
    const hechas = combosCon(t.id, "Completo"), incompletas = combosCon(t.id, "Incompleto");
    if (hechas.length) p.insertAdjacentHTML("beforeend", `<span class="prev badge info">✔ Ya aplicada en: ${esc(fmtCombos(hechas))}. Falta en los demás grados/áreas seleccionados.</span>`);
    if (incompletas.length) p.insertAdjacentHTML("beforeend", `<span class="prev badge warn">Registro anterior incompleto en: ${esc(fmtCombos(incompletas))} · ${esc(fmtDate(ultimaFecha(t.id, incompletas)))}</span>`);
  }
  const c1 = el("div", { class:"col" }); const ch = el("input", { type:"checkbox", class:"chk" + (locked ? " locked" : ""), "aria-label":"Realizada" });
  ch.checked = locked || st.hecha; ch.disabled = locked || moved;
  c1.append(el("span", { class:"mini" }, "Realizada"), ch);
  const c2 = el("div", { class:"col" }); const sel = el("select", { "aria-label":"Estado" });
  sel.append(new Option("Estado…", "")); ["Completo", "Incompleto"].forEach(o => sel.append(new Option(o, o)));
  sel.value = locked ? "Completo" : st.estado; sel.disabled = locked || moved || !st.hecha;
  c2.append(el("span", { class:"mini" }, "Estado"), sel);
  const seg = el("div", { class:"seg" });
  const paint = () => {
    if (locked) seg.innerHTML = `<span class="badge lock" title="${esc(fmtCombos(combos()))}">🔒 Ya completada en las áreas y grados seleccionados · ${esc(fmtDate(ultimaFecha(t.id, combos())))}</span>`;
    else if (moved) seg.innerHTML = `<span class="badge move">↪ Continúa en Sesión ${movedTo + 1}</span>`;
    else seg.innerHTML = segBadge(st);
  };
  ch.addEventListener("change", () => { st.hecha = ch.checked; if (!ch.checked) st.estado = ""; sel.value = st.estado; sel.disabled = !st.hecha; paint(); refresh(); save(); });
  sel.addEventListener("change", () => { st.estado = sel.value; paint(); refresh(); save(); });
  paint(); row.append(p, c1, c2, seg); return row;
}
function segBadge(st){
  if (!st.hecha) return '<span class="badge warn">⏳ Acumula a la próxima sesión</span>';
  if (st.estado === "Completo") return '<span class="badge ok">✔ Completa</span>';
  if (st.estado === "Incompleto") return '<span class="badge warn">⏳ Acumula a la próxima sesión</span>';
  return '<span class="badge neutral">Defina el estado</span>';
}
const pendingForCont = () => tareasRuta().filter(t => !isComplete(t));
function addCont(){
  const pend = pendingForCont(); if (!pend.length) return;
  const idx = 3 + S.cont.length;
  S.cont.push({ tareas: pend.map(t => ({ id:t.id, from: ownerOf(t), prev: { ...tState(t.id) } })) });
  pend.forEach(t => { S.owner[t.id] = idx; S.tareas[t.id] = { hecha:false, estado:"" }; });
  renderSessions(); refresh(); save();
  toast(`Sesión ${idx + 1} creada con ${pend.length} tarea(s) pendiente(s).`);
}
function removeCont(){
  const c = S.cont.pop(); if (!c) return;
  c.tareas.forEach(x => {
    const orig = tareasRuta().find(t => t.id === x.id)?.sesion;
    if (x.from === orig) delete S.owner[x.id]; else S.owner[x.id] = x.from;
    S.tareas[x.id] = x.prev || { hecha:false, estado:"" };
  });
  renderSessions(); refresh(); save();
}

/* =====================================================================
   REFRESCO
   ===================================================================== */
function refresh(){
  $("#rutaHint").textContent = S.ruta ? "" : "◂ Tiene mallas propias / No tiene mallas propias";
  if (mostrarFaltantes) paintMissing();
  renderPartSigs();
  $("#totalPart").textContent = totalParticipantes();
  renderRoster();
  renderHistory();
  const all = tareasRuta();
  const done = all.filter(isComplete).length;
  const pend = all.filter(t => !isComplete(t) && sessionActive(ownerOf(t)));
  $("#progressTxt").textContent = all.length && combos().length
    ? `${done} de ${all.length} tareas completas para ${fmtCombos(combos())} · ${pend.length} pendiente(s) en las sesiones trabajadas`
    : all.length ? "Seleccione áreas y grados en la parte 1 para ver el avance." : "—";
  $("#progressBar").style.width = all.length ? (done / all.length * 100) + "%" : "0";
  $("#pendList").innerHTML = pend.length ? "<ul>" + pend.map(t => `<li>${esc(t.t.replace(/^•\s*/, ""))}</li>`).join("") + "</ul>" : '<span class="hint">Sin tareas pendientes.</span>';
  // continuidad
  const pc = pendingForCont().length;
  const btn = $("#btnCont");
  btn.disabled = !rutaKey() || !pc;
  $("#contHint").textContent = !rutaKey() ? "Seleccione la ruta metodológica para habilitar." :
    pc ? `Se crea la Sesión ${4 + S.cont.length} con las ${pc} tarea(s) no realizadas o incompletas.` : "Todas las tareas de la ruta están completas.";
  // sugerencia: después de la Sesión 3, como opción extra; se habilita con todo completo
  $("#sugerencia").classList.toggle("show", S.sesiones[2] || S.cont.length > 0);
  const allDone = all.length > 0 && done === all.length;
  const sug = $("#sugSel");
  sug.disabled = !allDone;
  if (!allDone && S.sugerencia) S.sugerencia = false;
  sug.checked = S.sugerencia;
  $("#sugBadge").innerHTML = allDone ? '<span class="badge ok">Opción extra habilitada: todas las tareas están completas</span>'
                                     : '<span class="badge neutral">Se habilita al completar todas las tareas</span>';
}
function renderAll(){ renderGradosAnio(); renderAreas(); renderSessions(); refresh(); }

/* =====================================================================
   CAMPOS OBLIGATORIOS
   ===================================================================== */
let mostrarFaltantes = false;
function faltantes(){
  const f = [];
  const vacio = v => !String(v || "").trim();
  if (vacio(S.colegio)) f.push({ txt:"Institución Educativa", sel:"#colegio" });
  if (vacio(S.coach)) f.push({ txt:"Coach Académico", sel:"#coach" });
  if (vacio(S.directivo)) f.push({ txt:"Directivo / Coordinador acompañante", sel:"#directivo" });
  if (vacio(S.ruta)) f.push({ txt:"Ruta metodológica", sel:"#ruta" });
  if (!S.gradosAnio.length) f.push({ txt:"Grados a intervenir en el año", sel:"#gradosAnio" });
  if (vacio(S.fecha)) f.push({ txt:"Fecha", sel:"#fecha" });
  if (vacio(S.duracion)) f.push({ txt:"Duración", sel:"#duracion" });
  const sel = S.areas.map((a, i) => ({ a, i })).filter(x => x.a.sel);
  if (!sel.length) f.push({ txt:"Al menos un área en la parte 1", sel:"#areas" });
  sel.forEach(({ a, i }) => {
    if (!a.grados.length) f.push({ txt:`Grados trabajados de ${CONFIG.areas[i]}`, sel:`[data-area="${i}"]` });
    if (!a.docentes) f.push({ txt:`N.° de docentes de ${CONFIG.areas[i]}`, sel:`[data-area="${i}"]` });
  });
  let sesion = false; for (let i = 0; i < 3 + S.cont.length; i++) if (sessionActive(i)) sesion = true;
  if (!sesion) f.push({ txt:"Al menos una sesión trabajada en la parte 2", sel:"#sessions" });
  return f;
}
function paintMissing(){
  document.querySelectorAll(".missing").forEach(n => n.classList.remove("missing"));
  const f = faltantes();
  f.forEach(x => { const n = document.querySelector(x.sel); if (n) n.classList.add("missing"); });
  const box = $("#missingBox");
  box.hidden = !f.length;
  box.innerHTML = f.length ? `<b>Para generar y guardar el PDF complete:</b> ${f.map(x => esc(x.txt)).join(" · ")}` : "";
  return f;
}


/* =====================================================================
   TEXTOS FIJOS
   ===================================================================== */
function renderTextosFijos(){
  $("#sugText").innerHTML = CONFIG.sugerencia.map((t, i) => `<p class="${i > 1 ? "item" : ""}">${esc(t)}</p>`).join("");
  $("#anotacion").innerHTML = `<b>${esc(CONFIG.anotacionTitulo)}</b>${esc(CONFIG.anotacion)}`;
}
renderTextosFijos();

/* ---- Textos editables desde las hojas "Tareas" y "Textos" de la hoja de cálculo ----
   Si una celda está vacía se conserva el texto que trae el código. */
function aplicarCatalogo(c){
  if (!c) return;
  (c.tareas || []).forEach(x => {
    const t = todasTareas.find(t => t.id === x.id); if (!t) return;
    if (x.titulo) t.t = x.titulo;
    if (x.descripcion) t.d = x.descripcion;
    if (x.sesion) t.sesion = x.sesion - 1;
    if (x.corto) NOMBRES_TAREA[x.id] = x.corto;
  });
  const T = c.textos || {};
  CONFIG.sesiones.forEach((ses, i) => {
    if (T[`sesion${i + 1}_titulo`]) ses.titulo = T[`sesion${i + 1}_titulo`];
    if (T[`sesion${i + 1}_insumo`]) ses.insumo = T[`sesion${i + 1}_insumo`];
  });
  if (T.continuidad_titulo) CONFIG.continuidad.titulo = T.continuidad_titulo;
  if (T.continuidad_insumo) CONFIG.continuidad.insumo = T.continuidad_insumo;
  const claves = Object.keys(T).filter(k => /^sugerencia_\d+$/.test(k)).sort((a, b) => +a.split("_")[1] - +b.split("_")[1]);
  if (claves.length){ const sug = claves.map(k => T[k]).filter(Boolean); if (sug.length) CONFIG.sugerencia = sug; }
  if (T.anotacion_titulo) CONFIG.anotacionTitulo = T.anotacion_titulo.trim() + " ";
  if (T.anotacion) CONFIG.anotacion = T.anotacion;
  renderTextosFijos();
}
let catalogoCargado = false;
async function cargarCatalogo(admin){
  if (catalogoCargado) return;
  try{
    aplicarCatalogo(admin ? await API.callAdmin("catalogo", {}, getAdminKey()) : await API.call("catalogo"));
    catalogoCargado = true;
  }catch(e){ /* sin la hoja se usan los textos del código */ }
}
$("#sugSel").addEventListener("change", e => { S.sugerencia = e.target.checked; save(); });
$("#btnCont").addEventListener("click", addCont);

/* =====================================================================
   PANEL DE FIRMA — dedo, lápiz o mouse (Android, iPad, iPhone, PC)
   ===================================================================== */
const pads = {};
function createPad(wrap, key){
  const cv = wrap.querySelector("canvas"), ctx = cv.getContext("2d");
  let drawing = false, cur = null;
  const strokes = S.firmas[key] || (S.firmas[key] = []);
  function size(){
    const r = wrap.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (!r.width) return;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }
  function draw(target = ctx, w = cv.clientWidth, h = cv.clientHeight){
    target.clearRect(0, 0, w, h); target.lineCap = "round"; target.lineJoin = "round"; target.strokeStyle = "#010032";
    strokes.forEach(s => {
      if (!s.length) return;
      target.beginPath(); target.moveTo(s[0][0] * w, s[0][1] * h);
      if (s.length === 1){ target.lineWidth = 2.4; target.lineTo(s[0][0] * w + .1, s[0][1] * h); target.stroke(); return; }
      for (let i = 1; i < s.length; i++){
        const [x0, y0, p0] = s[i - 1], [x1, y1, p1] = s[i];
        target.lineWidth = 1.5 + 1.9 * ((p0 + p1) / 2);
        target.quadraticCurveTo(x0 * w, y0 * h, (x0 + x1) / 2 * w, (y0 + y1) / 2 * h); target.stroke(); target.beginPath(); target.moveTo((x0 + x1) / 2 * w, (y0 + y1) / 2 * h);
      }
      target.stroke();
    });
    if (target === ctx){
      wrap.classList.toggle("signed", strokes.length > 0);
      const state = document.querySelector(`[data-pad-state="${key}"]`);
      if (state) state.textContent = strokes.length ? "✔ Firmado" : "";
    }
  }
  const pt = e => { const r = cv.getBoundingClientRect(); return [ +((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.height).toFixed(4), e.pressure && e.pointerType !== "mouse" ? +e.pressure.toFixed(2) : .5 ]; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} drawing = true; cur = [pt(e)]; strokes.push(cur); draw(); });
  cv.addEventListener("pointermove", e => { if (!drawing) return; e.preventDefault(); const co = e.getCoalescedEvents ? e.getCoalescedEvents() : []; const evs = co.length ? co : [e]; evs.forEach(x => cur.push(pt(x))); draw(); });
  const end = () => { if (!drawing) return; drawing = false; cur = null; save(); };
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => cv.addEventListener(ev, end));
  cv.addEventListener("touchstart", e => e.preventDefault(), { passive:false });   // iOS: evita desplazamiento al firmar
  cv.addEventListener("touchmove", e => e.preventDefault(), { passive:false });
  if (window.ResizeObserver) new ResizeObserver(size).observe(wrap); else window.addEventListener("resize", size);
  size();
  pads[key] = {
    clear(){ strokes.length = 0; draw(); save(); },
    empty: () => !strokes.length,
    /* imagen con la misma proporción del recuadro en pantalla (sin deformar la firma) */
    png(){
      if (!strokes.length) return "";
      const ratio = cv.clientWidth && cv.clientHeight ? cv.clientHeight / cv.clientWidth : 1 / 3;
      const W = 450, H = Math.max(60, Math.round(W * ratio));
      const c = document.createElement("canvas"); c.width = W * 2; c.height = H * 2;
      const x = c.getContext("2d"); x.scale(2, 2); draw(x, W, H); return c.toDataURL("image/png");
    },
    reload(arr){ strokes.length = 0; (arr || []).forEach(s => strokes.push(s)); S.firmas[key] = strokes; draw(); }
  };
}
document.querySelectorAll("[data-pad]").forEach(wrap => createPad(wrap, wrap.dataset.pad));
document.addEventListener("click", e => { const b = e.target.closest("[data-clear]"); if (b && pads[b.dataset.clear]) pads[b.dataset.clear].clear(); });

/* ---- Firma de participantes: un espacio por cada docente registrado ---- */
const nParticipantes = () => Math.min(totalParticipantes(), CONFIG.maxDocentes);
function partInfo(i){
  const p = S.participantes[i] || {};
  return { nombre: norm(p.nombre), detalle: [p.cargo, p.area].filter(Boolean).join(" · ") };
}
function syncPartSig(i){
  const info = partInfo(i);
  const n = document.querySelector(`[data-part-name="${i}"]`); if (n) n.textContent = info.nombre || `Participante ${i + 1} (escriba el nombre en el registro)`;
  const d = document.querySelector(`[data-part-detail="${i}"]`); if (d) d.textContent = info.detalle;
}
function renderPartSigs(){
  const box = $("#partSigs"), n = nParticipantes();
  if (box._n === n) return;                // solo se redibuja si cambia la cantidad
  box._n = n; box.innerHTML = "";
  Object.keys(pads).filter(k => /^p\d+$/.test(k)).forEach(k => delete pads[k]);
  if (!n){ box.append(el("div", { class:"empty" }, "Las firmas aparecen al registrar participantes en la parte 1.")); return; }
  for (let i = 0; i < n; i++){
    const key = "p" + i;
    const row = el("div", { class:"part-sig" });
    const who = el("div", { class:"who" });
    who.append(el("span", { class:"num" }, i + 1));
    const txt = el("div");
    txt.append(el("b", { "data-part-name":i }), el("span", { class:"hint", "data-part-detail":i }));
    who.append(txt);
    const wrap = el("div", { class:"pad-wrap small", "data-pad":key });
    wrap.innerHTML = '<span class="x">✕</span><div class="guide"></div><div class="ph">Firme aquí</div><canvas></canvas>';
    const act = el("div", { class:"pad-actions" });
    act.append(el("span", { class:"hint", "data-pad-state":key }), el("button", { type:"button", "data-clear":key }, "Borrar"));
    row.append(who, wrap, act); box.append(row);
    createPad(wrap, key);
    syncPartSig(i);
  }
}

/* =====================================================================
   GUARDAR PROGRESO DEL COLEGIO
   ===================================================================== */
function progressPayload(){
  const tareas = [];
  tareasRuta().forEach(t => {
    if (isLocked(t)) return;                         // ya completa para todas las áreas y grados de esta sesión
    const o = ownerOf(t);
    if (!sessionActive(o)) return;
    const st = tState(t.id);
    const estado = st.hecha && st.estado === "Completo" ? "Completo" : st.hecha && st.estado === "Incompleto" ? "Incompleto" : "Pendiente";
    tareas.push({ id:t.id, estado, sesion: sessionName(o) });
  });
  const sesiones = []; for (let i = 0; i < 3 + S.cont.length; i++) if (sessionActive(i)) sesiones.push(sessionName(i));
  const trabajo = CONFIG.areas.map((area, i) => ({ area, grados: ordenGrados(S.areas[i].grados), sel: S.areas[i].sel }))
    .filter(a => a.sel && a.grados.length).map(({ area, grados }) => ({ area, grados }));
  return {
    colegio:S.colegio, ruta:S.ruta, resetAt:S.resetAt || "", fecha:S.fecha, duracion:S.duracion ? durLabel(+S.duracion) : "",
    gradosAnio: S.gradosAnio, trabajo, sesiones, areas: trabajo.map(a => a.area),
    participantes: totalParticipantes(), sugerencia: !!S.sugerencia, tareas
  };
}
async function saveProgress(){
  if (!S.colegio || !S.ruta) return false;
  const p = progressPayload();
  if (!p.trabajo.length || (!p.tareas.length && !p.sesiones.length)) return false;
  try{
    const res = await API.call("guardar", p);
    if (res && Array.isArray(res.registros)) setRegistros(res.registros);
    S.resetAt = (res && res.resetAt) || S.resetAt;
    S.comboGuardado = comboSig();
    if (S.gradosAnio.length && !S.gradosAnioFijo){ S.gradosAnioFijo = true; renderGradosAnio(); }
    save(); return true;
  }catch(e){
    if (e.message !== "RESET_REQUIRED") throw e;
    await loadProgreso(false);
    toast("El progreso fue reiniciado por el administrador. Se recargó el estado actual.", 5500);
    return false;
  }
}

function getAdminKey(){ try{ return sessionStorage.getItem(SESSION_ADMIN_KEY) || ""; }catch(e){ return ""; } }
function setAdminKey(key){ try{ key ? sessionStorage.setItem(SESSION_ADMIN_KEY, key) : sessionStorage.removeItem(SESSION_ADMIN_KEY); }catch(e){} }
function showAdminLogin(message = ""){
  $("#adminKeyErr").textContent = message;
  $("#adminKeyInput").value = "";
  $("#adminKeyModal").classList.add("show");
  setTimeout(() => $("#adminKeyInput").focus(), 50);
}
async function loadAdminDashboard(key){
  try{
    const data = await API.callAdmin("adminDashboard", {}, key);
    setAdminKey(key);
    $("#adminKeyModal").classList.remove("show");
    renderAdminDashboard(data);
    $("#adminModal").classList.add("show");
  }catch(e){
    if (e.message === "Clave administrativa incorrecta."){ setAdminKey(""); showAdminLogin(e.message); return; }
    $("#adminContent").textContent = e.message;
    $("#adminModal").classList.add("show");
  }
}
function renderAdminDashboard(data){
  const pdfsPorColegio = {};
  (data.pdfs || []).forEach(pdf => (pdfsPorColegio[pdf.colegio.toLowerCase()] ||= []).push(pdf));
  const rows = (data.colegios || []).map(s => {
    const pct = s.total ? Math.round(s.completas / s.total * 100) : 0;
    const pdfs = pdfsPorColegio[s.colegio.toLowerCase()] || [];
    const pdfHTML = pdfs.length ? pdfs.map(pdf =>
      `<button type="button" data-download-pdf="${esc(pdf.id)}">${esc(fmtDate(pdf.fecha))} · ${esc(pdf.nombre)}</button>`
    ).join("") : '<span class="hint">Aún no hay PDF archivados.</span>';
    return `<tr data-school="${esc(s.colegio)}">
      <td><button type="button" class="link-school" data-open-school="${esc(s.colegio)}" title="Ver hoja de vida">${esc(s.colegio)} ›</button><br><span class="hint">${esc(s.ruta || "Sin ruta registrada")}</span><br><span class="hint">Grados del año: ${esc((s.gradosAnio || []).join(", ") || "—")}</span></td>
      <td class="admin-progress">${s.total ? `${s.completas}/${s.total} tareas×grado completas<br><progress max="100" value="${pct}"></progress> ${pct}%
        <div class="admin-areas">${(s.porArea || []).map(a => `<span>${esc(a.area)}: <b>${a.completas}/${a.total}</b></span>`).join("")}</div>` : "Sin avance registrado"}<br><span class="hint">Último cambio: ${esc(fmtDate(s.ultimoCambio)) || "—"}</span></td>
      <td><textarea aria-label="Seguimiento de ${esc(s.colegio)}" placeholder="Nota de seguimiento">${esc(s.seguimiento)}</textarea><br><span class="hint">Actualizado: ${esc(fmtDate(s.seguimientoActualizado)) || "—"}</span><br><button type="button" data-save-followup="${esc(s.colegio)}">Guardar nota</button></td>
      <td><div class="admin-pdfs">${pdfHTML}</div></td>
      <td><button type="button" class="admin-reset" data-reset-school="${esc(s.colegio)}">Reiniciar progreso</button></td>
    </tr>`;
  }).join("");
  $("#adminContent").innerHTML = rows ? `<div class="admin-table-wrap"><table class="admin-table">
    <thead><tr><th>Colegio <span class="th-hint">(clic para ver su hoja de vida)</span></th><th>Avance</th><th>Seguimiento del administrador</th><th>PDF archivados</th><th>Reinicio</th></tr></thead>
    <tbody>${rows}</tbody></table></div>` : '<p class="hint">No hay colegios activos en la hoja "Colegios".</p>';
}
let pendingResetSchool = "";
function showResetSchool(school){
  pendingResetSchool = school;
  $("#resetSchoolName").textContent = school;
  $("#resetSchoolConfirm").value = "";
  $("#resetSchoolErr").textContent = "";
  $("#resetSchoolSubmit").disabled = true;
  $("#resetSchoolSubmit").textContent = "Reiniciar progreso";
  $("#resetSchoolModal").classList.add("show");
  setTimeout(() => $("#resetSchoolConfirm").focus(), 50);
}
function closeResetSchool(){
  $("#resetSchoolModal").classList.remove("show");
  $("#resetSchoolConfirm").value = "";
  $("#resetSchoolErr").textContent = "";
  pendingResetSchool = "";
}
async function submitResetSchool(){
  const school = pendingResetSchool;
  const confirmation = $("#resetSchoolConfirm").value.trim();
  const button = $("#resetSchoolSubmit");
  if (!school || confirmation !== school) return;
  button.disabled = true; button.textContent = "Reiniciando…";
  $("#resetSchoolErr").textContent = "";
  try{
    const result = await API.callAdmin("reiniciarProgresoColegio", { colegio:school, confirmacion:confirmation }, getAdminKey());
    closeResetSchool();
    await refreshAdminDashboard();
    toast(`Reinicio de ${school}: ${result.progreso} avances, ${result.historial} cambios y ${result.reportes} resúmenes borrados. Se conservaron los PDF.`, 6500);
  }catch(e){
    $("#resetSchoolErr").textContent = e.message;
  }finally{
    if ($("#resetSchoolModal").classList.contains("show")){
      button.textContent = "Reiniciar progreso";
      button.disabled = $("#resetSchoolConfirm").value.trim() !== pendingResetSchool;
    }
  }
}
async function refreshAdminDashboard(){
  const key = getAdminKey();
  if (!key){ $("#adminModal").classList.remove("show"); showAdminLogin(); return; }
  $("#adminContent").innerHTML = '<span class="hint">Actualizando…</span>';
  await loadAdminDashboard(key);
}
async function downloadAdminPdf(id){
  try{
    const pdf = await API.callAdmin("descargarPdf", { id }, getAdminKey());
    const bytes = Uint8Array.from(atob(pdf.base64), c => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type:"application/pdf" }));
    const a = document.createElement("a"); a.href = url; a.download = pdf.nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }catch(e){ toast(e.message, 5000); }
}
let appInitialized = false;
let portalAudioContext;
function playPortalSound(){
  if (!$("#soundToggle").checked) return;
  try{
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    portalAudioContext ||= new AudioContext();
    if (portalAudioContext.state === "suspended") portalAudioContext.resume();
    const oscillator = portalAudioContext.createOscillator();
    const gain = portalAudioContext.createGain();
    oscillator.type = "sine"; oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, portalAudioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, portalAudioContext.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, portalAudioContext.currentTime + 0.16);
    oscillator.connect(gain); gain.connect(portalAudioContext.destination);
    oscillator.start(); oscillator.stop(portalAudioContext.currentTime + 0.17);
  }catch(e){ /* El sonido es decorativo; no debe bloquear el acceso. */ }
}
function enterCoachMode(){
  playPortalSound();
  $("#portal").hidden = true; $("#app").hidden = false;
  if (!appInitialized){
    appInitialized = true;
    API.paintConn(); renderAll(); renderColegio();
  }
  window.scrollTo(0, 0);
}
function returnToPortal(){
  setAdminKey(""); API.clearKey();
  appInitialized = false;            // al volver a entrar se pide de nuevo la clave y se recarga la lista de colegios
  $("#keyModal").classList.remove("show");
  $("#adminModal").classList.remove("show"); $("#adminKeyModal").classList.remove("show");
  $("#app").hidden = true; $("#portal").hidden = false;
  window.scrollTo(0, 0);
}
$("#enterCoach").addEventListener("click", enterCoachMode);
$("#enterAdmin").addEventListener("click", () => { playPortalSound(); const key = getAdminKey(); if (key) loadAdminDashboard(key); else showAdminLogin(); });
$("#backToPortal").addEventListener("click", returnToPortal);
$("#adminKeySubmit").addEventListener("click", () => loadAdminDashboard($("#adminKeyInput").value.trim()));
$("#adminKeyInput").addEventListener("keydown", e => { if (e.key === "Enter") loadAdminDashboard($("#adminKeyInput").value.trim()); });
$("#adminKeyCancel").addEventListener("click", () => $("#adminKeyModal").classList.remove("show"));
$("#adminClose").addEventListener("click", () => { setAdminKey(""); $("#adminModal").classList.remove("show"); });
$("#adminRefresh").addEventListener("click", refreshAdminDashboard);
$("#resetSchoolConfirm").addEventListener("input", () => {
  $("#resetSchoolSubmit").disabled = $("#resetSchoolConfirm").value.trim() !== pendingResetSchool;
});
$("#resetSchoolCancel").addEventListener("click", closeResetSchool);
$("#resetSchoolSubmit").addEventListener("click", submitResetSchool);
$("#resetSchoolConfirm").addEventListener("keydown", e => {
  if (e.key === "Enter" && !$("#resetSchoolSubmit").disabled) submitResetSchool();
});
$("#adminContent").addEventListener("click", async e => {
  const open = e.target.closest("[data-open-school]");
  if (open){ openHojaVida(open.dataset.openSchool); return; }
  const reset = e.target.closest("[data-reset-school]");
  if (reset){ showResetSchool(reset.dataset.resetSchool); return; }
  const download = e.target.closest("[data-download-pdf]");
  if (download){ await downloadAdminPdf(download.dataset.downloadPdf); return; }
  const saveButton = e.target.closest("[data-save-followup]");
  if (!saveButton) return;
  const row = saveButton.closest("tr");
  saveButton.disabled = true;
  try{
    await API.callAdmin("guardarSeguimiento", { colegio:saveButton.dataset.saveFollowup, nota:row.querySelector("textarea").value }, getAdminKey());
    toast("Nota de seguimiento guardada.");
    await refreshAdminDashboard();
  }catch(err){ toast(err.message, 5000); }
  finally{ saveButton.disabled = false; }
});

/* =====================================================================
   HOJA DE VIDA DEL COLEGIO (panel Administrador)
   ===================================================================== */
let HV = null;   // datos del colegio abierto
const tareasDeRuta = ruta => CONFIG.tareas[ruta === CONFIG.rutaConMallas ? "con" : "sin"] || [];
const etiquetaTarea = (t, i) => `T${i + 1}`;
function hvResumen(d){
  const tareas = d.ruta ? tareasDeRuta(d.ruta) : [];
  const reg = {}; (d.registros || []).forEach(r => { reg[`${r.area}|${r.grado}|${r.id}`] = r; });
  const porArea = CONFIG.areas.map(area => {
    let completas = 0, incompletas = 0;
    d.gradosAnio.forEach(g => tareas.forEach(t => { const r = reg[`${area}|${g}|${t.id}`]; if (r?.estado === "Completo") completas++; else if (r?.estado === "Incompleto") incompletas++; }));
    return { area, completas, incompletas, total: d.gradosAnio.length * tareas.length };
  });
  const total = porArea.reduce((a, x) => a + x.total, 0), completas = porArea.reduce((a, x) => a + x.completas, 0);
  const fechas = (d.reportes || []).map(r => r.fecha).filter(Boolean).sort();
  return { tareas, reg, porArea, total, completas, pct: total ? Math.round(completas / total * 100) : 0,
    actas: (d.reportes || []).length, docentes: (d.reportes || []).reduce((a, r) => a + (r.participantes || 0), 0),
    primera: fechas[0] || "", ultima: fechas[fechas.length - 1] || "" };
}
function hvMatriz(d, R, pdf = false){
  if (!R.tareas.length || !d.gradosAnio.length) return `<p class="hint">El colegio aún no tiene ruta metodológica o grados del año configurados.</p>`;
  return R.porArea.map(a => {
    const head = R.tareas.map((t, i) => `<th title="${esc(nombreTarea(t.id))}">${etiquetaTarea(t, i)}</th>`).join("");
    const rows = d.gradosAnio.map(g => `<tr><th class="g">${esc(g)}</th>${R.tareas.map(t => {
      const r = R.reg[`${a.area}|${g}|${t.id}`];
      const cls = r?.estado === "Completo" ? "ok" : r?.estado === "Incompleto" ? "warn" : "none";
      const sym = r?.estado === "Completo" ? "✔" : r?.estado === "Incompleto" ? "!" : "·";
      return `<td class="${cls}" title="${r ? esc(estadoTxt(r.estado) + " · " + fmtDate(r.fecha)) : "Sin aplicar"}">${sym}</td>`;
    }).join("")}</tr>`).join("");
    const pct = a.total ? Math.round(a.completas / a.total * 100) : 0;
    return `<div class="hv-area avoid"><div class="hv-area-head"><b>${esc(a.area)}</b><span>${a.completas}/${a.total} · ${pct}%</span></div>
      <div class="hv-bar"><i style="width:${pct}%"></i></div>
      <table class="hv-matrix"><thead><tr><th class="g">Grado</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }).join("");
}
function hvHTML(d){
  const R = hvResumen(d);
  const kpi = (n, l) => `<div class="hv-kpi"><b>${n}</b><span>${l}</span></div>`;
  const leyenda = R.tareas.map((t, i) => `<li><b>${etiquetaTarea(t, i)}</b> ${esc(nombreTarea(t.id).replace(/^Tarea \d+\.\s*/, ""))} <span class="hint">(Sesión ${t.sesion + 1})</span></li>`).join("");
  const actas = (d.reportes || []).slice().sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  const timeline = actas.length ? actas.map(r => `<li class="avoid"><div class="when">${esc(fmtDate(r.fecha) || "Sin fecha")}${r.duracion ? " · " + esc(r.duracion) : ""}</div>
      <div><b>${esc(r.sesiones || "Sesión")}</b></div>
      <div class="hint">${esc(r.areas || "—")}</div>
      <div class="hint">${r.participantes} participante(s) · Avance de la ruta en esas áreas y grados: ${esc(r.completas || "—")} tareas${r.sugerencia === "Sí" ? " · Sugerencia aplicada" : ""}</div></li>`).join("")
    : `<p class="hint">Aún no hay actas registradas.</p>`;
  const pdfs = (d.pdfs || []).length ? d.pdfs.map(p => `<button type="button" data-download-pdf="${esc(p.id)}">${esc(fmtDate(p.fechaSesion || p.fecha))} · ${esc(p.nombre)}</button>`).join("")
    : `<span class="hint">Aún no hay PDF archivados.</span>`;
  return `<div class="hv">
    <div class="hv-head">
      <div><div class="hv-name">${esc(d.colegio)}</div><div class="hint">${esc(d.municipio || "Municipio no registrado")}</div></div>
      <dl><dt>Ruta metodológica</dt><dd>${esc(d.ruta || "—")}</dd>
          <dt>Grados del año</dt><dd>${esc(d.gradosAnio.join(", ") || "—")}</dd>
          <dt>Primera acta</dt><dd>${esc(fmtDate(R.primera) || "—")}</dd>
          <dt>Última acta</dt><dd>${esc(fmtDate(R.ultima) || "—")}</dd></dl>
    </div>
    <div class="hv-kpis">${kpi(R.pct + "%", "Avance total")}${kpi(R.completas + "/" + R.total, "Tareas × grado completas")}${kpi(R.actas, "Actas registradas")}${kpi(R.docentes, "Participaciones docentes")}${kpi((d.pdfs || []).length, "PDF archivados")}</div>
    <h5>Avance por área, grado y tarea</h5>
    <p class="hint">✔ completa · ! incompleta · · sin aplicar. Pase el cursor sobre una casilla para ver la fecha.</p>
    <div class="hv-areas">${hvMatriz(d, R)}</div>
    ${leyenda ? `<ul class="hv-legend">${leyenda}</ul>` : ""}
    <h5>Línea de tiempo de actas</h5>
    <ul class="hv-timeline">${timeline}</ul>
    <div class="hv-cols no-pdf">
      <div><h5>PDF archivados</h5><div class="admin-pdfs">${pdfs}</div></div>
      <div><h5>Seguimiento del administrador</h5>
        <textarea id="hvNota" placeholder="Nota de seguimiento">${esc(d.seguimiento)}</textarea>
        <div class="hv-note-row"><span class="hint">Actualizado: ${esc(fmtDate(d.seguimientoActualizado)) || "—"}</span><button type="button" id="hvGuardarNota">Guardar nota</button></div></div>
    </div>
    <div class="hv-pdf-only"><h5>Seguimiento del administrador</h5><p>${esc(d.seguimiento || "Sin nota de seguimiento.")}</p></div>
  </div>`;
}
async function openHojaVida(colegio){
  const m = $("#schoolModal");
  $("#schoolTitle").textContent = "Hoja de vida · " + colegio;
  $("#schoolContent").innerHTML = '<span class="hint">Cargando la hoja de vida…</span>';
  m.classList.add("show"); m.querySelector(".box").scrollTop = 0;
  try{
    await cargarCatalogo(true);
    HV = await API.callAdmin("adminColegio", { colegio }, getAdminKey());
    HV.gradosAnio = HV.gradosAnio || [];
    $("#schoolContent").innerHTML = hvHTML(HV);
  }catch(e){ $("#schoolContent").textContent = e.message; }
}
$("#schoolClose").addEventListener("click", () => { $("#schoolModal").classList.remove("show"); HV = null; });
$("#schoolContent").addEventListener("click", async e => {
  const dl = e.target.closest("[data-download-pdf]");
  if (dl){ await downloadAdminPdf(dl.dataset.downloadPdf); return; }
  if (e.target.id === "hvGuardarNota" && HV){
    const b = e.target; b.disabled = true;
    try{
      await API.callAdmin("guardarSeguimiento", { colegio:HV.colegio, nota:$("#hvNota").value }, getAdminKey());
      toast("Nota de seguimiento guardada."); await openHojaVida(HV.colegio); refreshAdminDashboard();
    }catch(err){ toast(err.message, 5000); } finally { b.disabled = false; }
  }
});
$("#schoolPdf").addEventListener("click", async () => {
  if (!HV) return;
  const btn = $("#schoolPdf"), label = btn.textContent; btn.disabled = true; btn.textContent = "Generando…";
  const stage = $("#pdfStage");
  try{
    const C = { navy:"#010032", pur:"#9048A4", line:"#DCD3E8" };
    stage.innerHTML = `<div class="hv-print" style="font-family:Montserrat,Arial,sans-serif;color:#1D1B3A;padding:4px 6px">
      <div style="display:flex;align-items:center;gap:18px;padding-bottom:10px"><img src="${CONFIG.logo}" style="height:42px">
        <div style="border-left:1px solid ${C.line};padding-left:16px"><div style="font-size:9px;font-weight:800;letter-spacing:2px;color:${C.pur}">COMPARTIR NEXT</div>
        <div style="font-size:13.5px;font-weight:800;color:${C.navy}">HOJA DE VIDA DEL COLEGIO</div></div>
        <div style="margin-left:auto;font-size:9.5px;color:#6B6888">Generada el ${esc(fmtDate(new Date().toISOString()))}</div></div>
      <div style="height:4px;background:linear-gradient(90deg,#9048A4,#D45FAD,#FF7ABC,#FDBF94,#00CFE6);margin-bottom:12px"></div>
      ${hvHTML(HV)}</div>`;
    stage.classList.add("busy");
    await loadScript(CONFIG.pdfLib);
    const file = `Hoja_de_vida_${HV.colegio.replace(/[^\wÁÉÍÓÚÑáéíóúñ ]/g, "").trim().replace(/\s+/g, "_")}.pdf`;
    const blob = await html2pdf().set({
      margin:[10, 10, 12, 10], filename:file, image:{ type:"jpeg", quality:.95 },
      html2canvas:{ scale:2, useCORS:true, backgroundColor:"#ffffff", windowWidth:740, scrollX:0, scrollY:0, x:0, y:0 },
      jsPDF:{ unit:"mm", format:"letter", orientation:"portrait" },
      pagebreak:{ mode:["css", "legacy"], avoid:[".avoid", "tr"] }
    }).from(stage.firstElementChild).outputPdf("blob");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = file; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }catch(e){ toast("No se pudo generar el PDF: " + e.message, 5000); }
  finally{ stage.innerHTML = ""; stage.classList.remove("busy"); btn.disabled = false; btn.textContent = label; }
});

/* =====================================================================
   PDF (funciona en Android, iPad/iPhone y computador)
   ===================================================================== */
function loadScript(src){ return new Promise((ok, ko) => { if (window.html2pdf) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => ko(new Error("No se pudo cargar el generador de PDF")); document.head.append(s); }); }
function blobBase64(blob){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(new Error("No se pudo preparar el PDF para archivarlo."));
    reader.readAsDataURL(blob);
  });
}
function reportHTML(){
  const rk = rutaKey(); const all = tareasRuta();
  const C = { navy:"#010032", pur:"#9048A4", lav:"#F4EEF9", line:"#DCD3E8", mute:"#6B6888" };
  const th = `style="background:${C.navy};color:#fff;font-size:10px;padding:6px 8px;text-align:left;border:1px solid ${C.navy}"`;
  const td = `style="font-size:10.5px;padding:6px 8px;border:1px solid ${C.line};vertical-align:top"`;
  const tdl = `style="font-size:10.5px;padding:6px 8px;border:1px solid ${C.line};background:${C.lav};font-weight:700;width:34%"`;
  const h2 = t => `<div class="avoid" style="margin:16px 0 8px;font-weight:800;font-size:13px;color:${C.navy};border-bottom:2px solid ${C.pur};padding-bottom:4px">${t}</div>`;
  let h = `<div style="font-family:Montserrat,Arial,sans-serif;color:#1D1B3A;padding:4px 6px">
    <div style="display:flex;align-items:center;gap:18px;padding-bottom:10px">
      <img src="${CONFIG.logo}" style="height:46px">
      <div style="border-left:1px solid ${C.line};padding-left:16px"><div style="font-size:9px;font-weight:800;letter-spacing:2px;color:${C.pur}">ANEXO 1</div>
      <div style="font-size:13.5px;font-weight:800;color:${C.navy}">REPORTE DE SESIONES DE AJUSTE Y ALINEACIÓN CURRICULAR</div></div></div>
    <div style="height:4px;background:linear-gradient(90deg,#9048A4,#D45FAD,#FF7ABC,#FDBF94,#00CFE6);margin-bottom:12px"></div>
    <table style="width:100%;border-collapse:collapse">
      <tr class="avoid"><td ${tdl}>Institución Educativa:</td><td ${td}>${esc(S.colegio)}</td></tr>
      <tr class="avoid"><td ${tdl}>Coach Académico Santillana:</td><td ${td}>${esc(S.coach)}</td></tr>
      <tr class="avoid"><td ${tdl}>Directivo / Coordinador acompañante:</td><td ${td}>${esc(S.directivo)}</td></tr>
      <tr class="avoid"><td ${tdl}>Ruta metodológica aplicada:</td><td ${td}>${esc(S.ruta)}</td></tr>
      <tr class="avoid"><td ${tdl}>Grados a intervenir en el año escolar:</td><td ${td}>${esc(S.gradosAnio.join(", "))}</td></tr>
      <tr class="avoid"><td ${tdl}>Fechas y duración:</td><td ${td}>${esc(fmtDate(S.fecha))}${S.duracion ? " · " + esc(durLabel(+S.duracion)) : ""}</td></tr>
    </table>`;
  h += h2("1. Participación por Áreas Básicas y Seguimiento Directivo");
  h += `<table style="width:100%;border-collapse:collapse"><tr class="avoid"><th ${th}>Área Básica</th><th ${th}>Grados trabajados en esta sesión</th><th ${th} style="width:70px">N.° Docentes</th></tr>`;
  CONFIG.areas.forEach((n, i) => { const a = S.areas[i]; if (!a.sel) return; const g = CONFIG.grados.filter(x => a.grados.includes(x)).join(", "); h += `<tr class="avoid"><td ${td}><b>${esc(n)}</b></td><td ${td}>${esc(g || "—")}</td><td ${td} style="text-align:center">${esc(a.docentes || "—")}</td></tr>`; });
  h += `<tr class="avoid"><td ${tdl} colspan="2" style="text-align:right">Total participantes</td><td ${td} style="text-align:center;font-weight:800">${totalParticipantes()}</td></tr></table>`;
  const n = Math.min(totalParticipantes(), CONFIG.maxDocentes);
  if (n){
    h += `<div style="margin:10px 0 6px;font-weight:800;font-size:11.5px;color:${C.pur}">Registro de participantes</div><table style="width:100%;border-collapse:collapse"><tr class="avoid"><th ${th} style="width:30px">N.°</th><th ${th}>Nombre del participante</th><th ${th}>Cargo</th><th ${th}>Área / asignatura</th></tr>`;
    for (let i = 0; i < n; i++){ const p = S.participantes[i] || {}; h += `<tr class="avoid"><td ${td} style="text-align:center">${i + 1}</td><td ${td}>${esc(p.nombre)}</td><td ${td}>${esc(p.cargo)}</td><td ${td}>${esc(p.area)}</td></tr>`; }
    h += "</table>";
  }
  h += h2("2. Actividades y Ajustes Realizados por Sesión");
  if (rk) h += `<div style="font-weight:800;font-size:11px;margin-bottom:6px">${rk === "con" ? "Con mallas" : "Sin mallas"} · Áreas y grados de esta sesión: ${esc(fmtCombos(combos()))}</div>`;
  for (let i = 0; i < 3 + S.cont.length; i++){
    if (!sessionActive(i) || !rk) continue;
    const cont = i >= 3;
    const title = cont ? `Sesión ${i + 1}: ${CONFIG.continuidad.titulo}` : CONFIG.sesiones[i].titulo.replace("\n", " ");
    const insumo = cont ? CONFIG.continuidad.insumo : CONFIG.sesiones[i].insumo;
    const list = cont ? S.cont[i - 3].tareas.map(x => all.find(t => t.id === x.id)).filter(Boolean) : all.filter(t => t.sesion === i);
    h += `<table style="width:100%;border-collapse:collapse;margin-bottom:8px"><tr class="avoid"><th ${th} colspan="2">${esc(title)}</th><th ${th} style="width:130px">Insumo: ${esc(insumo.replace("\n", " "))}</th></tr>`;
    list.forEach(t => {
      const st = tState(t.id), o = ownerOf(t);
      let estado;
      if (st.hecha && st.estado === "Completo" && o === i) estado = "✔ Completa";
      else if (isLocked(t)) estado = `🔒 Completada anteriormente (${esc(fmtDate(ultimaFecha(t.id, combos())))})`;
      else if (o !== i) estado = `↪ Continúa en Sesión ${o + 1}`;
      else estado = st.hecha ? (st.estado === "Completo" ? "✔ Completa" : st.estado === "Incompleto" ? "⏳ Incompleta" : "Realizada (sin estado)") : "⏳ No realizada";
      h += `<tr class="avoid"><td ${td} colspan="2"><b style="color:${C.pur}">${esc(t.t)}</b> ${esc(t.d)}</td><td ${td} style="font-weight:700;text-align:center;vertical-align:middle">${estado}</td></tr>`;
    });
    h += "</table>";
  }
  const done = all.filter(isComplete).length;
  const pend = all.filter(t => !isComplete(t) && sessionActive(ownerOf(t)));
  h += `<table style="width:100%;border-collapse:collapse;margin-top:6px"><tr class="avoid"><td ${tdl}>Avance de la ruta</td><td ${td}>${all.length ? `${done} de ${all.length} tareas completas` : "—"}</td></tr>
        <tr class="avoid"><td ${tdl}>Tareas acumuladas para la próxima sesión</td><td ${td}>${pend.length ? pend.map(t => "• " + esc(t.t.replace(/^•\s*/, ""))).join("<br>") : "Sin tareas pendientes."}</td></tr></table>`;
  if (S.sesiones[2] || S.cont.length){
    h += `<div class="avoid" style="margin-top:12px;border-left:3px solid ${C.pur};background:#FAF6FD;padding:8px 12px;font-size:10.5px">
      <div style="font-weight:800;color:${C.navy};margin-bottom:4px">Sugerencia: ${S.sugerencia ? "<span style='color:#067647'>✔ Aplicada</span>" : "<span style='color:" + C.mute + "'>No aplicada</span>"}</div>
      ${CONFIG.sugerencia.map((t, i) => `<div style="margin:3px 0;${i > 1 ? "padding-left:10px" : ""}">${esc(t)}</div>`).join("")}</div>`;
  }
  h += `<div class="avoid" style="margin-top:12px;border-left:3px solid ${C.pur};background:#FAF9FC;padding:8px 12px;font-size:10px;font-weight:700;color:#3D3A5C"><b style="color:${C.pur}">${esc(CONFIG.anotacionTitulo)}</b>${esc(CONFIG.anotacion)}</div>`;

  // 3. Historial del colegio: qué tareas se aplicaron, en qué fecha, área y grados
  const hist = historialAgrupado();
  h += h2("3. Historial de tareas aplicadas en el colegio");
  if (hist.length){
    h += `<table style="width:100%;border-collapse:collapse"><tr class="avoid"><th ${th} style="width:70px">Fecha</th><th ${th} style="width:110px">Área</th><th ${th} style="width:110px">Grados</th><th ${th}>Tarea</th><th ${th} style="width:80px">Estado</th></tr>`;
    hist.forEach(g => { h += `<tr class="avoid"><td ${td}>${esc(fmtDate(g.fecha) || "—")}</td><td ${td}>${esc(g.area || "Registro anterior")}</td><td ${td}>${esc(g.grados.join(", ") || "—")}</td><td ${td}>${esc(nombreTarea(g.id))}</td><td ${td} style="font-weight:700">${estadoTxt(g.estado)}</td></tr>`; });
    h += "</table>";
  } else h += `<div style="font-size:10.5px;color:${C.mute}">Aún no hay tareas registradas para este colegio.</div>`;

  // Firmas: coach + participantes
  const coachImg = pads.coach.png();
  h += `<div class="avoid" style="margin-top:16px;width:50%;border:1px solid ${C.line};border-radius:8px;overflow:hidden">
      <div style="background:${C.navy};color:#fff;font-weight:700;font-size:10.5px;text-align:center;padding:6px">Firma Coach Académico Santillana</div>
      <div style="height:80px;display:flex;align-items:flex-end;justify-content:center;padding:4px 10px 0">${coachImg ? `<img src="${coachImg}" style="max-height:76px;max-width:100%">` : ""}</div>
      <div style="margin:0 14px;border-top:1.5px dashed #C7B5DC"></div>
      <div style="padding:6px 12px 8px;font-size:10.5px">Nombre: <b>${esc(S.firmaCoachNombre)}</b><br>Cargo: ${esc(S.firmaCoachCargo)}</div></div>`;
  const np = nParticipantes();
  if (np){
    h += `<div class="avoid" style="margin:14px 0 6px;font-weight:800;font-size:11.5px;color:${C.navy}">Firma de participantes</div>
      <table style="width:100%;border-collapse:collapse"><tr class="avoid"><th ${th} style="width:30px">N.°</th><th ${th}>Nombre del participante</th><th ${th} style="width:150px">Cargo · Área</th><th ${th} style="width:200px">Firma</th></tr>`;
    for (let i = 0; i < np; i++){
      const info = partInfo(i), img = pads["p" + i] ? pads["p" + i].png() : "";
      h += `<tr class="avoid"><td ${td} style="text-align:center;vertical-align:middle">${i + 1}</td><td ${td} style="vertical-align:middle"><b>${esc(info.nombre)}</b></td><td ${td} style="vertical-align:middle">${esc(info.detalle)}</td>
        <td ${td} style="height:46px;text-align:center;vertical-align:middle">${img ? `<img src="${img}" style="max-height:44px;max-width:190px">` : ""}</td></tr>`;
    }
    h += "</table>";
  }
  h += "</div>";
  return h;
}
async function generarPDF(){
  mostrarFaltantes = true;
  const f = paintMissing();
  if (f.length){
    toast(`Faltan ${f.length} dato(s) obligatorio(s). Revise los campos marcados en rojo.`, 5000);
    const first = document.querySelector(f[0].sel) || $("#missingBox");
    first.scrollIntoView({ behavior:"smooth", block:"center" });
    return;
  }
  const btn = $("#btnPdf"); btn.disabled = true; const label = btn.querySelector("span").textContent; btn.querySelector("span").textContent = "Generando…";
  try{
    let saved = false;
    try{ saved = await saveProgress(); }catch(e){ toast("No se guardó el progreso: " + e.message, 5000); }
    renderAll();
    const stage = $("#pdfStage"); stage.innerHTML = reportHTML(); stage.classList.add("busy");
    const file = `Anexo1_${S.colegio.replace(/[^\wÁÉÍÓÚÑáéíóúñ ]/g, "").trim().replace(/\s+/g, "_")}_${S.fecha || "sin_fecha"}.pdf`;
    try{
      await loadScript(CONFIG.pdfLib);
      const blob = await html2pdf().set({
        margin:[10, 10, 12, 10], filename:file, image:{ type:"jpeg", quality:.95 },
        html2canvas:{ scale:2, useCORS:true, backgroundColor:"#ffffff", windowWidth:740, scrollX:0, scrollY:0, x:0, y:0 },
        jsPDF:{ unit:"mm", format:"letter", orientation:"portrait" },
        pagebreak:{ mode:["css", "legacy"], avoid:[".avoid", "tr"] }
      }).from(stage.firstElementChild).outputPdf("blob");
      let archivado = false, avisoArchivo = "";
      if (API.isOnline()){
        try{
          const resultado = await API.call("guardarPdf", {
            colegio:S.colegio, ruta:S.ruta, fecha:S.fecha, nombre:file, base64:await blobBase64(blob)
          });
          archivado = !!(resultado && resultado.nombre);
          if (!archivado) avisoArchivo = API.mode() === "local"
            ? "El PDF queda solo en este dispositivo; no se guardó en el archivo administrativo."
            : "No se confirmó el archivo en la carpeta administrativa.";
        }catch(e){ avisoArchivo = "No se archivó el PDF: " + e.message; }
      }else avisoArchivo = "Este PDF queda solo en este dispositivo; para archivarlo se necesita conexión con Apps Script.";
      const url = URL.createObjectURL(blob);
      const a = $("#pdfLink"); a.href = url; a.download = file; a.target = "_blank"; a.rel = "noopener";
      $("#pdfMsg").textContent = [
        saved ? "El progreso del colegio quedó guardado por área y grado." : "No se guardó el progreso en la hoja.",
        archivado ? "El PDF se guardó en la carpeta privada del administrador." : avisoArchivo,
        "Toque el botón para abrir o descargar el reporte."
      ].filter(Boolean).join(" ");
      $("#pdfModal").classList.add("show");
    }catch(e){
      // sin conexión al generador: se usa la impresión del navegador (Guardar como PDF)
      const w = window.open("", "_blank");
      if (w){ w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(file)}</title><style>@page{size:letter;margin:12mm}.avoid,tr{break-inside:avoid;page-break-inside:avoid}</style></head><body>${stage.innerHTML}</body></html>`); w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 400); toast("La impresión manual no queda archivada en la vista administrativa."); }
      else toast("Permita las ventanas emergentes para generar el PDF.");
    }
    stage.innerHTML = ""; stage.classList.remove("busy");
  } finally { btn.disabled = false; btn.querySelector("span").textContent = label; }
}
$("#btnPdf").addEventListener("click", generarPDF);
$("#pdfClose").addEventListener("click", () => $("#pdfModal").classList.remove("show"));

/* =====================================================================
   LIMPIAR
   ===================================================================== */
$("#btnReset").addEventListener("click", () => {
  const b = $("#btnReset");
  if (!b.dataset.armed){ b.dataset.armed = "1"; b.querySelector("span").textContent = "¿Seguro? Toque de nuevo"; setTimeout(() => { delete b.dataset.armed; b.querySelector("span").innerHTML = 'Limpiar<span class="txt-long"> formulario</span>'; }, 3500); return; }
  store.del(DRAFT_KEY);
  S = blank();
  document.querySelectorAll("[data-k]").forEach(inp => inp.value = S[inp.dataset.k] ?? "");
  pads.coach.reload([]); $("#partSigs")._n = -1;
  mostrarFaltantes = false; $("#missingBox").hidden = true; document.querySelectorAll(".missing").forEach(n => n.classList.remove("missing"));
  setRegistros([]);
  $("#roster")._key = null;
  delete b.dataset.armed; b.querySelector("span").innerHTML = 'Limpiar<span class="txt-long"> formulario</span>';
  renderColegio(); renderAll(); toast("Formulario limpio. El historial de los colegios se conserva.");
});

/* =====================================================================
   INICIO
   ===================================================================== */
bindFields();
if (S.firmaCoachAuto && !S.firmaCoachNombre){ S.firmaCoachNombre = S.coach; $("#firmaCoachNombre").value = S.coach; }

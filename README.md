# ActasNext · Anexo 1 — Compartir NEXT

Formulario web para el **Reporte de Sesiones de Ajuste y Alineación Curricular**: progreso por colegio, sesiones de continuidad, firma táctil, PDF y tablero de administrador. Funciona en Android, iPad, iPhone y computador.

```
Usuario ──► https://actanext.juteach.org ──► Cloudflare (Worker)
                                              ├─ página  → GitHub Pages (docs/)
                                              └─ /api    → Apps Script (toda la lógica) → Hoja + Drive privados
```

**Guía de instalación con tus datos reales: [`GUIA_ACTANEXT_JUTEACH.md`](GUIA_ACTANEXT_JUTEACH.md).**

## Estructura del repositorio

```
actasnext/
├── README.md                 ← esta guía
├── SEGURIDAD.md              ← cómo se protegen los datos
├── .gitignore
├── docs/                     ← TODO lo que publica GitHub Pages
│   ├── index.html            ← estructura del formulario
│   ├── styles.css            ← estilos y adaptación móvil
│   ├── app.js                ← lógica del formulario
│   ├── config.js             ← apiUrl: "/api" (no lleva la URL de Google)
│   ├── CNAME                 ← actanext.juteach.org
│   ├── vendor/               ← html2pdf.js alojado localmente (sin CDN)
│   ├── assets/               ← logos e iconos
│   └── .nojekyll
├── apps-script/              ← NO lo publica Pages; se copia a Apps Script
│   ├── Code.gs               ← API: hoja de cálculo + Drive
│   ├── appsscript.json       ← manifiesto (permisos, zona horaria)
│   └── .clasp.json.example   ← sincronización opcional con clasp
├── plantilla/
│   └── ANEXO_1_Seguimiento_Coordinacion_Academica.xlsx   ← plantilla sin datos ni macros
├── cloudflare/
│   └── worker.js             ← Worker para actanext.juteach.org (/api → Apps Script)
└── GUIA_ACTANEXT_JUTEACH.md  ← instalación paso a paso
```

---

## Paso 1 · Preparar la hoja de cálculo

1. Sube `plantilla/ANEXO_1_Seguimiento_Coordinacion_Academica.xlsx` a una carpeta **privada** de Google Drive.
2. Ábrelo y usa **Archivo › Guardar como Hojas de cálculo de Google**. Trabaja siempre sobre esa versión de Google, no sobre el `.xlsx`.
3. En la hoja **Colegios**, revisa la lista (columna B, desde la fila 2). Escribe `No` en la columna D para ocultar un colegio sin perder su historial.
4. No cambies los nombres de las hojas `Colegios`, `Progreso`, `Historial`, `Reportes` ni sus encabezados.

## Paso 2 · Instalar el código en Apps Script

1. En la hoja de Google: **Extensiones › Apps Script**.
2. Borra el contenido de `Código.gs` y pega **todo** el contenido de [`apps-script/Code.gs`](apps-script/Code.gs). Guarda (💾).
3. Manifiesto: **Configuración del proyecto ⚙ › Mostrar el archivo de manifiesto "appsscript.json"**. Vuelve al editor, abre `appsscript.json` y reemplázalo por [`apps-script/appsscript.json`](apps-script/appsscript.json).
4. En **Servicios (+)**, verifica que esté agregado **Drive API** (el manifiesto ya lo declara).
5. Selecciona la función **`configurar`** y pulsa **▶ Ejecutar**. Autoriza los permisos (hoja, archivos creados por la app en Drive, solicitudes externas).
   - Crea las hojas `Progreso`, `Historial`, `Reportes`, `PDFs`, `Seguimiento` y `Claves` si no existen.
   - Crea la carpeta privada **"Anexo 1 - Reportes PDF privados"** en tu Drive.
   - Genera claves aleatorias iniciales.
6. **Define tus claves:** recarga la hoja. En la pestaña **Claves**, escribe la clave de Coach en **B2** y la de Administrador en **B3** (distintas, de 12 a 128 caracteres). Luego usa el menú **Anexo 1 › Guardar claves desde esta hoja**. Las celdas se vacían y las claves quedan solo en las *Propiedades del script*.

> Haz este paso como propietario y sin tener el archivo compartido en ese momento: mientras las claves están escritas en la hoja, cualquier editor podría verlas en el historial de versiones.

## Pasos 3 a 6 · Publicar, GitHub Pages, Cloudflare y pruebas

Sigue [`GUIA_ACTANEXT_JUTEACH.md`](GUIA_ACTANEXT_JUTEACH.md). La URL `/exec` de Apps Script y el `PROXY_SECRET` se configuran **solo en Cloudflare**; nunca se escriben en GitHub.

---

## Cómo se registra el progreso

- El progreso se guarda por **colegio + área + grado + tarea** (hoja `Progreso`, columnas *Área* y *Grado*).
- Una tarea completada en *Matemáticas 1°–5°* queda bloqueada solo para esos grados y esa área; sigue disponible para *Matemáticas 6°–9°* o para otra área.
- La hoja `Perfil` guarda la ruta metodológica y los **grados a intervenir en el año** de cada colegio; la próxima vez que se elige el colegio se cargan solos.
- El PDF incluye la sección **3. Historial de tareas aplicadas en el colegio** (fecha, área, grados, tarea y estado) y la **firma de cada participante**.
- Los registros de la versión anterior (sin área) se muestran como «Registro anterior sin área» y no bloquean tareas.

## Qué se edita directamente en la hoja de cálculo (sin tocar GitHub)

| Hoja | Qué se cambia | Cuándo se ve |
|---|---|---|
| **Colegios** | Lista de colegios (columna B), municipio (C), activo `Sí`/`No` (D) | Al entrar de nuevo al formulario |
| **Tareas** | Título, descripción, sesión (1–3) y nombre corto de cada tarea | Al entrar de nuevo al formulario |
| **Textos** | Títulos e insumos de las sesiones, párrafos de la sugerencia y anotación del acta | Al entrar de nuevo al formulario |
| **Perfil** | Grados del año de cada colegio (corrección del administrador) | En la siguiente acta del colegio |

- No cambie la columna A de **Tareas** y **Textos** (ID / Clave): es la que une el texto con el sistema y con el historial.
- Si deja una celda vacía, se usa el texto original del código.
- Agregar una tarea **nueva** (un ID que no existe) sí requiere cambiar `app.js` y `Code.gs`.
- Si cambia el **nombre** de un colegio, use *Editar › Buscar y reemplazar › Todas las hojas* para no perder su historial.

## Mantenimiento

| Quiero cambiar… | Dónde | ¿Qué hago después? |
|---|---|---|
| Textos, tareas, sesiones, cargos, áreas | bloque `CONFIG` al inicio de `docs/app.js` | Commit a `main` (Pages se actualiza solo) |
| Colores y estilos | variables `:root` en `docs/styles.css` | Commit |
| Lista de colegios | hoja **Colegios** | Nada |
| Lógica del servidor (`Code.gs`) | Apps Script | **Implementar › Administrar implementaciones › ✏ Editar › Versión: Nueva versión › Implementar** (así la URL `/exec` no cambia) |
| URL de Apps Script (si creaste una implementación nueva) | Worker de Cloudflare › variable `APPS_SCRIPT_URL` | Deploy del Worker |
| Claves | hoja **Claves** + menú *Guardar claves desde esta hoja* | Avisar a los usuarios |

**ID de tareas:** `c1…c6` (con mallas) y `s1…s5` (sin mallas) enlazan el formulario con la hoja **Progreso**. No los cambies. Si agregas una tarea, usa un ID nuevo en `CONFIG.tareas` (`app.js`), en `TAREAS` (`Code.gs`) y en la hoja **Listas**.

### Cambiar solo la clave de Administrador

En **Claves**, escribe en B2 la clave de Coach **actual** y en B3 la nueva de Administrador; luego *Guardar claves desde esta hoja*. (Si pones una clave de Coach nueva en B2, los coaches tendrán que recibirla.)

### Reiniciar el progreso de un colegio

Portada › **Administrador** › fila del colegio › **Reiniciar progreso** › escribe el nombre exacto › confirmar. Borra progreso, historial, resúmenes y nota de seguimiento de ese colegio; **conserva los PDF archivados**. Es irreversible.

### Sincronizar con clasp (opcional)

```bash
npm install -g @google/clasp
clasp login
cp apps-script/.clasp.json.example .clasp.json   # pon el scriptId (Configuración del proyecto ⚙)
clasp push
```
`.clasp.json` está en `.gitignore`.

---

## Tablets y celulares

- La firma funciona con el dedo, Apple Pencil o S Pen.
- En iPad/iPhone el PDF se abre en vista previa: *Compartir › Guardar en Archivos*.
- Para usarlo como app: menú del navegador › **Agregar a pantalla de inicio**.
- Los iconos GIF son de Icons8: confirma que tu licencia cubra este uso y la atribución requerida.

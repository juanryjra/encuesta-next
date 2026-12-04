# Anexo 1 · Reporte de Sesiones de Ajuste y Alineación Curricular — Compartir NEXT

Formulario web y Excel para el seguimiento de la coordinación académica. Incluye el progreso por colegio, las sesiones de continuidad y la firma táctil. Funciona en Android, iPad, iPhone y computador.

## Contenido

```
anexo1-compartir-next/
├── README.md                ← esta guía
├── SEGURIDAD.md             ← cómo se protegen los datos
├── .gitignore
├── docs/
│   ├── index.html           ← estructura del formulario en GitHub Pages
│   ├── styles.css           ← estilos y adaptación móvil
│   ├── app.js               ← interacción del formulario
│   └── assets/              ← imágenes optimizadas para Pages
├── cloudflare/
│   └── worker.js            ← proxy same-origin para Apps Script
├── apps-script/
│   ├── Code.gs              ← API y acceso a Google Sheets / Drive
│   ├── appsscript.json      ← manifiesto (permisos y zona horaria)
│   └── .clasp.json.example  ← para sincronizar con GitHub usando clasp (opcional)
├── excel/
│   └── ANEXO_1_Seguimiento_Coordinacion_Academica.xlsx   ← plantilla SIN datos y SIN macros
└── assets/
    ├── logo-compartir-next.png
    ├── fondo-compartir-next.png / .jpg   ← imagen de fondo (horizontal)
    ├── fondo-compartir-next-vertical.png ← imagen de fondo (vertical, celular)
    └── fondo.svg                          ← fondo editable
```

## Cómo funciona

1. **Institución Educativa:** se elige de la lista de la hoja **Colegios**. Al elegirla se carga el **historial del colegio**.
2. **Tareas completas:** las que ya están en *Completo* aparecen con 🔒 y **no se pueden editar**. El servidor también lo valida, así que no se pueden cambiar ni desde fuera del formulario.
3. **Tareas incompletas o pendientes:** quedan editables para pasarlas a *Completo*.
4. **Crear sesión de continuidad:** después de la Sesión 3 crea la Sesión 4, 5, etc. Cada una incluye solo las tareas que no se hicieron o quedaron incompletas. En la sesión original esas tareas aparecen como "↪ Continúa en Sesión N".
5. **Generar PDF:** guarda el progreso del colegio en la hoja y genera el reporte en PDF, con las firmas.
6. **Clave del progreso:** el progreso se guarda por **nombre del colegio**, nunca por el nombre del coach.

---

## Paso 1 · Subir el Excel a Google Drive

1. Suba `excel/ANEXO_1_Seguimiento_Coordinacion_Academica.xlsx` a una carpeta **privada** de Drive.
2. Ábralo con **Hojas de cálculo de Google** y luego elija **Archivo › Guardar como Hojas de cálculo de Google**. Apps Script trabaja con la versión de Google, no con el .xlsx.
3. La plantilla incluye 18 colegios precargados en la hoja **Colegios**. Revise o edite la lista en la columna B, desde la fila 2. Si pone «No» en la columna D, el colegio se oculta sin perder su historial.
4. No cambie el nombre de las hojas `Colegios`, `Progreso`, `Historial` ni `Reportes`, ni el de sus encabezados.

> El archivo no tiene macros. Toda la lógica del servidor vive en Apps Script, fuera del archivo.

## Paso 2 · Instalar el Apps Script

1. En la hoja de Google, abra **Extensiones › Apps Script**.
2. Reemplace el contenido de `Código.gs` por el de **`apps-script/Code.gs`**.
3. Si el proyecto todavía contiene un archivo HTML llamado `Index`, elimínelo: la interfaz ahora vive en GitHub y Apps Script solo expone el API.
4. Copie el manifiesto:
   - En **Configuración del proyecto ⚙**, active **"Mostrar el archivo de manifiesto appsscript.json"**.
   - Pegue el contenido de `apps-script/appsscript.json`.
5. Ejecute `configurar()`:
   - Seleccione la función **`configurar`** y pulse **▶ Ejecutar**.
   - Autorice el acceso a la hoja, a los archivos privados de Drive y a las solicitudes de Google API. Si Apps Script lo solicita, habilite el servicio avanzado **Drive API**.
   - La función crea la hoja **Claves** y configura claves iniciales aleatorias.
6. Para elegir tus claves, escribe en **Claves!B2** la clave de coach y en **Claves!B3** la clave administrativa. Deben ser distintas y tener entre 12 y 128 caracteres. Luego usa **Anexo 1 › Guardar claves desde esta hoja**. El script las copia a las propiedades privadas y vacía las dos celdas. Si ya ejecutaste la configuración y todavía no ves la pestaña, recarga la hoja y usa **Anexo 1 › Crear/mostrar hoja Claves**; esta opción solo funciona desde el proyecto Apps Script vinculado a esa hoja.

Guía paso a paso para cambiar la clave administrativa: [`GUIA_CAMBIAR_CONTRASENA_ADMIN.txt`](GUIA_CAMBIAR_CONTRASENA_ADMIN.txt).

La hoja **Claves** sirve para el ingreso inicial y no guarda las contraseñas una vez aplicadas. Mientras las escribes, cualquier editor del archivo podría verlas o consultar el historial de versiones; configura las claves solo como propietario y no compartas el archivo durante ese paso. La clave de coach se comparte con los coaches. La clave administrativa se entrega solo al administrador, quien entra por la portada para revisar avances, guardar notas de seguimiento y descargar PDF. La portada usa los logos de `assets/` y los iconos GIF de Icons8, incluye efectos al pasar el mouse y un sonido opcional que solo se reproduce si se activa; confirma que tu licencia de Icons8 cubra este uso y cualquier atribución requerida. Los PDF nuevos generados con conexión se guardan en Drive privado; los PDF anteriores no se pueden recuperar desde la aplicación.

### Reiniciar el progreso de un colegio

1. En la portada, entra por **Administrador** e inicia sesión con la clave administrativa.
2. En la fila del colegio que corresponda, pulsa **Reiniciar progreso**.
3. Revisa el nombre mostrado, escríbelo exactamente en el cuadro de confirmación y pulsa **Reiniciar progreso**.

La acción elimina el avance actual, su historial de cambios, los resúmenes de sesiones y la nota de seguimiento de ese colegio. **Los PDF archivados se conservan.** El reinicio es irreversible; confirma el colegio antes de continuar. No borra al instante los borradores locales de dispositivos desconectados. Cuando una pestaña antigua de Coach consulta o intenta guardar después del reinicio, el servidor rechaza el progreso obsoleto y actualiza el estado antes de permitir nuevos guardados. Para esta función no hace falta volver a ejecutar `configurar()` ni cambiar las claves.

Para actualizar el servidor de una instalación existente, copia `apps-script/Code.gs` en `Código.gs` y publica una **nueva versión** desde **Implementar › Administrar implementaciones**. No copies HTML en Apps Script ni vuelvas a ejecutar `configurar()` solo por cambios visuales. Los cambios de interfaz se hacen en `docs/index.html`, `docs/styles.css`, `docs/app.js` y `docs/assets/`; si cambia la implementación de Apps Script, actualiza `APPS_SCRIPT_URL` en Cloudflare.

## Paso 3 · Publicar el API en Apps Script

1. Abra **Implementar › Nueva implementación › Tipo: Aplicación web**.
2. En **Ejecutar como**, elija **Yo**.
3. En **Quién tiene acceso**, elija **Cualquier persona**: el Worker no inicia sesión en Google.
4. Copie la URL de la implementación y configúrela como `APPS_SCRIPT_URL` en Cloudflare. No compartas esa dirección con los coaches: ellos entran por `https://actanext.juteach.org/` y usan solo la clave de acceso.

Apps Script no sirve la interfaz: `GET /exec` devuelve un estado JSON y `POST /exec` procesa el API. Desde GitHub Pages, el Worker recibe las solicitudes del mismo origen y las reenvía al servidor.

## Paso 4 · Publicar la interfaz de GitHub Pages

El repositorio contiene la interfaz y el código, pero no los datos de colegios ni las claves. GitHub Pages publica la página en [actanext.juteach.org](https://actanext.juteach.org/). El HTML, el CSS, JavaScript y las imágenes están bajo `docs/`. La interfaz envía solicitudes a `/api` en el mismo dominio; Cloudflare las reenvía a Apps Script sin abrir otra pestaña ni mostrar la URL de Google en el navegador. Las solicitudes y claves transitan por Cloudflare; el Worker no registra ni almacena el contenido de los cuerpos.

1. En GitHub, vaya a **Settings › Pages › Deploy from a branch** y elija `main` y la carpeta `/docs`. El dominio personalizado `actanext.juteach.org` debe estar asociado a Pages.
2. En Cloudflare DNS, mantenga el registro CNAME `actanext` hacia `juanryjra.github.io` y active **Proxied** (nube naranja) para que la ruta del Worker pueda interceptar `/api`.
3. En **Workers & Pages**, cree un Worker usando `cloudflare/worker.js`.
4. En los ajustes del Worker, agregue la variable `APPS_SCRIPT_URL` con la URL `/exec` de la implementación de Apps Script. No la escriba en el HTML ni en una variable del navegador.
5. Asocie al Worker la ruta `actanext.juteach.org/api*`. El Worker solo acepta solicitudes `POST` del origen `https://actanext.juteach.org` y las reenvía al dominio fijo de Apps Script.
6. La implementación de Apps Script debe permitir el acceso **Cualquier persona** para que el Worker pueda conectarse sin una sesión de Google. Las operaciones siguen protegidas por las claves de Coach y Administrador; no publique esas claves en el código.

Activa y prueba el Worker antes de desplegar la interfaz en `main`. Si cambia la URL de Apps Script, actualiza la variable `APPS_SCRIPT_URL` en Cloudflare. `GET /api` debe responder con el mensaje de método no permitido del Worker; la interfaz usa `POST /api`.

### Sincronizar GitHub ↔ Apps Script con clasp (opcional)

```bash
npm install -g @google/clasp
clasp login
cp apps-script/.clasp.json.example .clasp.json   # ponga el scriptId (Configuración del proyecto ⚙)
clasp push        # sube apps-script/ a Apps Script
```

`.clasp.json` está en `.gitignore` para que no se suba al repositorio.

---

## Editar textos y opciones

| Qué cambiar | Formulario web (`docs/`) | Excel |
|---|---|---|
| Textos de tareas, sesiones, sugerencia, anotación | bloque `CONFIG` al inicio de `docs/app.js` | hoja **Listas** |
| Cargos, áreas, duraciones | `CONFIG.cargos`, `CONFIG.areas`, `CONFIG.duraciones` | hoja **Listas** |
| Colores y estilos | variables `:root` al inicio de `docs/styles.css` | — |
| Lista de colegios | hoja **Colegios** (no se edita en el código) | hoja **Colegios** |

**Importante:** los ID de las tareas (`c1…c6` con mallas, `s1…s5` sin mallas) enlazan todo con la hoja **Progreso**:
- No los cambie.
- Si agrega una tarea, póngale un ID nuevo en `CONFIG.tareas` (formulario), en `TAREAS` (`Code.gs`) y en la hoja **Listas**.
- Los cambios en `docs/` se publican con GitHub Pages. Los cambios en `apps-script/Code.gs` requieren crear una **nueva versión** en **Implementar › Administrar implementaciones › Editar › Nueva versión**.

## Uso del Excel sin el formulario web

La hoja **Anexo 1** del Excel también funciona sola:
- Tiene el selector de colegio, las listas desplegables y la Sesión 4 de continuidad.
- **Lee** la hoja **Progreso** para mostrar 🔒 en las tareas ya completas.
- **No escribe** en **Progreso**, porque eso requeriría macros. El progreso se registra desde el formulario web.

## Tablets y celulares

- Android (Chrome) e iPad/iPhone (Safari): la firma funciona con el dedo o con un lápiz (Apple Pencil, S Pen).
- El PDF se abre o se descarga con el botón **Abrir / descargar PDF**. En iPad/iPhone se abre la vista previa, desde donde puede usar *Compartir › Guardar en Archivos*.
- Para tenerlo como app en tableta o celular, en el menú del navegador elija **Agregar a pantalla de inicio**.

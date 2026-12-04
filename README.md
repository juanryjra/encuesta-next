# Anexo 1 · Reporte de Sesiones de Ajuste y Alineación Curricular — Compartir NEXT

Formulario web y Excel para el seguimiento de la coordinación académica. Incluye el progreso por colegio, las sesiones de continuidad y la firma táctil. Funciona en Android, iPad, iPhone y computador.

## Contenido

```
anexo1-compartir-next/
├── README.md                ← esta guía
├── SEGURIDAD.md             ← cómo se protegen los datos
├── .gitignore
├── docs/
│   └── index.html           ← página de entrada de GitHub Pages (opcional)
├── apps-script/
│   ├── Code.gs              ← servidor (Google Apps Script)
│   ├── Index.html           ← el mismo formulario, para servirlo desde Apps Script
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
3. Cree un archivo HTML con **＋ › HTML** y llámelo exactamente **`Index`**. Pegue el contenido de **`apps-script/Index.html`**.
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

Para actualizar una instalación existente, copia `apps-script/Code.gs` en `Código.gs` y `apps-script/Index.html` en el archivo HTML `Index`. No es necesario ejecutar `configurar()`, cambiar las claves ni modificar el manifiesto para publicar la función de reinicio. Luego, en **Implementar › Administrar implementaciones**, edita la implementación y publica una **nueva versión**. Si cambia la URL de despliegue, actualiza el enlace de entrada en `docs/index.html`. En una instalación nueva, sigue todos los pasos de instalación anteriores.

## Paso 3 · Publicar el formulario (recomendado: desde Apps Script)

1. Abra **Implementar › Nueva implementación › Tipo: Aplicación web**.
2. En **Ejecutar como**, elija **Yo**.
3. En **Quién tiene acceso**, elija **Cualquier usuario de *su organización*** si usa Google Workspace. Es lo más seguro. Si no, elija **Cualquier usuario con una cuenta de Google**.
4. Copie la URL `https://script.google.com/macros/s/…/exec` y compártala con los coaches junto con la clave, por canales separados.

En este modo el formulario y los datos nunca salen de Google.

## Paso 4 (opcional) · Usar un enlace de GitHub Pages

El repositorio solo contiene **código**. No contiene datos de colegios, nombres ni claves. La dirección pública de GitHub Pages es [project.juteach.org/encuesta-next](https://project.juteach.org/encuesta-next/). Conserva ese dominio como página de entrada y su botón abre la aplicación de Apps Script en otra pestaña. La interfaz se ejecuta en Apps Script para usar `google.script.run`; alojarla en GitHub Pages y llamar al servidor directamente puede fallar porque el navegador bloquea la solicitud entre dominios por CORS.

1. Suba esta carpeta a un repositorio de GitHub.
2. `docs/index.html` muestra una página de entrada con un botón hacia la URL `/exec` de la aplicación web. Si crea una implementación nueva, actualice el `href` de ese botón.
3. En Apps Script, cree una implementación con **Quién tiene acceso: Cualquier persona**. Así la página de GitHub puede conectarse, y los datos siguen protegidos por la **clave de acceso**.
4. En GitHub, vaya a **Settings › Pages › Deploy from a branch** y elija `main` y la carpeta `/docs`.

Si al abrir la URL `/exec` aparece **“No se encontró el archivo HTML llamado Index”**, actualiza `Código.gs` desde `apps-script/Code.gs` y publica una nueva versión. `doGet()` intentará servir la copia pública de `apps-script/Index.html` como respaldo. Para que la interfaz quede alojada también dentro del proyecto y no dependa de GitHub, crea allí un archivo con **＋ › HTML**, nómbralo exactamente `Index` (sin escribir `.html`) y pega el contenido de `apps-script/Index.html`.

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

| Qué cambiar | Formulario web (`Index.html` / `docs/index.html`) | Excel |
|---|---|---|
| Textos de tareas, sesiones, sugerencia, anotación | bloque `CONFIG` al inicio del `<script>` | hoja **Listas** |
| Cargos, áreas, duraciones | `CONFIG.cargos`, `CONFIG.areas`, `CONFIG.duraciones` | hoja **Listas** |
| Colores | variables `:root` al inicio del `<style>` | — |
| Lista de colegios | hoja **Colegios** (no se edita en el código) | hoja **Colegios** |

**Importante:** los ID de las tareas (`c1…c6` con mallas, `s1…s5` sin mallas) enlazan todo con la hoja **Progreso**:
- No los cambie.
- Si agrega una tarea, póngale un ID nuevo en `CONFIG.tareas` (formulario), en `TAREAS` (`Code.gs`) y en la hoja **Listas**.
- Después de editar `Index.html` o `Code.gs`, cree una **nueva versión** de la implementación en **Implementar › Gestionar implementaciones › Editar › Nueva versión**.

## Uso del Excel sin el formulario web

La hoja **Anexo 1** del Excel también funciona sola:
- Tiene el selector de colegio, las listas desplegables y la Sesión 4 de continuidad.
- **Lee** la hoja **Progreso** para mostrar 🔒 en las tareas ya completas.
- **No escribe** en **Progreso**, porque eso requeriría macros. El progreso se registra desde el formulario web.

## Tablets y celulares

- Android (Chrome) e iPad/iPhone (Safari): la firma funciona con el dedo o con un lápiz (Apple Pencil, S Pen).
- El PDF se abre o se descarga con el botón **Abrir / descargar PDF**. En iPad/iPhone se abre la vista previa, desde donde puede usar *Compartir › Guardar en Archivos*.
- Para tenerlo como app en tableta o celular, en el menú del navegador elija **Agregar a pantalla de inicio**.

# Anexo 1 · Reporte de Sesiones de Ajuste y Alineación Curricular — Compartir NEXT

Formulario web y Excel para el seguimiento de la coordinación académica. Incluye el progreso por colegio, las sesiones de continuidad y la firma táctil. Funciona en Android, iPad, iPhone y computador.

## Contenido

```
anexo1-compartir-next/
├── README.md                ← esta guía
├── SEGURIDAD.md             ← cómo se protegen los datos
├── .gitignore
├── docs/
│   └── index.html           ← formulario para GitHub Pages (opcional)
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
5. Ejecute la clave inicial:
   - Seleccione la función **`configurar`** y pulse **▶ Ejecutar**.
   - Autorice los permisos.
   - En el **Registro de ejecución** aparecerá la **clave de acceso**.
   - Desde la hoja también puede verla en el menú **Anexo 1 › Ver clave de acceso**.

## Paso 3 · Publicar el formulario (recomendado: desde Apps Script)

1. Abra **Implementar › Nueva implementación › Tipo: Aplicación web**.
2. En **Ejecutar como**, elija **Yo**.
3. En **Quién tiene acceso**, elija **Cualquier usuario de *su organización*** si usa Google Workspace. Es lo más seguro. Si no, elija **Cualquier usuario con una cuenta de Google**.
4. Copie la URL `https://script.google.com/macros/s/…/exec` y compártala con los coaches junto con la clave, por canales separados.

En este modo el formulario y los datos nunca salen de Google.

## Paso 4 (opcional) · Publicar el formulario en GitHub Pages

El repositorio solo contiene **código**. No contiene datos de colegios, nombres ni claves.

1. Suba esta carpeta a un repositorio de GitHub.
2. `docs/index.html` ya está configurado con la URL de la aplicación web. Si crea una implementación nueva, actualice el valor de `apiUrl` en ese archivo.
3. En Apps Script, cree una implementación con **Quién tiene acceso: Cualquier persona**. Así la página de GitHub puede conectarse, y los datos siguen protegidos por la **clave de acceso**.
4. En GitHub, vaya a **Settings › Pages › Deploy from a branch** y elija `main` y la carpeta `/docs`.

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

# Seguridad y privacidad

## Dónde viven los datos

| Dato | Dónde se guarda | Quién lo ve |
|---|---|---|
| Lista de colegios | Hoja de Google **privada** (Drive del propietario) | Solo quien tenga acceso a la hoja |
| Progreso, historial y resumen de reportes | Misma hoja privada (`Progreso`, `Historial`, `Reportes`) | Solo quien tenga acceso a la hoja |
| Borrador del formulario (nombres, firmas) | `localStorage` del navegador del dispositivo | Solo ese dispositivo |
| Clave de acceso | Propiedades del script (servidor) y `sessionStorage` (pestaña abierta) | Propietario y coaches autorizados |
| Código del formulario y del servidor | GitHub | Público si el repositorio es público: **no contiene datos** |

**Nunca** suba a GitHub la hoja con datos ni exportaciones con nombres. `.gitignore` bloquea `*.pdf`, `*.csv`, carpetas `datos/` y archivos `*_datos.xlsx`.

## Protecciones incluidas

- **Clave de acceso obligatoria:** se pide en cada llamada al servidor, tanto dentro de Apps Script como desde GitHub Pages. La clave no está escrita en el código, sino en *Propiedades del script*.
- **Freno a la fuerza bruta:** cada intento fallido tarda; después de 10 intentos fallidos, el servidor se bloquea 15 minutos.
- **Colegios en lista blanca:** solo se guardan colegios que existen en la hoja `Colegios` y que están activos.
- **Tareas completas bloqueadas en el servidor:** aunque alguien manipule la página, el servidor ignora cualquier cambio a una tarea en *Completo*.
- **Validación de entradas:**
  - Solo se aceptan los ID de tarea y los estados conocidos.
  - Los textos se recortan.
  - Se neutralizan las fórmulas: un texto que empiece con `=`, `+`, `-` o `@` se guarda como texto.
- **Bloqueo de concurrencia:** `LockService` evita que dos coaches sobrescriban datos al guardar al mismo tiempo.
- **Funciones de administración protegidas:** `configurar`, `rotarClave` y `mostrarClave` solo las ejecuta el propietario. Desde el navegador no se pueden llamar.
- **Minimización de datos:**
  - La hoja `Reportes` no guarda nombres de participantes ni firmas.
  - El progreso no guarda el nombre del coach.
  - Los nombres y las firmas quedan solo en el PDF que genera el coach.
- **Protecciones de la página:**
  - La página publicada en GitHub incluye *Content-Security-Policy*: solo se conecta a Google Apps Script y a las fuentes y librería necesarias.
  - Incluye `noindex` para no aparecer en buscadores y `no-referrer`.
  - La versión de Apps Script no se puede incrustar en otros sitios (X-Frame-Options).

## Buenas prácticas para el equipo

1. Comparta la **URL** y la **clave** por canales distintos.
2. Cambie la clave cuando alguien salga del equipo con **Anexo 1 › Generar nueva clave** o ejecutando `rotarClave()`.
3. En dispositivos compartidos, pulse **Limpiar formulario** al terminar. Así se borra el borrador con nombres y firmas. El historial de los colegios no se pierde.
4. Si usa Google Workspace, publique el Web App con acceso **solo para su organización**.
5. Revise de vez en cuando quién tiene acceso a la hoja en Drive (**Compartir**).
6. Para revocar todo de inmediato, use **Implementar › Gestionar implementaciones › Archivar**.

## Límites conocidos

- Si publica en GitHub Pages, el Web App debe permitir el acceso a **Cualquier persona**. En ese caso la clave es la única barrera, así que use una clave larga y rótela.
- El generador de PDF (`html2pdf.js`) se carga desde `cdnjs.cloudflare.com`. Sin internet, el formulario usa la impresión del navegador (*Guardar como PDF*).

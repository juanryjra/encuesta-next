# Puesta en marcha en https://actanext.juteach.org

Datos de tu instalación:

| | Valor |
|---|---|
| Repositorio | `juanryjra/encuesta-next` |
| Subdominio | `actanext.juteach.org` |
| DNS en Cloudflare | `CNAME actanext → juanryjra.github.io` |

## Cómo queda

```
Usuario (Android · iPhone · iPad · Windows)
   │  https://actanext.juteach.org   ← lo único que se ve
   ▼
Cloudflare  ─ Worker (ruta actanext.juteach.org/*)
   ├─ /, /styles.css, /assets/…  →  GitHub Pages (la página) + cabeceras de seguridad
   └─ /api (POST)  →  Apps Script /exec  (+ secreto PROXY_SECRET + IP del usuario)
                         └─ toda la lógica y las validaciones → tu Hoja de Google y Drive
```

---

## 1 · Apps Script (en tu hoja de cálculo)

1. **Extensiones › Apps Script**. Reemplaza `Código.gs` por `apps-script/Code.gs` y el manifiesto por `apps-script/appsscript.json`.
2. Ejecuta **`configurar`** (▶) y autoriza los permisos. Así se crean las claves, la carpeta privada de PDF y el **PROXY_SECRET**.
3. Recarga la hoja. Escribe las claves en la hoja **Claves** y luego usa **Anexo 1 › Guardar claves desde esta hoja**.
4. Ve a **Implementar › Nueva implementación › Aplicación web**, con *Ejecutar como: Yo* y *Acceso: Cualquier persona*. Copia la URL **`/exec`**.
5. Usa **Anexo 1 › Ver secreto para Cloudflare (PROXY_SECRET)** y copia ese valor.

> La URL `/exec` y el secreto se guardan **solo en Cloudflare**, nunca en GitHub.

## 2 · GitHub (`juanryjra/encuesta-next`)

1. Reemplaza el contenido del repositorio por el de esta carpeta y haz commit en `main`.
   - `docs/CNAME` ya contiene `actanext.juteach.org`.
   - `docs/config.js` ya contiene `apiUrl: "/api"`.
2. Ve a **Settings › Pages**: *Deploy from a branch* › `main` › `/docs` (como en tu captura).
3. En **Custom domain**, escribe `actanext.juteach.org` y pulsa **Save**.

## 3 · Cloudflare · DNS y certificado (el orden importa)

1. Ve a **juteach.org › DNS › Records** y revisa el registro `actanext`:
   - Tipo **CNAME**, destino **`juanryjra.github.io`** (no `project.juteach.org`).
   - Ponlo en **DNS only (nube gris)** por ahora.
2. En GitHub › Pages, espera a ver ✅ *DNS check successful* y marca **Enforce HTTPS**. Puede tardar minutos u horas; si no avanza, pulsa *Remove*, guarda y vuelve a escribir el dominio.
3. Vuelve a Cloudflare y cambia el registro a **Proxied (nube naranja)**.
4. En **SSL/TLS › Overview**, elige el modo **Full**.
5. En **SSL/TLS › Edge Certificates**, activa **Always Use HTTPS**.

## 4 · Cloudflare · Worker

1. Ve a **Workers & Pages › Create › Create Worker**, ponle de nombre `actanext` y pulsa **Deploy**.
2. Entra a **Edit code**, pega `cloudflare/worker.js` y pulsa **Deploy**.
3. En **Settings › Variables and Secrets**, crea estas tres variables:

   | Nombre | Tipo | Valor |
   |---|---|---|
   | `APPS_SCRIPT_URL` | **Secret** | la URL `/exec` del paso 1 |
   | `PROXY_SECRET` | **Secret** | el valor del menú *Ver secreto para Cloudflare* |
   | `APP_ORIGIN` | Text | `https://actanext.juteach.org` |

4. En **Settings › Domains & Routes › Add › Route**, elige la zona `juteach.org` y escribe la ruta **`actanext.juteach.org/*`**.
   > Debe ser **Route**, no *Custom Domain*: la ruta deja que la página siga saliendo de GitHub.

## 5 · Cloudflare · Límite de velocidad (opcional, recomendado)

En **Security › Security rules › Rate limiting rules › Create rule**:

- **Si:** *URI Path* `equals` `/api`
- **Contar por:** IP
- **Límite:** 30 solicitudes cada 10 segundos
- **Acción:** Block

El plan gratuito incluye 1 regla. Con esto, un atacante no puede ni siquiera llegar a probar claves de forma masiva.

## 6 · Probar

| Prueba | Esperado |
|---|---|
| `https://actanext.juteach.org` | Portada, con candado y tu dominio en la barra |
| `https://actanext.juteach.org/api` (abrir en el navegador) | `{"error":"Método no permitido."}` |
| Abrir la URL `/exec` en el navegador | `{"servicio":…,"estado":"activo"}`. Si alguien intenta **usarla** directamente, recibe `Solicitud inválida` |
| Coach con su clave | «Conectado a la hoja de colegios» y la lista de colegios |
| Administrador | Tablero de avance |
| **En un iPhone o iPad real** (Safari) | Firmar con el dedo, *Generar PDF* › *Abrir / descargar PDF* › *Compartir › Guardar en Archivos* |
| [securityheaders.com](https://securityheaders.com) con tu dominio | Calificación A |

## Problemas frecuentes

| Síntoma | Solución |
|---|---|
| `Solicitud inválida` en todo | El `PROXY_SECRET` del Worker no coincide con el de Apps Script; vuelve a copiarlo |
| «Origen no permitido» | `APP_ORIGIN` debe ser exactamente `https://actanext.juteach.org` |
| «El Worker no está configurado» | Falta `APPS_SCRIPT_URL` o `PROXY_SECRET` |
| La página carga pero `/api` da 404 de GitHub | La ruta del Worker no está creada o la nube está gris |
| Bucle de redirección o error 525/526 | SSL/TLS debe estar en **Full** |
| GitHub no deja marcar *Enforce HTTPS* | Pon la nube gris, espera el certificado y vuelve a ponerla naranja |

## Mantenimiento

- **Cambios visuales** (`docs/`): haz commit en GitHub y listo.
- **Cambios en `Code.gs`:** *Implementar › Administrar implementaciones › ✏ › Nueva versión*. La URL no cambia y Cloudflare no se toca.
- **Para cambiar el secreto:** usa *Anexo 1 › Generar nuevo secreto para Cloudflare* y pega el valor nuevo en el Worker.
- **Para cortar todo el acceso de inmediato:** desactiva la ruta del Worker o archiva la implementación de Apps Script.

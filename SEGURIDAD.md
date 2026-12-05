# Seguridad y privacidad · actanext.juteach.org

## Capas de protección

```
Navegador ─► [1] Cloudflare: HTTPS, DDoS, límite de velocidad
          ─► [2] Worker: origen permitido, tamaño, formato, cabeceras de seguridad
          ─► [3] Apps Script: secreto del Worker, clave Coach/Admin, reglas y validaciones
          ─► [4] Hoja y Drive privados
```

| Capa | Qué impide |
|---|---|
| **Cloudflare** | Tráfico sin cifrar (Always Use HTTPS + HSTS), ataques de volumen y ráfagas a `/api` (regla de límite por IP) |
| **Worker** | Llamadas desde otros sitios (solo `Origin: https://actanext.juteach.org`), métodos distintos de `POST`, cuerpos de más de 8 MB, JSON inválido. Añade cabeceras: `Strict-Transport-Security`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`, `no-referrer`, `Permissions-Policy` |
| **Secreto `PROXY_SECRET`** | Apps Script **rechaza toda llamada que no venga del Worker**. Aunque alguien descubra la URL `/exec`, no puede usarla. El navegador nunca conoce el secreto: lo agrega el Worker |
| **Claves** | Sin clave de Coach no se lee ni se guarda nada. Las funciones del tablero exigen la clave de Administrador, que es distinta |
| **Fuerza bruta** | Cada fallo tarda 400 ms; **10 fallos bloquean a ese dispositivo (IP) 15 min** sin afectar a los demás. Hay un freno general de 100 fallos por cada 15 minutos ante ataques desde muchas IP |
| **Reglas en el servidor** | Toda la lógica está en Apps Script y no se puede saltar desde el navegador: solo colegios activos de la hoja `Colegios`, solo ID de tarea y estados válidos, **las tareas completas no se pueden modificar**, los reinicios exigen confirmación con el nombre exacto |
| **Datos** | Fórmulas neutralizadas (`=`, `+`, `-`, `@`), textos recortados, PDF de máximo 5 MB y verificados como PDF, `LockService` contra escrituras simultáneas |
| **Página** | CSP: solo scripts propios (sin CDN) y solo conexiones al mismo dominio (`connect-src 'self'`); textos escapados; clave solo en la pestaña abierta; `noindex` |

## Dónde vive cada cosa

| Elemento | Dónde | ¿Público? |
|---|---|---|
| HTML, CSS, JS, logos | GitHub (`docs/`) | Sí, sin datos ni secretos |
| URL `/exec`, `PROXY_SECRET` | Variables **Secret** del Worker | No |
| Claves Coach / Admin, `PROXY_SECRET` | *Propiedades del script* | No |
| Colegios, progreso, historial, reportes, seguimiento | Hoja de Google privada | No |
| PDF | Carpeta privada de Drive | No |
| Borrador con nombres y firmas | `localStorage` del dispositivo | Solo ese dispositivo |

## Límites honestos

1. Quien tenga la **clave de Coach** puede hacer lo que hace un coach. Comparte las claves solo con las personas autorizadas y cámbialas cuando alguien salga del equipo.
2. Cloudflare descifra el tráfico para poder enrutarlo: las solicitudes y las claves pasan por Cloudflare. El Worker no guarda ni registra el contenido.
3. Entre Cloudflare y GitHub se usa el modo **Full**, que cifra la conexión, pero no valida estrictamente el certificado de GitHub. Esto es necesario porque GitHub renueva su certificado. Solo afecta a la página pública, no a los datos, que van a Google por HTTPS validado.

## Buenas prácticas

1. Comparte la dirección y la clave por canales distintos.
2. Cambia las claves desde la hoja **Claves** y renueva el secreto de Cloudflare si sospechas una filtración.
3. En dispositivos compartidos, pulsa **Limpiar formulario** al terminar.
4. Revisa periódicamente quién tiene acceso a la hoja.
5. **Para cortar el acceso de inmediato:** desactiva la ruta del Worker o archiva la implementación de Apps Script.

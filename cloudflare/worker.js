/**
 * ActasNext · Worker de Cloudflare para https://actanext.juteach.org
 * ------------------------------------------------------------------
 * Ruta del Worker:  actanext.juteach.org/*
 *
 *  /api  (POST)  → reenvía a Apps Script (/exec) añadiendo:
 *                  · PROXY_SECRET  (Apps Script rechaza todo lo que no lo traiga)
 *                  · la IP del usuario (para bloquear la fuerza bruta por dispositivo)
 *  todo lo demás → GitHub Pages (la página), añadiendo cabeceras de seguridad.
 *
 * Variables del Worker (Settings › Variables and Secrets):
 *   APPS_SCRIPT_URL  Secret  URL de la aplicación web que termina en /exec
 *   PROXY_SECRET     Secret  el valor del menú "Anexo 1 › Ver secreto para Cloudflare"
 *   APP_ORIGIN       Text    https://actanext.juteach.org
 */
const MAX_BODY_BYTES = 8 * 1024 * 1024;

const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-Robots-Tag": "noindex, nofollow"
};

function jsonResponse(body, status, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      ...SECURITY_HEADERS,
      ...extraHeaders
    }
  });
}

function validAppsScriptUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && url.hostname === "script.google.com"
      && !url.port && !url.username && !url.password && !url.search && !url.hash
      && /^\/macros\/s\/[^/]+\/exec$/.test(url.pathname);
  } catch {
    return false;
  }
}

/* ---------- /api → Apps Script ---------- */
async function handleApi(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Método no permitido." }, 405, { Allow: "POST" });
  }
  if (!env.APP_ORIGIN || request.headers.get("Origin") !== env.APP_ORIGIN) {
    return jsonResponse({ error: "Origen no permitido." }, 403);
  }
  const contentType = (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "text/plain") {
    return jsonResponse({ error: "Tipo de contenido no permitido." }, 415);
  }
  if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY_BYTES) {
    return jsonResponse({ error: "La solicitud supera el tamaño permitido." }, 413);
  }
  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: "La solicitud supera el tamaño permitido." }, 413);
  }

  let payload;
  try {
    payload = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return jsonResponse({ error: "La solicitud no contiene JSON válido." }, 400);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload) || typeof payload.action !== "string") {
    return jsonResponse({ error: "La solicitud no tiene el formato esperado." }, 400);
  }
  if (!validAppsScriptUrl(env.APPS_SCRIPT_URL) || !env.PROXY_SECRET) {
    return jsonResponse({ error: "El Worker no está configurado (APPS_SCRIPT_URL / PROXY_SECRET)." }, 500);
  }

  // Solo se reenvían los campos conocidos; el secreto y la IP los pone el Worker, nunca el navegador.
  const forward = {
    action: payload.action,
    key: payload.key,
    data: payload.data,
    proxy: env.PROXY_SECRET,
    ip: request.headers.get("CF-Connecting-IP") || ""
  };

  try {
    const upstream = await fetch(env.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(forward),
      redirect: "follow"
    });
    if (!upstream.ok) {
      return jsonResponse({ error: "El servidor de Apps Script no respondió correctamente." }, 502);
    }
    return new Response(await upstream.text(), {
      status: 200,
      headers: { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS }
    });
  } catch {
    return jsonResponse({ error: "No fue posible conectar con Apps Script." }, 502);
  }
}

/* ---------- resto → GitHub Pages con cabeceras de seguridad ---------- */
async function handleSite(request) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Método no permitido", { status: 405, headers: { Allow: "GET, HEAD", ...SECURITY_HEADERS } });
  }
  const origin = await fetch(request);           // en una ruta, esto va al origen del DNS (GitHub Pages)
  const response = new Response(origin.body, origin);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) response.headers.set(k, v);
  return response;
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return pathname === "/api" ? handleApi(request, env) : jsonResponse({ error: "No encontrado." }, 404);
    }
    return handleSite(request);
  }
};

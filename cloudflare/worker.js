const APP_ORIGIN = "https://actanext.juteach.org";
const MAX_BODY_BYTES = 8 * 1024 * 1024;

function jsonResponse(body, status, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders
    }
  });
}

function validAppsScriptUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && url.hostname === "script.google.com"
      && !url.port
      && !url.username
      && !url.password
      && !url.search
      && !url.hash
      && /^\/macros\/s\/[^/]+\/exec$/.test(url.pathname);
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== "/api") return new Response("Not found", { status: 404 });

    if (request.method !== "POST") {
      return jsonResponse({ error: "Método no permitido." }, 405, { Allow: "POST" });
    }

    if (request.headers.get("Origin") !== APP_ORIGIN) {
      return jsonResponse({ error: "Origen no permitido." }, 403);
    }

    const contentType = (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    if (contentType !== "text/plain") {
      return jsonResponse({ error: "Tipo de contenido no permitido." }, 415);
    }

    const declaredLength = Number(request.headers.get("Content-Length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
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

    if (!validAppsScriptUrl(env.APPS_SCRIPT_URL)) {
      return jsonResponse({ error: "Falta configurar la URL del Web App de Apps Script en Cloudflare." }, 500);
    }

    try {
      const upstream = await fetch(env.APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow"
      });
      if (!upstream.ok) {
        return jsonResponse({ error: "El servidor de Apps Script no respondió correctamente." }, 502);
      }

      const responseBody = await upstream.text();
      return new Response(responseBody, {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type": "application/json; charset=utf-8",
          "X-Content-Type-Options": "nosniff"
        }
      });
    } catch {
      return jsonResponse({ error: "No fue posible conectar con Apps Script." }, 502);
    }
  }
};

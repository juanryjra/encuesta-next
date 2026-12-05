/* =====================================================================
   CONFIGURACIÓN DE CONEXIÓN — el único archivo que debes editar
   ---------------------------------------------------------------------
   Pega aquí la URL de la aplicación web de Apps Script
   (Implementar › Administrar implementaciones › URL que termina en /exec).

   Ejemplo:
     apiUrl: "https://script.google.com/macros/s/AKfycbx.../exec"

   Si lo dejas vacío, el formulario funciona SIN conexión
   (el progreso se guarda solo en el dispositivo).

   Si usas un dominio propio con el Worker de Cloudflare (carpeta opcional/),
   escribe: apiUrl: "/api"

   ⚠ Aquí NO van claves ni contraseñas. Las claves viven solo en
   las Propiedades del script de Apps Script.
   ===================================================================== */
window.APP_CONFIG = Object.freeze({
  apiUrl: "/api"
});

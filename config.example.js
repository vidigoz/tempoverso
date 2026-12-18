/* ==========================================================
   CONFIGURACIÓN DEL BURGO
   - Vacío = MODO LOCAL (sin servidor, ideal para desarrollar).
   - Con tus datos de Supabase = MODO EN LÍNEA (multijugador real).
   La "anon key" es pública por diseño: la seguridad la ponen
   las reglas (RLS) de supabase/schema.sql.
   ========================================================== */
window.BURGO_CONFIG = {
  supabaseUrl: "",      // ej. "https://abcdxyz.supabase.co"
  supabaseAnonKey: ""   // Project Settings → API → anon public
};

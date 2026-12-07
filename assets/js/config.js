/* ============================================================
   JasminLearna — site configuration
   ------------------------------------------------------------
   DEPLOYMENT STEP (see README.md):
   1. Create a free Supabase project at https://supabase.com
   2. In Supabase: Project Settings -> API
   3. Replace the two placeholder values below with your
      Project URL and your anon (public) key.

   The anon key is safe to expose in frontend code — all write
   access is controlled by Row Level Security policies in
   supabase/schema.sql. NEVER put the service_role key here.

   Until these values are replaced, the public site renders from
   the embedded fallback content in assets/js/data.js, and the
   admin page shows a "setup pending" notice. Nothing is
   fake-saved in fallback mode.
   ============================================================ */
window.JL_CONFIG = {
  SUPABASE_URL: "https://vvormthlgbzjmppvnrqo.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_nl9HRAzRbnO8gAPzPa3zKA_nAZ1CHQ9", // publishable (anon) public key — safe in frontend, RLS controls access
  SITE_NAME: "JasminLearna",
  SITE_TAGLINE: "Learn English with Confidence",
  SITE_URL: "https://salmankhanllc.github.io/jasminlearna" // used for canonical/OG URLs
};

window.JL_isConfigured = function () {
  return (
    window.JL_CONFIG.SUPABASE_URL &&
    window.JL_CONFIG.SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
    window.JL_CONFIG.SUPABASE_ANON_KEY &&
    window.JL_CONFIG.SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY"
  );
};

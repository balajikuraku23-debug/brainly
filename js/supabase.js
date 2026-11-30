// One shared Supabase client for every page. Requires the Supabase script and config.js to load first.
(function () {
  const cfg = window.CREX_CONFIG || {};
  const configured = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes('YOUR-') && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes('YOUR-');
  window.sb = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  window.sbReady = !!window.sb;
  if (!window.sb) console.warn('Supabase is not configured. Fill in js/config.js.');
})();

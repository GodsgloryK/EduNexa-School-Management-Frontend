(function () {
  const DEFAULTS = {
    API_BASE_URL: 'http://localhost:8000/api/v1',
    APP_ENV: 'local'
  };

  // Allow runtime injection (e.g., local demo or hosting) without hardcoding secrets.
  const runtime = window.__APP_CONFIG__ || {};

  window.APP_CONFIG = Object.freeze({
    API_BASE_URL: runtime.API_BASE_URL || DEFAULTS.API_BASE_URL,
    APP_ENV: runtime.APP_ENV || DEFAULTS.APP_ENV
  });
})();

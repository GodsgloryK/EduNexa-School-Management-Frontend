// Runtime config for deployed environments.
// For production, copy this file during deployment or replace values via hosting rewrite.
// Keep secrets out of this file (frontend must never contain API keys).
window.__APP_CONFIG__ = window.__APP_CONFIG__ || {
  // Set to your Render backend URL, e.g. "https://your-backend.onrender.com/api/v1"
  API_BASE_URL: window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:8000/api/v1"
    : "https://REPLACE-WITH-RENDER-BACKEND.onrender.com/api/v1",
  APP_ENV: window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" ? "local" : "production"
};

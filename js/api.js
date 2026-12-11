(function () {
  const TOKEN_KEY = 'sms_access_token';
  const REFRESH_KEY = 'sms_refresh_token';
  const USER_KEY = 'sms_user';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getRefreshToken() {
    return localStorage.getItem(REFRESH_KEY);
  }

  function setSession(token, user, refreshToken) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function getUser() {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  async function refreshAccessToken() {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;
    const config = window.APP_CONFIG || { API_BASE_URL: 'http://localhost:8000/api/v1' };
    const response = await fetch(config.API_BASE_URL + '/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken })
    });
    const data = await response.json().catch(function () { return null; });
    if (!response.ok || !data || !data.access_token) return null;
    localStorage.setItem(TOKEN_KEY, data.access_token);
    if (data.refresh_token) localStorage.setItem(REFRESH_KEY, data.refresh_token);
    return data.access_token;
  }

  async function request(path, options, _retry) {
    const config = window.APP_CONFIG || { API_BASE_URL: 'http://localhost:8000/api/v1' };
    const opts = options || {};
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    const response = await fetch(config.API_BASE_URL + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      if (response.status === 401 && !_retry && !path.includes('/auth/login') && !path.includes('/auth/refresh')) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          return request(path, options, true);
        }
        clearSession();
      }
      const message = (data && (data.detail || data.message)) || 'Request failed.';
      const error = new Error(message);
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  }

  window.SMS_API = { request, getToken, getRefreshToken, setSession, clearSession, getUser };
})();

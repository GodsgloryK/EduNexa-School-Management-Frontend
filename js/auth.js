(function () {
  const api = window.SMS_API;
  const loginForm = document.getElementById('login-form');
  const logoutBtn = document.getElementById('logout-btn');
  const userBadge = document.getElementById('user-badge');

  function redirectToLogin() {
    const inSubdir = window.location.pathname.includes('/students/') ||
      window.location.pathname.includes('/teachers/') || window.location.pathname.includes('/parents/') ||
      window.location.pathname.includes('/fees/') || window.location.pathname.includes('/attendance/') ||
      window.location.pathname.includes('/results/') || window.location.pathname.includes('/communication/') ||
      window.location.pathname.includes('/chatbot/');
    window.location.href = inSubdir ? '../login.html' : 'login.html';
  }

  function redirectToDashboard() {
    const inSubdir = window.location.pathname.includes('/students/') ||
      window.location.pathname.includes('/teachers/') || window.location.pathname.includes('/parents/') ||
      window.location.pathname.includes('/fees/') || window.location.pathname.includes('/attendance/') ||
      window.location.pathname.includes('/results/') || window.location.pathname.includes('/communication/') ||
      window.location.pathname.includes('/chatbot/');
    window.location.href = inSubdir ? '../dashboard.html' : 'dashboard.html';
  }

  // Login page handler
  if (loginForm) {
    if (api && api.getToken()) {
      redirectToDashboard();
      return;
    }
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const errorEl = document.getElementById('login-error');
      errorEl.textContent = '';
      const identifier = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      if (!identifier || !password) {
        errorEl.textContent = 'Email/username and password are required.';
        return;
      }
      try {
        const data = await api.request('/auth/login', {
          method: 'POST',
          body: { identifier: identifier, password: password }
        });
        api.setSession(data.access_token, data.user, data.refresh_token);
        redirectToDashboard();
      } catch (err) {
        errorEl.textContent = err.message || 'Unable to sign in.';
      }
    });
  }

  function applyRoleNav(user) {
    const role = user && user.role;
    if (!role) return;
    document.querySelectorAll('[data-roles]').forEach(function (el) {
      const allowed = el.getAttribute('data-roles').split(',').map(function (s) { return s.trim(); });
      if (allowed.indexOf(role) === -1) {
        el.style.display = 'none';
      }
    });
  }

  // Authenticated pages guard
  const isLoginPage = !!loginForm;
  if (!isLoginPage) {
    const user = api ? api.getUser() : null;
    if (!api || !api.getToken() || !user) {
      redirectToLogin();
      return;
    }
    if (userBadge) {
      const role = (user.role || '').replace(/_/g, ' ');
      userBadge.textContent = (user.full_name || user.email || 'User') + (role ? ' (' + role + ')' : '');
    }
    applyRoleNav(user);
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        api.clearSession();
        redirectToLogin();
      });
    }
  }
})();

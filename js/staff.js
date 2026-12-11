(function () {
  const api = window.SMS_API;
  const tbody = document.getElementById('staff-tbody');
  const msg = document.getElementById('staff-msg');
  const form = document.getElementById('staff-form');
  const formMsg = document.getElementById('staff-form-msg');

  if (!api || !tbody) return;

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  async function loadStaff() {
    msg.textContent = '';
    tbody.innerHTML = '<tr><td colspan="5" class="muted">Loading...</td></tr>';
    try {
      const rows = await api.request('/staff/');
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="muted">No staff records found.</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map(function (s) {
        return '<tr>' +
          '<td>' + esc(s.full_name || '-') + '</td>' +
          '<td>' + esc(s.email || '-') + '</td>' +
          '<td>' + esc(s.staff_number || '-') + '</td>' +
          '<td>' + esc(s.specialization || '-') + '</td>' +
          '<td>' + esc(s.phone || '-') + '</td>' +
        '</tr>';
      }).join('');
    } catch (err) {
      tbody.innerHTML = '<tr><td colspan="5" class="muted">Unable to load staff.</td></tr>';
      msg.textContent = err.message || 'Failed to load staff.';
    }
  }

  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      formMsg.textContent = '';
      msg.textContent = '';
      const fd = new FormData(form);
      const payload = {
        full_name: (fd.get('full_name') || '').trim(),
        email: (fd.get('email') || '').trim(),
        username: (fd.get('username') || '').trim() || null,
        password: fd.get('password') || '',
        role_name: fd.get('role_name') || 'teacher',
        staff_number: (fd.get('staff_number') || '').trim() || null,
        phone: (fd.get('phone') || '').trim() || null,
        specialization: (fd.get('specialization') || '').trim() || null
      };
      if (!payload.full_name || !payload.email || !payload.password) {
        msg.textContent = 'Full name, email, and password are required.';
        return;
      }
      try {
        await api.request('/staff/', { method: 'POST', body: payload });
        form.reset();
        formMsg.textContent = 'Staff saved.';
        loadStaff();
      } catch (err) {
        msg.textContent = err.message || 'Could not save staff.';
      }
    });
  }

  loadStaff();
})();

(function () {
  const api = window.SMS_API;
  const tbody = document.getElementById('attendance-tbody');
  const msg = document.getElementById('attendance-msg');
  const form = document.getElementById('attendance-form');
  const formMsg = document.getElementById('attendance-form-msg');
  const markPanel = document.getElementById('attendance-mark-panel');
  const classInput = document.getElementById('att-class');
  const studentInput = document.getElementById('att-student');
  const filterBtn = document.getElementById('att-filter-btn');
  if (!api || !tbody) return;

  const user = api.getUser();
  const canMark = user && ['super_admin', 'school_admin', 'teacher'].includes(user.role);
  if (!canMark && markPanel) markPanel.style.display = 'none';

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  async function loadRecords() {
    msg.textContent = '';
    tbody.innerHTML = '<tr><td colspan="5" class="muted">Loading...</td></tr>';
    try {
      const params = new URLSearchParams();
      if (classInput && classInput.value) params.set('class_id', classInput.value);
      if (studentInput && studentInput.value) params.set('student_id', studentInput.value);
      const qs = params.toString();
      const rows = await api.request('/attendance/' + (qs ? '?' + qs : ''));
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="muted">No attendance records found.</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map(function (r) {
        return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.student_id) + '</td><td>' + esc(r.class_id) + '</td><td>' + esc(r.status) + '</td><td>' + esc(r.note || '') + '</td></tr>';
      }).join('');
    } catch (err) {
      tbody.innerHTML = '<tr><td colspan="5" class="muted">Unable to load attendance.</td></tr>';
      msg.textContent = err.message || 'Failed to load attendance.';
    }
  }

  if (filterBtn) filterBtn.addEventListener('click', loadRecords);

  if (form && canMark) {
    const dateEl = form.querySelector('input[name="date"]');
    if (dateEl && !dateEl.value) dateEl.value = new Date().toISOString().slice(0, 10);
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      msg.textContent = ''; formMsg.textContent = '';
      const fd = new FormData(form);
      const payload = {
        student_id: Number(fd.get('student_id')),
        class_id: Number(fd.get('class_id')),
        date: fd.get('date'),
        status: fd.get('status'),
        note: (fd.get('note') || '').trim() || null
      };
      try {
        await api.request('/attendance/', { method: 'POST', body: payload });
        formMsg.textContent = 'Attendance saved.';
        loadRecords();
      } catch (err) {
        msg.textContent = err.message || 'Could not save attendance.';
      }
    });
  }

  loadRecords();
})();

(function () {
  const api = window.SMS_API;
  const tbody = document.getElementById('students-tbody');
  const msg = document.getElementById('students-msg');
  const form = document.getElementById('student-form');
  const formMsg = document.getElementById('student-form-msg');
  const searchInput = document.getElementById('student-search');
  const searchBtn = document.getElementById('student-search-btn');
  const createPanel = document.getElementById('student-create-panel');

  if (!api || !tbody) return;
  const user = api.getUser();
  const canManage = user && ['super_admin', 'school_admin'].includes(user.role);
  if (!canManage && createPanel) createPanel.style.display = 'none';

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  async function loadStudents() {
    msg.textContent = '';
    tbody.innerHTML = '<tr><td colspan="5" class="muted">Loading...</td></tr>';
    try {
      const q = searchInput && searchInput.value.trim();
      const path = q ? '/students/?q=' + encodeURIComponent(q) : '/students/';
      const rows = await api.request(path);
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="muted">No students found.</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map(function (s) {
        const name = [s.first_name, s.middle_name, s.last_name].filter(Boolean).join(' ');
        return '<tr>' +
          '<td>' + esc(s.admission_number) + '</td>' +
          '<td>' + esc(name) + '</td>' +
          '<td>' + esc(s.current_class_id ?? '-') + '</td>' +
          '<td>' + esc(s.status) + '</td>' +
          '<td>' + (s.is_active ? 'Yes' : 'No') + '</td>' +
        '</tr>';
      }).join('');
    } catch (err) {
      tbody.innerHTML = '<tr><td colspan="5" class="muted">Unable to load students.</td></tr>';
      msg.textContent = err.message || 'Failed to load students.';
    }
  }

  if (searchBtn) searchBtn.addEventListener('click', loadStudents);
  if (searchInput) searchInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); loadStudents(); } });

  if (form && canManage) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      formMsg.textContent = '';
      msg.textContent = '';
      const fd = new FormData(form);
      const payload = {
        admission_number: fd.get('admission_number').trim(),
        first_name: fd.get('first_name').trim(),
        last_name: fd.get('last_name').trim(),
        middle_name: (fd.get('middle_name') || '').trim() || null,
        gender: fd.get('gender') || null,
        date_of_birth: fd.get('date_of_birth') || null,
        current_class_id: fd.get('current_class_id') ? Number(fd.get('current_class_id')) : null,
        status: (fd.get('status') || 'active').trim(),
        is_active: true
      };
      if (!payload.admission_number || !payload.first_name || !payload.last_name) {
        msg.textContent = 'Admission number, first name, and last name are required.';
        return;
      }
      try {
        await api.request('/students/', { method: 'POST', body: payload });
        form.reset();
        formMsg.textContent = 'Student saved.';
        loadStudents();
      } catch (err) {
        msg.textContent = err.message || 'Could not save student.';
      }
    });
  }

  loadStudents();
})();

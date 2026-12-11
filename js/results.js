(function () {
  const api = window.SMS_API;
  const tbody = document.getElementById('results-tbody');
  const msg = document.getElementById('results-msg');
  const form = document.getElementById('score-form');
  const formMsg = document.getElementById('score-form-msg');
  const panel = document.getElementById('score-panel');
  const examInput = document.getElementById('res-exam-id');
  const studentInput = document.getElementById('res-student-id');
  const filterBtn = document.getElementById('res-filter-btn');
  if (!api || !tbody) return;

  const user = api.getUser();
  const canManage = user && ['super_admin', 'school_admin', 'teacher'].includes(user.role);
  if (!canManage && panel) panel.style.display = 'none';

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  async function loadScores() {
    msg.textContent = '';
    tbody.innerHTML = '<tr><td colspan="7" class="muted">Loading...</td></tr>';
    try {
      const params = new URLSearchParams();
      if (examInput && examInput.value) params.set('exam_id', examInput.value);
      if (studentInput && studentInput.value) params.set('student_id', studentInput.value);
      const qs = params.toString();
      const rows = await api.request('/results/scores' + (qs ? '?' + qs : ''));
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="muted">No scores found.</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map(function (r) {
        return '<tr><td>' + esc(r.exam_id) + '</td><td>' + esc(r.student_id) + '</td><td>' + esc(r.subject_id) + '</td><td>' + esc(r.ca_score) + '</td><td>' + esc(r.exam_score) + '</td><td>' + esc(r.total_score) + '</td><td>' + esc(r.grade || '-') + '</td></tr>';
      }).join('');
    } catch (err) {
      tbody.innerHTML = '<tr><td colspan="7" class="muted">Unable to load scores.</td></tr>';
      msg.textContent = err.message || 'Failed to load scores.';
    }
  }

  if (filterBtn) filterBtn.addEventListener('click', loadScores);

  if (form && canManage) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      msg.textContent = ''; formMsg.textContent = '';
      const fd = new FormData(form);
      const payload = {
        exam_id: Number(fd.get('exam_id')),
        student_id: Number(fd.get('student_id')),
        subject_id: Number(fd.get('subject_id')),
        ca_score: Number(fd.get('ca_score')),
        exam_score: Number(fd.get('exam_score'))
      };
      try {
        await api.request('/results/scores', { method: 'POST', body: payload });
        formMsg.textContent = 'Score saved.';
        loadScores();
      } catch (err) {
        msg.textContent = err.message || 'Could not save score.';
      }
    });
  }

  loadScores();
})();

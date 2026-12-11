(function () {
  const api = window.SMS_API;
  const list = document.getElementById('announcements-list');
  const msg = document.getElementById('comm-msg');
  const form = document.getElementById('announcement-form');
  const formMsg = document.getElementById('announcement-form-msg');
  const createPanel = document.getElementById('announcement-create-panel');
  if (!api || !list) return;

  const user = api.getUser();
  const canPublish = user && ['super_admin', 'school_admin', 'teacher'].includes(user.role);
  if (!canPublish && createPanel) createPanel.style.display = 'none';

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  async function loadAnnouncements() {
    msg.textContent = '';
    list.textContent = 'Loading...';
    try {
      const rows = await api.request('/announcements/');
      if (!rows.length) { list.textContent = 'No announcements yet.'; return; }
      list.classList.remove('muted');
      list.innerHTML = rows.map(function (a) {
        const meta = [a.audience, a.class_id ? ('class ' + a.class_id) : null, a.published_at ? new Date(a.published_at).toLocaleString() : 'draft'].filter(Boolean).join(' · ');
        return '<article class="announcement-item"><h3>' + esc(a.title) + '</h3><p class="small muted">' + esc(meta) + '</p><p>' + esc(a.body) + '</p></article>';
      }).join('');
    } catch (err) {
      list.textContent = 'Unable to load announcements.';
      msg.textContent = err.message || 'Failed to load announcements.';
    }
  }

  if (form && canPublish) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      msg.textContent = ''; formMsg.textContent = '';
      const fd = new FormData(form);
      const payload = {
        title: (fd.get('title') || '').trim(),
        audience: fd.get('audience') || 'school',
        class_id: fd.get('class_id') ? Number(fd.get('class_id')) : null,
        body: (fd.get('body') || '').trim(),
        publish: true
      };
      try {
        await api.request('/announcements/', { method: 'POST', body: payload });
        form.reset();
        formMsg.textContent = 'Announcement published.';
        loadAnnouncements();
      } catch (err) {
        msg.textContent = err.message || 'Could not publish announcement.';
      }
    });
  }

  loadAnnouncements();
})();

(function () {
  const api = window.SMS_API;
  if (!api || !api.getToken()) return;

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  async function loadDashboard() {
    try {
      const data = await api.request('/dashboard/summary');
      setText('stat-students', data.total_students ?? '0');
      setText('stat-staff', data.total_staff ?? '0');
      setText('stat-fees', data.fees_collected_display ?? '0');
      setText('stat-attendance', data.attendance_today_display ?? '0');

      const activity = document.getElementById('recent-activity');
      if (activity) {
        const items = data.recent_activity || [];
        if (!items.length) {
          activity.textContent = 'No recent activity yet.';
          activity.classList.add('muted');
          return;
        }
        const list = document.createElement('ul');
        list.className = 'activity-list';
        items.forEach(function (item) {
          const li = document.createElement('li');
          li.textContent = item;
          list.appendChild(li);
        });
        activity.innerHTML = '';
        activity.classList.remove('muted');
        activity.appendChild(list);
      }
    } catch (err) {
      const activity = document.getElementById('recent-activity');
      if (activity) activity.textContent = 'Dashboard data will appear when the backend is connected.';
      // Keep placeholders visible; do not expose internal errors.
    }
  }

  loadDashboard();
})();

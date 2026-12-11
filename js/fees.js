(function () {
  const api = window.SMS_API;
  const tbody = document.getElementById('fees-tbody');
  const msg = document.getElementById('fees-msg');
  const form = document.getElementById('payment-form');
  const formMsg = document.getElementById('payment-form-msg');
  const paymentPanel = document.getElementById('payment-panel');
  if (!api || !tbody) return;

  const user = api.getUser();
  const canRecord = user && ['super_admin', 'school_admin', 'accountant'].includes(user.role);
  if (!canRecord && paymentPanel) paymentPanel.style.display = 'none';

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  async function loadSummary() {
    if (!canRecord) return;
    try {
      const s = await api.request('/fees/summary');
      document.getElementById('fee-total-due').textContent = s.total_due;
      document.getElementById('fee-total-paid').textContent = s.total_paid;
      document.getElementById('fee-total-outstanding').textContent = s.total_outstanding;
    } catch (_) {}
  }

  async function loadAssignments() {
    msg.textContent = '';
    tbody.innerHTML = '<tr><td colspan="7" class="muted">Loading...</td></tr>';
    try {
      const rows = await api.request('/fees/assignments');
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="muted">No fee assignments found.</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map(function (r) {
        return '<tr>' +
          '<td>' + esc(r.id) + '</td>' +
          '<td>' + esc(r.student_id) + '</td>' +
          '<td>' + esc(r.fee_structure_id) + '</td>' +
          '<td>' + esc(r.amount_due) + '</td>' +
          '<td>' + esc(r.amount_paid) + '</td>' +
          '<td>' + esc(r.balance) + '</td>' +
          '<td>' + esc(r.status) + '</td>' +
        '</tr>';
      }).join('');
    } catch (err) {
      tbody.innerHTML = '<tr><td colspan="7" class="muted">Unable to load fees.</td></tr>';
      msg.textContent = err.message || 'Failed to load fees.';
    }
  }

  if (form && canRecord) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      msg.textContent = ''; formMsg.textContent = '';
      const fd = new FormData(form);
      const payload = {
        fee_assignment_id: Number(fd.get('fee_assignment_id')),
        amount: Number(fd.get('amount')),
        payment_method: (fd.get('payment_method') || '').trim() || null,
        reference: (fd.get('reference') || '').trim() || null
      };
      try {
        await api.request('/fees/payments', { method: 'POST', body: payload });
        form.reset();
        formMsg.textContent = 'Payment recorded.';
        loadSummary();
        loadAssignments();
      } catch (err) {
        msg.textContent = err.message || 'Could not record payment.';
      }
    });
  }

  loadSummary();
  loadAssignments();
})();

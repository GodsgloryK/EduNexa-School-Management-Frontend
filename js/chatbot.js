(function () {
  const api = window.SMS_API;
  const log = document.getElementById('chat-log');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const status = document.getElementById('chat-status');
  if (!api || !log || !form) return;

  let conversationId = null;

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function addBubble(sender, text, meta) {
    const wrap = document.createElement('div');
    wrap.className = 'chat-bubble ' + (sender === 'user' ? 'chat-user' : 'chat-assistant');
    wrap.innerHTML = '<div class="chat-meta">' + esc(sender === 'user' ? 'You' : 'Assistant') + (meta ? ' · ' + esc(meta) : '') + '</div><div class="chat-text">' + esc(text).replace(/\n/g, '<br>') + '</div>';
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
  }

  addBubble('assistant', 'Hello. I can answer using your authorized school records (fees, attendance, students, announcements). What do you need?', 'ready');

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const message = (input.value || '').trim();
    if (!message) return;
    addBubble('user', message);
    input.value = '';
    status.textContent = 'Thinking...';
    try {
      const res = await api.request('/ai/chat', {
        method: 'POST',
        body: { message: message, conversation_id: conversationId }
      });
      conversationId = res.conversation_id;
      addBubble('assistant', res.reply, res.provider);
      status.textContent = '';
    } catch (err) {
      addBubble('assistant', 'I could not reach the AI service. Please try again or use the module pages directly.', 'error');
      status.textContent = err.message || 'Request failed.';
    }
  });
})();

/* ai.js - floating "Ask AI" assistant. Calls the Render API, which keeps the Gemini key private. */
(function () {
  const API = (window.CREX_CONFIG || {}).API_BASE || '';
  const history = [];
  const MAX_HISTORY = 12;

  const css = `
  .ai-fab{position:fixed;right:20px;bottom:20px;z-index:60;background:#2d6cdf;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:600 .9rem 'Poppins',sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(16,24,40,.18)}
  .ai-fab:hover{background:#1f4fb0}
  .ai-panel{position:fixed;right:20px;bottom:76px;z-index:60;width:min(360px,calc(100vw - 40px));height:440px;background:#fff;border:1px solid #e4e9f2;border-radius:12px;box-shadow:0 10px 30px rgba(16,24,40,.18);display:none;flex-direction:column;overflow:hidden}
  .ai-panel.open{display:flex}
  .ai-head{padding:12px 14px;border-bottom:1px solid #e4e9f2;font-weight:600;display:flex;justify-content:space-between;align-items:center;color:#1d2939}
  .ai-head button{background:none;border:0;font-size:1.1rem;cursor:pointer;color:#667085}
  .ai-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:.9rem}
  .ai-msg{padding:9px 12px;border-radius:10px;max-width:88%;white-space:pre-wrap;line-height:1.5}
  .ai-msg.user{align-self:flex-end;background:#2d6cdf;color:#fff}
  .ai-msg.bot{align-self:flex-start;background:#f5f7fb;border:1px solid #e4e9f2;color:#1d2939}
  .ai-msg.err{align-self:flex-start;background:#fff1f2;color:#9f1239;border:1px solid #fecdd3}
  .ai-form{display:flex;gap:8px;padding:10px;border-top:1px solid #e4e9f2}
  .ai-form input{flex:1;border:1px solid #d0d5dd;border-radius:8px;padding:9px 10px;font:inherit;font-size:.9rem}
  .ai-form button{background:#2d6cdf;color:#fff;border:0;border-radius:8px;padding:0 14px;font:600 .85rem 'Poppins',sans-serif;cursor:pointer}
  .ai-form button:disabled{opacity:.5;cursor:default}`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.className = 'ai-fab';
  fab.textContent = 'Ask AI';
  fab.setAttribute('aria-label', 'Open AI study assistant');

  const panel = document.createElement('div');
  panel.className = 'ai-panel';
  panel.innerHTML = `
    <div class="ai-head"><span>Study assistant</span><button type="button" aria-label="Close">✕</button></div>
    <div class="ai-log"><div class="ai-msg bot">Hi! Ask me a study question and I'll explain it step by step.</div></div>
    <form class="ai-form"><input type="text" maxlength="2000" placeholder="Type your question..." required><button type="submit">Send</button></form>`;

  document.body.append(fab, panel);
  const log = panel.querySelector('.ai-log');
  const form = panel.querySelector('form');
  const input = form.querySelector('input');
  const send = form.querySelector('button');

  fab.addEventListener('click', () => { panel.classList.toggle('open'); if (panel.classList.contains('open')) input.focus(); });
  panel.querySelector('.ai-head button').addEventListener('click', () => panel.classList.remove('open'));

  function add(text, cls) {
    const el = document.createElement('div');
    el.className = 'ai-msg ' + cls;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    if (!API || API.includes('YOUR-')) { add('The AI is not set up yet. Fill in API_BASE in js/config.js.', 'err'); return; }
    input.value = '';
    add(text, 'user');
    history.push({ role: 'user', content: text });
    send.disabled = true;
    const thinking = add('Thinking...', 'bot');
    try {
      const res = await fetch(API.replace(/\/$/, '') + '/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-MAX_HISTORY) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'The AI service returned an error.');
      thinking.remove();
      add(data.reply || 'No answer received.', 'bot');
      history.push({ role: 'assistant', content: data.reply || '' });
    } catch (err) {
      thinking.remove();
      add(err.message.includes('Failed to fetch') ? 'Could not reach the AI service. It may be waking up; try again in a minute.' : err.message, 'err');
      history.pop();
    } finally {
      send.disabled = false;
      input.focus();
    }
  });
})();

/* questions.js - questions, answers, votes, bookmarks, search & filters */
const Q = {
  all() { return Store.questions(); },
  answersOf(qid) { return Store.answers().filter(a => a.qid === qid); },
  count(qid) { return this.answersOf(qid).length; },
  myVote(key) { const u = Auth.current(); return u ? (Store.votes()[u.username + '|' + key] || 0) : 0; },
  score(q) { return q.votes + this.myVote('q:' + q.id); },
  isBookmarked(id) { const u = Auth.current(); return !!u && (Store.bookmarks()[u.username] || []).includes(id); },

  card(q) {
    const n = this.count(q.id), mv = this.myVote('q:' + q.id), bm = this.isBookmarked(q.id);
    return `<article class="card q-card hover fade">
      <div class="q-meta"><span class="tag">${UI.esc(q.subject)}</span><span class="tag blue">${UI.esc(q.topic)}</span>
        <span class="user-chip">${UI.avatar(q.user, 'sm')} <a href="profile.html?u=${encodeURIComponent(q.user)}">@${UI.esc(q.user)}</a></span>
        <span>🕒 ${UI.timeAgo(q.date)}</span></div>
      <h3><a href="question-details.html?id=${q.id}">${UI.esc(q.title)}</a></h3>
      <p class="desc">${UI.esc(q.description)}</p>
      <div class="q-actions">
        <span class="answer-count">💬 ${n} ${n === 1 ? 'answer' : 'answers'}</span>
        <button class="vote-btn up ${mv === 1 ? 'active' : ''}" data-vote="q" data-id="${q.id}" data-dir="1" title="Upvote">👍 ${this.score(q)}</button>
        <span class="spacer"></span>
        <button class="bm-btn ${bm ? 'active' : ''}" data-bookmark="${q.id}">${bm ? '★ Saved' : '☆ Bookmark'}</button>
        <a class="btn btn-ghost btn-sm" href="question-details.html?id=${q.id}">View Discussion</a>
        <a class="btn btn-green btn-sm" href="question-details.html?id=${q.id}#answer-box">Answer</a>
      </div></article>`;
  },

  filter(o) {
    const terms = (o.text || '').toLowerCase().split(/\s+/).filter(Boolean);
    const ans = Store.answers();
    let list = this.all().filter(q => {
      if (o.subject && o.subject !== 'all' && q.subject !== o.subject) return false;
      if (o.mode === 'unanswered' && this.count(q.id) > 0) return false;
      if (!terms.length) return true;
      const hay = (q.title + ' ' + q.description + ' ' + q.subject + ' ' + q.topic + ' ' + q.user + ' ' +
        ans.filter(a => a.qid === q.id).map(a => a.text).join(' ')).toLowerCase();
      return terms.every(t => hay.includes(t));
    });
    const sort = o.sort || 'newest';
    if (sort === 'newest') list.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sort === 'oldest') list.sort((a, b) => new Date(a.date) - new Date(b.date));
    else if (sort === 'popular') list.sort((a, b) => this.score(b) - this.score(a));
    else if (sort === 'answers') list.sort((a, b) => this.count(b.id) - this.count(a.id));
    return list;
  },

  renderList(el, o, limit) {
    if (!el) return 0;
    let list = this.filter(o); const total = list.length;
    if (limit) list = list.slice(0, limit);
    el.innerHTML = list.length ? list.map(q => this.card(q)).join('') :
      `<div class="card no-results"><div class="big">🔍</div><h3>No questions found</h3><p>Try different keywords, another subject or clear the filters.</p>
       <p style="margin-top:14px"><a class="btn btn-primary" href="ask-question.html">Ask this question</a></p></div>`;
    return total;
  },

  vote(type, id, dir) {
    const u = Auth.current(); if (!u) return Auth.requireLogin('Please log in to vote.');
    const key = u.username + '|' + type + ':' + id, votes = Store.votes();
    if (votes[key] === dir) delete votes[key]; else votes[key] = dir;
    Store.set('votes', votes);
    UI.toast(votes[key] ? (dir === 1 ? 'Upvoted!' : 'Downvoted.') : 'Vote removed.', 'ok');
    UI.rerender();
  },
  toggleBookmark(id) {
    const u = Auth.current(); if (!u) return Auth.requireLogin('Please log in to bookmark questions.');
    const b = Store.bookmarks(); const list = b[u.username] || [];
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    b[u.username] = list; Store.set('bookmarks', b);
    UI.toast(i >= 0 ? 'Bookmark removed.' : 'Question bookmarked!', 'ok');
    UI.rerender();
  },
  markBest(aid) {
    const answers = Store.answers(); const a = answers.find(x => x.id === aid); if (!a) return;
    answers.filter(x => x.qid === a.qid).forEach(x => x.best = (x.id === aid));
    Store.set('answers', answers);
    Store.addPoints(a.user, 15);
    Store.addNotif(a.user, 'Your answer was marked as Best Answer! +15 points');
    Store.addActivity(a.user, 'got a Best Answer');
    UI.toast('Best answer selected.', 'ok'); UI.rerender();
  },

  bind() {
    document.addEventListener('click', e => {
      const v = e.target.closest('[data-vote]'), b = e.target.closest('[data-bookmark]'), m = e.target.closest('[data-best]');
      if (v) this.vote(v.dataset.vote, Number(v.dataset.id), Number(v.dataset.dir));
      if (b) this.toggleBookmark(Number(b.dataset.bookmark));
      if (m) this.markBest(Number(m.dataset.best));
    });
  },

  /* Explore page */
  initExplore() {
    const p = new URLSearchParams(location.search);
    const st = { text: p.get('q') || '', subject: p.get('subject') || 'all', mode: p.get('filter') || 'all', sort: 'newest' };
    if (st.mode === 'popular') st.sort = 'popular';
    const input = document.getElementById('searchInput'), sel = document.getElementById('subjectSelect'), sortSel = document.getElementById('sortSelect');
    sel.innerHTML = '<option value="all">All Subjects</option>' + SUBJECTS.map(s => `<option>${UI.esc(s.name)}</option>`).join('');
    input.value = st.text; sel.value = SUBJECTS.some(s => s.name === st.subject) ? st.subject : 'all'; st.subject = sel.value; sortSel.value = st.sort;
    const render = () => {
      document.querySelectorAll('#modePills .pill').forEach(x => x.classList.toggle('active', x.dataset.mode === st.mode));
      const total = this.renderList(document.getElementById('questionList'), st);
      document.getElementById('resultInfo').textContent = total + (total === 1 ? ' question found' : ' questions found') +
        (st.text ? ` for "${st.text}"` : '') + (st.subject !== 'all' ? ` in ${st.subject}` : '');
    };
    UI.rerender = render;
    let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { st.text = input.value.trim(); render(); }, 200); });
    document.getElementById('searchForm').addEventListener('submit', e => { e.preventDefault(); st.text = input.value.trim(); render(); });
    sel.addEventListener('change', () => { st.subject = sel.value; render(); });
    sortSel.addEventListener('change', () => { st.sort = sortSel.value; if (st.mode !== 'unanswered') st.mode = 'all'; render(); });
    document.querySelectorAll('#modePills .pill').forEach(pl => pl.addEventListener('click', () => {
      st.mode = pl.dataset.mode;
      if (st.mode === 'newest') { st.sort = 'newest'; sortSel.value = 'newest'; }
      if (st.mode === 'popular') { st.sort = 'popular'; sortSel.value = 'popular'; }
      render();
    }));
    document.getElementById('clearFilters').addEventListener('click', () => {
      st.text = ''; st.subject = 'all'; st.mode = 'all'; st.sort = 'newest'; input.value = ''; sel.value = 'all'; sortSel.value = 'newest'; render();
    });
    render();
  },

  /* Ask page */
  initAsk() {
    const f = document.getElementById('askForm'), box = document.getElementById('formAlert');
    f.elements.subject.innerHTML = '<option value="">Select a subject</option>' + SUBJECTS.map(s => `<option>${UI.esc(s.name)}</option>`).join('');
    const pre = new URLSearchParams(location.search).get('subject'); if (pre) f.elements.subject.value = pre;
    if (!Auth.isLoggedIn()) Auth.showAlert(box, 'You need to log in before asking a question. Use the demo account or sign up.', 'info');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const user = Auth.current(); if (!user) return Auth.requireLogin('Please log in to ask a question.');
      const v = n => f.elements[n].value.trim();
      let ok = Auth.setErr(f.elements.title, v('title').length < 10 ? 'Title must be at least 10 characters.' : '');
      ok = Auth.setErr(f.elements.description, v('description').length < 20 ? 'Description must be at least 20 characters.' : '') && ok;
      ok = Auth.setErr(f.elements.subject, !v('subject') ? 'Please select a subject.' : '') && ok;
      ok = Auth.setErr(f.elements.topic, v('topic').length < 2 ? 'Please enter a topic.' : '') && ok;
      ok = Auth.setErr(f.elements.image, v('image') && !/^https?:\/\/\S+$/i.test(v('image')) ? 'Enter a valid URL starting with http:// or https://' : '') && ok;
      if (!ok) { Auth.showAlert(box, 'Please fix the highlighted fields.', 'bad'); return; }
      const qs = Store.questions(); const id = Math.max(0, ...qs.map(q => q.id)) + 1;
      qs.push({ id, title: v('title'), description: v('description'), subject: v('subject'), topic: v('topic'), user: user.username, date: new Date().toISOString(), votes: 0, image: v('image') });
      Store.set('questions', qs);
      Store.addPoints(user.username, 5);
      Store.addActivity(user.username, 'asked "' + v('title').slice(0, 50) + '"');
      Store.addNotif(user.username, 'Your question was posted successfully. +5 points');
      UI.toast('Question submitted successfully!', 'ok');
      Auth.showAlert(box, 'Success! Your question is live. Redirecting to the discussion page...', 'ok');
      f.reset();
      UI.refreshHeader();
      setTimeout(() => { window.location.href = 'question-details.html?id=' + id; }, 1400);
    });
  },

  /* Details page */
  initDetails() {
    const id = Number(new URLSearchParams(location.search).get('id'));
    const wrap = document.getElementById('detailWrap');
    const render = () => {
      const q = this.all().find(x => x.id === id);
      if (!q) { wrap.innerHTML = '<div class="card no-results"><div class="big">😕</div><h3>Question not found</h3><p><a class="link" href="explore.html">Browse all questions</a></p></div>'; return; }
      document.title = q.title + ' | Brainly Clone';
      const me = Auth.current(), mv = this.myVote('q:' + q.id), bm = this.isBookmarked(q.id);
      const answers = this.answersOf(id).map(a => {
        const v = this.myVote('a:' + a.id);
        return Object.assign({}, a, { upShow: a.up + (v === 1 ? 1 : 0), downShow: a.down + (v === -1 ? 1 : 0), v });
      }).sort((a, b) => (b.best - a.best) || ((b.upShow - b.downShow) - (a.upShow - a.downShow)));
      const isOwner = me && me.username === q.user;
      wrap.innerHTML = `
      <div class="card fade">
        <div class="q-meta"><span class="tag">${UI.esc(q.subject)}</span><span class="tag blue">${UI.esc(q.topic)}</span>
          <span class="user-chip">${UI.avatar(q.user, 'sm')} <a href="profile.html?u=${encodeURIComponent(q.user)}">@${UI.esc(q.user)}</a></span><span>🕒 ${UI.timeAgo(q.date)}</span></div>
        <h1 style="font-size:1.6rem;margin:10px 0">${UI.esc(q.title)}</h1>
        <p style="white-space:pre-wrap">${UI.esc(q.description)}</p>
        ${q.image ? `<img class="q-image" src="${UI.esc(q.image)}" alt="Question attachment" onerror="this.style.display='none'">` : ''}
        <div class="q-actions" style="margin-top:14px">
          <button class="vote-btn up ${mv === 1 ? 'active' : ''}" data-vote="q" data-id="${q.id}" data-dir="1">👍 Upvote</button>
          <button class="vote-btn down ${mv === -1 ? 'active' : ''}" data-vote="q" data-id="${q.id}" data-dir="-1">👎</button>
          <strong>${this.score(q)} votes</strong><span class="spacer"></span>
          <button class="bm-btn ${bm ? 'active' : ''}" data-bookmark="${q.id}">${bm ? '★ Saved' : '☆ Bookmark'}</button>
          <a class="btn btn-green btn-sm" href="#answer-box">Write Answer</a></div>
      </div>
      <h2 style="margin:28px 0 14px">${answers.length} ${answers.length === 1 ? 'Answer' : 'Answers'}</h2>
      <div class="q-list">${answers.length ? answers.map(a => `
        <div class="card answer ${a.best ? 'best' : ''} fade">
          <div class="votes-col">
            <button class="vote-btn up ${a.v === 1 ? 'active' : ''}" data-vote="a" data-id="${a.id}" data-dir="1">▲ ${a.upShow}</button>
            <button class="vote-btn down ${a.v === -1 ? 'active' : ''}" data-vote="a" data-id="${a.id}" data-dir="-1">▼ ${a.downShow}</button></div>
          <div style="flex:1">${a.best ? '<span class="best-label">✔ Best Answer</span>' : ''}
            <p style="white-space:pre-wrap">${UI.esc(a.text)}</p>
            <div class="q-meta" style="margin-top:10px"><span class="user-chip">${UI.avatar(a.user, 'sm')} <a href="profile.html?u=${encodeURIComponent(a.user)}">@${UI.esc(a.user)}</a></span><span>🕒 ${UI.timeAgo(a.date)}</span>
            ${isOwner && !a.best ? `<button class="btn btn-ghost btn-sm" data-best="${a.id}">✔ Mark as Best</button>` : ''}</div>
          </div></div>`).join('') :
        '<div class="card no-results"><div class="big">💡</div><h3>No answers yet</h3><p>Be the first to help this student!</p></div>'}</div>
      <div class="card" id="answer-box" style="margin-top:26px"><h3 style="margin-bottom:12px">Write Your Answer</h3>
        <div id="formAlert" class="alert ${me ? '' : 'show info'}">${me ? '' : 'Please <a class="link" href="login.html?next=' + encodeURIComponent('question-details.html?id=' + id) + '">log in</a> to answer.'}</div>
        <form id="answerForm" class="form" novalidate><div><textarea name="text" placeholder="Explain your answer clearly, step by step..."></textarea><span class="err"></span></div>
        <button class="btn btn-primary" type="submit">Submit Answer</button></form></div>`;
      document.getElementById('answerForm').addEventListener('submit', e => {
        e.preventDefault();
        const user = Auth.current(); if (!user) return Auth.requireLogin('Please log in to answer.');
        const ta = e.target.elements.text, text = ta.value.trim();
        if (!Auth.setErr(ta, text.length < 15 ? 'Answer must be at least 15 characters.' : '')) return;
        const answers = Store.answers();
        answers.push({ id: Store.uid(), qid: id, user: user.username, text, up: 0, down: 0, best: false, date: new Date().toISOString() });
        Store.set('answers', answers);
        Store.addPoints(user.username, 10);
        Store.addActivity(user.username, 'answered "' + q.title.slice(0, 50) + '"');
        Store.addNotif(user.username, 'Your answer was posted. +10 points');
        if (q.user !== user.username) Store.addNotif(q.user, '@' + user.username + ' answered your question "' + q.title.slice(0, 40) + '"');
        UI.toast('Answer posted!', 'ok'); UI.refreshHeader(); render();
        document.getElementById('answer-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    };
    UI.rerender = () => { render(); UI.refreshHeader(); };
    render();
    if (location.hash === '#answer-box') setTimeout(() => document.getElementById('answer-box').scrollIntoView(), 100);
  }
};

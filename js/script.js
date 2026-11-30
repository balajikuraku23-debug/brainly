/* script.js - shared UI, layout, and page initialisers */
const UI = {
  rerender() {},
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  timeAgo(iso) {
    const s = Math.max(1, (Date.now() - new Date(iso)) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
    if (s < 2592000) return Math.floor(s / 86400) + ' day' + (s >= 172800 ? 's' : '') + ' ago';
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  },
  avatar(username, size) {
    const u = Store.user(username); const c = u ? u.color : '#667085';
    return `<span class="avatar ${size || ''}" style="background:${c}">${this.esc(username.slice(0, 2).toUpperCase())}</span>`;
  },
  toast(msg, type) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast ' + (type || ''); t.textContent = msg; box.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = '.4s'; setTimeout(() => t.remove(), 400); }, 2800);
  },
  badgesFor(u) {
    const set = new Set(u.badges || []);
    const nq = Store.questions().filter(q => q.user === u.username).length, na = Store.answers().filter(a => a.user === u.username);
    if (nq >= 1) set.add('First Question');
    if (na.length >= 1) set.add('Helper');
    if (na.some(a => a.best)) set.add('Best Answer');
    if (u.points >= 100) set.add('Rising Star');
    if (u.points >= 500) set.add('Brainiac');
    return [...set];
  },
  pageLinks: { home: 'index.html', explore: 'explore.html', details: 'explore.html', ask: 'ask-question.html', subjects: 'subjects.html', community: 'community.html', profile: 'profile.html' },
  headerHTML() {
    const page = document.body.dataset.page, u = Auth.current();
    const links = [['index.html', 'Home'], ['explore.html', 'Explore'], ['subjects.html', 'Subjects'], ['community.html', 'Community']];
    const active = this.pageLinks[page];
    let right;
    if (u) {
      const unread = Store.notifs().filter(n => n.user === u.username && !n.read).length;
      right = `<a class="btn btn-green btn-sm hide-sm" href="ask-question.html">＋ Ask Question</a>
        <button class="icon-btn" id="bellBtn" aria-label="Notifications">🔔${unread ? `<span class="badge-dot">${unread}</span>` : ''}</button>
        <div class="dropdown" id="notifMenu"></div>
        <span class="avatar" id="userBtn" style="background:${u.color}" title="${this.esc(u.fullName)}">${this.esc(u.username.slice(0, 2).toUpperCase())}</span>
        <div class="dropdown user-menu" id="userMenu"><div class="dd-head">@${this.esc(u.username)}</div><a href="profile.html">👤 My Profile</a><a href="ask-question.html">❓ Ask Question</a><button id="logoutBtn">🚪 Logout</button></div>`;
    } else right = `<a class="btn btn-outline btn-sm" href="login.html">Log in</a><a class="btn btn-primary btn-sm" href="signup.html">Sign up</a>`;
    return `<div class="container nav"><a class="logo" href="index.html"><img src="assets/images/logo.svg" alt="Logo">Brain<span>ly</span>&nbsp;Clone</a>
      <nav class="nav-links" id="navLinks">${links.map(l => `<a href="${l[0]}" class="${l[0] === active ? 'active' : ''}">${l[1]}</a>`).join('')}
      <a href="ask-question.html" class="${active === 'ask-question.html' ? 'active' : ''}">Ask Question</a></nav>
      <div class="nav-right">${right}</div><button class="hamburger" id="hamburger" aria-label="Menu">☰</button></div>`;
  },
  footerHTML() {
    return `<div class="container"><div class="foot-grid"><div><a class="logo" href="index.html"><img src="assets/images/logo.svg" alt="Logo">Brain<span>ly</span>&nbsp;Clone</a>
      <p>A learning community where students ask questions, share answers and grow together. Demo project for educational purposes.</p></div>
      <div><h4>Explore</h4><a href="explore.html">All Questions</a><a href="subjects.html">Subjects</a><a href="ask-question.html">Ask a Question</a></div>
      <div><h4>Community</h4><a href="community.html">Leaderboard</a><a href="profile.html">My Profile</a><a href="explore.html?filter=unanswered">Unanswered</a></div>
      <div><h4>Account</h4><a href="login.html">Log in</a><a href="signup.html">Sign up</a><a href="index.html#how">How it works</a></div></div>
      <div class="copy">© 2026 Brainly Clone - Web Technology college project. Not affiliated with Brainly.</div></div>`;
  },
  refreshHeader() {
    const h = document.getElementById('site-header'); if (!h) return;
    h.className = 'site-header'; h.innerHTML = this.headerHTML(); this.bindHeader();
  },
  bindHeader() {
    const $ = id => document.getElementById(id);
    const closeAll = () => document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    $('hamburger').addEventListener('click', () => $('navLinks').classList.toggle('open'));
    const u = Auth.current(); if (!u) return;
    $('logoutBtn').addEventListener('click', () => Auth.logout());
    $('userBtn').addEventListener('click', e => { e.stopPropagation(); const o = $('userMenu').classList.contains('open'); closeAll(); if (!o) $('userMenu').classList.add('open'); });
    $('bellBtn').addEventListener('click', e => {
      e.stopPropagation(); const m = $('notifMenu'); const o = m.classList.contains('open'); closeAll(); if (o) return;
      const list = Store.notifs().filter(n => n.user === u.username).slice(0, 10);
      m.innerHTML = `<div class="dd-head">Notifications <button id="markRead">Mark all read</button></div>` +
        (list.length ? list.map(n => `<div class="notif ${n.read ? '' : 'unread'}">${this.esc(n.text)}<small>${this.timeAgo(n.time)}</small></div>`).join('') : '<div class="notif">No notifications yet.</div>');
      m.classList.add('open');
      $('markRead').addEventListener('click', ev => {
        ev.stopPropagation(); const all = Store.notifs(); all.forEach(n => { if (n.user === u.username) n.read = true; });
        Store.set('notifs', all); this.toast('All notifications marked as read.', 'ok'); this.refreshHeader();
      });
    });
    document.querySelectorAll('.dropdown').forEach(d => d.addEventListener('click', e => e.stopPropagation()));
  },
  renderLayout() {
    const h = document.getElementById('site-header'), f = document.getElementById('site-footer');
    if (h) { h.className = 'site-header'; h.innerHTML = this.headerHTML(); this.bindHeader(); }
    if (f) { f.className = 'site-footer'; f.innerHTML = this.footerHTML(); }
    document.addEventListener('click', () => document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open')));
  }
};

const Pages = {
  subjectCounts() { const c = {}; Store.questions().forEach(q => c[q.subject] = (c[q.subject] || 0) + 1); return c; },
  subjectCard(s, c) {
    return `<div class="card hover subject-card fade"><img src="${s.icon}" alt="${UI.esc(s.name)} icon"><h3>${UI.esc(s.name)}</h3>
      <p>${c[s.name] || 0} questions</p><button class="btn btn-outline btn-sm" data-subject="${UI.esc(s.name)}">Explore</button></div>`;
  },
  leaderRows(sorted, key, n) {
    return sorted.slice(0, n).map((u, i) => `<div class="lb-row"><div class="rank ${i < 3 ? 'r' + (i + 1) : ''}">${i + 1}</div>${UI.avatar(u.username)}
      <div class="info"><a href="profile.html?u=${encodeURIComponent(u.username)}"><strong>${UI.esc(u.fullName)}</strong></a><br><small style="color:var(--muted)">@${UI.esc(u.username)}</small>
      <div class="badges">${UI.badgesFor(u).slice(0, 3).map(b => `<span class="badge">🏅 ${UI.esc(b)}</span>`).join('')}</div></div><div class="pts">${u[key]} pts</div></div>`).join('');
  },
  activityHTML(n) {
    const a = Store.activity().slice(0, n);
    return a.map(x => `<div class="activity"><strong>@${UI.esc(x.user)}</strong> ${UI.esc(x.text)}<small>${UI.timeAgo(x.time)}</small></div>`).join('') || '<p>No activity yet.</p>';
  },
  goSubject(name) { window.location.href = 'explore.html?subject=' + encodeURIComponent(name); },

  home() {
    const render = () => {
      const c = this.subjectCounts();
      document.getElementById('homeSubjects').innerHTML = SUBJECTS.map(s => this.subjectCard(s, c)).join('');
      Q.renderList(document.getElementById('recentList'), { sort: 'newest' }, 5);
      const trending = Q.filter({ sort: 'popular' }).slice(0, 4);
      document.getElementById('trendingList').innerHTML = trending.map(q => `<div class="mini"><a href="question-details.html?id=${q.id}">🔥 ${UI.esc(q.title)}</a><small>${UI.esc(q.subject)} · ${Q.score(q)} upvotes · ${Q.count(q.id)} answers</small></div>`).join('');
      const best = Store.answers().filter(a => a.best).sort((a, b) => b.up - a.up).slice(0, 3);
      document.getElementById('featuredAnswers').innerHTML = best.map(a => {
        const q = Store.questions().find(x => x.id === a.qid); if (!q) return '';
        return `<div class="card hover"><span class="best-label">✔ Best Answer</span><h3 style="font-size:1rem;margin-bottom:8px"><a href="question-details.html?id=${q.id}">${UI.esc(q.title)}</a></h3>
        <p style="color:var(--muted);font-size:.9rem;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${UI.esc(a.text)}</p>
        <div class="q-meta" style="margin-top:12px"><span class="user-chip">${UI.avatar(a.user, 'sm')} @${UI.esc(a.user)}</span><span>👍 ${a.up}</span></div></div>`;
      }).join('');
      const top = [...Store.users()].sort((a, b) => b.points - a.points).slice(0, 4);
      document.getElementById('topContrib').innerHTML = top.map(u => `<a class="card hover contrib" href="profile.html?u=${encodeURIComponent(u.username)}">${UI.avatar(u.username)}<strong>${UI.esc(u.fullName)}</strong><br><small style="color:var(--muted)">@${UI.esc(u.username)}</small><p style="color:var(--green-d);font-weight:700">${u.points} pts</p></a>`).join('');
      document.getElementById('statQ').textContent = Store.questions().length;
      document.getElementById('statA').textContent = Store.answers().length;
      document.getElementById('statU').textContent = Store.users().length;
    };
    UI.rerender = render; render();
    document.getElementById('heroSearch').addEventListener('submit', e => {
      e.preventDefault(); const t = document.getElementById('heroInput').value.trim();
      window.location.href = 'explore.html' + (t ? '?q=' + encodeURIComponent(t) : '');
    });
  },

  subjects() {
    const c = this.subjectCounts();
    document.getElementById('subjectGrid').innerHTML = SUBJECTS.map(s => this.subjectCard(s, c)).join('');
    const res = document.getElementById('subjectResults'), title = document.getElementById('subjectTitle');
    let current = null;
    const show = name => {
      current = name; title.textContent = name + ' Questions'; document.getElementById('subjectPanel').style.display = 'block';
      const total = Q.renderList(res, { subject: name, sort: 'newest' });
      document.getElementById('subjectCount').textContent = total + ' question(s)';
      document.getElementById('subjectAsk').href = 'ask-question.html?subject=' + encodeURIComponent(name);
      document.getElementById('subjectPanel').scrollIntoView({ behavior: 'smooth' });
    };
    UI.rerender = () => { if (current) Q.renderList(res, { subject: current, sort: 'newest' }); };
    document.getElementById('subjectGrid').addEventListener('click', e => { const b = e.target.closest('[data-subject]'); if (b) show(b.dataset.subject); });
    const pre = new URLSearchParams(location.search).get('subject'); if (pre && SUBJECTS.some(s => s.name === pre)) show(pre);
  },

  community() {
    const users = Store.users(); let tab = 'weekly';
    const render = () => {
      const key = { weekly: 'weekly', monthly: 'monthly', alltime: 'points' }[tab];
      document.querySelectorAll('#lbTabs .pill').forEach(p => p.classList.toggle('active', p.dataset.tab === tab));
      document.getElementById('lbBody').innerHTML = this.leaderRows([...users].sort((a, b) => b[key] - a[key]), key, 10);
      document.getElementById('activityBody').innerHTML = this.activityHTML(10);
    };
    document.querySelectorAll('#lbTabs .pill').forEach(p => p.addEventListener('click', () => { tab = p.dataset.tab; render(); }));
    const top = [...users].sort((a, b) => b.points - a.points).slice(0, 4);
    document.getElementById('communityTop').innerHTML = top.map(u => `<a class="card hover contrib" href="profile.html?u=${encodeURIComponent(u.username)}">${UI.avatar(u.username)}<strong>${UI.esc(u.fullName)}</strong><br><small style="color:var(--muted)">${UI.badgesFor(u)[0] || ''}</small><p style="color:var(--green-d);font-weight:700">${u.points} total pts</p></a>`).join('');
    UI.rerender = render; render();
  },

  profile() {
    const wanted = new URLSearchParams(location.search).get('u'), me = Auth.current();
    const render = () => {
      const user = wanted ? Store.user(wanted) : me;
      const wrap = document.getElementById('profileWrap');
      if (!user) { wrap.innerHTML = wanted ? '<div class="card no-results"><h3>User not found</h3></div>' : '<div class="card no-results"><div class="big">🔒</div><h3>Please log in to view your profile</h3><p style="margin-top:12px"><a class="btn btn-primary" href="login.html?next=profile.html">Log in</a></p></div>'; return; }
      const own = me && me.username === user.username;
      const qs = Store.questions().filter(q => q.user === user.username).sort((a, b) => new Date(b.date) - new Date(a.date));
      const as = Store.answers().filter(a => a.user === user.username).sort((a, b) => new Date(b.date) - new Date(a.date));
      const bmIds = own ? (Store.bookmarks()[user.username] || []) : [];
      const bms = Store.questions().filter(q => bmIds.includes(q.id));
      const qTitle = id => { const q = Store.questions().find(x => x.id === id); return q ? q.title : 'Deleted question'; };
      wrap.innerHTML = `<div class="card fade"><div class="profile-head">${UI.avatar(user.username, 'xl')}<div style="flex:1;min-width:220px">
        <h1 style="font-size:1.7rem">${UI.esc(user.fullName)}</h1><p style="color:var(--muted)">@${UI.esc(user.username)} · Joined ${new Date(user.joined).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</p>
        <div class="badges" style="margin-top:8px">${UI.badgesFor(user).map(b => `<span class="badge">🏅 ${UI.esc(b)}</span>`).join('')}</div></div>
        ${own ? '<button class="btn btn-outline" id="editAbout">✏️ Edit About</button>' : ''}</div>
        <h3 style="margin-top:20px">About</h3><p id="aboutText">${UI.esc(user.about)}</p>
        <form id="aboutForm" class="form" style="display:none"><textarea name="about" maxlength="300"></textarea><div><button class="btn btn-primary btn-sm" type="submit">Save</button> <button class="btn btn-ghost btn-sm" type="button" id="cancelAbout">Cancel</button></div></form></div>
        <div class="stat-row"><div class="card stat"><b>${qs.length}</b><span>Questions Asked</span></div><div class="card stat"><b>${as.length}</b><span>Answers Submitted</span></div>
        <div class="card stat"><b>${user.points}</b><span>Total Points</span></div><div class="card stat"><b>${UI.badgesFor(user).length}</b><span>Badges</span></div></div>
        <div class="grid g-3" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
        <div class="card"><h3>Recent Questions</h3>${qs.slice(0, 5).map(q => `<div class="mini"><a href="question-details.html?id=${q.id}">${UI.esc(q.title)}</a><small>${UI.esc(q.subject)} · ${UI.timeAgo(q.date)}</small></div>`).join('') || '<p style="color:var(--muted)">No questions yet.</p>'}</div>
        <div class="card"><h3>Recent Answers</h3>${as.slice(0, 5).map(a => `<div class="mini"><a href="question-details.html?id=${a.qid}">${UI.esc(qTitle(a.qid))}</a><small>${UI.esc(a.text.slice(0, 70))}... · ${UI.timeAgo(a.date)}</small></div>`).join('') || '<p style="color:var(--muted)">No answers yet.</p>'}</div>
        <div class="card"><h3>Bookmarked Questions</h3>${own ? (bms.map(q => `<div class="mini"><a href="question-details.html?id=${q.id}">${UI.esc(q.title)}</a><small>${UI.esc(q.subject)} · <button class="bm-btn active" data-bookmark="${q.id}">Remove</button></small></div>`).join('') || '<p style="color:var(--muted)">Nothing bookmarked yet.</p>') : '<p style="color:var(--muted)">Bookmarks are private.</p>'}</div></div>`;
      if (own) {
        const form = document.getElementById('aboutForm'), txt = document.getElementById('aboutText');
        document.getElementById('editAbout').addEventListener('click', () => { form.style.display = 'flex'; txt.style.display = 'none'; form.elements.about.value = user.about; });
        document.getElementById('cancelAbout').addEventListener('click', () => { form.style.display = 'none'; txt.style.display = 'block'; });
        form.addEventListener('submit', e => {
          e.preventDefault(); const v = form.elements.about.value.trim();
          if (v.length < 5) return UI.toast('About section must be at least 5 characters.', 'bad');
          Store.updateUser(user.username, u => { u.about = v; }); UI.toast('Profile updated!', 'ok'); render();
        });
      }
    };
    UI.rerender = render; render();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  UI.renderLayout();
  Auth.initForms();
  Q.bind();
  const page = document.body.dataset.page;
  try {
    if (page === 'home') Pages.home();
    else if (page === 'explore') Q.initExplore();
    else if (page === 'ask') Q.initAsk();
    else if (page === 'details') Q.initDetails();
    else if (page === 'subjects') Pages.subjects();
    else if (page === 'community') Pages.community();
    else if (page === 'profile') Pages.profile();
  } catch (err) { console.error(err); }
  document.addEventListener('click', e => { const b = e.target.closest('.subject-card [data-subject]'); if (b && page === 'home') Pages.goSubject(b.dataset.subject); });
});

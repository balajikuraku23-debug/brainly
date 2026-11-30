/* auth.js - accounts with Supabase Auth. Passwords are hashed by Supabase, never stored in the browser. */
const Auth = {
  KEY: 'bc_me',
  current() { try { return JSON.parse(localStorage.getItem(this.KEY)) || null; } catch (e) { return null; } },
  isLoggedIn() { return !!this.current(); },
  // Loads the signed-in user's profile and caches it so pages can read it synchronously.
  async refresh() {
    if (!window.sb) return null;
    const { data } = await sb.auth.getSession();
    const user = data.session?.user;
    if (!user) { localStorage.removeItem(this.KEY); return null; }
    const { data: p } = await sb.from('profiles').select('username, full_name').eq('id', user.id).maybeSingle();
    const me = { id: user.id, email: user.email, username: p?.username || user.email.split('@')[0], fullName: p?.full_name || '' };
    localStorage.setItem(this.KEY, JSON.stringify(me));
    return me;
  },
  requireLogin(msg) {
    UI.toast(msg || 'Please log in to continue.', 'bad');
    setTimeout(() => { window.location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); }, 1200);
    return false;
  },
  async logout() {
    if (window.sb) await sb.auth.signOut();
    localStorage.removeItem(this.KEY);
    UI.toast('You have been logged out.', 'ok');
    setTimeout(() => { window.location.href = 'index.html'; }, 700);
  },
  showAlert(box, msg, type) { box.textContent = msg; box.className = 'alert show ' + type; },
  setErr(input, msg) {
    const err = input.parentElement.querySelector('.err');
    if (err) err.textContent = msg || '';
    input.classList.toggle('invalid', !!msg);
    return !msg;
  },
  async register(f) {
    const alertBox = document.getElementById('formAlert');
    const v = n => f.elements[n].value.trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let ok = true;
    ok = this.setErr(f.elements.fullName, v('fullName').length < 3 ? 'Enter your full name (min 3 characters).' : '') && ok;
    ok = this.setErr(f.elements.username, !/^[a-zA-Z0-9_]{3,20}$/.test(v('username')) ? '3-20 letters, numbers or underscore.' : '') && ok;
    ok = this.setErr(f.elements.email, !emailRe.test(v('email')) ? 'Enter a valid email address.' : '') && ok;
    ok = this.setErr(f.elements.password, f.elements.password.value.length < 8 ? 'Password must be at least 8 characters.' : '') && ok;
    ok = this.setErr(f.elements.confirm, f.elements.confirm.value !== f.elements.password.value ? 'Passwords do not match.' : '') && ok;
    if (!ok) { this.showAlert(alertBox, 'Please fix the errors below.', 'bad'); return; }
    if (!window.sb) { this.showAlert(alertBox, 'Accounts are not set up yet. Check js/config.js.', 'bad'); return; }

    // Username must be unique (profiles are publicly readable).
    const { data: taken } = await sb.from('profiles').select('id').ilike('username', v('username')).maybeSingle();
    if (taken) { this.setErr(f.elements.username, 'Username already taken.'); this.showAlert(alertBox, 'Please fix the errors below.', 'bad'); return; }

    const { data, error } = await sb.auth.signUp({
      email: v('email'),
      password: f.elements.password.value,
      options: { data: { username: v('username'), full_name: v('fullName') } },
    });
    if (error) { this.showAlert(alertBox, error.message, 'bad'); return; }
    if (!data.session) {
      this.showAlert(alertBox, 'Check your email to confirm your account, then log in.', 'info');
      return;
    }
    UI.toast('Registration successful!', 'ok');
    this.showAlert(alertBox, 'Registration successful! Redirecting...', 'ok');
    await this.refresh();
    setTimeout(() => { window.location.href = 'index.html'; }, 1200);
  },
  async login(f) {
    const alertBox = document.getElementById('formAlert');
    const email = f.elements.email.value.trim();
    const pw = f.elements.password.value;
    let ok = this.setErr(f.elements.email, !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address.' : '');
    ok = this.setErr(f.elements.password, !pw ? 'Password is required.' : '') && ok;
    if (!ok) return;
    if (!window.sb) { this.showAlert(alertBox, 'Accounts are not set up yet. Check js/config.js.', 'bad'); return; }
    const { error } = await sb.auth.signInWithPassword({ email, password: pw });
    if (error) { this.showAlert(alertBox, 'Invalid email or password.', 'bad'); return; }
    const me = await this.refresh();
    this.showAlert(alertBox, 'Login successful! Welcome back, ' + (me?.fullName || me?.username || '') + '.', 'ok');
    UI.toast('Login successful!', 'ok');
    const next = new URLSearchParams(location.search).get('next');
    setTimeout(() => { window.location.href = next && /^[\w\-.?=&%]+$/.test(next) ? next : 'index.html'; }, 1000);
  },
  initForms() {
    const reg = document.getElementById('signupForm'), log = document.getElementById('loginForm');
    if (reg) reg.addEventListener('submit', e => { e.preventDefault(); this.register(reg); });
    if (log) log.addEventListener('submit', e => { e.preventDefault(); this.login(log); });
    document.querySelectorAll('[data-toggle-pw]').forEach(b => b.addEventListener('click', () => {
      const i = document.getElementById(b.dataset.togglePw); i.type = i.type === 'password' ? 'text' : 'password';
    }));
    // Keep the cached profile in sync with Supabase (login, logout, token refresh in other tabs).
    if (window.sb) {
      sb.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') localStorage.removeItem(this.KEY);
        else if (event === 'SIGNED_IN') this.refresh();
      });
      this.refresh();
    }
    if (this.isLoggedIn() && (reg || log)) {
      this.showAlert(document.getElementById('formAlert'), 'You are already logged in as @' + this.current().username + '.', 'info');
    }
  }
};

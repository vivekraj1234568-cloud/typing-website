// ===== AUTH.JS =====

function doLogin() {
  const name = document.getElementById('loginName').value.trim();
  const pass = document.getElementById('loginPass').value;
  const msg = document.getElementById('loginMsg');
  if (!name || !pass) { msg.textContent = '⚠ Please fill all fields'; return; }
  const users = DB.getUsers();
  if (!users[name]) { msg.textContent = '✗ User not found'; return; }
  if (users[name].password !== btoa(pass)) { msg.textContent = '✗ Wrong password'; return; }
  DB.saveCurrentUser({ username: name, email: users[name].email });
  updateNavUser();
  showToast(`Welcome back, ${name}! 🎉`);
  showSection('home');
}

function doRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass = document.getElementById('regPass').value;
  const msg = document.getElementById('regMsg');
  if (!name || !email || !pass) { msg.textContent = '⚠ Please fill all fields'; return; }
  if (name.length < 3) { msg.textContent = '⚠ Username min 3 chars'; return; }
  if (pass.length < 4) { msg.textContent = '⚠ Password min 4 chars'; return; }
  const users = DB.getUsers();
  if (users[name]) { msg.textContent = '✗ Username already taken'; return; }
  users[name] = { password: btoa(pass), email, lessons: {}, bestWPM: 0, bestAcc: 0, totalTests: 0, joinDate: Date.now() };
  DB.saveUsers(users);
  DB.saveCurrentUser({ username: name, email });
  updateNavUser();
  showToast(`Account created! Welcome, ${name}! 🚀`);
  showSection('home');
}

function doLogout() {
  DB.clearCurrentUser();
  updateNavUser();
  showToast('Logged out. See you soon! 👋');
  showSection('home');
}

function updateNavUser() {
  const user = DB.getCurrentUser();
  const navUser = document.getElementById('navUser');
  if (user) {
    navUser.innerHTML = `
      <div class="user-pill">
        <span class="user-avatar">${user.username[0].toUpperCase()}</span>
        <span class="user-name">${user.username}</span>
        <button class="btn-logout" onclick="doLogout()">Logout</button>
      </div>
    `;
    // inject user-pill css dynamically if not present
    if (!document.getElementById('user-pill-style')) {
      const s = document.createElement('style');
      s.id = 'user-pill-style';
      s.textContent = `
        .user-pill { display:flex; align-items:center; gap:0.5rem; background:rgba(0,245,255,0.08); border:1px solid var(--border); border-radius:50px; padding:0.35rem 0.9rem; }
        .user-avatar { width:28px; height:28px; border-radius:50%; background:var(--accent); color:var(--bg); display:inline-flex; align-items:center; justify-content:center; font-weight:900; font-size:0.85rem; }
        .user-name { font-weight:700; font-size:0.9rem; color:var(--accent); }
        .btn-logout { background:none; border:none; color:var(--text2); cursor:pointer; font-size:0.75rem; padding:0; transition:color 0.2s; }
        .btn-logout:hover { color:var(--red); }
      `;
      document.head.appendChild(s);
    }
  } else {
    navUser.innerHTML = `<button class="btn-glow" onclick="showSection('auth')">Login / Register</button>`;
  }
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((t,i) => {
    t.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
  });
  document.getElementById('authLogin').classList.toggle('active', tab === 'login');
  document.getElementById('authRegister').classList.toggle('active', tab === 'register');
}

function requireLogin(action) {
  const user = DB.getCurrentUser();
  if (!user) {
    showToast('Please login to ' + action + '!');
    showSection('auth');
    return false;
  }
  return true;
}

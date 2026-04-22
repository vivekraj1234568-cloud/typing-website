// ===== APP.JS - Main Application Controller =====

// ===== NAVIGATION =====
function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const el = document.getElementById('sec-' + name);
  if (el) { el.classList.add('active'); }

  // Update nav links
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.getAttribute('onclick')?.includes("'" + name + "'"));
  });

  // Section-specific init
  if (name === 'lessons') initLessons();
  if (name === 'practice') initPractice();
  if (name === 'multiplayer') showMpLobby();
  if (name === 'leaderboard') initLeaderboard();
  if (name === 'home') initHomeAnimations();

  // Close mobile menu
  document.getElementById('navLinks')?.classList.remove('open');

  window.scrollTo(0, 0);
}

function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

// ===== HOME ANIMATIONS =====
function initHomeAnimations() {
  animateCounters();
  animateHeroType();
  buildKeyboard();
}

function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseInt(el.getAttribute('data-target'));
    let current = 0;
    const increment = target / 60;
    const update = () => {
      current = Math.min(current + increment, target);
      el.textContent = Math.floor(current).toLocaleString();
      if (current < target) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  });
}

const heroWords = ['Speed', 'Accuracy', 'Typing', 'Excellence'];
let heroWordIdx = 0;
let heroCharIdx = 0;
let heroDeleting = false;
let heroTimeout = null;

function animateHeroType() {
  clearTimeout(heroTimeout);
  const el = document.getElementById('heroTypeAnim');
  if (!el) return;
  const word = heroWords[heroWordIdx];
  if (!heroDeleting) {
    el.textContent = word.slice(0, heroCharIdx + 1);
    heroCharIdx++;
    if (heroCharIdx >= word.length) {
      heroDeleting = true;
      heroTimeout = setTimeout(animateHeroType, 1800);
      return;
    }
  } else {
    el.textContent = word.slice(0, heroCharIdx - 1);
    heroCharIdx--;
    if (heroCharIdx <= 0) {
      heroDeleting = false;
      heroWordIdx = (heroWordIdx + 1) % heroWords.length;
    }
  }
  heroTimeout = setTimeout(animateHeroType, heroDeleting ? 60 : 100);
}

function buildKeyboard() {
  const rows = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L',';'],
    ['Z','X','C','V','B','N','M',',','.','/'],
  ];
  const kbd = document.getElementById('keyboardAnim');
  if (!kbd) return;
  kbd.innerHTML = rows.map(row => `
    <div style="display:flex;gap:5px;justify-content:center;margin-bottom:5px">
      ${row.map(k => `<div class="key" style="
        background:rgba(0,245,255,0.06);border:1px solid rgba(0,245,255,0.2);
        border-radius:6px;padding:8px 12px;font-family:'Share Tech Mono';
        font-size:0.8rem;color:var(--text2);cursor:default;min-width:36px;text-align:center;
        transition:all 0.1s;user-select:none
      ">${k}</div>`).join('')}
    </div>
  `).join('') + `<div style="display:flex;gap:5px;justify-content:center;margin-top:5px">
    <div style="background:rgba(0,245,255,0.06);border:1px solid rgba(0,245,255,0.2);border-radius:6px;padding:8px;font-family:'Share Tech Mono';font-size:0.8rem;color:var(--text2);width:200px;text-align:center">SPACE</div>
  </div>`;

  // Animate random key presses
  setInterval(() => {
    const keys = kbd.querySelectorAll('.key');
    const k = keys[Math.floor(Math.random() * keys.length)];
    if (k) {
      k.style.background = 'rgba(0,245,255,0.25)';
      k.style.color = '#00f5ff';
      k.style.boxShadow = '0 0 8px rgba(0,245,255,0.5)';
      k.style.transform = 'translateY(2px)';
      setTimeout(() => {
        k.style.background = 'rgba(0,245,255,0.06)';
        k.style.color = 'var(--text2)';
        k.style.boxShadow = 'none';
        k.style.transform = 'none';
      }, 150);
    }
  }, 150);
}

// ===== PARTICLES BACKGROUND =====
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  for (let i = 0; i < 50; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 3 + 1;
    const duration = Math.random() * 20 + 10;
    const delay = Math.random() * 20;
    p.style.cssText = `
      position:absolute;border-radius:50%;
      width:${size}px;height:${size}px;
      background:rgba(0,245,255,${Math.random() * 0.4 + 0.1});
      left:${Math.random()*100}%;top:${Math.random()*100}%;
      animation:float ${duration}s ease-in-out ${delay}s infinite;
      pointer-events:none;
    `;
    container.appendChild(p);
  }
}

// ===== TOAST =====
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ===== CONFETTI =====
function launchConfetti() {
  const colors = ['#00f5ff','#ff6b35','#a855f7','#ffd700','#00ff88','#ff3366'];
  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left:${Math.random()*100}vw;
      top:-20px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      transform:rotate(${Math.random()*360}deg);
      animation:particleFall ${1+Math.random()*2}s ease forwards;
      animation-delay:${Math.random()*0.5}s;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
}

// ===== KEYBOARD SOUND (optional, visual feedback) =====
function triggerKeyFlash(char) {
  const kbd = document.getElementById('keyboardAnim');
  if (!kbd) return;
  const keys = kbd.querySelectorAll('.key');
  keys.forEach(k => {
    if (k.textContent.trim().toUpperCase() === char.toUpperCase()) {
      k.style.background = 'rgba(0,245,255,0.4)';
      k.style.color = '#00f5ff';
      setTimeout(() => {
        k.style.background = 'rgba(0,245,255,0.06)';
        k.style.color = 'var(--text2)';
      }, 100);
    }
  });
}

// ===== WINDOW RESIZE =====
window.addEventListener('resize', () => {
  const canvas = document.getElementById('gameCanvas');
  if (canvas && canvas.style.display !== 'none') {
    canvas.width = canvas.offsetWidth;
  }
});

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  updateNavUser();
  initParticles();
  showSection('home');

  // Prevent Tab in typing areas
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const active = document.activeElement;
      if (active && active.classList.contains('typing-input')) {
        e.preventDefault();
      }
    }
  });

  // Smooth hover sounds (visual pulse on correct chars)
  document.querySelectorAll('.typing-input').forEach(inp => {
    inp.addEventListener('keyup', (e) => {
      if (e.key && e.key.length === 1) triggerKeyFlash(e.key);
    });
  });
});

// ===== GAMES.JS =====

let gameState = {
  type: null, score: 0, lives: 3, level: 1,
  running: false, animFrame: null, timer: null,
  words: [], particles: [], canvas: null, ctx: null
};

function startGame(type) {
  gameState.type = type;
  gameState.score = 0; gameState.lives = 3; gameState.level = 1;
  gameState.words = []; gameState.particles = [];
  gameState.running = true;

  document.getElementById('gameArea').classList.remove('hidden');
  document.getElementById('gameScore').textContent = 'Score: 0';
  document.getElementById('gameLives').textContent = 'Lives: ❤️❤️❤️';
  document.getElementById('gameLevel').textContent = 'Level: 1';
  document.getElementById('gameInput').value = '';
  document.getElementById('gameInput').focus();

  const canvas = document.getElementById('gameCanvas');
  gameState.canvas = canvas;
  canvas.width = canvas.offsetWidth;
  canvas.height = 400;
  gameState.ctx = canvas.getContext('2d');

  cancelAnimationFrame(gameState.animFrame);
  clearInterval(gameState.timer);

  if (type === 'wordfall') startWordFall();
  else if (type === 'zombie') startZombie();
  else if (type === 'balloon') startBalloon();
  else if (type === 'typeracer') startTypeRacer();

  // Bind input
  const inp = document.getElementById('gameInput');
  inp.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const val = inp.value.trim().toLowerCase();
      if (val) { handleGameWord(val); inp.value = ''; }
    }
  };
}

function stopGame() {
  gameState.running = false;
  cancelAnimationFrame(gameState.animFrame);
  clearInterval(gameState.timer);
  document.getElementById('gameArea').classList.add('hidden');
}

function handleGameWord(word) {
  if (gameState.type === 'wordfall' || gameState.type === 'zombie') {
    const idx = gameState.words.findIndex(w => w.text.toLowerCase() === word);
    if (idx !== -1) {
      const w = gameState.words[idx];
      gameState.words.splice(idx, 1);
      gameState.score += Math.ceil(w.text.length * 10 * gameState.level);
      addParticles(w.x, w.y, '#00f5ff');
      updateGameHUD();
      checkLevelUp();
    }
  } else if (gameState.type === 'balloon') {
    const idx = gameState.words.findIndex(w => w.text.toLowerCase() === word);
    if (idx !== -1) {
      const w = gameState.words[idx];
      gameState.words.splice(idx, 1);
      gameState.score += Math.ceil(w.text.length * 15 * gameState.level);
      addParticles(w.x, w.y, w.color);
      updateGameHUD();
      checkLevelUp();
    }
  }
}

function updateGameHUD() {
  document.getElementById('gameScore').textContent = 'Score: ' + gameState.score;
  const hearts = '❤️'.repeat(gameState.lives) + '🖤'.repeat(Math.max(0, 3 - gameState.lives));
  document.getElementById('gameLives').textContent = 'Lives: ' + hearts;
  document.getElementById('gameLevel').textContent = 'Level: ' + gameState.level;
}

function checkLevelUp() {
  const threshold = gameState.level * 500;
  if (gameState.score >= threshold) { gameState.level++; updateGameHUD(); showToast('Level Up! 🚀'); }
}

function loseLife() {
  gameState.lives--;
  updateGameHUD();
  if (gameState.lives <= 0) gameOver();
}

function gameOver() {
  gameState.running = false;
  cancelAnimationFrame(gameState.animFrame);
  clearInterval(gameState.timer);
  const ctx = gameState.ctx;
  const canvas = gameState.canvas;
  ctx.fillStyle = 'rgba(3,8,18,0.85)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ff3366';
  ctx.font = 'bold 48px Orbitron';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2 - 30);
  ctx.fillStyle = '#00f5ff';
  ctx.font = '28px Orbitron';
  ctx.fillText('Score: ' + gameState.score, canvas.width/2, canvas.height/2 + 30);
  ctx.fillStyle = '#8bacc8';
  ctx.font = '18px Rajdhani';
  ctx.fillText('Press Exit and try again!', canvas.width/2, canvas.height/2 + 70);

  const user = DB.getCurrentUser();
  if (user) {
    const userData = DB.getUserData(user.username);
    userData.bestGameScore = Math.max(userData.bestGameScore || 0, gameState.score);
    DB.saveUserData(user.username, userData);
  }
}

// ===== WORD FALL GAME =====
function startWordFall() {
  spawnFallingWord();
  gameState.timer = setInterval(() => {
    if (!gameState.running) return;
    spawnFallingWord();
  }, Math.max(800, 2000 - gameState.level * 100));
  gameLoop();
}

function spawnFallingWord() {
  if (!gameState.running) return;
  const difficulty = gameState.level <= 2 ? 'easy' : gameState.level <= 5 ? 'medium' : 'hard';
  const pool = GAME_WORDS[difficulty];
  const text = pool[Math.floor(Math.random() * pool.length)];
  const canvas = gameState.canvas;
  gameState.words.push({
    text, x: 50 + Math.random() * (canvas.width - 120),
    y: -20, speed: 0.5 + Math.random() * 0.5 + gameState.level * 0.1,
    color: ['#00f5ff','#ff6b35','#a855f7','#ffd700'][Math.floor(Math.random()*4)]
  });
}

function gameLoop() {
  if (!gameState.running) return;
  const ctx = gameState.ctx;
  const canvas = gameState.canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw scanline bg
  ctx.fillStyle = 'rgba(3,8,18,0.3)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw grid
  ctx.strokeStyle = 'rgba(0,245,255,0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke(); }
  for (let y = 0; y < canvas.height; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke(); }

  // Danger zone line
  ctx.strokeStyle = 'rgba(255,51,102,0.3)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10,5]);
  ctx.beginPath(); ctx.moveTo(0, canvas.height - 40); ctx.lineTo(canvas.width, canvas.height - 40); ctx.stroke();
  ctx.setLineDash([]);

  // Update & draw words
  const currentInput = document.getElementById('gameInput').value.toLowerCase();
  gameState.words.forEach((w, i) => {
    w.y += w.speed;
    if (w.y > canvas.height - 40) {
      gameState.words.splice(i, 1);
      loseLife();
      return;
    }
    // Glow
    ctx.shadowColor = w.color;
    ctx.shadowBlur = 15;
    ctx.font = `bold ${14 + w.text.length}px "Share Tech Mono"`;
    // Highlight matching prefix
    if (currentInput && w.text.toLowerCase().startsWith(currentInput)) {
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffd700';
    } else {
      ctx.fillStyle = w.color;
    }
    ctx.textAlign = 'center';
    ctx.fillText(w.text, w.x, w.y);
    ctx.shadowBlur = 0;
  });

  // Particles
  drawParticles(ctx);
  gameState.animFrame = requestAnimationFrame(gameLoop);
}

// ===== ZOMBIE GAME =====
function startZombie() {
  spawnZombie();
  gameState.timer = setInterval(() => {
    if (!gameState.running) return;
    spawnZombie();
  }, Math.max(1000, 3000 - gameState.level * 200));
  zombieLoop();
}

function spawnZombie() {
  if (!gameState.running) return;
  const canvas = gameState.canvas;
  const difficulty = gameState.level <= 2 ? 'easy' : gameState.level <= 4 ? 'medium' : 'hard';
  const pool = GAME_WORDS[difficulty];
  const text = pool[Math.floor(Math.random() * pool.length)];
  const side = Math.random() > 0.5 ? 'left' : 'right';
  gameState.words.push({
    text, y: 50 + Math.random() * (gameState.canvas.height - 60),
    x: side === 'left' ? -50 : canvas.width + 50,
    targetX: canvas.width / 2,
    speed: (1.3 + gameState.level * 0.1) * (side === 'left' ? 1 : -1),
    emoji: ['🧟','🧟‍♀️','👻','💀'][Math.floor(Math.random()*4)],
    color: 'rgba(255,51,102,0.8)'
  });
}

function zombieLoop() {
  if (!gameState.running) return;
  const ctx = gameState.ctx;
  const canvas = gameState.canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ground
  ctx.fillStyle = 'rgba(100,50,0,0.3)';
  ctx.fillRect(0, canvas.height - 60, canvas.width, 60);

  const currentInput = document.getElementById('gameInput').value.toLowerCase();
  const midX = canvas.width / 2;

  gameState.words.forEach((w, i) => {
    w.x += w.speed;
    const reachedCenter = (w.speed > 0 && w.x >= midX - 30) || (w.speed < 0 && w.x <= midX + 30);
    if (reachedCenter) {
      gameState.words.splice(i, 1);
      loseLife();
      addParticles(midX, canvas.height - 90, '#ff3366');
      return;
    }
    ctx.font = '30px serif';
    ctx.textAlign = 'center';
    ctx.fillText(w.emoji, w.x, w.y - 10);
    const matching = currentInput && w.text.toLowerCase().startsWith(currentInput);
    ctx.shadowColor = matching ? '#ffd700' : '#ff3366';
    ctx.shadowBlur = matching ? 20 : 8;
    ctx.fillStyle = matching ? '#ffd700' : '#ff6666';
    ctx.font = `bold 13px "Share Tech Mono"`;
    ctx.fillText(w.text, w.x, w.y + 25);
    ctx.shadowBlur = 0;
  });

  // Player
  ctx.font = '36px serif';
  ctx.textAlign = 'center';
  ctx.fillText('🧙', midX, canvas.height - 20);

  drawParticles(ctx);
  gameState.animFrame = requestAnimationFrame(zombieLoop);
}

// ===== BALLOON GAME =====
function startBalloon() {
  spawnBalloon();
  gameState.timer = setInterval(() => { if (gameState.running) spawnBalloon(); }, 1500);
  balloonLoop();
}

function spawnBalloon() {
  if (!gameState.running) return;
  const canvas = gameState.canvas;
  const difficulty = gameState.level <= 2 ? 'easy' : 'medium';
  const pool = GAME_WORDS[difficulty];
  const text = pool[Math.floor(Math.random() * pool.length)];
  const colors = ['#ff6b35','#a855f7','#00f5ff','#ff3366','#ffd700','#00ff88'];
  gameState.words.push({
    text, x: 50 + Math.random() * (canvas.width - 100),
    y: canvas.height + 50, speed: -(0.6 + Math.random() * 0.4 + gameState.level * 0.05),
    color: colors[Math.floor(Math.random() * colors.length)],
    radius: 35 + text.length * 3, wobble: Math.random() * Math.PI * 2
  });
}

function balloonLoop() {
  if (!gameState.running) return;
  const ctx = gameState.ctx;
  const canvas = gameState.canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'linear-gradient(180deg, #030812, #060f1e)';
  ctx.fillStyle = '#030d1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    ctx.arc((i * 67 + 13) % canvas.width, (i * 43 + 7) % canvas.height, 1, 0, Math.PI*2);
    ctx.fill();
  }

  const currentInput = document.getElementById('gameInput').value.toLowerCase();
  gameState.words.forEach((w, i) => {
    w.y += w.speed;
    w.wobble += 0.05;
    w.x += Math.sin(w.wobble) * 0.5;
    if (w.y < -100) {
      gameState.words.splice(i, 1);
      loseLife();
      return;
    }
    const matching = currentInput && w.text.toLowerCase().startsWith(currentInput);
    // Balloon body
    ctx.shadowColor = matching ? '#ffd700' : w.color;
    ctx.shadowBlur = matching ? 25 : 10;
    ctx.fillStyle = matching ? '#ffd700' : w.color;
    ctx.beginPath();
    ctx.ellipse(w.x, w.y, w.radius, w.radius * 1.2, 0, 0, Math.PI*2);
    ctx.fill();
    // String
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(w.x, w.y + w.radius * 1.2); ctx.lineTo(w.x + Math.sin(w.wobble * 2) * 15, w.y + w.radius * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    // Text
    ctx.fillStyle = '#000';
    ctx.font = `bold ${Math.max(10, 14 - w.text.length)}px "Share Tech Mono"`;
    ctx.textAlign = 'center';
    ctx.fillText(w.text, w.x, w.y + 5);
  });

  drawParticles(ctx);
  gameState.animFrame = requestAnimationFrame(balloonLoop);
}

// ===== TYPE RACER GAME =====
function startTypeRacer() {
  gameState.racer = {
    text: getRandomWords(30), input: '',
    startTime: Date.now(), timeLeft: 60, done: false
  };
  document.getElementById('gameInput').placeholder = 'Type the words below...';
  typeRacerLoop();
  gameState.timer = setInterval(() => {
    if (!gameState.running) return;
    const elapsed = (Date.now() - gameState.racer.startTime) / 1000;
    gameState.racer.timeLeft = Math.max(0, 60 - elapsed);
    if (gameState.racer.timeLeft <= 0 && !gameState.racer.done) {
      gameState.racer.done = true;
      const words = gameState.racer.input.trim().split(/\s+/).filter(w=>w).length;
      const wpm = Math.round((words / 60) * 60);
      showToast(`Done! ${wpm} WPM! 🏆`);
      gameState.score = wpm * 100;
      updateGameHUD();
      setTimeout(gameOver, 500);
    }
  }, 200);

  const inp = document.getElementById('gameInput');
  inp.onkeydown = null;
  inp.oninput = (e) => {
    if (gameState.racer.done) return;
    gameState.racer.input = e.target.value;
    renderTypeRacer();
    if (gameState.racer.input.length >= gameState.racer.text.length - 20) {
      gameState.racer.text += ' ' + getRandomWords(20);
    }
  };
}

function renderTypeRacer() {
  const ctx = gameState.ctx;
  const canvas = gameState.canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#030812';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const input = gameState.racer.input;
  const text = gameState.racer.text;
  const elapsed = (Date.now() - gameState.racer.startTime) / 1000;
  const words = input.trim().split(/\s+/).filter(w=>w).length;
  const wpm = elapsed > 0 ? Math.round((words / elapsed) * 60) : 0;
  const timeLeft = Math.max(0, 60 - elapsed);

  ctx.fillStyle = '#00f5ff';
  ctx.font = 'bold 24px Orbitron';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.ceil(timeLeft)}s  |  ${wpm} WPM`, 20, 40);

  // Render text
  ctx.font = '18px "Share Tech Mono"';
  let x = 20, y = 100;
  const maxW = canvas.width - 40;
  for (let i = 0; i < Math.min(text.length, 300); i++) {
    let color = '#8bacc8';
    if (i < input.length) color = input[i] === text[i] ? '#00ff88' : '#ff3366';
    else if (i === input.length) color = '#ffd700';
    ctx.fillStyle = color;
    const ch = text[i];
    if (ch === ' ') {
      if (x + 10 > maxW) { x = 20; y += 30; }
      x += 8;
    } else {
      ctx.fillText(ch, x, y);
      x += 11;
    }
    if (x > maxW) { x = 20; y += 30; }
    if (y > canvas.height - 30) break;
  }
}

function typeRacerLoop() {
  if (!gameState.running || gameState.type !== 'typeracer') return;
  renderTypeRacer();
  gameState.animFrame = requestAnimationFrame(typeRacerLoop);
}

// ===== PARTICLES =====
function addParticles(x, y, color) {
  for (let i = 0; i < 10; i++) {
    gameState.particles.push({
      x, y, vx: (Math.random()-0.5) * 8, vy: (Math.random()-0.5) * 8,
      life: 1, color, size: 3 + Math.random() * 5
    });
  }
}

function drawParticles(ctx) {
  gameState.particles = gameState.particles.filter(p => p.life > 0);
  gameState.particles.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life -= 0.04;
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI*2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });
  ctx.globalAlpha = 1;
}


// ===== START GAME =====
function startGame(type) {
  gameState.type = type;
  gameState.score = 0;
  gameState.lives = 3;
  gameState.level = 1;

  gameState.words = [];
  gameState.particles = [];
  gameState.running = true;

  document.getElementById('gameArea').classList.remove('hidden');

  document.getElementById('gameScore').textContent = 'Score: 0';
  document.getElementById('gameLives').textContent = 'Lives: ❤️❤️❤️';
  document.getElementById('gameLevel').textContent = 'Level: 1';

  const inp = document.getElementById('gameInput');
  inp.value = '';
  inp.focus();
  inp.placeholder = 'Type here...';

  const canvas = document.getElementById('gameCanvas');

  gameState.canvas = canvas;

  // Responsive canvas
  canvas.width = canvas.offsetWidth;
  canvas.height = 400;

  gameState.ctx = canvas.getContext('2d');

  cancelAnimationFrame(gameState.animFrame);
  clearInterval(gameState.timer);

  if (type === 'wordfall') startWordFall();
  else if (type === 'zombie') startZombie();
  else if (type === 'balloon') startBalloon();
  else if (type === 'typeracer') startTypeRacer();

  inp.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();

      const val = inp.value.trim().toLowerCase();

      if (val) {
        handleGameWord(val);
        inp.value = '';
      }
    }
  };
}
// ===== WORD FALL LOOP =====
function gameLoop() {
  if (!gameState.running) return;

  const ctx = gameState.ctx;
  const canvas = gameState.canvas;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  ctx.fillStyle = 'rgba(3,8,18,0.9)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid
  ctx.strokeStyle = 'rgba(0,245,255,0.05)';
  ctx.lineWidth = 1;

  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Danger line
  ctx.strokeStyle = 'rgba(255,51,102,0.4)';
  ctx.lineWidth = 2;

  ctx.setLineDash([10, 5]);

  ctx.beginPath();
  ctx.moveTo(0, canvas.height - 40);
  ctx.lineTo(canvas.width, canvas.height - 40);
  ctx.stroke();

  ctx.setLineDash([]);

  const currentInput =
    document.getElementById('gameInput').value.toLowerCase();

  // IMPORTANT FIX:
  // reverse loop to avoid splice bugs
  for (let i = gameState.words.length - 1; i >= 0; i--) {

    const w = gameState.words[i];

    w.y += w.speed;

    if (w.y > canvas.height - 40) {
      gameState.words.splice(i, 1);
      loseLife();
      continue;
    }

    ctx.shadowColor = w.color;
    ctx.shadowBlur = 15;

    ctx.font = `bold ${14 + w.text.length}px "Share Tech Mono"`;

    if (
      currentInput &&
      w.text.toLowerCase().startsWith(currentInput)
    ) {
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffd700';
    } else {
      ctx.fillStyle = w.color;
    }

    ctx.textAlign = 'center';

    ctx.fillText(w.text, w.x, w.y);

    ctx.shadowBlur = 0;
  }

  drawParticles(ctx);

  gameState.animFrame =
    requestAnimationFrame(gameLoop);
}
// ===== BALLOON LOOP =====
function balloonLoop() {

  if (!gameState.running) return;

  const ctx = gameState.ctx;
  const canvas = gameState.canvas;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // REAL gradient fix
  const gradient = ctx.createLinearGradient(
    0,
    0,
    0,
    canvas.height
  );

  gradient.addColorStop(0, '#030812');
  gradient.addColorStop(1, '#06192d');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.4)';

  for (let i = 0; i < 30; i++) {
    ctx.beginPath();

    ctx.arc(
      (i * 67 + 13) % canvas.width,
      (i * 43 + 7) % canvas.height,
      1,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  const currentInput =
    document.getElementById('gameInput').value.toLowerCase();

  // reverse loop fix
  for (let i = gameState.words.length - 1; i >= 0; i--) {

    const w = gameState.words[i];

    w.y += w.speed;
    w.wobble += 0.05;

    w.x += Math.sin(w.wobble) * 0.5;

    if (w.y < -100) {
      gameState.words.splice(i, 1);
      loseLife();
      continue;
    }

    const matching =
      currentInput &&
      w.text.toLowerCase().startsWith(currentInput);

    ctx.shadowColor =
      matching ? '#ffd700' : w.color;

    ctx.shadowBlur = matching ? 25 : 10;

    ctx.fillStyle =
      matching ? '#ffd700' : w.color;

    ctx.beginPath();

    ctx.ellipse(
      w.x,
      w.y,
      w.radius,
      w.radius * 1.2,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // String
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.moveTo(w.x, w.y + w.radius * 1.2);

    ctx.lineTo(
      w.x + Math.sin(w.wobble * 2) * 15,
      w.y + w.radius * 2
    );

    ctx.stroke();

    ctx.shadowBlur = 0;

    // Text
    ctx.fillStyle = '#000';

    ctx.font = `bold ${
      Math.max(10, 14 - w.text.length)
    }px "Share Tech Mono"`;

    ctx.textAlign = 'center';

    ctx.fillText(w.text, w.x, w.y + 5);
  }

  drawParticles(ctx);

  gameState.animFrame =
    requestAnimationFrame(balloonLoop);
}

// ===== PARTICLES =====
function drawParticles(ctx) {

  for (let i = gameState.particles.length - 1; i >= 0; i--) {

    const p = gameState.particles[i];

    p.x += p.vx;
    p.y += p.vy;

    p.vy += 0.2;

    p.life -= 0.04;

    if (p.life <= 0) {
      gameState.particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.life;

    ctx.fillStyle = p.color;

    ctx.shadowColor = p.color;
    ctx.shadowBlur = 5;

    ctx.beginPath();

    ctx.arc(
      p.x,
      p.y,
      p.size * p.life,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;
  }

  ctx.globalAlpha = 1;
}

// ===== TYPE RACER WPM FIX =====
function renderTypeRacer() {

  const ctx = gameState.ctx;
  const canvas = gameState.canvas;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#030812';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const input = gameState.racer.input;
  const text = gameState.racer.text;

  const elapsed =
    (Date.now() - gameState.racer.startTime) / 1000;

  // better WPM formula
  const charsTyped = input.length;
  const wpm =
    elapsed > 0
      ? Math.round((charsTyped / 5 / elapsed) * 60)
      : 0;

  const timeLeft = Math.max(0, 60 - elapsed);

  ctx.fillStyle = '#00f5ff';

  ctx.font = 'bold 24px Orbitron';

  ctx.fillText(
    `${Math.ceil(timeLeft)}s | ${wpm} WPM`,
    20,
    40
  );

  ctx.font = '18px "Share Tech Mono"';

  let x = 20;
  let y = 100;

  const maxW = canvas.width - 40;

  for (let i = 0; i < Math.min(text.length, 300); i++) {

    let color = '#8bacc8';

    if (i < input.length) {
      color =
        input[i] === text[i]
          ? '#00ff88'
          : '#ff3366';
    } else if (i === input.length) {
      color = '#ffd700';
    }

    ctx.fillStyle = color;

    const ch = text[i];

    if (ch === ' ') {

      if (x + 10 > maxW) {
        x = 20;
        y += 30;
      }

      x += 8;

    } else {

      ctx.fillText(ch, x, y);

      x += 11;
    }

    if (x > maxW) {
      x = 20;
      y += 30;
    }

    if (y > canvas.height - 30) break;
  }
}
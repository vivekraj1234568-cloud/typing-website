// ===== MULTIPLAYER.JS =====
// Simulated multiplayer using localStorage + polling (works across browser tabs on same device)
// For production: replace with WebSocket/Firebase

let mpState = {
  roomCode: null, isHost: false, playerName: null,
  raceText: '', input: '', startTime: null,
  running: false, timer: null, pollTimer: null,
  finished: false
};

function showMpLobby() {
  document.getElementById('mpLobby').classList.remove('hidden');
  document.getElementById('createRoomPanel').classList.add('hidden');
  document.getElementById('joinRoomPanel').classList.add('hidden');
  document.getElementById('roomWaiting').classList.add('hidden');
  document.getElementById('raceArea').classList.add('hidden');
  clearInterval(mpState.pollTimer);
  clearInterval(mpState.timer);
  mpState.running = false;
}

function showCreateRoom() {
  document.getElementById('mpLobby').classList.add('hidden');
  document.getElementById('createRoomPanel').classList.remove('hidden');
  document.getElementById('mpTextType').addEventListener('change', function(){
    document.getElementById('mpCustomTextArea').classList.toggle('hidden', this.value !== 'custom');
  });
}

function showJoinRoom() {
  document.getElementById('mpLobby').classList.add('hidden');
  document.getElementById('joinRoomPanel').classList.remove('hidden');
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({length:6}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function createRoom() {
  const user = DB.getCurrentUser();
  if (!user) { if (!requireLogin('create a room')) return; }
  const name = user ? user.username : 'Player1';
  const textType = document.getElementById('mpTextType').value;
  let text = textType === 'custom' ? document.getElementById('mpCustomText').value.trim() : getTextForType(textType);
  if (!text) { showToast('Please enter text for the race!'); return; }

  const code = generateRoomCode();
  mpState.roomCode = code;
  mpState.isHost = true;
  mpState.playerName = name;
  mpState.raceText = text;

  const roomData = {
    code, text, host: name, maxPlayers: parseInt(document.getElementById('mpMaxPlayers').value),
    players: { [name]: { wpm: 0, progress: 0, finished: false, color: getPlayerColor(0) } },
    status: 'waiting', created: Date.now()
  };
  localStorage.setItem('tm_room_' + code, JSON.stringify(roomData));

  showWaitingRoom(code);
}

function joinRoom() {
  const code = document.getElementById('joinCodeInput').value.trim().toUpperCase();
  if (code.length !== 6) { showToast('Enter a valid 6-digit room code!'); return; }
  const user = DB.getCurrentUser();
  const name = user ? user.username : 'Guest' + Math.floor(Math.random()*999);
  const roomData = getRoomData(code);
  if (!roomData) { showToast('Room not found! Check the code.'); return; }
  if (roomData.status === 'racing') { showToast('Race already started!'); return; }
  const playerCount = Object.keys(roomData.players).length;
  if (playerCount >= roomData.maxPlayers) { showToast('Room is full!'); return; }
  if (roomData.players[name]) { showToast('Name already in room! Please login with a different name.'); return; }

  mpState.roomCode = code;
  mpState.isHost = false;
  mpState.playerName = name;
  mpState.raceText = roomData.text;

  roomData.players[name] = { wpm: 0, progress: 0, finished: false, color: getPlayerColor(playerCount) };
  saveRoomData(code, roomData);
  showWaitingRoom(code);
}

function getPlayerColor(idx) {
  const colors = ['#00f5ff','#ff6b35','#a855f7','#00ff88','#ffd700','#ff3366'];
  return colors[idx % colors.length];
}

function getRoomData(code) {
  try { return JSON.parse(localStorage.getItem('tm_room_' + code)); } catch(e) { return null; }
}

function saveRoomData(code, data) {
  localStorage.setItem('tm_room_' + code, JSON.stringify(data));
}

function showWaitingRoom(code) {
  document.getElementById('createRoomPanel').classList.add('hidden');
  document.getElementById('joinRoomPanel').classList.add('hidden');
  document.getElementById('roomWaiting').classList.remove('hidden');
  document.getElementById('displayRoomCode').textContent = code;
  document.getElementById('startRaceBtn').style.display = mpState.isHost ? 'block' : 'none';
  updateWaitingPlayers();
  // Poll for updates
  mpState.pollTimer = setInterval(() => {
    updateWaitingPlayers();
    const room = getRoomData(code);
    if (room && room.status === 'countdown' && !mpState.running) {
      startCountdown(room);
    }
  }, 1000);
}

function updateWaitingPlayers() {
  const room = getRoomData(mpState.roomCode);
  if (!room) return;
  const list = document.getElementById('waitingPlayers');
  const players = Object.entries(room.players);
  list.innerHTML = players.map(([name, data], i) => `
    <div class="player-item">
      <div class="player-avatar" style="background:${data.color}">${name[0].toUpperCase()}</div>
      <span class="player-name">${name}</span>
      ${name === room.host ? '<span class="player-badge">HOST</span>' : '<span class="player-badge" style="color:var(--text2)">Ready</span>'}
    </div>
  `).join('');
}

function copyRoomCode() {
  navigator.clipboard.writeText(mpState.roomCode).then(() => showToast('Room code copied! 📋'));
}

function startRace() {
  if (!mpState.isHost) return;
  const room = getRoomData(mpState.roomCode);
  if (!room) return;
  room.status = 'countdown';
  saveRoomData(mpState.roomCode, room);
  startCountdown(room);
}

function startCountdown(room) {
  mpState.running = true;
  clearInterval(mpState.pollTimer);
  const cd = document.getElementById('raceCountdown');
  const cdNum = document.getElementById('countdownNum');
  document.getElementById('startRaceBtn').style.display = 'none';
  cd.classList.remove('hidden');
  let count = 3;
  cdNum.textContent = count;
  const cdInterval = setInterval(() => {
    count--;
    if (count <= 0) {
      clearInterval(cdInterval);
      cd.classList.add('hidden');
      beginRace(room);
    } else {
      cdNum.textContent = count;
      cdNum.style.animation = 'none';
      void cdNum.offsetWidth;
      cdNum.style.animation = 'countPulse 1s ease';
    }
  }, 1000);
}

function beginRace(room) {
  document.getElementById('roomWaiting').classList.add('hidden');
  document.getElementById('raceArea').classList.remove('hidden');

  mpState.raceText = room.text;
  mpState.input = '';
  mpState.startTime = Date.now();
  mpState.finished = false;

  // Build race tracks
  const tracks = document.getElementById('raceTracks');
  tracks.innerHTML = Object.entries(room.players).map(([name, data]) => `
    <div class="race-track" id="track_${name}">
      <span style="color:${data.color};font-weight:700;min-width:100px;font-size:0.9rem">${name}</span>
      <div class="track-bar"><div class="track-fill" id="fill_${name}" style="width:0%;background:${data.color}"></div></div>
      <span class="track-wpm" id="wpm_${name}">0 wpm</span>
    </div>
  `).join('');

  // Render race text
  renderRaceText();
  document.getElementById('raceInput').value = '';
  document.getElementById('raceInput').disabled = false;
  setTimeout(() => document.getElementById('raceInput').focus(), 100);

  // Update timer
  mpState.timer = setInterval(() => updateRaceProgress(), 400);

  // Poll other players
  mpState.pollTimer = setInterval(() => updateOtherPlayers(), 800);
}

function renderRaceText() {
  const display = document.getElementById('raceText');
  const text = mpState.raceText;
  const input = mpState.input;
  display.innerHTML = text.split('').map((ch, i) => {
    let cls = 'char';
    if (i < input.length) cls += input[i] === ch ? ' correct' : ' wrong';
    else if (i === input.length) cls += ' current';
    return `<span class="${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  const ri = document.getElementById('raceInput');
  if (ri) {
    ri.addEventListener('input', (e) => {
      if (mpState.finished) return;
      mpState.input = e.target.value;
      renderRaceText();
      updateRaceProgress();
      if (mpState.input.length >= mpState.raceText.length) finishRace();
    });
  }
});

function updateRaceProgress() {
  const elapsed = (Date.now() - mpState.startTime) / 1000;
  const words = mpState.input.trim().split(/\s+/).filter(w=>w).length;
  const wpm = elapsed > 0 ? Math.round((words / elapsed) * 60) : 0;
  let correct = 0;
  for (let i = 0; i < mpState.input.length; i++) {
    if (mpState.input[i] === mpState.raceText[i]) correct++;
  }
  const acc = mpState.input.length > 0 ? Math.round((correct / mpState.input.length) * 100) : 100;
  const prog = Math.min(100, Math.round((mpState.input.length / mpState.raceText.length) * 100));

  document.getElementById('raceWPM').textContent = wpm;
  document.getElementById('raceAcc').textContent = acc;

  // Update my track
  const myFill = document.getElementById('fill_' + mpState.playerName);
  const myWPM = document.getElementById('wpm_' + mpState.playerName);
  if (myFill) myFill.style.width = prog + '%';
  if (myWPM) myWPM.textContent = wpm + ' wpm';

  // Save to room
  const room = getRoomData(mpState.roomCode);
  if (room && room.players[mpState.playerName]) {
    room.players[mpState.playerName].wpm = wpm;
    room.players[mpState.playerName].progress = prog;
    saveRoomData(mpState.roomCode, room);
  }

  // Position
  if (room) {
    const sorted = Object.entries(room.players).sort((a,b) => b[1].progress - a[1].progress);
    const pos = sorted.findIndex(([n]) => n === mpState.playerName) + 1;
    const suffix = ['st','nd','rd','th'][Math.min(pos-1,3)];
    document.getElementById('racePos').textContent = pos + suffix;
  }
}

function updateOtherPlayers() {
  const room = getRoomData(mpState.roomCode);
  if (!room) return;
  Object.entries(room.players).forEach(([name, data]) => {
    if (name === mpState.playerName) return;
    const fill = document.getElementById('fill_' + name);
    const wpmEl = document.getElementById('wpm_' + name);
    if (fill) fill.style.width = (data.progress || 0) + '%';
    if (wpmEl) wpmEl.textContent = (data.wpm || 0) + ' wpm';
  });
}

function finishRace() {
  mpState.finished = true;
  clearInterval(mpState.timer);
  clearInterval(mpState.pollTimer);
  document.getElementById('raceInput').disabled = true;

  const elapsed = (Date.now() - mpState.startTime) / 1000;
  const words = mpState.raceText.trim().split(/\s+/).length;
  const wpm = Math.round((words / elapsed) * 60);
  let correct = 0;
  for (let i = 0; i < mpState.input.length; i++) {
    if (mpState.input[i] === mpState.raceText[i]) correct++;
  }
  const acc = Math.round((correct / mpState.input.length) * 100);

  // Mark finished in room
  const room = getRoomData(mpState.roomCode);
  if (room && room.players[mpState.playerName]) {
    room.players[mpState.playerName].finished = true;
    room.players[mpState.playerName].wpm = wpm;
    room.players[mpState.playerName].progress = 100;
    room.players[mpState.playerName].finishTime = elapsed;
    saveRoomData(mpState.roomCode, room);
  }

  // Save user stats
  const user = DB.getCurrentUser();
  if (user) {
    const userData = DB.getUserData(user.username);
    if (wpm > (userData.bestWPM || 0)) userData.bestWPM = wpm;
    userData.totalTests = (userData.totalTests || 0) + 1;
    userData.lastWPM = wpm; userData.lastAcc = acc;
    DB.saveUserData(user.username, userData);
  }

  document.getElementById('raceFinalStats').innerHTML = `
    <div class="result-stats">
      <div class="result-stat"><span class="val">${wpm}</span><span class="lbl">WPM</span></div>
      <div class="result-stat"><span class="val">${acc}%</span><span class="lbl">Accuracy</span></div>
      <div class="result-stat"><span class="val">${Math.floor(elapsed)}s</span><span class="lbl">Time</span></div>
    </div>
  `;
  document.getElementById('raceResult').classList.remove('hidden');
  window._lastResult = { wpm, acc, name: user?.username || 'Player', type: 'Multiplayer Race', detail: 'Race Completed' };
  launchConfetti();
} 

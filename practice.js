// ===== PRACTICE.JS =====

let practiceState = {
  text: '', chars: [], input: '',
  startTime: null, timer: null, countdownTimer: null,
  duration: 60, timeLeft: 60, running: false,
  correct: 0, total: 0
};

function initPractice() {
  practiceState.duration = parseInt(document.getElementById('practiceDuration').value) || 60;
  practiceState.timeLeft = practiceState.duration;
  practiceState.text = getTextForType(document.getElementById('practiceMode').value);
  practiceState.input = '';
  practiceState.running = false;
  practiceState.startTime = null;
  practiceState.correct = 0; practiceState.total = 0;
  clearInterval(practiceState.timer);
  clearInterval(practiceState.countdownTimer);
  document.getElementById('practiceInput').value = '';
  document.getElementById('practiceInput').disabled = false;
  document.getElementById('practiceResult').classList.add('hidden');
  document.getElementById('practiceTimer').textContent = practiceState.duration;
  document.getElementById('practiceWPM').textContent = '0';
  document.getElementById('practiceAcc').textContent = '100';
  renderPracticeText();
}

function renderPracticeText() {
  const display = document.getElementById('practiceText');
  const text = practiceState.text;
  const input = practiceState.input;
  display.innerHTML = text.split('').map((ch, i) => {
    let cls = 'char';
    if (i < input.length) cls += input[i] === ch ? ' correct' : ' wrong';
    else if (i === input.length) cls += ' current';
    return `<span class="${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
  }).join('');
}

function startPracticeCountdown() {
  practiceState.running = true;
  practiceState.startTime = Date.now();
  practiceState.countdownTimer = setInterval(() => {
    const elapsed = (Date.now() - practiceState.startTime) / 1000;
    practiceState.timeLeft = Math.max(0, practiceState.duration - elapsed);
    document.getElementById('practiceTimer').textContent = Math.ceil(practiceState.timeLeft);
    const words = practiceState.input.trim().split(/\s+/).filter(w => w).length;
    const wpm = elapsed > 0 ? Math.round((words / elapsed) * 60) : 0;
    document.getElementById('practiceWPM').textContent = wpm;
    const acc = practiceState.total > 0 ? Math.round((practiceState.correct / practiceState.total) * 100) : 100;
    document.getElementById('practiceAcc').textContent = acc;
    if (practiceState.timeLeft <= 0) finishPractice();
  }, 200);
}

document.addEventListener('DOMContentLoaded', () => {
  const pi = document.getElementById('practiceInput');
  if (pi) {
    pi.addEventListener('input', (e) => {
      if (practiceState.timeLeft <= 0) return;
      if (!practiceState.running) startPracticeCountdown();
      const val = e.target.value;
      practiceState.input = val;
      let correct = 0;
      for (let i = 0; i < val.length; i++) {
        if (val[i] === practiceState.text[i]) correct++;
      }
      practiceState.correct = correct;
      practiceState.total = val.length;
      renderPracticeText();
      // If text exhausted, load more
      if (val.length >= practiceState.text.length - 10) {
        practiceState.text += ' ' + getTextForType(document.getElementById('practiceMode').value);
        renderPracticeText();
      }
    });
  }
});

function finishPractice() {
  clearInterval(practiceState.countdownTimer);
  practiceState.running = false;
  document.getElementById('practiceInput').disabled = true;
  const elapsed = practiceState.duration;
  const words = practiceState.input.trim().split(/\s+/).filter(w => w).length;
  const wpm = Math.round((words / elapsed) * 60);
  const acc = practiceState.total > 0 ? Math.round((practiceState.correct / practiceState.total) * 100) : 100;

  const user = DB.getCurrentUser();
  if (user) {
    const userData = DB.getUserData(user.username);
    if (wpm > (userData.bestWPM || 0)) userData.bestWPM = wpm;
    if (acc > (userData.bestAcc || 0)) userData.bestAcc = acc;
    userData.totalTests = (userData.totalTests || 0) + 1;
    userData.lastWPM = wpm; userData.lastAcc = acc;
    DB.saveUserData(user.username, userData);
  }

  document.getElementById('practiceResultStats').innerHTML = `
    <div class="result-stats">
      <div class="result-stat"><span class="val">${wpm}</span><span class="lbl">WPM</span></div>
      <div class="result-stat"><span class="val">${acc}%</span><span class="lbl">Accuracy</span></div>
      <div class="result-stat"><span class="val">${words}</span><span class="lbl">Words</span></div>
      <div class="result-stat"><span class="val">${practiceState.total}</span><span class="lbl">Keystrokes</span></div>
    </div>
  `;
  document.getElementById('practiceResult').classList.remove('hidden');
  window._lastResult = { wpm, acc, name: user?.username || 'TypeMaster User', type: 'Practice Test', detail: `${practiceState.duration}s Challenge` };
  launchConfetti();
}

function restartPractice() {
  initPractice();
  setTimeout(() => document.getElementById('practiceInput').focus(), 100);
}

function setPracticeMode() {
  const mode = document.getElementById('practiceMode').value;
  document.getElementById('customTextArea').classList.toggle('hidden', mode !== 'custom');
  if (mode !== 'custom') initPractice();
}

function loadCustomText() {
  const txt = document.getElementById('customTextInput').value.trim();
  if (!txt) { showToast('Please enter some text!'); return; }
  practiceState.text = txt;
  practiceState.input = '';
  practiceState.running = false;
  clearInterval(practiceState.countdownTimer);
  document.getElementById('practiceInput').value = '';
  document.getElementById('practiceInput').disabled = false;
  document.getElementById('practiceResult').classList.add('hidden');
  document.getElementById('practiceTimer').textContent = practiceState.duration;
  document.getElementById('practiceWPM').textContent = '0';
  document.getElementById('practiceAcc').textContent = '100';
  renderPracticeText();
  showToast('Custom text loaded! Start typing.');
}

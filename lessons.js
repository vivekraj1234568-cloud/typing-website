// ===== LESSONS.JS =====

let lessonState = {
  text: '', chars: [], input: '',
  startTime: null, timer: null,
  correct: 0, total: 0, currentLesson: null
};

function initLessons() {
  const grid = document.getElementById('lessonsGrid');
  const user = DB.getCurrentUser();
  const userData = user ? DB.getUserData(user.username) : {};
  const completedLessons = userData.lessons || {};

  grid.innerHTML = LESSONS.map((l, i) => {
    const prog = completedLessons[l.id] || 0;
    const done = prog >= 100;
    const levelColors = { Beginner:'#00ff88', Elementary:'#00f5ff', Intermediate:'#ffd700', Advanced:'#ff6b35', Expert:'#ff3366' };
    const color = levelColors[l.level] || '#00f5ff';
    return `
      <div class="lesson-card ${done ? 'completed' : ''}" onclick="openLesson(${l.id})" style="animation-delay:${i*0.05}s">
        <div class="lesson-num">LESSON ${String(l.id).padStart(2,'0')} • <span style="color:${color}">${l.level}</span></div>
        <h3>${l.title}</h3>
        <p>${l.desc}</p>
        <div class="lesson-prog-bar">
          <div class="lesson-prog-fill" style="width:${prog}%"></div>
        </div>
        <small style="color:var(--text2);font-size:0.8rem;margin-top:0.3rem;display:block">${prog}% Complete</small>
      </div>
    `;
  }).join('');
}

function openLesson(id) {
  const lesson = LESSONS.find(l => l.id === id);
  if (!lesson) return;
  lessonState.currentLesson = lesson;
  document.getElementById('lessonTitle').textContent = `Lesson ${id}: ${lesson.title}`;
  lessonState.text = lesson.text;
  lessonState.startTime = null;
  lessonState.correct = 0; lessonState.total = 0;
  lessonState.input = '';
  document.getElementById('lessonInput').value = '';
  document.getElementById('lessonInput').disabled = false;
  document.getElementById('lessonResult').classList.add('hidden');
  clearInterval(lessonState.timer);
  renderLessonText();
  document.getElementById('lessonWPM').textContent = '0';
  document.getElementById('lessonAcc').textContent = '100';
  document.getElementById('lessonTime').textContent = '0';
  document.getElementById('lessonProgress').textContent = '0%';
  showSection('lesson-detail');
  setTimeout(() => document.getElementById('lessonInput').focus(), 300);
}

function renderLessonText() {
  const display = document.getElementById('lessonText');
  const text = lessonState.text;
  const input = lessonState.input;
  display.innerHTML = text.split('').map((ch, i) => {
    let cls = 'char';
    if (i < input.length) cls += input[i] === ch ? ' correct' : ' wrong';
    else if (i === input.length) cls += ' current';
    return `<span class="${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
  }).join('');
}

function startLessonTimer() {
  lessonState.startTime = Date.now();
  lessonState.timer = setInterval(() => {
    if (!lessonState.startTime) return;
    const elapsed = (Date.now() - lessonState.startTime) / 1000;
    document.getElementById('lessonTime').textContent = Math.floor(elapsed);
    const words = lessonState.input.trim().split(/\s+/).filter(w => w).length;
    const wpm = elapsed > 0 ? Math.round((words / elapsed) * 60) : 0;
    document.getElementById('lessonWPM').textContent = wpm;
    const acc = lessonState.total > 0 ? Math.round((lessonState.correct / lessonState.total) * 100) : 100;
    document.getElementById('lessonAcc').textContent = acc;
    const prog = Math.round((lessonState.input.length / lessonState.text.length) * 100);
    document.getElementById('lessonProgress').textContent = prog + '%';
  }, 500);
}

// Bind lesson input
document.addEventListener('DOMContentLoaded', () => {
  const li = document.getElementById('lessonInput');
  if (li) {
    li.addEventListener('input', (e) => {
      if (!lessonState.currentLesson) return;
      if (!lessonState.startTime) startLessonTimer();
      const val = e.target.value;
      lessonState.input = val;
      let correct = 0;
      for (let i = 0; i < val.length; i++) {
        if (val[i] === lessonState.text[i]) correct++;
      }
      lessonState.correct = correct;
      lessonState.total = val.length;
      renderLessonText();
      if (val.length >= lessonState.text.length) {
        // Check near-complete (allow minor errors)
        const accuracy = lessonState.total > 0 ? Math.round((lessonState.correct / lessonState.total) * 100) : 100;
        if (val.length >= lessonState.text.length) finishLesson();
      }
    });
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { e.preventDefault(); }
    });
  }
});

function finishLesson() {
  clearInterval(lessonState.timer);
  const elapsed = (Date.now() - lessonState.startTime) / 1000;
  const words = lessonState.text.trim().split(/\s+/).length;
  const wpm = Math.round((words / elapsed) * 60);
  const acc = Math.round((lessonState.correct / lessonState.total) * 100);
  document.getElementById('lessonInput').disabled = true;

  // Save progress
  const user = DB.getCurrentUser();
  if (user) {
    const userData = DB.getUserData(user.username);
    const lessonId = lessonState.currentLesson.id;
    userData.lessons = userData.lessons || {};
    userData.lessons[lessonId] = 100;
    if (wpm > (userData.bestWPM || 0)) userData.bestWPM = wpm;
    if (acc > (userData.bestAcc || 0)) userData.bestAcc = acc;
    userData.totalTests = (userData.totalTests || 0) + 1;
    userData.lastWPM = wpm; userData.lastAcc = acc;
    DB.saveUserData(user.username, userData);
  }

  // Show result
  document.getElementById('resultStats').innerHTML = `
    <div class="result-stat"><span class="val">${wpm}</span><span class="lbl">WPM</span></div>
    <div class="result-stat"><span class="val">${acc}%</span><span class="lbl">Accuracy</span></div>
    <div class="result-stat"><span class="val">${Math.floor(elapsed)}s</span><span class="lbl">Time</span></div>
    <div class="result-stat"><span class="val">${lessonState.currentLesson.id}</span><span class="lbl">Lesson</span></div>
  `;
  document.getElementById('lessonResult').classList.remove('hidden');
  launchConfetti();

  // Store for certificate
  window._lastResult = { wpm, acc, name: user?.username || 'TypeMaster User', type: 'Lesson', detail: lessonState.currentLesson.title };
}

function restartLesson() {
  if (!lessonState.currentLesson) return;
  openLesson(lessonState.currentLesson.id);
}

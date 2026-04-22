// ===== LEADERBOARD.JS =====

function initLeaderboard() {
  loadLeaderboard('wpm');
}

function loadLeaderboard(type) {
  // Update tab styles
  document.querySelectorAll('.lb-tab').forEach((tab, i) => {
    const types = ['wpm','accuracy','lessons'];
    tab.classList.toggle('active', types[i] === type);
  });

  const users = DB.getUsers();
  let entries = Object.entries(users).map(([name, data]) => ({
    name, wpm: data.bestWPM || 0, acc: data.bestAcc || 0,
    lessons: Object.keys(data.lessons || {}).length,
    tests: data.totalTests || 0
  }));

  // Add demo entries if empty
  if (entries.length < 5) {
    entries = entries.concat([
      { name: 'SpeedDemon', wpm: 128, acc: 97, lessons: 15, tests: 42 },
      { name: 'TypeNinja', wpm: 112, acc: 99, lessons: 15, tests: 38 },
      { name: 'KeyboardKing', wpm: 98, acc: 96, lessons: 13, tests: 29 },
      { name: 'FingerFlash', wpm: 87, acc: 94, lessons: 11, tests: 21 },
      { name: 'QuickKeys', wpm: 76, acc: 91, lessons: 9, tests: 17 },
    ].filter(d => !entries.find(e => e.name === d.name)));
  }

  if (type === 'wpm') entries.sort((a,b) => b.wpm - a.wpm);
  else if (type === 'accuracy') entries.sort((a,b) => b.acc - a.acc);
  else entries.sort((a,b) => b.lessons - a.lessons);

  const table = document.getElementById('lbTable');
  const medals = ['🥇','🥈','🥉'];
  const rankClasses = ['gold','silver','bronze'];

  table.innerHTML = entries.slice(0,10).map((e, i) => {
    const rank = i < 3 ? `<span class="lb-rank ${rankClasses[i]}">${medals[i]}</span>` : `<span class="lb-rank">${i+1}</span>`;
    const valMap = { wpm: e.wpm + ' WPM', accuracy: e.acc + '%', lessons: e.lessons + ' done' };
    const sub = type === 'wpm' ? `${e.tests} tests` : type === 'accuracy' ? `${e.wpm} WPM` : `${e.tests} tests`;
    return `
      <div class="lb-row" style="animation-delay:${i*0.07}s">
        ${rank}
        <div class="lb-avatar" style="width:40px;height:40px;border-radius:50%;background:${getAvatarColor(e.name)};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1rem">${e.name[0].toUpperCase()}</div>
        <div class="lb-name" style="flex:1">
          ${e.name}
          <div style="color:var(--text2);font-size:0.8rem">${sub}</div>
        </div>
        <span class="lb-val">${valMap[type]}</span>
      </div>
    `;
  }).join('');
}

function getAvatarColor(name) {
  const colors = ['#00f5ff','#ff6b35','#a855f7','#00ff88','#ffd700','#ff3366','#0099cc','#7c3aed'];
  let sum = 0;
  for (let c of name) sum += c.charCodeAt(0);
  return colors[sum % colors.length];
}

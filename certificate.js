 // ===== CERTIFICATE.JS =====

function downloadCertificate() {
  const user = DB.getCurrentUser();
  const result = window._lastResult || {};
  const name = result.name || (user ? user.username : 'TypeMaster User');
  const wpm = result.wpm || 0;
  const acc = result.acc || 0;
  const type = result.type || 'Practice Test';
  const detail = result.detail || '';

  const canvas = document.getElementById('certCanvas');
  canvas.width = 1000;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1000, 700);
  grad.addColorStop(0, '#030812');
  grad.addColorStop(0.5, '#0a1628');
  grad.addColorStop(1, '#060f1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1000, 700);

  // Outer border glow
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#00f5ff';
  ctx.shadowBlur = 20;
  ctx.strokeRect(20, 20, 960, 660);
  ctx.shadowBlur = 0;

  // Inner border
  ctx.strokeStyle = 'rgba(0,245,255,0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(35, 35, 930, 630);

  // Corner decorations
  const corners = [[45,45],[955,45],[45,655],[955,655]];
  corners.forEach(([cx,cy]) => {
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#00f5ff'; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI*2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  });

  // Logo / Title
  ctx.fillStyle = '#00f5ff';
  ctx.font = 'bold 18px "Orbitron", monospace';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#00f5ff'; ctx.shadowBlur = 15;
  ctx.fillText('⌨ TYPEMASTER PRO', 500, 80);
  ctx.shadowBlur = 0;

  // Certificate text
  ctx.fillStyle = 'rgba(0,245,255,0.4)';
  ctx.font = '14px "Rajdhani", sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 500, 115);

  // Divider
  ctx.strokeStyle = 'rgba(0,245,255,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(100, 130); ctx.lineTo(900, 130); ctx.stroke();

  // "This is to certify that"
  ctx.fillStyle = '#8bacc8';
  ctx.font = '18px "Rajdhani", sans-serif';
  ctx.fillText('This is to certify that', 500, 175);

  // Name
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.min(56, Math.max(28, 900 / name.length))}px "Orbitron", monospace`;
  ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 20;
  ctx.fillText(name, 500, 255);
  ctx.shadowBlur = 0;

  // Name underline
  const nameWidth = ctx.measureText(name).width;
  ctx.strokeStyle = 'rgba(168,85,247,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(500 - nameWidth/2, 265);
  ctx.lineTo(500 + nameWidth/2, 265);
  ctx.stroke();

  // "has successfully completed"
  ctx.fillStyle = '#8bacc8';
  ctx.font = '18px "Rajdhani", sans-serif';
  ctx.fillText('has successfully completed', 500, 300);

  // Type and detail
  ctx.fillStyle = '#ff6b35';
  ctx.font = 'bold 26px "Orbitron", monospace';
  ctx.shadowColor = '#ff6b35'; ctx.shadowBlur = 10;
  ctx.fillText(type.toUpperCase(), 500, 345);
  ctx.shadowBlur = 0;
  if (detail) {
    ctx.fillStyle = '#8bacc8';
    ctx.font = '16px "Rajdhani", sans-serif';
    ctx.fillText(detail, 500, 370);
  }

  // Stats section
  const statsY = 430;
  // WPM box
  drawStatBox(ctx, 200, statsY, '#00f5ff', String(wpm), 'WPM');
  // Accuracy box
  drawStatBox(ctx, 500, statsY, '#a855f7', acc + '%', 'ACCURACY');
  // Grade box
  const grade = wpm >= 80 ? 'A+' : wpm >= 60 ? 'A' : wpm >= 40 ? 'B' : wpm >= 25 ? 'C' : 'D';
  drawStatBox(ctx, 800, statsY, '#ff6b35', grade, 'GRADE');

  // Divider
  ctx.strokeStyle = 'rgba(0,245,255,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(100, 530); ctx.lineTo(900, 530); ctx.stroke();

  // Date
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' });
  ctx.fillStyle = '#8bacc8';
  ctx.font = '14px "Rajdhani", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Issued on: ' + dateStr, 100, 580);

  // Signature line
  ctx.fillStyle = '#8bacc8';
  ctx.font = '14px "Rajdhani", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('TypeMaster Pro Platform', 900, 580);
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(750, 590); ctx.lineTo(900, 590); ctx.stroke();
  ctx.fillStyle = '#00f5ff';
  ctx.font = '11px "Rajdhani", sans-serif';
  ctx.fillText('Authorized Signature', 900, 605);

  // Certificate ID
  const certId = 'TM-' + Date.now().toString(36).toUpperCase();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(0,245,255,0.3)';
  ctx.font = '11px "Share Tech Mono", monospace';
  ctx.fillText('Cert ID: ' + certId, 100, 660);

  // Stars decoration
  const starPositions = [[150,200],[850,200],[150,500],[850,500]];
  starPositions.forEach(([sx,sy]) => {
    ctx.fillStyle = 'rgba(0,245,255,0.2)';
    ctx.font = '24px serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', sx, sy);
  });

  // Download
  const link = document.createElement('a');
  link.download = `TypeMaster_Certificate_${name}_${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Certificate downloaded! 🎓');
}

function drawStatBox(ctx, cx, cy, color, value, label) {
  const w = 160, h = 80;
  // Box
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.shadowColor = color; ctx.shadowBlur = 15;
  ctx.strokeRect(cx - w/2, cy - h/2, w, h);
  ctx.shadowBlur = 0;
  // Inner fill
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(cx - w/2 + 1, cy - h/2 + 1, w-2, h-2);
  // Value
  ctx.fillStyle = color;
  ctx.font = `bold 32px "Orbitron", monospace`;
  ctx.textAlign = 'center';
  ctx.shadowColor = color; ctx.shadowBlur = 10;
  ctx.fillText(value, cx, cy + 5);
  ctx.shadowBlur = 0;
  // Label
  ctx.fillStyle = 'rgba(200,220,240,0.6)';
  ctx.font = '12px "Rajdhani", sans-serif';
  ctx.fillText(label, cx, cy + 28);
}  
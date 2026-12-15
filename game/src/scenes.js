// scenes.js — the twelve painted backdrops (sky, architecture,
// dressing) in panel-local coordinates. Mutable difference props
// are painted by differences.js on top. Seeded randomness keeps
// both panels pixel-identical.

export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function skyGradient(ctx, top, middle, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, top);
  g.addColorStop(0.55, middle);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 590, 520);
}

function starField(ctx, rand, count, maxY, tint = 'rgba(255,244,200,') {
  for (let i = 0; i < count; i++) {
    const x = rand() * 590;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.6;
    ctx.fillStyle = `${tint}${0.35 + rand() * 0.6})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function moonDisc(ctx, x, y, r, tint = '#f7ecd9') {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  glow.addColorStop(0, 'rgba(247,236,217,0.35)');
  glow.addColorStop(1, 'rgba(247,236,217,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  ctx.fillStyle = tint;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,160,120,0.35)';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, Math.PI * 2); ctx.fill();
}

function roofSilhouette(ctx, y, tint, rand, minH, maxH) {
  ctx.fillStyle = tint;
  let x = -10;
  while (x < 600) {
    const w = 50 + rand() * 70;
    const h = minH + rand() * (maxH - minH);
    ctx.fillRect(x, y - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 4, y - h);
    ctx.lineTo(x + w / 2, y - h - 12 - rand() * 10);
    ctx.lineTo(x + w + 4, y - h);
    ctx.closePath(); ctx.fill();
    x += w + 4 + rand() * 10;
  }
}

function litWindows(ctx, rand, x0, y0, cols, rows, dx, dy, warm = '#ffd98a', dark = '#2c3550') {
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = rand() > 0.45 ? warm : dark;
      ctx.fillRect(x0 + c * dx, y0 + r * dy, 9, 12);
    }
  }
}

function groundBand(ctx, y, tint, speckTint, rand) {
  ctx.fillStyle = tint;
  ctx.fillRect(0, y, 590, 520 - y);
  ctx.fillStyle = speckTint;
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    ctx.ellipse(rand() * 590, y + 8 + rand() * (500 - y), 3 + rand() * 7, 1.6 + rand() * 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function waterBand(ctx, y, tint, shineTint, rand) {
  ctx.fillStyle = tint;
  ctx.fillRect(0, y, 590, 520 - y);
  ctx.strokeStyle = shineTint;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = rand() * 560;
    const wy = y + 8 + rand() * (500 - y);
    const len = 10 + rand() * 26;
    ctx.beginPath(); ctx.moveTo(x, wy); ctx.lineTo(x + len, wy); ctx.stroke();
  }
}

function stallRow(ctx, y, tints) {
  const stalls = [[70, 110], [250, 120], [430, 110]];
  stalls.forEach(([x, w], i) => {
    ctx.fillStyle = '#4a3423';
    ctx.fillRect(x - w / 2, y, w, 66);
    ctx.fillStyle = tints[i % tints.length];
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 10, y);
    ctx.lineTo(x, y - 26);
    ctx.lineTo(x + w / 2 + 10, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.85)';
    ctx.fillRect(x - w / 2 + 8, y + 10, w - 16, 26);
    ctx.fillStyle = '#6b4632';
    ctx.fillRect(x - w / 2 + 4, y + 44, w - 8, 10);
  });
}

function hangingLanternString(ctx, y, count, rand) {
  ctx.strokeStyle = 'rgba(20,18,30,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, y - 18);
  ctx.quadraticCurveTo(295, y + 16, 596, y - 18);
  ctx.stroke();
  const tints = ['#ffb347', '#ff8fa3', '#ffd76a', '#9fd8c9'];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = t * 590;
    const ly = y - 16 + Math.sin(t * Math.PI) * 22 + rand() * 3;
    const glow = ctx.createRadialGradient(x, ly, 1, x, ly, 26);
    glow.addColorStop(0, 'rgba(255,200,110,0.5)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 26, ly - 26, 52, 52);
    ctx.fillStyle = tints[i % tints.length];
    ctx.beginPath(); ctx.ellipse(x, ly, 9, 7.4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function pineTree(ctx, x, baseY, s, tint = '#2e5c48') {
  ctx.strokeStyle = '#4a3423';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x - 4 * s, baseY - 40 * s, x + 2 * s, baseY - 74 * s);
  ctx.stroke();
  ctx.fillStyle = tint;
  for (const [dx, dy, rx] of [[-16, -64, 22], [14, -72, 24], [-4, -88, 20], [6, -52, 18]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, baseY + dy * s, rx * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function bambooStand(ctx, rand, count, tint, dark) {
  for (let i = 0; i < count; i++) {
    const x = 14 + rand() * 562;
    const w = 7 + rand() * 7;
    const top = rand() * 60;
    ctx.fillStyle = i % 3 === 0 ? dark : tint;
    ctx.fillRect(x, top, w, 520 - top);
    ctx.fillStyle = dark;
    for (let y = top + 52; y < 510; y += 54 + rand() * 16) ctx.fillRect(x - 1, y, w + 2, 3.4);
  }
}

function crowdFigures(ctx, y, rand, count, palette) {
  for (let i = 0; i < count; i++) {
    const x = 30 + rand() * 530;
    const s = 0.85 + rand() * 0.35;
    const coat = palette[i % palette.length];
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(x - 10 * s, y + 24 * s);
    ctx.quadraticCurveTo(x - 11 * s, y - 4 * s, x - 5 * s, y - 9 * s);
    ctx.lineTo(x + 5 * s, y - 9 * s);
    ctx.quadraticCurveTo(x + 11 * s, y - 4 * s, x + 10 * s, y + 24 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(x, y - 16 * s, 7.4 * s, 0, Math.PI * 2); ctx.fill();
  }
}

function paintNightMarket(ctx, rand) {
  skyGradient(ctx, '#141b38', '#232a52', '#3a2c4e');
  starField(ctx, rand, 60, 190);
  moonDisc(ctx, 516, 58, 21);
  roofSilhouette(ctx, 250, '#1d2342', rand, 60, 130);
  litWindows(ctx, rand, 40, 150, 12, 3, 44, 26);
  ctx.fillStyle = '#2c2a4a';
  ctx.fillRect(0, 210, 590, 190);
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(0, 196, 590, 18);
  for (let x = 6; x < 590; x += 26) {
    ctx.fillStyle = x % 52 === 6 ? '#4a3626' : '#3a2c22';
    ctx.fillRect(x, 196, 22, 18);
  }
  ctx.fillStyle = '#51392a';
  ctx.beginPath();
  ctx.moveTo(360, 176); ctx.lineTo(430, 150); ctx.lineTo(500, 176);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(372 + i * 4, 170 - i * 4); ctx.lineTo(488 - i * 4, 170 - i * 4); ctx.stroke();
  }
  hangingLanternString(ctx, 118, 9, rand);
  stallRow(ctx, 330, ['#8a3b5e', '#33506b', '#3e5c48']);
  groundBand(ctx, 448, '#2a2140', 'rgba(255,210,140,0.10)', rand);
  crowdFigures(ctx, 470, rand, 5, ['#4a6fa5', '#7a9e5f', '#b5533c', '#8a6a9e', '#33506b']);
  for (const x of [120, 300, 470]) {
    const glow = ctx.createRadialGradient(x, 420, 4, x, 420, 90);
    glow.addColorStop(0, 'rgba(255,200,110,0.16)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, 330, 180, 180);
  }
}

function paintHarborDawn(ctx, rand) {
  skyGradient(ctx, '#2c3e63', '#7d6a8a', '#e8a06a');
  starField(ctx, rand, 24, 120);
  const sun = ctx.createRadialGradient(300, 268, 6, 300, 268, 170);
  sun.addColorStop(0, 'rgba(255,214,150,0.85)');
  sun.addColorStop(0.25, 'rgba(255,180,110,0.45)');
  sun.addColorStop(1, 'rgba(255,180,110,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(110, 80, 380, 320);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(300, 268, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33415e';
  ctx.beginPath();
  ctx.moveTo(430, 300); ctx.lineTo(520, 238); ctx.lineTo(590, 262); ctx.lineTo(590, 330); ctx.lineTo(430, 330);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d4a68';
  ctx.fillRect(28, 176, 96, 120);
  ctx.fillStyle = '#2c3550';
  ctx.beginPath(); ctx.moveTo(20, 178); ctx.lineTo(76, 152); ctx.lineTo(132, 178); ctx.closePath(); ctx.fill();
  litWindows(ctx, rand, 40, 240, 3, 2, 26, 26);
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(198, 196, 7, 96);
  ctx.strokeStyle = 'rgba(30,36,56,0.8)';
  ctx.lineWidth = 3;
  for (const x of [150, 250, 340]) {
    ctx.beginPath(); ctx.moveTo(x, 318); ctx.lineTo(x, 238); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 18, 262); ctx.lineTo(x + 18, 262); ctx.stroke();
  }
  waterBand(ctx, 322, '#3a5a7d', 'rgba(255,214,150,0.5)', rand);
  ctx.fillStyle = 'rgba(255,205,130,0.28)';
  ctx.beginPath();
  ctx.moveTo(282, 326); ctx.lineTo(318, 326); ctx.lineTo(344, 520); ctx.lineTo(256, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(0, 452, 590, 68);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 590; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x - 10, 520); ctx.stroke();
  }
  ctx.fillStyle = '#6b563e';
  ctx.fillRect(0, 452, 590, 8);
}

function paintTeaHouse(ctx, rand) {
  skyGradient(ctx, '#3a2f28', '#4a3a2e', '#5a4632');
  ctx.fillStyle = '#54402e';
  ctx.fillRect(0, 60, 590, 300);
  ctx.strokeStyle = 'rgba(30,20,12,0.55)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 590; x += 118) {
    ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 360); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 210); ctx.lineTo(590, 210); ctx.stroke();
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(0, 44, 590, 20);
  ctx.fillStyle = '#463628';
  ctx.fillRect(428, 76, 92, 150);
  ctx.fillStyle = '#6b4632';
  ctx.fillRect(140, 352, 240, 14);
  ctx.fillRect(156, 366, 12, 40);
  ctx.fillRect(352, 366, 12, 40);
  ctx.fillStyle = '#33506b';
  ctx.beginPath(); ctx.ellipse(302, 338, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(282, 336); ctx.lineTo(266, 328); ctx.lineTo(282, 330);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33506b';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(322, 336, 8, -0.6, 1.2); ctx.stroke();
  ctx.fillStyle = '#20242e';
  ctx.beginPath(); ctx.ellipse(302, 326, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  groundBand(ctx, 406, '#8a7a52', 'rgba(60,48,28,0.25)', rand);
  ctx.strokeStyle = 'rgba(60,48,28,0.5)';
  ctx.lineWidth = 2.4;
  for (let x = 0; x <= 590; x += 147) {
    ctx.beginPath(); ctx.moveTo(x, 406); ctx.lineTo(x - 30, 520); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 462); ctx.lineTo(590, 462); ctx.stroke();
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(440, 384, 120, 10);
  ctx.fillStyle = '#7a9e5f';
  ctx.beginPath(); ctx.ellipse(470, 372, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a3b5e';
  ctx.beginPath(); ctx.ellipse(528, 374, 8, 11, 0, 0, Math.PI * 2); ctx.fill();
}

function paintFestivalStreet(ctx, rand) {
  skyGradient(ctx, '#1d2342', '#33305e', '#5e3b5e');
  starField(ctx, rand, 44, 160);
  moonDisc(ctx, 70, 56, 17);
  roofSilhouette(ctx, 280, '#232a4a', rand, 80, 160);
  litWindows(ctx, rand, 30, 170, 13, 3, 43, 30);
  ctx.fillStyle = '#2e2a4e';
  ctx.fillRect(0, 250, 590, 170);
  ctx.fillStyle = '#3d3460';
  ctx.fillRect(0, 238, 590, 14);
  for (const x of [80, 210, 340, 470]) {
    ctx.fillStyle = 'rgba(255,220,150,0.8)';
    ctx.fillRect(x - 34, 300, 68, 54);
    ctx.fillStyle = '#2e2a4e';
    ctx.fillRect(x - 3, 300, 6, 54);
  }
  hangingLanternString(ctx, 150, 11, rand);
  groundBand(ctx, 430, '#2a2140', 'rgba(255,210,140,0.10)', rand);
  const confetti = ['#d94f6a', '#ffd76a', '#4a9e9e', '#ff8fa3'];
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = confetti[i % confetti.length];
    ctx.fillRect(rand() * 590, 436 + rand() * 76, 5, 2.4);
  }
  crowdFigures(ctx, 458, rand, 6, ['#b5533c', '#4a6fa5', '#7a9e5f', '#e3a72f', '#8a3b5e', '#33506b']);
}

function paintBambooGrove(ctx, rand) {
  skyGradient(ctx, '#1e3328', '#2e4a38', '#3e5c42');
  for (const y of [120, 240, 360]) {
    const mist = ctx.createLinearGradient(0, y - 26, 0, y + 26);
    mist.addColorStop(0, 'rgba(220,240,220,0)');
    mist.addColorStop(0.5, 'rgba(220,240,220,0.13)');
    mist.addColorStop(1, 'rgba(220,240,220,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, y - 26, 590, 52);
  }
  bambooStand(ctx, rand, 26, '#5f8f47', '#3e6b34');
  ctx.fillStyle = '#6b7a68';
  for (const [x, y, rx] of [[250, 500, 40], [290, 462, 34], [268, 424, 28], [300, 390, 24], [282, 360, 20]]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.36, 0, 0, Math.PI * 2); ctx.fill();
  }
  groundBand(ctx, 470, '#2e4630', 'rgba(180,230,170,0.10)', rand);
  ctx.fillStyle = 'rgba(255,233,138,0.75)';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath(); ctx.arc(rand() * 590, 90 + rand() * 360, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(258, 196, 7, 90);
}

function paintTrainPlatform(ctx, rand) {
  skyGradient(ctx, '#232a44', '#3a4266', '#5e5a72');
  starField(ctx, rand, 30, 110);
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(0, 56, 590, 16);
  ctx.fillStyle = '#3d4a68';
  for (let x = 20; x < 590; x += 90) ctx.fillRect(x, 72, 10, 120);
  ctx.fillStyle = '#39425e';
  ctx.fillRect(430, 110, 160, 180);
  ctx.fillStyle = '#2c3550';
  ctx.beginPath(); ctx.moveTo(422, 112); ctx.lineTo(510, 84); ctx.lineTo(598, 112); ctx.closePath(); ctx.fill();
  litWindows(ctx, rand, 448, 220, 4, 2, 34, 32);
  ctx.fillStyle = '#4a5a7d';
  ctx.fillRect(120, 196, 380, 108);
  ctx.fillStyle = '#5d6f96';
  ctx.fillRect(120, 196, 380, 18);
  ctx.fillStyle = '#ffd98a';
  for (let x = 140; x < 480; x += 56) {
    if (Math.abs(x + 18 - 432) < 30) continue; // the cat's window is a difference prop
    ctx.fillRect(x, 222, 38, 34);
  }
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(120, 292, 380, 12);
  for (const x of [170, 290, 430]) {
    ctx.beginPath(); ctx.arc(x, 316, 13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(36, 268, 52, 72);
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(148, 132, 7, 120);
  groundBand(ctx, 330, '#3d4257', 'rgba(220,230,250,0.08)', rand);
  ctx.fillStyle = '#e3a72f';
  ctx.fillRect(0, 348, 590, 7);
  ctx.fillStyle = '#2c2f3e';
  ctx.fillRect(0, 355, 590, 4);
  ctx.fillStyle = '#6b4632';
  ctx.fillRect(430, 420, 120, 10);
  ctx.fillRect(438, 430, 10, 26);
  ctx.fillRect(532, 430, 10, 26);
  ctx.fillRect(430, 396, 120, 8);
}

function paintRooftopGarden(ctx, rand) {
  skyGradient(ctx, '#2a2a52', '#4a3a63', '#7d5a72');
  starField(ctx, rand, 50, 200);
  moonDisc(ctx, 512, 62, 19);
  roofSilhouette(ctx, 470, '#232038', rand, 60, 150);
  litWindows(ctx, rand, 20, 380, 14, 3, 40, 26);
  ctx.fillStyle = '#4a3a4e';
  ctx.fillRect(0, 420, 590, 100);
  ctx.fillStyle = '#5e4a63';
  ctx.fillRect(0, 408, 590, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 590; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 422); ctx.lineTo(x - 8, 520); ctx.stroke();
  }
  for (const x of [90, 250, 420]) {
    ctx.fillStyle = '#6b4632';
    ctx.fillRect(x - 52, 380, 104, 30);
    ctx.fillStyle = '#4e7d46';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(x - 40 + i * 16, 374 - (i % 3) * 5, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#3a2a3e';
  ctx.fillRect(56, 120, 10, 292);
  ctx.fillRect(524, 120, 10, 292);
  ctx.fillRect(48, 112, 494, 10);
  ctx.fillStyle = 'rgba(190,220,255,0.18)';
  ctx.beginPath(); ctx.ellipse(150, 478, 60, 10, 0, 0, Math.PI * 2); ctx.fill();
}

function paintSnowShrine(ctx, rand) {
  skyGradient(ctx, '#2c3a5e', '#4a5a7d', '#7d8aa8');
  starField(ctx, rand, 36, 150);
  moonDisc(ctx, 88, 62, 18, '#eef4fb');
  for (const [x, s] of [[60, 1.2], [150, 0.9], [470, 1.1], [545, 0.85]]) pineTree(ctx, x, 300, s, '#2e4a42');
  ctx.fillStyle = '#5e3b4a';
  ctx.fillRect(196, 190, 200, 140);
  ctx.fillStyle = '#7a4a5e';
  ctx.fillRect(216, 230, 160, 100);
  ctx.fillStyle = '#2c2f3e';
  ctx.beginPath();
  ctx.moveTo(178, 192); ctx.lineTo(296, 140); ctx.lineTo(414, 192);
  ctx.lineTo(396, 204); ctx.lineTo(296, 160); ctx.lineTo(196, 204);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(188, 188); ctx.lineTo(296, 142); ctx.lineTo(404, 188);
  ctx.lineTo(390, 192); ctx.lineTo(296, 154); ctx.lineTo(202, 192);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(252, 262, 88, 68);
  ctx.fillStyle = '#5e3b4a';
  ctx.fillRect(292, 262, 8, 68);
  ctx.fillStyle = '#8a3b3b';
  ctx.fillRect(36, 210, 12, 150);
  ctx.fillRect(128, 210, 12, 150);
  ctx.fillRect(20, 196, 136, 12);
  ctx.fillRect(28, 232, 120, 9);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(20, 192, 136, 5);
  groundBand(ctx, 330, '#dbe7f5', 'rgba(255,255,255,0.6)', rand);
  ctx.fillStyle = '#c9d8ec';
  for (const [x, y, rx] of [[120, 420, 70], [360, 470, 90], [500, 400, 60]]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 70; i++) {
    ctx.beginPath(); ctx.arc(rand() * 590, rand() * 520, 1 + rand() * 1.8, 0, Math.PI * 2); ctx.fill();
  }
}

function paintDesertCaravan(ctx, rand) {
  skyGradient(ctx, '#2a2348', '#5e3b5e', '#b5533c');
  starField(ctx, rand, 40, 150);
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(160, 250, 330, 292);
  ctx.quadraticCurveTo(470, 326, 590, 286);
  ctx.lineTo(590, 520); ctx.lineTo(0, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a87c42';
  ctx.beginPath();
  ctx.moveTo(0, 372);
  ctx.quadraticCurveTo(200, 322, 400, 366);
  ctx.quadraticCurveTo(500, 388, 590, 360);
  ctx.lineTo(590, 520); ctx.lineTo(0, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a06a';
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.quadraticCurveTo(240, 410, 590, 448);
  ctx.lineTo(590, 520); ctx.lineTo(0, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b98d52';
  ctx.beginPath(); ctx.ellipse(302, 356, 62, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(282, 332, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(322, 332, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b98d52';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(352, 344);
  ctx.quadraticCurveTo(372, 318, 368, 292);
  ctx.stroke();
  ctx.fillStyle = '#b98d52';
  ctx.beginPath(); ctx.ellipse(372, 288, 13, 9, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#20242e';
  ctx.beginPath(); ctx.arc(376, 286, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a87c42';
  ctx.lineWidth = 8;
  for (const [x, y] of [[262, 384], [300, 390], [336, 384]]) {
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y + 8); ctx.stroke();
  }
  const fire = ctx.createRadialGradient(96, 438, 3, 96, 438, 80);
  fire.addColorStop(0, 'rgba(255,170,80,0.5)');
  fire.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = fire;
  ctx.fillRect(16, 358, 160, 160);
  ctx.fillStyle = '#e2705f';
  ctx.beginPath();
  ctx.moveTo(86, 448); ctx.quadraticCurveTo(96, 424, 106, 448);
  ctx.quadraticCurveTo(96, 442, 86, 448);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(91, 448); ctx.quadraticCurveTo(96, 434, 101, 448);
  ctx.quadraticCurveTo(96, 443, 91, 448);
  ctx.fill();
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(238, 176, 7, 92);
}

function paintLighthouseCove(ctx, rand) {
  skyGradient(ctx, '#1d2a4a', '#2c3e63', '#3a4a72');
  starField(ctx, rand, 56, 210);
  moonDisc(ctx, 96, 64, 16);
  ctx.fillStyle = '#33415e';
  ctx.beginPath();
  ctx.moveTo(210, 320); ctx.lineTo(262, 240); ctx.lineTo(330, 226); ctx.lineTo(396, 290); ctx.lineTo(410, 340); ctx.lineTo(210, 340);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d4a68';
  ctx.beginPath();
  ctx.moveTo(262, 240); ctx.lineTo(330, 226); ctx.lineTo(360, 262); ctx.lineTo(286, 272);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3a4e';
  ctx.fillRect(478, 200, 88, 76);
  ctx.fillStyle = '#2c2f3e';
  ctx.beginPath(); ctx.moveTo(470, 202); ctx.lineTo(522, 172); ctx.lineTo(574, 202); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4632';
  ctx.beginPath();
  ctx.moveTo(430, 380); ctx.lineTo(534, 380); ctx.lineTo(516, 402); ctx.lineTo(448, 402);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3423';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(482, 380); ctx.lineTo(482, 326); ctx.stroke();
  ctx.fillStyle = '#e8e3d8';
  ctx.beginPath();
  ctx.moveTo(486, 330); ctx.lineTo(486, 374); ctx.lineTo(518, 374);
  ctx.closePath(); ctx.fill();
  waterBand(ctx, 336, '#2c4a6e', 'rgba(190,220,255,0.45)', rand);
  ctx.fillStyle = '#8a7a5e';
  ctx.beginPath();
  ctx.moveTo(0, 448);
  ctx.quadraticCurveTo(160, 428, 320, 452);
  ctx.quadraticCurveTo(460, 472, 590, 452);
  ctx.lineTo(590, 520); ctx.lineTo(0, 520);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,248,255,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 450);
  ctx.quadraticCurveTo(160, 430, 320, 454);
  ctx.quadraticCurveTo(460, 474, 590, 454);
  ctx.stroke();
}

function paintAutumnTemple(ctx, rand) {
  skyGradient(ctx, '#3a2a3e', '#5e3b4a', '#8a5a3b');
  starField(ctx, rand, 22, 120);
  moonDisc(ctx, 510, 58, 16, '#ffe9c9');
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(250, 150, 220, 190);
  ctx.fillStyle = '#5e4632';
  for (let x = 262; x < 460; x += 33) ctx.fillRect(x, 170, 12, 170);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(322, 240, 76, 100);
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(356, 240, 8, 100);
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(440, 196, 64, 120);
  ctx.fillStyle = '#2c2f3e';
  ctx.beginPath(); ctx.moveTo(430, 198); ctx.lineTo(472, 168); ctx.lineTo(514, 198); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a3b3b';
  ctx.fillRect(30, 230, 10, 150);
  ctx.fillRect(84, 230, 10, 150);
  ctx.fillRect(16, 216, 108, 11);
  ctx.fillRect(24, 246, 92, 8);
  for (const [x, s] of [[140, 1.15], [520, 0.95]]) {
    ctx.strokeStyle = '#3a2a1e';
    ctx.lineWidth = 6 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.quadraticCurveTo(x - 6 * s, 330, x + 4 * s, 280);
    ctx.stroke();
    const tints = ['#c3503e', '#e2705f', '#e3a72f', '#b5533c'];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = tints[i % tints.length];
      ctx.beginPath();
      ctx.ellipse(x + (rand() - 0.5) * 90 * s, 250 + rand() * 44, 20 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#33506b';
  ctx.beginPath(); ctx.ellipse(185, 468, 110, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.25)';
  ctx.beginPath(); ctx.ellipse(160, 458, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
  groundBand(ctx, 400, '#4a3a2e', 'rgba(227,167,47,0.14)', rand);
  ctx.fillStyle = '#6b5a44';
  for (const [x, y, rx] of [[300, 496, 34], [316, 462, 28], [300, 430, 22]]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  }
  const leafTints = ['#c3503e', '#e3a72f', '#e2705f'];
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = leafTints[i % leafTints.length];
    ctx.save();
    ctx.translate(rand() * 590, rand() * 480);
    ctx.rotate(rand() * Math.PI);
    ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function paintStarObservatory(ctx, rand) {
  skyGradient(ctx, '#101736', '#1d2745', '#2c3550');
  starField(ctx, rand, 110, 300);
  ctx.save();
  ctx.translate(295, 130);
  ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -46, 0, 46);
  band.addColorStop(0, 'rgba(200,220,255,0)');
  band.addColorStop(0.5, 'rgba(200,220,255,0.13)');
  band.addColorStop(1, 'rgba(200,220,255,0)');
  ctx.fillStyle = band;
  ctx.fillRect(-340, -46, 680, 92);
  ctx.restore();
  ctx.fillStyle = '#39425e';
  ctx.fillRect(196, 140, 200, 220);
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(196, 140, 200, 14);
  litWindows(ctx, rand, 216, 240, 5, 3, 36, 34);
  ctx.fillStyle = '#20242e';
  ctx.fillRect(282, 296, 34, 64);
  ctx.fillStyle = '#4a5a7d';
  ctx.fillRect(272, 360, 54, 8);
  ctx.fillRect(264, 368, 70, 8);
  ctx.fillStyle = '#232a3e';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(295, 352, 590, 400);
  ctx.lineTo(590, 520); ctx.lineTo(0, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3550';
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.ellipse(rand() * 590, 420 + rand() * 90, 4 + rand() * 8, 2 + rand() * 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 4;
  for (const x of [106, 138]) {
    ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 254); ctx.stroke();
  }
  ctx.fillStyle = '#2e2a3e';
  ctx.fillRect(486, 380, 76, 86);
  ctx.fillStyle = '#20242e';
  ctx.beginPath(); ctx.moveTo(478, 382); ctx.lineTo(524, 358); ctx.lineTo(570, 382); ctx.closePath(); ctx.fill();
}

const PAINTERS = [
  paintNightMarket,
  paintHarborDawn,
  paintTeaHouse,
  paintFestivalStreet,
  paintBambooGrove,
  paintTrainPlatform,
  paintRooftopGarden,
  paintSnowShrine,
  paintDesertCaravan,
  paintLighthouseCove,
  paintAutumnTemple,
  paintStarObservatory,
];

function panelVignette(ctx) {
  const v = ctx.createRadialGradient(295, 260, 240, 295, 260, 430);
  v.addColorStop(0, 'rgba(6,8,20,0)');
  v.addColorStop(1, 'rgba(6,8,20,0.30)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 590, 520);
}

export function drawSceneBase(ctx, sceneIndex) {
  const rand = seededRandom(1000 + sceneIndex * 7919);
  PAINTERS[sceneIndex](ctx, rand);
  panelVignette(ctx);
}

// loupe.js — the Twin Loupe: a synced magnifier. Each panel carries
// a brass-rimmed circular inset in its lower corner showing the same
// lantern-centred region of its picture at 2.3x, so the two twins
// can be compared detail for detail without losing the whole scene.
// Toggle with L; the loupe follows the lantern wherever it drifts.

export const LOUPE_ZOOM = 2.3;
export const LOUPE_RADIUS = 88;

export function createLoupe() {
  return { on: false, zoom: LOUPE_ZOOM, radius: LOUPE_RADIUS };
}

export function toggleLoupe(loupe) {
  loupe.on = !loupe.on;
  return loupe.on;
}

// Draw one panel's loupe inset. paintPanel(ctx) must paint the full
// panel picture (base scene, mutations, rings) in panel-local
// coordinates; the loupe replays it magnified inside the circle.
export function drawTwinLoupe(ctx, loupe, lantern, paintPanel, nowMs) {
  if (!loupe.on) return;
  const cx = 590 - loupe.radius - 14;
  const cy = 520 - loupe.radius - 14;
  const r = loupe.radius;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.translate(cx, cy);
  ctx.scale(loupe.zoom, loupe.zoom);
  ctx.translate(-lantern.x, -lantern.y);
  paintPanel(ctx);
  ctx.restore();

  // brass rim, handle and crosshair
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#ffe9a8');
  rim.addColorStop(0.5, '#c9862f');
  rim.addColorStop(1, '#8a5a1e');
  ctx.strokeStyle = rim;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#5a3d26';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.68, cy + r * 0.68);
  ctx.lineTo(cx + r * 1.02, cy + r * 1.02);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,0.85)';
  ctx.lineWidth = 1.6;
  const glint = 6 + Math.sin(nowMs / 500) * 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - glint, cy); ctx.lineTo(cx + glint, cy);
  ctx.moveTo(cx, cy - glint); ctx.lineTo(cx, cy + glint);
  ctx.stroke();

  ctx.fillStyle = 'rgba(10,12,28,0.72)';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r + 17, 62, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TWIN LOUPE 2.3x', cx, cy - r + 21);
}

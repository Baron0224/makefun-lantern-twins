// lantern.js — the Lantern Drift spotlight. One lantern position in
// panel-local coordinates lights both panels at the same local spot,
// so sweeping over either picture reveals the same region of its
// twin. Lantern-only differences fade in with the light level here.

export const LANTERN_RADIUS = 118;

export function createLantern() {
  return {
    x: 295,
    y: 260,
    radius: LANTERN_RADIUS,
    flare: null, // {x, y, startedAt} mirrored from state hints
  };
}

export function lanternLightAt(lantern, x, y) {
  const distance = Math.hypot(x - lantern.x, y - lantern.y);
  if (distance >= lantern.radius) return 0;
  const t = 1 - distance / lantern.radius;
  const smooth = t * t * (3 - 2 * t);
  return Math.min(1, smooth * 1.9);
}

export function driftLanternToward(lantern, targetX, targetY, dtSeconds) {
  const ease = Math.min(1, dtSeconds * 14);
  lantern.x += (targetX - lantern.x) * ease;
  lantern.y += (targetY - lantern.y) * ease;
  lantern.x = Math.max(8, Math.min(582, lantern.x));
  lantern.y = Math.max(8, Math.min(512, lantern.y));
}

export function drawLanternLight(ctx, lantern, nowMs) {
  const flicker = 1 + Math.sin(nowMs / 130) * 0.03 + Math.sin(nowMs / 47) * 0.02;
  const r = lantern.radius * flicker;

  const dim = ctx.createRadialGradient(lantern.x, lantern.y, r * 0.25, lantern.x, lantern.y, r * 1.9);
  dim.addColorStop(0, 'rgba(8,10,26,0)');
  dim.addColorStop(0.55, 'rgba(8,10,26,0.10)');
  dim.addColorStop(1, 'rgba(8,10,26,0.34)');
  ctx.fillStyle = dim;
  ctx.fillRect(0, 0, 590, 520);

  const pool = ctx.createRadialGradient(lantern.x, lantern.y, 2, lantern.x, lantern.y, r);
  pool.addColorStop(0, 'rgba(255,214,140,0.42)');
  pool.addColorStop(0.55, 'rgba(255,190,100,0.20)');
  pool.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(lantern.x, lantern.y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,224,160,0.30)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(lantern.x, lantern.y, r * 0.86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,224,160,0.14)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(lantern.x, lantern.y, r * 0.98, 0, Math.PI * 2);
  ctx.stroke();

  drawLanternSprite(ctx, lantern.x, lantern.y, nowMs);
}

export function drawLanternSprite(ctx, x, y, nowMs) {
  const sway = Math.sin(nowMs / 420) * 1.6;
  ctx.save();
  ctx.translate(x + sway, y);
  const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 34);
  halo.addColorStop(0, 'rgba(255,220,150,0.75)');
  halo.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-34, -34, 68, 68);
  ctx.strokeStyle = '#5a3d26';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -14, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,60,20,0.6)';
  ctx.lineWidth = 1.3;
  for (const t of [-0.6, -0.25, 0.1, 0.45, 0.75]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(t) * 12 + 1.2, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a3b1e';
  ctx.fillRect(-3.4, -12.4, 6.8, 3);
  ctx.fillRect(-3.4, 9.4, 6.8, 3);
  ctx.strokeStyle = '#c33d3d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 12.4);
  ctx.lineTo(1.4, 20);
  ctx.stroke();
  ctx.restore();
}

export function drawHintFlare(ctx, flare, nowMs) {
  if (!flare) return;
  const age = nowMs - flare.startedAt;
  const life = 1600;
  if (age < 0 || age > life) return;
  const t = age / life;
  for (let i = 0; i < 3; i++) {
    const ringT = (t + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,224,160,${0.75 * (1 - ringT)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(flare.x, flare.y, 10 + ringT * 46, 0, Math.PI * 2);
    ctx.stroke();
  }
  const core = ctx.createRadialGradient(flare.x, flare.y, 1, flare.x, flare.y, 30);
  core.addColorStop(0, `rgba(255,236,190,${0.55 * (1 - t)})`);
  core.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(flare.x, flare.y, 30, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLanternSparkles(ctx, lantern, diffs, foundIds, nowMs) {
  for (const diff of diffs) {
    if (diff.kind !== 'lantern' || foundIds.has(diff.id)) continue;
    const distance = Math.hypot(diff.x - lantern.x, diff.y - lantern.y);
    if (distance > 190 || distance < 40) continue;
    const strength = 1 - (distance - 40) / 150;
    ctx.fillStyle = `rgba(255,236,190,${0.25 + strength * 0.55})`;
    for (let i = 0; i < 3; i++) {
      const phase = nowMs / 260 + i * 2.1;
      const sx = diff.x + Math.sin(phase) * 16;
      const sy = diff.y + Math.cos(phase * 1.3) * 11;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + strength * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

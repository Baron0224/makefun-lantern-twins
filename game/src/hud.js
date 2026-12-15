// hud.js — the hunt's instruments: the big remaining counter, the
// timer bar, streak and score readouts, found rings, wrong marks and
// find particles. Everything the player watches while hunting.

import { STAGE_W, STAGE_H, PANEL_W, PANEL_H, LEFT_PANEL_X, RIGHT_PANEL_X, PANEL_Y, SCENE_META, TIERS, remainingCount, streakMultiplier, playModeName } from './state.js';
import { SCENE_DIFFS } from './differences.js';

const GOLD = '#ffd76a';
const CREAM = '#f7ecd9';
const INK = '#141830';

let lastLeftCount = -1;
let counterPopAt = -1000;

export function drawHud(ctx, state, nowMs) {
  const hunt = state.hunt;
  const meta = SCENE_META[state.sceneIndex];
  const tier = TIERS[meta.tier];

  ctx.fillStyle = 'rgba(10,12,28,0.92)';
  ctx.fillRect(0, 0, STAGE_W, 104);
  ctx.fillStyle = 'rgba(255,215,106,0.25)';
  ctx.fillRect(0, 103, STAGE_W, 1.6);

  ctx.fillStyle = CREAM;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(meta.title, 28, 32);
  ctx.fillStyle = '#b9c4de';
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText(`${playModeName(state)} · ${tier.name} · Scene ${state.sceneIndex + 1} of 12`, 28, 60);

  const left = hunt ? remainingCount(state) : 0;
  if (left !== lastLeftCount) {
    lastLeftCount = left;
    counterPopAt = nowMs;
  }
  const popAge = nowMs - counterPopAt;
  const popScale = popAge < 260 ? 1 + Math.sin((popAge / 260) * Math.PI) * 0.14 : 1;
  ctx.save();
  ctx.translate(STAGE_W / 2, 38);
  ctx.scale(popScale, popScale);
  ctx.textAlign = 'center';
  ctx.fillStyle = left <= 2 ? '#ff9d7a' : GOLD;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(`${left} LEFT`, 0, 0);
  ctx.restore();
  ctx.fillStyle = '#b9c4de';
  ctx.font = '14px Verdana, sans-serif';
  ctx.fillText('differences still hiding', STAGE_W / 2, 70);

  if (hunt) {
    drawFoundPips(ctx, state);
    drawTimerBar(ctx, hunt, nowMs, state.playMode);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(hunt ? `${hunt.score}` : '0', STAGE_W - 28, 30);
  ctx.fillStyle = '#b9c4de';
  ctx.font = '14px Verdana, sans-serif';
  ctx.fillText('score', STAGE_W - 28, 54);
  if (hunt && hunt.streak >= 2) {
    const pulse = 1 + Math.sin(nowMs / 160) * 0.05;
    ctx.save();
    ctx.translate(STAGE_W - 28, 80);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 19px Verdana, sans-serif';
    ctx.fillText(`STREAK x${streakMultiplier(hunt.streak - 1)}`, 0, 0);
    ctx.restore();
  }
  if (hunt) drawHintPips(ctx, hunt.hintsLeft, STAGE_W - 28, 104);
}

export function drawFoundPips(ctx, state) {
  // one pip per difference: gold once found, hollow while hiding
  const diffs = SCENE_DIFFS[state.sceneIndex];
  const hunt = state.hunt;
  const spacing = 15;
  const startX = STAGE_W / 2 - ((diffs.length - 1) * spacing) / 2;
  diffs.forEach((diff, i) => {
    const x = startX + i * spacing;
    const found = hunt.foundIds.has(diff.id);
    ctx.fillStyle = found ? GOLD : 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(x, 84, found ? 4.6 : 3.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawTimerBar(ctx, hunt, nowMs, playMode = 'story') {
  const barX = STAGE_W / 2 - 190;
  const barY = 92;
  const barW = 380;
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'left';
  if (playMode === 'zen') {
    ctx.fillStyle = 'rgba(159,216,201,0.25)';
    roundRectPath(ctx, barX, barY, barW, 11, 5.5);
    ctx.fill();
    ctx.fillStyle = '#9fd8c9';
    ctx.fillText(`zen ${Math.floor(hunt.elapsed)}s`, barX + barW + 12, barY + 6);
    return;
  }
  const fraction = Math.max(0, hunt.timeLeft / hunt.timeTotal);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRectPath(ctx, barX, barY, barW, 11, 5.5);
  ctx.fill();
  let tint = GOLD;
  if (fraction < 0.34) tint = '#ff9d5c';
  if (hunt.timeLeft <= 15) tint = Math.sin(nowMs / 110) > 0 ? '#ff6b5e' : '#ff9d7a';
  ctx.fillStyle = tint;
  if (fraction > 0) {
    roundRectPath(ctx, barX, barY, Math.max(11, barW * fraction), 11, 5.5);
    ctx.fill();
  }
  ctx.fillStyle = hunt.timeLeft <= 15 ? '#ff9d7a' : CREAM;
  ctx.fillText(`${Math.ceil(hunt.timeLeft)}s`, barX + barW + 12, barY + 6);
}

export function drawScorePopups(ctx, hunt, nowMs) {
  if (!hunt) return;
  for (const pop of hunt.popups) {
    const age = nowMs - pop.bornAt;
    if (age < 0 || age > 1150) continue;
    const rise = age / 26;
    const alpha = age < 150 ? age / 150 : 1 - Math.max(0, (age - 650) / 500);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = pop.text.startsWith('-') ? '#ff9d7a' : GOLD;
    ctx.strokeStyle = 'rgba(10,12,28,0.85)';
    ctx.lineWidth = 4;
    ctx.strokeText(pop.text, pop.x, pop.y - rise);
    ctx.fillText(pop.text, pop.x, pop.y - rise);
    ctx.restore();
  }
}

export function drawTimePressure(ctx, hunt, nowMs, playMode = 'story') {
  // the frame itself tightens when the oil runs low
  if (!hunt || playMode === 'zen' || hunt.timeLeft > 15 || hunt.timeLeft <= 0) return;
  const pulse = 0.16 + 0.10 * Math.sin(nowMs / 130);
  const edge = ctx.createRadialGradient(STAGE_W / 2, STAGE_H / 2, 330, STAGE_W / 2, STAGE_H / 2, 760);
  edge.addColorStop(0, 'rgba(255,80,60,0)');
  edge.addColorStop(1, `rgba(255,80,60,${pulse.toFixed(3)})`);
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.strokeStyle = `rgba(255,107,94,${(pulse + 0.25).toFixed(3)})`;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, STAGE_W - 4, STAGE_H - 4);
}

function drawHintPips(ctx, hintsLeft, rightX, y) {
  ctx.textAlign = 'right';
  ctx.fillStyle = '#b9c4de';
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('hints (H)', rightX - 64, y);
  for (let i = 0; i < 3; i++) {
    const x = rightX - 44 + i * 18;
    ctx.fillStyle = i < hintsLeft ? '#ffb347' : 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPanelFrames(ctx, shakeOffset) {
  for (const [x, label] of [[LEFT_PANEL_X, 'TWIN ONE'], [RIGHT_PANEL_X, 'TWIN TWO']]) {
    const sx = x + shakeOffset;
    ctx.fillStyle = '#0e1226';
    roundRectPath(ctx, sx - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.5)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, sx - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 12);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, sx + 8, PANEL_Y + PANEL_H + 24);
  }
}

export function drawFoundRings(ctx, state, nowMs) {
  const hunt = state.hunt;
  if (!hunt) return;
  for (const diff of SCENE_DIFFS[state.sceneIndex]) {
    if (!hunt.foundIds.has(diff.id)) continue;
    const age = nowMs - (hunt.foundAtMs.get(diff.id) || nowMs);
    const settle = Math.min(1, age / 420);
    const ringR = diff.r * 0.72 * (1.5 - 0.5 * easeOutBack(settle));
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,215,106,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, ringR + 5, 0, Math.PI * 2);
    ctx.stroke();
    const bx = diff.x + ringR * 0.72;
    const by = diff.y - ringR * 0.72;
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(bx, by, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 3.6, by);
    ctx.lineTo(bx - 1, by + 2.8);
    ctx.lineTo(bx + 3.8, by - 3);
    ctx.stroke();
    if (age < 500) {
      ctx.strokeStyle = `rgba(255,236,190,${0.8 * (1 - age / 500)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, ringR + age / 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function drawWrongMarks(ctx, hunt, nowMs) {
  if (!hunt) return;
  for (const mark of hunt.wrongMarks) {
    const age = nowMs - mark.startedAt;
    if (age > 700) continue;
    const alpha = 1 - age / 700;
    ctx.strokeStyle = `rgba(255,107,94,${alpha})`;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    const s = 10 + age / 60;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
  }
}

export function drawParticles(ctx, hunt, nowMs) {
  if (!hunt) return;
  for (const p of hunt.particles) {
    const age = nowMs - p.bornAt;
    if (age > p.life) continue;
    const t = age / 1000;
    const x = p.x + p.vx * t;
    const y = p.y + p.vy * t + 60 * t * t;
    const alpha = 1 - age / p.life;
    ctx.fillStyle = `rgba(255,215,106,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.6 * (1 - age / p.life) + 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawFooter(ctx, state) {
  ctx.fillStyle = '#b9c4de';
  ctx.font = '14px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Mouse or arrows: carry lantern · Click / Space: mark · L: twin loupe · H: hint · P: pause', STAGE_W - 28, 688);
  if (state.message) {
    ctx.textAlign = 'left';
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(state.message, 28, 688);
  }
}

function easeOutBack(t) {
  const c = 1.70158;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

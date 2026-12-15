// screens.js — the non-hunt screens: the title with its lantern-lit
// market, the twelve-scene map path, the win and lose results, and
// the pause veil. Each screen is drawn fresh from state every frame.

import { STAGE_W, STAGE_H, SCENE_META, TIERS, totalStars, projectedTimeBonus, PLAY_MODES, playModeName } from './state.js';
import { SCENE_DIFFS } from './differences.js';
import { seededRandom } from './scenes.js';

const GOLD = '#ffd76a';
const CREAM = '#f7ecd9';
const MUTED = '#b9c4de';

export const MAP_STOPS = [
  { x: 130, y: 520 }, { x: 270, y: 430 }, { x: 410, y: 520 }, { x: 540, y: 420 },
  { x: 660, y: 510 }, { x: 760, y: 400 }, { x: 850, y: 500 }, { x: 950, y: 390 },
  { x: 1030, y: 490 }, { x: 1110, y: 380 }, { x: 1150, y: 480 }, { x: 1180, y: 360 },
];

export const MODE_BUTTON_Y = 452;
export const MODE_BUTTON_W = 300;
export const MODE_BUTTON_H = 64;

export function modeButtonRect(index) {
  return buttonRect(STAGE_W / 2 + (index - 1) * 330, MODE_BUTTON_Y, MODE_BUTTON_W, MODE_BUTTON_H);
}

export function modeAtPoint(point) {
  for (let i = 0; i < PLAY_MODES.length; i++) {
    if (pointInRect(point, modeButtonRect(i))) return PLAY_MODES[i].id;
  }
  return null;
}

export function drawTitleScreen(ctx, nowMs, state) {
  paintNightBackdrop(ctx, nowMs);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('LANTERN TWINS', STAGE_W / 2, 226);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('The Night Market Hunt', STAGE_W / 2, 278);
  ctx.fillStyle = MUTED;
  ctx.font = '19px Verdana, sans-serif';
  ctx.fillText('Two pictures. 119 secrets. One lantern that reveals what daylight hides.', STAGE_W / 2, 330);
  ctx.fillText('Sweep the light, spot every difference, and compare the twins through the loupe.', STAGE_W / 2, 360);

  PLAY_MODES.forEach((mode, i) => {
    const cx = STAGE_W / 2 + (i - 1) * 330;
    const selected = state && state.playMode === mode.id;
    drawButton(ctx, cx, MODE_BUTTON_Y, MODE_BUTTON_W, MODE_BUTTON_H, mode.name.toUpperCase(), selected, nowMs);
    ctx.fillStyle = selected ? GOLD : MUTED;
    ctx.font = '15px Verdana, sans-serif';
    ctx.fillText(mode.tagline, cx, MODE_BUTTON_Y + 54);
  });

  drawButton(ctx, STAGE_W / 2, 556, 320, 56, 'BEGIN THE HUNT', true, nowMs);
  ctx.fillStyle = MUTED;
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText('Mouse or arrows carry the lantern · Click or Space marks · L twin loupe · H hint · P pause', STAGE_W / 2, 616);
  ctx.fillText('Some differences exist only inside the lantern light. Sweep slowly.', STAGE_W / 2, 644);
}

export function drawMapScreen(ctx, state, nowMs, hoveredScene) {
  paintNightBackdrop(ctx, nowMs);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('CHOOSE YOUR HUNT', STAGE_W / 2, 84);
  ctx.fillStyle = MUTED;
  ctx.font = '18px Verdana, sans-serif';
  ctx.fillText(`${playModeName(state)} · Twelve scenes · 119 differences · ${totalStars(state)} of 36 stars lit`, STAGE_W / 2, 118);

  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(159,216,201,0.8)';
  ctx.fillText('GENTLE GLOW', 300, 170);
  ctx.fillStyle = 'rgba(255,215,106,0.85)';
  ctx.fillText('DEEPER DUSK', 720, 170);
  ctx.fillStyle = 'rgba(255,143,163,0.85)';
  ctx.fillText('MIDNIGHT HUNT', 1080, 170);

  ctx.strokeStyle = 'rgba(255,215,106,0.4)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 9]);
  ctx.beginPath();
  MAP_STOPS.forEach((stop, i) => {
    if (i === 0) ctx.moveTo(stop.x, stop.y);
    else ctx.lineTo(stop.x, stop.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  MAP_STOPS.forEach((stop, i) => {
    const unlocked = i <= state.unlockedThrough;
    const hovered = i === hoveredScene && unlocked;
    drawMapStop(ctx, stop.x, stop.y, i, unlocked, hovered, state.starsByScene[i], nowMs);
  });

  const focus = hoveredScene >= 0 && hoveredScene <= state.unlockedThrough ? hoveredScene : state.unlockedThrough;
  const meta = SCENE_META[focus];
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`${focus + 1}. ${meta.title}`, STAGE_W / 2, 632);
  ctx.fillStyle = MUTED;
  ctx.font = '16px Verdana, sans-serif';
  const best = state.bestScoreByScene[focus];
  const bestNote = best > 0 ? ` · best score ${best}` : '';
  ctx.fillText(`${SCENE_DIFFS[focus].length} differences · ${TIERS[meta.tier].seconds} seconds${bestNote} · click a lit lantern or press its number`, STAGE_W / 2, 662);
}

function drawMapStop(ctx, x, y, index, unlocked, hovered, stars, nowMs) {
  const bob = Math.sin(nowMs / 600 + index * 1.3) * 3;
  const cy = y + bob;
  if (unlocked) {
    const glow = ctx.createRadialGradient(x, cy, 2, x, cy, hovered ? 62 : 44);
    glow.addColorStop(0, 'rgba(255,200,110,0.55)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 62, cy - 62, 124, 124);
  }
  ctx.fillStyle = unlocked ? (hovered ? '#ffd76a' : '#ffb347') : '#39424f';
  ctx.beginPath();
  ctx.ellipse(x, cy, hovered ? 22 : 19, hovered ? 18 : 15.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = unlocked ? 'rgba(140,60,20,0.6)' : 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.6;
  for (const t of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, cy, Math.abs(t) * 19 + 1.4, 15.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = unlocked ? '#7a3b1e' : '#2c3550';
  ctx.fillRect(x - 5, cy - 19, 10, 4);
  ctx.fillRect(x - 5, cy + 15, 10, 4);
  ctx.fillStyle = unlocked ? '#141830' : '#8b95a1';
  ctx.font = 'bold 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${index + 1}`, x, cy + 6);
  for (let s = 0; s < 3; s++) {
    drawStar(ctx, x - 16 + s * 16, cy + 36, 7, s < stars ? GOLD : 'rgba(255,255,255,0.18)');
  }
  ctx.fillStyle = unlocked ? CREAM : '#6b7684';
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText(SCENE_META[index].title, x, cy + 58);
}

export function drawWinScreen(ctx, state, nowMs) {
  paintNightBackdrop(ctx, nowMs);
  const hunt = state.hunt;
  const meta = SCENE_META[state.sceneIndex];
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('EVERY SECRET FOUND', STAGE_W / 2, 150);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(`${meta.title} is whole again`, STAGE_W / 2, 192);

  for (let s = 0; s < 3; s++) {
    const lit = s < hunt.starsEarned;
    const pop = lit ? 1 + Math.max(0, Math.sin(nowMs / 300 - s * 0.7)) * 0.08 : 1;
    drawStar(ctx, STAGE_W / 2 - 90 + s * 90, 282, 40 * pop, lit ? GOLD : 'rgba(255,255,255,0.16)');
  }

  ctx.font = '20px Verdana, sans-serif';
  ctx.fillStyle = MUTED;
  const hintsUsed = state.playMode === 'zen' ? 'bought with score' : `${3 - hunt.hintsLeft}`;
  const finishLine = state.playMode === 'zen'
    ? `A calm sweep of ${Math.round(hunt.elapsed)} seconds, every secret found`
    : `Finished with ${Math.ceil(hunt.timeLeft)} seconds of lantern oil to spare`;
  const lines = [
    `${playModeName(state)}  ·  Score ${hunt.score}  ·  Time bonus ${projectedTimeBonus(hunt)}`,
    `Best streak ${hunt.bestStreak}  ·  Mistakes ${hunt.mistakes}  ·  Hints used ${hintsUsed}`,
    finishLine,
  ];
  lines.forEach((line, i) => ctx.fillText(line, STAGE_W / 2, 368 + i * 34));

  const isLast = state.sceneIndex >= SCENE_META.length - 1;
  drawButton(ctx, STAGE_W / 2 - 170, 520, 300, 56, isLast ? 'BACK TO THE MAP' : 'NEXT SCENE', true, nowMs);
  drawButton(ctx, STAGE_W / 2 + 170, 520, 300, 56, 'HUNT AGAIN', false, nowMs);
  ctx.fillStyle = MUTED;
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText('Enter: next scene · Esc: map', STAGE_W / 2, 580);
}

export function drawLoseScreen(ctx, state, nowMs) {
  paintNightBackdrop(ctx, nowMs);
  const hunt = state.hunt;
  const meta = SCENE_META[state.sceneIndex];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff9d7a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('THE LANTERN WENT OUT', STAGE_W / 2, 150);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(`${meta.title} kept ${SCENE_DIFFS[state.sceneIndex].length - hunt.foundIds.size} of its secrets`, STAGE_W / 2, 192);

  ctx.font = '19px Verdana, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText('The ones that hid from you:', STAGE_W / 2, 252);
  const missed = SCENE_DIFFS[state.sceneIndex].filter((d) => !hunt.foundIds.has(d.id));
  ctx.font = '17px Verdana, sans-serif';
  ctx.fillStyle = CREAM;
  missed.slice(0, 6).forEach((diff, i) => {
    ctx.fillText(`· ${diff.label}`, STAGE_W / 2, 292 + i * 30);
  });
  if (missed.length > 6) {
    ctx.fillStyle = MUTED;
    ctx.fillText(`…and ${missed.length - 6} more`, STAGE_W / 2, 292 + 6 * 30);
  }

  drawButton(ctx, STAGE_W / 2 - 170, 540, 300, 56, 'TRY AGAIN', true, nowMs);
  drawButton(ctx, STAGE_W / 2 + 170, 540, 300, 56, 'BACK TO THE MAP', false, nowMs);
  ctx.fillStyle = MUTED;
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText('Enter: try again · Esc: map', STAGE_W / 2, 600);
}

export function drawPauseVeil(ctx, nowMs) {
  ctx.fillStyle = 'rgba(8,10,26,0.72)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('PAUSED', STAGE_W / 2, 320);
  ctx.fillStyle = MUTED;
  ctx.font = '18px Verdana, sans-serif';
  ctx.fillText('The lantern waits. Press P or click to keep hunting.', STAGE_W / 2, 364);
  drawButton(ctx, STAGE_W / 2, 440, 280, 54, 'KEEP HUNTING', true, nowMs);
}

export function buttonRect(cx, cy, w, h) {
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export function drawButton(ctx, cx, cy, w, h, label, primary, nowMs) {
  const pulse = primary ? 1 + Math.sin(nowMs / 380) * 0.015 : 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = primary ? '#c9862f' : 'rgba(30,36,64,0.9)';
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = primary ? '#141830' : CREAM;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);
  ctx.restore();
}

export function pointInRect(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

export function mapStopAt(point) {
  for (let i = 0; i < MAP_STOPS.length; i++) {
    const stop = MAP_STOPS[i];
    if (Math.hypot(point.x - stop.x, point.y - stop.y) <= 34) return i;
  }
  return -1;
}

function paintNightBackdrop(ctx, nowMs) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, '#101736');
  sky.addColorStop(0.6, '#232a52');
  sky.addColorStop(1, '#3a2c4e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const rand = seededRandom(4242);
  ctx.fillStyle = 'rgba(255,244,200,0.8)';
  for (let i = 0; i < 90; i++) {
    ctx.beginPath();
    ctx.arc(rand() * STAGE_W, rand() * 380, 0.8 + rand() * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#171d38';
  let x = -8;
  const rand2 = seededRandom(777);
  while (x < STAGE_W + 10) {
    const w = 60 + rand2() * 90;
    const h = 60 + rand2() * 110;
    ctx.fillRect(x, STAGE_H - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 4, STAGE_H - h);
    ctx.lineTo(x + w / 2, STAGE_H - h - 16);
    ctx.lineTo(x + w + 4, STAGE_H - h);
    ctx.closePath();
    ctx.fill();
    x += w + 6;
  }
  ctx.fillStyle = 'rgba(255,217,138,0.75)';
  const rand3 = seededRandom(31337);
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(rand3() * STAGE_W, STAGE_H - 40 - rand3() * 120, 7, 9);
  }
  for (let i = 0; i < 7; i++) {
    const speed = 12 + i * 3;
    const lx = ((i * 197 + nowMs / 90) % (STAGE_W + 120)) - 60;
    const ly = 120 + i * 52 + Math.sin(nowMs / 700 + i * 1.7) * 10;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 40);
    glow.addColorStop(0, 'rgba(255,200,110,0.4)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 40, ly - 40, 80, 80);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    void speed;
  }
}

function drawStar(ctx, x, y, r, tint) {
  ctx.fillStyle = tint;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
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

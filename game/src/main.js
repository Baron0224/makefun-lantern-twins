// main.js — boot and the frame loop. Owns the canvas, wires input
// to state, renders the hunt (both panels, lantern light, rings)
// or the current menu screen, and keeps the clock honest.

import {
  createGameState, startScene, markAttempt, useHint, tickHunt,
  STAGE_W, STAGE_H, PANEL_W, PANEL_H, PANEL_Y, LEFT_PANEL_X, RIGHT_PANEL_X,
} from './state.js';
import { SCENE_DIFFS, drawMutations } from './differences.js';
import { drawSceneBase } from './scenes.js';
import { createLantern, lanternLightAt, driftLanternToward, drawLanternLight, drawHintFlare, drawLanternSparkles } from './lantern.js';
import { drawHud, drawPanelFrames, drawFoundRings, drawWrongMarks, drawParticles, drawFooter, drawScorePopups, drawTimePressure } from './hud.js';
import { createLoupe, toggleLoupe, drawTwinLoupe } from './loupe.js';
import { drawTitleScreen, drawMapScreen, drawWinScreen, drawLoseScreen, drawPauseVeil, buttonRect, pointInRect, mapStopAt, modeAtPoint } from './screens.js';
import { attachInput, keyboardLanternVelocity, stagePointFromEvent } from './input.js';
import { ensureAudio, playFindChime, playMissThud, playHintShimmer, playTick, playWinFanfare, playLoseTone, playSceneStart } from './audio.js';
import { requestedShot, applyShotSetup } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const state = createGameState();
const lantern = createLantern();
const loupe = createLoupe();
let lanternTarget = { x: lantern.x, y: lantern.y };
let hoveredScene = -1;
let lastTickSecond = -1;
let messageTimer = 0;

const shot = requestedShot();
let shotRenderMs = null; // screenshots render at one frozen instant
if (shot) {
  const baseMs = performance.now();
  shotRenderMs = baseMs + 260;
  const wanted = applyShotSetup(state, shot, baseMs);
  if (wanted) {
    lantern.x = wanted.x;
    lantern.y = wanted.y;
    lanternTarget = { x: wanted.x, y: wanted.y };
  }
  if (state.shotLoupe) loupe.on = true;
}

function announce(text) {
  statusLine.textContent = text;
}

function showMessage(text, nowMs) {
  state.message = text;
  messageTimer = nowMs + 3400;
  announce(text);
}

function attemptMark(x, y) {
  if (state.mode !== 'play') return;
  const nowMs = performance.now();
  const glow = lanternLightAt(lantern, x, y);
  const outcome = markAttempt(state, x, y, glow, nowMs);
  if (outcome.result === 'found') {
    playFindChime(state.hunt.streak);
    showMessage(`Found: ${outcome.diff.label}  (+${outcome.points})`, nowMs);
    if (state.mode === 'win') playWinFanfare();
  } else if (outcome.result === 'miss') {
    playMissThud();
    const missLine = state.playMode === 'zen'
      ? 'Not there — the zen lantern forgives.'
      : state.playMode === 'blitz'
        ? 'Not there — three seconds of oil burned.'
        : 'Not there — five seconds of oil burned.';
    showMessage(missLine, nowMs);
    if (state.mode === 'lose') playLoseTone();
  }
}

function spendHint() {
  if (state.mode !== 'play') return;
  const flare = useHint(state, performance.now(), Math.random);
  if (flare) {
    playHintShimmer();
    showMessage('The lantern flares near a secret…', performance.now());
  } else {
    showMessage('No hints left — trust the light.', performance.now());
  }
}

function goToMap() {
  state.mode = 'map';
  announce('Scene map. Choose a lantern.');
}

function beginScene(index) {
  startScene(state, index);
  playSceneStart();
  lantern.x = PANEL_W / 2;
  lantern.y = PANEL_H / 2;
  lanternTarget = { x: lantern.x, y: lantern.y };
  lastTickSecond = -1;
  showMessage('Sweep the lantern. Mark every difference.', performance.now());
}

const input = attachInput(canvas, {
  onAnyGesture() {
    ensureAudio();
  },
  onLanternMove(x, y) {
    lanternTarget = { x, y };
  },
  onMark(x, y, stagePoint) {
    if (state.mode === 'play') {
      lanternTarget = { x, y };
      attemptMark(x, y);
    } else {
      handleScreenClick(stagePoint);
    }
  },
  onStageClick(point) {
    handleScreenClick(point);
  },
  onConfirm() {
    if (state.mode === 'play') attemptMark(lantern.x, lantern.y);
    else if (state.mode === 'title') goToMap();
    else if (state.mode === 'map') beginScene(Math.min(state.unlockedThrough, state.sceneIndex));
    else if (state.mode === 'win') {
      if (state.sceneIndex < 11) beginScene(state.sceneIndex + 1);
      else goToMap();
    } else if (state.mode === 'lose') beginScene(state.sceneIndex);
    else if (state.mode === 'paused') state.mode = 'play';
  },
  onHint() {
    spendHint();
  },
  onLoupeToggle() {
    if (state.mode !== 'play') return;
    const on = toggleLoupe(loupe);
    showMessage(on ? 'Twin Loupe raised — both pictures magnified together.' : 'Twin Loupe lowered.', performance.now());
  },
  onPauseToggle() {
    if (state.mode === 'play') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'play';
  },
  onBack() {
    if (state.mode === 'play' || state.mode === 'paused' || state.mode === 'win' || state.mode === 'lose') goToMap();
    else if (state.mode === 'map') state.mode = 'title';
  },
  onSceneJump(index) {
    if (state.mode === 'map' && index <= state.unlockedThrough) beginScene(index);
  },
});

function handleScreenClick(point) {
  if (state.mode === 'title') {
    const picked = modeAtPoint(point);
    if (picked) {
      state.playMode = picked;
      announce(`${picked} mode chosen.`);
    } else if (pointInRect(point, buttonRect(STAGE_W / 2, 556, 320, 56))) goToMap();
  } else if (state.mode === 'map') {
    const stop = mapStopAt(point);
    if (stop >= 0 && stop <= state.unlockedThrough) beginScene(stop);
  } else if (state.mode === 'win') {
    if (pointInRect(point, buttonRect(STAGE_W / 2 - 170, 520, 300, 56))) {
      if (state.sceneIndex < 11) beginScene(state.sceneIndex + 1);
      else goToMap();
    } else if (pointInRect(point, buttonRect(STAGE_W / 2 + 170, 520, 300, 56))) {
      beginScene(state.sceneIndex);
    }
  } else if (state.mode === 'lose') {
    if (pointInRect(point, buttonRect(STAGE_W / 2 - 170, 540, 300, 56))) beginScene(state.sceneIndex);
    else if (pointInRect(point, buttonRect(STAGE_W / 2 + 170, 540, 300, 56))) goToMap();
  } else if (state.mode === 'paused') {
    state.mode = 'play';
  }
}

canvas.addEventListener('pointermove', (event) => {
  if (state.mode === 'map') {
    hoveredScene = mapStopAt(stagePointFromEvent(canvas, event));
  }
});

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}

function applyStageTransform() {
  const scale = Math.min(canvas.width / STAGE_W, canvas.height / STAGE_H);
  const offsetX = (canvas.width - STAGE_W * scale) / 2;
  const offsetY = (canvas.height - STAGE_H * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
}

function paintPanelPicture(side, nowMs, forLoupe = false) {
  drawSceneBase(ctx, state.sceneIndex);
  // inside the loupe every secret stands in full light, so the two
  // magnified twins can be compared detail for detail
  const glowAt = forLoupe ? () => 1 : (x, y) => lanternLightAt(lantern, x, y);
  drawMutations(ctx, state.sceneIndex, side, glowAt);
  if (!forLoupe) {
    drawLanternLight(ctx, lantern, nowMs);
    drawLanternSparkles(ctx, lantern, SCENE_DIFFS[state.sceneIndex], state.hunt.foundIds, nowMs);
  }
  if (state.hunt.hintFlare) drawHintFlare(ctx, state.hunt.hintFlare, nowMs);
  drawFoundRings(ctx, state, nowMs);
  drawWrongMarks(ctx, state.hunt, nowMs);
  drawParticles(ctx, state.hunt, nowMs);
  drawScorePopups(ctx, state.hunt, nowMs);
}

function drawPanel(panelX, side, nowMs, shakeOffset) {
  ctx.save();
  ctx.translate(panelX + shakeOffset, PANEL_Y);
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  paintPanelPicture(side, nowMs);
  drawTwinLoupe(ctx, loupe, lantern, () => paintPanelPicture(side, nowMs, true), nowMs);
  ctx.restore();
}

function drawHunt(nowMs) {
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const hunt = state.hunt;
  let shakeOffset = 0;
  if (hunt && nowMs < hunt.shakeUntil) {
    shakeOffset = Math.sin(nowMs / 18) * 4 * ((hunt.shakeUntil - nowMs) / 220);
  }
  drawPanelFrames(ctx, shakeOffset);
  drawPanel(LEFT_PANEL_X, 0, nowMs, shakeOffset);
  drawPanel(RIGHT_PANEL_X, 1, nowMs, shakeOffset);
  drawHud(ctx, state, nowMs);
  drawFooter(ctx, state);
  drawTimePressure(ctx, state.hunt, nowMs, state.playMode);
  if (state.mode === 'paused') drawPauseVeil(ctx, nowMs);
}

function render(nowMs) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  applyStageTransform();
  if (state.mode === 'title') drawTitleScreen(ctx, nowMs, state);
  else if (state.mode === 'map') drawMapScreen(ctx, state, nowMs, hoveredScene);
  else if (state.mode === 'win') drawWinScreen(ctx, state, nowMs);
  else if (state.mode === 'lose') drawLoseScreen(ctx, state, nowMs);
  else drawHunt(nowMs);
}

let previousMs = performance.now();

function frame(rawNowMs) {
  const nowMs = state.shotMode && shotRenderMs !== null ? shotRenderMs : rawNowMs;
  const dtSeconds = Math.min(0.05, (rawNowMs - previousMs) / 1000);
  previousMs = rawNowMs;

  if (state.mode === 'play') {
    const velocity = keyboardLanternVelocity(input.keysDown);
    if (velocity.vx !== 0 || velocity.vy !== 0) {
      lanternTarget = {
        x: Math.max(8, Math.min(PANEL_W - 8, lanternTarget.x + velocity.vx * dtSeconds)),
        y: Math.max(8, Math.min(PANEL_H - 8, lanternTarget.y + velocity.vy * dtSeconds)),
      };
    }
    driftLanternToward(lantern, lanternTarget.x, lanternTarget.y, dtSeconds);

    const timedOut = tickHunt(state, dtSeconds, nowMs);
    if (timedOut === 'timeout') {
      playLoseTone();
      announce('Time ran out.');
    }
    if (state.hunt && state.hunt.timeLeft <= 10 && state.hunt.timeLeft > 0) {
      const second = Math.ceil(state.hunt.timeLeft);
      if (second !== lastTickSecond) {
        lastTickSecond = second;
        playTick();
      }
    }
    if (state.hunt && state.hunt.hintFlare && !state.shotMode && nowMs - state.hunt.hintFlare.startedAt > 1700) {
      state.hunt.hintFlare = null;
    }
  }

  // First-scene onboarding: until the first find lands, keep the
  // one-line instruction on screen so a new player knows to click
  // differences and sweep the lantern for secrets.
  if (!state.shotMode && state.mode === 'play' && state.sceneIndex === 0 &&
      state.hunt && state.hunt.foundIds.size === 0 && state.hunt.elapsed < 25) {
    state.message = 'Click anything that differs between the twins — sweep the lantern to reveal secrets';
    messageTimer = nowMs + 400;
  }

  if (state.message && nowMs > messageTimer && !state.shotMode) state.message = '';

  render(nowMs);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
announce('Lantern Twins. Press Enter to begin.');
requestAnimationFrame(frame);

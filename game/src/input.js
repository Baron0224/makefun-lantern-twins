// input.js — mouse and keyboard. The mouse carries the lantern
// (hovering either panel lights the same local spot in both), a
// click marks a difference, and the keyboard mirrors everything:
// arrows or WASD carry the lantern, Space marks at its centre,
// H spends a hint, P pauses, digits jump scenes on the map.

import { PANEL_W, PANEL_H, PANEL_Y, LEFT_PANEL_X, RIGHT_PANEL_X, STAGE_W, STAGE_H } from './state.js';

export function stagePointFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / STAGE_W, rect.height / STAGE_H);
  const offsetX = (rect.width - STAGE_W * scale) / 2;
  const offsetY = (rect.height - STAGE_H * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

export function panelLocalFromStage(point) {
  const y = point.y - PANEL_Y;
  if (y < 0 || y > PANEL_H) return null;
  if (point.x >= LEFT_PANEL_X && point.x <= LEFT_PANEL_X + PANEL_W) {
    return { side: 0, x: point.x - LEFT_PANEL_X, y };
  }
  if (point.x >= RIGHT_PANEL_X && point.x <= RIGHT_PANEL_X + PANEL_W) {
    return { side: 1, x: point.x - RIGHT_PANEL_X, y };
  }
  return null;
}

export function attachInput(canvas, handlers) {
  const keysDown = new Set();

  canvas.addEventListener('pointermove', (event) => {
    const local = panelLocalFromStage(stagePointFromEvent(canvas, event));
    if (local) handlers.onLanternMove(local.x, local.y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    handlers.onAnyGesture();
    const point = stagePointFromEvent(canvas, event);
    const local = panelLocalFromStage(point);
    if (local) handlers.onMark(local.x, local.y, point);
    else handlers.onStageClick(point);
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    handlers.onAnyGesture();
    const key = event.key.toLowerCase();
    keysDown.add(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === ' ' || key === 'enter') handlers.onConfirm();
    else if (key === 'h') handlers.onHint();
    else if (key === 'l' && handlers.onLoupeToggle) handlers.onLoupeToggle();
    else if (key === 'p') handlers.onPauseToggle();
    else if (key === 'escape') handlers.onBack();
    else if (/^[1-9]$/.test(key)) handlers.onSceneJump(Number(key) - 1);
    else if (key === '0') handlers.onSceneJump(9);
  });

  window.addEventListener('keyup', (event) => {
    keysDown.delete(event.key.toLowerCase());
  });

  window.addEventListener('blur', () => keysDown.clear());

  return { keysDown };
}

export function keyboardLanternVelocity(keysDown) {
  let vx = 0;
  let vy = 0;
  if (keysDown.has('arrowleft') || keysDown.has('a')) vx -= 1;
  if (keysDown.has('arrowright') || keysDown.has('d')) vx += 1;
  if (keysDown.has('arrowup') || keysDown.has('w')) vy -= 1;
  if (keysDown.has('arrowdown') || keysDown.has('s')) vy += 1;
  const length = Math.hypot(vx, vy);
  if (length === 0) return { vx: 0, vy: 0 };
  const speed = 330; // panel pixels per second
  return { vx: (vx / length) * speed, vy: (vy / length) * speed };
}

// shots.js — deterministic screenshot setups. A ?shot= query puts
// the game into a fixed, photogenic state with the clock frozen, so
// the maker's screenshots are stable renders of real gameplay:
//   cover  night market mid-hunt, lantern revealing the roof cat
//   map    the twelve-scene map with stars lit

import { startScene, SCENE_META } from './state.js';
import { SCENE_DIFFS } from './differences.js';

export function requestedShot() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function applyShotSetup(state, shot, nowMs) {
  state.shotMode = true;
  if (shot === 'cover') return setupCover(state, nowMs);
  if (shot === 'map') return setupMap(state);
  if (shot === 'win') return setupWin(state, nowMs);
  if (shot === 'hard') return setupHard(state, nowMs);
  state.shotMode = false;
  return null;
}

function setupCover(state, nowMs) {
  startScene(state, 0);
  const hunt = state.hunt;
  const found = ['nm-awning', 'nm-sign', 'nm-window', 'nm-umbrella'];
  for (const id of found) {
    hunt.foundIds.add(id);
    hunt.foundAtMs.set(id, nowMs - 3000); // rings settled
  }
  hunt.score = 1250;
  hunt.streak = 4;
  hunt.bestStreak = 4;
  hunt.mistakes = 1;
  hunt.hintsLeft = 2;
  hunt.timeLeft = hunt.timeTotal * 0.58;
  state.message = 'Found: The paper umbrella has shifted';
  const cat = SCENE_DIFFS[0].find((d) => d.id === 'nm-cat');
  return { x: cat.x, y: cat.y };
}

function setupMap(state) {
  state.mode = 'map';
  state.unlockedThrough = 5;
  state.starsByScene = [3, 3, 2, 3, 2, 1, 0, 0, 0, 0, 0, 0];
  return null;
}

function setupWin(state, nowMs) {
  startScene(state, 2);
  const hunt = state.hunt;
  for (const diff of SCENE_DIFFS[2]) {
    hunt.foundIds.add(diff.id);
    hunt.foundAtMs.set(diff.id, nowMs - 3000);
  }
  hunt.timeLeft = hunt.timeTotal * 0.31;
  hunt.mistakes = 3;
  hunt.hintsLeft = 1;
  hunt.bestStreak = 5;
  hunt.streak = 5;
  hunt.score = 800 + Math.round(hunt.timeLeft) * 10;
  hunt.starsEarned = 2;
  state.starsByScene[2] = 2;
  state.unlockedThrough = 3;
  state.mode = 'win';
  return null;
}

function setupHard(state, nowMs) {
  startScene(state, 11);
  const hunt = state.hunt;
  const found = ['so-telescope', 'so-sign', 'so-dome-window', 'so-moon', 'so-scarf', 'so-lanterns', 'so-books'];
  for (const id of found) {
    hunt.foundIds.add(id);
    hunt.foundAtMs.set(id, nowMs - 3000);
  }
  hunt.score = 2100;
  hunt.streak = 3;
  hunt.bestStreak = 6;
  hunt.mistakes = 2;
  hunt.hintsLeft = 1;
  hunt.timeLeft = 24;
  state.message = 'Found: The great telescope aims elsewhere';
  const constellation = SCENE_DIFFS[11].find((d) => d.id === 'so-constellation');
  hunt.hintFlare = { x: constellation.x + 14, y: constellation.y - 10, startedAt: nowMs - 650 };
  const comet = SCENE_DIFFS[11].find((d) => d.id === 'so-comet');
  return { x: comet.x + 26, y: comet.y + 30 };
}

export const SHOT_SCENES = SCENE_META.map((meta) => meta.title);

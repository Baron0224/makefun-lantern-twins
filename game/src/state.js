// state.js — game state, scene progression, scoring and star ratings.
// One job: hold everything about "where the hunt stands" and change it
// only through the functions below. Rendering and input live elsewhere.

import { SCENE_DIFFS, hitTestDifference, countRemaining } from './differences.js';

export const STAGE_W = 1280;
export const STAGE_H = 720;

export const PANEL_W = 590;
export const PANEL_H = 520;
export const PANEL_Y = 118;
export const LEFT_PANEL_X = 28;
export const RIGHT_PANEL_X = 662;

export const TIERS = [
  { name: 'Gentle Glow', seconds: 150, hitScale: 1.15 },
  { name: 'Deeper Dusk', seconds: 130, hitScale: 1.0 },
  { name: 'Midnight Hunt', seconds: 115, hitScale: 0.85 },
];

export const SCENE_META = [
  { id: 'night-market', title: 'Night Market', tier: 0 },
  { id: 'harbor-dawn', title: 'Harbor Dawn', tier: 0 },
  { id: 'tea-house', title: 'Tea House', tier: 0 },
  { id: 'festival-street', title: 'Festival Street', tier: 0 },
  { id: 'bamboo-grove', title: 'Bamboo Grove', tier: 1 },
  { id: 'train-platform', title: 'Train Platform', tier: 1 },
  { id: 'rooftop-garden', title: 'Rooftop Garden', tier: 1 },
  { id: 'snow-shrine', title: 'Snow Shrine', tier: 1 },
  { id: 'desert-caravan', title: 'Desert Caravan', tier: 2 },
  { id: 'lighthouse-cove', title: 'Lighthouse Cove', tier: 2 },
  { id: 'autumn-temple', title: 'Autumn Temple', tier: 2 },
  { id: 'star-observatory', title: 'Star Observatory', tier: 2 },
];

export const HINTS_PER_SCENE = 3;
export const WRONG_CLICK_PENALTY_SECONDS = 5;

// Three ways to hunt. Story is the twelve-scene campaign; Blitz is
// a short fuse that every find feeds; Zen never burns out and lets
// hints be bought with score instead of rationed.
export const PLAY_MODES = [
  { id: 'story', name: 'Story Hunt', tagline: 'Twelve scenes, stars to light' },
  { id: 'blitz', name: 'Lantern Blitz', tagline: '75 seconds, +5s per find' },
  { id: 'zen', name: 'Zen Sweep', tagline: 'No clock, hints cost score' },
];

export const BLITZ_START_SECONDS = 75;
export const BLITZ_FIND_BONUS_SECONDS = 5;
export const BLITZ_WRONG_PENALTY_SECONDS = 3;
export const ZEN_HINT_COST_POINTS = 150;

export function playModeName(state) {
  const mode = PLAY_MODES.find((m) => m.id === state.playMode);
  return mode ? mode.name : 'Story Hunt';
}

export function createGameState() {
  return {
    mode: 'title', // title | map | play | paused | win | lose
    playMode: 'story', // story | blitz | zen
    sceneIndex: 0,
    unlockedThrough: 0,
    starsByScene: SCENE_META.map(() => 0),
    bestScoreByScene: SCENE_META.map(() => 0),
    hunt: null, // the live per-scene hunt, built by startScene
    shotMode: false, // screenshot setups freeze the clock
    message: '',
    messageUntil: 0,
  };
}

export function startScene(state, sceneIndex) {
  const meta = SCENE_META[sceneIndex];
  const tier = TIERS[meta.tier];
  state.sceneIndex = sceneIndex;
  state.mode = 'play';
  const blitz = state.playMode === 'blitz';
  const zen = state.playMode === 'zen';
  const seconds = blitz ? BLITZ_START_SECONDS : tier.seconds;
  state.hunt = {
    sceneIndex,
    foundIds: new Set(),
    foundAtMs: new Map(), // diff id -> when found, drives ring animation
    timeLeft: zen ? 0 : seconds, // zen counts up from zero instead
    timeTotal: seconds,
    elapsed: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: zen ? Infinity : HINTS_PER_SCENE,
    hintFlare: null, // {x, y, startedAt} while a hint pulse is showing
    particles: [],
    popups: [], // {x, y, text, bornAt} floating score labels
    wrongMarks: [], // {x, y, startedAt} red crosses from bad clicks
    shakeUntil: 0,
    finishedAt: 0,
  };
  return state.hunt;
}

export function remainingCount(state) {
  if (!state.hunt) return 0;
  return countRemaining(SCENE_DIFFS[state.sceneIndex], state.hunt.foundIds);
}

export function streakMultiplier(streak) {
  return Math.min(4, 1 + Math.floor(streak / 2));
}

export function markAttempt(state, x, y, glowAt, nowMs) {
  const hunt = state.hunt;
  if (!hunt || state.mode !== 'play') return { result: 'miss' };
  const diffs = SCENE_DIFFS[state.sceneIndex];
  const hit = hitTestDifference(diffs, x, y, hunt.foundIds, glowAt, TIERS[SCENE_META[state.sceneIndex].tier].hitScale);
  if (hit && hunt.foundIds.has(hit.id)) {
    return { result: 'already', diff: hit };
  }
  if (hit) {
    hunt.foundIds.add(hit.id);
    hunt.foundAtMs.set(hit.id, nowMs);
    hunt.streak += 1;
    hunt.bestStreak = Math.max(hunt.bestStreak, hunt.streak);
    const points = 100 * streakMultiplier(hunt.streak - 1);
    hunt.score += points;
    spawnFindParticles(hunt, hit.x, hit.y, nowMs);
    hunt.popups.push({ x: hit.x, y: hit.y - 26, text: `+${points}`, bornAt: nowMs });
    if (state.playMode === 'blitz') {
      hunt.timeLeft = Math.min(99, hunt.timeLeft + BLITZ_FIND_BONUS_SECONDS);
      hunt.popups.push({ x: hit.x, y: hit.y + 30, text: '+5s', bornAt: nowMs });
    }
    if (remainingCount(state) === 0) finishScene(state, true, nowMs);
    return { result: 'found', diff: hit, points };
  }
  hunt.mistakes += 1;
  hunt.streak = 0;
  if (state.playMode === 'blitz') {
    hunt.timeLeft = Math.max(0, hunt.timeLeft - BLITZ_WRONG_PENALTY_SECONDS);
  } else if (state.playMode !== 'zen') {
    hunt.timeLeft = Math.max(0, hunt.timeLeft - WRONG_CLICK_PENALTY_SECONDS);
  }
  hunt.wrongMarks.push({ x, y, startedAt: nowMs });
  hunt.shakeUntil = nowMs + 220;
  if (state.playMode !== 'zen' && hunt.timeLeft <= 0) finishScene(state, false, nowMs);
  return { result: 'miss' };
}

export function useHint(state, nowMs, randomFn) {
  const hunt = state.hunt;
  if (!hunt || state.mode !== 'play' || hunt.hintsLeft <= 0) return null;
  const unfound = SCENE_DIFFS[state.sceneIndex].filter((d) => !hunt.foundIds.has(d.id));
  if (unfound.length === 0) return null;
  const pick = unfound[Math.floor(randomFn() * unfound.length)];
  if (state.playMode === 'zen') {
    hunt.score = Math.max(0, hunt.score - ZEN_HINT_COST_POINTS);
    hunt.popups.push({ x: pick.x, y: pick.y - 30, text: `-${ZEN_HINT_COST_POINTS}`, bornAt: nowMs });
  } else {
    hunt.hintsLeft -= 1;
  }
  hunt.hintFlare = {
    x: pick.x + (randomFn() * 56 - 28),
    y: pick.y + (randomFn() * 56 - 28),
    startedAt: nowMs,
  };
  return hunt.hintFlare;
}

export function tickHunt(state, dtSeconds, nowMs) {
  const hunt = state.hunt;
  if (!hunt || state.mode !== 'play' || state.shotMode) return null;
  hunt.elapsed += dtSeconds;
  if (state.playMode === 'zen') return null; // the zen lantern never burns out
  hunt.timeLeft -= dtSeconds;
  if (hunt.timeLeft <= 0) {
    hunt.timeLeft = 0;
    finishScene(state, false, nowMs);
    return 'timeout';
  }
  return null;
}

export function starsForHunt(hunt, playMode = 'story') {
  if (playMode === 'zen') {
    if (hunt.mistakes <= 1) return 3;
    if (hunt.mistakes <= 4) return 2;
    return 1;
  }
  const fractionLeft = hunt.timeLeft / hunt.timeTotal;
  if (fractionLeft >= 0.45 && hunt.mistakes <= 2) return 3;
  if (fractionLeft >= 0.2) return 2;
  return 1;
}

export function finishScene(state, won, nowMs) {
  const hunt = state.hunt;
  hunt.finishedAt = nowMs;
  if (won) {
    hunt.score += Math.round(hunt.timeLeft) * 10;
    const stars = starsForHunt(hunt, state.playMode);
    hunt.starsEarned = stars;
    state.starsByScene[state.sceneIndex] = Math.max(state.starsByScene[state.sceneIndex], stars);
    state.bestScoreByScene[state.sceneIndex] = Math.max(state.bestScoreByScene[state.sceneIndex], hunt.score);
    state.unlockedThrough = Math.max(state.unlockedThrough, Math.min(SCENE_META.length - 1, state.sceneIndex + 1));
    state.mode = 'win';
  } else {
    hunt.starsEarned = 0;
    state.mode = 'lose';
  }
}

export function spawnFindParticles(hunt, x, y, nowMs) {
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.13;
    const speed = 46 + (i % 5) * 17;
    hunt.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 26,
      bornAt: nowMs,
      life: 620 + (i % 4) * 90,
    });
  }
}

export function totalStars(state) {
  return state.starsByScene.reduce((sum, n) => sum + n, 0);
}

export function projectedTimeBonus(hunt) {
  return Math.round(hunt.timeLeft) * 10;
}

export function isSceneComplete(state) {
  return state.hunt !== null && remainingCount(state) === 0;
}

// differences.js — every hidden difference in the twelve scenes:
// where it sits, its kind (missing, color, count, moved, lantern,
// sign, light, pattern), and how its prop is painted in the left
// (original) and right (twin) panels. Hit-test helpers are pure.

export function hitTestDifference(diffs, x, y, foundIds, glowAt, hitScale = 1) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of diffs) {
    const dx = x - diff.x;
    const dy = y - diff.y;
    const distance = Math.hypot(dx, dy);
    if (distance > diff.r * hitScale) continue;
    if (diff.kind === 'lantern' && !foundIds.has(diff.id) && glowAt < 0.3) continue;
    if (distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

export function countRemaining(diffs, foundIds) {
  let left = 0;
  for (const diff of diffs) if (!foundIds.has(diff.id)) left += 1;
  return left;
}

export function differencesOfKind(diffs, kind) {
  return diffs.filter((d) => d.kind === kind);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCat(ctx, x, y, s, fur, collar) {
  ctx.fillStyle = fur;
  ellipse(ctx, x, y, 16 * s, 12 * s); // body
  ellipse(ctx, x + 10 * s, y - 12 * s, 9 * s, 8 * s); // head
  ctx.beginPath(); // ears
  ctx.moveTo(x + 3 * s, y - 18 * s); ctx.lineTo(x + 5 * s, y - 26 * s); ctx.lineTo(x + 9 * s, y - 19 * s);
  ctx.moveTo(x + 13 * s, y - 19 * s); ctx.lineTo(x + 17 * s, y - 26 * s); ctx.lineTo(x + 19 * s, y - 18 * s);
  ctx.fill();
  ctx.strokeStyle = fur; ctx.lineWidth = 4 * s; ctx.lineCap = 'round'; // tail
  ctx.beginPath(); ctx.moveTo(x - 14 * s, y + 4 * s); ctx.quadraticCurveTo(x - 26 * s, y - 2 * s, x - 22 * s, y - 14 * s); ctx.stroke();
  ctx.fillStyle = collar; // collar with bell
  ctx.fillRect(x + 3 * s, y - 6 * s, 14 * s, 3 * s);
  ctx.fillStyle = '#ffd76a'; ellipse(ctx, x + 10 * s, y - 2 * s, 2.4 * s, 2.4 * s);
  ctx.fillStyle = '#20242e'; // eyes
  ellipse(ctx, x + 7 * s, y - 13 * s, 1.3 * s, 1.8 * s);
  ellipse(ctx, x + 13 * s, y - 13 * s, 1.3 * s, 1.8 * s);
}

function drawSign(ctx, x, y, w, h, text, board, ink) {
  ctx.fillStyle = board;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `bold ${Math.round(h * 0.52)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

function drawWindow(ctx, x, y, w, h, lit, frame) {
  ctx.fillStyle = frame;
  ctx.fillRect(x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6);
  ctx.fillStyle = lit ? '#ffd98a' : '#2c3550';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = frame; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2);
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, w * 1.5);
    glow.addColorStop(0, 'rgba(255,205,110,0.35)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - w * 1.5, y - w * 1.5, w * 3, w * 3);
  }
}

function drawPaperLantern(ctx, x, y, r, hue) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ctx.fillStyle = hue;
  ellipse(ctx, x, y, r, r * 0.82);
  ctx.strokeStyle = 'rgba(120,40,20,0.55)'; ctx.lineWidth = 1.4;
  for (const t of [-0.55, 0, 0.55]) {
    ctx.beginPath(); ctx.ellipse(x, y, r * Math.abs(t) + 1.5, r * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#7a3b1e';
  ctx.fillRect(x - r * 0.3, y - r * 0.95, r * 0.6, 3);
  ctx.fillRect(x - r * 0.3, y + r * 0.82, r * 0.6, 3);
}

function drawAwningStall(ctx, x, y, w, stripeA, stripeB, counter) {
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.beginPath();
    const x0 = x - w / 2 + (w / stripes) * i;
    ctx.moveTo(x0, y);
    ctx.lineTo(x0 + w / stripes, y);
    ctx.lineTo(x0 + w / stripes - 6, y + 22);
    ctx.lineTo(x0 - 6, y + 22);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = counter;
  ctx.fillRect(x - w / 2 + 8, y + 58, w - 16, 34);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - w / 2 + 8, y + 58, w - 16, 6);
}

function drawFigure(ctx, x, y, s, coat, hat, skin = '#f2c79b') {
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y + 26 * s);
  ctx.quadraticCurveTo(x - 12 * s, y - 4 * s, x - 6 * s, y - 10 * s);
  ctx.lineTo(x + 6 * s, y - 10 * s);
  ctx.quadraticCurveTo(x + 12 * s, y - 4 * s, x + 11 * s, y + 26 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = skin;
  ellipse(ctx, x, y - 18 * s, 8 * s, 8.5 * s);
  if (hat) {
    ctx.fillStyle = hat;
    ellipse(ctx, x, y - 24 * s, 11 * s, 3.2 * s);
    ctx.fillRect(x - 6 * s, y - 31 * s, 12 * s, 7 * s);
  }
  ctx.fillStyle = '#20242e';
  ellipse(ctx, x - 3 * s, y - 18 * s, 1.1 * s, 1.5 * s);
  ellipse(ctx, x + 3 * s, y - 18 * s, 1.1 * s, 1.5 * s);
}

function drawGull(ctx, x, y, s, tint) {
  ctx.strokeStyle = tint; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y);
  ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y - 1 * s);
  ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y);
  ctx.stroke();
  ctx.fillStyle = tint;
  ellipse(ctx, x, y + 1 * s, 5 * s, 2.6 * s);
}

const nightMarketDiffs = [
  {
    id: 'nm-cat', x: 424, y: 150, r: 34, kind: 'lantern',
    label: 'A cat appears on the roof only inside the lantern light',
    drawLeft(ctx) { /* empty roof tiles */ },
    drawRight(ctx, glow) {
      ctx.save(); ctx.globalAlpha = glow;
      drawCat(ctx, 424, 150, 1.05, '#e8e3d8', '#c33d54');
      ctx.restore();
    },
  },
  {
    id: 'nm-awning', x: 148, y: 214, r: 40, kind: 'color',
    label: 'The left stall awning changes from red to teal',
    drawLeft(ctx) { drawAwningStall(ctx, 148, 196, 150, '#c33d3d', '#f3e2c7', '#6b4632'); },
    drawRight(ctx) { drawAwningStall(ctx, 148, 196, 150, '#2e8b8b', '#f3e2c7', '#6b4632'); },
  },
  {
    id: 'nm-lantern-string', x: 300, y: 88, r: 30, kind: 'count',
    label: 'One lantern is missing from the string',
    drawLeft(ctx) {
      for (const [lx, ly] of [[252, 80], [300, 88], [348, 80]]) drawPaperLantern(ctx, lx, ly, 13, '#ffb347');
    },
    drawRight(ctx) {
      for (const [lx, ly] of [[252, 80], [348, 80]]) drawPaperLantern(ctx, lx, ly, 13, '#ffb347');
    },
  },
  {
    id: 'nm-sign', x: 96, y: 306, r: 34, kind: 'sign',
    label: 'The soup sign now reads SOAP',
    drawLeft(ctx) { drawSign(ctx, 96, 306, 92, 34, 'SOUP', '#7a4a2b', '#ffe9b8'); },
    drawRight(ctx) { drawSign(ctx, 96, 306, 92, 34, 'SOAP', '#7a4a2b', '#ffe9b8'); },
  },
  {
    id: 'nm-window', x: 504, y: 118, r: 30, kind: 'light',
    label: 'The upstairs window light is out',
    drawLeft(ctx) { drawWindow(ctx, 504, 118, 34, 44, true, '#3a2c22'); },
    drawRight(ctx) { drawWindow(ctx, 504, 118, 34, 44, false, '#3a2c22'); },
  },
  {
    id: 'nm-steamers', x: 232, y: 366, r: 32, kind: 'count',
    label: 'The dumpling steamer stack is one basket taller',
    drawLeft(ctx) { drawSteamerStack(ctx, 232, 386, 3); },
    drawRight(ctx) { drawSteamerStack(ctx, 232, 386, 4); },
  },
  {
    id: 'nm-umbrella', x: 464, y: 337, r: 42, kind: 'moved',
    label: 'The paper umbrella has shifted',
    drawLeft(ctx) { drawPaperUmbrella(ctx, 482, 330, '#d94f6a'); },
    drawRight(ctx) { drawPaperUmbrella(ctx, 446, 344, '#d94f6a'); },
  },
  {
    id: 'nm-hat', x: 342, y: 404, r: 32, kind: 'color',
    label: 'The shopper hat turns from gold to violet',
    drawLeft(ctx) { drawFigure(ctx, 342, 404, 1.15, '#4a6fa5', '#e3a72f'); },
    drawRight(ctx) { drawFigure(ctx, 342, 404, 1.15, '#4a6fa5', '#7b4fa6'); },
  },
  {
    id: 'nm-banner', x: 64, y: 138, r: 30, kind: 'pattern',
    label: 'The hanging banner gains a stripe',
    drawLeft(ctx) { drawBanner(ctx, 64, 138, 4, '#c33d3d'); },
    drawRight(ctx) { drawBanner(ctx, 64, 138, 5, '#c33d3d'); },
  },
];

function drawSteamerStack(ctx, x, baseY, baskets) {
  for (let i = 0; i < baskets; i++) {
    const y = baseY - i * 13;
    ctx.fillStyle = i % 2 ? '#c9a06a' : '#b98d52';
    roundRect(ctx, x - 26, y - 12, 52, 12, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,25,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  const top = baseY - baskets * 13;
  ctx.fillStyle = '#a87c42'; ellipse(ctx, x, top, 27, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 8, top - 8); ctx.quadraticCurveTo(x - 14, top - 20, x - 6, top - 30);
  ctx.moveTo(x + 8, top - 8); ctx.quadraticCurveTo(x + 2, top - 20, x + 10, top - 30);
  ctx.stroke();
}

function drawPaperUmbrella(ctx, x, y, tint) {
  ctx.strokeStyle = '#5a3d26'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + 8, y + 56); ctx.stroke();
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(x - 46, y + 10);
  ctx.quadraticCurveTo(x, y - 34, x + 46, y + 10);
  ctx.quadraticCurveTo(x + 23, y + 2, x, y + 10);
  ctx.quadraticCurveTo(x - 23, y + 2, x - 46, y + 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,40,0.4)'; ctx.lineWidth = 1.6;
  for (const t of [-30, -15, 0, 15, 30]) { ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x + t, y + 9); ctx.stroke(); }
}

function drawBanner(ctx, x, y, stripes, tint) {
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(x - 14, y - 44, 28, 88);
  ctx.fillStyle = tint;
  for (let i = 0; i < stripes; i++) ctx.fillRect(x - 14, y - 44 + i * (88 / stripes), 28, 88 / stripes / 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x - 14, y - 44, 28, 88);
}

const harborDiffs = [
  {
    id: 'hb-seal', x: 178, y: 402, r: 34, kind: 'lantern',
    label: 'A seal surfaces on the right only inside the lantern light',
    drawLeft(ctx) { drawRipple(ctx, 178, 410, 0.5); },
    drawRight(ctx, glow) {
      drawRipple(ctx, 178, 410, 0.5 + glow * 0.5);
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#5d6b7a';
      ellipse(ctx, 178, 400, 15, 11);
      ellipse(ctx, 190, 392, 8, 7);
      ctx.fillStyle = '#20242e';
      ellipse(ctx, 193, 391, 1.4, 1.4);
      ellipse(ctx, 197, 394, 1.2, 1.2);
      ctx.strokeStyle = '#3d4754'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(196, 396); ctx.lineTo(204, 398); ctx.moveTo(196, 398); ctx.lineTo(203, 402); ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'hb-gulls', x: 122, y: 82, r: 32, kind: 'count',
    label: 'One gull is missing from the dawn sky',
    drawLeft(ctx) { drawGull(ctx, 96, 70, 1, '#e8ecf2'); drawGull(ctx, 122, 82, 1.15, '#e8ecf2'); drawGull(ctx, 150, 68, 0.9, '#e8ecf2'); },
    drawRight(ctx) { drawGull(ctx, 96, 70, 1, '#e8ecf2'); drawGull(ctx, 150, 68, 0.9, '#e8ecf2'); },
  },
  {
    id: 'hb-sail', x: 402, y: 258, r: 40, kind: 'color',
    label: 'The sail turns from cream to coral',
    drawLeft(ctx) { drawSailboat(ctx, 402, 300, '#f3e2c7'); },
    drawRight(ctx) { drawSailboat(ctx, 402, 300, '#e2705f'); },
  },
  {
    id: 'hb-lighthouse-stripes', x: 522, y: 152, r: 32, kind: 'pattern',
    label: 'The lighthouse gains a stripe',
    drawLeft(ctx) { drawLighthouseTower(ctx, 522, 240, 3); },
    drawRight(ctx) { drawLighthouseTower(ctx, 522, 240, 4); },
  },
  {
    id: 'hb-window', x: 72, y: 204, r: 30, kind: 'light',
    label: 'The harbor office window is dark',
    drawLeft(ctx) { drawWindow(ctx, 72, 204, 30, 38, true, '#4a3a2e'); },
    drawRight(ctx) { drawWindow(ctx, 72, 204, 30, 38, false, '#4a3a2e'); },
  },
  {
    id: 'hb-buoy', x: 320, y: 439, r: 38, kind: 'moved',
    label: 'The buoy has drifted',
    drawLeft(ctx) { drawBuoy(ctx, 302, 432); },
    drawRight(ctx) { drawBuoy(ctx, 338, 446); },
  },
  {
    id: 'hb-crates', x: 452, y: 424, r: 34, kind: 'count',
    label: 'An extra crate sits on the dock',
    drawLeft(ctx) { drawCrate(ctx, 438, 438); drawCrate(ctx, 466, 438); },
    drawRight(ctx) { drawCrate(ctx, 438, 438); drawCrate(ctx, 466, 438); drawCrate(ctx, 452, 412); },
  },
  {
    id: 'hb-sign', x: 202, y: 182, r: 32, kind: 'sign',
    label: 'The pier sign number changed',
    drawLeft(ctx) { drawSign(ctx, 202, 182, 96, 32, 'PIER 9', '#33506b', '#eaf3ff'); },
    drawRight(ctx) { drawSign(ctx, 202, 182, 96, 32, 'PIER 6', '#33506b', '#eaf3ff'); },
  },
];

function drawRipple(ctx, x, y, alpha) {
  ctx.strokeStyle = `rgba(220,238,255,${alpha})`; ctx.lineWidth = 2;
  for (const r of [16, 28, 42]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawSailboat(ctx, x, y, sailTint) {
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 74); ctx.stroke();
  ctx.fillStyle = sailTint;
  ctx.beginPath(); ctx.moveTo(x + 4, y - 70); ctx.lineTo(x + 4, y - 8); ctx.lineTo(x + 44, y - 8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 4, y - 62); ctx.lineTo(x - 4, y - 8); ctx.lineTo(x - 32, y - 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath(); ctx.moveTo(x - 48, y); ctx.lineTo(x + 48, y); ctx.lineTo(x + 34, y + 16); ctx.lineTo(x - 34, y + 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c33d3d';
  ctx.beginPath(); ctx.moveTo(x, y - 74); ctx.lineTo(x + 16, y - 68); ctx.lineTo(x, y - 62); ctx.closePath(); ctx.fill();
}

function drawLighthouseTower(ctx, x, baseY, stripes) {
  ctx.fillStyle = '#e8e3d8';
  ctx.beginPath(); ctx.moveTo(x - 20, baseY); ctx.lineTo(x - 13, baseY - 96); ctx.lineTo(x + 13, baseY - 96); ctx.lineTo(x + 20, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c33d3d';
  for (let i = 0; i < stripes; i++) ctx.fillRect(x - 19 + i * 0.8, baseY - 88 + (96 / stripes) * i, 38 - i * 1.6, 10);
  ctx.fillStyle = '#2c3550'; ctx.fillRect(x - 12, baseY - 112, 24, 16);
  ctx.fillStyle = '#ffd98a'; ellipse(ctx, x, baseY - 104, 6, 6);
  ctx.fillStyle = '#20242e';
  ctx.beginPath(); ctx.moveTo(x - 16, baseY - 112); ctx.lineTo(x, baseY - 126); ctx.lineTo(x + 16, baseY - 112); ctx.closePath(); ctx.fill();
}

function drawBuoy(ctx, x, y) {
  ctx.fillStyle = '#d94f4f';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 8); ctx.lineTo(x, y - 16); ctx.lineTo(x + 14, y + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(x - 10, y - 2, 20, 5);
  drawRipple(ctx, x, y + 10, 0.6);
}

function drawCrate(ctx, x, y) {
  ctx.fillStyle = '#a87c42';
  ctx.fillRect(x - 14, y - 14, 28, 28);
  ctx.strokeStyle = '#7a5626'; ctx.lineWidth = 2.4;
  ctx.strokeRect(x - 14, y - 14, 28, 28);
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
  ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
  ctx.stroke();
}

const teaHouseDiffs = [
  {
    id: 'th-steam-rabbit', x: 302, y: 238, r: 34, kind: 'lantern',
    label: 'The teapot steam forms a rabbit only inside the lantern light',
    drawLeft(ctx) { drawSteamCurl(ctx, 302, 250, 0.5); },
    drawRight(ctx, glow) {
      drawSteamCurl(ctx, 302, 250, 0.5);
      ctx.save(); ctx.globalAlpha = glow * 0.9;
      ctx.fillStyle = '#ffffff';
      ellipse(ctx, 302, 232, 13, 10);
      ellipse(ctx, 297, 212, 4, 12);
      ellipse(ctx, 308, 212, 4, 12);
      ctx.fillStyle = '#20242e';
      ellipse(ctx, 298, 231, 1.4, 1.4);
      ellipse(ctx, 307, 231, 1.4, 1.4);
      ctx.restore();
    },
  },
  {
    id: 'th-cups', x: 202, y: 342, r: 30, kind: 'count',
    label: 'A teacup is missing from the table',
    drawLeft(ctx) { drawCup(ctx, 182, 342); drawCup(ctx, 202, 342); drawCup(ctx, 222, 342); },
    drawRight(ctx) { drawCup(ctx, 182, 342); drawCup(ctx, 222, 342); },
  },
  {
    id: 'th-scroll', x: 472, y: 142, r: 36, kind: 'pattern',
    label: 'The hanging scroll painting changed',
    drawLeft(ctx) { drawScroll(ctx, 472, 142, 'mountain'); },
    drawRight(ctx) { drawScroll(ctx, 472, 142, 'wave'); },
  },
  {
    id: 'th-cushion', x: 122, y: 422, r: 34, kind: 'color',
    label: 'The floor cushion changed colour',
    drawLeft(ctx) { drawCushion(ctx, 122, 422, '#7a9e5f'); },
    drawRight(ctx) { drawCushion(ctx, 122, 422, '#b5533c'); },
  },
  {
    id: 'th-window', x: 82, y: 122, r: 32, kind: 'light',
    label: 'The paper window no longer glows',
    drawLeft(ctx) { drawWindow(ctx, 82, 122, 40, 52, true, '#5a3d26'); },
    drawRight(ctx) { drawWindow(ctx, 82, 122, 40, 52, false, '#5a3d26'); },
  },
  {
    id: 'th-bonsai', x: 484, y: 368, r: 38, kind: 'moved',
    label: 'The bonsai has been moved',
    drawLeft(ctx) { drawBonsai(ctx, 502, 362); },
    drawRight(ctx) { drawBonsai(ctx, 466, 374); },
  },
  {
    id: 'th-lanterns', x: 352, y: 72, r: 30, kind: 'count',
    label: 'An extra lantern hangs from the beam',
    drawLeft(ctx) { drawPaperLantern(ctx, 322, 72, 12, '#ffb347'); drawPaperLantern(ctx, 382, 72, 12, '#ff8fa3'); },
    drawRight(ctx) { drawPaperLantern(ctx, 322, 72, 12, '#ffb347'); drawPaperLantern(ctx, 352, 72, 12, '#9fd8c9'); drawPaperLantern(ctx, 382, 72, 12, '#ff8fa3'); },
  },
  {
    id: 'th-sign', x: 252, y: 112, r: 32, kind: 'sign',
    label: 'The calm sign now reads CLAM',
    drawLeft(ctx) { drawSign(ctx, 252, 112, 92, 32, 'CALM', '#3e5c48', '#eaf6e3'); },
    drawRight(ctx) { drawSign(ctx, 252, 112, 92, 32, 'CLAM', '#3e5c48', '#eaf6e3'); },
  },
];

function drawSteamCurl(ctx, x, y, alpha) {
  ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 10, y - 14, x + 10, y - 22, x, y - 38);
  ctx.stroke();
}

function drawCup(ctx, x, y) {
  ctx.fillStyle = '#e8eef2';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 6); ctx.lineTo(x + 10, y - 6); ctx.lineTo(x + 7, y + 6); ctx.lineTo(x - 7, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a9e5f';
  ellipse(ctx, x, y - 6, 9, 2.4);
}

function drawScroll(ctx, x, y, motif) {
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(x - 26, y - 44, 52, 88);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(x - 30, y - 50, 60, 7);
  ctx.fillRect(x - 30, y + 43, 60, 7);
  ctx.strokeStyle = '#33506b'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  if (motif === 'mountain') {
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 22); ctx.lineTo(x - 6, y - 12); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x + 10, y - 20); ctx.lineTo(x + 20, y + 22);
    ctx.stroke();
    ctx.fillStyle = '#c33d3d'; ellipse(ctx, x + 13, y - 28, 5, 5);
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 16);
    ctx.quadraticCurveTo(x - 10, y - 8, x, y + 10);
    ctx.quadraticCurveTo(x + 8, y - 16, x + 20, y + 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 28);
    ctx.quadraticCurveTo(x - 8, y + 14, x + 4, y + 26);
    ctx.quadraticCurveTo(x + 12, y + 16, x + 20, y + 24);
    ctx.stroke();
  }
}

function drawCushion(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  roundRect(ctx, x - 34, y - 13, 68, 26, 12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, x - 34, y - 13, 68, 9, 6); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, x, y, 4, 3);
}

function drawBonsai(ctx, x, y) {
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 14); ctx.lineTo(x + 20, y + 14); ctx.lineTo(x + 15, y + 26); ctx.lineTo(x - 15, y + 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a3d26'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + 14);
  ctx.quadraticCurveTo(x - 6, y - 2, x + 2, y - 14);
  ctx.stroke();
  ctx.fillStyle = '#4e7d46';
  ellipse(ctx, x - 14, y - 18, 15, 9);
  ellipse(ctx, x + 10, y - 24, 17, 10);
  ellipse(ctx, x - 2, y - 32, 13, 8);
}

const festivalDiffs = [
  {
    id: 'fs-firefly-star', x: 462, y: 102, r: 34, kind: 'lantern',
    label: 'Fireflies form a star on the right only inside the lantern light',
    drawLeft(ctx) { drawFireflies(ctx, 462, 102, 5, 0.35); },
    drawRight(ctx, glow) {
      drawFireflies(ctx, 462, 102, 5, 0.35);
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe98a';
      ctx.shadowColor = '#ffe98a'; ctx.shadowBlur = 12;
      drawStarShape(ctx, 462, 102, 17, 7);
      ctx.restore();
    },
  },
  {
    id: 'fs-flags', x: 152, y: 92, r: 32, kind: 'count',
    label: 'A flag is missing from the bunting',
    drawLeft(ctx) { drawBunting(ctx, 152, 84, 7, -1); },
    drawRight(ctx) { drawBunting(ctx, 152, 84, 7, 3); },
  },
  {
    id: 'fs-drum', x: 282, y: 382, r: 36, kind: 'color',
    label: 'The festival drum changed colour',
    drawLeft(ctx) { drawDrum(ctx, 282, 382, '#c33d3d'); },
    drawRight(ctx) { drawDrum(ctx, 282, 382, '#33506b'); },
  },
  {
    id: 'fs-scarf', x: 382, y: 332, r: 32, kind: 'color',
    label: 'The dancer scarf changed colour',
    drawLeft(ctx) { drawFigure(ctx, 382, 332, 1.1, '#b5533c', null); drawScarf(ctx, 382, 332, '#ffd76a'); },
    drawRight(ctx) { drawFigure(ctx, 382, 332, 1.1, '#b5533c', null); drawScarf(ctx, 382, 332, '#9fd8c9'); },
  },
  {
    id: 'fs-pole', x: 118, y: 300, r: 46, kind: 'moved',
    label: 'The lantern pole has shifted',
    drawLeft(ctx) { drawLanternPole(ctx, 92, 330); },
    drawRight(ctx) { drawLanternPole(ctx, 126, 330); },
  },
  {
    id: 'fs-balloon', x: 522, y: 202, r: 32, kind: 'count',
    label: 'An extra balloon floats by the stall',
    drawLeft(ctx) { drawBalloon(ctx, 506, 196, '#d94f6a'); drawBalloon(ctx, 538, 210, '#4a9e9e'); },
    drawRight(ctx) { drawBalloon(ctx, 506, 196, '#d94f6a'); drawBalloon(ctx, 522, 186, '#ffd76a'); drawBalloon(ctx, 538, 210, '#4a9e9e'); },
  },
  {
    id: 'fs-window', x: 432, y: 152, r: 30, kind: 'light',
    label: 'The shop window light is out',
    drawLeft(ctx) { drawWindow(ctx, 432, 152, 32, 42, true, '#4a3a2e'); },
    drawRight(ctx) { drawWindow(ctx, 432, 152, 32, 42, false, '#4a3a2e'); },
  },
  {
    id: 'fs-sign', x: 182, y: 222, r: 34, kind: 'sign',
    label: 'The fest sign now reads FEAST',
    drawLeft(ctx) { drawSign(ctx, 182, 222, 92, 32, 'FEST', '#8a3b5e', '#ffe9f3'); },
    drawRight(ctx) { drawSign(ctx, 182, 222, 92, 32, 'FEAST', '#8a3b5e', '#ffe9f3'); },
  },
  {
    id: 'fs-bunting-pattern', x: 322, y: 62, r: 30, kind: 'pattern',
    label: 'The bunting colour order changed',
    drawLeft(ctx) { drawBunting(ctx, 322, 56, 6, -1); },
    drawRight(ctx) { drawBunting(ctx, 322, 56, 6, -2); },
  },
];

function drawFireflies(ctx, x, y, n, alpha) {
  ctx.fillStyle = `rgba(255,233,138,${alpha})`;
  const spots = [[-22, -8], [-8, 10], [6, -14], [18, 6], [0, 0], [-16, 16], [24, -16]];
  for (let i = 0; i < n; i++) ellipse(ctx, x + spots[i][0], y + spots[i][1], 2.2, 2.2);
}

function drawStarShape(ctx, x, y, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

function drawBunting(ctx, x, y, flags, skipOrShift) {
  const palette = ['#d94f6a', '#ffd76a', '#4a9e9e', '#7b9e4f', '#e2705f', '#9a7bc8'];
  ctx.strokeStyle = 'rgba(30,26,40,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 70, y - 12);
  ctx.quadraticCurveTo(x, y + 12, x + 70, y - 12);
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    if (i === skipOrShift) continue;
    const t = flags === 1 ? 0.5 : i / (flags - 1);
    const fx = x - 62 + t * 124;
    const fy = y - 10 + Math.sin(t * Math.PI) * 14;
    const colorIndex = skipOrShift === -2 ? (i + 2) % palette.length : i % palette.length;
    ctx.fillStyle = palette[colorIndex];
    ctx.beginPath();
    ctx.moveTo(fx - 8, fy); ctx.lineTo(fx + 8, fy); ctx.lineTo(fx, fy + 16);
    ctx.closePath(); ctx.fill();
  }
}

function drawDrum(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  roundRect(ctx, x - 30, y - 22, 60, 44, 8); ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ellipse(ctx, x, y - 22, 30, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y - 22, 30, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  for (const dx of [-20, 0, 20]) ellipse(ctx, x + dx, y - 12, 3, 3);
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 22); ctx.lineTo(x - 24, y + 38);
  ctx.moveTo(x + 18, y + 22); ctx.lineTo(x + 24, y + 38);
  ctx.stroke();
}

function drawScarf(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  roundRect(ctx, x - 9, y - 12, 18, 7, 3); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 16, y + 10); ctx.lineTo(x + 9, y + 12); ctx.lineTo(x + 2, y - 4);
  ctx.closePath(); ctx.fill();
}

function drawLanternPole(ctx, x, baseY) {
  ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, baseY + 40); ctx.lineTo(x, baseY - 56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, baseY - 56); ctx.lineTo(x + 20, baseY - 48); ctx.stroke();
  drawPaperLantern(ctx, x + 22, baseY - 34, 13, '#ff8fa3');
}

function drawBalloon(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  ellipse(ctx, x, y, 13, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ellipse(ctx, x - 4, y - 5, 4, 6);
  ctx.strokeStyle = 'rgba(30,26,40,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 16);
  ctx.quadraticCurveTo(x + 4, y + 30, x - 2, y + 44);
  ctx.stroke();
}

const bambooDiffs = [
  {
    id: 'bg-frog', x: 142, y: 432, r: 34, kind: 'lantern',
    label: 'A frog sits on the stone on the right only inside the lantern light',
    drawLeft(ctx) { drawMossStone(ctx, 142, 446); },
    drawRight(ctx, glow) {
      drawMossStone(ctx, 142, 446);
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#6fae5e';
      ellipse(ctx, 142, 428, 15, 10);
      ellipse(ctx, 134, 419, 5, 5);
      ellipse(ctx, 150, 419, 5, 5);
      ctx.fillStyle = '#20242e';
      ellipse(ctx, 134, 419, 2, 2.4);
      ellipse(ctx, 150, 419, 2, 2.4);
      ctx.strokeStyle = '#3e6b34'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(142, 430, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'bg-shoots', x: 482, y: 382, r: 32, kind: 'count',
    label: 'A bamboo shoot is missing',
    drawLeft(ctx) { drawShoot(ctx, 462, 404); drawShoot(ctx, 482, 398); drawShoot(ctx, 502, 404); },
    drawRight(ctx) { drawShoot(ctx, 462, 404); drawShoot(ctx, 502, 404); },
  },
  {
    id: 'bg-stone-lantern', x: 302, y: 302, r: 32, kind: 'light',
    label: 'The stone lantern is unlit',
    drawLeft(ctx) { drawStoneLantern(ctx, 302, 330, true); },
    drawRight(ctx) { drawStoneLantern(ctx, 302, 330, false); },
  },
  {
    id: 'bg-stone', x: 220, y: 470, r: 40, kind: 'moved',
    label: 'The stepping stone has shifted',
    drawLeft(ctx) { drawMossStone(ctx, 202, 470); },
    drawRight(ctx) { drawMossStone(ctx, 238, 478); },
  },
  {
    id: 'bg-bird', x: 422, y: 122, r: 30, kind: 'color',
    label: 'The grove bird changed colour',
    drawLeft(ctx) { drawPerchedBird(ctx, 422, 122, '#d94f6a'); },
    drawRight(ctx) { drawPerchedBird(ctx, 422, 122, '#4a9e9e'); },
  },
  {
    id: 'bg-mushrooms', x: 92, y: 472, r: 32, kind: 'count',
    label: 'An extra mushroom cluster sprouted',
    drawLeft(ctx) { drawMushroom(ctx, 82, 484, 1); drawMushroom(ctx, 102, 488, 0.8); },
    drawRight(ctx) { drawMushroom(ctx, 82, 484, 1); drawMushroom(ctx, 92, 478, 0.9); drawMushroom(ctx, 102, 488, 0.8); },
  },
  {
    id: 'bg-nodes', x: 542, y: 202, r: 30, kind: 'pattern',
    label: 'The tall bamboo has an extra node ring',
    drawLeft(ctx) { drawBambooStalk(ctx, 542, 300, 4); },
    drawRight(ctx) { drawBambooStalk(ctx, 542, 300, 5); },
  },
  {
    id: 'bg-sign', x: 262, y: 182, r: 32, kind: 'sign',
    label: 'The path sign now reads BATH',
    drawLeft(ctx) { drawSign(ctx, 262, 182, 84, 30, 'PATH', '#5a4a34', '#f3ead2'); },
    drawRight(ctx) { drawSign(ctx, 262, 182, 84, 30, 'BATH', '#5a4a34', '#f3ead2'); },
  },
  {
    id: 'bg-leaves', x: 352, y: 62, r: 32, kind: 'missing',
    label: 'A leaf cluster is gone from the canopy',
    drawLeft(ctx) { drawLeafCluster(ctx, 352, 62, '#4e7d46'); },
    drawRight(ctx) { /* bare stalk tips */ },
  },
];

function drawMossStone(ctx, x, y) {
  ctx.fillStyle = '#7d8791';
  ellipse(ctx, x, y, 26, 13);
  ctx.fillStyle = '#5f7d4f';
  ellipse(ctx, x - 8, y - 6, 12, 5);
  ellipse(ctx, x + 10, y - 4, 9, 4);
}

function drawShoot(ctx, x, baseY) {
  ctx.fillStyle = '#8fbf6f';
  ctx.beginPath();
  ctx.moveTo(x - 8, baseY);
  ctx.quadraticCurveTo(x, baseY - 30, x + 8, baseY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5f8f47'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 6, baseY - 10); ctx.quadraticCurveTo(x, baseY - 13, x + 6, baseY - 10); ctx.stroke();
}

function drawStoneLantern(ctx, x, baseY, lit) {
  ctx.fillStyle = '#8b95a1';
  ctx.fillRect(x - 6, baseY - 26, 12, 26);
  ctx.fillRect(x - 13, baseY - 44, 26, 18);
  ctx.beginPath();
  ctx.moveTo(x - 18, baseY - 44); ctx.lineTo(x, baseY - 58); ctx.lineTo(x + 18, baseY - 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? '#ffd98a' : '#39424f';
  ctx.fillRect(x - 7, baseY - 40, 14, 10);
  if (lit) {
    const glow = ctx.createRadialGradient(x, baseY - 35, 2, x, baseY - 35, 44);
    glow.addColorStop(0, 'rgba(255,205,110,0.4)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 44, baseY - 79, 88, 88);
  }
}

function drawPerchedBird(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  ellipse(ctx, x, y, 13, 9);
  ellipse(ctx, x + 10, y - 7, 6.5, 6);
  ctx.fillStyle = '#e3a72f';
  ctx.beginPath(); ctx.moveTo(x + 16, y - 7); ctx.lineTo(x + 23, y - 5); ctx.lineTo(x + 16, y - 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#20242e';
  ellipse(ctx, x + 11, y - 8, 1.3, 1.3);
  ctx.strokeStyle = tint; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 11, y + 2); ctx.lineTo(x - 22, y + 10); ctx.stroke();
}

function drawMushroom(ctx, x, y, s) {
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(x - 3 * s, y - 8 * s, 6 * s, 9 * s);
  ctx.fillStyle = '#c3503e';
  ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 10 * s, 6 * s, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f3ead2';
  ellipse(ctx, x - 4 * s, y - 11 * s, 1.8 * s, 1.4 * s);
  ellipse(ctx, x + 3 * s, y - 12 * s, 1.4 * s, 1.1 * s);
}

function drawBambooStalk(ctx, x, baseY, nodes) {
  const top = baseY - 210;
  ctx.fillStyle = '#6fae5e';
  ctx.fillRect(x - 7, top, 14, 210);
  ctx.fillStyle = '#4e7d46';
  for (let i = 1; i <= nodes; i++) {
    const y = top + (210 / (nodes + 1)) * i;
    ctx.fillRect(x - 8, y, 16, 4);
  }
  drawLeafCluster(ctx, x + 4, top + 8, '#4e7d46');
}

function drawLeafCluster(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  for (const [dx, dy, rot] of [[-14, 2, -0.5], [0, -6, 0], [14, 2, 0.5], [-7, 8, -0.2], [8, 8, 0.25]]) {
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(rot);
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

const trainDiffs = [
  {
    id: 'tp-window-cat', x: 432, y: 232, r: 32, kind: 'lantern',
    label: 'A cat rides in the train window on the right only inside the lantern light',
    drawLeft(ctx) { drawTrainWindow(ctx, 432, 232, 0); },
    drawRight(ctx, glow) { drawTrainWindow(ctx, 432, 232, glow); },
  },
  {
    id: 'tp-clock', x: 152, y: 112, r: 30, kind: 'pattern',
    label: 'The station clock shows a different time',
    drawLeft(ctx) { drawStationClock(ctx, 152, 112, 10, 8); },
    drawRight(ctx) { drawStationClock(ctx, 152, 112, 4, 42); },
  },
  {
    id: 'tp-suitcase', x: 252, y: 422, r: 32, kind: 'missing',
    label: 'A suitcase is gone from the platform',
    drawLeft(ctx) { drawSuitcase(ctx, 252, 430, '#8a3b5e'); },
    drawRight(ctx) { /* empty platform */ },
  },
  {
    id: 'tp-stripe', x: 302, y: 262, r: 38, kind: 'color',
    label: 'The train stripe changed colour',
    drawLeft(ctx) { drawTrainStripe(ctx, 302, 262, '#c33d3d'); },
    drawRight(ctx) { drawTrainStripe(ctx, 302, 262, '#2e8b8b'); },
  },
  {
    id: 'tp-sign', x: 92, y: 182, r: 34, kind: 'sign',
    label: 'The platform number changed',
    drawLeft(ctx) { drawSign(ctx, 92, 182, 104, 30, 'PLATFORM 2', '#2c3550', '#eaf3ff'); },
    drawRight(ctx) { drawSign(ctx, 92, 182, 104, 30, 'PLATFORM 5', '#2c3550', '#eaf3ff'); },
  },
  {
    id: 'tp-window', x: 522, y: 142, r: 30, kind: 'light',
    label: 'The station office light is out',
    drawLeft(ctx) { drawWindow(ctx, 522, 142, 30, 38, true, '#3a2c22'); },
    drawRight(ctx) { drawWindow(ctx, 522, 142, 30, 38, false, '#3a2c22'); },
  },
  {
    id: 'tp-plant', x: 499, y: 406, r: 36, kind: 'moved',
    label: 'The bench plant has shifted',
    drawLeft(ctx) { drawPottedPlant(ctx, 482, 402); },
    drawRight(ctx) { drawPottedPlant(ctx, 516, 410); },
  },
  {
    id: 'tp-pigeons', x: 182, y: 462, r: 32, kind: 'count',
    label: 'An extra pigeon joined the flock',
    drawLeft(ctx) { drawPigeon(ctx, 168, 466); drawPigeon(ctx, 196, 470); },
    drawRight(ctx) { drawPigeon(ctx, 168, 466); drawPigeon(ctx, 182, 460); drawPigeon(ctx, 196, 470); },
  },
  {
    id: 'tp-umbrella', x: 362, y: 344, r: 40, kind: 'color',
    label: 'The waiting passenger umbrella changed colour',
    drawLeft(ctx) { drawFigure(ctx, 362, 366, 1.1, '#4a6fa5', null); drawPaperUmbrella(ctx, 362, 330, '#e3a72f'); },
    drawRight(ctx) { drawFigure(ctx, 362, 366, 1.1, '#4a6fa5', null); drawPaperUmbrella(ctx, 362, 330, '#7b4fa6'); },
  },
  {
    id: 'tp-poster', x: 62, y: 302, r: 32, kind: 'pattern',
    label: 'The poster sun became a moon',
    drawLeft(ctx) { drawPoster(ctx, 62, 302, 'sun'); },
    drawRight(ctx) { drawPoster(ctx, 62, 302, 'moon'); },
  },
];

function drawTrainWindow(ctx, x, y, catAlpha) {
  ctx.fillStyle = '#20242e';
  roundRect(ctx, x - 24, y - 20, 48, 40, 6); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  roundRect(ctx, x - 20, y - 16, 40, 32, 4); ctx.fill();
  if (catAlpha > 0) {
    ctx.save(); ctx.globalAlpha = catAlpha;
    ctx.fillStyle = '#3a2c22';
    ellipse(ctx, x, y + 8, 11, 8);
    ellipse(ctx, x + 8, y - 2, 6.5, 6);
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 7); ctx.lineTo(x + 5, y - 13); ctx.lineTo(x + 8, y - 8);
    ctx.moveTo(x + 10, y - 8); ctx.lineTo(x + 13, y - 13); ctx.lineTo(x + 14, y - 7);
    ctx.fill();
    ctx.restore();
  }
}

function drawStationClock(ctx, x, y, hour, minute) {
  ctx.fillStyle = '#f3ead2';
  ellipse(ctx, x, y, 22, 22);
  ctx.strokeStyle = '#2c3550'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
  const hourAngle = ((hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(hourAngle) * 11, y + Math.sin(hourAngle) * 11); ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(minuteAngle) * 16, y + Math.sin(minuteAngle) * 16); ctx.stroke();
  ctx.fillStyle = '#c33d3d';
  ellipse(ctx, x, y, 2.6, 2.6);
}

function drawSuitcase(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  roundRect(ctx, x - 22, y - 16, 44, 32, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 8, y - 16); ctx.lineTo(x - 8, y - 24); ctx.lineTo(x + 8, y - 24); ctx.lineTo(x + 8, y - 16); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(x - 4, y - 4, 8, 8);
}

function drawTrainStripe(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  ctx.fillRect(x - 110, y - 9, 220, 18);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x - 110, y - 9, 220, 5);
}

function drawPottedPlant(ctx, x, y) {
  ctx.fillStyle = '#b5533c';
  ctx.beginPath();
  ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x + 9, y + 18); ctx.lineTo(x - 9, y + 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4e7d46'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const a of [-0.7, -0.3, 0.1, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.sin(a) * 14, y - 14, x + Math.sin(a) * 20, y - 24);
    ctx.stroke();
  }
}

function drawPigeon(ctx, x, y) {
  ctx.fillStyle = '#8b95a1';
  ellipse(ctx, x, y, 10, 7);
  ellipse(ctx, x + 8, y - 6, 4.6, 4.4);
  ctx.fillStyle = '#5f7d8f';
  ellipse(ctx, x - 2, y - 1, 6, 3.6);
  ctx.fillStyle = '#e2705f';
  ellipse(ctx, x + 13, y - 5, 2, 1.4);
  ctx.strokeStyle = '#c3503e'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - 2, y + 7); ctx.lineTo(x - 2, y + 11); ctx.moveTo(x + 3, y + 7); ctx.lineTo(x + 3, y + 11); ctx.stroke();
}

function drawPoster(ctx, x, y, motif) {
  ctx.fillStyle = '#eaf3ff';
  ctx.fillRect(x - 20, y - 28, 40, 56);
  ctx.strokeStyle = '#33506b'; ctx.lineWidth = 2.4;
  ctx.strokeRect(x - 20, y - 28, 40, 56);
  if (motif === 'sun') {
    ctx.fillStyle = '#e3a72f';
    ellipse(ctx, x, y - 8, 9, 9);
    ctx.strokeStyle = '#e3a72f'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 12, y - 8 + Math.sin(a) * 12);
      ctx.lineTo(x + Math.cos(a) * 16, y - 8 + Math.sin(a) * 16);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#33506b';
    ctx.beginPath(); ctx.arc(x, y - 8, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eaf3ff';
    ctx.beginPath(); ctx.arc(x + 5, y - 11, 8.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#33506b';
  ctx.fillRect(x - 13, y + 12, 26, 3.4);
  ctx.fillRect(x - 9, y + 19, 18, 3);
}

const rooftopDiffs = [
  {
    id: 'rg-butterfly', x: 202, y: 152, r: 34, kind: 'lantern',
    label: 'A glowing butterfly rests on the right only inside the lantern light',
    drawLeft(ctx) { drawLeafCluster(ctx, 202, 158, '#5f8f47'); },
    drawRight(ctx, glow) {
      drawLeafCluster(ctx, 202, 158, '#5f8f47');
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffd76a';
      ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 14;
      ellipse(ctx, 193, 148, 9, 6);
      ellipse(ctx, 211, 148, 9, 6);
      ellipse(ctx, 195, 156, 6, 4.4);
      ellipse(ctx, 209, 156, 6, 4.4);
      ctx.fillStyle = '#7a4a2b';
      ellipse(ctx, 202, 151, 2.4, 7);
      ctx.restore();
    },
  },
  {
    id: 'rg-pots', x: 482, y: 432, r: 32, kind: 'count',
    label: 'A flower pot is missing',
    drawLeft(ctx) { drawFlowerPot(ctx, 462, 444, '#d94f6a'); drawFlowerPot(ctx, 502, 444, '#ffd76a'); },
    drawRight(ctx) { drawFlowerPot(ctx, 462, 444, '#d94f6a'); },
  },
  {
    id: 'rg-can', x: 122, y: 402, r: 32, kind: 'color',
    label: 'The watering can changed colour',
    drawLeft(ctx) { drawWateringCan(ctx, 122, 402, '#4a9e9e'); },
    drawRight(ctx) { drawWateringCan(ctx, 122, 402, '#c3503e'); },
  },
  {
    id: 'rg-string-lights', x: 332, y: 92, r: 32, kind: 'count',
    label: 'A bulb is missing from the string lights',
    drawLeft(ctx) { drawStringLights(ctx, 332, 86, -1); },
    drawRight(ctx) { drawStringLights(ctx, 332, 86, 2); },
  },
  {
    id: 'rg-telescope', x: 452, y: 252, r: 34, kind: 'moved',
    label: 'The telescope angle changed',
    drawLeft(ctx) { drawTelescope(ctx, 452, 272, -0.5); },
    drawRight(ctx) { drawTelescope(ctx, 452, 272, -0.95); },
  },
  {
    id: 'rg-tomatoes', x: 262, y: 322, r: 30, kind: 'count',
    label: 'An extra tomato ripened on the vine',
    drawLeft(ctx) { drawTomatoVine(ctx, 262, 322, 3); },
    drawRight(ctx) { drawTomatoVine(ctx, 262, 322, 4); },
  },
  {
    id: 'rg-window', x: 72, y: 472, r: 30, kind: 'light',
    label: 'The window below is dark',
    drawLeft(ctx) { drawWindow(ctx, 72, 472, 30, 38, true, '#3a2c22'); },
    drawRight(ctx) { drawWindow(ctx, 72, 472, 30, 38, false, '#3a2c22'); },
  },
  {
    id: 'rg-sign', x: 382, y: 142, r: 32, kind: 'sign',
    label: 'The grow sign now reads GLOW',
    drawLeft(ctx) { drawSign(ctx, 382, 142, 84, 30, 'GROW', '#3e5c48', '#eaf6e3'); },
    drawRight(ctx) { drawSign(ctx, 382, 142, 84, 30, 'GLOW', '#3e5c48', '#eaf6e3'); },
  },
  {
    id: 'rg-trellis', x: 522, y: 332, r: 32, kind: 'pattern',
    label: 'The trellis flowers changed colour',
    drawLeft(ctx) { drawTrellis(ctx, 522, 332, '#d94f6a'); },
    drawRight(ctx) { drawTrellis(ctx, 522, 332, '#e8e3d8'); },
  },
  {
    id: 'rg-birdhouse', x: 162, y: 242, r: 32, kind: 'color',
    label: 'The birdhouse roof changed colour',
    drawLeft(ctx) { drawBirdhouse(ctx, 162, 242, '#c33d3d'); },
    drawRight(ctx) { drawBirdhouse(ctx, 162, 242, '#33506b'); },
  },
];

function drawFlowerPot(ctx, x, y, bloom) {
  ctx.fillStyle = '#b5533c';
  ctx.beginPath();
  ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x + 9, y + 18); ctx.lineTo(x - 9, y + 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4e7d46'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 12); ctx.stroke();
  ctx.fillStyle = bloom;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 6, y - 16 + Math.sin(a) * 6, 4.4, 4.4);
  }
  ctx.fillStyle = '#fff3c9';
  ellipse(ctx, x, y - 16, 3, 3);
}

function drawWateringCan(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  roundRect(ctx, x - 18, y - 12, 36, 26, 5); ctx.fill();
  ctx.strokeStyle = tint; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 16, y - 4); ctx.lineTo(x + 32, y - 14); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 4, y - 14, 11, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x - 18, y - 12, 36, 5);
}

function drawStringLights(ctx, x, y, skipIndex) {
  ctx.strokeStyle = 'rgba(30,26,40,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 84, y - 14);
  ctx.quadraticCurveTo(x, y + 16, x + 84, y - 14);
  ctx.stroke();
  const tints = ['#ffd76a', '#ff8fa3', '#9fd8c9', '#ffd76a', '#c9b8ff'];
  for (let i = 0; i < 5; i++) {
    if (i === skipIndex) continue;
    const t = i / 4;
    const bx = x - 76 + t * 152;
    const by = y - 12 + Math.sin(t * Math.PI) * 18;
    const glow = ctx.createRadialGradient(bx, by + 6, 1, bx, by + 6, 20);
    glow.addColorStop(0, 'rgba(255,220,140,0.55)');
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(bx - 20, by - 14, 40, 40);
    ctx.fillStyle = tints[i];
    ellipse(ctx, bx, by + 6, 5, 6.4);
  }
}

function drawTelescope(ctx, x, y, angle) {
  ctx.strokeStyle = '#2c3550'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 16, y + 30);
  ctx.moveTo(x, y);
  ctx.lineTo(x + 16, y + 30);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#c9a06a';
  roundRect(ctx, -6, -46, 12, 46, 4); ctx.fill();
  ctx.fillStyle = '#33506b';
  ctx.fillRect(-7, -50, 14, 7);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(-4, -4, 8, 8);
  ctx.restore();
}

function drawTomatoVine(ctx, x, y, tomatoes) {
  ctx.strokeStyle = '#4e7d46'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 26);
  ctx.quadraticCurveTo(x - 10, y - 6, x + 4, y - 24);
  ctx.stroke();
  drawLeafCluster(ctx, x - 16, y + 4, '#5f8f47');
  drawLeafCluster(ctx, x + 12, y - 12, '#5f8f47');
  const spots = [[-20, 14], [-4, -2], [8, -18], [16, 6]];
  for (let i = 0; i < tomatoes; i++) {
    ctx.fillStyle = '#d94f4f';
    ellipse(ctx, x + spots[i][0], y + spots[i][1], 7, 6.4);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ellipse(ctx, x + spots[i][0] - 2, y + spots[i][1] - 2, 2, 1.6);
  }
}

function drawTrellis(ctx, x, y, bloom) {
  ctx.strokeStyle = '#7a5a3b'; ctx.lineWidth = 3;
  for (const dx of [-18, 0, 18]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 34); ctx.lineTo(x + dx, y + 34); ctx.stroke();
  }
  for (const dy of [-22, 0, 22]) {
    ctx.beginPath(); ctx.moveTo(x - 24, y + dy); ctx.lineTo(x + 24, y + dy); ctx.stroke();
  }
  ctx.fillStyle = bloom;
  for (const [dx, dy] of [[-18, -22], [0, 0], [18, -22], [-18, 22], [18, 22], [0, -34]]) {
    ellipse(ctx, x + dx, y + dy, 5, 5);
  }
}

function drawBirdhouse(ctx, x, y, roofTint) {
  ctx.strokeStyle = '#5a3d26'; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 44); ctx.stroke();
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(x - 17, y - 16, 34, 32);
  ctx.fillStyle = roofTint;
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 16); ctx.lineTo(x, y - 32); ctx.lineTo(x + 22, y - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#20242e';
  ellipse(ctx, x, y - 4, 6, 6);
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 7, y + 8); ctx.lineTo(x + 7, y + 8); ctx.stroke();
}

const snowDiffs = [
  {
    id: 'ss-snow-rabbit', x: 452, y: 422, r: 34, kind: 'lantern',
    label: 'A snow rabbit appears on the right only inside the lantern light',
    drawLeft(ctx) { drawSnowMound(ctx, 452, 440); },
    drawRight(ctx, glow) {
      drawSnowMound(ctx, 452, 440);
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffffff';
      ellipse(ctx, 452, 428, 17, 12);
      ellipse(ctx, 452, 412, 10, 9);
      ellipse(ctx, 446, 396, 3.6, 10);
      ellipse(ctx, 458, 396, 3.6, 10);
      ctx.fillStyle = '#20242e';
      ellipse(ctx, 448, 411, 1.4, 1.4);
      ellipse(ctx, 456, 411, 1.4, 1.4);
      ctx.fillStyle = '#ff8fa3';
      ellipse(ctx, 452, 415, 1.6, 1.2);
      ctx.restore();
    },
  },
  {
    id: 'ss-icicles', x: 202, y: 92, r: 32, kind: 'count',
    label: 'An icicle is missing from the eave',
    drawLeft(ctx) { drawIcicles(ctx, 202, 78, -1); },
    drawRight(ctx) { drawIcicles(ctx, 202, 78, 2); },
  },
  {
    id: 'ss-bell-rope', x: 302, y: 202, r: 32, kind: 'color',
    label: 'The shrine bell rope changed colour',
    drawLeft(ctx) { drawBellRope(ctx, 302, 202, '#c33d3d'); },
    drawRight(ctx) { drawBellRope(ctx, 302, 202, '#e3a72f'); },
  },
  {
    id: 'ss-stone-lantern', x: 112, y: 332, r: 32, kind: 'light',
    label: 'The stone lantern is unlit',
    drawLeft(ctx) { drawStoneLantern(ctx, 112, 360, true); },
    drawRight(ctx) { drawStoneLantern(ctx, 112, 360, false); },
  },
  {
    id: 'ss-bowl', x: 399, y: 467, r: 34, kind: 'moved',
    label: 'The offering bowl has shifted',
    drawLeft(ctx) { drawOfferingBowl(ctx, 382, 466); },
    drawRight(ctx) { drawOfferingBowl(ctx, 416, 472); },
  },
  {
    id: 'ss-footprints', x: 152, y: 482, r: 32, kind: 'count',
    label: 'The footprint trail is longer',
    drawLeft(ctx) { drawFootprints(ctx, 130, 484, 3); },
    drawRight(ctx) { drawFootprints(ctx, 130, 484, 5); },
  },
  {
    id: 'ss-sign', x: 492, y: 182, r: 32, kind: 'sign',
    label: 'The wish sign now reads FISH',
    drawLeft(ctx) { drawSign(ctx, 492, 182, 84, 30, 'WISH', '#5e3b4a', '#ffe9f3'); },
    drawRight(ctx) { drawSign(ctx, 492, 182, 84, 30, 'FISH', '#5e3b4a', '#ffe9f3'); },
  },
  {
    id: 'ss-pine-snow', x: 72, y: 152, r: 34, kind: 'missing',
    label: 'The snow cap slid off the pine',
    drawLeft(ctx) { drawPineBranch(ctx, 72, 152, true); },
    drawRight(ctx) { drawPineBranch(ctx, 72, 152, false); },
  },
  {
    id: 'ss-scarf', x: 262, y: 382, r: 32, kind: 'color',
    label: 'The visitor scarf changed colour',
    drawLeft(ctx) { drawFigure(ctx, 262, 382, 1.1, '#33506b', null); drawScarf(ctx, 262, 382, '#d94f6a'); },
    drawRight(ctx) { drawFigure(ctx, 262, 382, 1.1, '#33506b', null); drawScarf(ctx, 262, 382, '#ffd76a'); },
  },
  {
    id: 'ss-ema', x: 522, y: 302, r: 32, kind: 'count',
    label: 'An extra wish plaque hangs on the rack',
    drawLeft(ctx) { drawEmaRack(ctx, 522, 302, 4); },
    drawRight(ctx) { drawEmaRack(ctx, 522, 302, 5); },
  },
];

function drawSnowMound(ctx, x, y) {
  ctx.fillStyle = '#eef4fb';
  ellipse(ctx, x, y, 34, 12);
  ctx.fillStyle = '#dbe7f5';
  ellipse(ctx, x - 10, y + 3, 16, 6);
}

function drawIcicles(ctx, x, y, skipIndex) {
  ctx.fillStyle = '#cfe8f7';
  const lengths = [26, 34, 22, 30, 24];
  for (let i = 0; i < 5; i++) {
    if (i === skipIndex) continue;
    const ix = x - 44 + i * 22;
    ctx.beginPath();
    ctx.moveTo(ix - 5, y);
    ctx.lineTo(ix + 5, y);
    ctx.lineTo(ix, y + lengths[i]);
    ctx.closePath(); ctx.fill();
  }
}

function drawBellRope(ctx, x, y, tint) {
  ctx.fillStyle = '#8a6a3b';
  ellipse(ctx, x, y - 26, 13, 11);
  ctx.strokeStyle = tint; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y + 26); ctx.stroke();
  ctx.fillStyle = tint;
  ellipse(ctx, x, y + 30, 6, 8);
}

function drawOfferingBowl(ctx, x, y) {
  ctx.fillStyle = '#33506b';
  ctx.beginPath(); ctx.ellipse(x, y, 18, 8, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#e2705f';
  ellipse(ctx, x - 7, y - 4, 5, 5);
  ellipse(ctx, x + 4, y - 6, 5.4, 5.4);
  ctx.fillStyle = '#ffd76a';
  ellipse(ctx, x + 10, y - 3, 4, 4);
}

function drawFootprints(ctx, x, y, steps) {
  ctx.fillStyle = 'rgba(150,175,205,0.8)';
  for (let i = 0; i < steps; i++) {
    ellipse(ctx, x + i * 15, y + (i % 2 ? 6 : -4), 5, 3.2);
  }
}

function drawPineBranch(ctx, x, y, snowCap) {
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 40, y + 18); ctx.quadraticCurveTo(x, y - 4, x + 38, y + 4); ctx.stroke();
  ctx.fillStyle = '#2e5c48';
  for (const [dx, dy] of [[-24, 2], [-6, -8], [14, -4], [28, 2]]) {
    ellipse(ctx, x + dx, y + dy, 15, 8);
  }
  if (snowCap) {
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, x - 8, y - 12, 20, 7);
    ellipse(ctx, x + 16, y - 8, 14, 6);
  }
}

function drawEmaRack(ctx, x, y, plaques) {
  ctx.strokeStyle = '#5a3d26'; ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 26); ctx.lineTo(x + 26, y - 26);
  ctx.moveTo(x - 26, y + 2); ctx.lineTo(x + 26, y + 2);
  ctx.stroke();
  const tints = ['#f3e2c7', '#ffd9d9', '#d9ecd9', '#d9e6f7', '#f7ecd9'];
  for (let i = 0; i < plaques; i++) {
    const px = x - 20 + (i % 3) * 20;
    const py = y - 14 + Math.floor(i / 3) * 28;
    ctx.fillStyle = tints[i % tints.length];
    ctx.beginPath();
    ctx.moveTo(px - 8, py - 6); ctx.lineTo(px, py - 12); ctx.lineTo(px + 8, py - 6);
    ctx.lineTo(px + 8, py + 8); ctx.lineTo(px - 8, py + 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,25,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
}

const desertDiffs = [
  {
    id: 'dc-fox', x: 162, y: 402, r: 34, kind: 'lantern',
    label: 'A desert fox watches on the right only inside the lantern light',
    drawLeft(ctx) { drawDuneTuft(ctx, 162, 424); },
    drawRight(ctx, glow) {
      drawDuneTuft(ctx, 162, 424);
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#e8b06a';
      ellipse(ctx, 162, 402, 16, 10);
      ellipse(ctx, 176, 394, 8, 7);
      ctx.beginPath();
      ctx.moveTo(170, 389); ctx.lineTo(172, 380); ctx.lineTo(176, 388);
      ctx.moveTo(178, 388); ctx.lineTo(183, 380); ctx.lineTo(184, 389);
      ctx.fill();
      ctx.fillStyle = '#f7ecd9';
      ellipse(ctx, 180, 398, 4, 3);
      ctx.strokeStyle = '#e8b06a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(148, 406); ctx.quadraticCurveTo(136, 398, 140, 388); ctx.stroke();
      ctx.fillStyle = '#20242e';
      ellipse(ctx, 178, 393, 1.3, 1.3);
      ctx.restore();
    },
  },
  {
    id: 'dc-bell', x: 332, y: 282, r: 30, kind: 'missing',
    label: 'The camel bell is gone',
    drawLeft(ctx) { drawCamelBell(ctx, 332, 282); },
    drawRight(ctx) { /* bare collar */ },
  },
  {
    id: 'dc-tent', x: 472, y: 302, r: 36, kind: 'pattern',
    label: 'The tent stripes changed rhythm',
    drawLeft(ctx) { drawTent(ctx, 472, 330, 4); },
    drawRight(ctx) { drawTent(ctx, 472, 330, 6); },
  },
  {
    id: 'dc-sun', x: 522, y: 99, r: 36, kind: 'moved',
    label: 'The sun sits lower',
    drawLeft(ctx) { drawDesertSun(ctx, 522, 82); },
    drawRight(ctx) { drawDesertSun(ctx, 522, 116); },
  },
  {
    id: 'dc-jugs', x: 92, y: 442, r: 32, kind: 'count',
    label: 'An extra water jug waits by the fire',
    drawLeft(ctx) { drawJug(ctx, 80, 452); drawJug(ctx, 104, 452); },
    drawRight(ctx) { drawJug(ctx, 80, 452); drawJug(ctx, 92, 446); drawJug(ctx, 104, 452); },
  },
  {
    id: 'dc-sign', x: 242, y: 162, r: 34, kind: 'sign',
    label: 'The oasis distance changed',
    drawLeft(ctx) { drawSign(ctx, 242, 162, 104, 30, 'OASIS 3km', '#7a5a34', '#f7ecd9'); },
    drawRight(ctx) { drawSign(ctx, 242, 162, 104, 30, 'OASIS 8km', '#7a5a34', '#f7ecd9'); },
  },
  {
    id: 'dc-saddle', x: 302, y: 332, r: 34, kind: 'color',
    label: 'The camel saddle blanket changed colour',
    drawLeft(ctx) { drawSaddleBlanket(ctx, 302, 332, '#c33d3d'); },
    drawRight(ctx) { drawSaddleBlanket(ctx, 302, 332, '#2e8b8b'); },
  },
  {
    id: 'dc-stars', x: 122, y: 72, r: 30, kind: 'count',
    label: 'A star cluster faded',
    drawLeft(ctx) { drawStarCluster(ctx, 122, 72, 5); },
    drawRight(ctx) { drawStarCluster(ctx, 122, 72, 3); },
  },
  {
    id: 'dc-cactus', x: 546, y: 378, r: 38, kind: 'moved',
    label: 'The cactus arm raised',
    drawLeft(ctx) { drawCactus(ctx, 542, 410, 0.4); },
    drawRight(ctx) { drawCactus(ctx, 542, 410, -0.5); },
  },
  {
    id: 'dc-robe', x: 412, y: 362, r: 32, kind: 'color',
    label: 'The guide robe changed colour',
    drawLeft(ctx) { drawFigure(ctx, 412, 362, 1.12, '#7a9e5f', '#f3e2c7'); },
    drawRight(ctx) { drawFigure(ctx, 412, 362, 1.12, '#8a3b5e', '#f3e2c7'); },
  },
  {
    id: 'dc-rug', x: 202, y: 472, r: 34, kind: 'pattern',
    label: 'The camp rug diamonds changed',
    drawLeft(ctx) { drawRug(ctx, 202, 472, 3); },
    drawRight(ctx) { drawRug(ctx, 202, 472, 4); },
  },
];

function drawDuneTuft(ctx, x, y) {
  ctx.strokeStyle = '#b98d52'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const a of [-0.5, -0.2, 0.1, 0.4]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.sin(a) * 10, y - 12, x + Math.sin(a) * 16, y - 20);
    ctx.stroke();
  }
}

function drawCamelBell(ctx, x, y) {
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 10); ctx.quadraticCurveTo(x, y - 2, x + 12, y - 10); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ellipse(ctx, x, y + 2, 6, 7);
  ctx.fillStyle = '#b98d52';
  ctx.fillRect(x - 5, y + 5, 10, 2.4);
}

function drawTent(ctx, x, baseY, stripes) {
  ctx.fillStyle = '#e8d9b8';
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY); ctx.lineTo(x, baseY - 62); ctx.lineTo(x + 52, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b5533c';
  for (let i = 0; i < stripes; i++) {
    const t = (i + 0.5) / stripes;
    const sx = x - 52 + t * 104;
    ctx.beginPath();
    ctx.moveTo(sx - 5, baseY);
    ctx.lineTo(x + (sx - x) * 0.2, baseY - 62 + Math.abs(sx - x) * 0.9);
    ctx.lineTo(sx + 5, baseY);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#4a3423';
  ctx.beginPath();
  ctx.moveTo(x - 11, baseY); ctx.lineTo(x, baseY - 26); ctx.lineTo(x + 11, baseY);
  ctx.closePath(); ctx.fill();
}

function drawDesertSun(ctx, x, y) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 60);
  glow.addColorStop(0, 'rgba(255,200,110,0.55)');
  glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 60, 120, 120);
  ctx.fillStyle = '#ffb35c';
  ellipse(ctx, x, y, 24, 24);
  ctx.fillStyle = '#ffd76a';
  ellipse(ctx, x, y, 17, 17);
}

function drawJug(ctx, x, y) {
  ctx.fillStyle = '#a85f3b';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 14);
  ctx.quadraticCurveTo(x - 11, y - 4, x - 9, y + 6);
  ctx.quadraticCurveTo(x, y + 12, x + 9, y + 6);
  ctx.quadraticCurveTo(x + 11, y - 4, x + 6, y - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4426';
  ctx.fillRect(x - 7, y - 16, 14, 3.4);
}

function drawSaddleBlanket(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  roundRect(ctx, x - 24, y - 14, 48, 28, 5); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  for (const dx of [-14, 0, 14]) {
    ctx.save();
    ctx.translate(x + dx, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  }
}

function drawStarCluster(ctx, x, y, n) {
  const spots = [[-16, -8], [0, -14], [14, -6], [-8, 8], [10, 10]];
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < n; i++) drawStarShape(ctx, x + spots[i][0], y + spots[i][1], 5, 2.2);
}

function drawCactus(ctx, x, baseY, armAngle) {
  ctx.strokeStyle = '#4e7d46'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 54); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, baseY - 30);
  ctx.quadraticCurveTo(x + 18, baseY - 32 + armAngle * 10, x + 20, baseY - 46 + armAngle * 16);
  ctx.stroke();
  ctx.fillStyle = '#ff8fa3';
  ellipse(ctx, x, baseY - 58, 4.4, 4.4);
}

function drawRug(ctx, x, y, diamonds) {
  ctx.fillStyle = '#8a3b5e';
  roundRect(ctx, x - 44, y - 14, 88, 28, 4); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  for (let i = 0; i < diamonds; i++) {
    const dx = x - 44 + ((i + 0.5) / diamonds) * 88;
    ctx.save();
    ctx.translate(dx, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  ctx.strokeStyle = '#f3e2c7'; ctx.lineWidth = 2;
  ctx.strokeRect(x - 44, y - 14, 88, 28);
}

const coveDiffs = [
  {
    id: 'lc-jellyfish', x: 422, y: 442, r: 34, kind: 'lantern',
    label: 'A glowing jellyfish drifts on the right only inside the lantern light',
    drawLeft(ctx) { drawRipple(ctx, 422, 452, 0.4); },
    drawRight(ctx, glow) {
      drawRipple(ctx, 422, 452, 0.4 + glow * 0.4);
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#c9b8ff';
      ctx.shadowColor = '#c9b8ff'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.ellipse(422, 436, 15, 11, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#c9b8ff'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (const dx of [-10, -4, 3, 10]) {
        ctx.beginPath();
        ctx.moveTo(422 + dx, 438);
        ctx.quadraticCurveTo(422 + dx + 4, 450, 422 + dx - 2, 460);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
  {
    id: 'lc-beam', x: 302, y: 122, r: 34, kind: 'moved',
    label: 'The lighthouse beam sweeps a different way',
    drawLeft(ctx) { drawBeam(ctx, 302, 122, 0.32); },
    drawRight(ctx) { drawBeam(ctx, 302, 122, -0.28); },
  },
  {
    id: 'lc-rock', x: 142, y: 462, r: 30, kind: 'missing',
    label: 'A shore rock is gone',
    drawLeft(ctx) { drawShoreRock(ctx, 142, 470); },
    drawRight(ctx) { /* smooth sand */ },
  },
  {
    id: 'lc-boat-lantern', x: 482, y: 352, r: 30, kind: 'light',
    label: 'The fishing boat lantern is out',
    drawLeft(ctx) { drawBoatLantern(ctx, 482, 352, true); },
    drawRight(ctx) { drawBoatLantern(ctx, 482, 352, false); },
  },
  {
    id: 'lc-sign', x: 82, y: 242, r: 32, kind: 'sign',
    label: 'The cove sign now reads CAVE',
    drawLeft(ctx) { drawSign(ctx, 82, 242, 84, 30, 'COVE', '#33506b', '#eaf3ff'); },
    drawRight(ctx) { drawSign(ctx, 82, 242, 84, 30, 'CAVE', '#33506b', '#eaf3ff'); },
  },
  {
    id: 'lc-gulls', x: 202, y: 92, r: 30, kind: 'count',
    label: 'An extra gull circles the cove',
    drawLeft(ctx) { drawGull(ctx, 188, 88, 1, '#e8ecf2'); drawGull(ctx, 216, 98, 0.9, '#e8ecf2'); },
    drawRight(ctx) { drawGull(ctx, 188, 88, 1, '#e8ecf2'); drawGull(ctx, 202, 80, 0.85, '#e8ecf2'); drawGull(ctx, 216, 98, 0.9, '#e8ecf2'); },
  },
  {
    id: 'lc-cottage-window', x: 522, y: 222, r: 30, kind: 'light',
    label: 'The cottage window is dark',
    drawLeft(ctx) { drawWindow(ctx, 522, 222, 30, 38, true, '#4a3a2e'); },
    drawRight(ctx) { drawWindow(ctx, 522, 222, 30, 38, false, '#4a3a2e'); },
  },
  {
    id: 'lc-stripes', x: 302, y: 202, r: 32, kind: 'pattern',
    label: 'The lighthouse stripes changed',
    drawLeft(ctx) { drawLighthouseTower(ctx, 302, 292, 3); },
    drawRight(ctx) { drawLighthouseTower(ctx, 302, 292, 2); },
  },
  {
    id: 'lc-anchor', x: 380, y: 476, r: 38, kind: 'moved',
    label: 'The anchor has shifted',
    drawLeft(ctx) { drawAnchor(ctx, 362, 472); },
    drawRight(ctx) { drawAnchor(ctx, 398, 480); },
  },
  {
    id: 'lc-coat', x: 112, y: 362, r: 32, kind: 'color',
    label: 'The keeper coat changed colour',
    drawLeft(ctx) { drawFigure(ctx, 112, 362, 1.12, '#e3a72f', '#33506b'); },
    drawRight(ctx) { drawFigure(ctx, 112, 362, 1.12, '#c3503e', '#33506b'); },
  },
  {
    id: 'lc-buoy-light', x: 252, y: 402, r: 30, kind: 'light',
    label: 'The channel buoy light is out',
    drawLeft(ctx) { drawBuoy(ctx, 252, 402); drawBuoyLamp(ctx, 252, 380, true); },
    drawRight(ctx) { drawBuoy(ctx, 252, 402); drawBuoyLamp(ctx, 252, 380, false); },
  },
];

function drawBeam(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 190, 0);
  beam.addColorStop(0, 'rgba(255,230,160,0.5)');
  beam.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(190, -30);
  ctx.lineTo(190, 30);
  ctx.lineTo(0, 6);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawShoreRock(ctx, x, y) {
  ctx.fillStyle = '#6b7684';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 8);
  ctx.lineTo(x - 12, y - 10);
  ctx.lineTo(x + 6, y - 14);
  ctx.lineTo(x + 22, y + 2);
  ctx.lineTo(x + 18, y + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 10); ctx.lineTo(x + 6, y - 14); ctx.lineTo(x + 10, y - 4); ctx.lineTo(x - 6, y - 2);
  ctx.closePath(); ctx.fill();
}

function drawBoatLantern(ctx, x, y, lit) {
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.lineTo(x, y - 12); ctx.stroke();
  if (lit) drawPaperLantern(ctx, x, y - 20, 10, '#ffd76a');
  else {
    ctx.fillStyle = '#39424f';
    ellipse(ctx, x, y - 20, 10, 8.4);
  }
}

function drawAnchor(ctx, x, y) {
  ctx.strokeStyle = '#39424f'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x, y + 14); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 22, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 4);
  ctx.quadraticCurveTo(x - 14, y + 18, x, y + 16);
  ctx.quadraticCurveTo(x + 14, y + 18, x + 16, y + 4);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 10, y - 10); ctx.lineTo(x + 10, y - 10); ctx.stroke();
}

function drawBuoyLamp(ctx, x, y, lit) {
  ctx.strokeStyle = '#39424f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x, y - 4); ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 8, 1, x, y - 8, 22);
    glow.addColorStop(0, 'rgba(255,120,110,0.65)');
    glow.addColorStop(1, 'rgba(255,120,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 22, y - 30, 44, 44);
    ctx.fillStyle = '#ff6b5e';
  } else {
    ctx.fillStyle = '#39424f';
  }
  ellipse(ctx, x, y - 8, 4.6, 4.6);
}

const templeDiffs = [
  {
    id: 'at-leaf-spirit', x: 332, y: 182, r: 32, kind: 'lantern',
    label: 'A maple leaf spirit glows on the right only inside the lantern light',
    drawLeft(ctx) { drawMapleLeaf(ctx, 332, 182, 1, '#c3503e'); },
    drawRight(ctx, glow) {
      drawMapleLeaf(ctx, 332, 182, 1, '#c3503e');
      ctx.save(); ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffd76a';
      ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 14;
      drawMapleLeaf(ctx, 332, 178, 0.8, '#ffd76a');
      ctx.fillStyle = '#7a4a2b';
      ellipse(ctx, 328, 177, 1.4, 1.8);
      ellipse(ctx, 336, 177, 1.4, 1.8);
      ctx.restore();
    },
  },
  {
    id: 'at-branch', x: 92, y: 112, r: 34, kind: 'missing',
    label: 'A maple branch cluster is gone',
    drawLeft(ctx) { drawMapleBranch(ctx, 92, 112); },
    drawRight(ctx) { /* bare twigs */ },
  },
  {
    id: 'at-bell', x: 472, y: 242, r: 32, kind: 'color',
    label: 'The temple bell changed colour',
    drawLeft(ctx) { drawTempleBell(ctx, 472, 242, '#b98d52'); },
    drawRight(ctx) { drawTempleBell(ctx, 472, 242, '#5f7d8f'); },
  },
  {
    id: 'at-sign', x: 202, y: 152, r: 34, kind: 'sign',
    label: 'The peace sign now reads PEACH',
    drawLeft(ctx) { drawSign(ctx, 202, 152, 92, 30, 'PEACE', '#4a3a2e', '#f3ead2'); },
    drawRight(ctx) { drawSign(ctx, 202, 152, 92, 30, 'PEACH', '#4a3a2e', '#f3ead2'); },
  },
  {
    id: 'at-stone-lantern', x: 142, y: 382, r: 32, kind: 'light',
    label: 'The stone lantern is unlit',
    drawLeft(ctx) { drawStoneLantern(ctx, 142, 410, true); },
    drawRight(ctx) { drawStoneLantern(ctx, 142, 410, false); },
  },
  {
    id: 'at-leaf-pile', x: 432, y: 472, r: 32, kind: 'count',
    label: 'An extra leaf pile waits to be swept',
    drawLeft(ctx) { drawLeafPile(ctx, 432, 478); },
    drawRight(ctx) { drawLeafPile(ctx, 418, 478); drawLeafPile(ctx, 452, 482); },
  },
  {
    id: 'at-broom', x: 522, y: 402, r: 32, kind: 'moved',
    label: 'The broom leans the other way',
    drawLeft(ctx) { drawBroom(ctx, 522, 402, 0.3); },
    drawRight(ctx) { drawBroom(ctx, 522, 402, -0.3); },
  },
  {
    id: 'at-robe', x: 282, y: 362, r: 32, kind: 'color',
    label: 'The monk robe changed colour',
    drawLeft(ctx) { drawFigure(ctx, 282, 362, 1.12, '#b98d52', null); },
    drawRight(ctx) { drawFigure(ctx, 282, 362, 1.12, '#5e3b4a', null); },
  },
  {
    id: 'at-roof-tiles', x: 352, y: 92, r: 34, kind: 'pattern',
    label: 'A roof tile row is missing',
    drawLeft(ctx) { drawRoofTiles(ctx, 352, 92, 3); },
    drawRight(ctx) { drawRoofTiles(ctx, 352, 92, 2); },
  },
  {
    id: 'at-window', x: 542, y: 162, r: 30, kind: 'light',
    label: 'The temple window is dark',
    drawLeft(ctx) { drawWindow(ctx, 542, 162, 30, 40, true, '#3a2c22'); },
    drawRight(ctx) { drawWindow(ctx, 542, 162, 30, 40, false, '#3a2c22'); },
  },
  {
    id: 'at-koi', x: 182, y: 462, r: 32, kind: 'count',
    label: 'A koi is missing from the pond',
    drawLeft(ctx) { drawKoi(ctx, 166, 462, '#e2705f'); drawKoi(ctx, 198, 468, '#f3ead2'); },
    drawRight(ctx) { drawKoi(ctx, 198, 468, '#f3ead2'); },
  },
  {
    id: 'at-gate-lanterns', x: 62, y: 262, r: 30, kind: 'count',
    label: 'A gate lantern is missing',
    drawLeft(ctx) { drawPaperLantern(ctx, 48, 262, 11, '#ffb347'); drawPaperLantern(ctx, 76, 262, 11, '#ff8fa3'); },
    drawRight(ctx) { drawPaperLantern(ctx, 48, 262, 11, '#ffb347'); },
  },
];

function drawMapleLeaf(ctx, x, y, s, tint) {
  ctx.fillStyle = tint;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  const pts = [[0, -14], [3, -7], [10, -10], [8, -3], [14, -2], [8, 2], [11, 7], [4, 5], [2, 12], [0, 7], [-2, 12], [-4, 5], [-11, 7], [-8, 2], [-14, -2], [-8, -3], [-10, -10], [-3, -7]];
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawMapleBranch(ctx, x, y) {
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 34, y + 16); ctx.quadraticCurveTo(x, y - 6, x + 32, y - 2); ctx.stroke();
  drawMapleLeaf(ctx, x - 18, y - 2, 1.1, '#c3503e');
  drawMapleLeaf(ctx, x + 2, y - 12, 1.2, '#e2705f');
  drawMapleLeaf(ctx, x + 20, y - 4, 1, '#e3a72f');
  drawMapleLeaf(ctx, x - 4, y + 6, 0.9, '#c33d3d');
}

function drawTempleBell(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 16);
  ctx.quadraticCurveTo(x - 16, y - 12, x, y - 16);
  ctx.quadraticCurveTo(x + 16, y - 12, x + 18, y + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x - 14, y - 8, 6, 20);
  ctx.fillStyle = '#4a3423';
  ellipse(ctx, x, y - 19, 5, 4);
}

function drawLeafPile(ctx, x, y) {
  const tints = ['#c3503e', '#e2705f', '#e3a72f', '#b5533c'];
  for (let i = 0; i < 7; i++) {
    drawMapleLeaf(ctx, x - 18 + (i % 4) * 11, y - Math.floor(i / 4) * 7, 0.75, tints[i % tints.length]);
  }
}

function drawBroom(ctx, x, y, lean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 14); ctx.stroke();
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 2.4;
  for (const dx of [-7, -3.5, 0, 3.5, 7]) {
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(dx, 32); ctx.stroke();
  }
  ctx.restore();
}

function drawRoofTiles(ctx, x, y, rows) {
  ctx.fillStyle = '#39424f';
  ctx.beginPath();
  ctx.moveTo(x - 64, y + 18);
  ctx.quadraticCurveTo(x, y - 22, x + 64, y + 18);
  ctx.lineTo(x + 56, y + 24);
  ctx.quadraticCurveTo(x, y - 12, x - 56, y + 24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,215,235,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < rows; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 58 + i * 4, y + 14 - i * 9);
    ctx.quadraticCurveTo(x, y - 14 - i * 4, x + 58 - i * 4, y + 14 - i * 9);
    ctx.stroke();
  }
}

function drawKoi(ctx, x, y, tint) {
  ctx.fillStyle = tint;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.4);
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 5.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, 0); ctx.lineTo(-20, -5); ctx.lineTo(-20, 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#20242e';
  ellipse(ctx, 9, -2, 1.4, 1.4);
  ctx.restore();
  drawRipple(ctx, x, y + 4, 0.35);
}

const observatoryDiffs = [
  {
    id: 'so-comet', x: 152, y: 92, r: 34, kind: 'lantern',
    label: 'A comet streaks on the right only inside the lantern light',
    drawLeft(ctx) { drawStarCluster(ctx, 152, 92, 3); },
    drawRight(ctx, glow) {
      drawStarCluster(ctx, 152, 92, 3);
      ctx.save(); ctx.globalAlpha = glow;
      const tail = ctx.createLinearGradient(122, 66, 162, 100);
      tail.addColorStop(0, 'rgba(160,220,255,0)');
      tail.addColorStop(1, 'rgba(220,245,255,0.95)');
      ctx.strokeStyle = tail; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(120, 64); ctx.lineTo(160, 98); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#bfe9ff'; ctx.shadowBlur = 14;
      ellipse(ctx, 163, 101, 5, 5);
      ctx.restore();
    },
  },
  {
    id: 'so-telescope', x: 402, y: 302, r: 34, kind: 'moved',
    label: 'The great telescope aims elsewhere',
    drawLeft(ctx) { drawTelescope(ctx, 402, 330, -0.65); },
    drawRight(ctx) { drawTelescope(ctx, 402, 330, -1.1); },
  },
  {
    id: 'so-constellation', x: 482, y: 112, r: 32, kind: 'count',
    label: 'A constellation star is missing',
    drawLeft(ctx) { drawConstellation(ctx, 482, 112, -1); },
    drawRight(ctx) { drawConstellation(ctx, 482, 112, 2); },
  },
  {
    id: 'so-dome-window', x: 302, y: 182, r: 30, kind: 'light',
    label: 'The dome window is dark',
    drawLeft(ctx) { drawWindow(ctx, 302, 182, 28, 36, true, '#2c3550'); },
    drawRight(ctx) { drawWindow(ctx, 302, 182, 28, 36, false, '#2c3550'); },
  },
  {
    id: 'so-sign', x: 92, y: 322, r: 34, kind: 'sign',
    label: 'The stars sign now reads STAIRS',
    drawLeft(ctx) { drawSign(ctx, 92, 322, 92, 30, 'STARS', '#2c3550', '#ffe9a8'); },
    drawRight(ctx) { drawSign(ctx, 92, 322, 92, 30, 'STAIRS', '#2c3550', '#ffe9a8'); },
  },
  {
    id: 'so-chart', x: 522, y: 422, r: 32, kind: 'pattern',
    label: 'The star chart gained a planet',
    drawLeft(ctx) { drawStarChart(ctx, 522, 422, 2); },
    drawRight(ctx) { drawStarChart(ctx, 522, 422, 3); },
  },
  {
    id: 'so-scarf', x: 202, y: 402, r: 32, kind: 'color',
    label: 'The astronomer scarf changed colour',
    drawLeft(ctx) { drawFigure(ctx, 202, 402, 1.12, '#33506b', null); drawScarf(ctx, 202, 402, '#ffd76a'); },
    drawRight(ctx) { drawFigure(ctx, 202, 402, 1.12, '#33506b', null); drawScarf(ctx, 202, 402, '#ff8fa3'); },
  },
  {
    id: 'so-moon', x: 542, y: 72, r: 32, kind: 'pattern',
    label: 'A moon crater vanished',
    drawLeft(ctx) { drawMoon(ctx, 542, 72, 3); },
    drawRight(ctx) { drawMoon(ctx, 542, 72, 2); },
  },
  {
    id: 'so-astrolabe', x: 349, y: 455, r: 36, kind: 'moved',
    label: 'The astrolabe has shifted',
    drawLeft(ctx) { drawAstrolabe(ctx, 332, 452); },
    drawRight(ctx) { drawAstrolabe(ctx, 366, 458); },
  },
  {
    id: 'so-lanterns', x: 122, y: 242, r: 30, kind: 'count',
    label: 'A path lantern is missing',
    drawLeft(ctx) { drawPaperLantern(ctx, 106, 242, 11, '#ffb347'); drawPaperLantern(ctx, 138, 242, 11, '#9fd8c9'); },
    drawRight(ctx) { drawPaperLantern(ctx, 106, 242, 11, '#ffb347'); },
  },
  {
    id: 'so-dome-panels', x: 262, y: 122, r: 34, kind: 'pattern',
    label: 'The dome panel lines changed',
    drawLeft(ctx) { drawDomePanels(ctx, 262, 140, 4); },
    drawRight(ctx) { drawDomePanels(ctx, 262, 140, 6); },
  },
  {
    id: 'so-books', x: 462, y: 472, r: 32, kind: 'count',
    label: 'The book stack grew',
    drawLeft(ctx) { drawBookStack(ctx, 462, 486, 3); },
    drawRight(ctx) { drawBookStack(ctx, 462, 486, 4); },
  },
];

function drawConstellation(ctx, x, y, skipIndex) {
  const stars = [[-26, 10], [-10, -6], [4, 2], [16, -14], [28, 4]];
  ctx.strokeStyle = 'rgba(190,220,255,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < stars.length; i++) {
    if (i === skipIndex) continue;
    if (!started) { ctx.moveTo(x + stars[i][0], y + stars[i][1]); started = true; }
    else ctx.lineTo(x + stars[i][0], y + stars[i][1]);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < stars.length; i++) {
    if (i === skipIndex) continue;
    drawStarShape(ctx, x + stars[i][0], y + stars[i][1], 5.4, 2.4);
  }
}

function drawStarChart(ctx, x, y, planets) {
  ctx.fillStyle = '#1d2745';
  ctx.fillRect(x - 26, y - 32, 52, 64);
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 2.6;
  ctx.strokeRect(x - 26, y - 32, 52, 64);
  const tints = ['#ffd76a', '#ff8fa3', '#9fd8c9'];
  const spots = [[-12, -14], [10, 2], [-6, 16]];
  for (let i = 0; i < planets; i++) {
    ctx.fillStyle = tints[i];
    ellipse(ctx, x + spots[i][0], y + spots[i][1], 5, 5);
    ctx.strokeStyle = 'rgba(220,235,255,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(x + spots[i][0], y + spots[i][1], 9, 3, -0.3, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#eaf3ff';
  for (const [dx, dy] of [[-18, 8], [16, -20], [14, 20], [-16, -24]]) ellipse(ctx, x + dx, y + dy, 1.4, 1.4);
}

function drawMoon(ctx, x, y, craters) {
  ctx.fillStyle = '#f3ead2';
  ellipse(ctx, x, y, 20, 20);
  ctx.fillStyle = '#d9cba6';
  const spots = [[-7, -5, 4], [6, 3, 5], [-2, 9, 3]];
  for (let i = 0; i < craters; i++) ellipse(ctx, x + spots[i][0], y + spots[i][1], spots[i][2], spots[i][2]);
}

function drawAstrolabe(ctx, x, y) {
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 15, y); ctx.lineTo(x + 15, y);
  ctx.moveTo(x, y - 15); ctx.lineTo(x, y + 15);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ellipse(ctx, x, y, 2.6, 2.6);
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, y + 15); ctx.lineTo(x, y + 24); ctx.stroke();
}

function drawDomePanels(ctx, x, baseY, panels) {
  ctx.fillStyle = '#4a5a7d';
  ctx.beginPath();
  ctx.ellipse(x, baseY, 56, 44, 0, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,255,0.4)'; ctx.lineWidth = 2;
  for (let i = 1; i < panels; i++) {
    const t = i / panels;
    const px = x - 56 + t * 112;
    ctx.beginPath();
    ctx.moveTo(px, baseY);
    ctx.quadraticCurveTo(px, baseY - 40, x + (px - x) * 0.25, baseY - 43);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(x - 8, baseY - 52, 16, 12);
}

function drawBookStack(ctx, x, baseY, books) {
  const tints = ['#8a3b5e', '#33506b', '#3e5c48', '#b98d52'];
  for (let i = 0; i < books; i++) {
    ctx.fillStyle = tints[i % tints.length];
    roundRect(ctx, x - 20 + (i % 2) * 3, baseY - 10 - i * 9, 40 - (i % 2) * 5, 9, 2);
    ctx.fill();
    ctx.fillStyle = '#f3ead2';
    ctx.fillRect(x - 17 + (i % 2) * 3, baseY - 7 - i * 9, 30 - (i % 2) * 5, 3);
  }
}

export const SCENE_DIFFS = [
  nightMarketDiffs,
  harborDiffs,
  teaHouseDiffs,
  festivalDiffs,
  bambooDiffs,
  trainDiffs,
  rooftopDiffs,
  snowDiffs,
  desertDiffs,
  coveDiffs,
  templeDiffs,
  observatoryDiffs,
];

export function validateSceneDiffs() {
  const problems = [];
  const seen = new Set();
  SCENE_DIFFS.forEach((diffs, sceneIndex) => {
    if (diffs.length < 7 || diffs.length > 12) {
      problems.push(`scene ${sceneIndex} has ${diffs.length} differences, want 7-12`);
    }
    if (!diffs.some((d) => d.kind === 'lantern')) {
      problems.push(`scene ${sceneIndex} has no lantern-only difference`);
    }
    for (const diff of diffs) {
      if (seen.has(diff.id)) problems.push(`duplicate id ${diff.id}`);
      seen.add(diff.id);
      if (diff.x < 20 || diff.x > 570 || diff.y < 20 || diff.y > 500) {
        problems.push(`${diff.id} sits outside the panel at ${diff.x},${diff.y}`);
      }
      if (diff.r < 24 || diff.r > 48) problems.push(`${diff.id} radius ${diff.r} out of range`);
      if (typeof diff.drawLeft !== 'function' || typeof diff.drawRight !== 'function') {
        problems.push(`${diff.id} is missing a painter`);
      }
    }
  });
  return problems;
}

export function drawMutations(ctx, sceneIndex, side, glowAt) {
  for (const diff of SCENE_DIFFS[sceneIndex]) {
    if (side === 0) diff.drawLeft(ctx);
    else diff.drawRight(ctx, glowAt(diff.x, diff.y));
  }
}

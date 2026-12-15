// Rendering for Twin Lanterns: backdrop, HUD, the twin panels with found
// markers / hint pulses / mirrored crosshair, and every overlay screen.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { W, H } from './game.js';

const PANELS = [{ x: 36, y: 148 }, { x: 684, y: 148 }];
const INK = '#f4ead8', DIM = '#b8c4d8', GOLD = '#ffd76a', GREEN = '#7be495', RED = '#ff8c8c';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
}
function text(c, s, x, y, size, col = INK, align = 'center', weight = 'bold', font = 'Georgia,serif') {
  c.fillStyle = col; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function backdrop(c, t, festive = true) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#16203c'); g.addColorStop(.6, '#1d2a4d'); g.addColorStop(1, '#2b2148');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % 300;
    c.fillStyle = `rgba(255,255,255,${.25 + (i % 4) * .15})`;
    c.beginPath(); c.arc(x, y, i % 5 ? 1.4 : 2.2, 0, 7); c.fill();
  }
  // strings of tiny lanterns across the top
  for (const [y0, sag] of (festive ? [[-6, 30], [26, 22]] : [[-34, 18]])) {
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(W / 2, y0 + sag * 2, W, y0); c.stroke();
    const cols = ['#e2483d', '#f2a65a', '#ffd76a', '#e88ca0', '#37b6a8'];
    for (let i = 0; i < 17; i++) {
      const u = (i + .5) / 17, x = u * W;
      const y = y0 + sag * 4 * u * (1 - u) + 12 + Math.sin(t * 1.3 + i) * 1.5;
      const glow = c.createRadialGradient(x, y, 1, x, y, 20);
      glow.addColorStop(0, 'rgba(255,214,120,.5)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
      c.fillStyle = glow; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill();
      c.fillStyle = cols[i % 5];
      c.beginPath(); c.ellipse(x, y, 7, 9, 0, 0, 7); c.fill();
    }
  }
}

function drawPanel(c, game, i) {
  const p = PANELS[i], lv = game.level;
  // frame + shadow
  c.save();
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 10;
  rr(c, p.x - 6, p.y - 6, PANEL_W + 12, PANEL_H + 12, 18);
  c.fillStyle = '#f4ead8'; c.fill();
  c.restore();
  c.save();
  rr(c, p.x, p.y, PANEL_W, PANEL_H, 12); c.clip();
  c.translate(p.x, p.y);
  lv.draw(c, i, game.t);
  // found markers ringed on BOTH panels
  for (const idx of game.found) {
    const d = lv.diffs[idx];
    const pulse = 1 + Math.sin(game.t * 3 + idx) * 0.045;
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 7;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 * pulse, 0, 7); c.stroke();
    c.strokeStyle = '#2fae5f'; c.lineWidth = 4.5;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 * pulse, 0, 7); c.stroke();
    const bx = d.x + d.r * 0.62, by = d.y - d.r * 0.62;
    c.fillStyle = '#2fae5f'; c.beginPath(); c.arc(bx, by, 13, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx - 1.5, by + 5); c.lineTo(bx + 7, by - 5); c.stroke();
  }
  // hint pulse
  if (game.hintDiff !== null && game.hintT > 0) {
    const d = lv.diffs[game.hintDiff];
    for (let k = 0; k < 3; k++) {
      const phase = ((game.t * 1.4 + k / 3) % 1);
      c.strokeStyle = `rgba(255,183,49,${1 - phase})`; c.lineWidth = 4;
      c.beginPath(); c.arc(d.x, d.y, 14 + phase * 52, 0, 7); c.stroke();
    }
  }
  // wrong-click crosses
  for (const m of game.marks) {
    if (m.panel !== i) continue;
    const a = 1 - m.t / 0.9, s = 15;
    c.strokeStyle = `rgba(230,57,70,${a})`; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(m.x - s, m.y - s); c.lineTo(m.x + s, m.y + s);
    c.moveTo(m.x + s, m.y - s); c.lineTo(m.x - s, m.y + s);
    c.stroke();
  }
  // mirrored crosshair: hovering one panel shows the same spot on the other
  if (game.screen === 'play') {
    const hover = game.panelAt(game.mouse.x, game.mouse.y);
    if (hover >= 0) {
      const lx = game.mouse.x - PANELS[hover].x, ly = game.mouse.y - PANELS[hover].y;
      c.strokeStyle = hover === i ? 'rgba(255,215,106,.95)' : 'rgba(255,255,255,.75)';
      c.lineWidth = 2.4;
      c.beginPath(); c.arc(lx, ly, 20, 0, 7); c.stroke();
      c.beginPath();
      c.moveTo(lx - 28, ly); c.lineTo(lx - 10, ly); c.moveTo(lx + 10, ly); c.lineTo(lx + 28, ly);
      c.moveTo(lx, ly - 28); c.lineTo(lx, ly - 10); c.moveTo(lx, ly + 10); c.lineTo(lx, ly + 28);
      c.stroke();
      c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(lx, ly, 2.6, 0, 7); c.fill();
    }
  }
  c.restore();
  // label tab
  const label = i === 0 ? 'ORIGINAL' : 'THE TWIN';
  rr(c, p.x + 14, p.y - 17, 128, 30, 15);
  c.fillStyle = i === 0 ? '#37b6a8' : '#e2483d'; c.fill();
  text(c, label, p.x + 78, p.y - 1, 15, '#ffffff');
}

function drawButtons(c, game) {
  for (const b of game.buttons()) {
    if (b.card !== undefined) continue; // level cards drawn by the title screen
    const hover = game.mouse.x >= b.x && game.mouse.x < b.x + b.w && game.mouse.y >= b.y && game.mouse.y < b.y + b.h;
    rr(c, b.x, b.y, b.w, b.h, 14);
    c.fillStyle = b.primary ? (hover ? '#ffb84d' : GOLD) : (hover ? 'rgba(255,255,255,.24)' : 'rgba(255,255,255,.13)');
    c.fill();
    if (!b.primary) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.6; c.stroke(); }
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.h > 54 ? 21 : 16, b.primary ? '#4a2c14' : INK);
  }
}

function hud(c, game) {
  const lv = game.level;
  text(c, `Scene ${game.levelIndex + 1} / ${LEVELS.length}`, 40, 34, 16, DIM, 'left');
  text(c, lv.name, 40, 66, 34, INK, 'left');
  text(c, lv.sub, 40, 96, 16, DIM, 'left', 'normal', 'italic Georgia,serif');
  // remaining counter — the heart of the HUD
  rr(c, 468, 22, 344, 92, 18);
  c.fillStyle = 'rgba(255,255,255,.10)'; c.fill();
  c.strokeStyle = 'rgba(255,215,106,.5)'; c.lineWidth = 2; c.stroke();
  text(c, `${game.remaining}`, 560, 62, 56, game.remaining ? GOLD : GREEN);
  text(c, game.remaining === 1 ? 'difference\nleft' : 'differences\nleft', 640, 62, 17, INK, 'left');
  // found dots
  lv.diffs.forEach((d, i) => {
    const x = 640 - (lv.diffs.length - 1) * 13 + i * 26;
    c.beginPath(); c.arc(x, 100, 8, 0, 7);
    if (game.found.has(i)) { c.fillStyle = GREEN; c.fill(); text(c, '✓', x, 101, 11, '#12351f'); }
    else { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke(); }
  });
  // score + timer
  text(c, 'SCORE', 884, 34, 14, DIM, 'right');
  text(c, `${game.score}`, 884, 62, 32, INK, 'right');
  const frac = Math.max(0, game.timeLeft / lv.time);
  rr(c, 490, 119, 300, 9, 5); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill();
  rr(c, 490, 119, Math.max(10, 300 * frac), 9, 5);
  c.fillStyle = game.timeLeft <= 15 ? '#e63946' : (game.timeLeft <= 35 ? '#f2a65a' : '#37b6a8'); c.fill();
  const mm = Math.floor(game.timeLeft / 60), ss = Math.floor(game.timeLeft % 60);
  text(c, `⏱ ${mm}:${String(ss).padStart(2, '0')}`, 884, 100, 22, game.timeLeft <= 15 ? RED : INK, 'right');
  if (game.combo > 0) text(c, `🔥 combo ×${game.combo + 1}`, 884, 126, 16, GOLD, 'right');
  // bottom message bar
  rr(c, 36, 690, 1208, 58, 16);
  c.fillStyle = 'rgba(255,255,255,.09)'; c.fill();
  const msg = game.messageT > 0 ? game.message : 'Click a difference on either picture. H = hint · P = pause · M = mute · R = restart scene';
  text(c, msg, W / 2, 712, 19, game.messageT > 0 ? GOLD : DIM, 'center', game.messageT > 0 ? 'bold' : 'normal');
  const foundLabels = [...game.found].map((i) => '✓ ' + lv.diffs[i].label).join('   ');
  text(c, foundLabels || `Mistakes: ${game.mistakes} · wrong clicks cost 40 points and 4 seconds`, W / 2, 736, 14.5, 'rgba(184,196,216,.9)', 'center', 'normal');
  // floating score popups
  for (const p of game.popups) {
    const a = 1 - p.t / 1.4;
    c.globalAlpha = a;
    text(c, p.text, p.x, p.y - p.t * 44, 26, p.col);
    c.globalAlpha = 1;
  }
}

function overlay(c, title, lines, accent = GOLD) {
  c.fillStyle = 'rgba(10,14,30,.72)'; c.fillRect(0, 0, W, H);
  rr(c, 340, 168, 600, 470, 26);
  c.fillStyle = '#fdf6e3'; c.fill();
  c.strokeStyle = accent; c.lineWidth = 4; c.stroke();
  text(c, title, W / 2, 238, 46, '#37424e');
  lines.forEach((ln, i) => text(c, ln.text, W / 2, 300 + i * 40, ln.size || 21, ln.col || '#5a6b7d', 'center', ln.weight || 'normal'));
}

function starsRow(c, n, y, size = 44) {
  for (let i = 0; i < 3; i++) {
    const x = W / 2 + (i - 1) * (size + 22);
    c.save(); c.translate(x, y);
    c.fillStyle = i < n ? '#f2b63c' : '#d9d2c0';
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? size * .24 : size * .55;
      k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill(); c.restore();
  }
}

function titleScreen(c, game) {
  text(c, '🏮 Twin Lanterns 🏮', W / 2, 92, 66, GOLD);
  text(c, 'A SPOT-THE-DIFFERENCE GAME', W / 2, 142, 20, DIM);
  text(c, 'Two pictures, almost the same. Ring every difference before the lanterns burn down.', W / 2, 176, 20, INK, 'center', 'normal', 'italic Georgia,serif');
  // live preview: scene 1 twins, scaled, a few already ringed
  const savedFound = game.found, savedLevel = game.levelIndex, savedScreen = game.screen;
  game.levelIndex = 0; game.found = new Set([0, 3, 4]); game.screen = 'title';
  for (let i = 0; i < 2; i++) {
    const x = i === 0 ? 196 : 700, y = 206, s = 0.62;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 8;
    rr(c, x - 5, y - 5, PANEL_W * s + 10, PANEL_H * s + 10, 14);
    c.fillStyle = '#f4ead8'; c.fill();
    c.restore();
    c.save(); rr(c, x, y, PANEL_W * s, PANEL_H * s, 10); c.clip();
    c.translate(x, y); c.scale(s, s);
    LEVELS[0].draw(c, i, game.t);
    for (const idx of game.found) {
      const d = LEVELS[0].diffs[idx];
      c.strokeStyle = '#fff'; c.lineWidth = 8;
      c.beginPath(); c.arc(d.x, d.y, d.r * .82, 0, 7); c.stroke();
      c.strokeStyle = '#2fae5f'; c.lineWidth = 5;
      c.beginPath(); c.arc(d.x, d.y, d.r * .82, 0, 7); c.stroke();
    }
    c.restore();
  }
  game.found = savedFound; game.levelIndex = savedLevel; game.screen = savedScreen;
  text(c, '3 of 6 found — 3 still hiding…', W / 2, 562, 18, DIM, 'center', 'normal', 'italic Georgia,serif');
  if (game.best > 0) text(c, `Best score: ${game.best}`, 812, 628, 18, GOLD, 'left');
  text(c, '6 scenes · 42 differences', 468, 628, 18, DIM, 'right', 'normal');
  // level cards
  LEVELS.forEach((lv, i) => {
    const x = 116 + i * 178, y = 676, locked = i >= game.unlocked;
    const hover = !locked && game.mouse.x >= x && game.mouse.x < x + 164 && game.mouse.y >= y && game.mouse.y < y + 74;
    rr(c, x, y, 164, 74, 14);
    c.fillStyle = locked ? 'rgba(255,255,255,.05)' : (hover ? 'rgba(255,215,106,.28)' : 'rgba(255,255,255,.12)');
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.5; c.stroke();
    text(c, locked ? '🔒' : `${i + 1}. ${lv.name}`, x + 82, y + 24, locked ? 24 : 16.5, locked ? DIM : INK);
    if (!locked) {
      const st = game.stars[lv.id] || 0;
      text(c, `${lv.diffs.length} differences · ${'★'.repeat(st)}${'☆'.repeat(3 - st)}`, x + 82, y + 52, 14, GOLD, 'center', 'normal');
    } else text(c, 'locked', x + 82, y + 54, 13, DIM, 'center', 'normal');
  });
  drawButtons(c, game);
}

export function render(c, game) {
  backdrop(c, game.t, game.screen === 'title');
  if (game.screen === 'title') { titleScreen(c, game); return; }
  drawPanel(c, game, 0);
  drawPanel(c, game, 1);
  hud(c, game);
  drawButtons(c, game);
  if (game.screen === 'paused') {
    overlay(c, '⏸ Paused', [
      { text: `${game.level.name} — ${game.remaining} of ${game.level.diffs.length} differences still hiding.`, size: 20 },
      { text: 'The lanterns wait for you.', size: 18 },
    ]);
    drawButtons(c, game);
  } else if (game.screen === 'clear') {
    overlay(c, '🎉 Scene complete!', [
      { text: `All ${game.level.diffs.length} differences found in ${game.level.name}.`, size: 21 },
      { text: `Time bonus +${game.timeBonus} · mistakes ${game.mistakes} · hints used ${3 - game.hints}`, size: 19 },
      { text: `Score ${game.score}`, size: 30, col: '#37424e', weight: 'bold' },
    ], GREEN);
    starsRow(c, game.earnedStars, 448);
    drawButtons(c, game);
  } else if (game.screen === 'over') {
    overlay(c, '🕯️ The lanterns burned down', [
      { text: `Time's up in ${game.level.name} — ${game.remaining} difference${game.remaining === 1 ? '' : 's'} stayed hidden.`, size: 20 },
      { text: `You found ${game.found.size} of ${game.level.diffs.length}. Score ${game.score}.`, size: 19 },
      { text: 'A hint costs 75 — cheaper than running out of time.', size: 17 },
    ], RED);
    drawButtons(c, game);
  } else if (game.screen === 'win') {
    const totalStars = Object.values(game.stars).reduce((a, b) => a + b, 0);
    overlay(c, '🏆 Every difference found!', [
      { text: `All six scenes cleared — ${game.totalFound} differences ringed.`, size: 21 },
      { text: `Final score ${game.score} · best ${game.best}`, size: 28, col: '#37424e', weight: 'bold' },
      { text: `Stars collected: ${totalStars} / 18`, size: 20 },
    ], GOLD);
    starsRow(c, game.earnedStars, 462);
    drawButtons(c, game);
  }
}

// Bootstrap, frame loop, input wiring, screenshot scenes (?shot=) and the
// self-test (?selftest=1) that plays the game logic end to end.

import { Game, W, H } from './game.js';
import { render } from './render.js';
import { LEVELS } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = new Game();
window.__game = game;

const params = new URLSearchParams(location.search);

// Screenshot scenes: deterministic states that show the game at its best —
// two near-identical pictures, markers on found differences, several still
// unfound, and the remaining counter.
function setupShot(name) {
  game.t = 2.4;
  game.popups = [];
  if (name === 'title') { game.screen = 'title'; game.unlocked = 6; game.best = 4250; game.stars = { harbor: 3, bakery: 2 }; }
  else if (name === 'play') {
    game.startRun(0);
    game.score = 0; game.levelScore = 0;
    for (const i of [0, 3, 4]) game.clickPanel(0, LEVELS[0].diffs[i].x, LEVELS[0].diffs[i].y);
    game.timeLeft = 84; game.combo = 2;
    game.mouse = { x: 36 + 262, y: 148 + 152 };
    game.popups = []; game.say('Found: the red stripe on the sail. 3 to go!');
  } else if (name === 'market') {
    game.startRun(4);
    game.score = 2875;
    for (const i of [0, 2, 5]) game.clickPanel(1, LEVELS[4].diffs[i].x, LEVELS[4].diffs[i].y);
    game.score = 2875 + 350; game.timeLeft = 96; game.hints = 2;
    game.hintDiff = 4; game.hintT = 2.6;
    game.mouse = { x: 684 + 478, y: 148 + 352 };
    game.popups = []; game.say('Hint: look for the teapot. (-75)');
  } else if (name === 'bakery' || name === 'garden' || name === 'alpine') {
    const idx = { bakery: 1, garden: 2, alpine: 3 }[name];
    game.startRun(idx);
    for (const i of [0, 2]) game.clickPanel(0, LEVELS[idx].diffs[i].x, LEVELS[idx].diffs[i].y);
    game.popups = [];
  } else if (name === 'reef') {
    game.startRun(5);
    game.score = 5125;
    for (const i of [1, 3, 6, 7]) game.clickPanel(0, LEVELS[5].diffs[i].x, LEVELS[5].diffs[i].y);
    game.score = 5125 + 475; game.timeLeft = 121; game.combo = 3;
    game.mouse = { x: 36 + 62, y: 148 + 362 };
    game.popups = []; game.say('Found: the pearl in the clam. 5 to go!');
  }
}

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('mousemove', (e) => { game.mouse = toGameCoords(e); });
canvas.addEventListener('mousedown', (e) => { const p = toGameCoords(e); game.mouse = p; game.click(p.x, p.y); });
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const p = toGameCoords(e.touches[0]); game.mouse = p; game.click(p.x, p.y);
}, { passive: false });
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  game.key(e.key);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!params.has('shot')) game.update(dt);
  else game.t += dt * 0.25; // gentle motion for screenshot scenes
  render(ctx, game);
  requestAnimationFrame(frame);
}

if (params.has('shot')) setupShot(params.get('shot'));
requestAnimationFrame(frame);

// ---------------------------------------------------------------- self-test
if (params.has('selftest')) {
  const out = [];
  let pass = 0, fail = 0;
  const check = (name, cond) => { out.push(`${cond ? 'PASS' : 'FAIL'} ${name}`); cond ? pass++ : fail++; };
  try {
    const g = new Game();
    check('six scenes', LEVELS.length === 6);
    check('42 differences in all', LEVELS.reduce((a, l) => a + l.diffs.length, 0) === 42);
    check('difficulty rises (more diffs later)', LEVELS[5].diffs.length > LEVELS[0].diffs.length);
    check('every diff inside its panel', LEVELS.every((l) => l.diffs.every((d) => d.x > 0 && d.x < 560 && d.y > 0 && d.y < 520 && d.r >= 30)));
    g.startRun(0);
    check('starts in play with full counter', g.screen === 'play' && g.remaining === 6);
    const d0 = LEVELS[0].diffs[0];
    check('click on left panel finds it', g.clickPanel(0, d0.x, d0.y) === 'found' && g.remaining === 5 && g.score === 100);
    check('re-click is already-found, no penalty', g.clickPanel(1, d0.x, d0.y) === 'already' && g.mistakes === 0);
    const t0 = g.timeLeft;
    check('wrong click costs points and time', g.clickPanel(0, 300, 470) === 'wrong' && g.mistakes === 1 && g.timeLeft < t0);
    check('hint works and is limited', g.useHint() === true && g.hints === 2 && g.hintDiff !== null);
    g.hints = 0;
    check('no hints left, no hint', g.useHint() === false);
    // finish the scene
    for (let i = 1; i < LEVELS[0].diffs.length; i++) g.clickPanel(i % 2, LEVELS[0].diffs[i].x, LEVELS[0].diffs[i].y);
    check('clearing a scene shows clear screen + bonus', g.screen === 'clear' && g.timeBonus > 0 && g.earnedStars >= 1);
    check('next scene unlocks', g.unlocked >= 2);
    g.nextLevel();
    check('next scene plays', g.screen === 'play' && g.levelIndex === 1 && g.remaining === 7);
    g.key('p'); check('pause', g.screen === 'paused');
    g.key('p'); check('resume', g.screen === 'play');
    g.timeLeft = 0.01; g.update(0.05);
    check('time up ends the scene', g.screen === 'over');
    g.key('r');
    check('restart after time up', g.screen === 'play' && g.timeLeft === g.level.time);
    // win path: clear the last scene
    g.startRun(5);
    for (let i = 0; i < LEVELS[5].diffs.length; i++) g.clickPanel(0, LEVELS[5].diffs[i].x, LEVELS[5].diffs[i].y);
    check('clearing the final scene wins', g.screen === 'win' && g.totalFound === 9);
    check('score accumulated', g.score > 900);
    // every scene draws on both variants without throwing (stub ctx)
    const stub = new Proxy({}, {
      get: (o, k) => {
        if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
        if (k === 'measureText') return () => ({ width: 10 });
        return typeof k === 'string' ? (() => {}) : undefined;
      },
      set: () => true,
    });
    let drew = true;
    for (const lv of LEVELS) for (const v of [0, 1]) { try { lv.draw(stub, v, 1.5); } catch { drew = false; } }
    check('all scenes draw both variants', drew);
  } catch (err) {
    out.push('FAIL exception: ' + (err && err.stack || err)); fail++;
  }
  out.push(`SELFTEST ${pass}/${pass + fail} PASS`);
  document.getElementById('test-output').textContent = out.join('\n');
  document.title = `selftest ${pass}/${pass + fail}`;
}

// Twin Lanterns — a spot-the-difference game.
// Two near-identical pictures side by side; click a difference on either
// panel to ring it on both. Six scenes, rising difficulty, a countdown,
// three hints per scene, combo scoring and a star rating per scene.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { sfx, setMuted, isMuted } from './audio.js';

export const W = 1280, H = 800;
const PANELS = [{ x: 36, y: 148 }, { x: 684, y: 148 }];
const SAVE_KEY = 'twin-lanterns-v1';

function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { return {}; }
}
function storeSave(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* offline file */ } }

export class Game {
  constructor() {
    this.screen = 'title'; // title | play | paused | clear | over | win
    this.levelIndex = 0;
    this.score = 0;
    this.totalFound = 0;
    this.save = loadSave();
    this.unlocked = Math.min(LEVELS.length, this.save.unlocked || 1);
    this.best = this.save.best || 0;
    this.stars = this.save.stars || {};
    this.mouse = { x: -99, y: -99 };
    this.t = 0;
    this.message = '';
    this.messageT = 0;
    this.resetLevel(0);
  }

  get level() { return LEVELS[this.levelIndex]; }
  get remaining() { return this.level.diffs.length - this.found.size; }

  resetLevel(i) {
    this.levelIndex = i;
    this.found = new Set();
    this.timeLeft = this.level.time;
    this.hints = 3;
    this.mistakes = 0;
    this.combo = 0;
    this.lastFindT = -99;
    this.hintDiff = null;
    this.hintT = 0;
    this.marks = [];      // transient wrong-click crosses {panel,x,y,t}
    this.popups = [];     // floating score text {x,y,text,t,col}
    this.levelScore = 0;
    this.timeBonus = 0;
    this.earnedStars = 0;
    this.lastTickSec = -1;
  }

  startRun(fromLevel = 0) {
    this.score = 0;
    this.totalFound = 0;
    this.resetLevel(fromLevel);
    this.screen = 'play';
    this.say(`Find ${this.level.diffs.length} differences — click either picture!`);
  }

  say(msg) { this.message = msg; this.messageT = 4; }

  panelAt(x, y) {
    for (let i = 0; i < 2; i++) {
      const p = PANELS[i];
      if (x >= p.x && x < p.x + PANEL_W && y >= p.y && y < p.y + PANEL_H) return i;
    }
    return -1;
  }

  // Returns 'found' | 'wrong' | 'already' | null — used by input and self-test.
  clickPanel(panel, lx, ly) {
    if (this.screen !== 'play') return null;
    const diffs = this.level.diffs;
    let best = -1, bestD = 1e9;
    diffs.forEach((d, i) => {
      const dist = Math.hypot(lx - d.x, ly - d.y);
      if (dist <= d.r && dist < bestD) { best = i; bestD = dist; }
    });
    if (best >= 0 && !this.found.has(best)) {
      this.found.add(best);
      this.totalFound++;
      const quick = this.t - this.lastFindT < 8;
      this.combo = quick ? this.combo + 1 : 0;
      this.lastFindT = this.t;
      const pts = 100 + this.combo * 25;
      this.score += pts; this.levelScore += pts;
      const p = PANELS[panel];
      this.popups.push({ x: p.x + lx, y: p.y + ly - 14, text: `+${pts}`, t: 0, col: '#7be495' });
      if (this.hintDiff === best) { this.hintDiff = null; this.hintT = 0; }
      sfx.found(this.combo);
      const d = diffs[best];
      this.say(this.remaining > 0
        ? `Found: ${d.label}. ${this.remaining} to go!`
        : `Found: ${d.label}. That was the last one!`);
      if (this.remaining === 0) this.clearLevel();
      return 'found';
    }
    if (best >= 0) { this.say('Already found that one — keep looking.'); return 'already'; }
    this.mistakes++;
    this.combo = 0;
    this.score = Math.max(0, this.score - 40);
    this.levelScore -= 40;
    this.timeLeft = Math.max(0, this.timeLeft - 4);
    this.marks.push({ panel, x: lx, y: ly, t: 0 });
    this.popups.push({ x: PANELS[panel].x + lx, y: PANELS[panel].y + ly - 14, text: '-40  -4s', t: 0, col: '#ff8c8c' });
    sfx.wrong();
    this.say('Not there. Wrong clicks cost 40 points and 4 seconds.');
    if (this.timeLeft <= 0) this.timeUp();
    return 'wrong';
  }

  useHint() {
    if (this.screen !== 'play' || this.hints <= 0) return false;
    const left = this.level.diffs.map((d, i) => i).filter((i) => !this.found.has(i));
    if (!left.length) return false;
    this.hintDiff = left[0];
    this.hintT = 2.6;
    this.hints--;
    this.score = Math.max(0, this.score - 75);
    this.levelScore -= 75;
    sfx.hint();
    this.say(`Hint: look for ${this.level.diffs[this.hintDiff].label}. (-75)`);
    return true;
  }

  clearLevel() {
    this.timeBonus = Math.round(this.timeLeft) * 5;
    this.score += this.timeBonus;
    this.levelScore += this.timeBonus;
    const flawless = this.mistakes === 0 && this.hints === 3;
    this.earnedStars = flawless ? 3 : (this.mistakes <= 2 ? 2 : 1);
    const id = this.level.id;
    this.stars[id] = Math.max(this.stars[id] || 0, this.earnedStars);
    this.unlocked = Math.max(this.unlocked, Math.min(LEVELS.length, this.levelIndex + 2));
    if (this.score > this.best) this.best = this.score;
    storeSave({ unlocked: this.unlocked, best: this.best, stars: this.stars });
    if (this.levelIndex === LEVELS.length - 1) { this.screen = 'win'; sfx.win(); }
    else { this.screen = 'clear'; sfx.clear(); }
  }

  timeUp() {
    this.screen = 'over';
    sfx.over();
  }

  nextLevel() {
    this.resetLevel(Math.min(LEVELS.length - 1, this.levelIndex + 1));
    this.screen = 'play';
    this.say(`Scene ${this.levelIndex + 1}: ${this.level.name} — ${this.level.diffs.length} differences.`);
  }

  update(dt) {
    this.t += dt;
    if (this.messageT > 0) this.messageT -= dt;
    if (this.hintT > 0) { this.hintT -= dt; if (this.hintT <= 0) this.hintDiff = null; }
    this.marks = this.marks.filter((m) => (m.t += dt) < 0.9);
    this.popups = this.popups.filter((p) => (p.t += dt) < 1.4);
    if (this.screen === 'play') {
      this.timeLeft -= dt;
      const sec = Math.ceil(this.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== this.lastTickSec) { this.lastTickSec = sec; sfx.tick(); }
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.timeUp(); }
    }
  }

  // ------------------------------------------------------------- input
  buttons() {
    // Clickable rectangles, rebuilt per screen: {x,y,w,h,label,action,primary}
    const B = [];
    if (this.screen === 'title') {
      B.push({ x: 490, y: 596, w: 300, h: 62, label: '▶  Start finding', action: () => this.startRun(0), primary: true });
      LEVELS.forEach((lv, i) => {
        if (i < this.unlocked) B.push({ x: 116 + i * 178, y: 676, w: 164, h: 74, label: '', action: () => this.startRun(i), card: i });
      });
    } else if (this.screen === 'play' || this.screen === 'paused') {
      B.push({ x: 948, y: 34, w: 104, h: 44, label: `💡 Hint ×${this.hints}`, action: () => this.useHint() });
      B.push({ x: 1062, y: 34, w: 82, h: 44, label: this.screen === 'paused' ? '▶ Resume' : '⏸ Pause', action: () => { this.screen = this.screen === 'paused' ? 'play' : 'paused'; } });
      B.push({ x: 1154, y: 34, w: 90, h: 44, label: isMuted() ? '🔇 Muted' : '🔊 Sound', action: () => setMuted(!isMuted()) });
      if (this.screen === 'paused') {
        B.push({ x: 520, y: 420, w: 240, h: 56, label: '▶  Keep looking', action: () => { this.screen = 'play'; }, primary: true });
        B.push({ x: 520, y: 490, w: 240, h: 50, label: 'Restart scene', action: () => { const s = this.score - this.levelScore; this.resetLevel(this.levelIndex); this.score = Math.max(0, s); this.screen = 'play'; } });
        B.push({ x: 520, y: 554, w: 240, h: 50, label: 'Back to title', action: () => { this.screen = 'title'; } });
      }
    } else if (this.screen === 'clear') {
      B.push({ x: 490, y: 512, w: 300, h: 60, label: `Next scene: ${LEVELS[this.levelIndex + 1].name} ▶`, action: () => this.nextLevel(), primary: true });
      B.push({ x: 540, y: 586, w: 200, h: 46, label: 'Back to title', action: () => { this.screen = 'title'; } });
    } else if (this.screen === 'over') {
      B.push({ x: 490, y: 512, w: 300, h: 60, label: '↻  Try this scene again', action: () => { const s = this.score - Math.max(0, this.levelScore); this.resetLevel(this.levelIndex); this.score = Math.max(0, s); this.screen = 'play'; }, primary: true });
      B.push({ x: 540, y: 586, w: 200, h: 46, label: 'Back to title', action: () => { this.screen = 'title'; } });
    } else if (this.screen === 'win') {
      B.push({ x: 490, y: 540, w: 300, h: 60, label: '↻  Play again', action: () => this.startRun(0), primary: true });
      B.push({ x: 540, y: 614, w: 200, h: 46, label: 'Back to title', action: () => { this.screen = 'title'; } });
    }
    return B;
  }

  click(x, y) {
    for (const b of this.buttons()) {
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) { sfx.click(); b.action(); return true; }
    }
    const panel = this.panelAt(x, y);
    if (panel >= 0 && this.screen === 'play') {
      this.clickPanel(panel, x - PANELS[panel].x, y - PANELS[panel].y);
      return true;
    }
    return false;
  }

  key(k) {
    if (k === 'm' || k === 'M') setMuted(!isMuted());
    else if (k === 'h' || k === 'H') this.useHint();
    else if (k === 'p' || k === 'P' || k === 'Escape') {
      if (this.screen === 'play') this.screen = 'paused';
      else if (this.screen === 'paused') this.screen = 'play';
    } else if (k === 'Enter' || k === ' ') {
      if (this.screen === 'title') this.startRun(0);
      else if (this.screen === 'clear') this.nextLevel();
      else if (this.screen === 'win') this.startRun(0);
      else if (this.screen === 'over') this.buttons()[0].action();
    } else if (k === 'r' || k === 'R') {
      if (this.screen === 'play' || this.screen === 'paused' || this.screen === 'over') {
        const s = this.score - Math.max(0, this.levelScore);
        this.resetLevel(this.levelIndex); this.score = Math.max(0, s); this.screen = 'play';
      }
    }
  }
}

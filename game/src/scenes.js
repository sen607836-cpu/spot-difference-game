// Twin Lanterns — six hand-drawn canvas scenes. Each scene is drawn twice:
// variant 0 (left, the original) and variant 1 (right, with the differences).
// Every difference is a small, deliberate change at a known coordinate, so a
// click near that coordinate on either panel counts as finding it.
// Panel space is 560 x 520 for every scene.

export const PANEL_W = 560;
export const PANEL_H = 520;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ell(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); }
function rect(c, x, y, w, h, col, r = 0) {
  c.fillStyle = col; c.beginPath();
  if (r > 0 && c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  c.fill();
}
function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x0, y0, x1, y1, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 42 * s, 16 * s, col); ell(c, x - 30 * s, y + 5 * s, 28 * s, 12 * s, col);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 13 * s, col); ell(c, x + 2 * s, y - 10 * s, 26 * s, 14 * s, col);
}
function tree(c, x, y, s, leaf, trunk = '#6b4632') {
  rect(c, x - 5 * s, y - 52 * s, 10 * s, 54 * s, trunk, 4 * s);
  circ(c, x, y - 86 * s, 38 * s, leaf); circ(c, x - 30 * s, y - 62 * s, 27 * s, leaf);
  circ(c, x + 30 * s, y - 62 * s, 27 * s, leaf); circ(c, x - 12 * s, y - 98 * s, 22 * s, leaf);
}
function gull(c, x, y, s, col = '#ffffff') {
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 14 * s, y); c.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y); c.stroke();
}
function star(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}
function flower(c, x, y, s, petal, center = '#ffd76a') {
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    ell(c, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, 4.4 * s, petal, a);
  }
  circ(c, x, y, 4 * s, center);
}
function lantern(c, x, y, s, col, glow = true) {
  if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, 34 * s); g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 34 * s, 0, 7); c.fill(); }
  ell(c, x, y, 13 * s, 16 * s, col);
  c.strokeStyle = 'rgba(90,40,20,.45)'; c.lineWidth = 1.4 * s;
  for (const dx of [-8, -4, 0, 4, 8]) { c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 2, 16 * s, 0, 0, 7); c.stroke(); }
  rect(c, x - 7 * s, y - 19 * s, 14 * s, 5 * s, '#7a3b2e', 2 * s);
  rect(c, x - 7 * s, y + 15 * s, 14 * s, 5 * s, '#7a3b2e', 2 * s);
  line(c, x, y + 20 * s, x, y + 30 * s, '#e8b34b', 2 * s);
}

// ------------------------------------------------------------------ 1 Harbor
function drawHarbor(c, v, t) {
  rect(c, 0, 0, 560, 520, grad(c, 0, 0, 0, 330, [[0, '#7ec8e8'], [.55, '#cdeef2'], [1, '#ffe3b3']]));
  // sun (diff: halo ring only on the left)
  if (!v) { c.strokeStyle = 'rgba(255,190,80,.85)'; c.lineWidth = 5; c.beginPath(); c.arc(88, 82, 46, 0, 7); c.stroke(); }
  circ(c, 88, 82, 34, '#ffd76a'); circ(c, 88, 82, 27, '#ffe89a');
  cloud(c, 230, 66, .9, 'rgba(255,255,255,.92)'); cloud(c, 430, 48, .7, 'rgba(255,255,255,.85)');
  cloud(c, 150, 138, .6, 'rgba(255,255,255,.75)');
  gull(c, 300, 110, 1); gull(c, 356, 82, .8);
  if (!v) gull(c, 262, 152, .9); // diff: extra gull on the left
  // distant hills
  poly(c, [[0, 300], [90, 238], [190, 282], [280, 246], [380, 292], [560, 252], [560, 330], [0, 330]], '#8fb8a8');
  poly(c, [[0, 316], [140, 272], [300, 308], [450, 278], [560, 306], [560, 340], [0, 340]], '#6f9c8a');
  // water
  rect(c, 0, 326, 560, 194, grad(c, 0, 326, 0, 520, [[0, '#3d9db8'], [1, '#166b8c']]));
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 342 + i * 7, x = (i * 97 + Math.sin(t * 1.4 + i) * 6) % 540;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + (i % 4) * 8, y); c.stroke();
  }
  ell(c, 88, 356, 30, 5, 'rgba(255,215,106,.5)'); ell(c, 88, 376, 22, 4, 'rgba(255,215,106,.4)');
  rect(c, 0, 308, 240, 22, '#e8d5ae');
  // harbour houses, left
  const houses = [[18, 252, '#f6e3c5', '#c65b4a'], [86, 240, '#fdeeda', '#3f7d8c'], [152, 258, '#f3d9c8', '#8c5aa0']];
  for (const [x, y, wall, roof] of houses) {
    rect(c, x, y, 58, 74, wall, 3);
    poly(c, [[x - 6, y + 2], [x + 29, y - 30], [x + 64, y + 2]], roof);
    rect(c, x + 22, y + 38, 15, 36, '#6b4632', 3);
    rect(c, x + 7, y + 14, 13, 15, '#ffe9a8', 2); rect(c, x + 39, y + 14, 13, 15, '#ffe9a8', 2);
  }
  // flag on the middle house (diff: colour)
  line(c, 115, 210, 115, 184, '#5a4030', 3);
  poly(c, [[115, 184], [140, 191], [115, 199]], v ? '#3f7d8c' : '#e2483d');
  // lighthouse, right
  poly(c, [[420, 352], [470, 318], [528, 330], [548, 368], [540, 396], [428, 396]], '#7d8a96');
  poly(c, [[452, 330], [500, 322], [528, 348], [470, 360]], '#95a5b2');
  for (let i = 0; i < 4; i++) rect(c, 462 + i * 2, 196 + i * 32, 44 - i * 4, 32, i % 2 ? '#f4f1e8' : '#e2483d');
  rect(c, 458, 182, 52, 16, '#37424e', 3);
  circ(c, 484, 168, 17, v ? '#37d6c4' : '#ffd76a'); // diff: lamp colour
  circ(c, 484, 168, 10, '#fff6d8');
  poly(c, [[460, 154], [484, 128], [508, 154]], '#37424e');
  rect(c, 476, 286, 16, 28, '#37424e', 6);
  // sailboat centre (diff: sail stripe)
  line(c, 252, 300, 252, 392, '#5a4030', 4);
  poly(c, [[256, 304], [256, 384], [306, 384]], '#ffffff');
  if (!v) poly(c, [[256, 330], [256, 356], [284, 356], [270, 330]], '#e2483d');
  poly(c, [[248, 312], [248, 384], [210, 384]], '#ffe3b3');
  poly(c, [[196, 392], [322, 392], [300, 420], [218, 420]], '#8c4a34');
  rect(c, 196, 388, 126, 8, '#6b3626', 3);
  circ(c, 236, 406, 6, '#ffd76a'); circ(c, 262, 406, 6, '#ffd76a'); circ(c, 288, 406, 6, '#ffd76a');
  // small rowboat
  poly(c, [[24, 424], [114, 424], [98, 446], [40, 446]], '#3f7d8c');
  rect(c, 24, 420, 90, 7, '#2f5f6b', 3); line(c, 68, 420, 94, 398, '#8c6a4a', 4);
  // dock foreground
  rect(c, 0, 462, 560, 58, '#8c6a4a');
  for (let x = 0; x < 560; x += 56) line(c, x, 462, x, 520, '#75563c', 3);
  rect(c, 0, 458, 560, 8, '#a07a52');
  // barrels (diff: middle barrel colour)
  for (const [x, col] of [[352, '#a06a3c'], [392, v ? '#3f7d8c' : '#a06a3c'], [432, '#a06a3c']]) {
    rect(c, x, 414, 36, 48, col, 8);
    line(c, x, 428, x + 36, 428, 'rgba(0,0,0,.25)', 4); line(c, x, 448, x + 36, 448, 'rgba(0,0,0,.25)', 4);
  }
  // crates + lantern post
  rect(c, 138, 420, 42, 42, '#c49a68', 3); line(c, 138, 420, 180, 462, '#a07a52', 4); line(c, 180, 420, 138, 462, '#a07a52', 4);
  line(c, 520, 462, 520, 392, '#37424e', 5); lantern(c, 520, 378, .8, '#ffb84d');
}

// ------------------------------------------------------------------ 2 Bakery
function drawBakery(c, v) {
  rect(c, 0, 0, 560, 520, grad(c, 0, 0, 0, 520, [[0, '#f7e3c8'], [1, '#eecfa8']]));
  rect(c, 0, 430, 560, 90, '#b57e56');
  for (let x = -40; x < 600; x += 72) line(c, x, 520, x + 46, 430, '#9c6a44', 3);
  // window with awning
  rect(c, 34, 58, 150, 176, '#8c5a3c', 8); rect(c, 44, 68, 130, 156, '#bfe6f2', 5);
  circ(c, 76, 98, 17, '#ffd76a'); cloud(c, 132, 92, .45, '#ffffff');
  poly(c, [[44, 224], [92, 168], [138, 204], [174, 178], [174, 224]], '#7fb069');
  line(c, 109, 68, 109, 224, '#8c5a3c', 5); line(c, 44, 146, 174, 146, '#8c5a3c', 5);
  for (let i = 0; i < 6; i++) poly(c, [[28 + i * 27, 34], [55 + i * 27, 34], [50 + i * 27, 60], [33 + i * 27, 60]], i % 2 ? '#ffffff' : '#e2483d');
  // menu board (diff: star)
  rect(c, 214, 52, 128, 118, '#37424e', 8); rect(c, 224, 62, 108, 98, '#42525f', 5);
  c.fillStyle = '#ffe9a8'; c.font = 'bold 19px Georgia,serif'; c.textAlign = 'center';
  c.fillText('MENU', 278, 90);
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(238, 110 + i * 20); c.lineTo(300 - i * 14, 110 + i * 20); c.stroke(); }
  if (!v) star(c, 316, 146, 11, '#ffd76a');
  // clock (diff: hands)
  circ(c, 472, 96, 44, '#8c5a3c'); circ(c, 472, 96, 37, '#fff8ea');
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; circ(c, 472 + Math.sin(a) * 30, 96 - Math.cos(a) * 30, 2.4, '#8c5a3c'); }
  line(c, 472, 96, 472 + (v ? 20 : -4), 96 - (v ? 6 : 24), '#37424e', 5);
  line(c, 472, 96, 472 + (v ? -16 : 22), 96 + (v ? 16 : 8), '#e2483d', 4);
  circ(c, 472, 96, 4, '#37424e');
  // hanging lamps (diff: middle shade colour)
  for (const [x, col] of [[120, '#3f7d8c'], [280, v ? '#e8b34b' : '#3f7d8c'], [440, '#3f7d8c']]) {
    line(c, x, 0, x, 30, '#6b4632', 3);
    poly(c, [[x - 30, 62], [x + 30, 62], [x + 12, 28], [x - 12, 28]], col);
    circ(c, x, 68, 9, '#ffe9a8');
  }
  // shelves with bread + jars
  for (const y of [216, 292]) { rect(c, 210, y, 320, 12, '#8c5a3c', 4); }
  const loaves = [[238, 196], [292, 196], [346, 196], [400, 196], [454, 196]];
  loaves.forEach(([x, y], i) => {
    if (v && i === 3) return; // diff: a loaf is missing on the right
    ell(c, x, y, 25, 16, i % 2 ? '#d99a55' : '#c9853f');
    c.strokeStyle = '#a86a2e'; c.lineWidth = 2.4;
    for (const dx of [-12, 0, 12]) { c.beginPath(); c.moveTo(x + dx - 5, y - 9); c.lineTo(x + dx + 5, y - 2); c.stroke(); }
  });
  const jars = [[240, '#e88ca0'], [292, '#f2c14e'], [344, v ? '#7fb069' : '#e88ca0'], [396, '#8ecae6'], [448, '#c39bd3'], [496, '#f2a65a']];
  for (const [x, col] of jars) { // diff: one jar colour
    rect(c, x - 17, 244, 34, 48, 'rgba(255,255,255,.55)', 7);
    rect(c, x - 14, 256, 28, 33, col, 6); rect(c, x - 18, 236, 36, 10, '#8c5a3c', 4);
  }
  // counter + cakes
  rect(c, 36, 356, 488, 20, '#8c5a3c', 6); rect(c, 52, 376, 456, 74, '#a9714b', 6);
  for (let x = 84; x < 500; x += 62) rect(c, x, 388, 42, 50, '#96603c', 5);
  // big cake (diff: cherry)
  ell(c, 150, 356, 62, 12, '#d9d9d9');
  rect(c, 104, 316, 92, 40, '#f6c6d8', 8); rect(c, 116, 288, 68, 32, '#fff0f5', 8);
  for (let i = 0; i < 6; i++) circ(c, 116 + i * 14, 322, 6, '#ffffff');
  if (!v) { circ(c, 150, 278, 10, '#d90429'); line(c, 150, 270, 158, 258, '#4a7c59', 3); }
  // cupcakes + croissants
  for (const [x, col] of [[262, '#e88ca0'], [316, '#8ecae6'], [370, '#f2c14e']]) {
    poly(c, [[x - 20, 322], [x + 20, 322], [x + 14, 354], [x - 14, 354]], '#c9853f');
    circ(c, x - 12, 318, 13, col); circ(c, x + 12, 318, 13, col); circ(c, x, 304, 14, col);
    circ(c, x, 292, 6, '#d90429');
  }
  for (const x of [438, 486]) {
    ell(c, x, 340, 26, 14, '#d99a55', -.3); ell(c, x - 18, 348, 12, 8, '#c9853f', -.6); ell(c, x + 18, 348, 12, 8, '#c9853f', .6);
  }
  // cat on the floor (diff: collar)
  ell(c, 96, 478, 42, 22, '#f2a65a'); circ(c, 62, 458, 21, '#f2a65a');
  poly(c, [[48, 444], [52, 426], [64, 440]], '#f2a65a'); poly(c, [[66, 440], [80, 428], [82, 446]], '#f2a65a');
  circ(c, 56, 456, 3, '#37424e'); circ(c, 70, 456, 3, '#37424e');
  c.strokeStyle = '#f2a65a'; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(134, 472); c.quadraticCurveTo(168, 452, 158, 424); c.stroke();
  if (!v) { c.strokeStyle = '#37b6a8'; c.lineWidth = 6; c.beginPath(); c.arc(66, 468, 15, .3, 2.6); c.stroke(); circ(c, 76, 480, 5, '#ffd76a'); }
  // plant
  rect(c, 478, 462, 40, 36, '#c65b4a', 5);
  for (const a of [-.9, -.45, 0, .45, .9]) ell(c, 498 + Math.sin(a) * 26, 438 - Math.cos(a) * 18, 9, 20, '#4a7c59', a);
}

// ------------------------------------------------------------------ 3 Garden
function drawGarden(c, v, t) {
  rect(c, 0, 0, 560, 520, grad(c, 0, 0, 0, 300, [[0, '#8fd3f4'], [1, '#dff6e3']]));
  circ(c, 500, 62, 30, '#ffd76a'); circ(c, 500, 62, 23, '#ffe89a');
  cloud(c, 120, 62, .85, 'rgba(255,255,255,.95)'); cloud(c, 330, 44, .65, 'rgba(255,255,255,.9)');
  gull(c, 238, 96, .8, '#5a7d8c');
  rect(c, 0, 300, 560, 220, grad(c, 0, 300, 0, 520, [[0, '#8fce6e'], [1, '#4a9c59']]));
  ell(c, 110, 330, 150, 42, '#7cc464'); ell(c, 470, 322, 140, 38, '#7cc464');
  // cottage
  rect(c, 196, 196, 168, 128, '#fdf3e0', 6);
  poly(c, [[182, 202], [280, 128], [378, 202]], '#c65b4a');
  poly(c, [[196, 202], [280, 140], [364, 202]], '#d96f5a');
  rect(c, 258, 252, 44, 72, '#7a4a30', 16); circ(c, 292, 290, 4, '#ffd76a');
  for (const x of [216, 322]) {
    rect(c, x, 226, 34, 38, '#bfe6f2', 4); line(c, x + 17, 226, x + 17, 264, '#8c5a3c', 4);
    rect(c, x - 3, 264, 40, 12, '#8c5a3c', 3);
    flower(c, x + 8, 262, .7, '#e88ca0'); flower(c, x + 26, 262, .7, '#f2c14e');
  }
  rect(c, 322, 140, 24, 44, '#a9714b', 3);
  ell(c, 334, 128, 12, 9, 'rgba(255,255,255,.85)'); ell(c, 344, 112, 16, 11, 'rgba(255,255,255,.7)');
  // trees (diff: apples on the left tree)
  tree(c, 84, 330, 1.25, '#3e8e5a'); tree(c, 478, 336, 1.1, '#4a9c59');
  if (!v) for (const [x, y] of [[58, 238], [104, 226], [84, 262], [118, 254], [48, 268]]) circ(c, x, y, 7, '#e2483d');
  // fence
  for (let x = 8; x < 560; x += 40) { if (x > 240 && x < 330) continue; rect(c, x, 348, 9, 44, '#f4ead8', 3); poly(c, [[x, 348], [x + 4.5, 338], [x + 9, 348]], '#f4ead8'); }
  rect(c, 0, 360, 560, 7, '#e8dcc4'); rect(c, 0, 378, 560, 7, '#e8dcc4');
  // path
  poly(c, [[258, 520], [302, 520], [292, 392], [268, 392]], '#e8d5ae');
  for (let i = 0; i < 5; i++) ell(c, 280, 412 + i * 26, 15 - i, 6, '#d9c294');
  // pond + ducks (diff: duckling count)
  ell(c, 118, 452, 104, 46, '#5db9d6'); ell(c, 118, 446, 92, 38, '#7ccbe4');
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2;
  for (const [x, y, w] of [[62, 462, 34], [140, 472, 42], [96, 436, 26]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
  const duck = (x, y, s) => { ell(c, x, y, 20 * s, 13 * s, '#ffffff'); circ(c, x + 16 * s, y - 12 * s, 10 * s, '#ffffff'); poly(c, [[x + 24 * s, y - 13 * s], [x + 36 * s, y - 9 * s], [x + 24 * s, y - 6 * s]], '#f2a65a'); circ(c, x + 18 * s, y - 14 * s, 2.2 * s, '#37424e'); };
  duck(92, 448, 1); duck(150, 466, .62);
  if (!v) duck(118, 478, .5);
  // sunflowers (diff: one head colour)
  for (const [x, col] of [[408, '#f2c14e'], [452, v ? '#e88ca0' : '#f2c14e'], [496, '#f2c14e']]) {
    line(c, x, 486, x, 420, '#3e8e5a', 5);
    ell(c, x - 14, 456, 14, 7, '#4a9c59', -.6); ell(c, x + 14, 444, 14, 7, '#4a9c59', .6);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; ell(c, x + Math.cos(a) * 17, 408 + Math.sin(a) * 17, 10, 6, col, a); }
    circ(c, x, 408, 13, '#7a4a30');
  }
  // beehive + butterfly (diff: butterfly)
  ell(c, 372, 452, 30, 36, '#f2c14e');
  c.strokeStyle = '#d9a441'; c.lineWidth = 4;
  for (const dy of [-22, -8, 6, 20]) { c.beginPath(); c.ellipse(372, 452 + dy, 30 - Math.abs(dy) * .5, 8, 0, 0, Math.PI); c.stroke(); }
  ell(c, 372, 466, 9, 7, '#7a4a30');
  if (!v) {
    const bx = 160 + Math.sin(t * 2) * 4, by = 176 + Math.cos(t * 2.6) * 4;
    ell(c, bx - 13, by, 14, 9, '#b388eb', -.5); ell(c, bx + 13, by, 14, 9, '#b388eb', .5);
    ell(c, bx, by + 2, 4, 12, '#37424e');
  }
  // watering can (diff: colour) + flowers everywhere
  rect(c, 196, 448, 44, 34, v ? '#e2483d' : '#37b6a8', 7);
  poly(c, [[196, 456], [168, 436], [162, 448], [196, 472]], v ? '#c23a30' : '#2b9488');
  c.strokeStyle = v ? '#c23a30' : '#2b9488'; c.lineWidth = 6;
  c.beginPath(); c.arc(240, 462, 16, -1.2, 1.2); c.stroke();
  const cols = ['#e88ca0', '#f2c14e', '#ffffff', '#b388eb', '#ff8c69'];
  for (let i = 0; i < 34; i++) {
    const x = 18 + (i * 67) % 530, y = 402 + (i * 37) % 104;
    if (x > 240 && x < 322) continue;
    flower(c, x, y, .75, cols[i % 5]);
  }
  // cat on the roof? no — birdhouse (diff: roof colour)
  line(c, 150, 392, 150, 330, '#8c5a3c', 6);
  rect(c, 130, 292, 40, 42, '#f6e3c5', 4); circ(c, 150, 310, 9, '#37424e');
  poly(c, [[124, 296], [150, 272], [176, 296]], v ? '#37b6a8' : '#e2483d');
}

// ------------------------------------------------------------------ 4 Alpine
function drawAlpine(c, v) {
  rect(c, 0, 0, 560, 520, grad(c, 0, 0, 0, 330, [[0, '#2b3a67'], [.6, '#7a6aa8'], [1, '#f2a65a']]));
  for (let i = 0; i < 40; i++) circ(c, (i * 83) % 550 + 5, (i * 47) % 150 + 8, i % 3 ? 1.6 : 2.4, 'rgba(255,255,255,.85)');
  // moon (diff: crescent vs full)
  circ(c, 78, 74, 30, '#fdf3d8');
  if (!v) circ(c, 94, 64, 26, '#3d4a7a');
  // mountains
  poly(c, [[-20, 330], [110, 150], [240, 330]], '#5a6b96');
  poly(c, [[70, 206], [110, 150], [152, 208], [128, 196], [110, 214], [92, 198]], '#ffffff');
  poly(c, [[180, 330], [330, 128], [480, 330]], '#4a5b88');
  poly(c, [[282, 192], [330, 128], [380, 194], [352, 180], [330, 202], [306, 182]], '#ffffff');
  poly(c, [[400, 330], [500, 196], [580, 330]], '#5a6b96');
  poly(c, [[468, 238], [500, 196], [534, 240], [514, 230], [500, 246], [486, 232]], '#ffffff');
  rect(c, 0, 322, 560, 198, grad(c, 0, 322, 0, 520, [[0, '#eef4fb'], [1, '#c9dcf2']]));
  ell(c, 120, 380, 170, 44, '#ffffff'); ell(c, 470, 366, 150, 38, '#ffffff');
  // pines with snow
  const pine = (x, y, s) => {
    rect(c, x - 5 * s, y - 26 * s, 10 * s, 28 * s, '#5a4030', 3);
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, yy = y - 22 * s - i * 34 * s;
      poly(c, [[x - w / 2, yy], [x + w / 2, yy], [x, yy - 46 * s]], '#2e6b4f');
      poly(c, [[x - w / 4, yy - 24 * s], [x + w / 4, yy - 24 * s], [x, yy - 46 * s]], 'rgba(255,255,255,.85)');
    }
  };
  pine(52, 398, 1.15); pine(116, 420, .9); pine(512, 404, 1.2); pine(452, 428, .85);
  // cabin
  rect(c, 196, 300, 188, 118, '#8c5a3c', 6);
  for (let y = 316; y < 414; y += 18) line(c, 196, y, 384, y, '#75503a', 3);
  poly(c, [[180, 306], [290, 222], [400, 306]], '#6b4632');
  poly(c, [[180, 306], [290, 222], [400, 306], [384, 306], [290, 240], [196, 306]], '#ffffff');
  rect(c, 336, 238, 26, 48, '#7d8a96', 3);
  ell(c, 350, 224, 13, 10, 'rgba(255,255,255,.9)'); ell(c, 362, 204, 17, 12, 'rgba(255,255,255,.75)'); ell(c, 378, 182, 21, 14, 'rgba(255,255,255,.55)');
  // windows (diff: right window dark on the right panel)
  for (const [x, lit] of [[220, true], [326, !v]]) {
    rect(c, x, 326, 38, 42, lit ? '#ffd76a' : '#37424e', 4);
    line(c, x + 19, 326, x + 19, 368, '#6b4632', 4); line(c, x, 347, x + 38, 347, '#6b4632', 4);
    rect(c, x - 4, 322, 46, 8, '#ffffff', 4);
  }
  rect(c, 272, 336, 40, 82, '#5a4030', 14); circ(c, 304, 378, 4, '#ffd76a');
  // wreath (diff: bow colour)
  c.strokeStyle = '#2e6b4f'; c.lineWidth = 9; c.beginPath(); c.arc(292, 362, 15, 0, 7); c.stroke();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; circ(c, 292 + Math.cos(a) * 15, 362 + Math.sin(a) * 15, 3.4, '#e2483d'); }
  poly(c, [[292, 380], [278, 372], [280, 388]], v ? '#37b6a8' : '#e2483d');
  poly(c, [[292, 380], [306, 372], [304, 388]], v ? '#37b6a8' : '#e2483d');
  // string lights along the roof (diff: one bulb colour)
  const bulbCols = ['#ffd76a', '#e88ca0', '#7ccbe4', '#8fce6e'];
  for (let i = 0; i <= 10; i++) {
    const x = 192 + i * 19.6, y = 300 - Math.abs(i - 5) * -1 - (5 - Math.abs(i - 5)) * 13 + Math.sin(i * 1.2) * 3;
    circ(c, x, 306 - (5 - Math.abs(i - 5)) * 14 + 8, 5, (v && i === 7) ? '#ffffff' : bulbCols[i % 4]);
  }
  // snowman (diff: scarf colour + carrot)
  circ(c, 96, 472, 34, '#ffffff'); circ(c, 96, 418, 24, '#ffffff'); circ(c, 96, 380, 17, '#ffffff');
  circ(c, 90, 376, 2.6, '#37424e'); circ(c, 102, 376, 2.6, '#37424e');
  poly(c, [[96, 382], [96, 388], [118, 386]], '#f2782c');
  rect(c, 76, 392, 40, 11, v ? '#37b6a8' : '#e2483d', 5);
  rect(c, 104, 398, 12, 30, v ? '#2b9488' : '#c23a30', 5);
  line(c, 74, 420, 44, 398, '#6b4632', 5); line(c, 118, 420, 148, 402, '#6b4632', 5);
  circ(c, 96, 414, 3.4, '#37424e'); circ(c, 96, 430, 3.4, '#37424e');
  // sled (diff: present on it)
  line(c, 420, 486, 516, 486, '#8c5a3c', 6);
  c.strokeStyle = '#8c5a3c'; c.lineWidth = 6; c.beginPath(); c.arc(516, 478, 9, -1.4, 1.6); c.stroke();
  for (let i = 0; i < 4; i++) rect(c, 428 + i * 22, 462, 16, 22, '#c65b4a', 3);
  if (!v) { rect(c, 452, 424, 38, 38, '#37b6a8', 4); rect(c, 467, 424, 8, 38, '#ffd76a'); rect(c, 452, 439, 38, 8, '#ffd76a'); }
  // skis leaning (diff: colour)
  line(c, 404, 418, 428, 330, v ? '#e2483d' : '#f2c14e', 7);
  line(c, 420, 418, 444, 330, v ? '#e2483d' : '#f2c14e', 7);
  // footprints + lantern
  for (let i = 0; i < 6; i++) ell(c, 268 + (i % 2) * 16, 436 + i * 13, 7, 4, '#b9cfe8', .4);
  line(c, 176, 470, 176, 404, '#37424e', 5); lantern(c, 176, 392, .85, '#ffb84d');
}

// ------------------------------------------------------------------ 5 Market
function drawMarket(c, v, t) {
  rect(c, 0, 0, 560, 520, grad(c, 0, 0, 0, 340, [[0, '#1d2440'], [1, '#4a3a6b']]));
  for (let i = 0; i < 36; i++) circ(c, (i * 97) % 550 + 5, (i * 53) % 130 + 6, 1.7, 'rgba(255,255,255,.8)');
  circ(c, 506, 56, 24, '#fdf3d8'); circ(c, 518, 48, 20, '#232c4c');
  // buildings
  const blds = [[0, 120, 120, '#3a3358'], [118, 92, 104, '#463a66'], [340, 100, 110, '#3a3358'], [448, 128, 112, '#463a66']];
  for (const [x, y, w, col] of blds) {
    rect(c, x, y, w, 250, col);
    for (let wy = y + 24; wy < 330; wy += 44) for (let wx = x + 16; wx < x + w - 20; wx += 36)
      rect(c, wx, wy, 20, 26, ((wx + wy) % 3) ? '#ffd76a' : '#2b3350', 3);
  }
  rect(c, 0, 438, 560, 82, '#4a3a52');
  for (let x = 0; x < 560; x += 64) line(c, x, 520, x + 30, 438, '#3d2f45', 3);
  ell(c, 280, 470, 260, 30, 'rgba(255,190,100,.14)');
  // lantern strings (diff: one lantern colour)
  for (const [y0, sag] of [[66, 44], [118, 38]]) {
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, y0); c.quadraticCurveTo(280, y0 + sag * 2, 566, y0); c.stroke();
    const cols = ['#e2483d', '#f2a65a', '#ffd76a', '#e88ca0', '#37b6a8'];
    for (let i = 0; i < 9; i++) {
      const u = (i + .5) / 9, x = u * 560, y = y0 + sag * 2 * 2 * u * (1 - u) + 16;
      let col = cols[i % 5];
      if (v && y0 === 66 && i === 4) col = '#8ecae6';
      lantern(c, x, y, .78, col);
    }
  }
  // stalls
  const stall = (x, awnA, awnB) => {
    rect(c, x, 330, 196, 112, '#6b4632', 6);
    rect(c, x - 8, 318, 212, 18, '#8c5a3c', 6);
    line(c, x + 8, 330, x + 8, 238, '#5a4030', 7); line(c, x + 188, 330, x + 188, 238, '#5a4030', 7);
    for (let i = 0; i < 7; i++) poly(c, [[x - 14 + i * 32, 238], [x + 18 + i * 32, 238], [x + 8 + i * 32, 276], [x - 22 + i * 32, 276]], i % 2 ? awnB : awnA);
    for (let i = 0; i < 7; i++) circ(c, x - 6 + i * 32, 278, 9, i % 2 ? awnB : awnA);
  };
  stall(26, '#e2483d', '#ffffff');
  stall(338, '#37b6a8', '#ffffff');
  // fruit crates left (diff: apple colour in one crate)
  const crate = (x, y, col) => {
    rect(c, x, y, 54, 30, '#a9714b', 4);
    for (let i = 0; i < 4; i++) circ(c, x + 10 + i * 12, y - 2, 8, col);
    for (let i = 0; i < 3; i++) circ(c, x + 16 + i * 12, y - 13, 8, col);
  };
  crate(40, 306, v ? '#8fce6e' : '#e2483d'); crate(104, 306, '#f2a65a'); crate(168, 306, '#f2c14e');
  crate(52, 402, '#b388eb'); crate(126, 402, '#e88ca0');
  // jars + bowls right stall (diff: bowl count)
  for (const [x, col] of [[366, '#e88ca0'], [404, '#f2c14e'], [442, '#8ecae6']]) {
    rect(c, x - 14, 272, 28, 46, 'rgba(255,255,255,.5)', 6); rect(c, x - 11, 284, 22, 31, col, 5);
    rect(c, x - 15, 264, 30, 9, '#8c5a3c', 4);
  }
  const bowls = v ? [486] : [486, 516];
  for (const x of bowls) { poly(c, [[x - 18, 296], [x + 18, 296], [x + 11, 318], [x - 11, 318]], '#f4f1e8'); ell(c, x, 296, 18, 5, '#e2483d'); }
  // hanging sign (diff: character star vs moon)
  rect(c, 240, 196, 80, 104, '#7a3b2e', 8); rect(c, 248, 204, 64, 88, '#8c4a34', 6);
  line(c, 256, 196, 240, 168, '#d9c294', 3); line(c, 304, 196, 320, 168, '#d9c294', 3);
  if (v) { circ(c, 280, 240, 17, '#ffd76a'); circ(c, 290, 233, 14, '#8c4a34'); }
  else star(c, 280, 240, 19, '#ffd76a');
  c.fillStyle = '#ffe9a8'; c.font = 'bold 17px Georgia,serif'; c.textAlign = 'center';
  c.fillText('NIGHT', 280, 282);
  // centre table with teapot + cups (diff: steam / teapot colour)
  rect(c, 226, 386, 108, 14, '#8c5a3c', 5); rect(c, 240, 400, 12, 44, '#6b4632'); rect(c, 308, 400, 12, 44, '#6b4632');
  ell(c, 268, 366, 26, 20, v ? '#e88ca0' : '#37b6a8');
  poly(c, [[244, 362], [226, 350], [244, 376]], v ? '#d9779b' : '#2b9488');
  c.strokeStyle = v ? '#d9779b' : '#2b9488'; c.lineWidth = 6;
  c.beginPath(); c.arc(294, 364, 13, -1.2, 1.2); c.stroke();
  circ(c, 268, 344, 6, '#37424e');
  if (!v) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(232, 344); c.quadraticCurveTo(226, 330, 234, 318); c.stroke(); }
  for (const x of [310, 326]) { rect(c, x - 8, 372, 16, 13, '#f4f1e8', 3); ell(c, x, 372, 8, 3, '#c9853f'); }
  // cat silhouette on crates (diff: present only left)
  if (!v) {
    ell(c, 162, 388, 24, 13, '#23202e'); circ(c, 142, 374, 12, '#23202e');
    poly(c, [[134, 366], [136, 354], [144, 363]], '#23202e'); poly(c, [[146, 363], [154, 354], [155, 367]], '#23202e');
    circ(c, 138, 373, 2, '#ffd76a'); circ(c, 147, 373, 2, '#ffd76a');
    c.strokeStyle = '#23202e'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(184, 384); c.quadraticCurveTo(206, 372, 198, 352); c.stroke();
  }
  // paper umbrella right (diff: colour)
  line(c, 492, 452, 478, 368, '#8c5a3c', 5);
  c.fillStyle = v ? '#b388eb' : '#e2483d';
  c.beginPath(); c.arc(478, 374, 62, Math.PI, 0);
  for (let i = 0; i < 4; i++) c.arc(447 + i * 21, 374, 10.5, Math.PI, 0, true);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
  for (const dx of [-40, -20, 0, 20, 40]) { c.beginPath(); c.moveTo(478, 316); c.lineTo(478 + dx * 1.45, 372); c.stroke(); }
  // stools + string of bulbs on stalls
  for (const x of [252, 300]) { rect(c, x, 448, 34, 10, '#a9714b', 4); rect(c, x + 4, 458, 8, 22, '#8c5a3c'); rect(c, x + 22, 458, 8, 22, '#8c5a3c'); }
}

// ------------------------------------------------------------------ 6 Reef
function drawReef(c, v, t) {
  rect(c, 0, 0, 560, 520, grad(c, 0, 0, 0, 520, [[0, '#37b6d6'], [.55, '#1a7fa8'], [1, '#0d4d73']]));
  // light rays
  c.fillStyle = 'rgba(255,255,255,.13)';
  for (const x of [60, 170, 300, 430]) poly(c, [[x, 0], [x + 44, 0], [x + 96, 330], [x + 30, 330]], 'rgba(255,255,255,.12)');
  ell(c, 280, 8, 300, 26, 'rgba(255,255,255,.35)');
  // distant silhouettes
  ell(c, 90, 430, 120, 60, 'rgba(13,77,115,.55)'); ell(c, 500, 420, 110, 66, 'rgba(13,77,115,.55)');
  // sandy floor
  poly(c, [[0, 452], [140, 430], [300, 448], [440, 432], [560, 450], [560, 520], [0, 520]], '#ecd9a8');
  ell(c, 120, 486, 90, 18, '#e2c98f'); ell(c, 420, 492, 110, 18, '#e2c98f');
  // seaweed
  const weed = (x, h, col) => {
    c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 470);
    c.bezierCurveTo(x - 16, 470 - h * .4, x + 16, 470 - h * .7, x + Math.sin(t + x) * 6, 470 - h);
    c.stroke();
  };
  weed(36, 150, '#2e9c6b'); weed(62, 110, '#37b67e'); weed(516, 160, '#2e9c6b'); weed(490, 116, '#37b67e'); weed(300, 84, '#2e9c6b');
  // coral fans + branches
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineWidth = 8 * s; c.lineCap = 'round';
    const branch = (bx, by, a, len, w) => {
      if (len < 12 * s) { circ(c, bx, by, 5 * s, col); return; }
      const nx = bx + Math.sin(a) * len, ny = by - Math.cos(a) * len;
      c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.lineTo(nx, ny); c.stroke();
      branch(nx, ny, a - .5, len * .72, w * .75); branch(nx, ny, a + .45, len * .72, w * .75);
    };
    branch(x, y, 0, 44 * s, 9 * s);
  };
  coral(138, 468, 1.05, '#ff8c69'); coral(452, 472, 1, '#e88ca0'); coral(196, 478, .7, '#f2a65a');
  // anemone (diff: colour)
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i - 5.5) * .22;
    line(c, 356, 470, 356 + Math.cos(a) * 34, 470 + Math.sin(a) * 34, v ? '#8ecae6' : '#b388eb', 7);
    circ(c, 356 + Math.cos(a) * 36, 470 + Math.sin(a) * 36, 5, v ? '#cdeef2' : '#d8bfff');
  }
  ell(c, 356, 474, 26, 12, v ? '#5aa9c9' : '#9775c9');
  // fish school (diff: one fish colour)
  const fish = (x, y, s, col, flip = 1) => {
    ell(c, x, y, 22 * s, 12 * s, col);
    poly(c, [[x - 20 * s * flip, y], [x - 36 * s * flip, y - 13 * s], [x - 36 * s * flip, y + 13 * s]], col);
    circ(c, x + 12 * s * flip, y - 3 * s, 3 * s, '#12303f');
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3 * s;
    c.beginPath(); c.arc(x + 2 * s * flip, y, 9 * s, -1, 1); c.stroke();
  };
  const school = [[120, 120], [176, 96], [232, 122], [150, 162], [212, 168], [268, 96]];
  school.forEach(([x, y], i) => fish(x, y, .9, (v && i === 2) ? '#37b6a8' : '#f2c14e'));
  fish(440, 150, 1.15, '#ff8c69', -1); fish(392, 196, .85, '#e88ca0', -1);
  // turtle (diff: shell pattern spot)
  ell(c, 150, 300, 58, 38, '#4a9c59'); ell(c, 150, 294, 48, 30, '#5db373');
  circ(c, 214, 288, 17, '#7cc48a'); circ(c, 220, 284, 3, '#12303f');
  ell(c, 108, 336, 22, 10, '#7cc48a', .6); ell(c, 196, 334, 22, 10, '#7cc48a', -.6);
  for (const [x, y, r] of [[128, 282, 13], [162, 276, 11], [146, 306, 12], [180, 300, 9]])
    { c.strokeStyle = '#3e8e5a'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  if (!v) star(c, 150, 290, 11, '#ffd76a');
  // octopus (diff: bow)
  ell(c, 452, 330, 40, 36, '#e88ca0');
  for (let i = 0; i < 5; i++) {
    c.strokeStyle = '#e88ca0'; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(424 + i * 14, 358);
    c.quadraticCurveTo(418 + i * 16, 392, 432 + i * 13 + (i % 2) * 10, 402); c.stroke();
  }
  circ(c, 438, 326, 5, '#12303f'); circ(c, 466, 326, 5, '#12303f');
  ell(c, 428, 342, 8, 5, '#f6c6d8'); ell(c, 476, 342, 8, 5, '#f6c6d8');
  c.strokeStyle = '#c25a7d'; c.lineWidth = 3;
  c.beginPath(); c.arc(452, 338, 9, .3, Math.PI - .3); c.stroke();
  if (!v) { poly(c, [[478, 300], [462, 290], [464, 308]], '#e2483d'); poly(c, [[478, 300], [494, 290], [492, 308]], '#e2483d'); circ(c, 478, 300, 5, '#c23a30'); }
  // treasure chest (diff: open glow / coins)
  rect(c, 238, 428, 84, 52, '#8c5a3c', 6);
  poly(c, [[238, 432], [322, 432], [312, 404], [248, 404]], '#a9714b');
  rect(c, 272, 404, 16, 76, '#f2c14e'); circ(c, 280, 446, 9, '#ffd76a'); circ(c, 280, 446, 4, '#8c5a3c');
  if (!v) for (const [x, y] of [[252, 402], [280, 394], [306, 402], [266, 388], [294, 388]]) circ(c, x, y, 9, '#ffd76a');
  // starfish (diff: colour), shell, pearl clam (diff: pearl)
  star(c, 84, 492, 22, v ? '#37b6a8' : '#ff8c69');
  for (let i = 0; i < 5; i++) circ(c, 84 + Math.cos(i * 1.26) * 10, 492 + Math.sin(i * 1.26) * 10, 2.4, 'rgba(255,255,255,.7)');
  ell(c, 168, 494, 24, 16, '#f6c6d8');
  c.strokeStyle = '#e88ca0'; c.lineWidth = 3;
  for (const dx of [-14, -7, 0, 7, 14]) { c.beginPath(); c.moveTo(168, 506); c.lineTo(168 + dx, 482); c.stroke(); }
  ell(c, 420, 486, 34, 16, '#c39bd3'); ell(c, 420, 466, 34, 15, '#d8bfff', -.25);
  if (!v) { circ(c, 420, 478, 11, '#ffffff'); circ(c, 416, 474, 4, '#e8f4f8'); }
  // bubbles (diff: a bubble cluster)
  const bubbles = [[330, 240, 7], [348, 208, 5], [338, 176, 9], [96, 220, 6], [112, 188, 4]];
  for (const [x, y, r] of bubbles) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + Math.sin(t * 1.6 + x) * 3, r, 0, 7); c.stroke(); }
  if (!v) for (const [x, y, r] of [[492, 250, 8], [508, 218, 6], [498, 186, 10]]) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  // seahorse (diff: present only left)
  if (!v) {
    c.strokeStyle = '#f2a65a'; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(64, 330); c.quadraticCurveTo(92, 356, 76, 388); c.quadraticCurveTo(64, 410, 86, 414); c.stroke();
    circ(c, 62, 322, 14, '#f2a65a'); poly(c, [[52, 318], [30, 326], [52, 334]], '#f2a65a');
    circ(c, 58, 318, 3, '#12303f');
    poly(c, [[76, 344], [100, 330], [96, 358]], 'rgba(242,193,78,.8)');
  }
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', sub: 'A sleepy port wakes up', time: 120, draw: drawHarbor,
    diffs: [
      { x: 88, y: 82, r: 52, label: 'the halo ring around the sun' },
      { x: 262, y: 152, r: 34, label: 'a seagull' },
      { x: 128, y: 191, r: 36, label: 'the flag on the middle house' },
      { x: 484, y: 168, r: 40, label: 'the lighthouse lamp colour' },
      { x: 268, y: 343, r: 40, label: 'the red stripe on the sail' },
      { x: 410, y: 438, r: 40, label: 'the middle barrel' },
    ],
  },
  {
    id: 'bakery', name: 'The Cozy Bakery', sub: 'Warm bread, one sly cat', time: 125, draw: drawBakery,
    diffs: [
      { x: 472, y: 96, r: 50, label: 'the clock hands' },
      { x: 316, y: 146, r: 34, label: 'the star on the menu board' },
      { x: 280, y: 48, r: 42, label: 'the middle lamp shade' },
      { x: 400, y: 196, r: 40, label: 'a loaf on the top shelf' },
      { x: 344, y: 268, r: 38, label: 'a jar on the lower shelf' },
      { x: 150, y: 276, r: 38, label: 'the cherry on the big cake' },
      { x: 70, y: 470, r: 44, label: "the cat's collar" },
    ],
  },
  {
    id: 'garden', name: 'Enchanted Garden', sub: 'Ducks, sunflowers and a hive', time: 130, draw: drawGarden,
    diffs: [
      { x: 84, y: 246, r: 52, label: 'apples on the left tree' },
      { x: 160, y: 176, r: 40, label: 'the butterfly' },
      { x: 150, y: 286, r: 40, label: 'the birdhouse roof' },
      { x: 118, y: 470, r: 46, label: 'a duckling on the pond' },
      { x: 218, y: 462, r: 46, label: 'the watering can colour' },
      { x: 452, y: 408, r: 44, label: 'the middle sunflower' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Cabin', sub: 'First snow, warm windows', time: 140, draw: drawAlpine,
    diffs: [
      { x: 82, y: 72, r: 48, label: 'the moon shape' },
      { x: 345, y: 347, r: 44, label: 'the right cabin window' },
      { x: 292, y: 372, r: 40, label: 'the wreath bow' },
      { x: 330, y: 282, r: 40, label: 'a bulb on the roof lights' },
      { x: 96, y: 402, r: 50, label: "the snowman's scarf" },
      { x: 471, y: 443, r: 46, label: 'the present on the sled' },
      { x: 424, y: 374, r: 48, label: 'the skis by the door' },
    ],
  },
  {
    id: 'market', name: 'Night Market', sub: 'Lanterns, fruit and tea', time: 150, draw: drawMarket,
    diffs: [
      { x: 280, y: 126, r: 46, label: 'the middle lantern on the top string' },
      { x: 67, y: 300, r: 46, label: 'the apples in the first crate' },
      { x: 280, y: 240, r: 46, label: 'the sign in the middle' },
      { x: 501, y: 304, r: 44, label: 'a bowl on the right stall' },
      { x: 262, y: 360, r: 48, label: 'the teapot' },
      { x: 162, y: 376, r: 46, label: 'the cat on the crates' },
      { x: 478, y: 352, r: 52, label: 'the paper umbrella' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', sub: 'The deep end of the pool', time: 165, draw: drawReef,
    diffs: [
      { x: 232, y: 122, r: 46, label: 'a fish in the school' },
      { x: 150, y: 290, r: 50, label: "the star on the turtle's shell" },
      { x: 62, y: 362, r: 52, label: 'the seahorse' },
      { x: 478, y: 300, r: 42, label: "the octopus's bow" },
      { x: 280, y: 400, r: 48, label: 'coins on the treasure chest' },
      { x: 356, y: 448, r: 48, label: 'the anemone colour' },
      { x: 84, y: 492, r: 40, label: 'the starfish colour' },
      { x: 420, y: 476, r: 44, label: 'the pearl in the clam' },
      { x: 498, y: 218, r: 48, label: 'a cluster of bubbles' },
    ],
  },
];

// scenes.js — the four Mirror Worlds pictures.
//
// Every scene is ONE painter function called twice per frame: once with
// alt=false (the original) and once with alt=true (the mirror world).
// A difference is a single-point parameter choice inside that painter —
// `alt ? mirrorVersion : originalVersion` — at a known spot, so every
// other pixel is guaranteed identical, including animation: both passes
// receive the same clock value and reset the same seeded RNG.
//
// diffs[] lists each spot in scene coordinates (640×560) with a click
// radius and a human label used for the "found it" message.

'use strict';

/* ======================================================================
   Level 1 — Hilltop Observatory (6 differences)
   ====================================================================== */
function paintObservatory(ctx, alt, t) {
  skyFill(ctx, [[0, '#0b1035'], [0.45, '#1d2560'], [0.78, '#3d2f6e'], [1, '#5a3a72']]);

  // Star field + milky way, identical on both sides (seeded).
  const rng = makeRng(1101);
  for (let i = 0; i < 150; i++) {
    const x = rng() * W, y = rng() * 360, r = rng() * 1.7 + 0.4;
    const tw = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
    circle(ctx, x, y, r, `rgba(255,250,230,${(0.35 + rng() * 0.6) * tw})`);
  }
  ctx.save();
  ctx.translate(300, 150); ctx.rotate(-0.5);
  const mw = ctx.createLinearGradient(0, -46, 0, 46);
  mw.addColorStop(0, 'rgba(190,200,255,0)');
  mw.addColorStop(0.5, 'rgba(190,200,255,0.16)');
  mw.addColorStop(1, 'rgba(190,200,255,0)');
  ctx.fillStyle = mw;
  ctx.fillRect(-420, -46, 840, 92);
  ctx.restore();
  sparkle(ctx, 84, 210, 9, 'rgba(255,240,200,0.9)');
  sparkle(ctx, 452, 64, 7, 'rgba(255,240,200,0.8)');
  sparkle(ctx, 596, 238, 8, 'rgba(255,240,200,0.85)');

  // DIFF 1 — comet streaking over the hills (mirror: empty sky).
  if (!alt) {
    const tail = ctx.createLinearGradient(196, 76, 104, 134);
    tail.addColorStop(0, 'rgba(170,240,255,0.95)');
    tail.addColorStop(1, 'rgba(170,240,255,0)');
    ctx.strokeStyle = tail;
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(196, 76); ctx.lineTo(104, 134); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(192, 84); ctx.lineTo(116, 132); ctx.stroke();
    glow(ctx, 198, 74, 30, 'rgba(190,245,255,0.85)');
    circle(ctx, 198, 74, 7, '#eafcff');
  }

  // DIFF 2 — crescent moon (mirror: full moon with craters).
  glow(ctx, 528, 92, 86, 'rgba(255,238,190,0.5)');
  circle(ctx, 528, 92, 34, '#f7ead0');
  if (!alt) {
    circle(ctx, 512, 80, 30, '#141a4a'); // shadow bite -> crescent
  } else {
    circle(ctx, 516, 82, 6, '#e3d3ae');
    circle(ctx, 540, 104, 8, '#e3d3ae');
    circle(ctx, 530, 74, 4.5, '#e8dab8');
    circle(ctx, 508, 106, 4, '#e8dab8');
  }

  // Hills.
  ridge(ctx, 392, 26, 1.2, '#2c2a5e');
  ridge(ctx, 448, 20, 4.0, '#1e1c44');
  pine(ctx, 36, 452, 96, '#171538');
  pine(ctx, 600, 446, 84, '#171538');
  pine(ctx, 556, 458, 64, '#1b1940');

  // Observatory: stone drum, ribbed dome, open slit.
  rect(ctx, 252, 356, 176, 118, '#4b4470');
  rect(ctx, 252, 356, 176, 12, '#5d5585');
  for (let i = 0; i < 5; i++) rect(ctx, 268 + i * 34, 392, 18, 52, '#3d3763');
  roundRect(ctx, 322, 414, 36, 60, 16, '#2c2750'); // door
  circle(ctx, 350, 446, 3.5, '#ffc94d');
  roundRect(ctx, 276, 380, 22, 30, 9, '#ffd97a'); // lit windows (same both sides)
  roundRect(ctx, 382, 380, 22, 30, 9, '#ffd97a');
  line(ctx, 287, 380, 287, 410, '#8a6a1f', 3);
  line(ctx, 393, 380, 393, 410, '#8a6a1f', 3);

  const domeGrad = ctx.createLinearGradient(245, 260, 435, 360);
  domeGrad.addColorStop(0, '#8f97c4');
  domeGrad.addColorStop(0.55, '#5d639a');
  domeGrad.addColorStop(1, '#3c4176');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(340, 358, 96, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  for (let i = -3; i <= 3; i++) { // dome ribs
    ctx.strokeStyle = 'rgba(30,32,70,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(340, 358, Math.abs(i) * 27 + 6, 96, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // Slit opening the telescope pokes through.
  poly(ctx, [[352, 262], [392, 268], [378, 358], [348, 358]], '#14122e');

  // DIFF 3 — telescope tube: crimson (mirror: teal).
  ctx.save();
  ctx.translate(362, 330);
  ctx.rotate(-0.72);
  const tube = alt ? '#159a8c' : '#c73e54';
  const tubeDark = alt ? '#0d6e63' : '#93293d';
  roundRect(ctx, -16, -128, 34, 118, 10, tube);
  roundRect(ctx, -16, -128, 12, 118, 6, 'rgba(255,255,255,0.28)');
  rect(ctx, -20, -96, 42, 12, '#e8b64c');
  rect(ctx, -20, -46, 42, 12, '#e8b64c');
  roundRect(ctx, -13, -146, 28, 22, 7, tubeDark);
  ellipse(ctx, 1, -146, 14, 6, '#bfe9ff');
  roundRect(ctx, -8, -14, 18, 30, 6, '#33305a'); // eyepiece mount
  ctx.restore();
  circle(ctx, 362, 332, 17, '#2c2750');
  circle(ctx, 362, 332, 8, '#e8b64c');

  // Flag on the dome (same both sides, ripples with the shared clock).
  line(ctx, 340, 262, 340, 214, '#d9d4c5', 4);
  const ripple = Math.sin(t * 3.2) * 4;
  poly(ctx, [[340, 214], [374, 222 + ripple], [340, 234]], '#ffc94d');
  star(ctx, 352, 224 + ripple * 0.5, 6, '#7a4a00');

  // Astronomer's cottage, lower left.
  rect(ctx, 78, 404, 122, 78, '#5a4668');
  poly(ctx, [[64, 408], [139, 356], [214, 408]], '#33284f');
  poly(ctx, [[64, 408], [139, 356], [214, 408], [196, 408], [139, 370], [82, 408]], '#443563');
  rect(ctx, 172, 362, 18, 34, '#4a3a5c'); // chimney
  for (let i = 0; i < 3; i++) { // smoke puffs, synced
    const p = ((t * 0.14 + i / 3) % 1);
    circle(ctx, 181 + p * 26, 352 - p * 52, 6 + p * 11, `rgba(220,218,240,${0.5 * (1 - p)})`);
  }
  roundRect(ctx, 122, 436, 30, 46, 12, '#3a2c4e'); // door
  circle(ctx, 146, 460, 3, '#ffc94d');
  // DIFF 4 — cottage window: warmly lit (mirror: dark).
  roundRect(ctx, 86, 420, 26, 32, 6, alt ? '#241d3d' : '#ffca6a');
  if (!alt) glow(ctx, 99, 436, 34, 'rgba(255,190,90,0.55)');
  line(ctx, 99, 420, 99, 452, '#5a4668', 3);
  line(ctx, 86, 436, 112, 436, '#5a4668', 3);
  roundRect(ctx, 162, 420, 26, 32, 6, '#ffca6a'); // second window always lit
  line(ctx, 175, 420, 175, 452, '#5a4668', 3);

  // Owl on a branch, upper left (identical both sides, blinks in sync).
  curve(ctx, -6, 300, 60, 282, 128, 296, '#241d3d', 11);
  curve(ctx, 52, 290, 84, 268, 118, 262, '#241d3d', 6);
  ellipse(ctx, 74, 262, 17, 21, '#6b4f8f');
  ellipse(ctx, 74, 270, 11, 13, '#cbb8e8');
  circle(ctx, 67, 250, 6.5, '#fff6e0');
  circle(ctx, 81, 250, 6.5, '#fff6e0');
  const blink = (t % 3.4) > 3.22;
  if (blink) {
    line(ctx, 62, 250, 72, 250, '#33284f', 2.5);
    line(ctx, 76, 250, 86, 250, '#33284f', 2.5);
  } else {
    circle(ctx, 67, 250, 3, '#241d3d');
    circle(ctx, 81, 250, 3, '#241d3d');
  }
  poly(ctx, [[70, 257], [78, 257], [74, 263]], '#ffb03a');
  poly(ctx, [[60, 244], [66, 232], [70, 243]], '#6b4f8f');
  poly(ctx, [[78, 243], [82, 232], [88, 244]], '#6b4f8f');

  // Foreground meadow, winding path, lanterns.
  waveBand(ctx, 486, 7, 260, 0.6, '#232052');
  ctx.fillStyle = '#3d3768';
  ctx.beginPath();
  ctx.moveTo(322, 474);
  ctx.quadraticCurveTo(300, 520, 268, 560);
  ctx.lineTo(356, 560);
  ctx.quadraticCurveTo(344, 518, 356, 474);
  ctx.closePath();
  ctx.fill();

  function lantern(x, y, lit) {
    line(ctx, x, y + 34, x, y, '#171538', 5);
    if (lit) glow(ctx, x, y - 8, 40, 'rgba(255,200,100,0.65)');
    roundRect(ctx, x - 10, y - 20, 20, 24, 5, lit ? '#ffd97a' : '#2c2750');
    poly(ctx, [[x - 13, y - 20], [x + 13, y - 20], [x, y - 30]], '#171538');
    rect(ctx, x - 10, y + 2, 20, 4, '#171538');
  }
  lantern(300, 502, true);
  // DIFF 5 — path lantern: glowing (mirror: snuffed out).
  lantern(238, 486, !alt);
  lantern(404, 508, true);

  // DIFF 6 — tall pine on the right (mirror: only a shrub).
  if (!alt) {
    pine(ctx, 566, 512, 150, '#1d1a48');
    pine(ctx, 566, 512, 150, 'rgba(90,80,160,0.25)');
  } else {
    ellipse(ctx, 566, 500, 34, 18, '#262257');
    ellipse(ctx, 546, 508, 22, 13, '#2c2866');
    ellipse(ctx, 588, 508, 22, 13, '#2c2866');
  }
  pine(ctx, 470, 516, 92, '#1d1a48');
  pine(ctx, 44, 530, 110, '#1d1a48');

  // Fireflies drifting on the shared clock.
  const frng = makeRng(77);
  for (let i = 0; i < 16; i++) {
    const fx = 30 + frng() * 580;
    const fy = 440 + frng() * 100;
    const ph = frng() * Math.PI * 2;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + ph));
    circle(ctx, fx + Math.sin(t + ph) * 9, fy + Math.cos(t * 0.8 + ph) * 6, 2.4,
      `rgba(255,230,140,${a})`);
  }
}

/* ======================================================================
   Level 2 — Coral Reef (7 differences)
   ====================================================================== */
function paintReef(ctx, alt, t) {
  skyFill(ctx, [[0, '#7fd4e8'], [0.35, '#2e9ec4'], [0.75, '#146a9e'], [1, '#0b4a78']]);

  // Sun rays slanting through the water (shared clock).
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 128 + Math.sin(t * 0.5 + i) * 8;
    const g = ctx.createLinearGradient(x, 0, x + 90, 430);
    g.addColorStop(0, 'rgba(255,250,200,0.34)');
    g.addColorStop(1, 'rgba(255,250,200,0)');
    ctx.fillStyle = g;
    poly(ctx, [[x, 0], [x + 44, 0], [x + 134, 430], [x + 62, 430]], g);
  }
  ctx.restore();

  // Plankton sparkle, seeded identically.
  const rng = makeRng(2202);
  for (let i = 0; i < 90; i++) {
    circle(ctx, rng() * W, rng() * 470, rng() * 1.8 + 0.5, 'rgba(230,250,255,0.5)');
  }

  // Distant reef silhouettes.
  ridge(ctx, 430, 30, 2.2, 'rgba(10,70,110,0.55)');
  ridge(ctx, 478, 18, 5.1, 'rgba(8,58,94,0.7)');

  // DIFF 1 — jellyfish drifting top right (mirror: open water).
  if (!alt) {
    const jy = 118 + Math.sin(t * 1.3) * 7;
    glow(ctx, 528, jy, 58, 'rgba(255,170,220,0.45)');
    ctx.fillStyle = 'rgba(255,158,205,0.92)';
    ctx.beginPath();
    ctx.arc(528, jy, 34, Math.PI, 0);
    ctx.quadraticCurveTo(545, jy + 14, 528, jy + 10);
    ctx.quadraticCurveTo(511, jy + 14, 494, jy);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, 514, jy - 14, 10, 6, 'rgba(255,255,255,0.55)', -0.5);
    circle(ctx, 518, jy - 2, 3, '#7a2a55');
    circle(ctx, 538, jy - 2, 3, '#7a2a55');
    for (let i = 0; i < 5; i++) {
      const tx = 502 + i * 13;
      curve(ctx, tx, jy + 10, tx + Math.sin(t * 2.4 + i) * 9, jy + 38,
        tx + Math.sin(t * 2.4 + i + 1) * 12, jy + 66, 'rgba(255,158,205,0.85)', 4);
    }
  }

  // Sea turtle cruising mid-water (identical both sides).
  const bob = Math.sin(t * 1.1) * 6;
  ctx.save();
  ctx.translate(392, 158 + bob);
  const flap = Math.sin(t * 2.2) * 0.35;
  ellipse(ctx, -52, 16, 26, 11, '#3f9e7a', 0.6 + flap);   // rear flipper
  ellipse(ctx, 34, 24, 30, 12, '#35916e', 0.5 - flap);    // front flipper
  ellipse(ctx, 0, 0, 62, 40, '#2e8b66');                  // shell
  ellipse(ctx, 0, -6, 50, 30, '#3fa87c');
  for (const [sx, sy, sr] of [[-26, -12, 13], [4, -20, 15], [30, -8, 12], [-8, 6, 14], [24, 10, 10]]) {
    ellipse(ctx, sx, sy, sr, sr * 0.78, '#26755a');
    ellipse(ctx, sx, sy, sr * 0.55, sr * 0.42, '#57bd8f');
  }
  circle(ctx, 72, -8, 17, '#4cb58a');                     // head
  circle(ctx, 78, -13, 3.4, '#10382a');
  curve(ctx, 80, -2, 86, 1, 90, -3, '#26755a', 2.5);
  ellipse(ctx, 66, 2, 6, 4, 'rgba(255,150,150,0.6)');
  ctx.restore();

  // Fish school. DIFF 2 — the leader: sunny yellow (mirror: blue).
  function fish(x, y, s, color, fin, flip = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip * s, s);
    const wag = Math.sin(t * 6 + x * 0.05) * 4;
    poly(ctx, [[-16, 0], [-30, -11 + wag], [-30, 11 + wag]], fin);
    ellipse(ctx, 0, 0, 20, 12, color);
    poly(ctx, [[-2, -11], [8, -19], [12, -10]], fin);
    circle(ctx, 11, -3, 3.2, '#ffffff');
    circle(ctx, 12, -3, 1.8, '#14324a');
    curve(ctx, 4, -9, 8, 0, 4, 9, 'rgba(20,50,74,0.35)', 2.5);
    ctx.restore();
  }
  const school = [
    [150, 150, 0.85], [118, 186, 0.7], [168, 208, 0.75], [96, 138, 0.6], [196, 132, 0.65],
  ];
  for (const [fx, fy, fs] of school) {
    fish(fx + Math.sin(t * 0.9 + fy) * 6, fy, fs, '#ff9e57', '#e87a35');
  }
  fish(232 + Math.sin(t * 0.9) * 6, 172, 1.05,
    alt ? '#3a86ff' : '#ffd23f', alt ? '#2a63c4' : '#f0a832');
  fish(84, 330 + Math.sin(t * 1.4) * 5, 0.8, '#c77dff', '#9d4edd');
  fish(576, 300 + Math.cos(t * 1.2) * 6, 0.9, '#ff6b9d', '#e04a7d', -1);
  fish(540, 352 + Math.sin(t * 1.5) * 5, 0.65, '#4cc9f0', '#2a9ec4', -1);

  // DIFF 3 — rising bubble column on the left (mirror: none).
  if (!alt) {
    for (let i = 0; i < 6; i++) {
      const p = ((t * 0.16 + i / 6) % 1);
      const bx = 92 + Math.sin(p * 9 + i) * 10;
      const by = 356 - p * 150;
      ring(ctx, bx, by, 5 + p * 8, 'rgba(230,250,255,0.85)', 2.2);
      circle(ctx, bx - 3, by - 3, 2, 'rgba(255,255,255,0.9)');
    }
  }
  // A few stray bubbles elsewhere, same on both sides.
  for (let i = 0; i < 4; i++) {
    const p = ((t * 0.12 + i / 4 + 0.3) % 1);
    ring(ctx, 452 + Math.sin(p * 7) * 8, 420 - p * 190, 4 + p * 6, 'rgba(230,250,255,0.7)', 2);
  }

  // Sandy floor.
  waveBand(ctx, 478, 9, 300, 1.1, '#ecd9a8');
  waveBand(ctx, 512, 7, 220, 3.4, '#e2cb92');
  const srng = makeRng(31);
  for (let i = 0; i < 70; i++) {
    circle(ctx, srng() * W, 486 + srng() * 66, srng() * 2 + 0.6, 'rgba(180,150,90,0.5)');
  }

  // Branching coral helper (recursive-ish, seeded shape).
  function coral(x, baseY, height, color, tip, seed) {
    const r = makeRng(seed);
    function branch(bx, by, len, angle, width, depth) {
      const ex = bx + Math.sin(angle) * len;
      const ey = by - Math.cos(angle) * len;
      line(ctx, bx, by, ex, ey, color, width);
      circle(ctx, ex, ey, width * 0.62, tip);
      if (depth === 0) return;
      branch(ex, ey, len * 0.72, angle - 0.42 - r() * 0.25, width * 0.72, depth - 1);
      branch(ex, ey, len * 0.72, angle + 0.42 + r() * 0.25, width * 0.72, depth - 1);
      if (r() > 0.55) branch(ex, ey, len * 0.6, angle + (r() - 0.5) * 0.4, width * 0.6, depth - 1);
    }
    branch(x, baseY, height * 0.42, 0, 13, 3);
  }
  coral(58, 520, 150, '#ff7b6b', '#ffb3a0', 501);
  coral(600, 528, 132, '#ff9e57', '#ffd0a0', 502);
  coral(430, 534, 92, '#c77dff', '#e3b8ff', 503);

  // Tube sponges + seaweed.
  for (const [x, h, c] of [[150, 64, '#ffd23f'], [172, 44, '#ffb703'], [352, 52, '#ff8fab']]) {
    roundRect(ctx, x - 11, 528 - h, 22, h, 9, c);
    ellipse(ctx, x, 528 - h, 11, 5, 'rgba(90,60,0,0.45)');
  }
  function seaweed(x, baseY, height, color, phase) {
    for (let i = -1; i <= 1; i++) {
      const sway = Math.sin(t * 1.4 + phase + i) * 12;
      curve(ctx, x + i * 9, baseY, x + i * 13 + sway, baseY - height * 0.55,
        x + i * 8 + sway * 1.5, baseY - height, color, 7);
    }
  }
  seaweed(268, 540, 96, '#2a9d6e', 0.4);
  seaweed(566, 544, 78, '#23855e', 2.1);
  seaweed(112, 546, 66, '#2a9d6e', 4.0);

  // DIFF 4 — anemone: pink tentacles (mirror: mint green).
  const anem = alt ? '#3fd8a4' : '#ff7bac';
  const anemTip = alt ? '#b8ffe0' : '#ffd3e2';
  ellipse(ctx, 322, 510, 40, 17, alt ? '#1f8a66' : '#c74a78');
  const arng = makeRng(909);
  for (let i = 0; i < 30; i++) {
    const a = arng() * Math.PI * 2;
    const rr = arng() * 34;
    const tx = 322 + Math.cos(a) * rr;
    const ty = 498 + Math.sin(a) * rr * 0.3;
    const sway = Math.sin(t * 2 + i) * 5;
    const reach = 30 + arng() * 18;
    curve(ctx, tx, 504, tx + sway, ty - reach * 0.55, tx + sway * 1.7, ty - reach, anem, 6.5);
    circle(ctx, tx + sway * 1.7, ty - reach, 5, anemTip);
  }
  // Clownfish hiding in the anemone, same both sides.
  fish(322 + Math.sin(t * 2.6) * 12, 470, 0.55, '#ff8c42', '#ffffff');

  // DIFF 5 — clam with a pearl (mirror: clam shut, no pearl).
  ellipse(ctx, 238, 526, 40, 15, '#8a6fb8');
  if (!alt) {
    ctx.fillStyle = '#a98bd0';
    ctx.beginPath();
    ctx.ellipse(238, 520, 42, 20, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ellipse(ctx, 238, 518, 30, 11, '#f6e3f0');
    glow(ctx, 238, 508, 30, 'rgba(255,240,250,0.8)');
    circle(ctx, 238, 508, 11, '#fff7fb');
    circle(ctx, 234, 504, 3.6, '#ffffff');
  } else {
    ctx.fillStyle = '#a98bd0';
    ctx.beginPath();
    ctx.ellipse(238, 524, 42, 19, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    for (let i = -2; i <= 2; i++) {
      curve(ctx, 238, 526, 238 + i * 16, 512, 238 + i * 19, 508, 'rgba(70,45,110,0.5)', 3);
    }
  }

  // DIFF 6 — starfish: orange (mirror: purple).
  star(ctx, 118, 508, 27, alt ? '#9d4edd' : '#ff8c42', -Math.PI / 2 + 0.3);
  star(ctx, 118, 508, 15, alt ? '#c77dff' : '#ffb703', -Math.PI / 2 + 0.3);
  circle(ctx, 118, 508, 4, '#fff3d6');

  // DIFF 7 — treasure chest: open and glowing (mirror: shut).
  roundRect(ctx, 452, 486, 84, 46, 7, '#7a4a21');
  rect(ctx, 452, 500, 84, 7, '#5d3715');
  rect(ctx, 486, 486, 14, 46, '#e8b64c');
  if (!alt) {
    glow(ctx, 494, 478, 52, 'rgba(255,215,110,0.75)');
    ctx.save();
    ctx.translate(454, 490); ctx.rotate(-0.48);
    roundRect(ctx, 0, -24, 84, 26, 12, '#8a5626');
    rect(ctx, 34, -24, 14, 26, '#e8b64c');
    ctx.restore();
    ellipse(ctx, 494, 488, 38, 12, '#ffd23f');
    for (const [gx, gy] of [[468, 484], [486, 478], [506, 482], [520, 486], [496, 490]]) {
      circle(ctx, gx, gy, 6, '#ffe066');
      circle(ctx, gx - 2, gy - 2, 2, '#fff6c9');
    }
    star(ctx, 478, 472, 7, '#fff3b0');
    star(ctx, 514, 466, 6, '#fff3b0');
  } else {
    ctx.fillStyle = '#8a5626';
    ctx.beginPath();
    ctx.ellipse(494, 488, 42, 24, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    rect(ctx, 486, 464, 14, 26, '#e8b64c');
  }
  roundRect(ctx, 486, 498, 14, 18, 4, '#c9973f');
  circle(ctx, 493, 505, 3.4, '#5d3715');

  // Little crab scuttling on the sand (identical both sides).
  const crabX = 386 + Math.sin(t * 0.7) * 26;
  ellipse(ctx, crabX, 540, 17, 11, '#e4572e');
  circle(ctx, crabX - 6, 530, 3.4, '#ffffff');
  circle(ctx, crabX + 6, 530, 3.4, '#ffffff');
  circle(ctx, crabX - 6, 530, 1.7, '#40200f');
  circle(ctx, crabX + 6, 530, 1.7, '#40200f');
  circle(ctx, crabX - 24, 532, 8, '#f0714a');
  circle(ctx, crabX + 24, 532, 8, '#f0714a');
  for (let i = 0; i < 3; i++) {
    line(ctx, crabX - 14, 544, crabX - 26, 552 + i * 2, '#c94a24', 3.4);
    line(ctx, crabX + 14, 544, crabX + 26, 552 + i * 2, '#c94a24', 3.4);
  }
}

/* ======================================================================
   Level 3 — Alpine Station (8 differences)
   ====================================================================== */
function paintStation(ctx, alt, t) {
  skyFill(ctx, [[0, '#2b3a6e'], [0.42, '#7a5a9e'], [0.72, '#e88ca0'], [1, '#f7c08a']]);
  glow(ctx, 548, 96, 110, 'rgba(255,214,150,0.75)');
  circle(ctx, 548, 96, 34, '#ffe3ae');

  // Snowy peaks.
  function peak(x, baseY, w, h, rock, snow) {
    poly(ctx, [[x - w / 2, baseY], [x, baseY - h], [x + w / 2, baseY]], rock);
    poly(ctx, [
      [x - w * 0.17, baseY - h * 0.66], [x, baseY - h], [x + w * 0.17, baseY - h * 0.66],
      [x + w * 0.07, baseY - h * 0.74], [x, baseY - h * 0.66], [x - w * 0.08, baseY - h * 0.76],
    ], snow);
  }
  peak(96, 360, 320, 238, '#4a4a7e', '#f4ecfa');
  peak(330, 368, 380, 286, '#3d3d6e', '#fbf5ff');
  peak(572, 362, 330, 226, '#524a86', '#f4ecfa');
  ridge(ctx, 398, 16, 0.8, '#5a5a8c');

  // DIFF 1 — one extra bird in the flock (mirror: missing).
  function bird(x, y, s) {
    const flap = Math.sin(t * 7 + x) * 4 * s;
    curve(ctx, x - 13 * s, y + flap, x - 5 * s, y - 5 * s, x, y, '#2c2750', 3);
    curve(ctx, x, y, x + 5 * s, y - 5 * s, x + 13 * s, y + flap, '#2c2750', 3);
  }
  bird(74, 128, 1);
  bird(168, 84, 0.8);
  bird(214, 124, 0.9);
  bird(420, 72, 0.75);
  if (!alt) bird(126, 96, 1.05);

  // Station building with clock tower.
  rect(ctx, 44, 318, 300, 140, '#8a5a44');
  rect(ctx, 44, 318, 300, 14, '#a06a50');
  for (let i = 0; i < 6; i++) rect(ctx, 60 + i * 48, 348, 30, 8, 'rgba(70,40,26,0.35)');
  poly(ctx, [[28, 322], [194, 252], [360, 322]], '#5d3a52');
  poly(ctx, [[28, 322], [194, 252], [360, 322], [338, 322], [194, 266], [50, 322]], '#6e4662');
  // Snow lip on the roof.
  curve(ctx, 44, 314, 194, 250, 344, 314, 'rgba(250,244,255,0.9)', 7);

  // DIFF 2 — chimney smoke (mirror: cold chimney).
  rect(ctx, 88, 262, 24, 44, '#6e4a3a');
  rect(ctx, 84, 256, 32, 10, '#7d5644');
  if (!alt) {
    for (let i = 0; i < 4; i++) {
      const p = ((t * 0.13 + i / 4) % 1);
      circle(ctx, 100 + p * 44, 246 - p * 66, 7 + p * 14, `rgba(245,238,250,${0.65 * (1 - p)})`);
    }
  }

  // Clock tower.
  rect(ctx, 282, 168, 76, 290, '#96644c');
  poly(ctx, [[270, 172], [320, 104], [370, 172]], '#4a3358');
  curve(ctx, 282, 166, 320, 112, 358, 166, 'rgba(250,244,255,0.85)', 6);
  line(ctx, 320, 104, 320, 76, '#d9d4c5', 4);
  const ripple = Math.sin(t * 3.6) * 4;
  poly(ctx, [[320, 76], [352, 84 + ripple], [320, 94]], '#e4572e');
  roundRect(ctx, 306, 268, 28, 44, 13, '#ffd97a'); // tower window
  line(ctx, 320, 268, 320, 312, '#8a5a44', 3);

  // DIFF 3 — the station clock tells a different time.
  circle(ctx, 320, 214, 37, '#f7ead0');
  ring(ctx, 320, 214, 37, '#4a3358', 6);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circle(ctx, 320 + Math.cos(a) * 29, 214 + Math.sin(a) * 29, i % 3 === 0 ? 3 : 1.8, '#4a3358');
  }
  const hourA = alt ? (7.42 / 12) * Math.PI * 2 - Math.PI / 2 : (4 / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = alt ? (25 / 60) * Math.PI * 2 - Math.PI / 2 : -Math.PI / 2;
  line(ctx, 320, 214, 320 + Math.cos(hourA) * 19, 214 + Math.sin(hourA) * 19, '#33284f', 6);
  line(ctx, 320, 214, 320 + Math.cos(minA) * 27, 214 + Math.sin(minA) * 27, '#33284f', 4);
  circle(ctx, 320, 214, 4.5, '#e4572e');

  // Windows + door of the station hall.
  for (const wx of [70, 238]) {
    roundRect(ctx, wx, 362, 44, 58, 8, '#ffd97a');
    line(ctx, wx + 22, 362, wx + 22, 420, '#8a5a44', 4);
    line(ctx, wx, 391, wx + 44, 391, '#8a5a44', 4);
    glow(ctx, wx + 22, 391, 40, 'rgba(255,200,110,0.4)');
  }
  roundRect(ctx, 152, 372, 46, 86, 20, '#4a3358');
  circle(ctx, 188, 418, 4, '#ffc94d');
  rect(ctx, 140, 458, 70, 8, '#6e4a3a');

  // DIFF 4 — hanging sign: round gold star (mirror: square teal board).
  line(ctx, 150, 322, 150, 338, '#33284f', 4);
  if (!alt) {
    circle(ctx, 150, 364, 26, '#e8b64c');
    ring(ctx, 150, 364, 26, '#8a6a1f', 4);
    star(ctx, 150, 364, 15, '#7a4a00');
  } else {
    roundRect(ctx, 124, 338, 52, 52, 8, '#159a8c');
    ctx.strokeStyle = '#0d6e63'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(124, 338, 52, 52, 8); ctx.stroke();
    poly(ctx, [[150, 350], [166, 376], [134, 376]], '#eafffb');
  }

  // Train waiting at the platform (right side).
  rect(ctx, 372, 446, 268, 10, '#3a3a55'); // track bed
  for (let i = 0; i < 9; i++) rect(ctx, 380 + i * 30, 452, 16, 6, '#5a4632');
  line(ctx, 372, 446, 640, 446, '#c9c9d9', 3);
  // Carriage.
  roundRect(ctx, 486, 348, 154, 88, 12, '#2a7d8c');
  rect(ctx, 486, 348, 154, 16, '#1f5f6b');
  rect(ctx, 486, 414, 154, 10, '#e8b64c');
  for (let i = 0; i < 3; i++) {
    // DIFF 5 — middle carriage window lit (mirror: dark).
    const lit = i !== 1 || !alt;
    roundRect(ctx, 502 + i * 46, 376, 34, 34, 7, lit ? '#ffd97a' : '#17333d');
    if (lit) glow(ctx, 519 + i * 46, 393, 30, 'rgba(255,200,110,0.35)');
  }
  // Locomotive.
  roundRect(ctx, 378, 372, 104, 64, 10, '#b23a48');
  rect(ctx, 378, 372, 104, 14, '#8c2b38');
  roundRect(ctx, 440, 330, 42, 52, 8, '#93293d'); // cab
  roundRect(ctx, 448, 340, 26, 26, 6, '#ffd97a');
  rect(ctx, 392, 336, 18, 40, '#3a3a55'); // funnel
  poly(ctx, [[386, 338], [416, 338], [408, 322], [394, 322]], '#3a3a55');
  circle(ctx, 430, 356, 13, '#e8b64c'); // brass dome
  for (let i = 0; i < 3; i++) { // steam puffs, synced
    const p = ((t * 0.2 + i / 3) % 1);
    circle(ctx, 401 - p * 18, 312 - p * 46, 6 + p * 12, `rgba(250,246,255,${0.55 * (1 - p)})`);
  }
  glow(ctx, 382, 404, 34, 'rgba(255,225,150,0.8)');
  circle(ctx, 382, 404, 9, '#fff3c9'); // headlamp
  for (const wx of [404, 452, 516, 584]) {
    circle(ctx, wx, 440, 15, '#26263d');
    circle(ctx, wx, 440, 6, '#8a8aa5');
  }

  // DIFF 6 — signal light: green to go (mirror: red to stop).
  rect(ctx, 356, 330, 7, 128, '#3a3a55');
  roundRect(ctx, 344, 296, 30, 52, 9, '#26263d');
  circle(ctx, 359, 311, 9, alt ? '#ff4757' : '#3a2b33');
  circle(ctx, 359, 333, 9, alt ? '#22392e' : '#2ed573');
  glow(ctx, 359, alt ? 311 : 333, 26, alt ? 'rgba(255,71,87,0.65)' : 'rgba(46,213,115,0.65)');

  // Platform foreground with snow.
  rect(ctx, 0, 466, W, 94, '#6e5a72');
  waveBand(ctx, 474, 5, 240, 0.4, '#f2e9f7');
  rect(ctx, 0, 512, W, 48, '#5d4a63');
  for (let i = 0; i < 8; i++) rect(ctx, i * 84 + 10, 512, 3, 48, 'rgba(40,28,48,0.4)');

  // DIFF 7 — platform lamp: lit (mirror: unlit).
  function platformLamp(x, lit) {
    rect(ctx, x - 3, 420, 6, 112, '#33284f');
    curve(ctx, x, 424, x, 404, x + 16, 398, '#33284f', 5);
    if (lit) glow(ctx, x + 18, 410, 46, 'rgba(255,205,110,0.7)');
    circle(ctx, x + 18, 410, 11, lit ? '#ffd97a' : '#4a4468');
    poly(ctx, [[x + 4, 402], [x + 32, 402], [x + 18, 388]], '#33284f');
  }
  platformLamp(56, !alt);
  platformLamp(596, true);

  // Bench, luggage, snowman.
  rect(ctx, 214, 500, 92, 9, '#7a4a32');
  rect(ctx, 214, 478, 92, 8, '#8a5a3e');
  rect(ctx, 222, 509, 8, 26, '#5d3a26');
  rect(ctx, 290, 509, 8, 26, '#5d3a26');
  // DIFF 8 — suitcase on the platform: red (mirror: blue).
  roundRect(ctx, 438, 492, 56, 42, 9, alt ? '#3a6bd8' : '#d8404f');
  rect(ctx, 438, 508, 56, 7, 'rgba(0,0,0,0.28)');
  curve(ctx, 454, 492, 466, 476, 478, 492, '#5d3a26', 6);
  rect(ctx, 448, 518, 14, 10, '#ffe9b0');
  roundRect(ctx, 502, 506, 40, 28, 7, '#2a9d8f');
  curve(ctx, 512, 506, 522, 494, 532, 506, '#5d3a26', 5);

  circle(ctx, 128, 522, 24, '#fbf5ff');
  circle(ctx, 128, 486, 16, '#fbf5ff');
  circle(ctx, 122, 482, 2.4, '#33284f');
  circle(ctx, 134, 482, 2.4, '#33284f');
  poly(ctx, [[128, 486], [146, 490], [128, 493]], '#f07f2e');
  rect(ctx, 110, 496, 36, 8, '#e4572e'); // scarf
  rect(ctx, 136, 502, 9, 22, '#e4572e');
  line(ctx, 106, 516, 82, 498, '#6e4a2f', 4);
  line(ctx, 150, 516, 174, 500, '#6e4a2f', 4);

  // Falling snow, seeded + shared clock (identical both sides).
  const srng = makeRng(3303);
  for (let i = 0; i < 70; i++) {
    const sx = (srng() * W + t * 14 * (0.5 + srng())) % W;
    const sy = (srng() * H + t * 34 * (0.6 + srng() * 0.7)) % H;
    circle(ctx, sx, sy, 1.4 + srng() * 2, 'rgba(255,252,255,0.85)');
  }
}

/* ======================================================================
   Level 4 — The Glasshouse (10 differences)
   ====================================================================== */
function paintGlasshouse(ctx, alt, t) {
  skyFill(ctx, [[0, '#cdeecf'], [0.5, '#a8dcb4'], [1, '#7fc48e']]);

  // Glasshouse frame: arched panes over a garden backdrop.
  ctx.strokeStyle = 'rgba(240,255,244,0.85)';
  ctx.lineWidth = 7;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.ellipse(320, 470, 90 + i * 62, 400 - i * 6, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  for (const y of [120, 210, 300, 390]) line(ctx, 0, y, W, y, 'rgba(240,255,244,0.55)', 5);
  for (const x of [106, 213, 320, 427, 534]) line(ctx, x, 40, x, 470, 'rgba(240,255,244,0.45)', 5);
  glow(ctx, 556, 74, 120, 'rgba(255,244,190,0.85)');
  circle(ctx, 556, 74, 30, '#fff3b0');

  // Distant hedge + flower beds.
  ridge(ctx, 452, 22, 1.6, '#4e9e62');
  const brng = makeRng(4404);
  const bedColors = ['#ff8fab', '#ffd23f', '#c77dff', '#ff9e57', '#ffffff'];
  for (let i = 0; i < 46; i++) {
    const bx = brng() * W, by = 428 + brng() * 44;
    flower(ctx, bx, by, 5 + brng() * 4, bedColors[i % bedColors.length], '#fff3b0');
  }

  // Tiled floor.
  rect(ctx, 0, 470, W, 90, '#e8dcc0');
  for (let i = 0; i <= 8; i++) line(ctx, i * 80, 470, i * 80 - 30, 560, 'rgba(160,140,100,0.55)', 3);
  line(ctx, 0, 500, W, 500, 'rgba(160,140,100,0.55)', 3);
  line(ctx, 0, 532, W, 532, 'rgba(160,140,100,0.55)', 3);

  // DIFF 1 — butterfly: orange wings (mirror: blue). A second, identical
  // butterfly flutters near the orchids on both sides.
  function butterfly(x, y, wing, edge, phase) {
    const flap = 0.45 + Math.abs(Math.sin(t * 9 + phase)) * 0.55;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2.2 + phase) * 7);
    for (const s of [-1, 1]) {
      ellipse(ctx, s * 15 * flap, -8, 17 * flap, 11, wing, s * -0.5);
      ellipse(ctx, s * 12 * flap, 8, 13 * flap, 9, edge, s * 0.55);
      circle(ctx, s * 16 * flap, -9, 3.4, 'rgba(255,255,255,0.85)');
    }
    ellipse(ctx, 0, 0, 4, 13, '#3a2c1e');
    curve(ctx, 0, -12, -7, -22, -12, -24, '#3a2c1e', 2);
    curve(ctx, 0, -12, 7, -22, 12, -24, '#3a2c1e', 2);
    ctx.restore();
  }
  butterfly(150, 148, alt ? '#4cc9f0' : '#ff9e2e', alt ? '#3a6bd8' : '#e4572e', 0);
  butterfly(468, 232, '#c77dff', '#9d4edd', 2.4);

  // DIFF 2 — hanging basket: trailing plant (mirror: empty basket).
  line(ctx, 500, 44, 500, 108, '#6e5636', 3.5);
  if (!alt) {
    const hrng = makeRng(606);
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.2;
      const len = 44 + hrng() * 40;
      curve(ctx, 500, 116, 500 + Math.sin(a) * 40, 116 + len * 0.6,
        500 + Math.sin(a) * 52, 116 + len, '#2f8f4e', 5);
      leaf(ctx, 500 + Math.sin(a) * 52, 116 + len, 17, 7, a + 2.6, '#3fae62');
      leaf(ctx, 500 + Math.sin(a) * 34, 116 + len * 0.55, 14, 6, a - 2.4, '#57c47c');
    }
    flower(ctx, 472, 128, 8, '#ff8fab', '#fff3b0');
    flower(ctx, 528, 124, 8, '#ff8fab', '#fff3b0');
    flower(ctx, 500, 112, 9, '#ffb3c8', '#fff3b0');
  }
  poly(ctx, [[464, 112], [536, 112], [522, 146], [478, 146]], '#b0653a');
  rect(ctx, 460, 106, 80, 12, '#8a4f2c');

  // Second hanging basket, identical both sides.
  line(ctx, 92, 60, 92, 196, '#6e5636', 3.5);
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 2.0;
    curve(ctx, 92, 204, 92 + Math.sin(a) * 34, 238, 92 + Math.sin(a) * 44, 262, '#2f8f4e', 5);
    leaf(ctx, 92 + Math.sin(a) * 44, 262, 15, 6.5, a + 2.6, '#3fae62');
  }
  poly(ctx, [[60, 198], [124, 198], [112, 228], [72, 228]], '#b0653a');
  rect(ctx, 56, 192, 72, 11, '#8a4f2c');

  // DIFF 3 — paper lantern over the fountain: lit (mirror: unlit).
  line(ctx, 320, 34, 320, 92, '#6e5636', 3.5);
  if (!alt) glow(ctx, 320, 122, 62, 'rgba(255,205,110,0.75)');
  ellipse(ctx, 320, 122, 27, 31, alt ? '#c9c2ae' : '#ffb03a');
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = alt ? 'rgba(120,110,85,0.7)' : 'rgba(160,90,20,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(320, 122, Math.abs(i) * 11 + 4, 31, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, 308, 88, 24, 8, '#7a4a21');
  rect(ctx, 308, 148, 24, 8, '#7a4a21');
  line(ctx, 320, 156, 320, 176, '#c73e54', 4);

  // Palm fronds framing the top corners (identical).
  for (const [px, dir] of [[6, 1], [634, -1]]) {
    for (let i = 0; i < 5; i++) {
      const a = dir * (0.5 + i * 0.34);
      curve(ctx, px, 66, px + Math.sin(a) * 110, 66 - Math.cos(a) * 40 + i * 16,
        px + Math.sin(a) * 168, 120 + i * 30, '#2f8f4e', 8);
    }
  }

  // DIFF 4 — orchid spray: pink blooms (mirror: violet blooms).
  poly(ctx, [[58, 420], [138, 420], [126, 472], [70, 472]], '#8a5a8c');
  rect(ctx, 52, 410, 92, 14, '#6e4670');
  const orchid = alt ? '#9d6be8' : '#ff7bac';
  const orchidCore = alt ? '#e3d0ff' : '#ffe3ee';
  for (const [sx, lean] of [[78, -26], [98, 0], [118, 26]]) {
    curve(ctx, sx, 414, sx + lean * 0.4, 356, sx + lean, 306, '#2f7d46', 5);
    for (let i = 0; i < 4; i++) {
      const fx = sx + lean * (0.55 + i * 0.15) + (i % 2 ? 11 : -11);
      const fy = 336 - i * 17;
      flower(ctx, fx, fy, 11, orchid, orchidCore);
    }
    leaf(ctx, sx - 8, 416, 44, 13, -0.7, '#3fae62');
    leaf(ctx, sx + 8, 416, 40, 12, 0.7, '#2f8f4e');
  }

  // Monstera on the right. DIFF 5 — one big leaf (mirror: missing).
  poly(ctx, [[404, 452], [476, 452], [464, 506], [416, 506]], '#c46a3a');
  rect(ctx, 398, 442, 84, 14, '#a3542c');
  function monsteraLeaf(x, y, size, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#1f7d46';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(size * 0.85, -size * 0.35, size * 0.7, -size * 1.25, 0, -size * 1.5);
    ctx.bezierCurveTo(-size * 0.7, -size * 1.25, -size * 0.85, -size * 0.35, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,255,225,0.75)';
    ctx.lineWidth = 3;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(s * size * 0.72, -size * (0.45 + i * 0.32));
        ctx.lineTo(s * size * 0.16, -size * (0.62 + i * 0.32));
        ctx.stroke();
      }
    }
    line(ctx, 0, 0, 0, -size * 1.42, 'rgba(220,255,225,0.6)', 3);
    ctx.restore();
  }
  curve(ctx, 440, 448, 414, 392, 396, 348, '#2f7d46', 6);
  monsteraLeaf(396, 348, 44, -0.55);
  curve(ctx, 440, 448, 470, 398, 492, 366, '#2f7d46', 6);
  monsteraLeaf(492, 366, 38, 0.6);
  if (!alt) {
    curve(ctx, 440, 448, 438, 376, 436, 322, '#2f7d46', 6);
    monsteraLeaf(436, 322, 50, 0.05);
  }

  // Fountain, centre. DIFF 6 — water jets running (mirror: still basin).
  ellipse(ctx, 320, 470, 96, 22, '#9db8c4');
  ellipse(ctx, 320, 464, 96, 22, '#c3d9e2');
  ellipse(ctx, 320, 464, 80, 16, '#7fd4e8');
  rect(ctx, 308, 396, 24, 66, '#a8c2cc');
  ellipse(ctx, 320, 398, 44, 12, '#c3d9e2');
  ellipse(ctx, 320, 396, 34, 9, '#7fd4e8');
  circle(ctx, 320, 372, 13, '#a8c2cc');
  star(ctx, 320, 372, 8, '#e8b64c');
  if (!alt) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const spread = 30 + i * 22;
        ctx.strokeStyle = 'rgba(190,240,255,0.9)';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(320, 366);
        ctx.quadraticCurveTo(320 + s * spread * 0.7, 352 + i * 8, 320 + s * spread, 398 + i * 14);
        ctx.stroke();
      }
      curve(ctx, 320 + s * 40, 402, 320 + s * 66, 428, 320 + s * 74, 460, 'rgba(190,240,255,0.85)', 3.4);
    }
    for (let i = 0; i < 8; i++) {
      const dx = 268 + i * 15;
      const dy = 452 + Math.abs(Math.sin(t * 5 + i * 1.4)) * -12;
      circle(ctx, dx, dy, 2.6, 'rgba(220,248,255,0.95)');
    }
  }

  // DIFF 7 — tulip planter: red tulips (mirror: yellow tulips).
  roundRect(ctx, 168, 448, 78, 34, 7, '#7a5a3a');
  rect(ctx, 168, 448, 78, 9, '#8f6c46');
  const tulip = alt ? '#ffd23f' : '#e8404f';
  for (let i = 0; i < 5; i++) {
    const tx = 182 + i * 13;
    line(ctx, tx, 450, tx, 424, '#2f8f4e', 4);
    leaf(ctx, tx, 450, 22, 6, i % 2 ? 0.8 : -0.8, '#3fae62');
    ctx.fillStyle = tulip;
    ctx.beginPath();
    ctx.moveTo(tx - 8, 408);
    ctx.quadraticCurveTo(tx - 8, 428, tx, 430);
    ctx.quadraticCurveTo(tx + 8, 428, tx + 8, 408);
    ctx.lineTo(tx + 3, 416);
    ctx.lineTo(tx, 407);
    ctx.lineTo(tx - 3, 416);
    ctx.closePath();
    ctx.fill();
  }

  // Bench with a sleeping cat. DIFF 8 — the cat (mirror: empty cushion).
  rect(ctx, 492, 468, 122, 12, '#8a5a3e');
  rect(ctx, 492, 428, 122, 10, '#9c6a48');
  rect(ctx, 500, 480, 9, 34, '#6e452a');
  rect(ctx, 596, 480, 9, 34, '#6e452a');
  roundRect(ctx, 508, 452, 92, 18, 9, '#c73e54');
  if (!alt) {
    const breathe = Math.sin(t * 1.8) * 1.6;
    ellipse(ctx, 552, 446 + breathe * 0.3, 34, 16 + breathe * 0.4, '#f09a4a');
    circle(ctx, 522, 440, 15, '#f5a85c');
    poly(ctx, [[511, 430], [514, 416], [522, 428]], '#f09a4a');
    poly(ctx, [[526, 428], [534, 416], [536, 431]], '#f09a4a');
    curve(ctx, 516, 442, 521, 445, 526, 442, '#8a5520', 2.4); // closed eye
    circle(ctx, 514, 448, 2.6, '#e87a8a');
    for (const sx of [548, 564, 578]) {
      curve(ctx, sx, 434, sx + 3, 446, sx, 458, 'rgba(160,90,30,0.65)', 4);
    }
    curve(ctx, 584, 452, 602, 446, 600, 428 + Math.sin(t * 2.4) * 4, '#f09a4a', 8);
  }

  // DIFF 9 — watering can: teal (mirror: red).
  const can = alt ? '#d8404f' : '#159a8c';
  const canDark = alt ? '#a52a38' : '#0d6e63';
  roundRect(ctx, 96, 492, 52, 42, 10, can);
  ellipse(ctx, 122, 494, 26, 8, canDark);
  curve(ctx, 148, 500, 176, 492, 186, 472, can, 11);      // spout
  ellipse(ctx, 188, 468, 11, 7, canDark, -0.7);           // rose head
  curve(ctx, 98, 500, 74, 492, 76, 518, canDark, 8);       // handle
  circle(ctx, 122, 514, 9, 'rgba(255,255,255,0.35)');

  // DIFF 10 — toadstool cluster by the fountain (mirror: bare tiles).
  if (!alt) {
    for (const [mx, ms] of [[232, 1], [256, 0.72], [216, 0.55]]) {
      roundRect(ctx, mx - 5 * ms, 524 - 16 * ms, 10 * ms, 18 * ms, 4, '#f6ead2');
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.ellipse(mx, 524 - 16 * ms, 17 * ms, 12 * ms, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      circle(ctx, mx - 6 * ms, 524 - 22 * ms, 3 * ms, '#fff3e0');
      circle(ctx, mx + 5 * ms, 524 - 26 * ms, 2.4 * ms, '#fff3e0');
    }
  }

  // Small potted fern + fallen petals (identical both sides).
  poly(ctx, [[560, 516], [612, 516], [602, 550], [570, 550]], '#b0653a');
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 1.9;
    leaf(ctx, 586, 518, 44, 9, a, i % 2 ? '#3fae62' : '#2f8f4e');
  }
  const prng = makeRng(808);
  for (let i = 0; i < 14; i++) {
    ellipse(ctx, 40 + prng() * 560, 492 + prng() * 58, 5, 3,
      ['#ffb3c8', '#ffe3ee', '#ffd9a0'][i % 3], prng() * 3);
  }
}

/* ======================================================================
   Level table
   ====================================================================== */
const SCENES = [
  {
    id: 'observatory',
    title: 'Hilltop Observatory',
    time: 90,
    hints: 3,
    paint: paintObservatory,
    diffs: [
      { x: 152, y: 104, r: 44, label: 'the comet' },
      { x: 528, y: 92, r: 44, label: 'the moon' },
      { x: 312, y: 268, r: 44, label: 'the telescope' },
      { x: 99, y: 436, r: 34, label: 'the cottage window' },
      { x: 238, y: 478, r: 34, label: 'the path lantern' },
      { x: 566, y: 438, r: 50, label: 'the tall pine' },
    ],
  },
  {
    id: 'reef',
    title: 'Coral Reef',
    time: 105,
    hints: 3,
    paint: paintReef,
    diffs: [
      { x: 528, y: 128, r: 48, label: 'the jellyfish' },
      { x: 232, y: 172, r: 40, label: 'the lead fish' },
      { x: 92, y: 300, r: 42, label: 'the bubble column' },
      { x: 322, y: 480, r: 44, label: 'the anemone' },
      { x: 238, y: 512, r: 40, label: 'the pearl clam' },
      { x: 118, y: 508, r: 36, label: 'the starfish' },
      { x: 494, y: 480, r: 48, label: 'the treasure chest' },
    ],
  },
  {
    id: 'station',
    title: 'Alpine Station',
    time: 120,
    hints: 3,
    paint: paintStation,
    diffs: [
      { x: 126, y: 96, r: 38, label: 'the extra bird' },
      { x: 112, y: 214, r: 42, label: 'the chimney smoke' },
      { x: 320, y: 214, r: 44, label: 'the station clock' },
      { x: 150, y: 362, r: 40, label: 'the hanging sign' },
      { x: 565, y: 393, r: 38, label: 'the carriage window' },
      { x: 359, y: 322, r: 38, label: 'the signal light' },
      { x: 74, y: 410, r: 38, label: 'the platform lamp' },
      { x: 466, y: 512, r: 40, label: 'the suitcase' },
    ],
  },
  {
    id: 'glasshouse',
    title: 'The Glasshouse',
    time: 135,
    hints: 4,
    paint: paintGlasshouse,
    diffs: [
      { x: 150, y: 148, r: 38, label: 'the butterfly' },
      { x: 500, y: 138, r: 46, label: 'the hanging basket' },
      { x: 320, y: 122, r: 40, label: 'the paper lantern' },
      { x: 98, y: 322, r: 44, label: 'the orchids' },
      { x: 436, y: 296, r: 48, label: 'the monstera leaf' },
      { x: 320, y: 398, r: 52, label: 'the fountain jets' },
      { x: 207, y: 424, r: 40, label: 'the tulips' },
      { x: 552, y: 444, r: 44, label: 'the sleeping cat' },
      { x: 128, y: 500, r: 42, label: 'the watering can' },
      { x: 236, y: 510, r: 38, label: 'the toadstools' },
    ],
  },
];

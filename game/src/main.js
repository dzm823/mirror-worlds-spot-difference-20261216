// main.js — Mirror Worlds game logic: levels, timer, scoring, hints,
// magnifier, keyboard play, and the render loop that paints both worlds
// from the same clock so animation never leaks a difference.

'use strict';

const $ = (id) => document.getElementById(id);
const canvasA = $('canvasA');
const canvasB = $('canvasB');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');
const boardsEl = $('boards');
const lensEl = $('lens');
const lensCtx = $('lensCanvas').getContext('2d');

/* ---------------------------------------------------------------- state */
const state = {
  level: 0,
  found: new Set(),       // indices into scene.diffs
  score: 0,
  combo: 0,
  bestCombo: 0,
  misses: 0,
  timeLeft: 0,
  hintsLeft: 0,
  playing: false,
  paused: false,
  finished: false,
  hintIndex: -1,          // diff currently ringed by a hint
  hintUntil: 0,           // clock time the hint ring expires
  marks: [],              // transient feedback {x,y,kind,until}
  crosshair: { x: W / 2, y: H / 2, side: 0, visible: false },
  lensOn: false,
  lens: { x: W / 2, y: H / 2, side: 0, visible: false },
  unlocked: 1,            // levels available (persisted)
  stars: [0, 0, 0, 0],    // best stars per level (persisted)
  frozen: false,          // screenshot staging: clock + timer held
  frozenAt: 1.35,
};

try {
  const saved = JSON.parse(localStorage.getItem('mirror-worlds') || 'null');
  if (saved) {
    state.unlocked = clamp(saved.unlocked || 1, 1, SCENES.length);
    if (Array.isArray(saved.stars)) state.stars = saved.stars.slice(0, SCENES.length);
  }
} catch (e) { /* private mode etc. — play without persistence */ }

function persist() {
  try {
    localStorage.setItem('mirror-worlds',
      JSON.stringify({ unlocked: state.unlocked, stars: state.stars }));
  } catch (e) { /* ignore */ }
}

const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;

function setMessage(text) { $('message').textContent = text; }

/* ------------------------------------------------------------------ HUD */
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const sc = scene();
  $('levelName').textContent =
    `Level ${state.level + 1} · ${sc.title} · ${sc.diffs.length} differences`;
  $('remainingCount').textContent = remaining();
  $('progressDots').innerHTML = sc.diffs
    .map((_, i) => `<i class="${state.found.has(i) ? 'done' : ''}"></i>`)
    .join('');
  $('timeText').textContent = fmtTime(state.timeLeft);
  $('timeText').classList.toggle('low', state.timeLeft <= 15 && state.playing);
  $('timeBar').style.width = `${clamp((state.timeLeft / sc.time) * 100, 0, 100)}%`;
  $('scoreText').textContent = state.score;
  $('comboText').textContent = `×${state.combo}`;
  $('hintCount').textContent = state.hintsLeft;
  $('hintBtn').disabled = !state.playing || state.hintsLeft <= 0;
  $('pauseBtn').textContent = state.paused ? 'Resume' : 'Pause';
  $('lensBtn').classList.toggle('active', state.lensOn);
  refreshLevelBar();
}

function refreshLevelBar() {
  $('levelBar').innerHTML = SCENES.map((sc, i) => {
    const locked = i >= state.unlocked;
    const stars = [0, 1, 2]
      .map((s) => `<span class="${s < state.stars[i] ? '' : 'dim'}">★</span>`)
      .join('');
    return `<button type="button" class="level-chip${i === state.level ? ' current' : ''}${locked ? ' locked' : ''}"
      data-level="${i}" ${locked ? 'disabled' : ''}>
      <span>${locked ? '🔒 ' : ''}${i + 1}. ${sc.title}</span>
      <span class="stars">${locked ? '' : stars}</span>
    </button>`;
  }).join('');
  for (const chip of $('levelBar').querySelectorAll('.level-chip')) {
    chip.addEventListener('click', () => {
      Sound.unlock(); Sound.click();
      startLevel(Number(chip.dataset.level));
    });
  }
}

/* -------------------------------------------------------------- lifecycle */
function startLevel(index) {
  state.level = clamp(index, 0, SCENES.length - 1);
  const sc = scene();
  state.found = new Set();
  state.combo = 0;
  state.misses = 0;
  state.timeLeft = sc.time;
  state.hintsLeft = sc.hints;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintIndex = -1;
  state.marks = [];
  $('overlay').hidden = true;
  setMessage(`Find all ${sc.diffs.length} differences in ${sc.title}. Click either picture.`);
  refreshHud();
}

function finishLevel(won) {
  state.playing = false;
  state.finished = true;
  const sc = scene();
  let stars = 0;
  if (won) {
    const timeBonus = Math.round(state.timeLeft) * 10;
    state.score += timeBonus;
    stars = 1;
    if (state.misses <= 3) stars = 2;
    if (state.misses <= 1 && state.timeLeft >= sc.time * 0.3) stars = 3;
    state.stars[state.level] = Math.max(state.stars[state.level], stars);
    state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.level + 2));
    persist();
    Sound.complete();
    $('overlayTitle').textContent =
      state.level === SCENES.length - 1 ? 'All worlds mirrored!' : 'Level complete!';
    $('overlayText').textContent =
      `${sc.title} solved with ${fmtTime(state.timeLeft)} to spare · ` +
      `${state.misses} miss${state.misses === 1 ? '' : 'es'} · score ${state.score}`;
  } else {
    Sound.timeUp();
    $('overlayTitle').textContent = 'Time up!';
    $('overlayText').textContent =
      `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${sc.title}. ` +
      `Score so far: ${state.score}`;
  }
  $('overlayStars').innerHTML = [0, 1, 2]
    .map((s) => `<span class="${s < stars ? '' : 'dim'}">★</span>`).join('');
  $('overlayNext').style.display =
    won && state.level < SCENES.length - 1 ? '' : 'none';
  $('overlay').hidden = false;
  refreshHud();
}

/* ----------------------------------------------------------------- play */
function markAt(x, y) {
  if (!state.playing || state.paused) return;
  Sound.unlock();
  const sc = scene();
  let hit = -1;
  let bestDist = Infinity;
  sc.diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 12 && dist < bestDist) { hit = i; bestDist = dist; }
  });

  if (hit >= 0) {
    state.found.add(hit);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    if (state.hintIndex === hit) state.hintIndex = -1;
    Sound.found(state.combo);
    setMessage(remaining() === 0
      ? `That was ${sc.diffs[hit].label} — the last one!`
      : `Found ${sc.diffs[hit].label}! +${gained} · ${remaining()} to go.`);
    refreshHud();
    if (remaining() === 0) finishLevel(true);
  } else {
    state.combo = 0;
    state.misses += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.marks.push({ x, y, kind: 'miss', until: clockNow() + 0.7 });
    boardsEl.classList.remove('shake');
    void boardsEl.offsetWidth; // restart the animation
    boardsEl.classList.add('shake');
    Sound.miss();
    setMessage('Not a difference — 5 seconds off the clock.');
    refreshHud();
    if (state.timeLeft <= 0) finishLevel(false);
  }
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const open = scene().diffs
    .map((_, i) => i)
    .filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hintsLeft -= 1;
  state.hintIndex = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = clockNow() + 2.6;
  Sound.unlock(); Sound.hint();
  setMessage('The pulsing ring is hiding a difference…');
  refreshHud();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  setMessage(state.paused ? 'Paused. Press P or Resume to keep hunting.' : 'Back to the hunt!');
  refreshHud();
}

function toggleLens() {
  state.lensOn = !state.lensOn;
  if (!state.lensOn) lensEl.hidden = true;
  setMessage(state.lensOn
    ? 'Magnifier on — move over either picture to zoom in.'
    : 'Magnifier off.');
  refreshHud();
}

/* --------------------------------------------------------------- render */
let startStamp = performance.now();
let pausedTotal = 0;
let pauseBegan = 0;

function clockNow() {
  if (state.frozen) return state.frozenAt;
  const paused = state.paused ? performance.now() - pauseBegan : 0;
  return (performance.now() - startStamp - pausedTotal - paused) / 1000;
}

// Gold ring + tick for a found difference, drawn on BOTH pictures.
function drawFoundMark(ctx, d, t) {
  const pulse = 1 + Math.sin(t * 3) * 0.03;
  ctx.save();
  ctx.shadowColor = 'rgba(255,201,77,0.9)';
  ctx.shadowBlur = 12;
  ring(ctx, d.x, d.y, d.r * pulse, '#ffc94d', 5);
  ctx.restore();
  ring(ctx, d.x, d.y, d.r * pulse, 'rgba(90,58,0,0.85)', 1.6);
  const bx = d.x + d.r * 0.72, by = d.y - d.r * 0.72;
  circle(ctx, bx, by, 14, '#ffc94d');
  ring(ctx, bx, by, 14, '#8a6a1f', 2.5);
  line(ctx, bx - 6.5, by + 0.5, bx - 1.5, by + 5.5, '#4a3400', 4);
  line(ctx, bx - 1.5, by + 5.5, bx + 7, by - 5.5, '#4a3400', 4);
}

function drawOverlays(ctx, t) {
  const sc = scene();
  for (const i of state.found) drawFoundMark(ctx, sc.diffs[i], t);

  if (state.hintIndex >= 0 && t < state.hintUntil) {
    const d = sc.diffs[state.hintIndex];
    const phase = (t * 1.6) % 1;
    ring(ctx, d.x, d.y, d.r + 6 + phase * 22,
      `rgba(63,216,199,${0.95 * (1 - phase)})`, 5);
    ring(ctx, d.x, d.y, d.r + 4, 'rgba(63,216,199,0.95)', 3.5);
  }

  for (const m of state.marks) {
    if (t > m.until) continue;
    const a = clamp((m.until - t) / 0.7, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    circle(ctx, m.x, m.y, 20, 'rgba(255,71,87,0.22)');
    line(ctx, m.x - 11, m.y - 11, m.x + 11, m.y + 11, '#ff4757', 6);
    line(ctx, m.x + 11, m.y - 11, m.x - 11, m.y + 11, '#ff4757', 6);
    ctx.restore();
  }
}

function drawCrosshair(ctx) {
  const c = state.crosshair;
  if (!c.visible) return;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 4;
  ring(ctx, c.x, c.y, 17, '#ffffff', 3);
  line(ctx, c.x - 26, c.y, c.x - 9, c.y, '#ffffff', 3);
  line(ctx, c.x + 9, c.y, c.x + 26, c.y, '#ffffff', 3);
  line(ctx, c.x, c.y - 26, c.x, c.y - 9, '#ffffff', 3);
  line(ctx, c.x, c.y + 9, c.x, c.y + 26, '#ffffff', 3);
  ctx.restore();
}

function render(t) {
  const sc = scene();
  sc.paint(ctxA, false, t);
  sc.paint(ctxB, true, t);
  drawOverlays(ctxA, t);
  drawOverlays(ctxB, t);
  if (state.crosshair.side === 0) drawCrosshair(ctxA);
  else drawCrosshair(ctxB);
  if (state.paused) {
    for (const ctx of [ctxA, ctxB]) {
      ctx.fillStyle = 'rgba(10,8,24,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f4f1e8';
      ctx.font = '700 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', W / 2, H / 2);
    }
  }
  updateLens();
}

/* ------------------------------------------------------------- magnifier */
function updateLens() {
  if (!state.lensOn || !state.lens.visible) { lensEl.hidden = true; return; }
  const src = state.lens.side === 0 ? canvasA : canvasB;
  const rectB = boardsEl.getBoundingClientRect();
  const rectC = src.getBoundingClientRect();
  const scaleX = rectC.width / W;
  const cx = rectC.left - rectB.left + state.lens.x * scaleX;
  const cy = rectC.top - rectB.top + state.lens.y * (rectC.height / H);
  lensEl.hidden = false;
  lensEl.style.left = `${cx - 84}px`;
  lensEl.style.top = `${cy - 84}px`;
  // Zoom 2.1x around the pointer, sampled from the already-painted canvas.
  const zoom = 2.1;
  const view = 168 / zoom;
  lensCtx.imageSmoothingEnabled = true;
  lensCtx.clearRect(0, 0, 168, 168);
  lensCtx.drawImage(src,
    state.lens.x - view / 2, state.lens.y - view / 2, view, view,
    0, 0, 168, 168);
  ring(lensCtx, 84, 84, 5, 'rgba(255,201,77,0.9)', 2.5);
}

/* ---------------------------------------------------------------- input */
function toScene(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: clamp(((event.clientX - r.left) / r.width) * W, 0, W),
    y: clamp(((event.clientY - r.top) / r.height) * H, 0, H),
  };
}

for (const [canvas, side] of [[canvasA, 0], [canvasB, 1]]) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = toScene(canvas, event);
    state.crosshair = { x: p.x, y: p.y, side, visible: false };
    markAt(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toScene(canvas, event);
    state.lens = { x: p.x, y: p.y, side, visible: true };
  });
  canvas.addEventListener('pointerleave', () => { state.lens.visible = false; });
  canvas.addEventListener('focus', () => {
    state.crosshair.side = side;
    state.crosshair.visible = true;
  });
}

$('hintBtn').addEventListener('click', useHint);
$('lensBtn').addEventListener('click', () => { Sound.unlock(); Sound.click(); toggleLens(); });
$('pauseBtn').addEventListener('click', () => { Sound.unlock(); Sound.click(); togglePause(); });
$('restartBtn').addEventListener('click', () => { Sound.unlock(); Sound.click(); startLevel(state.level); });
$('overlayReplay').addEventListener('click', () => startLevel(state.level));
$('overlayNext').addEventListener('click', () => startLevel(state.level + 1));

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 14;
  if (key.startsWith('arrow')) {
    event.preventDefault();
    state.crosshair.visible = true;
    if (key === 'arrowleft') state.crosshair.x = clamp(state.crosshair.x - step, 0, W);
    if (key === 'arrowright') state.crosshair.x = clamp(state.crosshair.x + step, 0, W);
    if (key === 'arrowup') state.crosshair.y = clamp(state.crosshair.y - step, 0, H);
    if (key === 'arrowdown') state.crosshair.y = clamp(state.crosshair.y + step, 0, H);
    if (state.lensOn) {
      state.lens = { x: state.crosshair.x, y: state.crosshair.y, side: state.crosshair.side, visible: true };
    }
  } else if (key === 'enter' || key === ' ') {
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    event.preventDefault();
    markAt(state.crosshair.x, state.crosshair.y);
  } else if (key === 'tab') {
    state.crosshair.side = state.crosshair.side === 0 ? 1 : 0;
  } else if (key === 'h') useHint();
  else if (key === 'm') toggleLens();
  else if (key === 'p') togglePause();
  else if (key === 'r') startLevel(state.level);
  else if (key >= '1' && key <= '4') {
    const idx = Number(key) - 1;
    if (idx < state.unlocked) startLevel(idx);
  }
});

/* ------------------------------------------------------------ main loop */
let lastStamp = performance.now();
let lastTickSecond = -1;

function frame(now) {
  const dt = Math.min(0.1, (now - lastStamp) / 1000);
  lastStamp = now;

  if (state.paused && !pauseBegan) pauseBegan = now;
  if (!state.paused && pauseBegan) { pausedTotal += now - pauseBegan; pauseBegan = 0; }

  if (state.playing && !state.paused && !state.frozen) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 5 && sec > 0 && sec !== lastTickSecond) {
      lastTickSecond = sec;
      Sound.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      finishLevel(false);
    } else {
      // Cheap HUD refresh: timer text + bar only.
      $('timeText').textContent = fmtTime(state.timeLeft);
      $('timeText').classList.toggle('low', state.timeLeft <= 15);
      $('timeBar').style.width =
        `${clamp((state.timeLeft / scene().time) * 100, 0, 100)}%`;
    }
  }

  const t = clockNow();
  if (state.hintIndex >= 0 && t >= state.hintUntil) state.hintIndex = -1;
  state.marks = state.marks.filter((m) => t <= m.until);
  render(t);
  requestAnimationFrame(frame);
}

/* ------------------------------------------- screenshot staging (shot=)
   ?shot=<level>&found=<n>&hint=1&lens=1&score=<n>&time=<sec>&msg=<text>
   Stages a real, playable state with the clock held, so promotional
   screenshots show genuine rendering: found rings, a hint pulse, the
   magnifier and the remaining counter. Normal play ignores these.     */
function applyShotParams() {
  const q = new URLSearchParams(location.search);
  if (!q.has('shot')) return false;
  const level = clamp(Number(q.get('shot')) || 0, 0, SCENES.length - 1);
  state.unlocked = SCENES.length;
  state.stars = [3, 2, 0, 0];
  startLevel(level);
  state.frozen = true;
  state.frozenAt = 1.35;

  const foundCount = clamp(Number(q.get('found')) || 0, 0, scene().diffs.length - 1);
  for (let i = 0; i < foundCount; i++) state.found.add(i);
  state.combo = foundCount;
  state.score = q.has('score') ? Number(q.get('score')) : foundCount * 125;
  if (q.has('time')) state.timeLeft = clamp(Number(q.get('time')), 1, scene().time);
  if (q.has('hints')) state.hintsLeft = clamp(Number(q.get('hints')), 0, 9);

  if (q.get('hint') === '1' && remaining() > 0) {
    state.hintIndex = foundCount; // first unfound difference
    state.hintUntil = state.frozenAt + 999;
    state.hintsLeft = Math.max(0, state.hintsLeft - 1);
  }
  if (q.has('lens')) {
    // lens=<n> zooms on difference n (1-based in the level's diff list).
    const lensIndex = clamp((Number(q.get('lens')) || 1) - 1, 0, scene().diffs.length - 1);
    const target = scene().diffs[lensIndex];
    state.lensOn = true;
    state.lens = { x: target.x, y: target.y, side: 1, visible: true };
  }
  if (q.has('msg')) setMessage(q.get('msg'));
  else setMessage(`Found ${foundCount} — ${remaining()} differences still hiding.`);
  refreshHud();
  render(state.frozenAt);
  return true;
}

startLevel(0);
applyShotParams();
requestAnimationFrame(frame);

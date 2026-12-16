// paint.js — tiny canvas helpers shared by every Mirror Worlds scene.
// Each scene is drawn twice from the same code (original + mirror), and a
// seeded RNG is reset before every pass, so decorative randomness (stars,
// bubbles, leaves…) lands on identical pixels on both sides. The only
// pixels that may differ are the deliberate single-point choices.

'use strict';

const W = 640; // scene width  (logical units, both canvases)
const H = 560; // scene height

// Deterministic PRNG (mulberry32). Same seed -> same stream, every frame.
function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Vertical linear gradient fill over the whole scene.
function skyFill(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Quadratic curve stroke, handy for branches, stems and water jets.
function curve(ctx, x1, y1, cx, cy, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
}

// Soft radial glow (lamps, moon, sun, lanterns).
function glow(ctx, x, y, r, inner, outer = 'rgba(255,220,150,0)') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Four-point sparkle star.
function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

// Five-point star, rot in radians.
function star(ctx, x, y, r, color, rot = -Math.PI / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// A leaf: pointed ellipse rotated around its base.
function leaf(ctx, x, y, len, wid, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
  ctx.fill();
  ctx.restore();
}

// Simple round-headed flower with a contrasting centre.
function flower(ctx, x, y, r, petal, centre) {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ellipse(ctx, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.62, r * 0.62, petal);
  }
  circle(ctx, x, y, r * 0.52, centre);
}

// Pine tree silhouette with layered branches and a trunk.
function pine(ctx, x, baseY, height, color, trunk = '#4a3220') {
  rect(ctx, x - 4, baseY - height * 0.16, 8, height * 0.16, trunk);
  const layers = 4;
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    const wHalf = height * 0.30 * (1 - t * 0.62);
    const yTop = baseY - height * (0.22 + t * 0.78);
    const yBot = baseY - height * (0.10 + t * 0.62);
    poly(ctx, [[x - wHalf, yBot], [x + wHalf, yBot], [x, yTop]], color);
  }
}

// Rolling hill band: a smooth sine ridge filled down to the bottom.
function ridge(ctx, baseY, amp, phase, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) {
    const y = baseY + Math.sin(x * 0.011 + phase) * amp + Math.sin(x * 0.004 + phase * 2) * amp * 0.6;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

// Wavy horizontal band (water surface, sand, snow drift).
function waveBand(ctx, y, amp, wavelength, phase, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 12) {
    ctx.lineTo(x, y + Math.sin((x / wavelength) * Math.PI * 2 + phase) * amp);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

// Clamp helper for animation maths.
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

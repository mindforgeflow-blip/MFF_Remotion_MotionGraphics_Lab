// Effect drawings for canvas cards.
import { Ctx, INK, ln, dot, shape, ell, drawProp, P } from '../engine/toon';

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
// pop-in scale: 0 -> 1.15 -> 1 over ~9 frames
export const pop = (f: number, at: number, len = 9) => { const t = (f - at) / len; if (t <= 0) return 0; if (t >= 1) return 1; return Math.sin(t * Math.PI * 0.5) * (1 + 0.25 * Math.sin(t * Math.PI)); };

const xMark = (c: Ctx, x: number, y: number, s: number, k: number) => {
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s * k, s * k);
  ln(c, [[-40, -40], [40, 40]], 26, INK); ln(c, [[40, -40], [-40, 40]], 26, INK);
  ln(c, [[-40, -40], [40, 40]], 15, '#ff3b4f'); ln(c, [[40, -40], [-40, 40]], 15, '#ff3b4f'); c.restore();
};
export const tick = (c: Ctx, x: number, y: number, s: number, k: number) => {
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s * k, s * k);
  ln(c, [[-40, 0], [-12, 30], [44, -36]], 26, INK); ln(c, [[-40, 0], [-12, 30], [44, -36]], 15, '#36d16b'); c.restore();
};
const teaMug = (c: Ctx, x: number, y: number) => {
  drawProp(c, 'mug', [x, y]);
  ln(c, [[x - 6, y - 36], [x - 12, y - 60]], 3); shape(c, (c) => c.rect(x - 24, y - 70, 16, 14), '#ffd166', 3);
};
// four drinks on a counter, each crossed out at its word. canvas 800x260
export const drinksRow = (c: Ctx, k: number[]) => {
  const xs = [100, 300, 500, 700], y = 170;
  drawProp(c, 'can', [xs[0], y], 1.3); drawProp(c, 'juice', [xs[1], y], 1.3); drawProp(c, 'mug', [xs[2], y], 1.3); teaMug(c, xs[3], y + 4);
  xs.forEach((x, i) => xMark(c, x, y - 10, 1, k[i]));
};
// 2 cans + 3 coffees, popping in. canvas 900x240
export const habit = (c: Ctx, k: number[]) => {
  for (let i = 0; i < 5; i++) { if (k[i] <= 0) continue; c.save(); c.translate(100 + i * 175, 150); c.scale(k[i] * 1.25, k[i] * 1.25); drawProp(c, i < 2 ? 'can' : 'mug', [0, 0]); c.restore(); }
};
// headache: throb rays around a head. canvas 700x700, head centre 350,350
export const throb = (c: Ctx, t: number) => {
  const a = 0.5 + 0.5 * Math.sin(t * 0.6);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const ang = (-0.5 + i * 0.5) + (s < 0 ? Math.PI : 0); const r0 = 230 + a * 18, r1 = 300 + a * 34;
    const p0: P = [350 + Math.cos(ang) * r0, 330 + Math.sin(ang) * r0 * 0.9], p1: P = [350 + Math.cos(ang) * r1, 330 + Math.sin(ang) * r1 * 0.9];
    ln(c, [p0, p1], 22, INK); ln(c, [p0, p1], 12, '#ff3b4f');
  }
};
// brain fog cloud. canvas 700x320
export const fog = (c: Ctx, t: number, k: number) => {
  if (k <= 0) return; c.save(); c.globalAlpha = 0.9 * k;
  const blobs: [number, number, number][] = [[200, 190, 90], [320, 150, 110], [460, 170, 95], [560, 200, 70], [130, 220, 60], [380, 220, 90]];
  c.fillStyle = INK; blobs.forEach(([x, y, r], i) => { c.beginPath(); c.arc(x + Math.sin(t * 0.08 + i) * 8, y, r + 7, 0, 7); c.fill(); });
  c.fillStyle = '#b8b3c4'; blobs.forEach(([x, y, r], i) => { c.beginPath(); c.arc(x + Math.sin(t * 0.08 + i) * 8, y, r, 0, 7); c.fill(); });
  c.fillStyle = '#d4d0dd'; blobs.forEach(([x, y, r], i) => { c.beginPath(); c.arc(x + Math.sin(t * 0.08 + i) * 8 - 14, y - 18, r * 0.6, 0, 7); c.fill(); });
  c.restore();
};
// body water drop gauge. canvas 400x560
export const gauge = (c: Ctx, level: number, warn: number) => {
  const path = (c: Ctx) => { c.moveTo(200, 30); c.bezierCurveTo(260, 140, 360, 240, 360, 360); c.bezierCurveTo(360, 460, 290, 530, 200, 530); c.bezierCurveTo(110, 530, 40, 460, 40, 360); c.bezierCurveTo(40, 240, 140, 140, 200, 30); };
  shape(c, path, '#e8f6ff', 0);
  c.save(); c.beginPath(); path(c); c.clip(); c.fillStyle = warn > 0.5 ? '#ffb347' : '#4fb3f6'; c.fillRect(0, 530 - 480 * level, 400, 600); c.restore();
  shape(c, path, 'rgba(0,0,0,0)', 12);
  ln(c, [[120, 250], [100, 330]], 14, 'rgba(255,255,255,.85)');
};
// jar filling with sugar cubes. canvas 420x520
export const jar = (c: Ctx, fill: number) => {
  const path = (c: Ctx) => c.roundRect(60, 110, 300, 380, 40);
  shape(c, path, 'rgba(225,245,255,.92)', 0);
  c.save(); c.beginPath(); path(c); c.clip();
  const n = Math.floor(fill * 42);
  for (let i = 0; i < n; i++) { const col = i % 6, row = Math.floor(i / 6); const x = 80 + col * 46 + (row % 2) * 10, y = 450 - row * 46; shape(c, (c) => c.roundRect(x, y, 40, 40, 6), '#ffffff', 4); }
  c.restore();
  shape(c, path, 'rgba(0,0,0,0)', 10);
  shape(c, (c) => c.roundRect(40, 70, 340, 56, 14), '#ff8fab', 9);
};
// blood sugar chart on the wall: spike with flood, canvas 700x460
export const chart = (c: Ctx, prog: number) => {
  shape(c, (c) => c.roundRect(20, 20, 660, 420, 24), '#ffffff', 10);
  ln(c, [[80, 70], [80, 380], [640, 380]], 8);
  const pts: P[] = []; for (let i = 0; i <= 60; i++) { const x = i / 60; const y = 0.15 + 0.75 * Math.exp(-Math.pow((x - 0.32) / 0.09, 2)) + 0.3 * Math.exp(-Math.pow((x - 0.75) / 0.1, 2)); pts.push([80 + x * 560, 380 - y * 290]); }
  const n = Math.max(2, Math.floor(pts.length * clamp(prog)));
  ln(c, pts.slice(0, n), 16, INK); ln(c, pts.slice(0, n), 9, '#ff3b4f');
  ln(c, [[90, 380 - 0.42 * 290], [630, 380 - 0.42 * 290]], 5, '#36d16b');
};
// germ blobs. canvas 300x300
export const germ = (c: Ctx, t: number, col: string) => {
  c.save(); c.translate(150, 150); c.rotate(Math.sin(t * 0.15) * 0.2);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ln(c, [[Math.cos(a) * 70, Math.sin(a) * 70], [Math.cos(a) * 110, Math.sin(a) * 110]], 10); dot(c, [Math.cos(a) * 112, Math.sin(a) * 112], 14, col); }
  shape(c, ell(0, 0, 86, 80), col, 9);
  dot(c, [-26, -10], 10); dot(c, [26, -10], 10);
  ln(c, [[-34, -36], [-12, -24]], 7); ln(c, [[34, -36], [12, -24]], 7);
  ln(c, [[-24, 26], [-8, 18], [8, 26], [24, 18]], 7); c.restore();
};
// acid drips. canvas 300x300
export const acid = (c: Ctx, t: number) => {
  for (let i = 0; i < 3; i++) { const y = ((t * 4 + i * 90) % 260) + 20; shape(c, (c) => { c.moveTo(60 + i * 90, y - 40); c.quadraticCurveTo(90 + i * 90, y + 10, 60 + i * 90, y + 20); c.quadraticCurveTo(30 + i * 90, y + 10, 60 + i * 90, y - 40); }, '#b6f23c', 6); }
};
// kidney stones. canvas 300x200
export const stones = (c: Ctx, k: number[]) => {
  const ps: [number, number, number][] = [[70, 120, 46], [160, 140, 36], [230, 110, 42]];
  ps.forEach(([x, y, r], i) => { if (k[i] <= 0) return; c.save(); c.translate(x, y); c.scale(k[i], k[i]);
    shape(c, (c) => { c.moveTo(-r, 0); c.lineTo(-r * 0.5, -r * 0.8); c.lineTo(r * 0.4, -r * 0.9); c.lineTo(r, -r * 0.1); c.lineTo(r * 0.6, r * 0.7); c.lineTo(-r * 0.6, r * 0.75); }, '#a59b8f', 7, '#8a8074'); c.restore(); });
};
// many glasses on a counter. canvas 900x240
export const glasses = (c: Ctx, n: number) => { for (let i = 0; i < 8; i++) { const k = clamp(n - i); if (k <= 0) continue; c.save(); c.translate(70 + i * 110, 160); c.scale(k * 1.1, k * 1.1); drawProp(c, 'glass', [0, 0]); c.restore(); } };
// coffee + tea with ticks. canvas 600x260
export const coffeeTea = (c: Ctx, k: number[]) => { drawProp(c, 'mug', [160, 170], 1.4); teaMug(c, 430, 174); tick(c, 160, 70, 1.1, k[0]); tick(c, 430, 70, 1.1, k[1]); };
// sugar cube pile for "600 teaspoons" etc not used; plate on table. canvas 400x200
export const plate = (c: Ctx, full: number) => { shape(c, ell(200, 120, 160, 50), '#ffffff', 8); if (full > 0.5) { shape(c, ell(150, 96, 70, 34), '#f0b35b', 6); shape(c, ell(250, 98, 60, 30), '#6cc070', 6); shape(c, ell(200, 80, 50, 28), '#e0603a', 6); } else { shape(c, ell(200, 104, 50, 22), '#6cc070', 6); } };
// up arrow for weight gain. canvas 240x340
export const upArrow = (c: Ctx, k: number) => { if (k <= 0) return; c.save(); c.translate(120, 320); c.scale(1, k); shape(c, (c) => { c.moveTo(-40, 0); c.lineTo(-40, -180); c.lineTo(-90, -180); c.lineTo(0, -300); c.lineTo(90, -180); c.lineTo(40, -180); c.lineTo(40, 0); }, '#ff3b4f', 10); c.restore(); };
export const sparkle = (c: Ctx, t: number) => { for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * 0.05, r = 90 + (i % 2) * 40, s = 0.6 + 0.4 * Math.sin(t * 0.3 + i); c.save(); c.translate(150 + Math.cos(a) * r, 150 + Math.sin(a) * r); c.scale(s, s);
  shape(c, (c) => { c.moveTo(0, -30); c.lineTo(8, -8); c.lineTo(30, 0); c.lineTo(8, 8); c.lineTo(0, 30); c.lineTo(-8, 8); c.lineTo(-30, 0); c.lineTo(-8, -8); }, '#ffe066', 5); c.restore(); } };

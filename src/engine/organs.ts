// Kawaii organ characters: glossy soft-shaded bodies, dot eyes, blush, thin black limbs.
// Design canvas 600 x 800, feet at y = 780.
import { Ctx, P, INK, ln, dot, face, Face } from './toon';

export type OrganK = 'brain' | 'heart' | 'stomach' | 'liver' | 'kidneys' | 'bladder' | 'tooth' | 'intestines' | 'pancreas';
export type ArmMode = 'down' | 'up' | 'hips' | 'wave' | 'five' | 'head' | 'hold';
export type OrganPose = { face: Face; wave?: number; step?: number; arms?: ArmMode; arms2?: ArmMode; armT?: number; level?: number; droop?: number; sq?: number; sway?: number };

const LW = 9; // limb width
const limbs = (c: Ctx, arms: [P, P], legs: [P, P], p: OrganPose) => {
  const st = p.step ?? 0;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, [x, y] = legs[i];
    const sw = Math.sin(st * Math.PI * 2) * s * 10;
    ln(c, [[x, y], [x + sw, 752]], LW);
    c.save(); c.fillStyle = INK; c.beginPath(); c.ellipse(x + sw + s * 6, 758, 28, 15, 0, 0, 7); c.fill(); c.restore();
  }
  const wv = Math.sin((p.wave ?? 0) * Math.PI * 2);
  const tgt = (mode: ArmMode, s: number, x: number, y: number): [P, P] => {
    if (mode === 'up' || ((mode === 'wave' || mode === 'five') && s === 1)) return [[x + s * 55, y - 50], [x + s * (64 + wv * 12), y - 125]];
    if (mode === 'hips') return [[x + s * 64, y + 34], [x + s * 16, y + 70]];
    if (mode === 'head') return [[x + s * 66, y - 36], [x + s * 22, y - 105]];
    if (mode === 'hold' && s === 1) return [[x + s * 30, y + 70], [x - s * 40, y + 90]];
    return [[x + s * 48, y + 60], [x + s * 58, y + 128 + wv * 4]];
  };
  const t = p.armT ?? 1, A = p.arms ?? 'down', B = p.arms2 ?? A;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, [x, y] = arms[i];
    const [e0, h0] = tgt(A, s, x, y), [e1, h1] = tgt(B, s, x, y);
    const e: P = [e0[0] + (e1[0] - e0[0]) * t, e0[1] + (e1[1] - e0[1]) * t], h: P = [h0[0] + (h1[0] - h0[0]) * t, h0[1] + (h1[1] - h0[1]) * t];
    c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(e[0], e[1], h[0], h[1]); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); c.restore();
    dot(c, h, 15);
  }
};
const mix = (h: string, k: number) => { const n = parseInt(h.slice(1), 16); const f = (v: number) => Math.round(Math.max(0, Math.min(255, k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
// soft glossy body: radial gradient fill, ink outline, gloss highlight
const body = (c: Ctx, path: (c: Ctx) => void, col: string, cx: number, cy: number, r: number, gloss: [number, number, number] | null = [-0.45, -0.55, 0.22]) => {
  c.save(); c.beginPath(); path(c); c.closePath();
  const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.05, cx, cy, r * 1.25);
  g.addColorStop(0, mix(col, 0.18)); g.addColorStop(0.6, col); g.addColorStop(1, mix(col, -0.22));
  c.fillStyle = g; c.fill();
  if (gloss) { c.save(); c.clip(); c.globalAlpha = 0.55; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx + gloss[0] * r, cy + gloss[1] * r, r * gloss[2] * 1.3, r * gloss[2] * 0.75, -0.5, 0, 7); c.fill(); c.restore(); }
  c.beginPath(); path(c); c.closePath(); c.lineWidth = 9; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore();
};
const fc = (c: Ctx, x: number, y: number, W: number, p: OrganPose) => face(c, x, y, W, p.face, { blush: true });

export const drawOrgan = (c: Ctx, k: OrganK, p: OrganPose) => {
  c.save();
  { const q = p.sq ?? 0; c.translate(300, 770); c.rotate(((p.sway ?? 0) * Math.PI) / 180); c.scale(1 - q * 0.6, 1 + q); c.translate(-300, -770); }
  const d = p.droop ?? 0;
  if (k === 'brain') {
    limbs(c, [[175, 420], [425, 420]], [[255, 560], [345, 560]], p);
    c.translate(0, d * 30);
    const lobes: [number, number, number][] = [[205, 300, 92], [300, 262, 104], [395, 300, 92], [178, 405, 84], [422, 405, 84], [300, 445, 104], [245, 375, 96], [355, 375, 96]];
    c.save(); c.fillStyle = INK; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r + 9, 0, 7); c.fill(); } c.restore();
    const g = c.createRadialGradient(240, 290, 20, 300, 370, 230); g.addColorStop(0, '#ffd3e6'); g.addColorStop(0.6, '#ffadd0'); g.addColorStop(1, '#e889b3');
    c.save(); c.fillStyle = g; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore();
    ln(c, [[300, 170], [296, 220], [304, 262]], 7);
    for (const s of [-1, 1]) {
      ln(c, [[300 + s * 62, 214], [300 + s * 94, 240], [300 + s * 82, 272]], 6, '#c9628f');
      ln(c, [[300 + s * 152, 272], [300 + s * 122, 306], [300 + s * 160, 334]], 6, '#c9628f');
      ln(c, [[300 + s * 196, 400], [300 + s * 166, 428], [300 + s * 190, 462]], 6, '#c9628f');
      ln(c, [[300 + s * 92, 500], [300 + s * 122, 518]], 6, '#c9628f');
    }
    c.save(); c.globalAlpha = 0.55; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(225, 250, 34, 18, -0.6, 0, 7); c.fill(); c.restore();
    fc(c, 300, 372, 280, p);
  } else if (k === 'heart') {
    limbs(c, [[170, 360], [430, 360]], [[262, 560], [338, 560]], p);
    ln(c, [[262, 220], [262, 170]], 34, INK); ln(c, [[262, 220], [262, 172]], 22, '#e0405a');
    ln(c, [[330, 216], [330, 180], [362, 160]], 34, INK); ln(c, [[330, 216], [330, 182], [360, 162]], 22, '#4f9cf0');
    body(c, (c) => { c.moveTo(300, 610); c.bezierCurveTo(140, 500, 110, 390, 135, 310); c.bezierCurveTo(170, 205, 290, 210, 300, 290); c.bezierCurveTo(310, 210, 430, 205, 465, 310); c.bezierCurveTo(490, 390, 460, 500, 300, 610); }, '#f2384f', 300, 380, 190);
    fc(c, 300, 380, 270, p);
  } else if (k === 'stomach') {
    limbs(c, [[175, 420], [440, 390]], [[265, 600], [355, 600]], p);
    body(c, (c) => { c.moveTo(380, 160); c.bezierCurveTo(420, 140, 450, 170, 440, 220); c.bezierCurveTo(520, 300, 520, 560, 360, 630); c.bezierCurveTo(240, 680, 125, 615, 145, 520); c.bezierCurveTo(155, 450, 230, 470, 280, 468); c.bezierCurveTo(360, 458, 380, 350, 362, 240); c.bezierCurveTo(354, 200, 356, 172, 380, 160); }, '#f6a45e', 360, 470, 190, [-0.15, -0.6, 0.18]);
    body(c, (c) => c.roundRect(368, 104, 38, 74, 16), '#f6a45e', 387, 140, 40, null);
    fc(c, 335, 525, 240, p);
  } else if (k === 'liver') {
    limbs(c, [[130, 380], [480, 350]], [[235, 540], [370, 540]], p);
    body(c, (c) => { c.moveTo(100, 360); c.bezierCurveTo(115, 245, 400, 215, 500, 275); c.bezierCurveTo(545, 300, 525, 380, 470, 440); c.bezierCurveTo(400, 515, 300, 565, 220, 548); c.bezierCurveTo(130, 528, 90, 440, 100, 360); }, '#b84a26', 300, 380, 210);
    ln(c, [[330, 250], [318, 330]], 5, '#7a2a12');
    fc(c, 285, 392, 270, p);
  } else if (k === 'kidneys') {
    limbs(c, [[105, 420], [495, 420]], [[200, 580], [400, 580]], p);
    for (const s of [-1, 1]) {
      const cx = 300 + s * 118;
      body(c, (c) => {
        c.moveTo(cx, 250); c.bezierCurveTo(cx + s * 130, 240, cx + s * 140, 570, cx, 585); c.bezierCurveTo(cx - s * 90, 595, cx - s * 112, 510, cx - s * 50, 462);
        c.bezierCurveTo(cx - s * 20, 435, cx - s * 20, 395, cx - s * 50, 370); c.bezierCurveTo(cx - s * 110, 325, cx - s * 90, 258, cx, 250);
      }, '#efb45e', cx + s * 20, 410, 150, [-0.3, -0.75, 0.18]);
    }
    ln(c, [[250, 470], [300, 480], [350, 470]], LW); dot(c, [300, 480], 15);
    for (const s of [-1, 1]) face(c, 300 + s * 130, 420, 170, { ...p.face, look: s * 0.5 }, { blush: true });
  } else if (k === 'bladder') {
    limbs(c, [[158, 430], [442, 430]], [[255, 600], [345, 600]], p);
    const L = p.level ?? 0.6;
    const path = (c: Ctx) => { c.moveTo(300, 215); c.bezierCurveTo(460, 215, 470, 410, 440, 490); c.bezierCurveTo(410, 570, 350, 610, 300, 610); c.bezierCurveTo(250, 610, 190, 570, 160, 490); c.bezierCurveTo(130, 410, 140, 215, 300, 215); };
    body(c, path, '#f4cfe0', 300, 400, 200, null);
    c.save(); c.beginPath(); path(c); c.clip(); const top = 610 - 395 * L;
    const g = c.createLinearGradient(0, top, 0, 610); g.addColorStop(0, '#8fdcfa'); g.addColorStop(1, '#4cb6ee'); c.fillStyle = g;
    c.beginPath(); c.moveTo(100, top); for (let x = 100; x <= 500; x += 20) c.lineTo(x, top + Math.sin(x / 30 + (p.wave ?? 0) * 6) * 7); c.lineTo(500, 700); c.lineTo(100, 700); c.fill();
    c.globalAlpha = 0.55; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(220, 285, 40, 22, -0.6, 0, 7); c.fill(); c.restore();
    c.save(); c.beginPath(); path(c); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.restore();
    fc(c, 300, 390, 260, p);
  } else if (k === 'tooth') {
    limbs(c, [[178, 380], [422, 380]], [[245, 610], [355, 610]], p);
    body(c, (c) => { c.moveTo(178, 225); c.bezierCurveTo(178, 155, 255, 155, 300, 192); c.bezierCurveTo(345, 155, 422, 155, 422, 225); c.bezierCurveTo(432, 355, 414, 470, 396, 565); c.quadraticCurveTo(378, 630, 352, 585); c.lineTo(322, 510); c.quadraticCurveTo(300, 492, 278, 510); c.lineTo(248, 585); c.quadraticCurveTo(222, 630, 204, 565); c.bezierCurveTo(186, 470, 168, 355, 178, 225); }, '#ffffff', 300, 360, 210);
    fc(c, 300, 340, 250, p);
  } else if (k === 'intestines') {
    limbs(c, [[140, 380], [460, 380]], [[255, 570], [345, 570]], p);
    const R = 33; const rows = [232, 336, 440, 544];
    const pts: P[] = [];
    rows.forEach((y, i) => { const a = i % 2 ? 448 : 152, b = i % 2 ? 152 : 448; for (let t = 0; t <= 6; t++) pts.push([a + ((b - a) * t) / 6, y]); });
    const tube = (w: number, col: string | CanvasGradient) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
      pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); c.restore(); };
    tube(2 * R + 18, INK);
    pts.forEach(([x, y], n) => dot(c, [x, y], R * (n % 2 ? 0.82 : 1.16) + 9));
    const g = c.createRadialGradient(230, 260, 20, 300, 380, 280); g.addColorStop(0, '#ffd0d0'); g.addColorStop(0.6, '#ffa9ad'); g.addColorStop(1, '#e98289');
    tube(2 * R, g);
    pts.forEach(([x, y], n) => { c.save(); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * (n % 2 ? 0.82 : 1.16), 0, 7); c.fill(); c.restore(); });
    for (let n = 1; n < pts.length; n++) if (pts[n][1] === pts[n - 1][1]) { const x = (pts[n][0] + pts[n - 1][0]) / 2; ln(c, [[x, pts[n][1] - R * 0.7], [x, pts[n][1] + R * 0.7]], 4, '#d9707b'); }
    ln(c, [[185, 214], [400, 214]], 7, 'rgba(255,255,255,.7)');
    face(c, 300, 326, 190, p.face, { blush: true });
  } else if (k === 'pancreas') {
    limbs(c, [[140, 410], [460, 390]], [[250, 470], [360, 455]], p);
    body(c, (c) => { c.moveTo(90, 450); c.bezierCurveTo(70, 350, 190, 320, 270, 335); c.bezierCurveTo(360, 345, 450, 300, 520, 330); c.bezierCurveTo(570, 355, 545, 420, 490, 425); c.bezierCurveTo(400, 430, 330, 450, 270, 480); c.bezierCurveTo(190, 525, 105, 520, 90, 450); }, '#f6dc8a', 290, 400, 200, [-0.6, -0.35, 0.16]);
    for (const [x, y] of [[360, 360], [420, 345], [470, 380], [200, 470], [160, 420]] as P[]) dot(c, [x, y], 9, '#e2bb5a');
    fc(c, 245, 412, 220, p);
  }
  c.restore();
};

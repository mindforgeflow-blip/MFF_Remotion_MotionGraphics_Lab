// Kawaii organ characters. Design canvas 600 x 800, feet at y = 780.
import { Ctx, P, INK, ln, dot, shape, ell, face, Face } from './toon';

export type OrganK = 'brain' | 'heart' | 'stomach' | 'liver' | 'kidneys' | 'bladder' | 'tooth' | 'intestines' | 'pancreas';
export type OrganPose = { face: Face; wave?: number; step?: number; arms?: 'down' | 'up' | 'hips' | 'wave' | 'five' | 'head'; level?: number; droop?: number };

const LEG = 10;
// limbs drawn before the body so the joints are covered
const limbs = (c: Ctx, arms: [P, P], legs: [P, P], p: OrganPose, col: string) => {
  const st = p.step ?? 0;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, [x, y] = legs[i];
    const sw = Math.sin(st * Math.PI * 2) * s * 10;
    ln(c, [[x, y], [x + sw * 0.4, (y + 770) / 2], [x + sw, 762]], LEG);
    shape(c, ell(x + sw + s * 10, 766, 26, 14), col, 6);
  }
  const mode = p.arms ?? 'down', wv = Math.sin((p.wave ?? 0) * Math.PI * 2);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, [x, y] = arms[i];
    let e: P, h: P;
    if (mode === 'up' || (mode === 'wave' && s === 1) || (mode === 'five' && s === 1)) {
      e = [x + s * 60, y - 50]; h = [x + s * (70 + wv * 14), y - 130];
    } else if (mode === 'hips') { e = [x + s * 70, y + 30]; h = [x + s * 20, y + 70]; }
    else if (mode === 'head') { e = [x + s * 70, y - 40]; h = [x + s * 26, y - 110]; }
    else { e = [x + s * 50, y + 50]; h = [x + s * 62, y + 118 + wv * 4]; }
    ln(c, [[x, y], e, h], LEG); dot(c, h, 15);
  }
};

const bodyFace = (c: Ctx, cx: number, cy: number, W: number, p: OrganPose) => face(c, cx, cy, W, p.face, { blush: true });

export const drawOrgan = (c: Ctx, k: OrganK, p: OrganPose) => {
  c.save();
  const d = p.droop ?? 0;
  if (k === 'brain') {
    limbs(c, [[175, 420], [425, 420]], [[250, 600], [350, 600]], p, '#e86a9a');
    c.translate(0, d * 30);
    const lobes: [number, number, number][] = [[200, 300, 105], [300, 250, 118], [400, 300, 105], [175, 420, 95], [425, 420, 95], [300, 470, 120], [240, 380, 110], [360, 380, 110]];
    // union outline trick: draw thick ink circles, then fill circles on top
    c.save(); c.fillStyle = INK; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r + 8, 0, Math.PI * 2); c.fill(); } c.restore();
    c.save(); c.fillStyle = '#ff9ec4'; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); } c.restore();
    c.save(); c.globalAlpha = 0.35; c.fillStyle = '#e8669a'; for (const [x, y, r] of [lobes[3], lobes[4], lobes[5]]) { c.beginPath(); c.arc(x + 14, y + 30, r * 0.72, 0, Math.PI * 2); c.fill(); } c.restore();
    ln(c, [[300, 140], [296, 200], [304, 240]], 7);
    for (const s of [-1, 1]) {
      ln(c, [[300 + s * 60, 200], [300 + s * 92, 230], [300 + s * 80, 268]], 6);
      ln(c, [[300 + s * 150, 260], [300 + s * 118, 300], [300 + s * 160, 330]], 6);
      ln(c, [[300 + s * 190, 410], [300 + s * 160, 440], [300 + s * 186, 480]], 6);
      ln(c, [[300 + s * 90, 520], [300 + s * 120, 540]], 6);
    }
    bodyFace(c, 300, 380, 300, p);
  } else if (k === 'heart') {
    limbs(c, [[170, 370], [430, 370]], [[250, 600], [350, 600]], p, '#c9304a');
    shape(c, (c) => { c.moveTo(300, 640); c.bezierCurveTo(120, 520, 90, 380, 120, 300); c.bezierCurveTo(160, 190, 290, 200, 300, 290); c.bezierCurveTo(310, 200, 440, 190, 480, 300); c.bezierCurveTo(510, 380, 480, 520, 300, 640); }, '#ff4f6d', 8, '#e43a5a');
    shape(c, (c) => c.roundRect(250, 200, 34, 70, 14), '#5aa9ff', 6); shape(c, (c) => c.roundRect(318, 190, 34, 80, 14), '#ff4f6d', 6);
    bodyFace(c, 300, 400, 300, p);
  } else if (k === 'stomach') {
    limbs(c, [[170, 400], [440, 380]], [[260, 620], [360, 620]], p, '#e0784f');
    shape(c, (c) => { c.moveTo(380, 160); c.bezierCurveTo(420, 140, 450, 170, 440, 220); c.bezierCurveTo(520, 300, 520, 560, 360, 640); c.bezierCurveTo(240, 690, 120, 620, 140, 520); c.bezierCurveTo(150, 450, 230, 470, 280, 470); c.bezierCurveTo(360, 460, 380, 350, 360, 240); c.bezierCurveTo(352, 200, 356, 172, 380, 160); }, '#ff9a7a', 8, '#f07b5a');
    shape(c, (c) => c.roundRect(366, 100, 40, 80, 16), '#ff9a7a', 7);
    bodyFace(c, 340, 520, 260, p);
  } else if (k === 'liver') {
    limbs(c, [[140, 380], [470, 360]], [[230, 560], [380, 560]], p, '#8a2f2f');
    shape(c, (c) => { c.moveTo(100, 360); c.bezierCurveTo(120, 250, 400, 220, 500, 280); c.bezierCurveTo(540, 300, 520, 380, 470, 440); c.bezierCurveTo(400, 520, 300, 580, 220, 560); c.bezierCurveTo(130, 540, 90, 440, 100, 360); }, '#c0504d', 8, '#a43d3b');
    bodyFace(c, 290, 400, 280, p);
  } else if (k === 'kidneys') {
    limbs(c, [[110, 400], [490, 400]], [[220, 620], [380, 620]], p, '#b2493f');
    for (const s of [-1, 1]) shape(c, (c) => {
      const cx = 300 + s * 115;
      c.moveTo(cx, 220); c.bezierCurveTo(cx + s * 140, 210, cx + s * 150, 580, cx, 600); c.bezierCurveTo(cx - s * 90, 610, cx - s * 110, 520, cx - s * 50, 470);
      c.bezierCurveTo(cx - s * 20, 440, cx - s * 20, 380, cx - s * 50, 350); c.bezierCurveTo(cx - s * 110, 300, cx - s * 90, 230, cx, 220);
    }, '#e06a5c', 8, '#c9554a');
    ln(c, [[245, 410], [300, 450], [355, 410]], 9, '#ffd36b'); ln(c, [[300, 450], [300, 520]], 9, '#ffd36b');
    for (const s of [-1, 1]) face(c, 300 + s * 130, 400, 170, { ...p.face, look: s * 0.6 }, { blush: true });
  } else if (k === 'bladder') {
    limbs(c, [[155, 420], [445, 420]], [[250, 630], [350, 630]], p, '#e3b83c');
    const L = p.level ?? 0.6;
    const path = (c: Ctx) => { c.moveTo(300, 200); c.bezierCurveTo(470, 200, 480, 420, 440, 520); c.bezierCurveTo(410, 600, 340, 640, 300, 640); c.bezierCurveTo(260, 640, 190, 600, 160, 520); c.bezierCurveTo(120, 420, 130, 200, 300, 200); };
    shape(c, path, '#fff6c8', 0);
    c.save(); c.beginPath(); path(c); c.clip(); c.fillStyle = '#ffd84d'; const top = 640 - 440 * L;
    c.beginPath(); c.moveTo(100, top); for (let x = 100; x <= 500; x += 20) c.lineTo(x, top + Math.sin(x / 30 + (p.wave ?? 0) * 6) * 6); c.lineTo(500, 700); c.lineTo(100, 700); c.fill(); c.restore();
    shape(c, path, 'rgba(0,0,0,0)', 8);
    shape(c, (c) => c.roundRect(280, 630, 40, 40, 10), '#ffd84d', 6);
    ln(c, [[220, 280], [200, 340]], 10, 'rgba(255,255,255,.9)');
    bodyFace(c, 300, 400, 280, p);
  } else if (k === 'tooth') {
    limbs(c, [[170, 380], [430, 380]], [[240, 640], [360, 640]], p, '#e8e4dc');
    shape(c, (c) => { c.moveTo(170, 220); c.bezierCurveTo(170, 150, 250, 150, 300, 190); c.bezierCurveTo(350, 150, 430, 150, 430, 220); c.bezierCurveTo(440, 360, 420, 480, 400, 580); c.quadraticCurveTo(380, 650, 350, 600); c.lineTo(320, 520); c.quadraticCurveTo(300, 500, 280, 520); c.lineTo(250, 600); c.quadraticCurveTo(220, 650, 200, 580); c.bezierCurveTo(180, 480, 160, 360, 170, 220); }, '#ffffff', 8, '#e3e7f0');
    ln(c, [[210, 220], [215, 260]], 10, '#fff');
    bodyFace(c, 300, 340, 260, p);
  } else if (k === 'intestines') {
    limbs(c, [[140, 380], [460, 380]], [[250, 560], [350, 560]], p, '#e58a8a');
    const R = 38; const rows = [230, 330, 430, 530];
    const pts: P[] = [];
    rows.forEach((y, i) => { const a = i % 2 ? 450 : 150, b = i % 2 ? 150 : 450; for (let t = 0; t <= 5; t++) pts.push([a + ((b - a) * t) / 5, y]); });
    const tube = (w: number, col: string) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore(); };
    tube(2 * R + 16, INK);
    // bumps: alternating radius
    pts.forEach(([x, y], n) => dot(c, [x, y], R * (n % 2 ? 0.86 : 1.04) + 8));
    tube(2 * R, '#ffb3b3');
    pts.forEach(([x, y], n) => dot(c, [x, y], R * (n % 2 ? 0.86 : 1.04), '#ffb3b3'));
    for (let n = 1; n < pts.length; n++) if (pts[n][1] === pts[n - 1][1]) { const x = (pts[n][0] + pts[n - 1][0]) / 2; ln(c, [[x, pts[n][1] - R * 0.7], [x, pts[n][1] + R * 0.7]], 4, '#e07f86'); }
    ln(c, [[190, 212], [400, 212]], 7, 'rgba(255,255,255,.75)');
    dot(c, pts[0], 18, '#c95a68'); dot(c, pts[pts.length - 1], 18, '#c95a68');
    face(c, 300, 322, 190, p.face, { blush: true });
  } else if (k === 'pancreas') {
    limbs(c, [[130, 420], [470, 400]], [[240, 470], [370, 450]], p, '#e9a23b');
    shape(c, (c) => {
      c.moveTo(80, 470); c.bezierCurveTo(60, 360, 180, 320, 260, 340);
      for (let i = 0; i < 6; i++) { const x = 260 + i * 45; c.quadraticCurveTo(x + 22, 300 - (i % 2) * 16, x + 45, 330 - i * 6); }
      c.bezierCurveTo(560, 320, 560, 410, 500, 430);
      for (let i = 0; i < 6; i++) { const x = 500 - i * 50; c.quadraticCurveTo(x - 25, 470 + (i % 2) * 16, x - 50, 450 + i * 6); }
      c.bezierCurveTo(160, 520, 90, 540, 80, 470);
    }, '#ffc861', 8, '#f2b043');
    bodyFace(c, 270, 410, 240, p);
  }
  c.restore();
};

export const ORGAN_H: Record<OrganK, number> = { brain: 1.05, heart: 1.0, stomach: 1.05, liver: 0.95, kidneys: 1.0, bladder: 1.0, tooth: 0.95, intestines: 1.05, pancreas: 0.9 };

// Canvas2D cartoon drawing: people (bean heads, stick limbs, ink dot hands),
// faces, and hand props. Design canvas 600 x 1000, soles at y = 975.
export type Ctx = CanvasRenderingContext2D;
export type P = [number, number];
export const INK = '#241726';

export type Mood = 'neutral' | 'happy' | 'sad' | 'shock' | 'pain' | 'tired' | 'proud' | 'smug' | 'worried';
export type Face = { mood: Mood; talk: number; blink: boolean; look?: number };

export const ln = (c: Ctx, pts: P[], w: number, col = INK) => {
  c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
};
export const dot = (c: Ctx, p: P, r: number, col = INK) => {
  c.save(); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill(); c.restore();
};
export const shape = (c: Ctx, path: (c: Ctx) => void, fill: string, ink = 7, shade?: string) => {
  c.save(); c.beginPath(); path(c); c.closePath(); c.fillStyle = fill; c.fill();
  if (shade) {
    c.save(); c.clip(); c.translate(-24, -20); c.beginPath(); c.rect(-2000, -2000, 5000, 5000); path(c); c.closePath();
    c.fillStyle = shade; c.fill('evenodd'); c.restore();
  }
  if (ink) { c.beginPath(); path(c); c.closePath(); c.lineWidth = ink; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
  c.restore();
};
export const ell = (cx: number, cy: number, rx: number, ry: number, rot = 0) => (c: Ctx) => c.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);

// bean head: narrower chin, slightly pointed crown
export const beanPath = (cx: number, cy: number, w: number, h: number) => (c: Ctx) => {
  const rx = w / 2, ry = h / 2;
  c.moveTo(cx, cy - ry);
  c.bezierCurveTo(cx + rx * 0.62, cy - ry, cx + rx, cy - ry * 0.55, cx + rx, cy - ry * 0.02);
  c.bezierCurveTo(cx + rx, cy + ry * 0.55, cx + rx * 0.55, cy + ry, cx, cy + ry);
  c.bezierCurveTo(cx - rx * 0.55, cy + ry, cx - rx, cy + ry * 0.55, cx - rx, cy - ry * 0.02);
  c.bezierCurveTo(cx - rx, cy - ry * 0.55, cx - rx * 0.62, cy - ry, cx, cy - ry);
};

// ---------- faces ----------
export const face = (c: Ctx, cx: number, cy: number, W: number, f: Face, opts: { blush?: boolean; ink?: string } = {}) => {
  const k = W / 300, ink = opts.ink ?? INK, ex = 0.13 * W, lk = (f.look ?? 0) * 8 * k;
  const m = f.mood;
  // eyes
  for (const s of [-1, 1]) {
    const x = cx + s * ex + lk, y = cy - 6 * k;
    if (f.blink || m === 'happy' || m === 'proud') {
      if (f.blink) ln(c, [[x - 13 * k, y], [x + 13 * k, y]], 6 * k, ink);
      else { c.save(); c.strokeStyle = ink; c.lineWidth = 6 * k; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + 6 * k, 13 * k, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.restore(); }
    } else if (m === 'pain') {
      ln(c, [[x - 12 * k * s, y - 10 * k], [x + 12 * k * s, y], [x - 12 * k * s, y + 10 * k]], 6 * k, ink);
    } else if (m === 'tired') {
      c.save(); c.fillStyle = ink; c.beginPath(); c.ellipse(x, y + 4 * k, 12 * k, 8 * k, 0, 0, Math.PI); c.fill(); c.restore();
      ln(c, [[x - 15 * k, y + 2 * k], [x + 15 * k, y + 2 * k]], 5 * k, ink);
    } else {
      const big = m === 'shock' ? 1.35 : 1;
      c.save(); c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, 10.5 * k * big, 15 * k * big, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 3 * k, y - 6 * k * big, 3.6 * k * big, 0, Math.PI * 2); c.fill(); c.restore();
    }
    // brows
    const by = y - 34 * k;
    const tilt = m === 'sad' || m === 'worried' || m === 'tired' ? -1 : m === 'pain' || m === 'smug' ? 1 : 0;
    const lift = m === 'shock' ? -10 * k : 0;
    ln(c, [[x - 15 * k, by + lift + tilt * s * -7 * k], [x + 15 * k, by + lift + tilt * s * 7 * k]], 6 * k, ink);
  }
  if (opts.blush) for (const s of [-1, 1]) { c.save(); c.globalAlpha = 0.45; c.fillStyle = '#ff6f91'; c.beginPath(); c.ellipse(cx + s * ex * 1.55, cy + 22 * k, 17 * k, 9 * k, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  // mouth
  const my = cy + 40 * k, t = Math.max(0, Math.min(3, f.talk));
  c.save(); c.strokeStyle = ink; c.lineWidth = 6 * k; c.lineCap = 'round'; c.lineJoin = 'round';
  if (t > 0) {
    const h = [0, 9, 17, 26][Math.round(t)] * k, w = (m === 'shock' ? 18 : 24) * k;
    c.fillStyle = '#5b1f2b'; c.beginPath();
    if (m === 'happy' || m === 'proud' || m === 'smug') { c.moveTo(cx - w, my - 4 * k); c.quadraticCurveTo(cx, my - 8 * k, cx + w, my - 4 * k); c.quadraticCurveTo(cx + w * 0.8, my + h + 6 * k, cx, my + h + 6 * k); c.quadraticCurveTo(cx - w * 0.8, my + h + 6 * k, cx - w, my - 4 * k); }
    else c.ellipse(cx, my + h / 3, w * 0.8, h / 2 + 5 * k, 0, 0, Math.PI * 2);
    c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = '#ff8a9a'; c.beginPath(); c.ellipse(cx, my + h + 4 * k, w * 0.6, h * 0.4 + 3 * k, 0, 0, Math.PI * 2); c.fill(); c.restore();
  } else if (m === 'happy' || m === 'proud') { c.beginPath(); c.arc(cx, my - 10 * k, 22 * k, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
  else if (m === 'smug') { c.beginPath(); c.moveTo(cx - 18 * k, my); c.quadraticCurveTo(cx + 4 * k, my + 8 * k, cx + 20 * k, my - 8 * k); c.stroke(); }
  else if (m === 'sad' || m === 'tired' || m === 'worried') { c.beginPath(); c.arc(cx, my + 16 * k, 16 * k, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
  else if (m === 'shock') { c.fillStyle = '#5b1f2b'; c.beginPath(); c.ellipse(cx, my + 4 * k, 11 * k, 15 * k, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
  else if (m === 'pain') { ln(c, [[cx - 20 * k, my + 4 * k], [cx - 10 * k, my - 4 * k], [cx, my + 4 * k], [cx + 10 * k, my - 4 * k], [cx + 20 * k, my + 4 * k]], 5.5 * k, ink); }
  else { c.beginPath(); c.moveTo(cx - 16 * k, my); c.quadraticCurveTo(cx, my + 6 * k, cx + 16 * k, my); c.stroke(); }
  c.restore();
};

// ---------- props held in a hand ----------
export type Prop = 'bottle' | 'can' | 'mug' | 'glass' | 'beans' | 'plate' | 'juice' | 'none';
export const drawProp = (c: Ctx, p: Prop, at: P, s = 1, fill = 1) => {
  const [x, y] = at; c.save(); c.translate(x, y); c.scale(s, s);
  if (p === 'bottle') {
    shape(c, (c) => { c.roundRect(-24, -70, 48, 120, 14); }, '#bfe6ff', 6);
    c.save(); c.beginPath(); c.roundRect(-24, -70, 48, 120, 14); c.clip(); c.fillStyle = '#5fb8f5'; c.fillRect(-30, 50 - 112 * fill, 60, 120); c.restore();
    ln(c, [[-24, -70], [-24, 50]], 0.1); shape(c, (c) => c.roundRect(-24, -70, 48, 120, 14), 'rgba(0,0,0,0)', 6);
    shape(c, (c) => c.roundRect(-13, -96, 26, 28, 6), '#2f7fd8', 6);
    shape(c, (c) => c.rect(-24, -20, 48, 28), '#ffffff', 5);
    ln(c, [[-12, -50], [-12, -30]], 6, 'rgba(255,255,255,.8)');
  } else if (p === 'can') {
    shape(c, (c) => c.roundRect(-26, -50, 52, 96, 10), '#e03a3a', 6);
    ln(c, [[-14, -8], [14, -18]], 9, '#fff'); ln(c, [[-14, 12], [14, 2]], 6, '#fff');
    shape(c, (c) => c.ellipse(0, -50, 26, 7, 0, 0, Math.PI * 2), '#c8c8cc', 5);
  } else if (p === 'mug') {
    c.save(); c.lineWidth = 12; c.strokeStyle = INK; c.beginPath(); c.arc(32, -4, 20, -1.2, 1.2); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#f2f2f2'; c.stroke(); c.restore();
    shape(c, (c) => c.roundRect(-32, -40, 64, 76, 10), '#f2f2f2', 6);
    shape(c, (c) => c.ellipse(0, -36, 28, 6, 0, 0, Math.PI * 2), '#6b3e26', 4);
  } else if (p === 'glass') {
    shape(c, (c) => { c.moveTo(-28, -52); c.lineTo(28, -52); c.lineTo(22, 44); c.lineTo(-22, 44); }, 'rgba(220,240,255,.9)', 6);
    c.save(); c.beginPath(); c.moveTo(-26, -30); c.lineTo(26, -30); c.lineTo(22, 44); c.lineTo(-22, 44); c.closePath(); c.fillStyle = '#7cc8f7'; c.fill(); c.restore();
    shape(c, (c) => { c.moveTo(-28, -52); c.lineTo(28, -52); c.lineTo(22, 44); c.lineTo(-22, 44); }, 'rgba(0,0,0,0)', 6);
  } else if (p === 'juice') {
    shape(c, (c) => c.rect(-26, -46, 52, 92), '#ffa726', 6);
    shape(c, (c) => c.ellipse(0, 4, 15, 15, 0, 0, Math.PI * 2), '#ff7043', 4);
    ln(c, [[12, -46], [20, -78]], 6);
  } else if (p === 'beans') {
    shape(c, (c) => { c.moveTo(-38, -56); c.lineTo(38, -56); c.lineTo(32, 46); c.lineTo(-32, 46); }, '#fff3f8', 6);
    const cols = ['#ff4d6d', '#ffd23f', '#3ddc97', '#7b61ff', '#ff8c42', '#2ec4f1'];
    for (let i = 0; i < 9; i++) shape(c, ell(-18 + (i % 3) * 18, -18 + Math.floor(i / 3) * 20, 9, 6, i), cols[i % 6], 3);
  } else if (p === 'plate') {
    shape(c, ell(0, 0, 70, 22), '#ffffff', 6);
    shape(c, ell(-14, -10, 26, 12), '#f0b35b', 4); shape(c, ell(20, -8, 20, 10), '#6cc070', 4);
  }
  c.restore();
};

// ---------- a person ----------
export type Hair = 'spiky' | 'pigtails';
export type Person = { skin: string; hair: Hair; hairCol: string; top: string; topShade: string; legs: string; shoe: string };
export const MC: Person = { skin: '#ffd9b8', hair: 'spiky', hairCol: '#1b1820', top: '#3fbf5a', topShade: '#2e9a45', legs: '#36507a', shoe: '#2a2230' };
export const FRIEND: Person = { skin: '#c98a5e', hair: 'pigtails', hairCol: '#3a2218', top: '#ff8a3d', topShade: '#e06d22', legs: '#5a3f8a', shoe: '#2a2230' };

export type Pose = {
  face: Face;
  armL?: [number, number]; armR?: [number, number]; // shoulder angle, elbow angle (deg, 0 = straight down, + = outward)
  propL?: Prop; propR?: Prop; propFill?: number;
  sit?: boolean; step?: number; lean?: number; headTilt?: number; hand2head?: boolean; bob?: number;
};

const limb = (c: Ctx, a: P, ang1: number, ang2: number, l1: number, l2: number, side: number, w: number): P => {
  const r1 = (ang1 * Math.PI) / 180, r2 = ((ang1 + ang2) * Math.PI) / 180;
  const e: P = [a[0] + side * Math.sin(r1) * l1, a[1] + Math.cos(r1) * l1];
  const h: P = [e[0] + side * Math.sin(r2) * l2, e[1] + Math.cos(r2) * l2];
  ln(c, [a, e, h], w); return h;
};

export const drawPerson = (c: Ctx, who: Person, p: Pose) => {
  c.save();
  const bob = p.bob ?? 0, sit = !!p.sit;
  c.translate(300, 975); c.rotate(((p.lean ?? 0) * Math.PI) / 180); c.translate(-300, -975 + bob);
  const hipY = sit ? 720 : 650, shY = hipY - 300, headCy = shY - 145;
  const W = 300, H = 282;
  // legs
  const st = p.step ?? 0;
  if (sit) {
    for (const s of [-1, 1]) {
      const hip: P = [300 + s * 42, hipY], knee: P = [300 + s * 52, hipY + 10], foot: P = [300 + s * 56, 955];
      // seated, facing camera: thighs come toward camera (short), shins down
      ln(c, [hip, knee, foot], 34, INK); ln(c, [hip, knee, foot], 22, who.legs);
      shape(c, ell(foot[0] + s * 10, 960, 34, 17), who.shoe, 6);
    }
  } else {
    for (const s of [-1, 1]) {
      const sw = Math.sin(st * Math.PI * 2) * s * 14;
      const hip: P = [300 + s * 40, hipY], knee: P = [300 + s * 44 + sw * 0.5, hipY + 160], foot: P = [300 + s * 48 + sw, 948];
      ln(c, [hip, knee, foot], 34, INK); ln(c, [hip, knee, foot], 22, who.legs);
      shape(c, ell(foot[0] + s * 12, 958, 36, 18), who.shoe, 6);
    }
  }
  // torso
  shape(c, (c) => { c.moveTo(232, shY + 8); c.quadraticCurveTo(300, shY - 18, 368, shY + 8); c.lineTo(384, hipY + 18); c.quadraticCurveTo(300, hipY + 36, 216, hipY + 18); }, who.top, 7, who.topShade);
  // arms
  const aL = p.armL ?? [12, 6], aR = p.armR ?? [12, 6];
  const handL = limb(c, [238, shY + 24], p.hand2head ? 150 : aL[0], p.hand2head ? 40 : aL[1], 135, 130, -1, 9);
  const handR = limb(c, [362, shY + 24], aR[0], aR[1], 135, 130, 1, 9);
  // head
  const hx = 300, hy = headCy;
  c.save(); c.translate(hx, hy + 120); c.rotate(((p.headTilt ?? 0) * Math.PI) / 180); c.translate(-hx, -hy - 120);
  ln(c, [[300, shY - 18], [300, hy + H / 2 - 10]], 30, INK); ln(c, [[300, shY - 18], [300, hy + H / 2 - 10]], 18, who.skin);
  if (who.hair === 'pigtails') for (const s of [-1, 1]) { shape(c, ell(hx + s * 168, hy - 10, 46, 62, s * 0.5), who.hairCol, 7); shape(c, ell(hx + s * 140, hy - 30, 14, 10), '#ff4d8d', 4); }
  shape(c, beanPath(hx, hy, W, H), who.skin, 8);
  // ears
  for (const s of [-1, 1]) shape(c, ell(hx + s * 150, hy + 12, 18, 26), who.skin, 6);
  shape(c, beanPath(hx, hy, W, H), who.skin, 0);
  if (who.hair === 'spiky') {
    shape(c, (c) => {
      const pts: P[] = [[-152, 10], [-170, -60], [-130, -60], [-150, -130], [-92, -108], [-80, -176], [-30, -132], [0, -190], [34, -134], [86, -178], [96, -110], [150, -132], [132, -64], [172, -60], [152, 10],
        [120, -40], [60, -70], [20, -46], [-30, -78], [-70, -44], [-120, -56]];
      pts.forEach(([x, y], i) => (i ? c.lineTo(hx + x, hy + y) : c.moveTo(hx + x, hy + y)));
    }, who.hairCol, 8);
    ln(c, [[hx - 40, hy - 120], [hx - 20, hy - 96]], 5, '#4a4560'); ln(c, [[hx + 50, hy - 124], [hx + 66, hy - 100]], 5, '#4a4560');
  } else {
    shape(c, (c) => { c.moveTo(hx - 150, hy + 10); c.bezierCurveTo(hx - 160, hy - 160, hx + 160, hy - 160, hx + 150, hy + 10); c.quadraticCurveTo(hx + 90, hy - 70, hx + 10, hy - 76); c.quadraticCurveTo(hx - 80, hy - 50, hx - 150, hy + 10); }, who.hairCol, 8);
  }
  face(c, hx, hy + 22, W, p.face);
  c.restore();
  // hands + props on top
  if (p.propL && p.propL !== 'none') drawProp(c, p.propL, [handL[0], handL[1] - 30], 1, p.propFill ?? 1);
  if (p.propR && p.propR !== 'none') drawProp(c, p.propR, [handR[0], handR[1] - 30], 1, p.propFill ?? 1);
  dot(c, handL, 17); dot(c, handR, 17);
  c.restore();
};

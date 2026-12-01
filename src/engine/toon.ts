// Canvas2D cartoon drawing: people (bean heads, stick limbs, ink dot hands),
// faces, and hand props. Design canvas 600 x 1000, soles at y = 975.
export type Ctx = CanvasRenderingContext2D;
export type P = [number, number];
export const INK = '#1c0b1f';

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
    const tilt = m === 'sad' || m === 'worried' || m === 'tired' || m === 'pain' ? 1 : 0;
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

// ---------- a person (bean body, round head, helmet hair) ----------
export type Hair = 'spiky' | 'bun';
export type Person = { skin: string; hair: Hair; hairCol: string; top: string; topDark: string; sleeve: string; legs: string; shoe: string; dress?: boolean };
export const MC: Person = { skin: '#f4dfc8', hair: 'spiky', hairCol: '#140a18', top: '#22963f', topDark: '#0f5f27', sleeve: '#17652b', legs: '#1c1430', shoe: '#5a2e1a' };
export const FRIEND: Person = { skin: '#c98a5e', hair: 'bun', hairCol: '#7a4320', top: '#2a9aa6', topDark: '#16636e', sleeve: '#1d7b86', legs: '#1c1430', shoe: '#1c1430', dress: true };

export type Pose = {
  face: Face;
  armL?: [number, number]; armR?: [number, number]; // shoulder angle, elbow bend (deg, 0 = down, + = outward)
  propL?: Prop; propR?: Prop; propFill?: number;
  sit?: boolean; step?: number; lean?: number; headTilt?: number; hand2head?: boolean; bob?: number;
};

const limb = (c: Ctx, a: P, ang1: number, ang2: number, l1: number, l2: number, side: number, w: number, col: string): P => {
  const r1 = (ang1 * Math.PI) / 180, r2 = ((ang1 + ang2) * Math.PI) / 180;
  const e: P = [a[0] + side * Math.sin(r1) * l1, a[1] + Math.cos(r1) * l1];
  const h: P = [e[0] + side * Math.sin(r2) * l2, e[1] + Math.cos(r2) * l2];
  ln(c, [a, e, h], w + 8, INK); ln(c, [a, e, h], w, col); return h;
};
const lin = (c: Ctx, y0: number, y1: number, a: string, b: string) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const rad = (c: Ctx, x: number, y: number, r: number, a: string, b: string) => { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.15); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const mix = (h: string, k: number) => { const n = parseInt(h.slice(1), 16); const f = (v: number) => Math.round(Math.max(0, Math.min(255, k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

export const drawPerson = (c: Ctx, who: Person, p: Pose) => {
  c.save();
  const bob = p.bob ?? 0, sit = !!p.sit;
  c.translate(300, 975); c.rotate(((p.lean ?? 0) * Math.PI) / 180); c.translate(-300, -975 + bob);
  // layout: standing body 300..650, legs to 955. seated: whole body sits lower, legs splay forward
  const top = sit ? 470 : 360, bot = sit ? 800 : 665;
  const hr = 150, hx = 300, hy = top - 112;
  const bw0 = 90, bw1 = who.dress ? 150 : 118; // half widths top / bottom
  // legs
  const st = p.step ?? 0;
  for (const s of [-1, 1]) {
    if (sit) {
      const hip: P = [300 + s * 50, bot - 30], ft: P = [300 + s * 150, 905];
      ln(c, [hip, ft], 16, INK); ln(c, [hip, ft], 9, who.legs);
      shape(c, ell(ft[0] + s * 14, ft[1] + 8, 40, 17, s * 0.5), who.shoe, 6);
    } else {
      const sw = Math.sin(st * Math.PI * 2) * s * 16;
      const hip: P = [300 + s * 48, bot - 20], ft: P = [300 + s * 56 + sw, 945];
      ln(c, [hip, ft], 16, INK); ln(c, [hip, ft], 9, who.legs);
      shape(c, ell(ft[0] + s * 16, 950, 40, 17), who.shoe, 6);
    }
  }
  // arms behind? no: draw back parts of arms after body for a clean read. body first
  const body = (c: Ctx) => {
    c.moveTo(hx - bw0, top + 40);
    c.bezierCurveTo(hx - bw0, top - 10, hx + bw0, top - 10, hx + bw0, top + 40);
    c.bezierCurveTo(hx + bw1 + 6, top + (bot - top) * 0.55, hx + bw1, bot - 10, hx, bot);
    c.bezierCurveTo(hx - bw1, bot - 10, hx - bw1 - 6, top + (bot - top) * 0.55, hx - bw0, top + 40);
  };
  shape(c, body, lin(c, top, bot, mix(who.top, 0.08), who.topDark) as unknown as string, 10);
  // side shading
  c.save(); c.beginPath(); body(c); c.clip(); c.globalAlpha = 0.25; c.fillStyle = who.topDark;
  c.beginPath(); c.ellipse(hx + bw1 * 0.95, (top + bot) / 2 + 30, 50, (bot - top) * 0.6, 0, 0, 7); c.fill(); c.restore();
  if (!who.dress) for (let i = 0; i < 4; i++) { const y = top + 60 + i * ((bot - top - 120) / 3); shape(c, ell(hx - 6, y, 10, 10), who.top, 4); }
  // arms
  const aL = p.armL ?? [10, 4], aR = p.armR ?? [10, 4];
  const shL: P = [hx - bw0 + 8, top + 50], shR: P = [hx + bw0 - 8, top + 50];
  const handL = limb(c, shL, p.hand2head ? 160 : aL[0], p.hand2head ? 30 : aL[1], 150, 140, -1, 15, who.sleeve);
  const handR = limb(c, shR, aR[0], aR[1], 150, 140, 1, 15, who.sleeve);
  // head
  c.save(); c.translate(hx, hy + hr); c.rotate(((p.headTilt ?? 0) * Math.PI) / 180); c.translate(-hx, -hy - hr);
  if (who.hair === 'bun') shape(c, ell(hx, hy - hr - 18, 56, 46), rad(c, hx, hy - hr - 18, 56, mix(who.hairCol, 0.2), who.hairCol) as unknown as string, 10);
  shape(c, ell(hx, hy, hr, hr), rad(c, hx, hy, hr, mix(who.skin, 0.12), mix(who.skin, -0.12)) as unknown as string, 11);
  // helmet hair: covers the top of the head, flat brow line
  const brow = hy - 12;
  const helmet = (c: Ctx) => {
    c.moveTo(hx - hr - 4, brow + 4); c.bezierCurveTo(hx - hr - 6, hy - hr * 1.3, hx + hr + 6, hy - hr * 1.3, hx + hr + 4, brow + 4);
    c.bezierCurveTo(hx + hr * 0.5, brow - 14, hx - hr * 0.5, brow - 14, hx - hr - 4, brow + 4);
  };
  if (who.hair === 'spiky') {
    shape(c, (c) => {
      const n = 7; c.moveTo(hx - hr * 0.92, hy - hr * 0.4);
      for (let i = 0; i <= n; i++) {
        const a0 = Math.PI * (1.13 + (i / n) * 0.74), r0 = hr * 0.98, r1 = hr * (1.5 + (i % 2) * 0.1);
        const am = a0 + (Math.PI * 0.74) / n / 2;
        c.lineTo(hx + Math.cos(a0) * r0, hy + Math.sin(a0) * r0);
        if (i < n) c.lineTo(hx + Math.cos(am) * r1, hy + Math.sin(am) * r1);
      }
      c.lineTo(hx + hr * 0.92, hy - hr * 0.4);
    }, who.hairCol, 9);
  }
  shape(c, helmet, who.hairCol, 10);
  ln(c, [[hx - 84, brow - 40], [hx - 24, brow - 60]], 7, mix(who.hairCol, 0.25));
  ln(c, [[hx + 34, brow - 60], [hx + 90, brow - 36]], 7, mix(who.hairCol, 0.25));
  face(c, hx, hy + 52, 300, p.face);
  c.restore();
  // props + hands on top
  if (p.propL && p.propL !== 'none') drawProp(c, p.propL, [handL[0] + 18, handL[1] - 34], 1, p.propFill ?? 1);
  if (p.propR && p.propR !== 'none') drawProp(c, p.propR, [handR[0] - 18, handR[1] - 34], 1, p.propFill ?? 1);
  dot(c, handL, 19); dot(c, handR, 19);
  c.restore();
};

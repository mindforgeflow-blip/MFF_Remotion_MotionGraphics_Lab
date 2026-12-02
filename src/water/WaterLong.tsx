import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Post } from '../engine/post';
import * as THREE from 'three';
import { Flat, Kitchen, Gut } from './sets';
import { SHOTS, shotAt, dayAt, RIPS, REW_A, REW_B, KICKS, CARDS, Cam, Shot, ROW, MK, MS } from './shots';
import { KX } from './sets';
import { L, W } from './timeline';
import { ease, clamp, pop } from './fx';

const FONT = 'Inter, "Inter Display", sans-serif';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const camAt = (s: Shot, f: number): Cam => {
  const t = ease((f - s.a) / Math.max(1, s.b - s.a));
  const [A, B] = s.cams;
  const c: Cam = { pos: [0, 1, 2].map((i) => lerp(A.pos[i], B.pos[i], t)) as Cam['pos'], look: [0, 1, 2].map((i) => lerp(A.look[i], B.look[i], t)) as Cam['look'], fov: lerp(A.fov, B.fov, t) };
  for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 8) { const a = (1 - d / 8) * 0.03 * (d % 2 ? -1 : 1); c.pos = [c.pos[0] + a, c.pos[1] - a * 0.6, c.pos[2]]; } }
  return c;
};

const dist = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera, scene } = useThree();
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.set(...cam.pos); pc.fov = cam.fov; pc.near = 0.05; pc.far = 80; pc.lookAt(...cam.look); pc.updateProjectionMatrix();
  scene.background = null;
  return null;
};

const LIGHT = {
  flat: { amb: '#ffe9d6', ambI: 1.25, dir: '#fff0dc', dirI: 1.5, dirP: [-3, 6, 5] as [number, number, number], bg: '#4f8a91' },
  kitchen: { amb: '#fff3dc', ambI: 1.3, dir: '#fff6e6', dirI: 1.4, dirP: [27, 6, 5] as [number, number, number], bg: '#e7c873' },
  gut: { amb: '#ffdbe6', ambI: 1.35, dir: '#ffe6ee', dirI: 1.2, dirP: [57, 6, 5] as [number, number, number], bg: '#9a5a86' },
};

const World: React.FC<{ s: Shot; f: number; cam?: Cam; vert?: boolean }> = ({ s, f, cam: cv, vert }) => {
  const L0 = LIGHT[s.set]; const cam = cv ?? camAt(s, f);
  return <>
    <Rig cam={cam} />
    <ambientLight color={L0.amb} intensity={L0.ambI} />
    <directionalLight color={L0.dir} intensity={L0.dirI} position={L0.dirP} />
    {s.set === 'flat' && <Flat table={!vert} />}
    {s.set === 'kitchen' && <Kitchen />}
    {s.set === 'gut' && <Gut />}
    {s.render(f)}
    <Post focus={dist(cam)} cInf={s.cInf ?? (dist(cam) < 2.7 ? 14 : dist(cam) < 3.8 ? 10 : 6)} />
  </>;
};

// ---------- vertical (Shorts) framing ----------
// Same lens direction as the long form, re-aimed at the shot's subject, with the field of view set so a
// chosen world width W fills the frame width of a tall canvas (aspect = width / height).
type VF = { x: number; y: number; w: number };
const VFRAME: Record<string, VF> = {
  cold: { x: MS[0], y: 1.05, w: 1.45 }, sofa3: { x: MS[0], y: 1.05, w: 1.5 }, myth: { x: 0, y: 1.45, w: 2.1 },
  brainCU: { x: ROW.brain[0], y: 1.25, w: 1.35 }, stomCU: { x: ROW.stomach[0], y: 0.7, w: 1.3 },
  bottle: { x: MK[0], y: 1.0, w: 1.45 }, kitchen14: { x: MK[0], y: 1.0, w: 1.45 }, sips: { x: MK[0], y: 1.0, w: 1.45 },
};
export const vcam = (c: Cam, v: VF, aspect: number): Cam => {
  const o = [c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]]; const d = Math.hypot(o[0], o[1], o[2]);
  const look: Cam['look'] = [v.x, v.y, c.look[2]];
  return { look, pos: [look[0] + o[0], look[1] + o[1], look[2] + o[2]], fov: (2 * Math.atan(v.w / aspect / 2 / d) * 180) / Math.PI };
};

// ---------- overlays ----------
const LEVELS: Record<number, [number, number, number]> = { 1: [0.5, 0.85, 0.6], 3: [0.6, 0.5, 0.22], 7: [0.75, 0.32, 0.6], 10: [0.8, 0.25, 0.72], 14: [0.85, 0.2, 0.8], 21: [0.9, 0.14, 0.86], 30: [0.95, 0.08, 0.95] };
const Meter: React.FC<{ label: string; v: number; col: string }> = ({ label, v, col }) => (
  <div style={{ display: 'flex', alignItems: 'center', marginTop: 14 }}>
    <div style={{ width: 135, fontSize: 25, fontWeight: 800, color: '#fff' }}>{label}</div>
    <div style={{ width: 190, height: 20, borderRadius: 10, background: '#3a2e44', border: '2px solid #2a2032', overflow: 'hidden' }}>
      <div style={{ width: `${v * 100}%`, height: '100%', borderRadius: 10, background: col }} />
    </div>
  </div>
);
const Hud: React.FC<{ f: number }> = ({ f }) => {
  const d = dayAt(f); const i = RIPS.findIndex(([, n]) => n === d); const r = RIPS[i];
  const t = ease(((f - (r ? r[0] : 0)) - 14) / 24);
  const a = i > 0 ? LEVELS[RIPS[i - 1][1]] : LEVELS[d], b = LEVELS[d];
  const v = a.map((x, k) => lerp(x, b[k], f < REW_B ? 1 : t));
  return (
    <div style={{ position: 'absolute', left: 40, top: 36, width: 380, padding: '22px 26px 24px', background: 'rgba(36,28,44,.88)', border: '4px solid #1c1424', borderRadius: 22, fontFamily: FONT }}>
      <div style={{ fontWeight: 900, fontSize: 40, color: '#ffd23f', lineHeight: 1 }}>DAY {d}</div>
      <Meter label="WATER" v={v[0]} col="#5bb8f0" />
      <Meter label="SUGAR" v={v[1]} col="#ff8a5b" />
      <Meter label="ENERGY" v={v[2]} col="#8fd14f" />
    </div>
  );
};
const TXT: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, color: '#fff', WebkitTextStroke: '10px #1c0b1f', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(28,11,31,.55)', letterSpacing: 1, textAlign: 'center', lineHeight: 1.05 };
const NumCard: React.FC<{ f: number; low?: boolean; vert?: boolean }> = ({ f, low, vert }) => {
  const c = CARDS.find((c) => f >= c.a && f < c.b); if (!c) return null;
  const k = pop(f, c.a), out = clamp((c.b - f) / 6);
  const [first, ...rest] = c.text.split(' ');
  return (
    <div style={{ position: 'absolute', left: vert ? 40 : low ? 460 : 90, top: vert ? (low ? 560 : 1400) : low ? 50 : 360, width: vert ? 1000 : low ? 1000 : 820, transform: `scale(${k * out})`, transformOrigin: 'center', ...TXT }}>
      <div style={{ fontSize: 104 }}><span style={{ color: c.col }}>{first}</span> {rest.join(' ')}</div>
      {c.sub && <div style={{ fontSize: 52, marginTop: 8 }}>{c.sub}</div>}
    </div>
  );
};
// organ name tag, projected from the organ's head into screen space and kept inside the frame
const PC = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 80);
const Tags: React.FC<{ s: Shot; f: number; cam?: Cam; W?: number; H?: number }> = ({ s, f, cam: cv, W = 1920, H = 1080 }) => {
  if (!s.tags) return null;
  const cam = cv ?? camAt(s, f); PC.aspect = W / H; PC.fov = cam.fov; PC.position.set(...cam.pos); PC.lookAt(...cam.look); PC.updateProjectionMatrix(); PC.updateMatrixWorld();
  return <>{s.tags(f).map((t) => {
    const v = new THREE.Vector3(...t.p).project(PC); if (v.z > 1 || t.k <= 0) return null;
    const x = Math.min(W - 220, Math.max(220, (v.x * 0.5 + 0.5) * W)), y = Math.max(96, (0.5 - v.y * 0.5) * H);
    return <div key={t.text} style={{ position: 'absolute', left: x - 300, top: y - 78, width: 600, display: 'flex', justifyContent: 'center', transform: `scale(${t.k})`, transformOrigin: '50% 100%' }}>
      <div style={{ ...TXT, fontSize: 58, color: t.col, WebkitTextStroke: '9px #1c0b1f', background: 'rgba(28,11,31,.0)', padding: '0 10px' }}>{t.text}</div>
    </div>;
  })}</>;
};
const Rip: React.FC<{ f: number; vert?: boolean }> = ({ f, vert }) => {
  const r = RIPS.find(([a]) => f >= a - 10 && f < a + 16); if (!r) return null;
  const [a, n] = r; const d = f - a;
  const page = (side: number, content: boolean) => {
    const drop = d < 0 ? ease((d + 10) / 8) : 1; const fly = d >= 2 ? ease((d - 2) / 13) : 0;
    const tx = side * fly * 1300, rot = side * fly * 28, ty = (1 - drop) * -1200 + fly * 260;
    return (
      <div style={{ position: 'absolute', left: vert ? 140 : 560, top: vert ? 560 : 160, width: 800, height: 760, transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`, clipPath: side < 0 ? 'polygon(0 0, 52% 0, 46% 30%, 54% 55%, 45% 80%, 50% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 50% 100%, 45% 80%, 54% 55%, 46% 30%)' }}>
        <div style={{ position: 'absolute', inset: 0, background: '#fffaf0', border: '10px solid #241726', borderRadius: 30, overflow: 'hidden', boxShadow: '14px 16px 0 rgba(36,23,38,.6)' }}>
          <div style={{ height: 180, background: '#ff5a5f', borderBottom: '10px solid #241726', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 96, color: '#fff' }}>DAY</div>
          {content && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 380, color: '#241726', textAlign: 'center', lineHeight: '540px' }}>{n}</div>}
        </div>
      </div>
    );
  };
  return <AbsoluteFill>{page(-1, true)}{page(1, true)}</AbsoluteFill>;
};
const Myth: React.FC<{ f: number; vert?: boolean }> = ({ f, vert }) => {
  const q0 = W('friend', 4), m0 = W('myth', 1), end = L('myth').b;
  if (f < q0 || f > end) return null;
  const qk = pop(f, q0), mk = pop(f, m0, 6);
  return <>
    {f < m0 + 60 && <div style={{ position: 'absolute', left: vert ? 40 : 460, top: vert ? 330 : 60, width: 1000, transform: `scale(${qk})`, ...TXT, fontSize: 84 }}><span style={{ color: '#ffd23f' }}>8</span> GLASSES A DAY?</div>}
    {f >= m0 && <div style={{ position: 'absolute', left: vert ? 330 : 820, top: vert ? 470 : 170, transform: `scale(${(2.2 - 1.2 * mk)}) rotate(-10deg)`, opacity: mk, fontFamily: FONT, fontWeight: 900, fontSize: 88, color: '#e8202e', background: '#fff', border: '9px solid #e8202e', borderRadius: 16, padding: '0 26px', letterSpacing: 4, boxShadow: '0 6px 0 rgba(28,11,31,.4)' }}>MYTH</div>}
  </>;
};
const SplitUI: React.FC = () => <>
  <div style={{ position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: '#1c0b1f' }} />
  {([['SODA', 0, '#ff6b5b'], ['JELLY BEANS', 960, '#b48cff']] as const).map(([t, x, c]) => (
    <div key={t} style={{ position: 'absolute', left: x, top: 950, width: 960, ...TXT, fontSize: 78, color: c }}>{t}</div>))}
</>;
const SplitUIV: React.FC = () => <>
  <div style={{ position: 'absolute', left: 0, top: 955, width: 1080, height: 10, background: '#1c0b1f' }} />
  {([['SODA', 850, '#ff6b5b'], ['JELLY BEANS', 1810, '#b48cff']] as const).map(([t, y, c]) => (
    <div key={t} style={{ position: 'absolute', left: 0, top: y, width: 1080, ...TXT, fontSize: 78, color: c }}>{t}</div>))}
</>;
const Rewind: React.FC<{ f: number }> = ({ f }) => {
  const k = Math.sin(((f - REW_A) / (REW_B - REW_A)) * Math.PI);
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.08) 0 3px, rgba(0,0,0,.08) 3px 6px)', opacity: k }} />
    <AbsoluteFill style={{ background: `linear-gradient(0deg, transparent ${(f * 37) % 100}%, rgba(255,255,255,.35) ${(f * 37) % 100}%, transparent ${((f * 37) % 100) + 3}%)` }} />
    <div style={{ position: 'absolute', right: 70, top: 50, fontFamily: FONT, fontWeight: 900, fontSize: 90, color: '#fff', WebkitTextStroke: '4px #241726', opacity: k }}>◀◀</div>
  </AbsoluteFill>;
};

export const WaterScene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const rew = f >= REW_A && f < REW_B;
  const sf = rew ? Math.max(0, REW_A - (f - REW_A) * 5) : f;
  const s = shotAt(sf);
  return (
    <AbsoluteFill style={{ background: LIGHT[s.set].bg }}>
      <ThreeCanvas width={1920} height={1080} gl={{ antialias: true }} dpr={1} linear={false} flat>
        <World s={s} f={sf} />
      </ThreeCanvas>
      {s.dim ? <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 45% 45%, rgba(0,0,0,0) 25%, rgba(20,10,30,.62) 75%)' }} /> : null}
      {s.split && <SplitUI />}
      {s.hud && !rew && <Hud f={f} />}
      <NumCard f={f} low={!!s.split} />
      <Tags s={s} f={sf} />
      <Myth f={f} />
      {rew && <Rewind f={f} />}
      <Rip f={f} />
    </AbsoluteFill>
  );
};

const Canvas3D: React.FC<{ s: Shot; f: number; cam: Cam; w: number; h: number }> = ({ s, f, cam, w, h }) => (
  <ThreeCanvas width={w} height={h} gl={{ antialias: true }} dpr={1} linear={false} flat><World s={s} f={f} cam={cam} vert /></ThreeCanvas>
);
export const WaterVScene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const s = shotAt(f); const c = camAt(s, f);
  if (s.split) {
    const half = (x: number) => vcam(c, { x, y: 1.2, w: 2.0 }, 1080 / 960);
    return (
      <AbsoluteFill style={{ background: LIGHT[s.set].bg }}>
        <div style={{ position: 'absolute', top: 0, left: 0 }}><Canvas3D s={s} f={f} cam={half(KX - 0.55)} w={1080} h={960} /></div>
        <div style={{ position: 'absolute', top: 960, left: 0 }}><Canvas3D s={s} f={f} cam={half(KX + 1.55)} w={1080} h={960} /></div>
        <SplitUIV />
        <NumCard f={f} low vert />
      </AbsoluteFill>
    );
  }
  const vf = VFRAME[s.id] ?? { x: c.look[0], y: c.look[1], w: 1.5 };
  const cam = vcam(c, vf, 1080 / 1920);
  return (
    <AbsoluteFill style={{ background: LIGHT[s.set].bg }}>
      <Canvas3D s={s} f={f} cam={cam} w={1080} h={1920} />
      {s.dim ? <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 25%, rgba(20,10,30,.62) 75%)' }} /> : null}
      {s.hud && <Hud f={f} />}
      <NumCard f={f} vert />
      <Tags s={s} f={f} cam={cam} W={1080} H={1920} />
      <Myth f={f} vert />
      <Rip f={f} vert />
    </AbsoluteFill>
  );
};
// a Short is a list of source frame ranges [a, b) from the long form, played back to back
export const WaterShort: React.FC<{ segs: [number, number][] }> = ({ segs }) => {
  let i = useCurrentFrame();
  for (const [a, b] of segs) { if (i < b - a) return <WaterVScene frame={a + i} />; i -= b - a; }
  const [a, b] = segs[segs.length - 1]; return <WaterVScene frame={b - 1} />;
};
export const WaterLong: React.FC = () => <WaterScene frame={useCurrentFrame()} />;
export const WaterProbe: React.FC<{ probe: number[] }> = ({ probe }) => {
  const i = useCurrentFrame(); return <WaterScene frame={probe[Math.min(i, probe.length - 1)]} />;
};
void SHOTS;

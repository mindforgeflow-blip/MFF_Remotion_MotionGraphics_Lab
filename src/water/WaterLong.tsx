import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Flat, Kitchen, Gut } from './sets';
import { SHOTS, shotAt, dayAt, RIPS, REW_A, REW_B, KICKS, CARDS, Cam, Shot } from './shots';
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

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera, scene } = useThree();
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.set(...cam.pos); pc.fov = cam.fov; pc.near = 0.05; pc.far = 80; pc.lookAt(...cam.look); pc.updateProjectionMatrix();
  scene.background = null;
  return null;
};

const LIGHT = {
  flat: { amb: '#fff1e0', ambI: 1.35, dir: '#fff4e6', dirI: 1.7, dirP: [-3, 6, 4] as [number, number, number], bg: '#9fc5d9' },
  kitchen: { amb: '#fff6e3', ambI: 1.4, dir: '#fff8ec', dirI: 1.6, dirP: [3, 6, 5] as [number, number, number], bg: '#f7e3a5' },
  gut: { amb: '#ffd9e0', ambI: 1.45, dir: '#ffe6ea', dirI: 1.3, dirP: [60, 6, 5] as [number, number, number], bg: '#d96a80' },
};

const World: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const L0 = LIGHT[s.set];
  return <>
    <Rig cam={camAt(s, f)} />
    <ambientLight color={L0.amb} intensity={L0.ambI} />
    <directionalLight color={L0.dir} intensity={L0.dirI} position={L0.dirP} />
    {s.set === 'flat' && <Flat />}
    {s.set === 'kitchen' && <Kitchen />}
    {s.set === 'gut' && <Gut />}
    {s.render(f)}
  </>;
};

// ---------- overlays ----------
const LEVELS: Record<number, [number, number, number]> = { 1: [0.5, 0.85, 0.6], 3: [0.6, 0.5, 0.22], 7: [0.75, 0.32, 0.6], 10: [0.8, 0.25, 0.72], 14: [0.85, 0.2, 0.8], 21: [0.9, 0.14, 0.86], 30: [0.95, 0.08, 0.95] };
const Meter: React.FC<{ icon: string; v: number; col: string }> = ({ icon, v, col }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
    <div style={{ width: 34, fontSize: 26, textAlign: 'center' }}>{icon}</div>
    <div style={{ width: 170, height: 18, borderRadius: 9, background: 'rgba(255,255,255,.85)', border: '4px solid #241726', overflow: 'hidden' }}>
      <div style={{ width: `${v * 100}%`, height: '100%', background: col }} />
    </div>
  </div>
);
const Hud: React.FC<{ f: number }> = ({ f }) => {
  const d = dayAt(f); const r = RIPS.find(([, n]) => n === d); const prev = RIPS[Math.max(0, RIPS.findIndex(([, n]) => n === d) - 1)];
  const t = ease(((f - (r ? r[0] : 0)) - 14) / 24);
  const a = LEVELS[prev && r && r[0] !== prev[0] ? prev[1] : d] ?? LEVELS[d], b = LEVELS[d];
  const v = a.map((x, i) => lerp(x, b[i], d === 3 && f < REW_B ? 1 : t));
  return (
    <div style={{ position: 'absolute', left: 48, top: 40, fontFamily: FONT }}>
      <div style={{ display: 'inline-block', background: '#241726', color: '#fff', fontWeight: 900, fontSize: 40, padding: '6px 22px', borderRadius: 16, letterSpacing: 1 }}>DAY {d}</div>
      <Meter icon="💧" v={v[0]} col="#4fb3f6" />
      <Meter icon="🍬" v={v[1]} col="#ff6b8b" />
      <Meter icon="⚡" v={v[2]} col="#ffd23f" />
    </div>
  );
};
const NumCard: React.FC<{ f: number; low?: boolean }> = ({ f, low }) => {
  const c = CARDS.find((c) => f >= c.a && f < c.b); if (!c) return null;
  const k = pop(f, c.a), out = clamp((c.b - f) / 6);
  return (
    <div style={{ position: 'absolute', left: low ? 640 : 70, top: low ? 860 : 330, transform: `scale(${k * out}) rotate(-3deg)`, transformOrigin: low ? 'center' : 'left center', fontFamily: FONT }}>
      <div style={{ background: c.col, color: '#fff', border: '7px solid #241726', borderRadius: 26, padding: '14px 34px', boxShadow: '8px 10px 0 #241726' }}>
        <div style={{ fontWeight: 900, fontSize: 84, lineHeight: 1, WebkitTextStroke: '3px #241726' }}>{c.text}</div>
        {c.sub && <div style={{ fontWeight: 800, fontSize: 36, marginTop: 6 }}>{c.sub}</div>}
      </div>
    </div>
  );
};
const Rip: React.FC<{ f: number }> = ({ f }) => {
  const r = RIPS.find(([a]) => f >= a - 10 && f < a + 16); if (!r) return null;
  const [a, n] = r; const d = f - a;
  const page = (side: number, content: boolean) => {
    const drop = d < 0 ? ease((d + 10) / 8) : 1; const fly = d >= 2 ? ease((d - 2) / 13) : 0;
    const tx = side * fly * 1300, rot = side * fly * 28, ty = (1 - drop) * -1200 + fly * 260;
    return (
      <div style={{ position: 'absolute', left: 560, top: 160, width: 800, height: 760, transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`, clipPath: side < 0 ? 'polygon(0 0, 52% 0, 46% 30%, 54% 55%, 45% 80%, 50% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 50% 100%, 45% 80%, 54% 55%, 46% 30%)' }}>
        <div style={{ position: 'absolute', inset: 0, background: '#fffaf0', border: '10px solid #241726', borderRadius: 30, overflow: 'hidden', boxShadow: '14px 16px 0 rgba(36,23,38,.6)' }}>
          <div style={{ height: 180, background: '#ff5a5f', borderBottom: '10px solid #241726', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 96, color: '#fff' }}>DAY</div>
          {content && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 380, color: '#241726', textAlign: 'center', lineHeight: '540px' }}>{n}</div>}
        </div>
      </div>
    );
  };
  return <AbsoluteFill>{page(-1, true)}{page(1, true)}</AbsoluteFill>;
};
const Myth: React.FC<{ f: number }> = ({ f }) => {
  const q0 = W('friend', 4), m0 = W('myth', 1), end = L('myth').b;
  if (f < q0 || f > end) return null;
  const qk = pop(f, q0), mk = pop(f, m0, 6);
  return <>
    {f < m0 && <div style={{ position: 'absolute', left: 560, top: 50, transform: `scale(${qk})`, transformOrigin: 'center', fontFamily: FONT, background: '#fff', border: '7px solid #241726', borderRadius: 26, padding: '16px 34px', boxShadow: '8px 10px 0 #241726', fontWeight: 900, fontSize: 70, color: '#241726' }}>8 GLASSES A DAY?</div>}
    {f >= m0 && <div style={{ position: 'absolute', left: 700, top: 50, transform: `scale(${(2.2 - 1.2 * mk)}) rotate(-12deg)`, opacity: mk, transformOrigin: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 130, color: '#ff3b4f', border: '14px solid #ff3b4f', borderRadius: 24, padding: '0 34px', letterSpacing: 8 }}>MYTH</div>}
  </>;
};
const SplitUI: React.FC = () => <>
  <div style={{ position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: '#241726' }} />
  {[['SODA', 260, '#e03a3a'], ['JELLY BEANS', 1180, '#7b61ff']].map(([t, x, c]) => (
    <div key={t as string} style={{ position: 'absolute', left: x as number, top: 50, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#fff', background: c as string, border: '7px solid #241726', borderRadius: 22, padding: '6px 30px' }}>{t}</div>))}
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
      <Myth f={f} />
      {rew && <Rewind f={f} />}
      <Rip f={f} />
    </AbsoluteFill>
  );
};

export const WaterLong: React.FC = () => <WaterScene frame={useCurrentFrame()} />;
export const WaterProbe: React.FC<{ probe: number[] }> = ({ probe }) => {
  const i = useCurrentFrame(); return <WaterScene frame={probe[Math.min(i, probe.length - 1)]} />;
};
void SHOTS;

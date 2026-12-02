import React from 'react';
import { Card } from '../engine/kit';
import { drawPerson, MC, FRIEND, Person, Pose, Mood, Prop } from '../engine/toon';
import { drawOrgan, OrganK, OrganPose } from '../engine/organs';
import { L, W, WE, TOTAL, mouth, mcTalk, LINES, FPS } from './timeline';
import { KX, GX, SEAT_Z, SEAT_Y } from './sets';
import * as fx from './fx';

type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number };
export type SetK = 'flat' | 'kitchen' | 'gut';
export type Tag = { text: string; col: string; p: V3; k: number };
export type Shot = { tags?: (f: number) => Tag[]; cInf?: number; id: string; a: number; b: number; set: SetK; day: number; hud: boolean; cams: [Cam, Cam]; dim?: number; split?: boolean; render: (f: number) => React.ReactNode };

const { ease, pop, clamp } = fx;
export const blink = (f: number, seed: number) => (f + seed * 53) % (52 + ((seed * 29) % 37)) < 4;
const bob = (f: number, seed: number, amp = 5) => Math.sin(f * 0.09 + seed) * amp;

// ---------- characters ----------
const PersonC: React.FC<{ who: Person; pose: Pose; p: V3; f: number; h?: number }> = ({ who, pose, p, f, h = 1.75 }) => pose.sit ? (
  // seated: the card stands flat just in front of the cushion's front edge, so no part of the sofa can cut it
  <>
    <Card p={p} h={h} px={[600, 1000]} frame={f} face="fixed" draw={(c) => drawPerson(c, who, pose)} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p[0], SEAT_Y + 0.095, p[2] - 0.2]} scale={[1, 0.55, 1]} renderOrder={1}>
      <circleGeometry args={[0.34, 32]} /><meshBasicMaterial color="#000" transparent opacity={0.2} depthWrite={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p[0], 0.006, p[2] + 0.12]} scale={[1, 0.5, 1]} renderOrder={1}>
      <circleGeometry args={[0.3, 32]} /><meshBasicMaterial color="#000" transparent opacity={0.2} depthWrite={false} /></mesh>
  </>
) : (
  <Card p={p} h={h} px={[600, 1000]} frame={f} shadow={0.32} draw={(c) => drawPerson(c, who, pose)} />
);
const OrganC: React.FC<{ k: OrganK; pose: OrganPose; p: V3; f: number; h?: number }> = ({ k, pose, p, f, h = 1.25 }) => (
  <Card p={p} h={h} px={[600, 800]} frame={f} shadow={0.3} draw={(c) => drawOrgan(c, k, pose)} />
);
const FxC: React.FC<{ p: V3; h: number; px: [number, number]; f: number; draw: (c: CanvasRenderingContext2D) => void; face?: 'cam' | 'fixed' }> = (q) => <Card {...q} frame={q.f} />;

// ---------- motion helpers ----------
export const ramp = (f: number, at: number, len = 10) => ease((f - at) / len);
// smoothed mouth: light 3-tap filter so lips never flicker for a single frame
const smooth = (g: (f: number) => number, f: number) => Math.round(0.25 * g(f - 1) + 0.5 * g(f) + 0.25 * g(f + 1));
// talking energy 0..1 over the last few frames, drives head nods and body bounce
const env = (g: (f: number) => number, f: number) => { let a = 0; for (let i = 0; i < 6; i++) a += g(f - i); return a / 18; };
// slower talking energy over ~half a second, drives arm gestures (no jitter)
const env2 = (g: (f: number) => number, f: number) => { let a = 0; for (let i = 0; i < 14; i++) a += g(f - i); return clamp(a / 26); };
const hop = (f: number, seed: number) => Math.pow(Math.max(0, Math.sin(f * 0.05 + seed)), 10);
const mcPose = (f: number, mood: Mood, extra: Partial<Pose> = {}): Pose => {
  const e = env(mcTalk, f);
  const g = env2(mcTalk, f) * (0.55 + 0.45 * Math.sin(f * 0.06 + 1));
  const up = mood === 'happy' || mood === 'proud' ? hop(f, 0.4) : 0;
  const base: Pose = {
    face: { mood, talk: smooth(mcTalk, f), blink: blink(f, 1), look: 0.28 * Math.sin(f * 0.019) },
    bob: Math.sin(f * 0.07) * 2.5 - e * 4 * Math.abs(Math.sin(f * 0.32)) - up * 14,
    breathe: Math.sin(f * 0.07), lean: Math.sin(f * 0.031) * 1.1 + Math.sin(f * 0.013 + 0.5) * 1.6,
    nod: e * Math.sin(f * 0.32),
    knee: Math.sin(f * 0.09),
  };
  const r: Pose = { ...base, ...extra };
  // free hand talks: a smooth open-palm gesture while speaking
  if (!extra.armL && !extra.hh) r.armL = [8 + 22 * g, 4 + 100 * g];
  if (extra.armR && extra.propR) r.armR = [extra.armR[0] + 5 * g, extra.armR[1] - 6 * g];
  r.headTilt = (extra.headTilt ?? 0) + Math.sin(f * 0.045) * 1.6 + e * 2.2 * Math.sin(f * 0.17);
  return r;
};

// MC marks
export const MK: V3 = [KX + 0.9, 0, -1.75];          // kitchen, in front of the counter
export const MS: V3 = [0.62, -0.04, SEAT_Z + 0.5];         // sofa, right seat
const FS: V3 = [-0.62, -0.04, SEAT_Z + 0.5];        // sofa, left seat (friend)
const mcCU = (m: V3, d = 2.0, y = 1.25): Cam => ({ pos: [m[0] - 0.42, y + 0.04, m[2] + d], look: [m[0] - 0.42, y - 0.08, m[2]], fov: 38 });
const mcMS = (m: V3, d = 3.0, y = 1.2): Cam => ({ pos: [m[0] - 0.75, y + 0.15, m[2] + d], look: [m[0] - 0.75, y - 0.1, m[2]], fov: 40 });
const push = (c: Cam, k: number): Cam => ({ ...c, pos: [c.pos[0] + (c.look[0] - c.pos[0]) * k, c.pos[1] + (c.look[1] - c.pos[1]) * k, c.pos[2] + (c.look[2] - c.pos[2]) * k] });

// ---------- organ crew ----------
export const ROW: Record<OrganK, V3> = {
  brain: [GX - 1.65, 0.6, -2.75], heart: [GX - 0.55, 0.6, -2.75], liver: [GX + 0.55, 0.6, -2.75], intestines: [GX + 1.65, 0.6, -2.75],
  tooth: [GX - 2.2, 0, -1.45], stomach: [GX - 1.1, 0, -1.45], bladder: [GX, 0, -1.45], kidneys: [GX + 1.1, 0, -1.45], pancreas: [GX + 2.2, 0, -1.45],
};
const SEED: Record<OrganK, number> = { brain: 2, heart: 3, liver: 4, intestines: 5, tooth: 6, stomach: 7, bladder: 8, kidneys: 9, pancreas: 10 };
const ALL = Object.keys(ROW) as OrganK[];
type CrewOpt = { arms2?: Partial<Record<OrganK, OrganPose['arms']>>; armT?: Partial<Record<OrganK, number>>; mood?: Mood; moods?: Partial<Record<OrganK, Mood>>; arms?: Partial<Record<OrganK, OrganPose['arms']>>; only?: OrganK[]; level?: number; droop?: Partial<Record<OrganK, number>>; at?: Partial<Record<OrganK, V3>> };
const crew = (f: number, o: CrewOpt = {}) => (o.only ?? ALL).map((k) => (
  <OrganC key={k} k={k} f={f} p={o.at?.[k] ?? ROW[k]} pose={{
    face: { mood: o.moods?.[k] ?? o.mood ?? 'neutral', talk: smooth((g) => mouth(k, g), f), blink: blink(f, SEED[k]) },
    wave: f / 30 + SEED[k] * 0.1, arms: o.arms?.[k] ?? 'down', arms2: o.arms2?.[k], armT: o.armT?.[k], level: k === 'bladder' ? o.level ?? 0.6 : undefined, droop: o.droop?.[k],
    sq: 0.016 * Math.sin(f * 0.12 + SEED[k]) + env((g) => mouth(k, g), f) * 0.035 * Math.sin(f * 0.55), sway: Math.sin(f * 0.045 + SEED[k] * 1.7) * 1.6 + Math.sin(f * 0.017 + SEED[k]) * 1.2,
    talkArm: env2((g) => mouth(k, g), f) * (0.6 + 0.4 * Math.sin(f * 0.07 + SEED[k])), step: 0.05 * Math.sin(f * 0.03 + SEED[k]),
    hop: (o.moods?.[k] ?? o.mood) === 'happy' ? hop(f, SEED[k]) * 22 : 0,
  }} />
));
// name tags: shown above whichever organ is speaking
const TOP: Record<OrganK, number> = { brain: 160, heart: 150, stomach: 100, liver: 225, kidneys: 240, bladder: 210, tooth: 160, intestines: 190, pancreas: 300 };
const NAME: Record<OrganK, [string, string]> = { brain: ['BRAIN', '#ff8fc0'], heart: ['HEART', '#ff5a6e'], stomach: ['STOMACH', '#ffad5c'], liver: ['LIVER', '#e0703f'], kidneys: ['KIDNEYS', '#ffc85c'], bladder: ['BLADDER', '#6fd0ff'], tooth: ['TOOTH', '#ffffff'], intestines: ['INTESTINES', '#ff9fa6'], pancreas: ['PANCREAS', '#ffe27a'] };
const tags = (only: OrganK[], at: Partial<Record<OrganK, V3>> = {}) => (f: number): Tag[] => only.flatMap((k) => {
  const l = LINES.find((l) => l.who === k && f >= l.a * FPS - 4 && f <= l.b * FPS + 14); if (!l) return [];
  const a = l.a * FPS - 4, b = l.b * FPS + 14, q = at[k] ?? ROW[k];
  return [{ text: NAME[k][0], col: NAME[k][1], p: [q[0], q[1] + 1.25 * (800 - TOP[k]) / 800 + 0.06, q[2]] as V3, k: pop(f, a) * clamp((b - f) / 6) }];
});
const ocu = (k: OrganK, d = 1.9, dx = -0.25): Cam => { const [x, y, z] = ROW[k]; return { pos: [x + dx, y + 0.8, z + d], look: [x + dx, y + 0.6, z], fov: 38 }; };
const crewWide: Cam = { pos: [GX, 1.6, 2.3], look: [GX, 0.85, -2.0], fov: 46 };

// ---------- timing ----------
const lr = (id: string) => L(id);
export const REW_A = WE('rewind', 2) + 2;
export const REW_B = lr('d1deal').a - 8;
const ripBefore = (id: string) => lr(id).a - 20;
export const RIPS: [number, number][] = [
  [REW_B, 1], [ripBefore('d3rough'), 3], [ripBefore('d7skip'), 7], [ripBefore('friend'), 10],
  [ripBefore('d14liq'), 14], [ripBefore('blad1'), 21], [ripBefore('d30'), 30],
];
export const KICKS = [W('cold', 5), W('d21sips', 19)];

// number cards: [text, frame, until]
export const CARDS: { text: string; sub?: string; a: number; b: number; col: string }[] = [
  { text: '2 TO 9 DAYS', a: W('d3head', 18), b: lr('d3head').b + 10, col: '#7b61ff' },
  { text: '1 TO 2%', sub: 'LESS WATER', a: W('d3study', 4), b: lr('d3study').b + 8, col: '#2f9be0' },
  { text: '140 TEASPOONS', sub: 'OF SUGAR SKIPPED', a: W('d7skip', 6), b: lr('d7skip').b + 20, col: '#ff6b8b' },
  { text: '26% HIGHER RISK', a: W('d7blood', 23), b: lr('d7blood').b + 8, col: '#ff3b4f' },
  { text: '450 CALORIES', sub: 'A DAY', a: W('d14liq', 15), b: W('d14liq', 26), col: '#ff9f1c' },
  { text: '280 CALORIES A DAY', a: W('d14swap', 8), b: W('d14swap', 17), col: '#36b37e' },
  { text: '8,000 CALORIES', sub: '600 TEASPOONS OF SUGAR', a: W('d30', 17), b: W('d30', 25), col: '#36b37e' },
];

// ---------- shots ----------
const S = (id: string, a: number, b: number, set: SetK, day: number, hud: boolean, cams: [Cam, Cam], render: Shot['render'], extra: Partial<Shot> = {}): Shot => ({ id, a, b, set, day, hud, cams, render, ...extra });

const coldEnd = REW_B;
const k1End = lr('brain1').a - 8;
const c1End = RIPS[1][0];
const s3End = lr('brain2').a - 8;
const b2End = lr('d3bottle').a - 6;
const btEnd = RIPS[2][0];
const k7End = lr('panc').a - 8;
const pcEnd = lr('d7teeth').a - 4;
const thEnd = RIPS[3][0];
const myEnd = RIPS[4][0];
const spEnd = lr('stomach').a - 8;
const stEnd = lr('d14swap').a - 6;
const k14End = RIPS[5][0];
const blEnd = lr('d21pee').a - 4;
const peeEnd = lr('d21stone').a - 4;
const kdEnd = lr('d21sips').a - 6;
const sipEnd = RIPS[6][0];
const d30End = lr('blad2').a - 10;

const cX = (id: string, n: number) => W(id, n) - 2;

export const SHOTS: Shot[] = [
  // cold open: day 3, head pounding, on the sofa
  S('cold', 0, coldEnd, 'flat', 3, true, [mcCU(MS, 2.3, 1.29), mcCU(MS, 1.85, 1.29)], (f) => <>
    <PersonC who={MC} f={f} p={MS} pose={mcPose(f, 'pain', { sit: true, hh: 1, propR: 'glass', armR: [22, -105] })} />
    <FxC p={[MS[0], 0.83, MS[2] + 0.06]} h={0.95} px={[700, 700]} f={f} draw={(c) => fx.throb(c, f)} />
  </>),
  // day 1: the deal, drinks crossed out
  S('kitchen1', coldEnd, k1End, 'kitchen', 1, true, [mcMS(MK, 3.4), mcCU(MK, 2.2)], (f) => {
    const xs = [cX('d1deal', 14), cX('d1deal', 16), cX('d1deal', 18), cX('d1deal', 20)].map((w) => pop(f, w));
    const hb = [W('d1cola', 11), W('d1cola', 12) + 4, W('d1cola', 18), W('d1cola', 18) + 4, W('d1cola', 18) + 8].map((w) => pop(f, w));
    const showHabit = f >= lr('d1cola').a;
    return <>
      <PersonC who={MC} f={f} p={MK} pose={mcPose(f, f > lr('d1eat').a ? 'happy' : 'neutral', { propR: 'bottle', armR: [16, -58] })} />
      {!showHabit && <FxC p={[KX - 0.35, 0.95, -2.5]} h={0.42} px={[800, 260]} f={f} face="fixed" draw={(c) => fx.drinksRow(c, xs)} />}
      {showHabit && <FxC p={[KX - 0.35, 0.95, -2.5]} h={0.4} px={[900, 240]} f={f} face="fixed" draw={(c) => fx.habit(c, hb)} />}
    </>;
  }),
  // the crew hears: no coffee
  S('crew1', k1End, c1End, 'gut', 1, false, [crewWide, push(crewWide, 0.06)], (f) => <>{crew(f, { mood: 'shock', moods: { brain: 'shock', pancreas: 'happy', tooth: 'happy' }, arms2: { brain: 'head' }, armT: { brain: ramp(f, W('brain1', 1), 8) } })}</>, { tags: tags(ALL) }),
  // day 3: roughest days, sofa
  S('sofa3', c1End, s3End, 'flat', 3, true, [mcCU(MS, 2.2, 1.29), mcMS(MS, 3.0, 1.17)], (f) => {
    const fogK = ease((f - W('d3head', 11)) / 12);
    return <>
      <PersonC who={MC} f={f} p={MS} pose={mcPose(f, f > lr('d3head').a ? 'tired' : 'pain', { sit: true, hh: 1 - ramp(f, lr('d3head').a, 14), headTilt: -8 * ramp(f, lr('d3head').a, 18) })} />
      {f < lr('d3head').a + 40 && <FxC p={[MS[0], 0.83, MS[2] + 0.06]} h={0.95} px={[700, 700]} f={f} draw={(c) => fx.throb(c, f)} />}
      <FxC p={[MS[0] - 0.05, 1.85, MS[2] - 0.1]} h={0.42} px={[700, 320]} f={f} draw={(c) => fx.fog(c, f, fogK)} />
    </>;
  }),
  // brain close up: lights down
  S('brainCU', s3End, b2End, 'gut', 3, false, [ocu('brain', 2.2), ocu('brain', 1.75)], (f) => <>{crew(f, { only: ['brain', 'heart'], moods: { brain: 'tired', heart: 'worried' }, droop: { brain: 0.6 } })}</>, { dim: 1, tags: tags(['brain', 'heart']) }),
  // the bottle
  S('bottle', b2End, btEnd, 'kitchen', 3, true, [mcCU(MK, 2.1), mcMS(MK, 3.2)], (f) => {
    const st = lr('d3study').a; const lv = 1 - 0.1 * ease((f - W('d3study', 7)) / 20);
    return <>
      <PersonC who={MC} f={f} p={MK} pose={mcPose(f, 'neutral', { propR: 'bottle', armR: [24, -80] })} />
      {f > st - 4 && <FxC p={[KX - 0.15, 0.6, -1.9]} h={0.85 * pop(f, st)} px={[400, 560]} f={f} draw={(c) => fx.gauge(c, lv, f > W('d3study', 7) + 10 ? 1 : 0)} />}
    </>;
  }),
  // day 7: skipped sugar jar, then the blood sugar chart
  S('kitchen7', btEnd, k7End, 'kitchen', 7, true, [mcCU(MK, 2.2), { pos: [KX - 1.0, 1.5, 2.3], look: [KX - 1.0, 1.25, -2.9], fov: 44 }], (f) => {
    const jf = ease((f - W('d7skip', 3)) / 40); const cp = (f - W('d7blood', 3)) / 50;
    return <>
      <PersonC who={MC} f={f} p={MK} pose={mcPose(f, f < lr('d7blood').a ? 'proud' : 'neutral', { propR: 'bottle', armR: [16, -58] })} />
      <FxC p={[KX - 0.1, 0.95, -2.45]} h={0.5} px={[420, 520]} f={f} face="fixed" draw={(c) => fx.jar(c, jf)} />
      {f > lr('d7blood').a && <FxC p={[KX - 2.95, 0.95, -2.96]} h={0.75} px={[700, 460]} f={f} face="fixed" draw={(c) => fx.chart(c, cp)} />}
    </>;
  }, { }),
  // pancreas: a day off
  S('pancCU', k7End, pcEnd, 'gut', 7, false, [ocu('pancreas', 2.3, -0.4), ocu('pancreas', 1.9, -0.4)], (f) => <>{crew(f, { only: ['pancreas', 'kidneys'], moods: { pancreas: 'happy', kidneys: 'happy' }, arms: { pancreas: 'hips' }, arms2: { pancreas: 'up' }, armT: { pancreas: ramp(f, W('panc', 9), 9) } })}</>, { tags: tags(['pancreas', 'kidneys']) }),
  // teeth: germs and acid, then relief
  S('toothCU', pcEnd, thEnd, 'gut', 7, false, [ocu('tooth', 2.3, 0.2), ocu('tooth', 1.8, 0.2)], (f) => {
    const relief = f >= lr('tooth').a - 4; const g = [W('d7teeth', 10), W('d7teeth', 12), W('d7teeth', 14)].map((w) => pop(f, w));
    const tp = ROW.tooth;
    return <>
      {crew(f, { only: ['tooth', 'stomach'], moods: { tooth: relief ? 'happy' : 'worried', stomach: relief ? 'happy' : 'worried' }, arms: { tooth: 'head' }, arms2: { tooth: 'up' }, armT: { tooth: ramp(f, lr('tooth').a - 4, 9) } })}
      {!relief && g.map((k, i) => k > 0 && <FxC key={i} p={[tp[0] + [-0.55, 0.5, 0.15][i], [0.35, 0.55, 1.05][i], tp[2] + 0.25]} h={0.36 * k} px={[300, 300]} f={f} draw={(c) => fx.germ(c, f + i * 20, ['#9be15d', '#b07cff', '#6fd3ff'][i])} />)}
      {!relief && f > W('d7teeth', 19) && <FxC p={[tp[0] - 0.05, 0.25, tp[2] + 0.3]} h={0.4} px={[300, 300]} f={f} draw={(c) => fx.acid(c, f)} />}
      {relief && <FxC p={[tp[0], 0.25, tp[2] - 0.05]} h={1.0} px={[300, 300]} f={f} draw={(c) => fx.sparkle(c, f)} />}
    </>;
  }, { tags: tags(['tooth', 'stomach']) }),
  // day 10: the 8 glasses myth, on the sofa with the friend
  S('myth', thEnd, myEnd, 'flat', 10, true, [{ pos: [0, 1.42, 1.3], look: [0, 1.17, -2.1], fov: 42 }, { pos: [0.05, 1.37, 0.8], look: [0.05, 1.19, -2.1], fov: 42 }], (f) => {
    const fr = lr('friend');
    return <>
      <PersonC who={MC} f={f} p={MS} pose={{ ...mcPose(f, f < lr('myth').a ? 'neutral' : 'smug', { sit: true, propR: 'bottle', armR: [22, -105] }), face: { mood: f < lr('myth').a ? 'neutral' : 'smug', talk: mcTalk(f), blink: blink(f, 1), look: -0.8 } }} />
      <PersonC who={FRIEND} f={f} p={FS} pose={{ sit: true, bob: bob(f, 4, 3), breathe: Math.sin(f * 0.07 + 2), lean: Math.sin(f * 0.027 + 1) * 1.4, knee: Math.sin(f * 0.08 + 2), nod: env((g) => mouth('friend', g), f) * Math.sin(f * 0.3), headTilt: Math.sin(f * 0.04 + 1) * 2 + env((g) => mouth('friend', g), f) * 2 * Math.sin(f * 0.15), armR: [8 + 22 * env2((g) => mouth('friend', g), f), 4 + 100 * env2((g) => mouth('friend', g), f)], face: { mood: f > fr.b + 30 ? 'shock' : 'neutral', talk: mouth('friend', f), blink: blink(f, 12), look: 0.8 }, propL: 'glass', armL: [22, -105] }} />
    </>;
  }),
  // day 14: soda vs jelly beans split
  S('split', myEnd, spEnd, 'kitchen', 14, false, [{ pos: [KX + 0.5, 1.35, 1.25], look: [KX + 0.5, 1.12, -1.7], fov: 46 }, { pos: [KX + 0.5, 1.35, 1.0], look: [KX + 0.5, 1.12, -1.7], fov: 46 }], (f) => {
    const meal = f >= W('d14liq', 26); const ate = W('d14liq', 32), gained = W('d14liq', 43);
    const pL: V3 = [KX - 0.55, 0, -1.6], pR: V3 = [KX + 1.55, 0, -1.6];
    return <>
      <PersonC who={MC} f={f} p={pL} pose={mcPose(f, f > gained ? 'worried' : 'happy', { propR: 'can', armR: [20, -70], face: { mood: f > gained ? 'worried' : 'happy', talk: 0, blink: blink(f, 1) } })} />
      <PersonC who={MC} f={f} p={pR} pose={mcPose(f, 'happy', { propL: 'beans', armL: [20, -70], face: { mood: 'happy', talk: 0, blink: blink(f, 5) } })} />
      {meal && <FxC p={[pL[0] - 0.55, 0.95, -2.45]} h={0.25} px={[400, 200]} f={f} face="fixed" draw={(c) => fx.plate(c, 1)} />}
      {meal && <FxC p={[pR[0] + 0.55, 0.95, -2.45]} h={0.25} px={[400, 200]} f={f} face="fixed" draw={(c) => fx.plate(c, f > ate ? 0 : 1)} />}
      {f > gained && <FxC p={[pL[0] - 0.75, 0.9, -1.5]} h={0.55} px={[240, 340]} f={f} draw={(c) => fx.upArrow(c, ease((f - gained) / 10))} />}
    </>;
  }, { split: true }),
  // stomach: never filled me up
  S('stomCU', spEnd, stEnd, 'gut', 14, false, [ocu('stomach', 2.2), ocu('stomach', 1.8)], (f) => <>{crew(f, { only: ['stomach', 'tooth', 'bladder'], moods: { stomach: 'smug', tooth: 'happy', bladder: 'neutral' }, arms: { stomach: 'hips' } })}</>, { tags: tags(['stomach', 'tooth', 'bladder']) }),
  // the swap: two glasses before each meal
  S('kitchen14', stEnd, k14End, 'kitchen', 14, true, [mcCU(MK, 2.1), mcMS(MK, 3.3)], (f) => {
    const g = f >= W('d14swap', 28) ? clamp((f - W('d14swap', 28)) / 6, 0, 2) : 0;
    return <>
      <PersonC who={MC} f={f} p={MK} pose={mcPose(f, 'proud', { propR: f < W('d14swap', 28) ? 'can' : 'glass', armR: [18, -64] })} />
      {g > 0 && <FxC p={[KX - 0.25, 0.95, -2.45]} h={0.36} px={[900, 240]} f={f} face="fixed" draw={(c) => fx.glasses(c, g)} />}
      {f > W('d14swap', 33) && <FxC p={[KX - 2.6, 0.77, -0.95]} h={0.22} px={[400, 200]} f={f} face="fixed" draw={(c) => fx.plate(c, 1)} />}
    </>;
  }),
  // day 21: the bladder is always full
  S('bladCU', k14End, blEnd, 'gut', 21, false, [ocu('bladder', 2.2, 0), ocu('bladder', 1.8, 0)], (f) => <>{crew(f, { only: ['bladder', 'stomach', 'kidneys'], moods: { bladder: 'worried', stomach: 'neutral', kidneys: 'happy' }, level: 0.92 })}</>, { tags: tags(['bladder', 'stomach', 'kidneys']) }),
  S('pee', blEnd, peeEnd, 'kitchen', 21, true, [mcCU(MK, 2.2), mcCU(MK, 1.9)], (f) => <PersonC who={MC} f={f} p={MK} pose={mcPose(f, 'happy', { propR: 'bottle', armR: [16, -58] })} />),
  // kidneys: stones, then best month ever + high five with the bladder
  S('kidneys', peeEnd, kdEnd, 'gut', 21, false, [ocu('kidneys', 2.4, -0.5), ocu('kidneys', 2.1, -0.5)], (f) => {
    const st = [W('d21stone', 13), W('d21stone', 27), W('d21stone', 30)].map((w) => pop(f, w)); const kd = lr('kidneys'); const five = f >= W('kidneys', 4);
    const kp = ROW.kidneys;
    return <>
      {crew(f, { only: ['kidneys', 'bladder'], moods: { kidneys: f >= kd.a - 6 ? 'happy' : 'worried', bladder: f >= kd.a ? 'happy' : 'neutral' }, arms2: { kidneys: 'five', bladder: 'up' }, armT: { kidneys: ramp(f, W('kidneys', 4) - 4, 8), bladder: ramp(f, W('kidneys', 4) - 4, 8) }, at: { bladder: [kp[0] - 0.95, 0, kp[2]] }, level: 0.7 })}
      {f < kd.a - 4 && <FxC p={[kp[0] + 0.62, 0.05, kp[2] + 0.2]} h={0.32} px={[300, 200]} f={f} draw={(c) => fx.stones(c, st)} />}
      {five && <FxC p={[kp[0] - 0.48, 0.95, kp[2] + 0.05]} h={0.6} px={[300, 300]} f={f} draw={(c) => fx.sparkle(c, f)} />}
    </>;
  }, { tags: tags(['kidneys', 'bladder'], { bladder: [ROW.kidneys[0] - 0.95, 0, ROW.kidneys[2]] }) }),
  // steady sips
  S('sips', kdEnd, sipEnd, 'kitchen', 21, true, [mcMS(MK, 3.2), mcCU(MK, 2.0)], (f) => {
    const g = f >= W('d21sips', 5) && f < W('d21sips', 20) ? clamp((f - W('d21sips', 5)) / 4, 0, 8) : 0;
    const sip = f >= W('d21sips', 20); const ph = Math.sin((f - W('d21sips', 20)) * 0.12);
    return <>
      <PersonC who={MC} f={f} p={MK} pose={mcPose(f, f > W('d21sips', 19) && !sip ? 'shock' : 'happy', { propR: 'bottle', armR: sip ? [28 + ph * 20, -110] : [16, -58] })} />
      {g > 0 && <FxC p={[KX - 0.45, 0.95, -2.45]} h={0.36} px={[900, 240]} f={f} face="fixed" draw={(c) => fx.glasses(c, g)} />}
    </>;
  }),
  // day 30
  S('day30', sipEnd, d30End, 'kitchen', 30, true, [mcCU(MK, 2.2), mcMS(MK, 3.3)], (f) => {
    const t = [pop(f, W('d30', 36)), pop(f, W('d30', 38))];
    return <>
      <PersonC who={MC} f={f} p={MK} pose={mcPose(f, 'happy', { propR: 'bottle', armR: [16, -58] })} />
      {f > W('d30', 35) && <FxC p={[KX - 0.15, 0.95, -2.45]} h={0.55} px={[600, 260]} f={f} face="fixed" draw={(c) => fx.coffeeTea(c, t)} />}
    </>;
  }),
  // the end: the bladder wants to talk about the peeing
  S('crewEnd', d30End, TOTAL, 'gut', 30, false, [push(crewWide, 0.15), ocu('bladder', 2.6, 0)], (f) => <>{crew(f, { moods: { bladder: 'worried', kidneys: 'happy', brain: 'happy', tooth: 'happy', pancreas: 'happy', stomach: 'happy', heart: 'happy', liver: 'happy', intestines: 'happy' }, level: 0.95 })}</>, { tags: tags(ALL) }),
];

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const dayAt = (f: number) => { let d = 3; for (const [r, n] of RIPS) if (f >= r) d = n; return d; };
void ([] as Prop[]);

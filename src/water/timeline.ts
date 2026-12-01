import tl from './timeline.json';
type Line = { id: string; who: string; cam: number; a: number; b: number; text: string };
type Word = { w: string; a: number; b: number; who: string; line: string };
const T = tl as unknown as { dur: number; frames: number; lines: Line[]; words: Word[]; mouth: Record<string, string> };
export const FPS = 30;
export const TOTAL = T.frames;
export const LINES = T.lines;
export const WORDS = T.words;
const byId = new Map(T.lines.map((l) => [l.id, l]));
export const L = (id: string) => { const l = byId.get(id); if (!l) throw new Error('no line ' + id); return { a: Math.round(l.a * FPS), b: Math.round(l.b * FPS), cam: l.cam, who: l.who }; };
// frame of the n-th word of a line (onset)
export const W = (id: string, n: number) => { const ws = T.words.filter((w) => w.line === id); return Math.round(ws[n].a * FPS); };
export const WE = (id: string, n: number) => { const ws = T.words.filter((w) => w.line === id); return Math.round(ws[n].b * FPS); };
export const lineAt = (f: number) => T.lines.find((l) => f >= l.a * FPS && f <= l.b * FPS);
export const mouth = (who: string, f: number) => { const m = T.mouth[who]; if (!m || f < 0 || f >= m.length) return 0; return +m[f]; };
// mouth for on-camera MC lines only
export const mcTalk = (f: number) => { const l = lineAt(f); return l && l.who === 'mc' && l.cam ? mouth('mc', f) : 0; };

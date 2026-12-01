import React, { useEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import { drawPerson, MC, FRIEND, Mood } from '../engine/toon';
import { drawOrgan, OrganK } from '../engine/organs';

export const Sheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.fillStyle = '#7d5a7a'; c.fillRect(0, 0, 3000, 1600);
    const moods: Mood[] = ['neutral', 'happy', 'pain', 'tired'];
    const draw = (x: number, y: number, s: number, f: (c: CanvasRenderingContext2D) => void) => { c.save(); c.translate(x, y); c.scale(s, s); f(c); c.restore(); };
    moods.forEach((m, i) => draw(i * 300, 0, 0.5, (c) => drawPerson(c, MC, { face: { mood: m, talk: i % 2 ? 2 : 0, blink: false }, propR: (['bottle', 'can', 'mug', 'glass'] as const)[i], armR: [16, -100], hh: m === 'pain' ? 1 : 0 })));
    draw(1200, 0, 0.5, (c) => drawPerson(c, MC, { face: { mood: 'shock', talk: 0, blink: false }, sit: true, propL: 'beans', armL: [20, -70] }));
    draw(1500, 0, 0.5, (c) => drawPerson(c, FRIEND, { face: { mood: 'smug', talk: 2, blink: false }, armR: [30, -40] }));
    draw(1800, 0, 0.5, (c) => drawPerson(c, FRIEND, { face: { mood: 'happy', talk: 0, blink: false }, sit: true }));
    const ks: OrganK[] = ['brain', 'heart', 'stomach', 'liver', 'kidneys', 'bladder', 'tooth', 'intestines', 'pancreas'];
    ks.forEach((k, i) => draw((i % 5) * 330, 520 + Math.floor(i / 5) * 420, 0.5, (c) => drawOrgan(c, k, { face: { mood: i % 3 ? 'happy' : 'neutral', talk: i % 2 ? 2 : 0, blink: false }, arms: i === 4 ? 'five' : 'down', level: 0.9 })));
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1400} /></AbsoluteFill>;
};

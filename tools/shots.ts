import { SHOTS, RIPS, REW_A, REW_B } from '../src/water/shots';
for (const s of SHOTS) console.log(s.id.padEnd(10), s.a, s.b, s.b - s.a);
console.log('RIPS', JSON.stringify(RIPS), 'REW', REW_A, REW_B);
console.log('MID', JSON.stringify(SHOTS.map((s) => Math.round((s.a + s.b) / 2))));

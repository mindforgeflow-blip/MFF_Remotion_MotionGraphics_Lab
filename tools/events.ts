import { RIPS, REW_A, REW_B, CARDS, KICKS, SHOTS } from '../src/water/shots';
import { W, L, TOTAL } from '../src/water/timeline';
const pops = [14, 16, 18, 20].map((n) => W('d1deal', n)).concat([W('d7teeth', 10), W('d7teeth', 12), W('d7teeth', 14)]);
const out = { total: TOTAL, rips: RIPS, rew: [REW_A, REW_B], cards: CARDS.map((c) => c.a), kicks: KICKS, pops,
  myth: W('myth', 1), question: W('friend', 4), stones: [W('d21stone', 13), W('d21stone', 27), W('d21stone', 30)],
  five: W('kidneys', 4), ticks: [W('d30', 36), W('d30', 38)], end: W('blad2', 6) + 0, peeing: W('blad2', 6),
  minor: [L('d3rough').a - 20, L('d7skip').a - 20], cuts: SHOTS.map((s) => s.a) };
require('fs').writeFileSync('water/audio_events.json', JSON.stringify(out));
console.log(JSON.stringify(out).slice(0, 400));

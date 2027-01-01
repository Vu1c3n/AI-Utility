// Does doing exactly what the hints say finish the night well, for quick and slow people?
import { createGame } from '../src/rules.js';
import { advise } from '../src/advice.js';
for (const react of [1, 2, 3.5, 5])
  for (const look of [true, false]) {
    const ev = [];
    const g = createGame({ emit: (e) => ev.push(e) });
    let busy = 1,
      n = 0;
    while (!g.ending && g.t < 900) {
      g.tick(1 / 30);
      if (g.t < busy) continue;
      const a = advise(g);
      if (!a || a.do === 'wait') {
        busy = g.t + 0.25;
        continue;
      }
      n++;
      busy = g.t + react;
      if (a.do === 'lever') {
        const b = g.setLever(a.n, a.to);
        if (b) {
          console.log('BAD ADVICE', a.text, b);
          process.exit(1);
        }
      } else if (a.do === 'ring') g.ring(a.side, a.code);
      else if (a.do === 'phone') g.answer();
      else g.ring('left', a.train.lamp || !look ? [2, 1] : [6]);
    }
    console.log(
      `react ${react}s, looks for lamp: ${look}`,
      '->',
      g.ending,
      Math.round(g.t) + 's',
      n,
      'actions, minutes late',
      g.trains.map((t) => g.minutesLate(t)).join(' '),
      'goods left the loop:',
      !!g.trains[1].leftAt,
    );
  }

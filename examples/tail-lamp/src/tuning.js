// Every number worth changing lives here. Distances in metres, times in seconds.
export const T = {
  HOME: -58,
  POINTS: -50,
  LOOP_EXIT: 72,
  STARTER: 54,
  CLEAR_TAIL: 8,
  TRACK_LOCK: [-55, -24], // points cannot move while a train stands here
  APPROACH: 27, // seconds from entering the section to the home signal
  ACCEPT_DELAY: 1.5, // neighbour repeats your code after this
  DEPART_DELAY: 5, // accepted train leaves Harrow Moor after this
  PROMPT: 12,
  SLOW: 28, // how Edith judges your "train out of section"
  MINUTE: 12, // one minute of lateness per 12 real seconds
  KIND: {
    local: { code: [3, 1], speed: 17, accel: 1.5, onward: 16, name: 'local passenger' },
    express: { code: [4], speed: 27, accel: 1.9, onward: 13, name: 'express' },
    goods: { code: [3], speed: 11, accel: 0.9, onward: 80, name: 'goods' },
  },
  CODE_CLEAR: [2, 1],
  CODE_DANGER: [6],
  LEVERS: {
    1: { name: 'Distant', color: 'yellow' },
    2: { name: 'Home', color: 'red' },
    3: { name: 'Loop points', color: 'black' },
    4: { name: 'Point lock', color: 'blue' },
    5: { name: 'Loop exit', color: 'red' },
    6: { name: 'Starter', color: 'red' },
  },
};
// The night. gap = earliest seconds after the previous train was cleared (first one: after the start).
export const NIGHT = [
  { id: 'A', kind: 'local', gap: 3, cars: 3, lamp: true, fog: 0.0, time: '9.42' },
  { id: 'B', kind: 'goods', gap: 9, cars: 5, lamp: true, fog: 0.2, time: '10.05' },
  { id: 'C', kind: 'express', gap: 1, cars: 4, lamp: true, fog: 0.35, time: '10.14' },
  { id: 'D', kind: 'local', gap: 6, after: 'B', cars: 2, lamp: true, fog: 0.6, time: '10.51' },
  { id: 'E', kind: 'goods', gap: 6, cars: 4, lamp: false, fog: 0.8, time: '11.20' },
  { id: 'F', kind: 'express', gap: 3, cars: 4, lamp: true, fog: 0.8, time: '11.33' },
];

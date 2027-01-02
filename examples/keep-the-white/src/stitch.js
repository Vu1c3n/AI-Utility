// Cross-stitch: the border on the cloth, the title and the loading bar.
const G = { A: '01110 10001 10001 11111 10001 10001 10001', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', G: '01110 10001 10000 10111 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001', I: '111 010 010 010 010 010 111', K: '10001 10010 10100 11000 10100 10010 10001', N: '10001 11001 10101 10101 10011 10001 10001', P: '11110 10001 10001 11110 10000 10000 10000', T: '11111 00100 00100 00100 00100 00100 00100', W: '10001 10001 10001 10101 10101 11011 10001', ' ': '00 00 00 00 00 00 00' };
export function word(t) {
  const out = []; let x = 0;
  for (const ch of t) { const g = G[ch].split(' '); g.forEach((r, y) => [...r].forEach((c, i) => c === '1' && out.push([x + i, y]))); x += g[0].length + 1; }
  return { cells: out, w: x - 1, h: 7 };
}
export function cross(g, x, y, s, color) {
  g.lineCap = 'round'; g.lineWidth = s * 0.34;
  for (const [a, b, c, d, k] of [[0.14, 0.14, 0.86, 0.86, 0], [0.86, 0.14, 0.14, 0.86, 1]]) {
    g.strokeStyle = 'rgba(40,10,5,.35)'; g.beginPath(); g.moveTo(x + a * s + s * 0.06, y + b * s + s * 0.1); g.lineTo(x + c * s + s * 0.06, y + d * s + s * 0.1); g.stroke();
    g.strokeStyle = color; g.beginPath(); g.moveTo(x + a * s, y + b * s); g.lineTo(x + c * s, y + d * s); g.stroke();
    if (k) { g.lineWidth = s * 0.08; g.strokeStyle = 'rgba(255,220,200,.35)'; g.beginPath(); g.moveTo(x + a * s - s * 0.05, y + b * s - s * 0.03); g.lineTo(x + c * s - s * 0.05, y + d * s - s * 0.03); g.stroke(); g.lineWidth = s * 0.34; }
  }
}
// One repeat of the border, 24 wide and 25 high: eight-pointed star between diamonds, with edging.
export function border(x, y) {
  const a = Math.abs(((x + 12) % 24) - 12), b = Math.abs(y - 12), m = Math.max(a, b), n = Math.min(a, b), c = 12 - a;
  if (b === 12) return x % 2 ? 'red' : '';
  if (b === 10) return 'red';
  if (b > 9) return '';
  if (c + b <= 3) return c + b === 2 ? 'black' : 'red';
  if (c + b === 5) return 'black';
  if (m <= 1) return m ? '' : 'black';
  if ((m <= 6 && a + b <= 12 && n <= 6) || a + b <= 8) return n === 0 || a === b || m + n === 7 ? '' : 'red';
  return '';
}

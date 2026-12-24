const assert = require('assert'), fs = require('fs'), path = require('path');
const P = require('../prices.js');
const close = (a, b, t, m) => assert(Math.abs(a - b) <= t + 1e-9, `${m}: ${a} is not within ${t} of ${b}`);
let n = 0; const test = (name, f) => { f(); n++; console.log('ok', name); };
const step = (c, g) => c.steps.find(x => x.group === g).by;
const now = P.change('2025 Jan-Sep', '2026 Jan-Sep');

test('every period adds up to the total printed in its report, within 2 cents', () => P.PERIODS.forEach((p, i) => close(P.PARTS.reduce((s, r) => s + r[i + 2], 0), P.PRINTED[i], 0.02, p)));
test('our groups match the causes the monitor published for 2026: 8.81, 5.73, 3.32 and 1.71', () => {
  close(step(now, 'lines'), 8.81, 0.01, 'lines'); close(step(now, 'fuel'), 5.73, 0.01, 'fuel'); close(step(now, 'emissions'), 3.32, 0.01, 'emissions'); close(step(now, 'markups'), 1.71, 0.01, 'market power');
});
test('and for 2025: 9.94 fuel, 2.64 lines and 1.20 market power', () => {
  const c = P.change('2024', '2025'); close(step(c, 'fuel'), 9.94, 0.01, 'fuel'); close(step(c, 'lines'), 2.64, 0.01, 'lines'); close(step(c, 'markups'), 1.20, 0.01, 'market power');
});
test('headline: up 48%, with line limits first at 36% and fuel second at 23%', () => {
  close((now.to / now.from - 1) * 100, 48.4, 0.05, 'rise'); assert.equal(now.steps[0].group, 'lines'); assert.equal(now.steps[1].group, 'fuel');
  close(now.steps[0].by / now.sum * 100, 36, 0.05, 'lines'); close(now.steps[1].by / now.sum * 100, 23.4, 0.05, 'fuel');
});
test('steps always add up to the full change', () => { for (let i = 1; i < P.PERIODS.length; i++) { const c = P.change(P.PERIODS[i - 1], P.PERIODS[i]); close(c.steps.reduce((s, x) => s + x.by, 0), c.sum, 1e-9, P.PERIODS[i]); assert(Math.abs(c.gap) <= 0.041); } });
test('line penalties grew to more than 2.5 times the year before', () => assert(P.part('lines', '2026 Jan-Sep') / P.part('lines', '2025 Jan-Sep') > 2.5));
test('Baltimore is highest and Chicago is lowest in 2026', () => { const a = [...P.AREAS].sort((x, y) => y[4] - x[4]); assert.equal(a[0][0], 'BGE'); assert.equal(a.at(-1)[0], 'COMED'); });
test('area cost worked out by hand: 10 MW in Baltimore for nine months', () => { close(P.cost('BGE', 10, 2026), 10 * 6552 * 112.33, 1e-6, '2026'); close(P.cost('BGE', 10, 2025) / 1e6, 4.1, 0.05, '2025, $ million'); });
test('prices.js matches the CSV files', () => {
  const rows = f => fs.readFileSync(path.join(__dirname, '../data', f), 'utf8').trim().split('\n').slice(1);
  assert.equal(rows('components.csv').length - 1, P.PARTS.length); assert.equal(rows('areas.csv').length, P.AREAS.length);
  for (const l of rows('areas.csv')) { const a = P.AREAS.find(x => x[0] === l.split(',')[0]); assert.deepEqual(a.slice(2), l.split(',').slice(-4).map(Number)); }
  rows('components.csv').slice(0, -1).forEach((l, i) => assert.deepEqual(P.PARTS[i].slice(2), l.split(',').slice(2).map(Number)));
});
console.log(n + ' tests passed');

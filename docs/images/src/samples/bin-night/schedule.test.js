import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { binsOn, binsTonight, nextPickups } from './schedule.js';

const schedule = JSON.parse(readFileSync(new URL('./schedule.json', import.meta.url)));

test('bins go out the evening before the pickup', () => {
  assert.deepEqual(binsTonight(schedule, '2026-03-10'), binsOn(schedule, '2026-03-11'));
});
test('paper and plastic take turns', () => {
  assert.ok(binsOn(schedule, '2026-03-04').includes('paper'));
  assert.ok(binsOn(schedule, '2026-03-11').includes('plastic'));
  assert.ok(!binsOn(schedule, '2026-03-11').includes('paper'));
});
test('a holiday moves the pickup', () => {
  assert.deepEqual(binsOn(schedule, '2026-04-03'), []);
  assert.deepEqual(binsOn(schedule, '2026-04-04'), ['rest']);
});
test('the list starts tomorrow', () => {
  assert.equal(nextPickups(schedule, '2026-03-10')[0].date, '2026-03-11');
});

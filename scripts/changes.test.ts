import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/limits.json' with { type: 'json' };
import { changes } from '../src/lib/changes.ts';

test('fin 2026 : les teneurs du 1er janvier 2027 sont à venir', () => {
  const c = changes(data.rows, 'fr', new Date(2026, 11, 29));
  const x = c.soon.find((s) => s.code === '5.3.2')!;
  assert.equal(x.before, '750');
  assert.equal(x.after, '500');
  assert.ok(c.later.every((s) => s.date > new Date(2027, 2, 29)));
});

test('début 2027 : les mêmes passent en « récemment appliqués »', () => {
  const c = changes(data.rows, 'fr', new Date(2027, 0, 2));
  assert.equal(c.recent.find((s) => s.code === '5.3.2')?.before, '750');
  assert.ok(!c.soon.some((s) => s.code === '5.3.2'));
});

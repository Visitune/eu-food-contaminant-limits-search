import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/limits.json' with { type: 'json' };
import { FOODS, EVERY_FOOD, GROUPS } from '../src/data/foods.ts';

const rows = new Map(data.rows.map((r) => [r.code, r]));
const used: string[] = FOODS.flatMap((f) => f.forms.flatMap((x) => [...x.codes, ...(x.cond ?? []).flatMap((c) => c.codes)]));

test('les codes du catalogue existent et portent une teneur', () => {
  const bad = [...used, ...EVERY_FOOD].filter((c) => !rows.get(c)?.values.length);
  // 5.3.1.3 / 5.3.5.3 : mélanges, teneur renvoyée aux lignes voisines
  assert.deepEqual([...new Set(bad)].filter((c) => !['5.3.1.3', '5.3.5.3'].includes(c)), []);
});

test('chaque teneur officielle est accessible depuis au moins un produit', () => {
  const seen = new Set([...used, ...EVERY_FOOD]);
  assert.deepEqual(data.rows.filter((r) => r.values.length && !seen.has(r.code)).map((r) => r.code), []);
});

test('identifiants uniques et groupes connus', () => {
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length);
  assert.deepEqual(FOODS.filter((f) => !GROUPS.some((g) => g.id === f.group)).map((f) => f.id), []);
});

test('valeurs témoins reprises du texte officiel', () => {
  const v = (c: string) => rows.get(c)!.values.map((x) => x.value.fr.join(' | '));
  assert.deepEqual(v('1.1.1'), ['5,0', '10,0']);
  assert.deepEqual(v('1.2.2'), ['15']);
  assert.deepEqual(v('1.4.1'), ['1 000']);
  assert.deepEqual(v('1.4.8'), ['600']);
  assert.deepEqual(v('5.3.2'), ['750 | 500 à partir du 1er janvier 2027']);
});

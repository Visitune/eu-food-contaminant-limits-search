import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findFoods } from '../src/lib/search.ts';

const ids = (q: string) => findFoods(q).map((f) => f.id);
const has = (q: string, expected: string[]) => {
  const found = ids(q);
  assert.deepEqual(expected.filter((id) => !found.includes(id)), [], `« ${q} » a donné : ${found.join(', ')}`);
};

test('« farine » propose toutes les farines', () =>
  has('farine', ['all-flours', 'wheat', 'durum', 'maize', 'rice', 'rye', 'oat', 'barley', 'pseudo', 'turnip', 'pulses']));
test('« blé » propose le blé et ses dérivés, pas les blettes', () => {
  has('blé', ['wheat', 'durum', 'pasta', 'bread', 'all-flours', 'all-cereal']);
  assert.ok(!ids('blé').includes('spinach'));
});
test('« farine de blé » : les mots de liaison sont ignorés', () => has('farine de blé', ['wheat', 'durum']));
test('saisie partielle et pluriel', () => {
  has('dat', ['date']);
  has('dattes', ['date']);
});
test('« fruits secs » propose l’entrée transversale', () => has('fruits secs', ['all-dried']));

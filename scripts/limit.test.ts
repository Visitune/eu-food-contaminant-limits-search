import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentLimit } from '../src/lib/limit.ts';

const cell = ['750', '500 à partir du 1er janvier 2027'];

test('avant la date : ancienne valeur en vigueur, nouvelle annoncée', () => {
  const r = currentLimit(cell, cell, new Date(2026, 11, 31));
  assert.equal(r.now, '750');
  assert.equal(r.next?.value, '500');
});

test('à la date : la nouvelle valeur remplace l’ancienne', () => {
  const r = currentLimit(cell, cell, new Date(2027, 0, 1));
  assert.equal(r.now, '500');
  assert.equal(r.next, undefined);
});

test('pas de teneur avant la date', () => {
  const c = ['50', 'à partir du 1er janvier 2027'];
  assert.equal(currentLimit(c, c, new Date(2026, 0, 1)).now, null);
  assert.equal(currentLimit(c, c, new Date(2027, 5, 1)).now, '50');
});

test('valeur et date sur la même ligne, affichage anglais', () => {
  const r = currentLimit(['0,80 À partir du 1er juillet 2026'], ['0,80 As from 1 July 2026'], new Date(2026, 11, 29));
  assert.equal(r.now, '0,80');
});

test('cellule simple', () => {
  assert.equal(currentLimit(['1 000'], ['1 000'], new Date()).now, '1 000');
});

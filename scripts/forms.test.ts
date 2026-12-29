import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOODS } from '../src/data/foods.ts';

const food = (id: string) => FOODS.find((f) => f.id === id)!;

test('céréales : la forme consommateur vient avant le grain brut', () => {
  for (const id of ['wheat', 'durum', 'maize', 'rice', 'oat', 'barley', 'rye', 'pseudo']) {
    const forms = food(id).forms;
    assert.match(forms[0].name.fr, /consommateur/, id);
    assert.match(forms.at(-1)!.name.fr, /^Grain brut/, id);
  }
});

test('« toutes les farines » n’inclut pas le grain brut', () => {
  const codes = food('all-flours').forms.flatMap((f) => f.codes);
  assert.ok(!codes.includes('1.2.9'));
  assert.ok(codes.includes('1.4.5'));
  assert.ok(codes.includes('1.8.2.1 bis'));
});

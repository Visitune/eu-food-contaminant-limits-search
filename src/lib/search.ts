import { FOODS, type Food } from '../data/foods';
import { fold } from './text';

const STOP = new Set(['de', 'd', 'du', 'des', 'la', 'le', 'les', 'l', 'a', 'au', 'aux', 'en', 'et', 'of', 'the', 'and']);
const split = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
const same = (token: string, word: string) => token === word || token === `${word}s` || `${token}s` === word;

const INDEX = FOODS.map((food) => ({
  food,
  names: [fold(food.name.fr), fold(food.name.en)],
  nameTokens: split(`${food.name.fr} ${food.name.en}`),
  tokens: split(`${food.name.fr} ${food.name.en} ${food.alias} ${food.forms.map((f) => `${f.name.fr} ${f.name.en}`).join(' ')}`),
}));
const VOCABULARY = new Set(INDEX.flatMap((x) => x.tokens));

/** Tous les mots doivent correspondre. Un mot connu est pris tel quel (« blé » ≠ « blette »), sinon en début de mot. */
export function findFoods(query: string): Food[] {
  const words = split(query).filter((w) => !STOP.has(w));
  if (!words.length) return [];
  const known = words.map((w) => VOCABULARY.has(w) || VOCABULARY.has(`${w}s`) || VOCABULARY.has(w.replace(/s$/, '')));
  const q = words.join(' ');
  return INDEX.map((x) => {
    if (!words.every((w, i) => x.tokens.some((tk) => (known[i] ? same(tk, w) : tk.startsWith(w))))) return { score: 0, food: x.food };
    const inName = words.filter((w) => x.nameTokens.some((tk) => same(tk, w))).length;
    const score = x.names.some((n) => same(n, q)) ? 100 : x.names.some((n) => n.startsWith(q)) ? 50 : 1 + inName * 10;
    return { score, food: x.food };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.food);
}

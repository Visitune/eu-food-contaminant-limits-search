import { useMemo, useState } from 'react';
import { Apple, Baby, Beef, Carrot, Droplet, Fish, Nut, Package, Search, Sprout, Wheat, Wine, type LucideIcon } from 'lucide-react';
import { FOODS, GROUPS } from '../data/foods';
import { fold, fullProduct, ROWS } from '../lib/data';
import { findFoods } from '../lib/search';
import type { Dict, Lang } from '../lib/i18n';

export const GROUP_ICONS: Record<string, LucideIcon> = {
  fruit: Apple, veg: Carrot, nut: Nut, cereal: Wheat, spice: Sprout, animal: Beef,
  fish: Fish, drink: Wine, fat: Droplet, infant: Baby, other: Package,
};

/** Conservé tant que la page reste ouverte : l'écran est démonté quand on ouvre un produit. */
const memory: { query: string; group: string | null } = { query: '', group: null };

export function ProductSearch({ t, lang, onPick, onSearchAll }: {
  t: Dict; lang: Lang; onPick: (id: string) => void; onSearchAll: (q: string) => void;
}) {
  const [query, setQueryState] = useState(memory.query);
  const [group, setGroupState] = useState<string | null>(memory.group);
  const setQuery = (q: string) => { memory.query = q; setQueryState(q); };
  const setGroup = (g: string | null) => { memory.group = g; setGroupState(g); };
  const matches = useMemo(() => findFoods(query), [query]);
  const shown = query ? matches : FOODS.filter((f) => f.group === group);
  const inText = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    return words.length ? ROWS.filter((r) => r.values.length && words.every((w) => fold(fullProduct(r, lang)).includes(w))).length : 0;
  }, [query, lang]);

  return (
    <>
      <section className="hero">
        <h1>{t.heroTitle}</h1>
        <p>{t.heroText} <a href="#/aide">{t.help}</a></p>
        <form
          className="bigsearch"
          role="search"
          onSubmit={(e) => { e.preventDefault(); if (matches[0]) onPick(matches[0].id); }}
        >
          <Search size={22} aria-hidden="true" />
          <input
            type="search" value={query} autoFocus autoComplete="off" spellCheck={false}
            placeholder={t.placeholder} aria-label={t.searchLabel}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
      </section>

      {!query && (
        <div className="tiles">
          {GROUPS.map((g) => {
            const Icon = GROUP_ICONS[g.id];
            return (
              <button key={g.id} type="button" className="tile" aria-pressed={group === g.id}
                onClick={() => setGroup(group === g.id ? null : g.id)}>
                <span className="tile__icon"><Icon size={28} aria-hidden="true" /></span>
                <span>{g.name[lang]}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="foods" aria-live="polite">
        {shown.map((f) => {
          const Icon = GROUP_ICONS[f.group];
          return (
            <button key={f.id} type="button" className="food" onClick={() => onPick(f.id)}>
              <Icon size={18} aria-hidden="true" />
              <span>{f.name[lang]}</span>
              <small>{f.forms.slice(0, 5).map((x) => x.name[lang]).join(' · ')}{f.forms.length > 5 && ' …'}</small>
            </button>
          );
        })}
      </div>

      {query && (
        <p className="center">
          {!matches.length && <span>{t.noProduct} </span>}
          <button type="button" className="linkbtn" onClick={() => onSearchAll(query)}>{t.seeAll} « {query} » ({inText})</button>
        </p>
      )}
    </>
  );
}

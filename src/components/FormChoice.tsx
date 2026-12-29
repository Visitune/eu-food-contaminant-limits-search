import { ArrowLeft, ChevronRight, Layers } from 'lucide-react';
import type { Food } from '../data/foods';
import { BY_CODE } from '../lib/data';
import type { Dict, Lang } from '../lib/i18n';
import { GROUP_ICONS } from './ProductSearch';

/** Nombre de lignes d'une forme ou de plusieurs, conditions comprises. */
const count = (forms: Food['forms']) =>
  new Set(forms.flatMap((f) => [...f.codes, ...(f.cond ?? []).flatMap((c) => c.codes)]).filter((c) => BY_CODE.get(c)?.values.length)).size;

export function FormChoice({ food, t, lang, onForm, onBack }: {
  food: Food; t: Dict; lang: Lang; onForm: (i: number) => void; onBack: () => void;
}) {
  const Icon = GROUP_ICONS[food.group];
  return (
    <>
      <button type="button" className="linkbtn" onClick={onBack}><ArrowLeft size={16} /> {t.back}</button>
      <section className="phead">
        <span className="phead__icon"><Icon size={38} aria-hidden="true" /></span>
        <div>
          <h1>{food.name[lang]}</h1>
          <p>{t.whichForm}</p>
        </div>
      </section>
      <div className="choices">
        {food.forms.map((f, i) => (
          <button key={f.name.fr} type="button" className="choice" onClick={() => onForm(i + 1)}>
            <span><strong>{f.name[lang]}</strong><small>{count([f])} {t.limits}</small></span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        ))}
        <button type="button" className="choice choice--all" onClick={() => onForm(0)}>
          <span><strong>{t.seeEverything}</strong><small>{count(food.forms)} {t.limits}</small></span>
          <Layers size={20} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}

import { ArrowRight, CalendarClock, Info } from 'lucide-react';
import { FOODS } from '../data/foods';
import { changes, type Change } from '../lib/changes';
import { BY_CODE, fullProduct, groupOf, ROWS, SECTIONS } from '../lib/data';
import { formatDate, type Dict, type Lang } from '../lib/i18n';

export const upcomingCount = () => new Set(changes(ROWS, 'fr', new Date()).soon.map((c) => c.code)).size;

/** Produits du catalogue touchés par une ligne (hors entrées « tout »). */
const foodsOf = (code: string) =>
  FOODS.filter((f) => !f.id.startsWith('all-') && f.forms.some((x) => x.codes.includes(code) || x.cond?.some((c) => c.codes.includes(code))));

function Timeline({ list, t, lang }: { list: Change[]; t: Dict; lang: Lang }) {
  const dates = [...new Set(list.map((c) => +c.date))];
  return (
    <>
      {dates.map((d) => {
        const ofDate = list.filter((c) => +c.date === d);
        const codes = [...new Set(ofDate.map((c) => c.code))];
        return (
          <section key={d}>
            <h3 className="datehead"><CalendarClock size={18} aria-hidden="true" /> {formatDate(new Date(d), lang)}</h3>
            <div className="cards">
              {codes.map((code) => {
                const row = BY_CODE.get(code)!;
                const foods = foodsOf(code);
                return (
                  <article key={code} className={`card change cat-${groupOf(code)}`}>
                    <span className="card__tag">{code} · {SECTIONS.get(row.section)![lang]}</span>
                    {ofDate.filter((c) => c.code === code).map((c, i) => (
                      <div key={i} className="change__values">
                        {c.label && <span className="value__label">{c.label}</span>}
                        <span className={c.before ? 'change__before' : 'change__none'}>{c.before ?? t.noLimit}</span>
                        <ArrowRight size={18} aria-label={t.becomes} />
                        <span className="value__num">{c.after}<small>{row.unit[lang]}</small></span>
                      </div>
                    ))}
                    <p className="entry__product">{fullProduct(row, lang)}</p>
                    {foods.length > 0 && (
                      <p className="tags">
                        {foods.slice(0, 8).map((f) => <a key={f.id} href={`#/p/${f.id}/0`}>{f.name[lang]}</a>)}
                        {foods.length > 8 && <span>+{foods.length - 8}</span>}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}

export function Changes({ t, lang }: { t: Dict; lang: Lang }) {
  const { soon, recent, later } = changes(ROWS, lang, new Date());
  return (
    <>
      <h1>{t.changesTitle}</h1>
      <p className="notice"><Info size={18} aria-hidden="true" /> <span>{t.changesScope}</span></p>

      <h2>{t.soon}</h2>
      {soon.length ? <Timeline list={soon} t={t} lang={lang} /> : <p>{t.noChange}</p>}

      {recent.length > 0 && (
        <>
          <h2>{t.recent}</h2>
          <Timeline list={recent} t={t} lang={lang} />
        </>
      )}

      {later.length > 0 && (
        <details className="later">
          <summary>{t.later} ({new Set(later.map((c) => c.code)).size})</summary>
          <Timeline list={later} t={t} lang={lang} />
        </details>
      )}
    </>
  );
}

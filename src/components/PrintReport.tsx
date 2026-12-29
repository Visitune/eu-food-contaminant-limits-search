import { Fragment } from 'react';
import { CELEX, DATA_DATE, fullProduct, limitsOf, SECTIONS, type Row } from '../lib/data';
import { formatDate, type Dict, type Lang } from '../lib/i18n';

export interface ReportPart { title: string; hint?: string; rows: Row[] }

/**
 * Fiche A4, visible à l'impression seulement. La marge de page nulle supprime les en-têtes
 * et pieds de page du navigateur ; thead/tfoot redonnent les marges sur chaque page.
 */
export function PrintReport({ product, form, parts, removed, t, lang }: {
  product: string; form: string; parts: ReportPart[]; removed: string[]; t: Dict; lang: Lang;
}) {
  const today = formatDate(new Date(), lang);
  const p = t.report;
  return (
    <div className="report">
      <style>{'@media print { @page { size: A4; margin: 0; } }'}</style>
      <table className="report__page">
        <thead><tr><td><div className="report__gap" /></td></tr></thead>
        <tfoot><tr><td><div className="report__gap" /></td></tr></tfoot>
        <tbody><tr><td>
          <header>
            <p className="report__kicker">{p.kicker}</p>
            <h1>{product}</h1>
            <dl>
              <div><dt>{t.form}</dt><dd>{form}</dd></div>
              <div><dt>{p.issued}</dt><dd>{today}</dd></div>
              <div><dt>{p.reference}</dt><dd>{p.regulation}, {p.consolidated} {formatDate(DATA_DATE, lang)} ({CELEX})</dd></div>
            </dl>
          </header>

          {parts.filter((part) => part.rows.length).map((part) => (
            <section key={part.title}>
              <h2>{part.title}</h2>
              {part.hint && <p className="report__hint">{part.hint}</p>}
              <table className="report__table">
                <thead><tr><th>{p.point}</th><th>{p.wording}</th><th>{p.level}</th></tr></thead>
                <tbody>
                  {[...new Set(part.rows.map((r) => r.section))].map((section) => (
                    <Fragment key={section}>
                      <tr className="report__section"><th colSpan={3}>{SECTIONS.get(section)![lang]}</th></tr>
                      {part.rows.filter((r) => r.section === section).map((row) => (
                        <tr key={row.code}>
                          <td>{row.code}</td>
                          <td>
                            {fullProduct(row, lang)}
                            {row.note[lang] && <p className="report__note">{row.note[lang]}</p>}
                          </td>
                          <td>
                            {limitsOf(row, lang).map((l, i) => (
                              <div key={i} className="report__value">
                                {l.label && <span>{l.label}</span>}
                                <strong>{l.now ? `${l.now}${/[a-zµμ]g\//i.test(l.now) ? '' : ` ${row.unit[lang]}`}` : t.notYet}</strong>
                                {l.next && <em>{t.nextFrom(l.next.value, formatDate(l.next.date, lang))}</em>}
                              </div>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </section>
          ))}

          <footer>
            {removed.length > 0 && <p><strong>{p.removed}</strong> {removed.join(', ')}.</p>}
            <p>{p.disclaimer}</p>
            <div className="report__sign">
              <span>{p.by}</span><span>{p.date}</span><span>{p.visa}</span>
            </div>
          </footer>
        </td></tr></tbody>
      </table>
    </div>
  );
}

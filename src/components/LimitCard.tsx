import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { fullProduct, groupOf, limitsOf, SECTIONS, type Row } from '../lib/data';
import { formatDate, type Dict, type Lang } from '../lib/i18n';

export interface Picking {
  /** Formes ou conditions d'où vient chaque ligne. */
  tags?: Map<string, string[]>;
  onRemove: (code: string) => void;
}

/** Une carte par contaminant ; chaque ligne officielle applicable y figure. */
export function LimitCard({ section, rows, t, lang, tags, onRemove }: { section: string; rows: Row[]; t: Dict; lang: Lang } & Picking) {
  return (
    <article className={`card cat-${groupOf(section)}`}>
      <header>
        <span className="card__tag">{t.groups[groupOf(section)]}</span>
        <h3>{SECTIONS.get(section)![lang]}</h3>
      </header>
      {rows.map((row) => <Entry key={row.code} row={row} t={t} lang={lang} tags={tags?.get(row.code)} onRemove={onRemove} />)}
    </article>
  );
}

function Entry({ row, t, lang, tags, onRemove }: { row: Row; t: Dict; lang: Lang; tags?: string[]; onRemove: (code: string) => void }) {
  const [copied, setCopied] = useState(false);
  const limits = limitsOf(row, lang);
  const copy = async () => {
    const values = limits.map((l) => `${l.label ? `${l.label} : ` : ''}${l.now ?? t.notYet} ${row.unit[lang]}`.trim()).join(' ; ');
    try {
      await navigator.clipboard.writeText(`${SECTIONS.get(row.section)![lang]} — ${values} (${row.code} — ${fullProduct(row, lang)})`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* presse-papiers indisponible */ }
  };

  return (
    <div className="entry">
      {tags && <p className="tags">{tags.map((x) => <span key={x}>{x}</span>)}</p>}
      <div className="values">
        {limits.map((l, i) => (
          <div className="value" key={i}>
            {l.label && <span className="value__label" title={l.label}>{l.label}</span>}
            <span className="value__num">
              {l.now ?? <em>{t.notYet}</em>}
              {l.now && !/[a-zµμ]g\//i.test(l.now) && <small>{row.unit[lang]}</small>}
            </span>
            {l.next && <span className="pill">{t.nextFrom(l.next.value, formatDate(l.next.date, lang))}</span>}
            {l.since && <span className="value__since">{t.since(formatDate(l.since, lang))}</span>}
          </div>
        ))}
      </div>
      <p className="entry__product">
        <span className="entry__code">{row.code}</span> {fullProduct(row, lang)}
      </p>
      {(row.note[lang] || row.basis[lang].length > 0) && (
        <details>
          <summary>{t.remarks}</summary>
          {row.note[lang] && <p>{row.note[lang]}</p>}
          {row.basis[lang].map((b) => <p key={b}>{b}</p>)}
        </details>
      )}
      <div className="entry__actions">
        <button type="button" onClick={() => void copy()}>
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />} {copied ? t.copied : t.copy}
        </button>
        <button type="button" className="entry__remove" onClick={() => onRemove(row.code)} aria-label={`${t.remove} ${row.code}`}>
          <X size={14} aria-hidden="true" /> {t.remove}
        </button>
      </div>
    </div>
  );
}

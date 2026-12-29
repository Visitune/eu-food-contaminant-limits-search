import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { fold, fullProduct, groupOf, limitsOf, ROWS, SECTIONS } from '../lib/data';
import { exportRows } from '../lib/export';
import { formatDate, type Dict, type Lang } from '../lib/i18n';

const VALUED = ROWS.filter((r) => r.values.length > 0);

export function AllRules({ t, lang, query, onQuery }: { t: Dict; lang: Lang; query: string; onQuery: (q: string) => void }) {
  const [group, setGroup] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const rows = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    return VALUED.filter((r) => {
      if (group && groupOf(r.code) !== group) return false;
      const hay = fold(`${r.code} ${SECTIONS.get(r.section)![lang]} ${fullProduct(r, lang)}`);
      return words.every((w) => hay.includes(w));
    });
  }, [query, group, lang]);

  const exported = selected.size ? VALUED.filter((r) => selected.has(r.code)) : rows;
  const toggle = (code: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(code)) next.add(code);
      return next;
    });

  return (
    <>
      <div className="bigsearch bigsearch--small">
        <Search size={18} aria-hidden="true" />
        <input type="search" value={query} autoComplete="off" spellCheck={false}
          placeholder={t.filterPlaceholder} aria-label={t.filterPlaceholder} onChange={(e) => onQuery(e.target.value)} />
      </div>

      <div className="overview">
        <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)}>{t.all}</button>
        {Object.entries(t.groups).map(([id, name]) => (
          <button key={id} type="button" className={`cat-${id}`} aria-pressed={group === id} onClick={() => setGroup(group === id ? null : id)}>{name}</button>
        ))}
      </div>

      <div className="toolbar">
        <span aria-live="polite"><strong>{rows.length}</strong> {t.rows}{selected.size > 0 && <> · <strong>{selected.size}</strong> {t.selected}</>}</span>
        <button type="button" className="linkbtn" onClick={() => setSelected(new Set(rows.map((r) => r.code)))}>{t.selectShown}</button>
        {selected.size > 0 && <button type="button" className="linkbtn" onClick={() => setSelected(new Set())}>{t.clear}</button>}
        <span className="spacer" />
        <button type="button" className="btn" disabled={!exported.length} onClick={() => void exportRows(exported, lang, 'xlsx', 'contaminants')}><Download size={15} /> {t.exportLabel} Excel</button>
        <button type="button" className="btn" disabled={!exported.length} onClick={() => void exportRows(exported, lang, 'csv', 'contaminants')}><Download size={15} /> CSV</button>
      </div>

      {rows.length === 0 ? <p className="center">{t.noRows}</p> : (
        <ul className="list">
          {rows.map((r) => (
            <li key={r.code} className={`cat-${groupOf(r.code)}`}>
              <label>
                <input type="checkbox" checked={selected.has(r.code)} onChange={() => toggle(r.code)} />
                <span className="list__body">
                  <span className="card__tag">{r.code} · {SECTIONS.get(r.section)![lang]}</span>
                  <span>{fullProduct(r, lang)}</span>
                </span>
              </label>
              <span className="list__values">
                {limitsOf(r, lang).map((l, i) => (
                  <span key={i} title={l.label || undefined}>
                    <strong>{l.now ?? t.notYet}</strong>
                    {l.now && !/[a-zµμ]g\//i.test(l.now) && <small> {r.unit[lang]}</small>}
                    {l.next && <em className="pill">{t.nextFrom(l.next.value, formatDate(l.next.date, lang))}</em>}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

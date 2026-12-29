import { useMemo, useState } from 'react';
import { ArrowLeft, CalendarClock, Download, Info, Printer, RotateCcw, TriangleAlert } from 'lucide-react';
import { EVERY_FOOD, type Food } from '../data/foods';
import { BY_CODE, fold, fullProduct, groupOf, ROWS, type Row } from '../lib/data';
import { changes } from '../lib/changes';
import { exportRows } from '../lib/export';
import type { Dict, Lang } from '../lib/i18n';
import { LimitCard, type Picking } from './LimitCard';
import { PrintReport } from './PrintReport';
import { GROUP_ICONS } from './ProductSearch';

const rowsOf = (codes: string[]) => codes.map((c) => BY_CODE.get(c)).filter((r): r is Row => !!r && r.values.length > 0);

const bySection = (rows: Row[]) => {
  const map = new Map<string, Row[]>();
  for (const r of [...rows].sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }))) {
    map.set(r.section, [...(map.get(r.section) ?? []), r]);
  }
  return [...map].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }));
};

function Cards({ rows, ...props }: { rows: Row[]; t: Dict; lang: Lang } & Picking) {
  return (
    <div className="cards">
      {bySection(rows).map(([s, r]) => <LimitCard key={s} section={s} rows={r} {...props} />)}
    </div>
  );
}

/** `formIndex` : 0 = toutes les formes réunies, n = la forme n. */
export function ProductView({ food, formIndex, t, lang, onForm, onBack }: {
  food: Food; formIndex: number; t: Dict; lang: Lang; onForm: (i: number) => void; onBack: () => void;
}) {
  const [group, setGroup] = useState<string | null>(null);
  const [wideOn, setWideOn] = useState(false);
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const single = food.forms[formIndex - 1] ?? (food.forms.length === 1 ? food.forms[0] : undefined);
  const forms = single ? [single] : food.forms;
  const kept = (rows: Row[]) => rows.filter((r) => !removed.has(r.code));
  const onRemove = (code: string) => setRemoved((prev) => new Set(prev).add(code));

  // Lignes des formes affichées, avec l'origine de chacune (forme ou condition).
  const tags = new Map<string, string[]>();
  const tag = (codes: string[], label: string) => {
    for (const code of codes) tags.set(code, [...new Set([...(tags.get(code) ?? []), label])]);
  };
  for (const f of forms) if (!single) tag(f.codes, f.name[lang]);
  const conds = forms.flatMap((f) => f.cond ?? []);
  for (const c of conds) tag(c.codes, c.when[lang]);
  const allRows = rowsOf([...new Set([...forms.flatMap((f) => f.codes), ...conds.flatMap((c) => c.codes)])]);
  const rows = kept(allRows);
  const sections = bySection(rows);

  // Article 3 : fruit ou légume séché / transformé, contaminants sans ligne propre.
  const art3 = !!single?.processed && single !== food.forms[0] && !food.forms[0].processed && (food.group === 'fruit' || food.group === 'veg');
  const fromFresh = art3 ? kept(rowsOf(food.forms[0].codes).filter((r) => !allRows.some((x) => x.section === r.section))) : [];
  const every = kept(rowsOf(EVERY_FOOD));

  // Élargissement : lignes de la famille non déjà affichées.
  const family = useMemo(
    () => (food.wide ? ROWS.filter((r) => r.values.length && food.wide!.test(fold(fullProduct(r, 'fr')))) : []),
    [food],
  );
  const shownCodes = new Set([...allRows, ...rowsOf(EVERY_FOOD), ...fromFresh].map((r) => r.code));
  const wide = kept(family.filter((r) => !shownCodes.has(r.code)));

  const exported = [...rows, ...fromFresh, ...every, ...(wideOn ? wide : [])];
  const Icon = GROUP_ICONS[food.group];
  const counts = Object.keys(t.groups).map((id) => ({ id, n: sections.filter(([s]) => groupOf(s) === id).length })).filter((c) => c.n);
  const active = counts.some((c) => c.id === group) ? group : null;
  const inGroup = (r: Row) => !active || groupOf(r.code) === active;
  const card = { t, lang, onRemove };
  const soon = new Set(changes([...rows, ...fromFresh], lang, new Date()).soon.map((c) => c.code)).size;

  const inOrder = (list: Row[]) => bySection(list).flatMap(([, r]) => r);
  const report = [
    { title: t.report.applicable, rows: inOrder(rows) },
    { title: t.fromFresh, hint: t.fromFreshText, rows: inOrder(fromFresh) },
    { title: t.everyFood, rows: inOrder(every) },
    { title: t.report.family, hint: t.report.familyHint, rows: wideOn ? inOrder(wide) : [] },
  ];

  return (
    <>
      <PrintReport product={food.name[lang]} form={single ? single.name[lang] : food.forms.map((f) => f.name[lang]).join(', ')}
        parts={report} removed={[...removed]} t={t} lang={lang} />
      <div className="screen">
      <button type="button" className="linkbtn noprint" onClick={onBack}><ArrowLeft size={16} /> {t.back}</button>

      <section className="phead">
        <span className="phead__icon"><Icon size={38} aria-hidden="true" /></span>
        <div>
          <h1>{food.name[lang]}</h1>
          <p>
            <strong>{sections.length}</strong> {t.contaminants} · <strong>{rows.length}</strong> {t.limits}
            {wideOn && wide.length > 0 && <> · <strong>+{wide.length}</strong> {t.widened}</>}
          </p>
        </div>
        <div className="phead__actions noprint">
          <button type="button" className="btn" onClick={() => void exportRows(exported, lang, 'xlsx', food.id)}><Download size={15} /> Excel</button>
          <button type="button" className="btn" onClick={() => void exportRows(exported, lang, 'csv', food.id)}><Download size={15} /> CSV</button>
          <button type="button" className="btn" onClick={() => window.print()}><Printer size={15} /> {t.print}</button>
        </div>
      </section>

      {food.forms.length > 1 && (
        <div className="forms" role="group" aria-label={t.form}>
          <button type="button" aria-pressed={!single} onClick={() => onForm(0)}>{t.allForms}</button>
          {food.forms.map((f, i) => (
            <button key={f.name.fr} type="button" aria-pressed={f === single} onClick={() => onForm(i + 1)}>{f.name[lang]}</button>
          ))}
        </div>
      )}

      {soon > 0 && (
        <p className="notice notice--warn">
          <CalendarClock size={18} aria-hidden="true" /> <span>{t.productChanges(soon)}</span>
          <a className="noprint" href="#/changements">{t.seeChanges}</a>
        </p>
      )}
      <p className="notice"><Info size={18} aria-hidden="true" /> <span>{t.aid} <a className="noprint" href="#/aide">{t.howTo}</a></span></p>
      {forms.map((f) => f.warn && <p key={f.name.fr} className="notice notice--warn"><TriangleAlert size={18} aria-hidden="true" /> <span>{f.warn[lang]}</span></p>)}
      {(art3 || (!single && (food.group === 'fruit' || food.group === 'veg') && food.forms.some((f) => f.processed))) && (
        <p className="notice notice--warn"><TriangleAlert size={18} aria-hidden="true" /> <span>{t.processed}</span></p>
      )}
      {removed.size > 0 && (
        <p className="notice notice--warn">
          <TriangleAlert size={18} aria-hidden="true" />
          <span><strong>{removed.size}</strong> {t.removed} ({[...removed].join(', ')})</span>
          <button type="button" className="linkbtn noprint" onClick={() => setRemoved(new Set())}><RotateCcw size={14} /> {t.restore}</button>
        </p>
      )}

      <div className="overview noprint">
        {counts.map((c) => (
          <button key={c.id} type="button" className={`cat-${c.id}`} aria-pressed={active === c.id}
            onClick={() => setGroup(active === c.id ? null : c.id)}>
            <strong>{c.n}</strong> {t.groups[c.id]}
          </button>
        ))}
      </div>

      <Cards rows={rows.filter(inGroup)} tags={tags} {...card} />

      {fromFresh.length > 0 && (
        <section className="fromfresh">
          <h2>{t.fromFresh}</h2>
          <p className="notice notice--warn"><TriangleAlert size={18} aria-hidden="true" /> <span>{t.fromFreshText}</span></p>
          <Cards rows={fromFresh} {...card} />
        </section>
      )}

      {every.length > 0 && (
        <>
          <h2>{t.everyFood}</h2>
          <Cards rows={every} {...card} />
        </>
      )}

      {wide.length > 0 && (
        <section className={wideOn ? 'wide' : 'wide noprint'}>
          <h2>{t.wideTitle}</h2>
          <p className="help__lead">{t.wideText}</p>
          <button type="button" className="btn switch noprint" aria-expanded={wideOn} onClick={() => setWideOn(!wideOn)}>
            {wideOn ? t.wideHide : t.wideShow(wide.length)}
          </button>
          {wideOn && <Cards rows={wide.filter(inGroup)} {...card} />}
        </section>
      )}
      </div>
    </>
  );
}

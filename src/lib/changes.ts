import { currentLimit } from './limit';

export interface Change {
  code: string;
  label: string;
  before: string | null;
  after: string;
  date: Date;
}

interface Source {
  code: string;
  values: { label: { fr: string; en: string }; value: { fr: string[]; en: string[] } }[];
}

const shift = (d: Date, months: number) => new Date(d.getFullYear(), d.getMonth() + months, d.getDate());

/** Teneurs datées : à venir sous `months` mois, récemment appliquées, et plus lointaines. */
export function changes(rows: Source[], lang: 'fr' | 'en', today: Date, months = 3) {
  const soon: Change[] = [];
  const recent: Change[] = [];
  const later: Change[] = [];
  for (const row of rows) {
    for (const v of row.values) {
      const c = currentLimit(v.value.fr, v.value[lang], today);
      const base = { code: row.code, label: v.label[lang] };
      if (c.next) (c.next.date <= shift(today, months) ? soon : later).push({ ...base, before: c.now, after: c.next.value, date: c.next.date });
      else if (c.since && c.since >= shift(today, -months)) recent.push({ ...base, before: c.previous ?? null, after: c.now!, date: c.since });
    }
  }
  const byDate = (a: Change, b: Change) => +a.date - +b.date;
  return { soon: soon.sort(byDate), recent: recent.sort(byDate), later: later.sort(byDate) };
}

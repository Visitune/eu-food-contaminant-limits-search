#!/usr/bin/env node
/**
 * Génère data/limits.json à partir du texte consolidé officiel (FR et EN) du règlement (UE) 2023/915.
 * Usage : npm run data            (version indiquée dans regulation-state.json)
 *         npm run data -- AAAAMMJJ
 * Ne pas modifier data/limits.json à la main.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const state = JSON.parse(readFileSync('regulation-state.json', 'utf8'));
const date = process.argv[2] || state.latestConsolidationDate.replaceAll('-', '');
const celex = `02023R0915-${date}`;

const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
/** Texte d'un fragment HTML, un élément par paragraphe (« 500 » / « 250 à partir du… »). */
const lines = (x) => x
  .replace(/<p class="modref">.*?<\/p>/gs, ' ')
  .replace(/<span class="superscript">\s*\d+\s*<\/span>/g, '')
  .replace(/\n/g, ' ')
  .replace(/<\/(p|div|tr)>/g, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(\w+);/g, (m, n) => ENT[n] ?? m)
  .replace(/[►▼◄]\s*([BMC]\d*)?/g, ' ')
  .split('\n')
  .map((l) => l.replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').trim())
  .filter(Boolean);
const text = (x) => lines(x).join(' ');

async function load(lang) {
  const url = `https://publications.europa.eu/resource/celex/${celex}`;
  const res = await fetch(url, { headers: { Accept: 'application/xhtml+xml', 'Accept-Language': lang } });
  if (!res.ok) throw new Error(`Téléchargement impossible (${res.status}) : ${url} [${lang}]`);
  return res.text();
}

function parse(html) {
  const annex = html.slice(0, html.search(/>\s*(ANNEXE|ANNEX) II\s*</));
  const sections = [];
  const rows = [];
  let section = null;
  let labels = [];
  let basis = '';
  let heading = '';
  for (const [table] of annex.matchAll(/<table.*?<\/table>/gs)) {
    for (const [tr] of table.matchAll(/<tr[\s>].*?<\/tr>/gs)) {
      const flat = [...tr.matchAll(/<t[dh]([^>]*)>(.*?)<\/t[dh]>/gs)].flatMap((m) =>
        Array(+(m[1].match(/colspan="(\d+)"/)?.[1] ?? 1)).fill(m[2]),
      );
      const t = flat.map(text);
      if (!t.some(Boolean)) continue;
      const code = t[0].replace(/\.$/, '').replace(/(\d)\s?a$/, '$1 bis');
      if (/^\d\.\d+$/.test(code)) {
        section = { id: code, name: t[1] };
        sections.push(section);
        labels = [];
        basis = '';
        heading = t[2] ?? '';
      } else if (!section) continue;
      else if (/^\d(\.\d+){2,}( bis| ter)?$/.test(code)) {
        const sub = t.find((c, i) => i > 1 && /^(Teneur maximale|Maximum level) ?\(/.test(c));
        if (sub) heading = sub;
        rows.push({
          code,
          section: section.id,
          label: t[1],
          unit: heading.match(/\((.*)\)/)?.[1] ?? '',
          labels,
          basis,
          cells: sub ? [] : flat.slice(2, -1).map(lines),
          note: !sub && flat.length > 3 ? t.at(-1) : '',
        });
      } else if (!code && !t.join('').startsWith('(*')) {
        // ligne d'en-tête intermédiaire : nouveaux intitulés de colonnes et remarque générale
        const cols = t.slice(2, -1);
        if (cols.some(Boolean)) labels = cols;
        if (t.at(-1)) basis = t.at(-1);
      }
    }
  }
  return { sections, rows };
}

const [fr, en] = [parse(await load('fra')), parse(await load('eng'))];
const enRows = new Map(en.rows.map((r) => [r.code, r]));
const dash = (v) => v.every((l) => /^[—–-]?$/.test(l));

const out = fr.rows.map((r) => {
  const e = enRows.get(r.code);
  if (!e) throw new Error(`Ligne ${r.code} absente de la version anglaise`);
  const parts = r.code.split('.');
  const parents = parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join('.'))
    .filter((c) => c.split('.').length > 2 && fr.rows.some((x) => x.code === c));
  const values = r.cells
    .map((v, i) => ({ v, e: e.cells[i] ?? v, i }))
    .filter(({ v }) => !dash(v))
    .map(({ v, e: ev, i }) => ({
      label: { fr: r.labels.length > 1 ? r.labels[i] : '', en: e.labels.length > 1 ? e.labels[i] : '' },
      value: { fr: v, en: ev },
    }))
    // cellules fusionnées : même intitulé et même valeur répétés sur deux colonnes
    .filter((x, i, all) => all.findIndex((y) => JSON.stringify(y) === JSON.stringify(x)) === i);
  const single = (x) => (x.labels.length === 1 ? x.labels[0] : '');
  return {
    code: r.code,
    section: r.section,
    parents,
    product: { fr: r.label, en: e.label },
    unit: { fr: r.unit, en: e.unit },
    basis: { fr: [single(r), r.basis].filter(Boolean), en: [single(e), e.basis].filter(Boolean) },
    values,
    note: { fr: r.note, en: e.note },
  };
});

mkdirSync('data', { recursive: true });
writeFileSync('data/limits.json', JSON.stringify({
  celex,
  consolidationDate: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}`,
  sections: fr.sections.map((s, i) => ({ id: s.id, name: { fr: s.name, en: en.sections[i].name } })),
  rows: out,
}, null, 1) + '\n');
console.log(`${celex} : ${fr.sections.length} sections, ${out.length} lignes, ${out.filter((r) => r.values.length).length} avec teneur`);

import raw from '../../data/limits.json';
import state from '../../regulation-state.json';
import { currentLimit } from './limit';
import type { Lang } from './i18n';
import type { Text } from '../data/foods';

export interface Row {
  code: string;
  section: string;
  parents: string[];
  product: Text;
  unit: Text;
  basis: { fr: string[]; en: string[] };
  values: { label: Text; value: { fr: string[]; en: string[] } }[];
  note: Text;
}

export const ROWS = raw.rows as Row[];
export const BY_CODE = new Map(ROWS.map((r) => [r.code, r]));
export const SECTIONS = new Map(raw.sections.map((s) => [s.id, s.name]));
export const DATA_DATE = raw.consolidationDate;
export const CELEX = raw.celex;
export const LAST_CHECKED = state.lastChecked;
/** Une version consolidée plus récente a été détectée mais les données ne sont pas régénérées. */
export const OUTDATED = state.latestConsolidationDate > raw.consolidationDate;

export const officialUrl = (lang: Lang) =>
  `https://eur-lex.europa.eu/legal-content/${lang.toUpperCase()}/TXT/?uri=CELEX:${raw.celex}`;

export const groupOf = (code: string) => code.charAt(0);

/** Libellé complet : intitulés parents puis libellé de la ligne. */
export const fullProduct = (row: Row, lang: Lang) =>
  [...row.parents.map((c) => BY_CODE.get(c)!.product[lang]), row.product[lang]].join(' › ');

export const limitsOf = (row: Row, lang: Lang, today = new Date()) =>
  row.values.map((v) => ({ label: v.label[lang], ...currentLimit(v.value.fr, v.value[lang], today) }));

export { fold } from './text';

/** Lecture d'une cellule de teneur : « 500 » puis « 250 à partir du 1er janvier 2027 ». */
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const FROM = /\s*à partir du\s+(\d+)(?:er)?\s+([a-zéû]+)\s+(\d{4})/i;

export interface Current {
  /** Teneur en vigueur à la date donnée (null : pas encore de teneur). */
  now: string | null;
  /** Teneur à venir. */
  next?: { value: string; date: Date };
  /** Date depuis laquelle la teneur en vigueur s'applique. */
  since?: Date;
  /** Teneur remplacée à cette date (absente : il n'y en avait pas). */
  previous?: string;
}

/** `fr` : lignes françaises de la cellule (servent à lire la date) ; `shown` : lignes affichées. */
export function currentLimit(fr: string[], shown: string[], today: Date): Current {
  const i = fr.findIndex((l) => FROM.test(l));
  if (i < 0) return { now: shown.join(' ') };
  const [, d, month, y] = fr[i].match(FROM)!;
  const date = new Date(+y, MONTHS.indexOf(month.toLowerCase()), +d);
  const own = shown[i].replace(/\s*(à partir du|as from|from)\s+\d.*$/i, '').trim();
  const value = own || shown[i - 1];
  const previous = shown.slice(0, own ? i : i - 1).join(' ') || null;
  return today >= date ? { now: value, since: date, previous: previous ?? undefined } : { now: previous, next: { value, date } };
}

/** Recherche insensible à la casse, aux accents et aux apostrophes. */
export const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/[’']/g, ' ').toLowerCase();

export type Lang = 'fr' | 'en';

const fr = {
  title: 'Contaminants alimentaires', subtitle: 'Règlement (UE) 2023/915',
  byProduct: 'Par produit', allRules: 'Tout le règlement',
  heroTitle: 'Que contrôler sur votre produit ?',
  heroText: 'Tapez un produit : toutes les teneurs maximales qui le concernent s’affichent.',
  placeholder: 'Datte, saumon, chocolat, huile d’olive…',
  searchLabel: 'Rechercher un produit',
  noProduct: 'Aucun produit du catalogue ne correspond.',
  seeAll: 'Chercher dans tout le règlement',
  back: 'Tous les produits', form: 'Forme du produit',
  contaminants: 'contaminants', limits: 'teneurs',
  official: 'Libellé officiel', remarks: 'Remarques et exclusions',
  conditional: 'Seulement si…', everyFood: 'Applicable à toute denrée',
  processed: 'Produit séché ou transformé : pour les contaminants sans ligne propre, la teneur du produit frais s’applique en tenant compte du facteur de concentration ou de dilution (article 3 du règlement).',
  allForms: 'Tout', remove: 'Retirer', removed: 'ligne(s) retirée(s) par vous', restore: 'Rétablir',
  removeHint: 'La liste est volontairement large : retirez avec la croix ce qui ne vous concerne pas.',
  widened: 'élargies', wideTitle: 'Élargi : même famille, à vérifier',
  wideText: 'Ces lignes citent la famille du produit. Elles ne s’appliquent pas forcément : lisez le libellé, puis retirez ce qui ne convient pas.',
  wideToggle: 'Afficher et inclure dans l’export',
  fromFresh: 'À convertir depuis le produit frais',
  fromFreshText: 'Les valeurs ci-dessous sont celles du produit FRAIS. Elles ne sont pas la teneur du produit transformé : appliquez d’abord son facteur de concentration ou de dilution.',
  aid: 'Aide à la recherche : le rattachement d’un produit aux lignes du règlement est une interprétation. Vérifiez le libellé officiel et ses exclusions avant toute décision.',
  nextFrom: (v: string, d: string) => `${v} à partir du ${d}`,
  notYet: 'Pas encore applicable', since: (d: string) => `depuis le ${d}`,
  exportLabel: 'Exporter', print: 'Imprimer', copy: 'Copier', copied: 'Copié',
  filterPlaceholder: 'Contaminant, produit ou code…', all: 'Tous',
  rows: 'lignes', selected: 'sélectionnée(s)', selectShown: 'Tout sélectionner', clear: 'Effacer',
  noRows: 'Aucune ligne ne correspond.',
  dataAs: 'Texte consolidé du', checked: 'veille du', source: 'Texte officiel',
  outdated: 'Une version consolidée plus récente existe : les valeurs affichées ne sont peut-être plus à jour.',
  theme: 'Changer de thème', lang: 'English',
  groups: { '1': 'Mycotoxines', '2': 'Toxines végétales', '3': 'Métaux', '4': 'Polluants persistants', '5': 'Contaminants de procédé', '6': 'Autres' } as Record<string, string>,
  cols: { code: 'Code', contaminant: 'Contaminant', product: 'Produit (libellé officiel)', measure: 'Paramètre', limit: 'Teneur en vigueur', next: 'À venir', unit: 'Unité', note: 'Remarques' },
};

const en: typeof fr = {
  title: 'Food contaminants', subtitle: 'Regulation (EU) 2023/915',
  byProduct: 'By product', allRules: 'Whole regulation',
  heroTitle: 'What applies to your product?',
  heroText: 'Type a product to see every maximum level that concerns it.',
  placeholder: 'Date, salmon, chocolate, olive oil…',
  searchLabel: 'Search a product',
  noProduct: 'No product in the catalogue matches.',
  seeAll: 'Search the whole regulation',
  back: 'All products', form: 'Product form',
  contaminants: 'contaminants', limits: 'levels',
  official: 'Official wording', remarks: 'Remarks and exclusions',
  conditional: 'Only if…', everyFood: 'Applies to all food',
  processed: 'Dried or processed product: for contaminants without a specific entry, the level for the fresh product applies, taking the concentration or dilution factor into account (Article 3 of the Regulation).',
  allForms: 'All', remove: 'Remove', removed: 'entries removed by you', restore: 'Restore',
  removeHint: 'The list is deliberately broad: use the cross to remove what does not concern you.',
  widened: 'broadened', wideTitle: 'Broader: same family, to check',
  wideText: 'These entries mention the product family. They do not necessarily apply: read the wording, then remove what does not fit.',
  wideToggle: 'Show and include in export',
  fromFresh: 'To convert from the fresh product',
  fromFreshText: 'Values below are those of the FRESH product. They are not the level for the processed product: apply its concentration or dilution factor first.',
  aid: 'Search aid: linking a product to entries of the Regulation is an interpretation. Check the official wording and its exclusions before any decision.',
  nextFrom: (v: string, d: string) => `${v} from ${d}`,
  notYet: 'Not yet applicable', since: (d: string) => `since ${d}`,
  exportLabel: 'Export', print: 'Print', copy: 'Copy', copied: 'Copied',
  filterPlaceholder: 'Contaminant, product or code…', all: 'All',
  rows: 'entries', selected: 'selected', selectShown: 'Select all', clear: 'Clear',
  noRows: 'No entry matches.',
  dataAs: 'Consolidated text of', checked: 'watch run on', source: 'Official text',
  outdated: 'A newer consolidated version exists: values shown may be out of date.',
  theme: 'Toggle theme', lang: 'Français',
  groups: { '1': 'Mycotoxins', '2': 'Plant toxins', '3': 'Metals', '4': 'Persistent pollutants', '5': 'Process contaminants', '6': 'Others' },
  cols: { code: 'Code', contaminant: 'Contaminant', product: 'Product (official wording)', measure: 'Parameter', limit: 'Level in force', next: 'Upcoming', unit: 'Unit', note: 'Remarks' },
};

export const dictionaries = { fr, en };
export type Dict = typeof fr;

export const formatDate = (d: Date | string, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(typeof d === 'string' ? new Date(`${d}T00:00:00`) : d)
    .replace(/^1 /, lang === 'fr' ? '1er ' : '1 ');

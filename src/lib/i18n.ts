export type Lang = 'fr' | 'en';

export interface Feature {
  title: string;
  desc: string;
}

export interface Dict {
  skipToContent: string;
  brandTitle: string;
  brandSubtitle: string;
  version: string;
  newBadge: string;
  help: string;
  helpAria: string;
  changeTheme: string;
  changeLang: string;
  checkUpdates: string;

  statusUpToDate: string;
  statusPending: string;
  statusDataUpdated: string;
  statusConsolidated: string;
  statusChecked: string;
  statusAmendments: string;
  statusConsolidationRef: string;
  viewWhatsNew: string;

  whatsNewTitle: string;
  whatsNewIntro: string;
  whatsNewVersion: string;
  whatsNewDate: string;
  whatsNewItems: Feature[];

  statLimits: string;
  statCategories: string;
  statAmendments: string;
  statConsolidation: string;

  searchPlaceholder: string;
  searchShortcut: string;
  clearSearch: string;
  searchModeLabel: string;
  modeContains: string;
  modeExact: string;

  allCategories: string;
  filters: string;
  selectionLabel: string;
  selectFiltered: string;
  selectAll: string;
  deselectAll: string;
  rowsSelected: string;

  export: string;
  exportSelected: string;
  exportCSV: string;
  exportExcel: string;
  exportDone: string;
  exportEmpty: string;

  expandAll: string;
  collapseAll: string;
  showingResults: string;
  resultsFor: string;
  resultsWord: string;
  noResults: string;
  noResultsDesc: string;
  resetFilters: string;
  retry: string;
  loading: string;

  limitLabel: string;
  copyLimit: string;
  copied: string;
  copyFail: string;

  helpTitle: string;
  helpIntro: string;
  helpItems: Feature[];
  close: string;

  backToTop: string;
  footerOfficial: string;
  footerRegulation: string;
  footerSource: string;
  footerAuto: string;
  footerRuns: string;
}

const fr: Dict = {
  skipToContent: 'Aller au contenu',
  brandTitle: 'Limites de contaminants alimentaires',
  brandSubtitle: 'Règlement (UE) 2023/915',
  version: 'v2.0',
  newBadge: 'Nouveau',
  help: 'Aide',
  helpAria: "Ouvrir le guide d'utilisation",
  changeTheme: 'Changer de thème',
  changeLang: 'Changer la langue',
  checkUpdates: 'Vérifier les mises à jour',

  statusUpToDate: 'Données à jour',
  statusPending: 'Vérification en attente',
  statusDataUpdated: 'Données',
  statusConsolidated: 'Consolidées au',
  statusChecked: 'Vérifié le',
  statusAmendments: 'amendements intégrés',
  statusConsolidationRef: 'Version consolidée',
  viewWhatsNew: "Voir l'historique",

  whatsNewTitle: 'Ce qui a changé',
  whatsNewIntro:
    "L'application a été refondue et la veille réglementaire renforcée. Voici l'essentiel.",
  whatsNewVersion: 'Version',
  whatsNewDate: 'Publié le',
  whatsNewItems: [
    {
      title: 'Interface refondue',
      desc: 'Nouveau design system, thème clair/sombre, animations douces et navigation clavier complète.',
    },
    {
      title: 'Indicateur de mise à jour',
      desc: "Un bandeau affiche en temps réel l'état des données : consolidation, dernière vérification et amendements intégrés.",
    },
    {
      title: 'Veille réglementaire automatique',
      desc: 'Détection hebdomadaire des amendements EUR-Lex (versions consolidées 02023R0915-*) via GitHub Actions.',
    },
    {
      title: 'Export Excel réel (.xlsx)',
      desc: "L'export Excel produit un vrai fichier .xlsx, plus un export CSV compatible Excel.",
    },
    {
      title: 'Recherche affinée',
      desc: "Mode « contient » ou « mots présents », filtres par catégorie avec compteurs, et raccourci Ctrl+K.",
    },
    {
      title: 'Accessibilité renforcée',
      desc: 'Contraste AA, focus visibles, ARIA sur les accordéons et réduction des animations si demandé.',
    },
  ],

  statLimits: 'limites',
  statCategories: 'catégories',
  statAmendments: 'amendements',
  statConsolidation: 'consolidation',

  searchPlaceholder: 'Rechercher un contaminant, un produit ou un code…',
  searchShortcut: 'Recherche',
  clearSearch: 'Effacer la recherche',
  searchModeLabel: 'Mode de recherche',
  modeContains: 'Contient',
  modeExact: 'Mots présents',

  allCategories: 'Toutes',
  filters: 'Filtres',
  selectionLabel: 'Sélection :',
  selectFiltered: 'Sélectionner les résultats',
  selectAll: 'Tout sélectionner',
  deselectAll: 'Tout désélectionner',
  rowsSelected: 'ligne(s) sélectionnée(s)',

  export: 'Exporter',
  exportSelected: 'Exporter la sélection',
  exportCSV: 'Télécharger en CSV',
  exportExcel: 'Télécharger en Excel (.xlsx)',
  exportDone: 'Export terminé',
  exportEmpty: 'Aucun résultat à exporter',

  expandAll: 'Tout développer',
  collapseAll: 'Tout réduire',
  showingResults: 'résultats',
  resultsFor: 'pour',
  resultsWord: 'résultat(s)',
  noResults: 'Aucun résultat',
  noResultsDesc: 'Aucune limite ne correspond à votre recherche.',
  resetFilters: 'Réinitialiser les filtres',
  retry: 'Réessayer',
  loading: 'Chargement des données…',

  limitLabel: 'Limite réglementaire',
  copyLimit: 'Copier la limite',
  copied: 'Copié dans le presse-papiers',
  copyFail: 'Impossible de copier',

  helpTitle: "Guide d'utilisation",
  helpIntro:
    'Cette application permet de rechercher les limites maximales de contaminants dans les denrées alimentaires selon le Règlement (UE) 2023/915.',
  helpItems: [
    {
      title: 'Recherche',
      desc: 'Tapez un contaminant (ex. Aflatoxine), un produit (ex. Arachides) ou un code (ex. 1.1.1). Utilisez Ctrl+K pour un focus instantané.',
    },
    {
      title: 'Filtres par catégorie',
      desc: 'Cliquez sur une pastille pour filtrer. Cliquez à nouveau pour revenir à toutes les catégories.',
    },
    {
      title: 'Groupes dépliables',
      desc: "Cliquez sur un en-tête pour déplier ou replier les limites d'une sous-catégorie.",
    },
    {
      title: 'Sélection & export',
      desc: 'Sélectionnez des lignes, puis exportez en CSV ou en Excel (.xlsx).',
    },
    {
      title: 'Thème et langue',
      desc: 'Basculez entre clair et sombre, et entre français et anglais.',
    },
    {
      title: 'Veille réglementaire',
      desc: 'Les données sont vérifiées chaque lundi via GitHub Actions. Tout nouvel amendement déclenche une Issue GitHub.',
    },
  ],
  close: 'Fermer',

  backToTop: 'Revenir en haut',
  footerOfficial: 'Données officielles',
  footerRegulation: 'Règlement (UE) 2023/915',
  footerSource: 'EUR-Lex, base officielle du droit européen',
  footerAuto: 'Vérification automatique chaque lundi',
  footerRuns: 'Voir les exécutions',
};

const en: Dict = {
  skipToContent: 'Skip to content',
  brandTitle: 'Food Contaminant Limits',
  brandSubtitle: 'Regulation (EU) 2023/915',
  version: 'v2.0',
  newBadge: 'New',
  help: 'Help',
  helpAria: 'Open the user guide',
  changeTheme: 'Toggle theme',
  changeLang: 'Change language',
  checkUpdates: 'Check for updates',

  statusUpToDate: 'Data up to date',
  statusPending: 'Check pending',
  statusDataUpdated: 'Data',
  statusConsolidated: 'Consolidated on',
  statusChecked: 'Checked on',
  statusAmendments: 'amendments included',
  statusConsolidationRef: 'Consolidated version',
  viewWhatsNew: "See what's new",

  whatsNewTitle: 'What changed',
  whatsNewIntro:
    'The app has been rebuilt and the regulatory watch strengthened. Here are the highlights.',
  whatsNewVersion: 'Version',
  whatsNewDate: 'Published',
  whatsNewItems: [
    {
      title: 'Redesigned interface',
      desc: 'New design system, light/dark theme, smooth motion and full keyboard navigation.',
    },
    {
      title: 'Update indicator',
      desc: "A banner now shows the live data status: consolidation date, last check and included amendments.",
    },
    {
      title: 'Automatic regulatory watch',
      desc: 'Weekly detection of EUR-Lex amendments (consolidated versions 02023R0915-*) via GitHub Actions.',
    },
    {
      title: 'Real Excel export (.xlsx)',
      desc: 'Excel export now produces a true .xlsx file, plus an Excel-friendly CSV export.',
    },
    {
      title: 'Refined search',
      desc: '“Contains” or “all words present” modes, category filters with counters, and a Ctrl+K shortcut.',
    },
    {
      title: 'Stronger accessibility',
      desc: 'AA contrast, visible focus states, ARIA on accordions and reduced motion support.',
    },
  ],

  statLimits: 'limits',
  statCategories: 'categories',
  statAmendments: 'amendments',
  statConsolidation: 'consolidation',

  searchPlaceholder: 'Search a contaminant, product or code…',
  searchShortcut: 'Search',
  clearSearch: 'Clear search',
  searchModeLabel: 'Search mode',
  modeContains: 'Contains',
  modeExact: 'All words',

  allCategories: 'All',
  filters: 'Filters',
  selectionLabel: 'Selection:',
  selectFiltered: 'Select results',
  selectAll: 'Select all',
  deselectAll: 'Deselect all',
  rowsSelected: 'row(s) selected',

  export: 'Export',
  exportSelected: 'Export selection',
  exportCSV: 'Download CSV',
  exportExcel: 'Download Excel (.xlsx)',
  exportDone: 'Export complete',
  exportEmpty: 'Nothing to export',

  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  showingResults: 'results',
  resultsFor: 'for',
  resultsWord: 'result(s)',
  noResults: 'No results',
  noResultsDesc: 'No limit matches your search.',
  resetFilters: 'Reset filters',
  retry: 'Retry',
  loading: 'Loading data…',

  limitLabel: 'Regulatory limit',
  copyLimit: 'Copy limit',
  copied: 'Copied to clipboard',
  copyFail: 'Could not copy',

  helpTitle: 'User guide',
  helpIntro:
    'This application lets you search maximum contaminant limits in foodstuffs according to Regulation (EU) 2023/915.',
  helpItems: [
    {
      title: 'Search',
      desc: 'Type a contaminant (e.g. Aflatoxin), a product (e.g. Peanuts) or a code (e.g. 1.1.1). Press Ctrl+K to focus instantly.',
    },
    {
      title: 'Category filters',
      desc: 'Click a pill to filter. Click it again to go back to all categories.',
    },
    {
      title: 'Collapsible groups',
      desc: 'Click a header to expand or collapse the limits of a subcategory.',
    },
    {
      title: 'Selection & export',
      desc: 'Select rows, then export to CSV or Excel (.xlsx).',
    },
    {
      title: 'Theme and language',
      desc: 'Switch between light and dark, and between French and English.',
    },
    {
      title: 'Regulatory watch',
      desc: 'Data is checked every Monday via GitHub Actions. Any new amendment triggers a GitHub Issue.',
    },
  ],
  close: 'Close',

  backToTop: 'Back to top',
  footerOfficial: 'Official data',
  footerRegulation: 'Regulation (EU) 2023/915',
  footerSource: 'EUR-Lex, official EU law database',
  footerAuto: 'Automatic check every Monday',
  footerRuns: 'View runs',
};

export const dictionaries: Record<Lang, Dict> = { fr, en };

export const getInitialLang = (): Lang => {
  try {
    const stored = localStorage.getItem('lang');
    if (stored === 'fr' || stored === 'en') return stored;
  } catch {
    /* stockage indisponible */
  }
  return 'fr';
};

export const persistLang = (lang: Lang): void => {
  try {
    localStorage.setItem('lang', lang);
  } catch {
    /* stockage indisponible */
  }
};

/** Formatte une date ISO (AAAA-MM-JJ) selon la langue. */
export const formatDate = (iso: string, lang: Lang): string => {
  if (!iso) return '—';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

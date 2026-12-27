import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import * as XLSX from 'xlsx';

import { Header } from './components/Header';
import { UpdateBar } from './components/UpdateBar';
import { Toolbar } from './components/Toolbar';
import { ResultsList, type ResultGroup } from './components/ResultsList';
import { HelpModal, Toast, WhatsNewModal } from './components/Overlays';
import { BackToTop } from './components/BackToTop';

import {
  fetchContaminantLimits,
  getCategories,
  getRegulationInfo,
  getUpdateState,
  type Category,
  type ContaminantLimit,
} from './services/contaminantService';
import {
  dictionaries,
  formatDate,
  getInitialLang,
  persistLang,
  type Dict,
  type Lang,
} from './lib/i18n';
import { getInitialTheme, toggleTheme, type Theme } from './lib/theme';
import type { SearchMode } from './lib/types';

/* ------------------------------------------------------------------ */
/* Export                                                               */
/* ------------------------------------------------------------------ */

const CSV_HEADERS = ['Code', 'Catégorie', 'Sous-catégorie', 'Produit', 'Limite', 'Notes'];

const toRows = (data: ContaminantLimit[]): (string | undefined)[][] =>
  data.map((item) => [
    item.code,
    item.category.fr,
    item.subcategory.fr,
    item.product,
    item.limit,
    item.notes,
  ]);

const fileStamp = () => new Date().toISOString().split('T')[0];

const exportToCSV = (data: ContaminantLimit[]) => {
  const csv = [CSV_HEADERS, ...toRows(data)]
    .map((row) =>
      row.map((cell) => `"${(cell ?? '').replace(/"/g, '""')}"`).join(';'),
    )
    .join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `contaminants_${fileStamp()}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};

const exportToExcel = (data: ContaminantLimit[]) => {
  const ws = XLSX.utils.aoa_to_sheet([CSV_HEADERS, ...toRows(data)]);
  ws['!cols'] = [
    { wch: 10 },
    { wch: 26 },
    { wch: 30 },
    { wch: 46 },
    { wch: 30 },
    { wch: 52 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Limites');
  XLSX.writeFile(wb, `contaminants_${fileStamp()}.xlsx`);
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const getCatId = (code: string) => code.charAt(0);
const getSubId = (code: string) => code.split('.').slice(0, 2).join('.');

type RegulationInfo = ReturnType<typeof getRegulationInfo>;

interface ToastState {
  message: string;
  tone: 'success' | 'info';
}

/* ------------------------------------------------------------------ */
/* Application                                                         */
/* ------------------------------------------------------------------ */

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('contains');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [results, setResults] = useState<ContaminantLimit[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [regulationInfo] = useState<RegulationInfo>(() => getRegulationInfo());
  const [updateState] = useState(() => getUpdateState());

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  const [showHelp, setShowHelp] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t: Dict = dictionaries[lang];

  /* ---------- Chargement ---------- */
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, cats] = await Promise.all([
        fetchContaminantLimits(),
        getCategories(),
      ]);
      setResults(data);
      setCategories(cats);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors du chargement des données.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  /* ---------- Préférences ---------- */
  useEffect(() => {
    persistLang(lang);
    document.documentElement.lang = lang;
    document.title = `${t.brandTitle} — ${t.brandSubtitle}`;
  }, [lang, t]);

  /* ---------- Toast ---------- */
  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' = 'success') => {
      setToast({ message, tone });
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(null), 2800);
    },
    [],
  );

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  /* ---------- Raccourcis clavier ---------- */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (
        (event.key === 'k' || event.key === 'K') &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }

      if (event.key === '/' && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (event.key === 'Escape') {
        if (showHelp || showWhatsNew) return; // géré par la modale
        if (searchTerm) setSearchTerm('');
        else if (typing) (target as HTMLInputElement).blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showHelp, showWhatsNew, searchTerm]);

  /* ---------- Filtrage ---------- */
  const filteredResults = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return results.filter((item) => {
      const matchesCategory =
        selectedCategory === 'all' || getCatId(item.code) === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      if (searchMode === 'exact') {
        const words = q.split(/\s+/).filter(Boolean);
        const haystack = [
          item.product,
          item.contaminant.fr,
          item.contaminant.en,
          item.category.fr,
          item.subcategory.fr,
          item.code,
        ]
          .join(' ')
          .toLowerCase();
        return words.every((word) => haystack.includes(word));
      }

      return (
        item.product.toLowerCase().includes(q) ||
        item.contaminant.fr.toLowerCase().includes(q) ||
        item.contaminant.en.toLowerCase().includes(q) ||
        item.category.fr.toLowerCase().includes(q) ||
        item.subcategory.fr.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      );
    });
  }, [results, searchTerm, searchMode, selectedCategory]);

  const groupedResults = useMemo<ResultGroup[]>(() => {
    const groups: ResultGroup[] = [];
    const index: Record<string, number> = {};
    for (const item of filteredResults) {
      const subId = getSubId(item.code);
      if (index[subId] === undefined) {
        index[subId] = groups.length;
        groups.push({
          subId,
          subcategory: item.subcategory,
          catId: getCatId(item.code),
          items: [],
        });
      }
      groups[index[subId]].items.push(item);
    }
    return groups;
  }, [filteredResults]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of results) {
      const id = getCatId(item.code);
      counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  }, [results]);

  /* ---------- Groupes dépliables ---------- */
  useEffect(() => {
    if (!searchTerm) return;
    const next: Record<string, boolean> = {};
    for (const group of groupedResults) next[group.subId] = true;
    setExpandedGroups(next);
  }, [searchTerm, groupedResults]);

  const toggleGroup = (subId: string) =>
    setExpandedGroups((prev) => ({ ...prev, [subId]: prev[subId] !== true }));

  const setAllGroups = (open: boolean) => {
    const next: Record<string, boolean> = {};
    for (const group of groupedResults) next[group.subId] = open;
    setExpandedGroups(next);
  };

  /* ---------- Sélection ---------- */
  const toggleRow = (id: string) =>
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleExport = (format: 'csv' | 'excel') => {
    const data =
      selectedRows.size > 0
        ? filteredResults.filter((row) => selectedRows.has(row.id))
        : filteredResults;
    if (data.length === 0) {
      showToast(t.exportEmpty, 'info');
      return;
    }
    if (format === 'csv') exportToCSV(data);
    else exportToExcel(data);
    showToast(`${t.exportDone} — ${data.length} ${t.resultsWord}`);
  };

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${t.copied} : ${value}`);
    } catch {
      showToast(t.copyFail, 'info');
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
  };

  /* ---------- Rendu ---------- */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header
        t={t}
        lang={lang}
        theme={theme}
        onToggleLang={() => setLang(lang === 'fr' ? 'en' : 'fr')}
        onToggleTheme={() => setTheme((current) => toggleTheme(current))}
        onOpenHelp={() => setShowHelp(true)}
        onOpenWhatsNew={() => setShowWhatsNew(true)}
      />

      <main
        id="contenu"
        className="layout"
        style={{
          flex: '1 0 auto',
          paddingTop: 'var(--space-6)',
          paddingBottom: 'var(--space-8)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
        }}
      >
        {/* Indicateur de mise à jour */}
        <UpdateBar
          t={t}
          lang={lang}
          updateState={updateState}
          onOpenWhatsNew={() => setShowWhatsNew(true)}
        />

        {error && (
          <div
            role="alert"
            className="status-bar status-bar--pending"
            style={{ borderLeftColor: 'var(--danger)' }}
          >
            <div className="status-bar__text">
              <strong style={{ color: 'var(--danger)' }}>{error}</strong>
            </div>
            <div className="status-bar__actions">
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => void loadData()}
              >
                {t.retry}
              </button>
            </div>
          </div>
        )}

        {/* Statistiques + recherche */}
        <div className="animate-rise" style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <div className="stats">
            <span className="stat">
              <span className="stat__value">{results.length}</span>
              {t.statLimits}
            </span>
            <span className="stat">
              <span className="stat__value">{categories.length}</span>
              {t.statCategories}
            </span>
            <span className="stat">
              <span className="stat__value">{updateState.amendmentCount}</span>
              {t.statAmendments}
            </span>
            <span className="stat">
              <span className="stat__value">
                {formatDate(updateState.consolidationDate, lang)}
              </span>
              {t.statConsolidation}
            </span>
          </div>

          <Toolbar
            t={t}
            searchRef={searchRef}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchMode={searchMode}
            onSearchModeChange={setSearchMode}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            categoryCounts={categoryCounts}
            totalCount={results.length}
            filteredCount={filteredResults.length}
            selectionCount={selectedRows.size}
            showFilters={showFilters}
            onToggleFilters={() => setShowFilters((open) => !open)}
            onSelectFiltered={() =>
              setSelectedRows(new Set(filteredResults.map((row) => row.id)))
            }
            onSelectAll={() => setSelectedRows(new Set(results.map((row) => row.id)))}
            onDeselectAll={() => setSelectedRows(new Set())}
            onExport={handleExport}
          />
        </div>

        {/* Barre de résultats */}
        <div className="results-toolbar">
          <p aria-live="polite" style={{ margin: 0 }}>
            <strong style={{ color: 'var(--text-primary)' }}>
              {filteredResults.length}
            </strong>{' '}
            {t.showingResults}
            {searchTerm && (
              <>
                {' '}
                {t.resultsFor}{' '}
                <em style={{ color: 'var(--text-primary)' }}>« {searchTerm} »</em>
              </>
            )}
          </p>

          {!loading && groupedResults.length > 0 && (
            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <button
                type="button"
                className="link-btn"
                onClick={() => setAllGroups(true)}
              >
                <ChevronDown size={13} aria-hidden="true" />
                {t.expandAll}
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => setAllGroups(false)}
              >
                <ChevronUp size={13} aria-hidden="true" />
                {t.collapseAll}
              </button>
            </div>
          )}
        </div>

        <ResultsList
          t={t}
          lang={lang}
          groups={groupedResults}
          expanded={expandedGroups}
          loading={loading}
          selectedRows={selectedRows}
          onToggleGroup={toggleGroup}
          onToggleRow={toggleRow}
          onCopy={(value) => void handleCopy(value)}
          onResetFilters={resetFilters}
        />
      </main>

      <footer className="site-footer">
        <div className="layout site-footer__inner">
          <p style={{ margin: 0 }}>
            {t.footerOfficial} :{' '}
            <a
              href="https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32023R0915"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.footerRegulation}
            </a>{' '}
            — {t.footerSource}
          </p>
          <p style={{ margin: 0 }}>
            {t.footerAuto} ·{' '}
            <a
              href="https://github.com/Visitune/eu-food-contaminant-limits-search/actions"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.footerRuns}
            </a>
          </p>
        </div>
      </footer>

      <BackToTop t={t} />

      <AnimatePresence>
        {showHelp && <HelpModal t={t} onClose={() => setShowHelp(false)} />}
        {showWhatsNew && (
          <WhatsNewModal
            t={t}
            version={`${t.version} — ${regulationInfo.lastUpdated}`}
            publishedOn={formatDate(regulationInfo.lastUpdated, lang)}
            onClose={() => setShowWhatsNew(false)}
          />
        )}
      </AnimatePresence>

      <Toast
        open={toast !== null}
        message={toast?.message ?? ''}
        tone={toast?.tone ?? 'success'}
      />
    </div>
  );
}

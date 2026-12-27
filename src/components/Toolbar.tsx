import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Category } from '../services/contaminantService';
import type { Dict } from '../lib/i18n';
import type { SearchMode } from '../lib/types';

interface ToolbarProps {
  t: Dict;
  searchRef: RefObject<HTMLInputElement | null>;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  searchMode: SearchMode;
  onSearchModeChange: (mode: SearchMode) => void;
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  categoryCounts: Record<string, number>;
  totalCount: number;
  filteredCount: number;
  selectionCount: number;
  showFilters: boolean;
  onToggleFilters: () => void;
  onSelectFiltered: () => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onExport: (format: 'csv' | 'excel') => void;
}

const isMacPlatform = (): boolean =>
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

export function Toolbar({
  t,
  searchRef,
  searchTerm,
  onSearchChange,
  searchMode,
  onSearchModeChange,
  categories,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  totalCount,
  filteredCount,
  selectionCount,
  showFilters,
  onToggleFilters,
  onSelectFiltered,
  onSelectAll,
  onDeselectAll,
  onExport,
}: ToolbarProps) {
  const [showExport, setShowExport] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowExport(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const runExport = (format: 'csv' | 'excel') => {
    onExport(format);
    setShowExport(false);
  };

  return (
    <section className="card" aria-label={t.searchShortcut}>
      <div className="controls">
        {/* Recherche */}
        <div className="search">
          <Search size={18} className="search__icon" aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            className="search__input"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchShortcut}
            autoComplete="off"
            spellCheck={false}
          />
          <div className="search__trail">
            {searchTerm && (
              <button
                type="button"
                className="search__clear"
                onClick={() => onSearchChange('')}
                aria-label={t.clearSearch}
                title={t.clearSearch}
              >
                <X size={14} />
              </button>
            )}
            <span className="kbd" aria-hidden="true">
              {isMacPlatform() ? '⌘ K' : 'Ctrl K'}
            </span>
          </div>
        </div>

        {/* Mode + catégories + actions */}
        <div className="controls-row">
          <div className="controls-row__group">
            <div
              className="segmented"
              role="group"
              aria-label={t.searchModeLabel}
            >
              <button
                type="button"
                className="segmented__btn"
                aria-pressed={searchMode === 'contains'}
                onClick={() => onSearchModeChange('contains')}
              >
                {t.modeContains}
              </button>
              <button
                type="button"
                className="segmented__btn"
                aria-pressed={searchMode === 'exact'}
                onClick={() => onSearchModeChange('exact')}
              >
                {t.modeExact}
              </button>
            </div>

            <div
              className="chips"
              role="group"
              aria-label={t.allCategories}
            >
              <button
                type="button"
                className="chip"
                aria-pressed={selectedCategory === 'all'}
                onClick={() => onSelectCategory('all')}
              >
                {t.allCategories}
                <span className="chip__count">{totalCount}</span>
              </button>

              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`chip cat-${cat.id}`}
                  aria-pressed={selectedCategory === cat.id}
                  onClick={() =>
                    onSelectCategory(selectedCategory === cat.id ? 'all' : cat.id)
                  }
                >
                  <span className="chip__dot" aria-hidden="true" />
                  {cat.name}
                  <span className="chip__count">
                    {categoryCounts[cat.id] ?? 0}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="controls-row__actions">
            <button
              type="button"
              className={`btn btn--sm${showFilters ? ' btn--soft' : ''}`}
              onClick={onToggleFilters}
              aria-expanded={showFilters}
              aria-controls="selection-bar"
            >
              <Filter size={14} aria-hidden="true" />
              {t.filters}
              {selectionCount > 0 && (
                <span className="chip__count">{selectionCount}</span>
              )}
            </button>

            <div className="dropdown" ref={dropdownRef}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setShowExport((open) => !open)}
                disabled={filteredCount === 0}
                aria-haspopup="menu"
                aria-expanded={showExport}
              >
                <Download size={14} aria-hidden="true" />
                <span>
                  {selectionCount > 0 ? t.exportSelected : t.export}
                </span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  style={{
                    transform: showExport ? 'rotate(180deg)' : 'none',
                    transition: 'transform var(--t-fast)',
                  }}
                />
              </button>

              <AnimatePresence>
                {showExport && (
                  <motion.div
                    className="dropdown__menu"
                    role="menu"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                  >
                    <button
                      type="button"
                      className="dropdown__item"
                      role="menuitem"
                      onClick={() => runExport('csv')}
                    >
                      <FileText size={16} aria-hidden="true" />
                      {t.exportCSV}
                    </button>
                    <button
                      type="button"
                      className="dropdown__item"
                      role="menuitem"
                      onClick={() => runExport('excel')}
                    >
                      <FileSpreadsheet size={16} aria-hidden="true" />
                      {t.exportExcel}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Barre de sélection */}
        {showFilters && (
          <div className="selection-bar" id="selection-bar">
            <span>{t.selectionLabel}</span>
            <button
              type="button"
              className="link-btn"
              onClick={onSelectFiltered}
            >
              {t.selectFiltered} ({filteredCount})
            </button>
            <button type="button" className="link-btn" onClick={onSelectAll}>
              {t.selectAll} ({totalCount})
            </button>
            <button type="button" className="link-btn" onClick={onDeselectAll}>
              {t.deselectAll}
            </button>
            {selectionCount > 0 && (
              <span className="badge badge--brand">
                {selectionCount} {t.rowsSelected}
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

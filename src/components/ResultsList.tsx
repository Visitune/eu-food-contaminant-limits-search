import { CheckCircle, ChevronDown, Circle, Copy, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ContaminantLimit } from '../services/contaminantService';
import type { Dict, Lang } from '../lib/i18n';

export interface ResultGroup {
  subId: string;
  subcategory: { fr: string; en: string };
  catId: string;
  items: ContaminantLimit[];
}

interface ResultsListProps {
  t: Dict;
  lang: Lang;
  groups: ResultGroup[];
  expanded: Record<string, boolean>;
  loading: boolean;
  selectedRows: Set<string>;
  onToggleGroup: (subId: string) => void;
  onToggleRow: (id: string) => void;
  onCopy: (value: string) => void;
  onResetFilters: () => void;
}

function SkeletonList() {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-3">
      <span className="sr-only">Chargement…</span>
      {[0, 1, 2].map((index) => (
        <div key={index} className="group" style={{ padding: 16 }}>
          <div className="skeleton" style={{ height: 24, width: '45%' }} />
          <div
            className="skeleton"
            style={{ height: 16, width: '85%', marginTop: 16 }}
          />
          <div
            className="skeleton"
            style={{ height: 16, width: '70%', marginTop: 10 }}
          />
        </div>
      ))}
    </div>
  );
}

export function ResultsList({
  t,
  lang,
  groups,
  expanded,
  loading,
  selectedRows,
  onToggleGroup,
  onToggleRow,
  onCopy,
  onResetFilters,
}: ResultsListProps) {
  if (loading) return <SkeletonList />;

  if (groups.length === 0) {
    return (
      <div className="empty card" role="status">
        <Search size={44} strokeWidth={1.5} aria-hidden="true" />
        <p
          style={{
            fontSize: 'var(--text-lg)',
            fontWeight: 650,
            color: 'var(--text-primary)',
          }}
        >
          {t.noResults}
        </p>
        <p style={{ fontSize: 'var(--text-sm)' }}>{t.noResultsDesc}</p>
        <button type="button" className="btn btn--soft btn--sm" onClick={onResetFilters}>
          {t.resetFilters}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const isOpen = expanded[group.subId] === true;
        const subName = lang === 'fr' ? group.subcategory.fr : group.subcategory.en;
        const panelId = `panel-${group.subId.replace(/\./g, '-')}`;

        return (
          <article key={group.subId} className={`group cat-${group.catId}`}>
            <h2 className="group__heading">
              <button
                type="button"
                className="group__header"
                onClick={() => onToggleGroup(group.subId)}
                aria-expanded={isOpen}
                aria-controls={panelId}
              >
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    minWidth: 0,
                  }}
                >
                  <span className="group__id">{group.subId}</span>
                  <span className="group__title">{subName}</span>
                  <span
                    className="badge badge--neutral"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {group.items.length}
                  </span>
                </span>
                <ChevronDown
                  size={18}
                  className={`group__chevron${isOpen ? ' group__chevron--open' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </h2>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  style={{ overflow: 'hidden' }}
                >
                  {group.items.map((item) => {
                    const isSelected = selectedRows.has(item.id);
                    return (
                      <div
                        key={item.id}
                        role="checkbox"
                        aria-checked={isSelected}
                        aria-label={`${item.product} — ${item.limit}`}
                        tabIndex={0}
                        className="row"
                        onClick={() => onToggleRow(item.id)}
                        onKeyDown={(event) => {
                          if (event.key === ' ' || event.key === 'Enter') {
                            event.preventDefault();
                            onToggleRow(item.id);
                          }
                        }}
                      >
                        <span className="row__check" aria-hidden="true">
                          {isSelected ? (
                            <CheckCircle size={20} />
                          ) : (
                            <Circle size={20} />
                          )}
                        </span>

                        <span className="row__body">
                          <span className="row__product">{item.product}</span>
                          {item.notes && (
                            <span className="row__notes">{item.notes}</span>
                          )}
                        </span>

                        <span className="row__aside">
                          <span
                            className="row__limit"
                            title={item.limit}
                          >
                            {item.limit}
                          </span>
                          <span className="row__code">{item.code}</span>
                          <button
                            type="button"
                            className="icon-btn row__copy"
                            style={{ width: 32, height: 32 }}
                            aria-label={`${t.copyLimit} : ${item.limit}`}
                            title={t.copyLimit}
                            onClick={(event) => {
                              event.stopPropagation();
                              onCopy(item.limit);
                            }}
                          >
                            <Copy size={15} />
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        );
      })}
    </div>
  );
}

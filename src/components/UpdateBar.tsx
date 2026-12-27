import { History, Sparkles } from 'lucide-react';
import { formatDate, type Dict, type Lang } from '../lib/i18n';
import type { UpdateState } from '../services/contaminantService';

/** Au-delà de ce délai sans exécution, la veille est signalée « en attente ». */
const STALE_DAYS = 9;

const daysSince = (iso: string): number | null => {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  const diff = Date.now() - date.getTime();
  return Math.floor(diff / 86_400_000);
};

interface UpdateBarProps {
  t: Dict;
  lang: Lang;
  updateState: UpdateState;
  onOpenWhatsNew: () => void;
}

/**
 * Indicateur de mise à jour : affiche l'état réel des données
 * (consolidation, dernière vérification automatique, amendements intégrés).
 */
export function UpdateBar({
  t,
  lang,
  updateState,
  onOpenWhatsNew,
}: UpdateBarProps) {
  const age = daysSince(updateState.lastChecked);
  const pending = age === null || age > STALE_DAYS;

  return (
    <section
      className={`status-bar${pending ? ' status-bar--pending' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={pending ? t.statusPending : t.statusUpToDate}
    >
      <span
        className={`status-dot${pending ? ' status-dot--pending' : ''}`}
        aria-hidden="true"
      />

      <div className="status-bar__text">
        <strong>{pending ? t.statusPending : t.statusUpToDate}</strong>

        <span>
          {t.statusConsolidated}{' '}
          <strong>{formatDate(updateState.consolidationDate, lang)}</strong>
        </span>

        <span aria-hidden="true">·</span>

        <span>
          {t.statusChecked}{' '}
          <strong>{formatDate(updateState.lastChecked, lang)}</strong>
        </span>

        <span aria-hidden="true">·</span>

        <span>
          <strong>{updateState.amendmentCount}</strong> {t.statusAmendments}
        </span>

        {updateState.consolidationCelex && (
          <>
            <span aria-hidden="true">·</span>
            <span className="badge badge--neutral">
              {updateState.consolidationCelex}
            </span>
          </>
        )}
      </div>

      <div className="status-bar__actions">
        <span className="badge badge--accent">
          <Sparkles size={12} aria-hidden="true" />
          {t.version}
        </span>
        <button
          type="button"
          className="btn btn--soft btn--sm"
          onClick={onOpenWhatsNew}
        >
          <History size={14} aria-hidden="true" />
          {t.viewWhatsNew}
        </button>
      </div>
    </section>
  );
}

import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle,
  ChevronDown,
  Download,
  FileSpreadsheet,
  GitBranch,
  History,
  Keyboard,
  Palette,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { Dict } from '../lib/i18n';

/* ------------------------------------------------------------------ */
/* Modale générique (focus géré, Échap, restauration du focus)         */
/* ------------------------------------------------------------------ */

interface ModalProps {
  title: string;
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

function Modal({ title, labelledBy, onClose, children, footer }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
    >
      <motion.div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal__header">
          <h2 id={labelledBy} style={{ fontSize: 'var(--text-lg)' }}>
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal__body">{children}</div>

        {footer && <div className="modal__footer">{footer}</div>}
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Aide                                                                */
/* ------------------------------------------------------------------ */

const HELP_ICONS = [
  Search,
  SlidersHorizontal,
  ChevronDown,
  Download,
  Palette,
  RefreshCw,
];

export function HelpModal({ t, onClose }: { t: Dict; onClose: () => void }) {
  return (
    <Modal
      title={t.helpTitle}
      labelledBy="help-title"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn btn--primary"
          style={{ width: '100%' }}
          onClick={onClose}
        >
          {t.close}
        </button>
      }
    >
      <p
        style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--text-secondary)',
          lineHeight: 1.65,
          marginBottom: 'var(--space-4)',
        }}
      >
        {t.helpIntro}
      </p>

      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        {t.helpItems.map((item, index) => {
          const Icon = HELP_ICONS[index % HELP_ICONS.length];
          return (
            <div className="feature" key={item.title}>
              <span className="feature__icon" aria-hidden="true">
                <Icon size={17} />
              </span>
              <span>
                <span className="feature__title">{item.title}</span>
                <span className="feature__desc">{item.desc}</span>
              </span>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Nouveautés — indicateur que l'amélioration a été faite               */
/* ------------------------------------------------------------------ */

const NEW_ICONS = [
  Palette,
  History,
  GitBranch,
  FileSpreadsheet,
  Keyboard,
  ShieldCheck,
];

interface WhatsNewModalProps {
  t: Dict;
  version: string;
  publishedOn: string;
  onClose: () => void;
}

export function WhatsNewModal({
  t,
  version,
  publishedOn,
  onClose,
}: WhatsNewModalProps) {
  return (
    <Modal
      title={t.whatsNewTitle}
      labelledBy="whatsnew-title"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn btn--primary"
          style={{ width: '100%' }}
          onClick={onClose}
        >
          {t.close}
        </button>
      }
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          marginBottom: 'var(--space-3)',
        }}
      >
        <span className="badge badge--accent">{version}</span>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
          {t.whatsNewDate} {publishedOn}
        </span>
      </div>

      <p
        style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--text-secondary)',
          lineHeight: 1.65,
          marginBottom: 'var(--space-4)',
        }}
      >
        {t.whatsNewIntro}
      </p>

      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        {t.whatsNewItems.map((item, index) => {
          const Icon = NEW_ICONS[index % NEW_ICONS.length];
          return (
            <div className="feature" key={item.title}>
              <span className="feature__icon" aria-hidden="true">
                <Icon size={17} />
              </span>
              <span>
                <span className="feature__title">{item.title}</span>
                <span className="feature__desc">{item.desc}</span>
              </span>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Toast                                                               */
/* ------------------------------------------------------------------ */

interface ToastProps {
  /** Contrôle la visibilité : le composant reste monté pour réanimer l'entrée. */
  open: boolean;
  message: string;
  tone?: 'success' | 'info';
}

export function Toast({ open, message, tone = 'success' }: ToastProps) {
  return (
    <motion.div
      className={`toast${tone === 'info' ? ' toast--info' : ''}`}
      role="status"
      aria-live="polite"
      aria-hidden={!open}
      initial={false}
      animate={{ opacity: open ? 1 : 0, y: open ? 0 : 16 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: open ? 'auto' : 'none' }}
    >
      <span className="toast__icon" aria-hidden="true">
        <CheckCircle size={18} />
      </span>
      {message}
    </motion.div>
  );
}

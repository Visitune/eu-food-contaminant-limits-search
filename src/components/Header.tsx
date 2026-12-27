import {
  ExternalLink,
  HelpCircle,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { Dict, Lang } from '../lib/i18n';
import type { Theme } from '../lib/theme';

const CHECKS_URL =
  'https://github.com/Visitune/eu-food-contaminant-limits-search/actions/workflows/check-regulation-updates.yml';

interface HeaderProps {
  t: Dict;
  lang: Lang;
  theme: Theme;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onOpenWhatsNew: () => void;
}

export function Header({
  t,
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onOpenHelp,
  onOpenWhatsNew,
}: HeaderProps) {
  return (
    <header className="site-header">
      <a className="skip-link" href="#contenu">
        {t.skipToContent}
      </a>

      <div className="layout site-header__inner">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <ShieldCheck size={22} strokeWidth={2.2} />
          </span>
          <div className="brand__text">
            <div className="brand__title" title={t.brandTitle}>
              {t.brandTitle}
              <span className="badge badge--brand" style={{ marginLeft: 8 }}>
                {t.version}
              </span>
            </div>
            <div className="brand__subtitle">{t.brandSubtitle}</div>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn--soft btn--sm"
            onClick={onOpenWhatsNew}
            title={t.viewWhatsNew}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>{t.newBadge}</span>
          </button>

          <a
            className="icon-btn"
            href={CHECKS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.checkUpdates}
            title={t.checkUpdates}
          >
            <ExternalLink size={18} />
          </a>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={t.changeTheme}
            title={t.changeTheme}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleLang}
            aria-label={`${t.changeLang} (${lang.toUpperCase()})`}
            title={`${t.changeLang} — ${lang.toUpperCase()}`}
            style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em' }}
          >
            <span aria-hidden="true">{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenHelp}
            aria-label={t.helpAria}
            title={t.help}
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}

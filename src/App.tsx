import { useEffect, useState } from 'react';
import { ExternalLink, Moon, ShieldCheck, Sun } from 'lucide-react';
import { AllRules } from './components/AllRules';
import { Changes, upcomingCount } from './components/Changes';
import { Help } from './components/Help';
import { ProductSearch } from './components/ProductSearch';
import { FormChoice } from './components/FormChoice';
import { ProductView } from './components/ProductView';
import { FOODS } from './data/foods';
import { CELEX, DATA_DATE, LAST_CHECKED, officialUrl, OUTDATED } from './lib/data';
import { dictionaries, formatDate, type Lang } from './lib/i18n';
import { getInitialTheme, toggleTheme } from './lib/theme';

const getInitialLang = (): Lang => {
  try { return localStorage.getItem('lang') === 'en' ? 'en' : 'fr'; } catch { return 'fr'; }
};

/** Adresses partageables : #/ , #/p/<produit>/<forme> , #/reglement/<recherche> */
const parseHash = () => {
  const [, view = '', a = '', b = ''] = window.location.hash.split('/');
  let arg = a;
  try { arg = decodeURIComponent(a); } catch { /* adresse mal encodée */ }
  return { view, arg, form: b === '' ? null : Number(b) || 0 };
};
const go = (path: string) => { window.location.hash = path; };

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [theme, setTheme] = useState(getInitialTheme);
  const [route, setRoute] = useState(parseHash);
  const t = dictionaries[lang];

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    try { localStorage.setItem('lang', lang); } catch { /* stockage indisponible */ }
    document.documentElement.lang = lang;
    document.title = `${t.title} — ${t.subtitle}`;
  }, [lang, t]);

  useEffect(() => { window.scrollTo(0, 0); }, [route.view, route.view === 'p' ? route.arg : '']);

  const food = route.view === 'p' ? FOODS.find((f) => f.id === route.arg) : undefined;
  const rules = route.view === 'reglement';
  const upcoming = route.view === 'changements';
  const count = upcomingCount();
  const help = route.view === 'aide';

  return (
    <div className="app">
      <header className="top">
        <a className="brand" href="#/">
          <ShieldCheck size={26} aria-hidden="true" />
          <span><strong>{t.title}</strong><small>{t.subtitle}</small></span>
        </a>
        <nav>
          <a href="#/" aria-current={!rules && !upcoming && !help ? 'page' : undefined}>{t.byProduct}</a>
          <a href="#/reglement" aria-current={rules ? 'page' : undefined}>{t.allRules}</a>
          <a href="#/changements" aria-current={upcoming ? 'page' : undefined}>
            {t.changesNav}{count > 0 && <span className="badge">{count}</span>}
          </a>
          <a href="#/aide" aria-current={help ? 'page' : undefined}>{t.help}</a>
        </nav>
        <span className="spacer" />
        <button type="button" className="btn" onClick={() => setTheme((c) => toggleTheme(c))} aria-label={t.theme} title={t.theme}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button type="button" className="btn" onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}>{t.lang}</button>
      </header>

      <main>
        {OUTDATED && <p className="notice notice--warn">{t.outdated}</p>}
        {help ? (
          <Help lang={lang} />
        ) : upcoming ? (
          <Changes t={t} lang={lang} />
        ) : rules ? (
          <AllRules t={t} lang={lang} query={route.arg}
            onQuery={(q) => { history.replaceState(null, '', `#/reglement/${encodeURIComponent(q)}`); setRoute(parseHash()); }} />
        ) : food && route.form === null && food.forms.length > 1 ? (
          <FormChoice food={food} t={t} lang={lang} onForm={(i) => go(`/p/${food.id}/${i}`)} onBack={() => go('/')} />
        ) : food ? (
          <ProductView key={food.id} food={food} formIndex={route.form ?? 0} t={t} lang={lang}
            onForm={(i) => go(`/p/${food.id}/${i}`)} onBack={() => go('/')} />
        ) : (
          <ProductSearch t={t} lang={lang} onPick={(id) => go(`/p/${id}`)} onSearchAll={(q) => go(`/reglement/${encodeURIComponent(q)}`)} />
        )}
      </main>

      <footer>
        <span>{t.dataAs} <strong>{formatDate(DATA_DATE, lang)}</strong> ({CELEX}) · {t.checked} {formatDate(LAST_CHECKED, lang)}</span>
        <a href={officialUrl(lang)} target="_blank" rel="noopener noreferrer">{t.source} <ExternalLink size={13} aria-hidden="true" /></a>
      </footer>
    </div>
  );
}

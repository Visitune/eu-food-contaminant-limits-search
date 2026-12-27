export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

/** Le thème est posé par un script inline dans index.html (anti-FOUC). */
export const getInitialTheme = (): Theme => {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';
};

export const applyTheme = (theme: Theme): void => {
  document.documentElement.setAttribute('data-theme', theme);
};

export const toggleTheme = (current: Theme): Theme => {
  const next: Theme = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* stockage indisponible */
  }
  return next;
};

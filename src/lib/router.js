import { useSyncExternalStore } from 'react';

const subscribe = (f) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const getHash = () => window.location.hash;

/** Возвращает путь вида '/learn/3' (маршрутизация по #hash — работает на GitHub Pages без настройки сервера). */
export function usePath() {
  const h = useSyncExternalStore(subscribe, getHash);
  const p = h.replace(/^#/, '') || '/';
  return p.startsWith('/') ? p : '/' + p;
}

export function go(path, replace = false) {
  if (replace) window.location.replace('#' + path);
  else window.location.hash = path;
}

export function back(fallback = '/') {
  if (window.history.length > 1) window.history.back();
  else go(fallback, true);
}

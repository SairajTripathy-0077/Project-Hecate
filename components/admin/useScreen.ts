import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import type { View } from './editor';

// Which screen is open is kept in the address, like #session/healing, so the Back button of a phone works.
const VIEWS: View[] = ['home', 'bookings', 'sessions', 'page', 'photos', 'contact', 'password', 'section', 'session'];
const listen = (tell: () => void) => { addEventListener('hashchange', tell); return () => removeEventListener('hashchange', tell); };

export function useScreen() {
  const hash = useSyncExternalStore(listen, () => location.hash, () => '');
  const [name = '', ...rest] = hash.slice(1).split('/');
  const view: View = VIEWS.includes(name as View) ? (name as View) : 'home';
  const see = rest.at(-1) === 'preview';
  const id = (see ? rest.slice(0, -1) : rest)[0] ?? '';

  // the screens opened so far, to know where "back" leads
  const trail = useRef<string[]>([]);
  useEffect(() => {
    const t = trail.current;
    if (t.at(-2) === hash) t.pop();
    else if (t.at(-1) !== hash) t.push(hash);
  }, [hash]);

  const go = useCallback((view: View, id = '') => { location.hash = id ? `${view}/${id}` : view; }, []);
  const back = useCallback(() => {
    if (trail.current.length > 1) history.back();
    else go(name === 'section' ? 'page' : name === 'session' ? 'sessions' : 'home');
  }, [go, name]);
  const openPreview = useCallback(() => { location.hash = `${view}/${id ? id + '/' : ''}preview`; }, [view, id]);
  return { view, id, see, go, back, openPreview };
}

/** True when the window matches a CSS media query. False while the page is drawn on the server. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore((tell) => { const m = matchMedia(query); m.addEventListener('change', tell); return () => m.removeEventListener('change', tell); }, () => matchMedia(query).matches, () => false);
}

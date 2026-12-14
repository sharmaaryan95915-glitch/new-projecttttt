import { useEffect, useState } from 'react';

export const ROUTES = ['home', 'internships', 'schedule', 'application', 'training', 'documents', 'joining', 'admin'] as const;
export type Route = (typeof ROUTES)[number];

export const NAV_ITEMS: { route: Route; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'internships', label: 'Internships' },
  { route: 'schedule', label: 'Schedule Interview' },
  { route: 'application', label: 'My Application' },
  { route: 'training', label: 'Training' },
  { route: 'documents', label: 'Documents' },
  { route: 'joining', label: 'Joining' },
];

function parse(hash: string): Route {
  const key = hash.replace(/^#\/?/, '').split(/[?/]/)[0];
  return (ROUTES as readonly string[]).includes(key) ? (key as Route) : 'home';
}

export function hrefFor(route: Route) {
  return route === 'home' ? '#home' : `#${route}`;
}

export function navigate(route: Route) {
  const target = hrefFor(route);
  if (window.location.hash !== target) window.location.hash = target;
  else window.scrollTo({ top: 0 });
}

/** Minimal hash router — no dependency, works on any static host. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

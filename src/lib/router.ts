import { useEffect, useState } from 'react';
import seo from '../../shared/seo.json';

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

/** Search-friendly page URLs (pre-rendered at build time) → the page they open. */
const PATH_ROUTES: Record<string, Route> = Object.fromEntries(seo.pages.map((p) => [p.path, p.route as Route]));

function routeFromPath(pathname: string): Route {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return PATH_ROUTES[path] ?? 'home';
}

function parse(hash: string, pathname = window.location.pathname): Route {
  const key = hash.replace(/^#\/?/, '').split(/[?/]/)[0];
  return (ROUTES as readonly string[]).includes(key) ? (key as Route) : routeFromPath(pathname);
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

/** Per-page <title>, description and canonical URL (Google renders the app, so these count). */
export function useSeo(route: Route) {
  useEffect(() => {
    const page = seo.pages.find((p) => p.route === route);
    document.title = page?.title ?? `${ROUTE_TITLES[route] ?? 'Pay&Serve'} · Pay&Serve Careers`;
    const set = (selector: string, attr: string, value: string) => document.querySelector(selector)?.setAttribute(attr, value);
    const description = page?.description ?? seo.pages[0].description;
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', document.title);
    set('meta[property="og:description"]', 'content', description);
    if (page) {
      set('link[rel="canonical"]', 'href', seo.siteUrl + page.path);
      set('meta[property="og:url"]', 'content', seo.siteUrl + page.path);
    }
    // Private stages should never appear in search results.
    set('meta[name="robots"]', 'content', page ? 'index, follow, max-image-preview:large' : 'noindex, nofollow');
  }, [route]);
}

const ROUTE_TITLES: Partial<Record<Route, string>> = {
  training: 'Training',
  documents: 'Documents',
  joining: 'Joining',
  admin: 'Recruitment Admin',
};

'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { canadaListings, usListings, japanListings, listings } from '@/src/editorial/catalog';
import { currentListings, rankedOpenings } from '@/src/editorial/engine';
import { countries, audiences, rankCountries, type Audience } from '@/src/utils/countryNavigation';
import { demoOpenings } from '@/src/utils/countryNavigation.fixture';

const key = 'worldlane-audience';
function isAudience(value: string | null): value is Audience {
  return audiences.some((mode) => mode === value);
}

function remember(mode: Audience) {
  try {
    localStorage.setItem(key, mode);
  } catch {
    /* The URL still works without storage. */
  }
}

export function useAudience(preview: boolean) {
  const pathname = usePathname();
  const regional = /^\/fashion\/?$|^\/articles\/opening-ca-/.test(pathname)
    ? canadaListings
    : /^\/icona-people\/?$|^\/articles\/opening-us-/.test(pathname)
      ? usListings
      : /^\/beauty\/?$|^\/articles\/opening-jp-/.test(pathname)
        ? japanListings
        : null;
  const [mode, setMode] = useState<Audience>('all');
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (preview) return;
    let timer: number;
    function refresh() {
      clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      const future = (regional ? [...listings, ...regional] : listings)
        .flatMap((i) => [i.opens, i.closes, i.reviewed])
        .map((t) => Date.parse(t))
        .filter((t) => t > current);
      if (future.length)
        timer = window.setTimeout(refresh, Math.min(2147483647, Math.min(...future) - current + 1));
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [preview, regional]);
  const active = now === null ? [] : currentListings(listings, countries, now);
  const local = !regional || now === null ? [] : currentListings(regional, countries, now);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    function restore() {
      const url = new URL(location.href);
      const param = url.searchParams.get('mode');
      let saved = null;
      try {
        saved = localStorage.getItem(key);
      } catch {
        /* Storage is optional. */
      }
      const next = isAudience(param) ? param : isAudience(saved) ? saved : 'all';
      setMode(next);
      if (!preview && isAudience(param)) remember(next);
      setDemo(
        ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && url.searchParams.get('navDemo') === '1',
      );
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [pathname, preview]);

  function select(next: Audience) {
    if (mode === next) return;
    if (!preview) {
      const url = new URL(location.href);
      // Give the initial unfiltered history entry a stable value for Back.
      if (!isAudience(url.searchParams.get('mode'))) {
        url.searchParams.set('mode', mode);
        history.replaceState(null, '', url.href);
      }
      url.searchParams.set('mode', next);
      history.pushState(null, '', url.href);
      remember(next);
    }
    setMode(next);
  }

  const query = preview ? '' : '?mode=' + mode + (demo ? '&navDemo=1' : '');
  return {
    mode,
    now,
    select,
    query,
    demo,
    active: local.length ? [...active, ...local] : active,
    items: rankCountries(mode, demo ? demoOpenings : rankedOpenings(active)),
  };
}

export type AudienceNavigation = ReturnType<typeof useAudience>;

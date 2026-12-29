'use client';
import { useEffect, useSyncExternalStore, useState } from 'react';
import { useSite } from '@/src/components/SiteProvider';
import resources from './destinations.json';
import type { Story } from './catalog';
import { journey } from './journey';

export const savedKey = 'worldlane.saved.v1';
export const recentKey = 'worldlane.recent.v1';
export function savedStories(key = savedKey): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(saved) ? saved.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
function subscribeSaved(notify: () => void) {
  window.addEventListener('storage', notify);
  window.addEventListener('worldlane-saved', notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener('worldlane-saved', notify);
  };
}
export function useBookmarks(key = savedKey): string[] {
  const list = useSyncExternalStore(
    subscribeSaved,
    () => JSON.stringify(savedStories(key)),
    () => '[]',
  );
  return JSON.parse(list);
}
export function writeList(key: string, slugs: string[]) {
  localStorage.setItem(key, JSON.stringify(slugs));
  window.dispatchEvent(new Event('worldlane-saved'));
}
export function toggleBookmark(slug: string) {
  const next = new Set(savedStories());
  if (!next.delete(slug)) next.add(slug);
  writeList(savedKey, [...next]);
}
export function localHistoryEnabled() {
  try {
    return localStorage.getItem('worldlane.history') === 'on';
  } catch {
    return false;
  }
}
export function Resources({ story }: { story: Story }) {
  const edition = useSite()?.edition;
  const saved = useBookmarks().includes(story.slug);
  const [notice, setNotice] = useState('');

  const published = !!edition;
  useEffect(() => {
    if (!published || !localHistoryEnabled()) return;
    try {
      writeList(
        recentKey,
        [story.slug, ...savedStories(recentKey).filter((s) => s !== story.slug)].slice(0, 20),
      );
    } catch {
      /* Reading still works without storage. */
    }
  }, [story.slug, published]);

  function save() {
    try {
      toggleBookmark(story.slug);
      setNotice('');
    } catch {
      setNotice('Browser storage is unavailable.');
    }
  }
  const item = story.listing;
  const japan = item?.country === 'Japan';
  const upcoming = japan && edition?.audience.now && edition.audience.now < Date.parse(item.opens);
  const open = item && edition?.audience.active.some((a) => a.id === item.id);
  const country = story.destinationName;
  const portal = country && resources[country];
  async function share() {
    const url = new URL('/articles/' + story.slug + '/', location.origin).href;
    try {
      if (navigator.share) await navigator.share({ title: story.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setNotice('Link copied.');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setNotice(url);
    }
  }
  return (
    <>
      {item && (
        <p>
          {item.organization} · {item.location} ·{' '}
          {upcoming
            ? 'Upcoming'
            : open
              ? japan || item.id.startsWith('us-')
                ? 'Listed'
                : 'Open'
              : 'Not currently listed'}
          <br />
          {japan
            ? Date.parse(item.closes) - Date.parse(item.reviewed) === 7 * 86400000
              ? 'Worldlane review expires ' + item.closes.slice(0, 10) + ' · May close earlier'
              : (item.kind === 'intake' && !item.opens.endsWith('Z') && !item.id.startsWith('jp-temple-')
                  ? 'From ' + item.opens.slice(0, 10) + ' · '
                  : '') +
                (item.id.startsWith('jp-woven-') ? 'June start by Feb 1 · August start by ' : 'Apply by ') +
                item.closes.slice(0, 10) +
                ' · Confirm cutoff in Japan time at source'
            : item.id.startsWith('us-')
              ? (item.kind === 'job' ? 'Worldlane review expires ' : 'Published deadline ') +
                item.closes.slice(0, 10) +
                ' · Check current availability at the source'
              : item.id.startsWith('ca-')
                ? 'Advertised through ' + item.closes.slice(0, 10) + ' · Confirm the cutoff at the source'
                : 'Opens ' + item.opens + ' · Closes ' + item.closes}
          <br />
          Reviewed {item.reviewed.slice(0, 10)}
          {open && (
            <>
              {' '}
              ·{' '}
              <a className="underline" href={item.application}>
                Apply at the source
              </a>
            </>
          )}
        </p>
      )}
      {story.source && (
        <p>
          <a className="underline" href={story.source.url}>
            {story.source.name}
          </a>
          {portal && (
            <>
              {' '}
              ·{' '}
              <a className="underline" href={portal.authority}>
                {country} immigration information
              </a>
            </>
          )}
        </p>
      )}
      <p className="flex flex-wrap gap-x-4 gap-y-2">
        <button className="underline" onClick={save} aria-pressed={saved}>
          {saved ? 'Remove bookmark' : 'Bookmark'}
        </button>
        <button className="underline" onClick={share}>
          Share
        </button>
        <a className="underline" href={'/contact/?article=' + story.slug}>
          Report a correction
        </a>
        <a className="underline" href={'/images/editorial/credits.html#' + story.slug}>
          Image credits
        </a>
        {!item && (
          <a
            className="underline"
            href={
              'data:text/plain;charset=utf-8,' +
              encodeURIComponent(
                story.title +
                  '\n\n' +
                  journey(story)
                    .map((step) => '[ ] ' + step.label + ' — ' + step.tip)
                    .join('\n\n') +
                  '\n' +
                  (story.source?.url || ''),
              )
            }
            download={story.slug + '.txt'}
          >
            Download checklist
          </a>
        )}
      </p>
      {notice && <p role="status">{notice}</p>}
    </>
  );
}

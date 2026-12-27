'use client';
import { useEffect, useState, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Clock3,
  Compass,
  Mail,
  MapPin,
  Pencil,
  Plus,
  X,
  Settings2,
  Globe2,
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  FileText,
} from 'lucide-react';
import { useSite } from '@/src/components/SiteProvider';
import { MainLayout } from '@/src/layouts/MainLayout';
import { countries } from '@/src/utils/countryNavigation';
import {
  localHistoryEnabled,
  recentKey,
  toggleBookmark,
  useBookmarks,
  writeList,
} from '@/src/editorial/Resources';
import type { Story } from '@/src/editorial/catalog';
import { Avatar, Journey, characters } from './Art';
import './profile.css';

const key = 'worldlane.reader.v1';
const codes = ['AUS', 'CAN', 'DEU', 'ITA', 'JPN', 'NZL', 'KOR', 'UAE', 'GBR', 'USA'];
type Reader = { name: string; city: string; avatar: number; pins: string[] };
const initial: Reader = { name: 'Explorer', city: '', avatar: 0, pins: [] };
function snapshot() {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}
function subscribe(fn: () => void) {
  window.addEventListener('storage', fn);
  window.addEventListener('worldlane-reader', fn);
  return () => {
    window.removeEventListener('storage', fn);
    window.removeEventListener('worldlane-reader', fn);
  };
}
function reader(raw: string): Reader {
  try {
    const r = JSON.parse(raw);
    return {
      name: typeof r.name === 'string' && r.name.trim() ? r.name.slice(0, 35) : initial.name,
      city: typeof r.city === 'string' ? r.city.slice(0, 42) : '',
      avatar: Number.isInteger(r.avatar) && characters[r.avatar] ? r.avatar : 0,
      pins: countries.filter((c) => Array.isArray(r.pins) && r.pins.includes(c.label)).map((c) => c.label),
    };
  } catch {
    return initial;
  }
}

const tabs = ['For you', 'Saved', 'Recently read'];
const icons = [Compass, Bookmark, Clock3];
function Cover({ story }: { story: Story }) {
  const Icon =
    story.scope === 'study'
      ? GraduationCap
      : story.scope === 'work'
        ? BriefcaseBusiness
        : story.kicker === 'Documents'
          ? FileText
          : story.source
            ? Globe2
            : BookOpen;
  return (
    <span aria-hidden="true" className={'wp-cover wp-' + story.scope}>
      <span>
        <Icon size={37} strokeWidth={1.55} />
      </span>
    </span>
  );
}
export default function Profile() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '');
  const historyOn = useSyncExternalStore(subscribe, localHistoryEnabled, () => false);
  const user = reader(raw);
  const edition = useSite()?.edition;
  const pool = edition?.pool || [];
  const mode = edition?.audience.mode || 'all';
  const [tab, setTab] = useState(0);
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const saved = useBookmarks();
  const recent = useBookmarks(recentKey);
  const bySlug = new Map(pool.map((a) => [a.slug, a]));
  const inPool = (items: string[]) => items.flatMap((s) => bySlug.get(s) || []);
  const savedItems = inPool([...saved].reverse());
  const pinned = pool.filter((a) => a.destinationName && user.pins.includes(a.destinationName));
  const other = pool.filter((a) => !a.destinationName);
  const picks = [...pinned, ...other.slice(0, Math.max(2, 6 - pinned.length))];
  const rows = [picks, savedItems, inPool(recent)][tab];
  const unavailable = 'Browser storage is unavailable. Changes could not be saved.';
  function store(next: Reader) {
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event('worldlane-reader'));
  }
  useEffect(() => {
    if (!snapshot())
      try {
        store(initial);
      } catch {
        /* The page remains usable in private browsing. */
      }
  }, []);
  function edit() {
    setDraft(user);
    setError('');
    dialog.current?.showModal();
  }
  function changeHistory() {
    try {
      localStorage.setItem('worldlane.history', historyOn ? 'off' : 'on');
      window.dispatchEvent(new Event('worldlane-reader'));
      setNotice(historyOn ? 'Reading history paused.' : 'Reading history enabled on this device.');
    } catch {
      setNotice(unavailable);
    }
  }
  function pin(label: string) {
    const adding = !user.pins.includes(label);
    try {
      store({ ...user, pins: adding ? [...user.pins, label] : user.pins.filter((c) => c !== label) });
      setNotice(label + (adding ? ' added.' : ' removed.'));
    } catch {
      setNotice(unavailable);
    }
  }
  const ordered = [...countries].sort(
    (a, b) => Number(user.pins.includes(b.label)) - Number(user.pins.includes(a.label)),
  );
  const [expanded, setExpanded] = useState(false);
  return (
    <MainLayout>
      {({ onSelectArticle }) => (
        <div className="wp-profile">
          <header className="wp-hero">
            <Journey />
            <button type="button" className="wp-portrait" aria-label="Change avatar" onClick={edit}>
              <Avatar index={user.avatar} />
              <span>
                <Pencil size={15} />
              </span>
            </button>
            <div className="wp-id">
              <span className="wp-eyebrow">My Worldlane</span>
              <h1>{user.name}</h1>
              <div className="wp-meta">
                {user.city && (
                  <span>
                    <MapPin size={15} />
                    {user.city}
                  </span>
                )}
                <span>
                  <Compass size={16} />
                  {mode === 'all' ? 'Study & work' : mode === 'study' ? 'Study abroad' : 'Work abroad'}
                </span>
              </div>
              <button className="wp-edit" onClick={edit}>
                Edit profile <Pencil size={14} />
              </button>
            </div>
          </header>
          <div className="wp-layout">
            <section aria-label="Reading list">
              <nav className="wp-tabs" aria-label="My reading">
                {tabs.map((label, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={label}
                      aria-pressed={tab === i}
                      onClick={() => {
                        setTab(i);
                        setNotice('');
                      }}
                    >
                      <Icon size={18} />
                      {label}
                      {i === 1 && <small>{savedItems.length}</small>}
                    </button>
                  );
                })}
              </nav>
              {tab === 2 && (
                <div className="wp-history">
                  <p>
                    {historyOn
                      ? 'Keeping your last 20 articles on this device.'
                      : 'Remember articles on this device so you can pick up where you left off.'}
                  </p>
                  <button onClick={changeHistory}>{historyOn ? 'Pause history' : 'Turn on history'}</button>
                  {recent.length > 0 && (
                    <button
                      onClick={() => {
                        try {
                          writeList(recentKey, []);
                          setNotice('History cleared.');
                        } catch {
                          setNotice(unavailable);
                        }
                      }}
                    >
                      Clear history
                    </button>
                  )}
                </div>
              )}
              {!rows.length && (
                <div className="wp-empty">
                  <BookOpen size={32} />
                  <h2>
                    {tab === 1
                      ? 'Save a story for later'
                      : tab === 2
                        ? 'No recent reads yet'
                        : 'You’re all caught up'}
                  </h2>
                  <p>
                    {mode !== 'all' && tab !== 0
                      ? 'Choose All in the header to see both study and work articles.'
                      : tab === 1
                        ? 'Tap the bookmark beside a guide to keep it here.'
                        : 'Find your next read in the Worldlane library.'}
                  </p>
                  <Link href="/">
                    Explore stories <ArrowUpRight size={17} />
                  </Link>
                </div>
              )}
              {rows.map((a) => (
                <article className="wp-row" key={a.slug}>
                  <button className="wp-story" onClick={() => onSelectArticle(a)}>
                    <Cover story={a} />
                    <span>
                      <span className="wp-eyebrow">{a.kicker}</span>
                      <span className="wp-title">{a.title}</span>
                      <span className="wp-time">{a.readTime}</span>
                    </span>
                  </button>
                  <button
                    className="wp-bookmark"
                    aria-label={(saved.includes(a.slug) ? 'Remove bookmark for ' : 'Bookmark ') + a.title}
                    aria-pressed={saved.includes(a.slug)}
                    onClick={() => {
                      try {
                        toggleBookmark(a.slug);
                        setNotice(
                          saved.includes(a.slug) ? 'Bookmark removed.' : 'Saved to your reading list.',
                        );
                      } catch {
                        setNotice(unavailable);
                      }
                    }}
                  >
                    <Bookmark size={21} fill={saved.includes(a.slug) ? 'currentColor' : 'none'} />
                  </button>
                </article>
              ))}
            </section>
            <aside>
              <section className="wp-pins">
                <h2>
                  My destinations <MapPin size={22} />
                </h2>
                <p>
                  {user.pins.length
                    ? 'Pinned countries appear first in your feed.'
                    : 'Pin a country to see its guides first.'}
                </p>
                {ordered.slice(0, expanded ? undefined : Math.max(3, user.pins.length)).map((c) => {
                  const selected = user.pins.includes(c.label);
                  const i = countries.indexOf(c);
                  return (
                    <div className="wp-country" key={c.label}>
                      <Link href={c.href + (edition?.audience.query || '')}>
                        <span className={'wp-stamp wp-tone' + (i % 4)} aria-hidden="true">
                          {codes[i]}
                        </span>
                        {c.label}
                      </Link>
                      <button
                        aria-pressed={selected}
                        aria-label={(selected ? 'Unpin ' : 'Pin ') + c.label}
                        onClick={() => pin(c.label)}
                      >
                        {selected ? <Check size={17} /> : <Plus size={17} />}
                      </button>
                    </div>
                  );
                })}
                {user.pins.length < countries.length && (
                  <button className="wp-all" onClick={() => setExpanded(!expanded)}>
                    {expanded ? 'Show fewer' : 'All destinations'} <Settings2 size={16} />
                  </button>
                )}
              </section>
              <Link className="wp-news" href="/subscription/preferences">
                <Mail size={17} /> Newsletter preferences <ArrowUpRight size={16} />
              </Link>
              <p className="wp-note">
                {raw
                  ? 'Your profile is saved in this browser only.'
                  : 'Local storage is unavailable. Your profile is temporary.'}
              </p>
            </aside>
          </div>
          <div role="status" className="wp-status" key={notice}>
            {notice}
          </div>
          <dialog ref={dialog} aria-labelledby="wp-edit-title" className="wp-dialog">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.name.trim()) {
                  setError('Enter a display name.');
                  return;
                }
                try {
                  store({ ...draft, name: draft.name.trim(), city: draft.city.trim(), pins: user.pins });
                  dialog.current?.close();
                  setNotice('Profile updated.');
                } catch {
                  setError(unavailable);
                }
              }}
            >
              <h2 id="wp-edit-title">
                Edit profile{' '}
                <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
                  <X size={21} />
                </button>
              </h2>
              <fieldset>
                <legend>Choose a travel companion</legend>
                <div className="wp-avatars">
                  {characters.map((title, i) => (
                    <button
                      type="button"
                      key={title}
                      aria-label={title}
                      title={title}
                      aria-pressed={draft.avatar === i}
                      onClick={() => setDraft({ ...draft, avatar: i })}
                    >
                      <Avatar index={i} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <label>
                Display name
                <input
                  required
                  maxLength={35}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </label>
              <label>
                Home city (optional)
                <input
                  maxLength={42}
                  placeholder="e.g. Dhaka"
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                />
              </label>
              <p>Saved only in this browser.</p>
              {error && <p role="alert">{error}</p>}
              <div className="wp-actions">
                <button type="button" onClick={() => dialog.current?.close()}>
                  Cancel
                </button>
                <button className="wp-edit">Save changes</button>
              </div>
            </form>
          </dialog>
        </div>
      )}
    </MainLayout>
  );
}

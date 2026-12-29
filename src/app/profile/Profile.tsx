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
import QuickPoll, { usePolls } from './QuickPoll';
import { personalize } from './polls';
import Image from 'next/image';
import { useProfileTab } from './ProfileHistory';
import { useWorkModel } from './workModel';
import StudentDesk from './StudentDesk';

const key = 'worldlane.reader.v1';
const codes = ['AUS', 'CAN', 'DEU', 'ITA', 'JPN', 'NZL', 'KOR', 'UAE', 'GBR', 'USA'];
type Reader = { name: string; city: string; headline: string; photo: string; avatar: number; pins: string[] };
const initial: Reader = { name: 'Explorer', city: '', headline: '', photo: '', avatar: 0, pins: [] };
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
      headline: typeof r.headline === 'string' ? r.headline.slice(0, 70) : '',
      photo:
        typeof r.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(r.photo) ? r.photo : '',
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
  const work = mode === 'work';
  const model = useWorkModel(edition?.audience.active || [], work);
  const [tab, setTab] = useProfileTab('reading');
  const [loading, setLoading] = useState(false);
  const photoVersion = useRef(0);
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const saved = useBookmarks();
  const recent = useBookmarks(recentKey);
  const bySlug = new Map(pool.map((a) => [a.slug, a]));
  const inPool = (items: string[]) => items.flatMap((s) => bySlug.get(s) || []);
  const savedItems = inPool([...saved].reverse());
  const pinned = pool.filter(
    (a) =>
      a.destinationName &&
      (user.pins.includes(a.destinationName) || (work && a.destinationName === model.data.info.country)),
  );
  const polls = usePolls();
  const guides = pool.filter((a) => !a.destinationName && !(work && a.listing?.kind === 'job'));
  if (work) {
    const priority = (k?: string) =>
      Number(/^(Vacancies|Skills|Recruitment|Contracts|Credentials|Training)$/i.test(k || ''));
    guides.sort((a, b) => priority(b.kicker) - priority(a.kicker));
  }
  const other = personalize(guides, polls, mode);
  const jobs = work
    ? pool
        .filter((a) => a.listing?.kind === 'job')
        .sort((a, b) => {
          const score = (slug: string) =>
            model.results.find((r) => 'opening-' + r.job.id.slice(7) === slug)?.percent || 0;
          return score(b.slug) - score(a.slug);
        })
    : [];
  const picks = [
    ...jobs,
    ...pinned.filter((a) => !jobs.includes(a)),
    ...other.slice(0, Math.max(2, 6 - pinned.length)),
  ];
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
  const changed =
    loading ||
    draft.name !== user.name ||
    draft.headline !== user.headline ||
    draft.city !== user.city ||
    draft.photo !== user.photo ||
    draft.avatar !== user.avatar;
  function cancelEdit() {
    if (changed && !window.confirm('Discard your profile changes?')) return;
    photoVersion.current++;
    dialog.current?.close();
  }
  function edit() {
    photoVersion.current++;
    setLoading(false);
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
            <Journey work={work} />
            <button type="button" className="wp-portrait" aria-label="Change avatar" onClick={edit}>
              {user.photo ? (
                <Image
                  className="wc-photo"
                  unoptimized
                  src={user.photo}
                  width={144}
                  height={144}
                  alt="Profile photo"
                />
              ) : (
                <Avatar index={user.avatar} />
              )}
              <span>
                <Pencil size={15} />
              </span>
            </button>
            <div className="wp-id">
              <span className="wp-eyebrow">My Worldlane</span>
              <h1>{user.name}</h1>
              {user.headline && <p className="wc-headline">{user.headline}</p>}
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
          <StudentDesk
            work={work ? model : undefined}
            city={user.city}
            headline={user.headline}
            name={user.name}
            pins={user.pins}
          />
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
              {tab === 0 && <QuickPoll key={mode} data={polls} mode={mode} />}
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
                  const checks = work
                    ? model.results.filter(
                        (r) => r.job.country === c.label && !r.closed && r.percent !== null,
                      )
                    : [];
                  const best = Math.max(0, ...checks.map((r) => r.percent || 0));
                  return (
                    <div className="wp-country" key={c.label}>
                      <Link href={c.href + (edition?.audience.query || '')}>
                        <span className={'wp-stamp wp-tone' + (i % 4)} aria-hidden="true">
                          {codes[i]}
                        </span>
                        {work ? (
                          <span>
                            {c.label}
                            <small className="work-stat">
                              {checks.length
                                ? checks.filter((r) => r.ready).length +
                                  ' / ' +
                                  checks.length +
                                  ' matched · Best ' +
                                  best +
                                  '%'
                                : 'No job checks yet'}
                            </small>
                          </span>
                        ) : (
                          c.label
                        )}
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
          <dialog
            onCancel={(e) => {
              e.preventDefault();
              cancelEdit();
            }}
            ref={dialog}
            aria-labelledby="wp-edit-title"
            className="wp-dialog"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.name.trim()) {
                  setError('Enter a display name.');
                  return;
                }
                try {
                  store({
                    ...draft,
                    headline: draft.headline.trim(),
                    name: draft.name.trim(),
                    city: draft.city.trim(),
                    pins: user.pins,
                  });
                  dialog.current?.close();
                  setNotice('Profile updated.');
                } catch {
                  setError(unavailable);
                }
              }}
            >
              <h2 id="wp-edit-title">
                Edit profile{' '}
                <button type="button" aria-label="Close" onClick={cancelEdit}>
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
                      disabled={loading}
                      aria-pressed={!draft.photo && draft.avatar === i}
                      onClick={() => {
                        setError('');
                        setDraft({ ...draft, photo: '', avatar: i });
                      }}
                    >
                      <Avatar index={i} />
                    </button>
                  ))}
                </div>
              </fieldset>
              {draft.photo && (
                <Image
                  className="wc-photo"
                  unoptimized
                  src={draft.photo}
                  width={70}
                  height={70}
                  alt="Selected photo"
                />
              )}
              <label>
                Profile photo (optional)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={loading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    if (
                      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
                      file.size > 750000
                    ) {
                      setError('Choose a JPG, PNG or WebP image up to 750 KB.');
                      return;
                    }
                    const token = ++photoVersion.current;
                    setLoading(true);
                    setError('');
                    try {
                      const photo = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result));
                        reader.onerror = reject;
                        reader.readAsDataURL(file);
                      });
                      const img = new window.Image();
                      img.src = photo;
                      await img.decode();
                      if (token === photoVersion.current) setDraft((d) => ({ ...d, photo }));
                    } catch {
                      if (token === photoVersion.current)
                        setError('This image could not be opened. Try another file.');
                    } finally {
                      if (token === photoVersion.current) setLoading(false);
                    }
                  }}
                />
              </label>
              <p>
                JPG, PNG or WebP up to 750 KB. Choose an avatar to remove a photo. Use a picture suitable for
                this shared browser.
              </p>
              <label>
                Professional or academic headline
                <input
                  maxLength={70}
                  value={draft.headline}
                  onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                />
              </label>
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
                <button type="button" onClick={cancelEdit}>
                  Cancel
                </button>
                <button className="wp-edit" disabled={loading}>
                  {loading ? 'Loading photo…' : 'Save changes'}
                </button>
              </div>
            </form>
          </dialog>
        </div>
      )}
    </MainLayout>
  );
}

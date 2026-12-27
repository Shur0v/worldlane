'use client';

import { useEffect, useState } from 'react';
import { AdminDialog } from '@/src/components/AdminWorkspaceUI';
import { articleDestinationKey, type ArticleDestination } from '@/src/data/imagePositions';
import { sharePairKey, type ShareOptions } from '@/src/data/articleSharing';
import { getShareOptions, saveSharePlacements } from '@/src/utils/studioPreview';
import '@/src/styles/article-sharing.css';

function ratioLabel([width, height]: readonly [number, number]) {
  let left = width, right = height;
  while (right) [left, right] = [right, left % right];
  return `${width / left}:${height / left}`;
}

export function ArticleSharingDialog({ ids, onClose, onSaved }: {
  ids: string[]; onClose: () => void; onSaved: (summary: string) => Promise<void>;
}) {
  const [data, setData] = useState<ShareOptions>();
  const [openPages, setOpenPages] = useState<string[]>([]);
  const [destinations, setDestinations] = useState<ArticleDestination[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    getShareOptions(ids).then(options => { if (!controller.signal.aborted) setData(options); }).catch(error => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, [ids, reload]);

  const existing = data?.existing || [];
  const known = new Set(existing.map(share => sharePairKey(share.articleId, share.destination)));
  const add = destinations.flatMap(destination => ids.filter(id => !known.has(sharePairKey(id, destination))).map(articleId => ({ articleId, destination })));
  const remove = existing.filter(share => removed.includes(sharePairKey(share.articleId, share.destination)));
  const pages = [...new Map(data?.targets.map(target => [target.destination.page, target.pageLabel])).entries()];
  const save = async () => {
    if (!data || busy || (!add.length && !remove.length)) return;
    setError('');
    setBusy(true);
    try {
      const result = saveSharePlacements(add, remove, data);
      await onSaved(`Added ${result.added} and removed ${result.removed} shared placements.`);
    } catch (err) { setError(err instanceof Error ? err.message : 'Changes could not be saved.'); }
    finally { setBusy(false); }
  };

  return <AdminDialog title="Show on other pages" className="studio-sharing-dialog" onClose={onClose} closeDisabled={busy} dismissOnBackdrop>
    <div className="studio-sharing-scroll">
      {!data && !error && <p role="status">Checking articles and image sizes…</p>}
      {data && <div className="studio-sharing-columns">
        <section aria-labelledby="share-selected-title">
          <h3 id="share-selected-title">{data.articles.length} selected</h3>
          <ul>{data.articles.map(article => <li key={article.id}>
            <strong>{article.title}</strong>
            {article.size && <span>{article.size.join(' × ')} px · {ratioLabel(article.size)}</span>}
            {article.reason && <span>{article.reason}</span>}
          </li>)}</ul>
          {existing.length > 0 && <><h3>Existing shares</h3><ul>{existing.map(share => {
            const key = sharePairKey(share.articleId, share.destination);
            const marked = removed.includes(key);
            return <li key={key}>
              <strong>{share.label}</strong>
              <span>{data.articles.find(article => article.id === share.articleId)?.title}</span>
              {share.reason && <span>Paused · {share.reason}</span>}
              <button type="button" className="studio-text-action" disabled={busy} aria-pressed={marked}
                onClick={() => setRemoved(current => marked ? current.filter(item => item !== key) : [...current, key])}>{marked ? 'Undo removal' : 'Remove share'}</button>
            </li>;
          })}</ul></>}
        </section>
        <section aria-labelledby="share-pages-title">
          <h3 id="share-pages-title">Compatible pages</h3>
          <p>Choose the pages, then the sections and positions. Each placement uses the same article and thumbnail.</p>
          {!pages.length && <p role="status">No position matches this selection. Try selecting articles with the same thumbnail ratio and a compatible video format.</p>}
          {pages.map(([page, title]) => <div className="studio-share-page" key={page}>
            <label><input type="checkbox" checked={openPages.includes(page)} disabled={busy} onChange={event => {
              if (event.target.checked) setOpenPages(items => [...items, page]);
              else { setOpenPages(items => items.filter(item => item !== page)); setDestinations(items => items.filter(item => item.page !== page)); }
            }} /> {title}</label>
            {openPages.includes(page) && <div className="studio-share-positions">{data.targets.filter(item => item.destination.page === page).map(target => {
              const key = articleDestinationKey(target.destination);
              const selected = destinations.some(item => articleDestinationKey(item) === key);
              const already = ids.every(id => known.has(sharePairKey(id, target.destination)));
              return <label key={key}><input type="checkbox" disabled={already || busy} checked={already || selected} onChange={() => {
                setDestinations(items => {
                  const remaining = items.filter(item => item.page !== page || item.section !== target.destination.section);
                  return selected ? remaining : [...remaining, target.destination];
                });
                }} /><span>{target.sectionLabel} · {target.positionLabel}<small>{ratioLabel(target.ratio)}{already ? ' · Already shared' : ''}</small></span></label>;
            })}</div>}
          </div>)}
        </section>
      </div>}
      {error && <div role="alert"><p>{error}</p><button type="button" className="admin-button" onClick={() => {
        setData(undefined); setError(''); setDestinations([]); setRemoved([]); setReload(value => value + 1);
      }}>Reload placement options</button></div>}
    </div>
    <footer className="studio-sharing-footer">
      <p aria-live="polite">{add.length} to add · {remove.length} to remove</p>
      <button type="button" className="admin-button" disabled={busy} onClick={onClose}>Cancel</button>
      <button type="button" className="admin-button admin-button-red" disabled={busy || (!add.length && !remove.length)} onClick={() => void save()}>{busy ? 'Saving…' : 'Confirm changes'}</button>
    </footer>
  </AdminDialog>;
}

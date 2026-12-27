'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { HomeArticle } from '@/src/data/home';
import type { WebsitePlacement, WebsiteSlot } from '@/src/utils/websiteUpload';
import { websiteViewHref } from '@/src/utils/websiteUpload';
import '@/src/styles/website-upload.css';

export function WebsiteUploadPreview({ page, draft, guides, toggleGuides, select, close }: {
  page: string; draft?: HomeArticle & { websitePlacement?: WebsitePlacement }; guides: boolean;
  toggleGuides: () => void; select: (slot: WebsiteSlot) => boolean; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null), frame = useRef<HTMLIFrameElement>(null), id = useId();
  const [device, setDevice] = useState<'desktop' | 'mobile'>(() => window.innerWidth < 768 ? 'mobile' : 'desktop');
  const [loaded, setLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState(page);
  const [error, setError] = useState('');
  const selecting = useRef(false);
  const sendDraft = () => frame.current?.contentWindow?.postMessage({ type: 'icona:website-draft', article: draft, guides }, window.location.origin);
  useEffect(() => {
    const element = dialog.current, opener = document.activeElement, previous = document.body.style.overflow;
    element?.showModal(); document.body.style.overflow = 'hidden';
    return () => { element?.close(); document.body.style.overflow = previous; if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== window.location.origin) return;
      if (event.data?.type === 'icona:website-ready') { setLoaded(true); setCurrentPage(event.data.page); sendDraft(); }
      if (event.data?.type === 'icona:website-select') {
        const slot = event.data.slot as WebsiteSlot;
        if (!selecting.current && slot && typeof slot.beforeId === 'string' && slot.destination && Number.isSafeInteger(slot.revision)) {
          selecting.current = select(slot);
          if (!selecting.current) setError('This position is unavailable. Close Website View and reopen it to refresh the available destinations. Your writing is retained.');
        }
      }
      if (event.data?.type === 'icona:website-close') close();
      if (event.data?.type === 'icona:website-toggle-guides') toggleGuides();
    };
    window.addEventListener('message', receive); sendDraft();
    return () => window.removeEventListener('message', receive);
  });
  return <dialog ref={dialog} className="article-studio-preview website-upload-preview" aria-labelledby={id} lang="en" onClose={close}
    onClick={event => { if (event.currentTarget === event.target) close(); }}>
    <header className="article-preview-toolbar"><div><p className="article-studio-eyebrow">WORLDLANE / VISUAL PUBLISHING</p>
      <h2 id={id}>Upload in Website View</h2>
      <p className="category-design-caption">Sample website content · {currentPage === '/' ? 'Home' : currentPage.slice(1)} · {draft?.destination?.page === currentPage ? 'Your proposed insertion is visible only here.' : 'Select an article card to choose its position.'}</p>
    </div><button type="button" autoFocus onClick={close} aria-label="Close Website View"><X size={22} /></button></header>
    <div className="website-upload-toolbar">
      <div><button type="button" className="admin-button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>Desktop</button>
        <button type="button" className="admin-button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>Mobile</button></div>
      <div><button type="button" className="admin-button" onClick={toggleGuides} title="নির্দেশনা দেখাতে বা লুকাতে চাপুন। লেখার ঘরের বাইরে ব্যাকস্ল্যাশ কী দিয়েও পরিবর্তন করতে পারবেন।">{guides ? 'Hide Guides' : 'Show Guides'} (\)</button>
        <button type="button" className="admin-button" onClick={() => { setLoaded(false); setError(''); if (frame.current) frame.current.src = websiteViewHref(currentPage); }}>Refresh preview</button></div>
    </div>
    {guides && <p className="website-upload-intro">Hover, tap, or focus a complete article card and choose <strong>Upload here</strong>. Navigation and carousels work. Your writing is retained when changing positions.</p>}
    {!loaded && <p role="status" className="website-upload-intro">Loading the website preview…</p>}
    {error && <p role="alert">{error}</p>}
    <div className="category-design-viewport"><iframe ref={frame} data-device={device} title="Website position selector" src={websiteViewHref(page)}
      sandbox="allow-scripts allow-same-origin" onLoad={() => {
        sendDraft();
        if (!frame.current?.contentDocument?.querySelector('[data-website-view-page]')) {
          setLoaded(true); setError('The preview is unavailable. Choose a built-in category or refresh the preview.');
        }
      }} onError={() => setError('The website preview could not load. Refresh the preview and try again.')} /></div>
    <footer className="website-upload-footer"><span>Placement changes stay in this preview.</span><button type="button" className="admin-button" onClick={close}>Return to writing</button></footer>
  </dialog>;
}

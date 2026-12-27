'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { SiteProvider } from './SiteProvider';
import { WebsiteViewContext, type WebsiteViewState } from './WebsiteViewContext';
import type { SiteData } from '@/src/data/siteTypes';
import type { WebsiteSlot } from '@/src/utils/websiteUpload';
import { WEBSITE_EMPTY_POSITION, websiteViewHref } from '@/src/utils/websiteUpload';
import '@/src/styles/website-view-frame.css';

export function WebsiteViewFrame({ site, page, revision, sections, children }: {
  site: SiteData; page: string; revision: number; sections: WebsiteViewState['sections']; children: ReactNode;
}) {
  const [draft, setDraft] = useState<WebsiteViewState['draft']>();
  const [hover, setHover] = useState<{ slot: WebsiteSlot; element: HTMLElement }>();
  const [notice, setNotice] = useState('');
  const [guides, setGuides] = useState(true);
  const [empty, setEmpty] = useState<WebsiteSlot[]>([]);
  const received = useRef('');
  const scrolled = useRef('');
  const oldPositions = useRef(new Map<string, DOMRect>());
  const send = (type: string, details: Record<string, unknown> = {}) => {
    if (window.parent !== window) window.parent.postMessage({ type, ...details }, window.location.origin);
  };
  useEffect(() => {
    document.documentElement.dataset.websiteView = 'true';
    const receive = (event: MessageEvent) => {
      if (event.source !== window.parent || event.origin !== window.location.origin || event.data?.type !== 'icona:website-draft') return;
      const signature = JSON.stringify(event.data.article || null);
      if (received.current !== signature) {
        received.current = signature;
        oldPositions.current = new Map([...document.querySelectorAll<HTMLElement>('[data-website-slot]')].map(element =>
          [element.dataset.websiteSlot!, element.getBoundingClientRect()]));
        setDraft(event.data.article || undefined);
      }
      setGuides(event.data.guides !== false);
    };
    const key = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key === 'Escape') { event.preventDefault(); send('icona:website-close'); }
      if (event.key === '\\' && !target.closest('input,textarea,select,[contenteditable=true]')) {
        event.preventDefault(); send('icona:website-toggle-guides');
      }
    };
    window.addEventListener('message', receive);
    window.addEventListener('keydown', key);
    const scrolling = () => setHover(undefined);
    window.addEventListener('scroll', scrolling, true);
    const ready = () => send('icona:website-ready', { page, revision });
    ready();
    // Also covers a frame which loaded before its parent registered the listener.
    const loaded = () => ready();
    window.addEventListener('pageshow', loaded);
    return () => {
      delete document.documentElement.dataset.websiteView;
      window.removeEventListener('message', receive);
      window.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scrolling, true);
      window.removeEventListener('pageshow', loaded);
    };
  }, [page, revision]);

  useLayoutEffect(() => {
    if (!draft || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const element of document.querySelectorAll<HTMLElement>('[data-website-slot]')) {
      const previous = oldPositions.current.get(element.dataset.websiteSlot!);
      if (!previous) continue;
      const current = element.getBoundingClientRect();
      const x = previous.left - current.left, y = previous.top - current.top;
      if (x || y) element.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 350, easing: 'ease-out' });
    }
  }, [draft]);

  useEffect(() => {
    const annotate = () => {
      const present = new Set<string>();
      document.querySelectorAll<HTMLElement>('[data-website-slot]').forEach(element => {
        const slot = JSON.parse(element.dataset.websiteSlot!) as WebsiteSlot;
        present.add(`${slot.destination.section}|${slot.destination.position}`);
        if (element.dataset.websiteDraft) {
          element.classList.add('website-draft-inserted');
          const key = JSON.stringify([slot.destination, draft?.websitePlacement?.beforeId]);
          if (scrolled.current !== key) {
            scrolled.current = key;
            requestAnimationFrame(() => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
          }
        }
      });
      const slots = sections.filter(section => section.kind === 'article' && document.getElementById(section.id))
        .flatMap(section => section.positions.filter(position => !position.video && !position.legacy && !present.has(`${section.id}|${position.id}`))
          .map(position => ({ destination: { page, section: section.id, position: position.id }, beforeId: WEBSITE_EMPTY_POSITION,
            revision, label: `${section.label} / ${position.label}`, size: position.size })));
      setEmpty(current => JSON.stringify(current) === JSON.stringify(slots) ? current : slots);
    };
    annotate();
    const observer = new MutationObserver(annotate);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [draft, sections, page, revision]);

  const choose = (slot: WebsiteSlot) => {
    if (slot.beforeId === 'website-upload-draft') { send('icona:website-close'); return; }
    const topic = document.querySelector('.category-topic-track [aria-pressed="true"],.category-topic-track [aria-current="true"]')?.textContent?.trim();
    send('icona:website-select', { slot: { ...slot, topic: topic || slot.topic } });
  };
  const allowControl = (target: Element) => !!target.closest('.hero-pagination,.editorial-controls,.category-subnav,[aria-label^="Go to slide"],[aria-label^="Show "]');
  return <WebsiteViewContext.Provider value={{ revision, sections, draft }}>
    <SiteProvider initial={site} pagePath={page}>
      <div data-website-view-page={page} onSubmitCapture={event => { event.preventDefault(); event.stopPropagation(); }}
        onPointerOver={event => {
          if (event.pointerType === 'touch') return;
          const element = (event.target as Element).closest<HTMLElement>('[data-website-slot]');
          if (element) setHover({ slot: JSON.parse(element.dataset.websiteSlot!), element });
          else setHover(undefined);
        }} onFocusCapture={event => {
          const element = event.target.closest<HTMLElement>('[data-website-slot]');
          if (element) setHover({ slot: JSON.parse(element.dataset.websiteSlot!), element });
        }} onKeyDownCapture={event => {
          if ((event.key !== 'Enter' && event.key !== ' ') || event.target !== event.currentTarget && !(event.target as HTMLElement).hasAttribute('data-website-slot')) return;
          const element = event.target as HTMLElement;
          if (element.dataset.websiteSlot) { event.preventDefault(); event.stopPropagation(); choose(JSON.parse(element.dataset.websiteSlot)); }
        }} onClickCapture={event => {
          const target = event.target as Element;
          if (allowControl(target)) return;
          const element = target.closest<HTMLElement>('[data-website-slot]');
          if (element) { event.preventDefault(); event.stopPropagation(); choose(JSON.parse(element.dataset.websiteSlot!)); return; }
          const link = target.closest<HTMLAnchorElement>('a[href]');
          if (!link || link.getAttribute('href')?.startsWith('#')) return;
          event.preventDefault(); event.stopPropagation();
          const url = new URL(link.href, window.location.origin);
          const pathname = url.pathname.replace(/\/$/, '') || '/';
          const supported = url.origin === window.location.origin && (pathname === '/' || site.categories.some(category =>
            `/${category.slug === 'people' ? 'icona-people' : category.slug}` === pathname));
          if (supported) window.location.assign(websiteViewHref(pathname) + url.hash);
          else setNotice('Choose an article position or use the page navigation. Forms and external links are disabled in this preview.');
        }} onAuxClickCapture={event => { event.preventDefault(); event.stopPropagation(); }}>
        {children}
      </div>
      {hover && <button type="button" className="website-upload-here" style={{
        top: Math.max(8, Math.min(hover.element.getBoundingClientRect().top + 8, window.innerHeight - 62)),
        left: Math.max(8, Math.min(hover.element.getBoundingClientRect().left + 8, window.innerWidth - 230)),
      }} onClick={() => choose(hover.slot)} title="এই অবস্থানে একটি নতুন লেখা যোগ করুন। বর্তমানে থাকা লেখাটি মুছে যাবে না; একই মাপের পরের অবস্থানে যাবে।">
        {hover.slot.beforeId === 'website-upload-draft' ? 'Return to writing' : 'Upload here'}
        {guides && <small>{hover.slot.size.join(' × ')} px · {hover.slot.label}</small>}
      </button>}
      {notice && <button type="button" className="website-frame-notice" onClick={() => setNotice('')}>{notice} ×</button>}
      {empty.length > 0 && <details className="website-empty-positions"><summary>Empty article positions</summary><div>{empty.map(slot =>
        <button type="button" key={`${slot.destination.section}|${slot.destination.position}`} onClick={() => choose(slot)}>{slot.label}<small>{slot.size.join(' × ')} px</small></button>)}</div></details>}
    </SiteProvider>
  </WebsiteViewContext.Provider>;
}

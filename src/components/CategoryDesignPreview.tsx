'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ArticleHelp } from './ArticleEditorHelp';
import { categoryDesignHref } from '@/src/utils/categoryDesign';

export function CategoryDesignPreview({ slug, close }: { slug: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const titleId = useId();
  const [device, setDevice] = useState<'desktop' | 'mobile'>(() => window.innerWidth < 768 ? 'mobile' : 'desktop');

  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    const closeFromFrame = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.origin === window.location.origin
        && event.data === 'icona:close-category-design') element?.close();
    };
    window.addEventListener('message', closeFromFrame);
    return () => {
      window.removeEventListener('message', closeFromFrame);
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return <dialog ref={dialog} className="article-studio-preview category-design-preview" aria-labelledby={titleId}
    lang="en" onClose={close} onClick={event => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}>
    <header className="article-preview-toolbar">
      <div>
        <p className="article-studio-eyebrow">WORLDLANE / DESIGN REFERENCE</p>
        <h2 id={titleId}>Page Design Preview</h2>
        <p className="category-design-caption">Original layout with sample content</p>
      </div>
      <ArticleHelp control="closePreview"><button type="button" autoFocus aria-label="Close Page Design Preview"
        onClick={() => dialog.current?.close()}><X size={22} /></button></ArticleHelp>
    </header>
    <div className="article-preview-devices" aria-label="Preview device">
      <ArticleHelp control="desktop"><button className="admin-button" type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>Desktop</button></ArticleHelp>
      <ArticleHelp control="mobile"><button className="admin-button" type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>Mobile</button></ArticleHelp>
    </div>
    <div className="category-design-viewport">
      <iframe ref={frame} data-device={device} title="Original WORLDLANE page design"
        src={categoryDesignHref(slug)} sandbox="allow-scripts allow-same-origin allow-forms" />
    </div>
  </dialog>;
}

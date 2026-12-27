'use client';
import { useEffect } from 'react';
import { claimDocumentFallback } from '@/lib/public-navigation-recovery.mjs';
export default function PublicError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    try {
      const target = window.location.pathname + window.location.search;
      if (claimDocumentFallback(error, target, window.sessionStorage)) window.location.replace(target);
    } catch { /* No reload loop when storage is unavailable. */ }
  }, [error]);
  return <main style={{ minHeight: '80svh', display: 'grid', placeItems: 'center', background: 'var(--paper)', color: 'var(--ink)', padding: 24 }}>
    <section style={{ maxWidth: 560, padding: 32, border: '1px solid var(--rule)', background: 'var(--surface)' }} role="alert">
      <p>WORLDLANE</p><h1 style={{ fontFamily: 'Georgia,serif', fontSize: 36 }}>A brief pause.</h1>
      <p>This page could not load. Please try again shortly.</p>
      <button onClick={reset} style={{ background: 'var(--accent)', color: 'var(--on-accent)', padding: '12px 24px', border: 0 }}>Try again</button>
      <a href="/" style={{ marginLeft: 20 }}>Homepage</a>
    </section>
  </main>;
}

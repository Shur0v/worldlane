'use client';
import { useState } from 'react';
import Link from 'next/link';
import '@/src/styles/company-pages.css';

export default function Page() {
  const [interests, setInterests] = useState('');
  const [subscribed, setSubscribed] = useState(true);
  const [saved, setSaved] = useState(false);

  return <main style={{ maxWidth: 600, margin: '80px auto', padding: 24 }}>
    <h1>Worldlane newsletter preferences</h1>
    <form className="company-form" onChange={() => setSaved(false)} onSubmit={event => {
      event.preventDefault();
      setSaved(true);
    }}>
      <p>reader@example.com</p>
      <label>Interests<input value={interests} onChange={event => setInterests(event.target.value)} /></label>
      <label><input type="checkbox" checked={subscribed} onChange={event => setSubscribed(event.target.checked)} />Receive the Worldlane newsletter</label>
      <button className="company-button">Save Preferences</button>
    </form>
    {saved && <p role="status">Preferences updated for this preview.</p>}
    <Link href="/">Back to Worldlane</Link>
  </main>;
}

'use client';
import { useState } from 'react';
import { AdminPanel, AdminStat } from './AdminWorkspaceUI';

const sampleViews = [
  { day: '2026-10-03', path: '/', views: 164 },
  { day: '2026-10-03', path: '/fashion', views: 72 },
  { day: '2026-10-03', path: '/stories', views: 38 },
];

type NewsletterDraft = { id: string; subject: string; body: string };
const drafts: NewsletterDraft[] = [];

export function AdminActivityPreview({ management = false }: { management?: boolean }) {
  const [messages, setMessages] = useState(() => [...drafts]);
  const [notice, setNotice] = useState('');

  return <AdminPanel title={management ? 'Newsletter drafts' : 'Website activity preview'}
    description={management ? 'Compose a sample newsletter for this browser session.' : 'Sample page-view counts for the studio dashboard.'}>
    {management ? <>
      <form className="studio-detail-form" onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        drafts.unshift({ id: crypto.randomUUID(), subject: String(data.get('subject')), body: String(data.get('body')) });
        setMessages([...drafts]);
        event.currentTarget.reset();
        setNotice('Newsletter draft saved for this preview.');
      }}>
        <label>Newsletter subject<input name="subject" required maxLength={200} /></label>
        <label>Message<textarea name="body" required maxLength={50000} /></label>
        <button className="admin-button admin-button-red">Save Newsletter Draft</button>
      </form>
      {messages.map(message => <details key={message.id}>
        <summary>{message.subject}</summary>
        <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{message.body}</pre>
      </details>)}
      {notice && <p role="status">{notice}</p>}
    </> : <>
      <div className="studio-stat-grid">
        <AdminStat label="Page views" value={sampleViews.reduce((sum, row) => sum + row.views, 0)} caption="Sample daily page views" />
      </div>
      <div className="studio-table-wrap"><table className="studio-table">
        <thead><tr><th>Date</th><th>Page</th><th>Views</th></tr></thead>
        <tbody>{sampleViews.map(row => <tr key={row.path}><td>{row.day}</td><td>{row.path}</td><td>{row.views}</td></tr>)}</tbody>
      </table></div>
    </>}
  </AdminPanel>;
}

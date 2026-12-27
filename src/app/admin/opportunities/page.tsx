'use client';
import { useState } from 'react';
import Link from 'next/link';
import { countries } from '@/src/utils/countryNavigation';
import { currentListings, validateListing, type Listing } from '@/src/editorial/engine';
import entries from '@/src/editorial/listings.json';
import '@/src/styles/company-pages.css';

const key = 'worldlane.listing-drafts.v1';
const empty: Listing = {
  id: '',
  canonicalId: '',
  title: '',
  country: 'Australia',
  audience: 'study',
  kind: 'intake',
  organization: '',
  location: '',
  summary: '',
  requirements: '',
  instructions: '',
  terms: {},
  source: '',
  application: '',
  opens: '',
  closes: '',
  reviewed: '',
  reviewer: '',
  status: 'draft',
};
export default function Review() {
  const [text, setText] = useState(JSON.stringify(entries, null, 2));
  const [feedback, setFeedback] = useState('');
  function run(action: 'add' | 'save' | 'check' | 'export' | 'restore', now: number) {
    try {
      if (action === 'restore') {
        setText(localStorage.getItem(key) || JSON.stringify(entries, null, 2));
        setFeedback('Local draft restored.');
        return;
      }
      if (action === 'save') {
        localStorage.setItem(key, text);
        setFeedback('Draft saved to this browser.');
        return;
      }
      const data: Listing[] = JSON.parse(text);
      if (!Array.isArray(data)) throw Error('Enter a JSON array.');
      if (action === 'add') {
        setText(JSON.stringify([...data, empty], null, 2));
        setFeedback('New draft added.');
        return;
      }
      const ids = new Set<string>();
      data.forEach((item, i) => {
        if (action === 'export' && item?.status === 'draft') return;
        const problem = validateListing(item, countries);
        if (problem) throw Error('Row ' + (i + 1) + ' — ' + problem);
        if (ids.has(item.id)) throw Error('Duplicate slug ' + item.id);
        ids.add(item.id);
        if (Date.parse(item.reviewed) > now) throw Error('Review date is in the future.');
      });
      const active = currentListings(data, countries, now);
      setFeedback(
        active.length +
          ' unique openings now. ' +
          (action === 'export' ? ids.size : data.length) +
          ' records checked. Validation cannot verify the source for you.',
      );
      if (action === 'export') {
        const file = new Blob(
          [
            JSON.stringify(
              data.filter((i) => i.status !== 'draft'),
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        );
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = 'listings.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : 'Unable to process records.');
    }
  }
  return (
    <main className="max-w-4xl mx-auto p-6">
      <Link href="/admin" className="underline">
        Back to Studio
      </Link>
      <h1 className="text-4xl my-6">Opportunity review</h1>
      <p>
        Browser drafts only. Verify the original notice and application link manually. Use a public reviewer
        credit. Do not enter personal applicant data.
      </p>
      <p className="my-4">
        Use job, intake, scholarship or training. Assign a unique id and reuse the canonicalId for the same
        posting or intake session. Include time zones on dates. Record amounts with currency and period in
        terms. Mark reviewed records approved, closed or withdrawn. Keep incomplete items in draft.
      </p>
      <div className="company-form">
        <input
          aria-label="Import JSON"
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.currentTarget.files?.[0];
            if (file) setText(await file.text());
          }}
        />
        <textarea
          aria-label="Opportunity data"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFeedback('');
          }}
          style={{ height: '40vh' }}
        />
        <div className="flex flex-wrap gap-3">
          {(['add', 'save', 'restore', 'check', 'export'] as const).map((a, i) => (
            <button key={a} className="company-button" onClick={() => run(a, Date.now())}>
              {['Add draft', 'Save locally', 'Restore draft', 'Validate', 'Export reviewed'][i]}
            </button>
          ))}
        </div>
        <p role="status">{feedback}</p>
      </div>
      <p>
        Export excludes drafts. Publish through a reviewed change to src/editorial/listings.json followed by a
        static build. No live changes are made here.
      </p>
    </main>
  );
}

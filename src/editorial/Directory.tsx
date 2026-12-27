'use client';
import { Suspense, useState } from 'react';
import { MainLayout } from '@/src/layouts/MainLayout';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { useSite } from '@/src/components/SiteProvider';
import { ArticleCard } from '@/src/components/ArticleCard';
import { countries } from '@/src/utils/countryNavigation';
import { matchesQuery } from './engine';
import { useSearchParams } from 'next/navigation';
import { useBookmarks } from './Resources';
import '@/src/styles/category-pages.css';
import '@/src/styles/company-pages.css';

export function Directory() {
  return (
    <Suspense fallback={null}>
      <Results />
    </Suspense>
  );
}
function Results() {
  const params = useSearchParams();
  const edition = useSite()?.edition;
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState(
    countries.find((c) => c.label === params.get('country'))?.label || '',
  );
  const [filter, setType] = useState(params.get('saved') === '1' ? 'saved' : 'open');
  const [limit, setLimit] = useState(9);
  const saved = useBookmarks();
  const mode = edition?.audience.mode;
  const type =
    (mode === 'study' && filter === 'job') || (mode === 'work' && ['intake', 'scholarship'].includes(filter))
      ? 'open'
      : filter;
  const pool = edition?.pool || [];
  const selected = pool.filter(
    (a) =>
      (!country || a.destinationName === country || !a.destinationName) &&
      matchesQuery(query, [a.title, a.excerpt, a.content || '', ...a.tags]),
  );
  const results = selected.filter((a) =>
    type === 'saved'
      ? saved.includes(a.slug)
      : type === 'guides'
        ? !a.source
        : type === 'sources'
          ? a.source && !a.listing
          : type === 'open'
            ? a.listing
            : a.listing?.kind === type,
  );
  const fallback = pool.filter((a) => a.source && !a.listing && (!country || country === a.destinationName));
  return (
    <MainLayout>
      {({ onSelectArticle }) => (
        <div className="category-page">
          <SectionWrapper className="category-hero">
            <h1>
              {mode === 'study'
                ? 'Study opportunities'
                : mode === 'work'
                  ? 'Work opportunities'
                  : 'Opportunities'}
            </h1>
            <div className="category-subnav flex-wrap" onChange={() => setLimit(9)}>
              <select
                aria-label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value as typeof country)}
              >
                <option value="">All countries</option>
                {countries.map((c) => (
                  <option key={c.href}>{c.label}</option>
                ))}
              </select>
              <select aria-label="Resource type" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="open">Open opportunities</option>
                {mode !== 'work' && (
                  <>
                    <option value="intake">Intakes</option>
                    <option value="scholarship">Scholarships</option>
                  </>
                )}
                {mode !== 'study' && <option value="job">Jobs</option>}
                <option value="training">Training</option>
                <option value="sources">Official directories</option>
                <option value="guides">Preparation guides</option>
                <option value="saved">Bookmarks</option>
              </select>
              <input
                type="search"
                className="min-w-0 flex-auto"
                value={query}
                aria-label="Search resources"
                placeholder="Search by topic or organization"
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {!results.length && (
              <p role="status">
                {type === 'saved'
                  ? 'No matching bookmarks.'
                  : type === 'open'
                    ? 'No reviewed openings match this selection. Check the official directories below.'
                    : 'No matching resources.'}
              </p>
            )}
            <div className="category-more-rows">
              {Array.from({ length: Math.ceil(Math.min(results.length, limit) / 3) }, (_, row) => (
                <div className="editorial-three" key={row}>
                  {results.slice(row * 3, row * 3 + 3).map((a) => (
                    <ArticleCard
                      editorial
                      article={a}
                      key={a.id}
                      onClick={onSelectArticle}
                      showExcerpt={false}
                    />
                  ))}
                </div>
              ))}
            </div>
            {limit < results.length && (
              <div className="category-load-more">
                <button onClick={() => setLimit(limit + 9)}>Load more</button>
              </div>
            )}
            {!results.length && type === 'open' && (
              <div className="editorial-section">
                {fallback.map((a) => (
                  <p className="py-2" key={a.id}>
                    <a className="underline" href={'/articles/' + a.slug}>
                      {a.destinationName} · {a.source?.name}
                    </a>
                  </p>
                ))}
              </div>
            )}
          </SectionWrapper>
        </div>
      )}
    </MainLayout>
  );
}

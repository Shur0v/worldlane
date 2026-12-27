'use client';
import { matchesQuery } from '@/src/editorial/engine';

import { AnimatedTitle } from './AnimatedTitle';

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowUpRight, BookOpen } from 'lucide-react';
import { Article } from '@/src/data/articles';
import { useSite } from './SiteProvider';
import { countries } from '@/src/utils/countryNavigation';
import { SiteLink } from './SiteLink';
import { CategoryLabel } from './CategoryLabel';
import { AuthorInfo } from './AuthorInfo';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
}

export function SearchModal({ isOpen, onClose, onSelectArticle }: SearchModalProps) {
  const site = useSite();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const trigger = document.activeElement;
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
        if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const term = query.trim().toLowerCase();
  const destinations = term ? countries.filter(country => country.label.toLowerCase().includes(term)) : [];
  const searchableArticles = site?.articles || [];
  const filteredArticles = query.trim()
    ? searchableArticles.filter((article) => {
        return matchesQuery(term,[article.title,article.excerpt,article.content||'',article.categoryLabel,...article.tags]);
      })
    : searchableArticles.slice(0, 4);

  return (
    <div role="dialog" aria-label="Search Worldlane" onKeyDown={e => { if (e.key === 'Escape') handleClose(); }} className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[var(--surface)] w-full max-w-3xl rounded-none shadow-2xl border border-neutral-300 dark:border-neutral-700 overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="p-4 sm:p-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-neutral-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search countries, articles and topics"
            placeholder="Search countries, articles and topics..."
            className="w-full bg-transparent text-base sm:text-lg font-serif text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-hidden"
          />
          <button
            onClick={handleClose}
            className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Close Search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Results / Trending Suggestions */}
        <div className="overflow-y-auto p-4 sm:p-6 divide-y divide-neutral-200/80 dark:divide-neutral-800">
          <div className="pb-3 text-[11px] font-sans uppercase tracking-[0.2em] text-neutral-400 font-semibold flex items-center justify-between">
            <span>{query.trim() ? `Search Results (${filteredArticles.length + destinations.length})` : 'Recent Highlights'}</span>
            {!query.trim() && <span>AI Hunt coming soon</span>}
          </div>

          {destinations.map(country => (
            <SiteLink key={country.href} href={country.href} onClick={handleClose}
              className="flex items-center justify-between py-4">
              {country.label}<span className="text-xs">Country guide</span>
            </SiteLink>
          ))}
          {filteredArticles.length + destinations.length === 0 ? (
            <div className="py-12 text-center text-neutral-500">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-neutral-400 stroke-1" />
              <p className="font-serif text-base text-neutral-700 dark:text-neutral-300">No results for &ldquo;{query}&rdquo;</p>
              <p className="text-xs text-neutral-400 mt-1">Try a country name or a shorter keyword.</p>
            </div>
          ) : (
            filteredArticles.map((article) => (
              <div
                key={article.id} tabIndex={0} role="link"
                onKeyDown={e=>{if(e.key==='Enter') e.currentTarget.click();}}
                onClick={() => {
                  onSelectArticle(article);
                  handleClose();
                }}
                className="story-card py-4 group cursor-pointer flex items-start justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-900/50 px-2 -mx-2 transition-colors"
              >
                <div className="space-y-1">
                  <CategoryLabel label={article.kicker || article.categoryLabel} />
                  <h4 className="font-display text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 group-hover:underline underline-offset-4">
                    <AnimatedTitle>{article.title}</AnimatedTitle>
                  </h4>
                  <AuthorInfo authorId={article.authorId} publishedAt={article.editorialDate || article.publishedAt} readTime={article.readTime} />
                </div>
                <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors shrink-0 mt-1" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

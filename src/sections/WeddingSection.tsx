'use client';

import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { Article, ARTICLES } from '@/src/data/articles';
import { ArrowRight } from 'lucide-react';

interface WeddingSectionProps {
  onSelectArticle: (article: Article) => void;
}

export function WeddingSection({ onSelectArticle }: WeddingSectionProps) {
  const weddingArticles = ARTICLES.filter((a) => a.category === 'weddings');

  return (
    <SectionWrapper
      id="weddings"
      className="bg-[var(--paper)] py-10 sm:py-14 border-b border-neutral-200/60 dark:border-neutral-850"
    >
      <div className="flex items-center justify-between pb-4 mb-6 sm:mb-8 border-b border-neutral-200/80 dark:border-neutral-800">
        <div>
          <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-[color:var(--accent)] font-semibold block mb-0.5">
            Couture, Heritage & Ceremonies
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight uppercase text-neutral-950 dark:text-neutral-50">
            Worldlane Weddings
          </h2>
        </div>
        <a
          href="#weddings"
          className="text-xs font-serif italic text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white flex items-center gap-1 transition-colors"
        >
          <span>All Weddings</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {weddingArticles.map((article) => (
          <ArticleCard
            key={article.id}
            article={article}
            aspectRatio="16/9"
            onClick={onSelectArticle}
            showExcerpt={true}
          />
        ))}
      </div>
    </SectionWrapper>
  );
}

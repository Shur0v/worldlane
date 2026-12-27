'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Share2, Bookmark, Check, Volume2, ArrowLeft } from 'lucide-react';
import { Article } from '@/src/data/articles';
import { AUTHORS } from '@/src/data/authors';
import { CategoryLabel } from './CategoryLabel';
import { formatEditorialDate } from '@/src/utils/date';
import { ImageCard } from './ImageCard';

interface ArticleModalProps {
  article: Article | null;
  onClose: () => void;
}

export function ArticleModal({ article, onClose }: ArticleModalProps) {
  const [copied, setCopied] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    if (article) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [article]);

  if (!article) return null;

  const author = AUTHORS[article.authorId] || AUTHORS['icona-editorial'];

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 backdrop-blur-xs p-0 sm:p-4">
      {/* Modal Container */}
      <div className="bg-[var(--surface)] text-neutral-900 dark:text-neutral-100 w-full max-w-4xl min-h-screen sm:min-h-0 sm:max-h-[92vh] sm:border border-neutral-300 dark:border-neutral-800 shadow-2xl flex flex-col relative overflow-hidden">
        
        {/* Sticky Utility Bar inside Reader */}
        <div className="sticky top-0 z-20 bg-[var(--surface)]/95 backdrop-blur-md px-4 sm:px-8 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 text-xs font-sans uppercase tracking-widest text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Magazine</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPlayingAudio(!isPlayingAudio)}
              className={`p-1.5 transition-colors cursor-pointer ${
                isPlayingAudio
                  ? 'text-[color:var(--accent)]'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
              title="Listen to Audio Story"
            >
              <Volume2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 transition-colors cursor-pointer ${
                isBookmarked
                  ? 'text-[color:var(--accent)] fill-[var(--accent)]'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
              title="Save to Reading List"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={handleShare}
              className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer relative"
              title="Share Story"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              {copied && (
                <span className="absolute -bottom-6 right-0 bg-neutral-900 text-white text-[10px] px-2 py-0.5 whitespace-nowrap shadow-xs">
                  Link copied!
                </span>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer ml-2"
              aria-label="Close Story"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Content */}
        <div className="overflow-y-auto px-4 sm:px-12 lg:px-16 py-8 sm:py-12 space-y-8">
          {/* Header Metadata & Title */}
          <div className="max-w-2xl mx-auto space-y-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <CategoryLabel label={article.kicker || article.categoryLabel} />
              {article.issueId && (
                <>
                  <span className="text-neutral-300 dark:text-neutral-700">•</span>
                  <span className="text-xs font-sans uppercase tracking-widest text-[color:var(--accent)] font-semibold">
                    Issue 14
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 leading-[1.15] text-balance">
              {article.title}
            </h1>

            <p className="font-serif text-base sm:text-lg text-neutral-600 dark:text-neutral-300 italic leading-relaxed text-balance">
              {article.excerpt}
            </p>

            {/* Author Byline Lockup */}
            <div className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800 flex items-center justify-center gap-4 text-xs text-neutral-500">
              <div className="w-10 h-10 rounded-full overflow-hidden relative shrink-0">
                <Image
                  src={author.avatar}
                  alt={author.name}
                  width={40}
                  height={40}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="text-left">
                <span className="font-medium text-neutral-900 dark:text-neutral-100 block">
                  {author.name}
                </span>
                <span>{author.role} • {formatEditorialDate(article.editorialDate || article.publishedAt)} • {article.readTime}</span>
              </div>
            </div>
          </div>

          {/* Featured Visual */}
          <div className="w-full relative my-6">
            <div className="aspect-[16/9] sm:aspect-[21/9] overflow-hidden">
              <ImageCard
                src={article.heroImage}
                alt={article.title}
                aspectRatio="auto"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[11px] font-serif italic text-neutral-500 dark:text-neutral-400 mt-2 text-center">
              Photography courtesy of WORLDLANE Visual Archive & Ateliers.
            </p>
          </div>

          {/* Reading Column with 65-75ch constraint */}
          <div className="max-w-2xl mx-auto space-y-6 text-neutral-800 dark:text-neutral-200 font-serif text-base sm:text-lg leading-[1.8]">
            {article.content ? (
              article.content.split('\n\n').map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-neutral-900 dark:first-letter:text-neutral-100'
                      : ''
                  }
                >
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-neutral-900 dark:first-letter:text-neutral-100">
                {article.excerpt}
              </p>
            )}

            {/* Editorial Pull Quote */}
            <div className="my-8 py-6 px-6 border-l-2 border-[var(--accent)] bg-neutral-100/60 dark:bg-neutral-800/40">
              <p className="font-serif italic text-xl sm:text-2xl text-neutral-900 dark:text-neutral-100 leading-snug">
                &ldquo;Our heritage is thousands of years old. What we are doing now is translating our ancestral vocabulary into the global contemporary present.&rdquo;
              </p>
              <span className="text-xs uppercase tracking-widest font-sans font-semibold text-neutral-500 mt-3 block">
                — WORLDLANE Curatorial Statement
              </span>
            </div>

            <p>
              As the digital age collapses distances, the conversation around South Asian fashion is expanding exponentially. What was once confined to family gatherings or festive occasions is now being photographed on streets across the world, discussed in museum halls, and worn by international tastemakers.
            </p>
          </div>

          {/* Tags */}
          <div className="max-w-2xl mx-auto pt-6 border-t border-neutral-200 dark:border-neutral-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-neutral-400 font-semibold mr-2">
                Filed under:
              </span>
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-sans text-neutral-700 dark:text-neutral-300 hover:text-[color:var(--accent)] transition-colors cursor-pointer"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

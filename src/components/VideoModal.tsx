'use client';

import React, { useEffect } from 'react';
import { X, Play, Clock, Share2 } from 'lucide-react';
import { Article } from '@/src/data/articles';

interface VideoModalProps {
  article: Article | null;
  onClose: () => void;
}

export function VideoModal({ article, onClose }: VideoModalProps) {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-[#121F2E] text-white w-full max-w-4xl border border-neutral-800 shadow-2xl relative overflow-hidden flex flex-col">
        {/* Top Header */}
        <div className="p-4 flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#ff999e] animate-pulse" />
            <span className="text-xs uppercase tracking-widest font-sans font-semibold text-neutral-300">
              Worldlane video preview
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#a7bdd0] hover:text-white transition-colors cursor-pointer"
            aria-label="Close Video"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player Box */}
        <div className={`relative bg-black w-full overflow-hidden flex items-center justify-center ${article.videoFormat === 'story' ? 'aspect-[9/16] max-h-[65dvh]' : 'aspect-[16/9]'}`}>
          {article.videoUrl ? (
            <video
              src={article.videoUrl}
              poster={article.thumbnail?.src || article.heroImage}
              playsInline
              preload="none"
              controls
              autoPlay
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="text-center p-8">
              <Play className="w-12 h-12 text-[#59DDC1] mx-auto mb-2" />
              <p className="font-serif text-lg">This film is coming soon.</p>
            </div>
          )}
        </div>

        {/* Video Info */}
        <div className="p-6 space-y-2">
          <div className="flex items-center gap-3 text-xs text-[#a7bdd0] font-sans">
            <span className="text-[#59DDC1] uppercase font-semibold tracking-wider">
              {article.kicker || 'Short Film'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.videoDuration || '05:30'}
            </span>
          </div>
          <h3 className="font-display text-2xl font-bold text-[#f0f5fa]">
            {article.title}
          </h3>
          <p className="text-sm text-[#a7bdd0] leading-relaxed max-w-2xl">
            {article.excerpt}
            {'scope' in article && <> <a className="underline" href={'/articles/'+article.slug}>Read the guide</a> · Illustrative footage</>}
          </p>
        </div>
      </div>
    </div>
  );
}

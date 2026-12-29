'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/src/utils/cn';
import { Camera } from 'lucide-react';
import { useImageFrame } from './ImagePositionScope';
import { useDesignPreviewPath } from './SiteProvider';
import type { ImageSize } from '@/src/data/imagePositions';

interface ImageCardProps {
  src: string;
  alt: string;
  aspectRatio?: '4/3' | '16/9' | '3/4' | '1/1' | 'auto';
  className?: string;
  imageClassName?: string;
  objectPosition?: string;
  priority?: boolean;
  sizes?: string;
  categoryHint?: string;
  crop?: React.CSSProperties;
  frame?: ImageSize;
  imageSection?: string;
  imagePosition?: string;
  decorative?: boolean;
  useFrame?: boolean;
}

export function ImageCard({
  src,
  alt,
  aspectRatio = '4/3',
  className,
  imageClassName,
  objectPosition,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  categoryHint,
  crop,
  frame,
  imageSection,
  imagePosition,
  decorative = false,
  useFrame = true,
}: ImageCardProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const reference = useDesignPreviewPath();
  const editorial = !reference && /^\/images\/editorial\/(features|commons|plates)\//.test(src);
  const scopedFrame = useImageFrame(imageSection, imagePosition);
  const ratio = frame || (useFrame && !decorative ? scopedFrame : undefined);
  const designedArtwork = reference || decorative || src.startsWith('/images/');
  const designCrop = designedArtwork ? crop : undefined;

  const aspectClassMap = {
    '4/3': 'aspect-[4/3]',
    '16/9': 'aspect-[16/9]',
    '3/4': 'aspect-[3/4]',
    '1/1': 'aspect-square',
    'auto': '',
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-neutral-100 dark:bg-neutral-800 transition-colors duration-200',
        aspectClassMap[aspectRatio],
        className
      )}
      data-image-frame={ratio ? `${ratio[0]}:${ratio[1]}` : undefined}
      data-design-crop={designCrop ? 'true' : undefined}
      style={ratio ? { aspectRatio: `${ratio[0]} / ${ratio[1]}`, height: 'auto', minHeight: 0 } : undefined}
    >
      {/* Fallback & Loading Background Canvas */}
      {(!src || failedSource === src) ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-stone-100 via-neutral-100 to-stone-200 dark:from-neutral-800 dark:via-neutral-900 dark:to-neutral-950 border border-neutral-200/60 dark:border-neutral-700/40">
          <Camera className="w-8 h-8 text-neutral-400 dark:text-neutral-500 mb-2 stroke-[1.2]" />
          <span className="text-[11px] font-sans uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
            {categoryHint || 'WORLDLANE Editorial'}
          </span>
          <span className="text-xs font-serif text-neutral-600 dark:text-neutral-300 mt-1 line-clamp-2 max-w-xs">
            {alt}
          </span>
        </div>
      ) : (
        <>
          <Image
            src={src}
            alt={alt}
            fill={!designCrop}
            width={designCrop ? 1300 : undefined}
            height={designCrop ? 1300 : undefined}
            // Crop boxes may change the visible framing, never the photo's proportions.
            style={designCrop ? {
              position: 'absolute',
              width: '100%',
              maxWidth: 'none',
              left: 0,
              ...designCrop,
              bottom: 'auto',
              right: 'auto',
              objectFit: 'cover',
              objectPosition: objectPosition || 'center',
            } : { objectFit: 'cover', objectPosition: objectPosition || (designedArtwork ? 'center' : 'center top') }}
            sizes={sizes}
            priority={priority}
            referrerPolicy="no-referrer"
            onError={() => setFailedSource(src)}
            className={cn(
              editorial && !src.endsWith('.svg') && 'brightness-[1.015] contrast-[1.025] saturate-[0.97]',
              reference && 'object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]',
              imageClassName
            )}
          />
          {editorial && (
            <span aria-hidden="true" className="pointer-events-none absolute"
              style={{ right: '4%', bottom: '6%', width: 'clamp(42px, 16%, 108px)', aspectRatio: '490 / 130',
                filter: 'drop-shadow(0 1px 3px #081a2dcc)', opacity: 0.84 }}>
              <span className="absolute inset-0 bg-white"
                style={{ mask: 'url(/images/branding/worldlane-logo.svg) center / contain no-repeat' }} />
            </span>
          )}
          {/* Subtle editorial photo overlay sheen */}
          <div className="absolute inset-0 bg-neutral-900/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </>
      )}
    </div>
  );
}

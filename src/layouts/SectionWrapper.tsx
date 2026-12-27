'use client';
import React from 'react';
import { useManagedPage } from '@/src/components/SiteProvider';
import { cn } from '@/src/utils/cn';
import { ImagePositionScope, useImageSection } from '@/src/components/ImagePositionScope';

interface SectionWrapperProps {
  id?: string;
  className?: string; // Outer section class (background, borders, py)
  innerClassName?: string; // Inner container class (custom gaps, alignment)
  children: React.ReactNode;
  as?: 'section' | 'div' | 'header' | 'footer' | 'nav';
}

/**
 * Universal SectionWrapper Enforcing the 1300px Maximum-Width Rule
 * <section className="w-full ...">
 *   <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 ...">
 *      ...
 *   </div>
 * </section>
 */
export function SectionWrapper({
  id,
  className,
  innerClassName,
  children,
  as: Component = 'section',
}: SectionWrapperProps) {
  const page = useManagedPage();
  const sequence = page?.path !== '/' ? page?.content?.sections?.split('\n').map(key => key.trim()).filter(Boolean) : undefined;
  const keys = [id, ...(className || '').split(' ')].filter((key): key is string => !!key);
  const imageSection = useImageSection(keys);
  const order = sequence?.findIndex(key => keys.includes(key) || id === 'issue-archive' && key === 'magazine-covers'
    || id === 'magazine-cover' && key === 'hero');
  if (sequence?.length && keys.length && Component === 'section' && order === -1) return null;
  return (
    <Component
      id={id}
      data-section-key={id || (className || '').split(' ').find(key => key !== 'editorial-section')}
      style={order !== undefined && order >= 0 ? { order } : undefined}
      className={cn(
        'w-full transition-colors duration-200',
        className
      )}
    >
      <div
        className={cn(
          'section-wrapper max-w-[1364px] mx-auto px-4 sm:px-6 lg:px-8 w-full',
          (Component === 'header' || Component === 'nav') && 'max-w-[1300px]',
          innerClassName
        )}
      >
        {imageSection ? <ImagePositionScope section={imageSection}>{children}</ImagePositionScope> : children}
      </div>
    </Component>
  );
}

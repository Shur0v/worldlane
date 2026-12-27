import React from 'react';
import Image from 'next/image';
import { cn } from '@/src/utils/cn';
import { AUTHORS } from '@/src/data/authors';
import { formatEditorialDate } from '@/src/utils/date';

interface AuthorInfoProps {
  authorId: string;
  publishedAt?: string;
  readTime?: string;
  className?: string;
  showAvatar?: boolean;
}

export function AuthorInfo({
  authorId,
  publishedAt,
  readTime,
  className,
  showAvatar = false,
}: AuthorInfoProps) {
  const author = AUTHORS[authorId] || AUTHORS['icona-editorial'];

  return (
    <div className={cn('flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 font-sans', className)}>
      {showAvatar && (
        <div className="w-5 h-5 relative rounded-full overflow-hidden shrink-0">
          <Image
            src={author.avatar}
            alt={author.name}
            width={20}
            height={20}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>
      )}
      <span className="italic">By {author.name}</span>
      {publishedAt && (
        <>
          <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-600">•</span>
          <span>{formatEditorialDate(publishedAt)}</span>
        </>
      )}
      {readTime && (
        <>
          <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-600">•</span>
          <span>{readTime}</span>
        </>
      )}
    </div>
  );
}

'use client';

import type { ComponentProps } from 'react';
import Link from 'next/link';
import { useDesignPreviewPath } from './SiteProvider';
import { categoryDesignLink } from '@/src/utils/categoryDesign';

export function SiteLink({ href, prefetch, ...props }: ComponentProps<typeof Link>) {
  const preview = useDesignPreviewPath();
  const designHref = preview && typeof href === 'string' ? categoryDesignLink(href) : undefined;
  return <Link {...props} href={designHref || href} prefetch={preview ? false : prefetch} />;
}

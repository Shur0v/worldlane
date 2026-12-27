'use client';

import { SiteLink as Link } from './SiteLink';
import { useSitePathname } from './SiteProvider';
import type { AudienceNavigation } from '@/src/hooks/useAudience';
import '@/src/styles/navigation.css';

interface NavigationProps {
  audience: AudienceNavigation;
  onSelectCategory?: (category: string) => void;
}

export function Navigation({ audience, onSelectCategory }: NavigationProps) {
  const pathname = useSitePathname();
  return (
    <nav className="site-navigation" aria-label="Countries" data-mode={audience.mode}>
      <div className="site-navigation-scroll no-scrollbar">
        <ul>
          {audience.items.map(({ href, label }) => (
            <li key={href} className="shrink-0">
              <Link
                href={href + audience.query}
                onClick={() => onSelectCategory?.(href.slice(1))}
                className="site-navigation-link"
                aria-current={pathname === href ? 'page' : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

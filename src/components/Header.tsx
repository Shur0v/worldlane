'use client';

import { CircleUserRound, Search, Sparkles } from 'lucide-react';
import { SiteLink as Link } from './SiteLink';
import type { AudienceNavigation } from '@/src/hooks/useAudience';
import { audiences } from '@/src/utils/countryNavigation';
import '@/src/styles/navigation.css';

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  audience: AudienceNavigation;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

// Reuse the existing exported Figma assets at their intrinsic SVG dimensions.
function HeaderIcon({ name }: { name: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="site-header-icon" src={`/images/home/${name}.svg`} alt="" />;
}

export function Header({ onOpenMenu, onOpenSearch, audience, theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="site-header">
      <button type="button" className="site-header-wordmark" onClick={onOpenMenu}
        aria-label="Worldlane - Open navigation menu" aria-haspopup="dialog" title="Open menu" />
      <button type="button" onClick={onOpenSearch} className="site-header-search" aria-label="Search Worldlane">
        <Search size={18} strokeWidth={1.7} aria-hidden="true" />
        <span>Search<span className="search-brand"> Worldlane</span></span>
        <span className="hunt-label"><Sparkles size={15} aria-hidden="true" />AI Hunt</span>
      </button>
      <div className="site-header-end">
        <Link href="/profile" className="site-header-profile"
          aria-label="My profile" title="My profile">
          <CircleUserRound size={24} strokeWidth={1.55} aria-hidden="true" />
        </Link>
        <span className="site-header-divider" aria-hidden="true" />
        <button onClick={onToggleTheme} className="site-header-theme" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} aria-pressed={theme === 'dark'}>
          <HeaderIcon name="e9360" />
        </button>
        <div className="audience-switch" role="radiogroup" aria-label="Explore by audience">
          {audience.demo && <small>Demo</small>}
          {audiences.map(mode => (
            <label key={mode}>
              <input type="radio" name="worldlane-audience" value={mode}
                checked={mode === audience.mode} onChange={() => audience.select(mode)} />
              <span>{mode[0].toUpperCase() + mode.slice(1)}</span>
            </label>
          ))}
        </div>
      </div>
    </header>
  );
}

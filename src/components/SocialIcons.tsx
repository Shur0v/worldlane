import React from 'react';
import { DesignIcon } from './DesignIcon';
import { SOCIAL_LINKS } from '@/src/data/menu';
import { cn } from '@/src/utils/cn';
import { useSite } from './SiteProvider';

interface SocialIconsProps {
  className?: string;
  variant?: 'text' | 'design' | 'footer';
}

export function SocialIcons({ className, variant = 'text' }: SocialIconsProps) {
  const site = useSite();
  if (variant !== 'text') {
    const icons =
      variant === 'footer'
        ? ['4dd33', '5cad9', 'b92a0', '7b207', '53afc']
        : ['31e76', '092ab', '66fe6', '33ccc', 'c2139'];
    const names = ['X', 'Facebook', 'YouTube', 'Instagram', 'LinkedIn'];
    const links = [
      'https://x.com',
      'https://facebook.com',
      site?.settings.youtube || 'https://youtube.com',
      site?.settings.instagram || 'https://instagram.com',
      'https://linkedin.com',
    ];
    return (
      <div className={cn('design-socials', className)}>
        {icons.map((icon, index) => (
          <a
            key={icon}
            href={links[index]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={names[index]}
          >
            <DesignIcon name={icon} />
          </a>
        ))}
      </div>
    );
  }
  return (
    <div
      className={cn(
        'flex items-center gap-4 text-neutral-600 dark:text-neutral-400',
        className,
      )}
    >
      {SOCIAL_LINKS.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs uppercase tracking-widest font-sans hover:text-neutral-950 dark:hover:text-white transition-colors"
          title={link.name}
        >
          {link.name}
        </a>
      ))}
    </div>
  );
}

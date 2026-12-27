'use client';
import React, { useState } from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { DesignIcon } from './DesignIcon';
import { useSite, useSitePathname } from './SiteProvider';
import { ImageCard } from './ImageCard';
import { advertisementsEnabled } from '@/src/utils/advertising';
import { useImageFrame, useImageSection } from './ImagePositionScope';

export function useAdvertisementsEnabled() {
  return advertisementsEnabled(useSite()?.settings);
}

export function EditorialShowcaseFrame({ className = '', label, advertisement, preview, children }: {
  className?: string;
  label?: string;
  advertisement?: boolean;
  preview?: boolean;
  children: React.ReactNode;
}) {
  const imageSection = useImageSection(['advertisement']);
  const frame = useImageFrame(imageSection === 'advertisement-2' ? imageSection : 'advertisement', 'photo');
  const Wrapper = advertisement ? 'aside' : 'div';
  return (
    <Wrapper className={`editorial-showcase-box ${className}`} aria-label={advertisement ? 'Editorial Showcase' : undefined} inert={preview}>
      {label && <span className="editorial-showcase-label">{label}</span>}
      <div className="editorial-showcase-space" style={frame ? { aspectRatio: frame.join(' / '), height: 'auto', minHeight: 0 } : undefined}>
        {children}
      </div>
    </Wrapper>
  );
}

export function Advertisement({
  className = '',
  label = false,
  small = false,
  icon,
  placement = 'inline',
  preview = false,
}: {
  className?: string;
  label?: boolean;
  small?: boolean;
  icon?: string;
  placement?: 'banner' | 'inline';
  preview?: boolean;
}) {
  const [dismissed, setDismissed] = useState(false);
  const site = useSite();
  const pathname = useSitePathname();
  if (!advertisementsEnabled(site?.settings)) return null;
  const campaign = site?.campaigns.find(item => {
    const target = item.fields.placement?.toLowerCase() || '';
    return target.includes(placement) && (!target.includes('homepage') || pathname === '/');
  });
  return (
    <EditorialShowcaseFrame className={className} label={label ? 'Advertisement' : undefined} preview={preview} advertisement>
      {!dismissed && campaign?.image && (
        <a href={campaign.fields.destination || '/advertize'} aria-label={campaign.title} style={{ position: 'absolute', inset: 0 }}>
          <ImageCard src={campaign.image} alt={campaign.fields.alt || campaign.title} aspectRatio="auto" useFrame={false} className="w-full h-full" />
        </a>
      )}
      {!dismissed && (
        <button aria-label="Dismiss" onClick={() => setDismissed(true)}>
          <DesignIcon
            name={
              icon || (small
                ? '8dd26'
                : className.includes('read-now-showcase') || className.includes('read-now-ad')
                  ? 'be8ae'
                  : 'f0019')
            }
          />
        </button>
      )}
    </EditorialShowcaseFrame>
  );
}

export function AdvertisementSection({
  compact = false,
  label = true,
  wrapperClassName,
  preview,
}: {
  compact?: boolean;
  label?: boolean;
  wrapperClassName?: string;
  preview?: boolean;
}) {
  if (!useAdvertisementsEnabled()) return null;
  const section = (
    <SectionWrapper
      className={
        compact ? 'editorial-showcase-section compact-showcase' : 'editorial-showcase-section'
      }
    >
      <Advertisement label={label} small placement="banner" preview={preview} />
    </SectionWrapper>
  );
  return wrapperClassName ? <div className={wrapperClassName}>{section}</div> : section;
}

'use client';
import React from 'react';
import Image from 'next/image';
import { SiteLink as Link } from './SiteLink';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { SocialIcons } from './SocialIcons';
import { useSite } from './SiteProvider';
const resources = [
  {
    title: 'Resources',
    links: [
      ['About WORLDLANE', '/about'],
      ['Contact', '/contact'],
      ['Career', '/career'],
      ['Subscription', '/subscription'],
      ['Privacy Policy', '/contact?department=Privacy'],
      ['Advertise', '/advertize'],
      ['Terms & Conditions', '/contact?department=Terms'],
      ['License', '/contact?department=Licensing'],
      ['Opportunities', '/opportunities'],
    ],
  },
];
export function Footer(_props: { onOpenSubscribe?: () => void }) {
  const site = useSite();
  const edition = site?.edition;
  const columns = [
    {
      title: 'Destinations',
      links: (edition?.audience.items || []).map((item) => [
        item.label,
        item.href + (edition?.audience.query || ''),
      ]),
    },
    {
      title: 'Explore',
      links: (edition?.pool || [])
        .filter((a) => !a.destinationName)
        .slice(0, 7)
        .map((a) => [a.categoryLabel, '/articles/' + a.slug]),
    },
    ...resources,
  ];
  return (
    <SectionWrapper as="footer" className="home-footer">
      <div className="footer-top">
        <div className="footer-columns">
          {columns.map((column) => (
            <div key={column.title}>
              <h4>{column.title}</h4>
              <ul>
                {column.links
                  .filter(
                    ([, href]) =>
                      !site?.pages.some((page) => page.path === href.split('#')[0] && !page.visible),
                  )
                  .map(([label, href]) => (
                    <li key={label}>
                      <Link href={href.startsWith('#') ? `/${href}` : href}>{label}</Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-contact">
          <SocialIcons variant="footer" />
          <a href={`mailto:${site?.settings.email || 'info@worldlane.example'}`}>
            {site?.settings.email || 'info@worldlane.example'}
          </a>
        </div>
      </div>
      {site?.settings.footerDescription && <p>{site.settings.footerDescription}</p>}
      <div className="footer-bottom">
        <Link href="/" className="footer-logo" aria-label="WORLDLANE home">
          <Image src="/images/branding/worldlane-logo.svg" alt="WORLDLANE" width={126} height={44} />
        </Link>
        <span>{site?.settings.footerCopyright || '© 2026 All Right Reserved by Reddevs'}</span>
      </div>
    </SectionWrapper>
  );
}

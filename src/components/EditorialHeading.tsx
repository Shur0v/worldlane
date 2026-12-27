import { useSite } from './SiteProvider';
import React from 'react';

export function EditorialHeading({
  children,
  controls,
}: {
  children: React.ReactNode;
  controls?: React.ReactNode;
}) {
  const edition = useSite()?.edition;
  const mode = edition?.audience.mode;
  const destination = edition?.country?.label;
  const names: Record<string, string> = {
    'latest in fashion':
      mode === 'work' ? 'Finding work' : mode === 'study' ? 'University admissions' : 'Explore opportunities',
    beauty: 'Application essentials',
    'worldlane classics': 'Preparation guides',
    'in the magazine': 'The Worldlane edit',
    'culture & lifestyle': 'Life abroad',
    'teen vogue': 'Plan your move',
    'latest blog': 'Latest guides',
    'latest videos': 'Video library',
    'off the cuff': 'Getting started',
    'in the bag': 'Document preparation',
    'worldlane world': 'Destination guides',
    'life in looks': 'Living abroad',
    'now serving': 'Practical advice',
    'diary of a model': 'Application planning',
  };
  const key = typeof children === 'string' ? children.trim().toLowerCase() : '';
  const heading = !edition
    ? children
    : key.startsWith('more in ') && destination
      ? 'More in ' + destination
      : key.startsWith('latest in ') && destination
        ? 'Latest in ' + destination
        : names[key] || children;
  return (
    <div className="editorial-heading">
      <h2>{heading}</h2>
      {controls}
    </div>
  );
}

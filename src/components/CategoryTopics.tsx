'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { builtInCategoryTopics, categoryTopicSlug } from '@/src/data/categoryTopics';
import { DesignIcon } from './DesignIcon';
import { useDesignPreviewPath, useSite } from './SiteProvider';
import { EditorialOverflow, useEditorialQueue } from './EditorialQueue';
import { ArticleCard } from './ArticleCard';
import { ImagePositionScope } from './ImagePositionScope';
import { imagePage, topicImageSection } from '@/src/data/imagePositions';
import { categoryPath } from '@/src/utils/contentPolicy';
import { articleHref } from '@/src/utils/articleNavigation';

function TopicCards({ section, category, title }: { section: string; category: string; title: string }) {
  const router = useRouter();
  const edition = useSite()?.edition;
  const position = category === 'icona-people' ? 'square' : category === 'video' ? 'content' : 'card';
  const cards = useEditorialQueue(section, position, []);
  const storyVideos = useEditorialQueue(section, 'story', []);
  const select = (article: { slug: string }) => router.push(articleHref(article.slug));
  if (edition && !cards.length)
    return (
      <p className="category-topic-empty" role="status">
        No reviewed openings are available here right now. Check the official directories for current
        listings.
      </p>
    );
  return (
    <ImagePositionScope section={section} exact>
      <div className="editorial-section category-topic-results" id={section}>
        <h2>{title}</h2>
        <div className="editorial-three">
          {cards.slice(0, edition ? undefined : 6).map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              imagePosition={position}
              editorial
              onClick={select}
            />
          ))}
        </div>
        {storyVideos.length > 0 && (
          <div className="editorial-three">
            {storyVideos.slice(0, 6).map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                imagePosition="story"
                editorial
                onClick={select}
              />
            ))}
          </div>
        )}
        <EditorialOverflow
          groups={[
            { position, items: cards, shown: 6 },
            { position: 'story', items: storyVideos, shown: 6 },
          ]}
          select={select}
        />
      </div>
    </ImagePositionScope>
  );
}

export function CategoryTopics({
  category,
  initialTopic = '',
  arrow = 'd6f38',
  onSubscribe,
  filter,
}: {
  category: string;
  initialTopic?: string;
  arrow?: string;
  onSubscribe?: () => void;
  filter?: { selected: string; onSelect: (topic: string) => void };
}) {
  const site = useSite();
  const reference = useDesignPreviewPath();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(initialTopic);
  const [open, setOpen] = useState('');
  const slug = categoryTopicSlug(category);
  const builtIn = builtInCategoryTopics(slug);
  const sections = new Map(builtIn);
  const edition = site?.edition;
  const labels = edition
    ? ['Open opportunities', ...new Set(edition.pool.map((a) => a.kicker || a.categoryLabel))]
    : (site?.categories.find((row) => categoryTopicSlug(row.slug) === slug)?.topics ??
      builtIn.map(([label]) => label));
  if (!labels.length) return null;
  const selected = edition ? (labels.includes(open) ? open : '') : (filter?.selected ?? active);
  const hasTopic = (label: string) =>
    !reference &&
    site?.articles.some((article) => {
      const topic = topicImageSection(label);
      const page = imagePage(slug);
      return (
        (article.destination?.page === page && article.destination.section === topic) ||
        article.shares?.some(
          (share) => share.destination.page === page && share.destination.section === topic,
        ) ||
        (!article.destination &&
          article.managed &&
          categoryPath(article.category) === page &&
          article.tags.includes(label))
      );
    });
  return (
    <>
      <div className="category-subnav">
        <button
          type="button"
          aria-label="Previous topics"
          onClick={() => track.current?.scrollBy({ left: -300, behavior: 'smooth' })}
        >
          <DesignIcon name={arrow} />
        </button>
        <div ref={track} className="category-topic-track no-scrollbar" aria-label="Category topics">
          {!edition && filter && (
            <button type="button" aria-pressed={!selected} onClick={() => filter.onSelect('')}>
              All stories
            </button>
          )}
          {labels.map((label) =>
            edition ? (
              <button
                type="button"
                key={label}
                aria-pressed={selected === label}
                onClick={() => setOpen(selected === label ? '' : label)}
              >
                {label}
              </button>
            ) : slug === 'magazine' && label === 'Subscribe' && !filter ? (
              <button type="button" key={label} onClick={onSubscribe}>
                {label}
              </button>
            ) : filter || hasTopic(label) || !sections.has(label) ? (
              <button
                type="button"
                key={label}
                aria-pressed={selected === label}
                onClick={() => {
                  (filter?.onSelect ?? setActive)(label);
                  if (!filter) setOpen((current) => (current === label ? '' : label));
                }}
              >
                {label}
              </button>
            ) : (
              <a
                key={label}
                href={`#${sections.get(label)}`}
                aria-current={selected === label ? 'true' : undefined}
                onClick={() => {
                  setOpen('');
                  setActive(label);
                }}
              >
                {label}
              </a>
            ),
          )}
        </div>
        <button
          type="button"
          className="category-topics-next"
          aria-label="Next topics"
          onClick={() => track.current?.scrollBy({ left: 300, behavior: 'smooth' })}
        >
          <DesignIcon name={arrow} />
        </button>
      </div>
      {edition && selected && (
        <TopicCards section={topicImageSection(selected)} category={slug} title={selected} />
      )}
      {!edition &&
        !filter &&
        open &&
        (hasTopic(open) ? (
          <TopicCards category={slug} section={topicImageSection(open)} title={open} />
        ) : (
          <p className="category-topic-empty" role="status">
            No stories under {open} yet.
          </p>
        ))}
    </>
  );
}

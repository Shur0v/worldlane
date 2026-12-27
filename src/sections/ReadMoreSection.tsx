import { useSite } from '@/src/components/SiteProvider';
import React from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { ArticleCard } from '@/src/components/ArticleCard';
import type { Article } from '@/src/data/articles';
import { fashion } from '@/src/data/home';

export function ReadMoreSection({ current, onSelectArticle }: { current?:string; onSelectArticle: (article: Article) => void }) {
  const items=useSite()?.edition?.pool.filter(a=>a.slug!==current && !a.destinationName).slice(3,6)||fashion;
  return <SectionWrapper className="editorial-section detail-read-more"><EditorialHeading>Read More</EditorialHeading><div className="editorial-three">{items.map(article => <ArticleCard key={article.id} editorial article={article} onClick={onSelectArticle} showExcerpt={false} />)}</div></SectionWrapper>;
}

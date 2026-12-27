'use client';
import { CategoryTopics } from "@/src/components/CategoryTopics";
import { MainLayout } from '@/src/layouts/MainLayout';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { ArticleCard } from '@/src/components/ArticleCard';
import { FeatureStory } from '@/src/components/FeatureStory';
import { EditorialOverflow, useEditorialQueue } from '@/src/components/EditorialQueue';
import { NewsletterSection } from './NewsletterSection';
import type { HomeArticle } from '@/src/data/home';
import '@/src/styles/category-pages.css';
export function GenericCategoryPage({ title, description, category, articles }: { title: string; description: string; category: string; articles: HomeArticle[] }) {
  const hero = useEditorialQueue('hero', 'lead', []);
  const latest = useEditorialQueue('latest', 'card', articles.filter(article => !article.destination));
  return <MainLayout category={category}>{({ onSelectArticle }) => <div className="category-page">
    <SectionWrapper id="hero" className="category-hero"><h1>{title}</h1><p>{description}</p><CategoryTopics category={category} />
      <FeatureStory article={hero[0]} onSelectArticle={onSelectArticle} />
      <EditorialOverflow groups={[{ position: 'lead', items: hero, shown: 1 }]} select={onSelectArticle} />
    </SectionWrapper>
    <SectionWrapper id="latest" className="editorial-section"><div className="editorial-three">
      {latest.slice(0, 6).map(article => <ArticleCard key={article.id} article={article} editorial onClick={onSelectArticle} />)}
    </div>{!latest.length && !hero.length && <p>New stories are on their way.</p>}
      <EditorialOverflow groups={[{ position: 'card', items: latest, shown: 6 }]} select={onSelectArticle} />
    </SectionWrapper><NewsletterSection /></div>}</MainLayout>;
}

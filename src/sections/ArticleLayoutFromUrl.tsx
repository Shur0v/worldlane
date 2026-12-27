'use client';
import { useSearchParams } from 'next/navigation';
import type { HomeArticle } from '@/src/data/home';
import { parseArticleLayout } from '@/src/utils/articleNavigation';
import { ArticleDetailPage } from './ArticleDetailPage';

export function ArticleLayoutFromUrl({ article }: { article: HomeArticle }) {
  const search = useSearchParams();
  const layout = article.readingLayout || parseArticleLayout(search.get('layout'));
  return <ArticleDetailPage key={layout} article={article} layout={layout} />;
}

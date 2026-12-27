import { ARTICLES } from './articles';
import { homeArticles, type HomeArticle } from './home';
import { categoryArticles } from './categoryPages';
import { editorialArticles } from './editorialPages';
import { mediaArticles } from './mediaPages';
import { weddingArticles } from './weddingsPage';
import { demoArticles } from './demoArticles';

export const articleCatalog: HomeArticle[] = [
  ...homeArticles,
  ...categoryArticles,
  ...editorialArticles,
  ...weddingArticles,
  ...mediaArticles,
  ...demoArticles,
  ...ARTICLES.filter(article => !homeArticles.some(home => home.id === article.id)),
];

export function findArticle(slug: string): HomeArticle | undefined {
  return articleCatalog.find(article => article.slug === slug || article.id === slug);
}

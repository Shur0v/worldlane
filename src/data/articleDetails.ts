import type { HomeArticle } from './home';
import { AUTHORS } from './authors';
import { formatEditorialDate } from '@/src/utils/date';
import { createArticleTemplate, paragraphsOf, type ArticleSection, type TextSection } from '@/src/utils/adminArticles';

export function detailContent(article: HomeArticle) {
  const isCover = article.id === 'sara-tendulkar' && !article.managed;
  const paragraphs = (article.content || article.excerpt || article.title).split('\n\n').filter(Boolean);
  return {
    isCover,
    title: isCover ? 'Sara Tendulkar believes in the existence of romantic soulmates—a beautiful notion to cherish.' : article.title,
    excerpt: isCover ? 'A new generation of designers, models and image-makers is redefining what contemporary Bangladeshi style looks like, balancing heritage, confidence and a distinctly modern point of view.' : article.excerpt,
    author: isCover ? 'Solomon' : article.readingLayout ? article.byline || '' : article.byline || AUTHORS[article.authorId]?.name || 'WORLDLANE Editorial',
    date: isCover ? 'Jun 28, 2026' : article.displayDate || formatEditorialDate(article.editorialDate || article.publishedAt),
    readTime: isCover ? '12 min read' : article.readTime,
    kicker: isCover ? 'Cover Story' : article.kicker || article.categoryLabel,
    intro: isCover ? coverCopy.intro : paragraphs.slice(0, 2),
    firstHeading: isCover ? 'Cocktail Wardrobe Trends' : article.kicker || article.categoryLabel,
    firstBody: isCover ? coverCopy.wardrobe : paragraphs[2] || article.excerpt,
    galleryBody: isCover ? coverCopy.photography : paragraphs[3] || '',
    secondHeading: isCover ? 'Street Photography' : 'In Focus',
    secondBody: isCover ? coverCopy.photography : paragraphs.slice(4).join('\n\n') || article.excerpt,
    ...article.detail,
  };
}

export function editableLegacyBody(article: HomeArticle, detail: ReturnType<typeof detailContent>): ArticleSection[] {
  const photos = detail.isCover ? [
    { src: '/images/home/16b06.webp', alt: 'Sara Tendulkar framed by white flowers' },
    { src: '/images/home/e609b.webp', alt: 'Sara Tendulkar holding a white blossom' },
    { src: '/images/home/19fb8.webp', alt: 'Sara Tendulkar in an embroidered dress' },
  ] : article.galleryImages || [];
  const image = (index: number) => photos[index] ? { ...photos[index], name: photos[index].alt || article.title } : null;
  const paragraphs = (parts: string[], key: string): TextSection[] => parts.map((text, index) => ({ id: `${key}-${index}`, kind: 'paragraph', text }));
  const rows = createArticleTemplate(1).map((row): ArticleSection => {
    switch (row.kind) {
      case 'intro': return { ...row, text: paragraphs(detail.intro, 'opening-copy') };
      case 'text': return { ...row, text: [{ id: 'section-heading', kind: 'heading', text: detail.firstHeading || '' },
        ...paragraphs(paragraphsOf(detail.firstBody || ''), 'section-copy')] };
      case 'gallery': return { ...row, images: [{ ...row.images[0], image: image(0) }, { ...row.images[1], image: image(1) }] };
      case 'paragraph': return { ...row, text: detail.galleryBody || '' };
      case 'split': return { ...row, photo: { ...row.photo, image: image(2) },
        text: [{ id: 'portrait-heading', kind: 'heading', text: detail.secondHeading || '' }, ...paragraphs(paragraphsOf(detail.secondBody || ''), 'portrait-copy')] };
      default: return row;
    }
  });
  return rows.concat(photos.slice(3).map((_, index) => ({ id: `legacy-image-${index}`, kind: 'image' as const, image: image(index + 3) })));
}

// Editorial copy supplied in the Figma detail-page designs.
export const coverCopy = {
  "intro": [
    "The sky is the colour of wet concrete when I reach the Tendulkar mansion in Bandra. It has been threatening to rain all morning, and the living room, furnished in soft neutral tones, is washed in the dullness of a typical Mumbai monsoon. A few minutes later, Sara Tendulkar walks in wearing an orange dress that cuts through the grey outside.",
    "We settle into the sofa and begin, as people sharing a first name often do: by talking about it. Meeting a namesake can elicit an irrational sense of kinship. Could this have been me in another life? The fantasy is harder to sustain with a surname that’s been printed across millions of replica jerseys and etched into a country’s collective consciousness.",
    "There was a brief period when the mighty Tendulkar name she held privately didn’t connect in her mind to the weight it carried publicly. At school, show-and-tell sometimes doubled as a cricket bulletin. One morning, after classmates announced Sachin Tendulkar’s latest century, Sara raised her hand and said, “My father has the same name.”"
  ],
  "wardrobe": "Between the rules of full-scale black tie and bridal wear, thc cocktail wardrobe enjoys a more fluid approach. Indo-wcstcrn separates, tailored blouses, and sculpted jackets create room for experimentation, Offstage by Qbik bets on unbridled glamour with fishtail skirts, crystal-dusted corsets, and embellished blazers. \"A standout addition to this season is the introduction of  beautifully pleated, hand-embroidered cummerbunds that tic thc cnscmblcs togcthcr with bespoke finesse,\" shc adds,",
  "photography": "Street photography exhibitions have gained increasing public attention as audiences continue to appreciate authentic depictions of everyday life captured through candid imagery. Many galleries have expanded their programming to include dedicated street photography showcases, reflecting growing demand for this particular artistic style. Photographers working within this genre often emphasize spontaneity and authenticity, capturing unscripted moments within public spaces. Curators note that audiences are frequently drawn to the relatable, human centered nature of street photography compared to more staged artistic forms. This growing appreciation reflects a broader cultural interest in storytelling that highlights ordinary, everyday human experiences. Many exhibitions have reported strong attendance numbers, further reinforcing this rising public interest."
};

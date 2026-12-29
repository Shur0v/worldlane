import type { HomeArticle } from './home';
import { articleReadTime, articleWordCount, createArticleTemplate, type AdminImage, type TextSection } from '@/src/utils/adminArticles';
import type { ArticleLayout } from '@/src/utils/articleNavigation';

const story = {
  morning: 'The morning light had yet to reach the courtyard when Rehana opened the door of her weaving room in Rupganj, Narayanganj. Bundles of thread lay sorted by colour on the floor, where her daughter had left them the night before. Today they would weave white flowers into a blue ground. The tea shop outside was just opening as the sound of the bamboo shuttle filled the room.',
  pattern: 'Rehana paused at the loom and pointed to where one flower ended and the next would begin. Each motif takes shape as she works a separate thread into the cloth. A flower that looks tiny from across the room can take several rows to finish. As the morning wore on, she checked the count with her brother at the neighbouring loom.',
  studio: 'At a small studio in Dhaka, designer Nira is testing a jacket cut from the same kind of cloth. Swatches sit on top of the paper pattern. Before cutting the handwoven fabric, she makes a version in plain cotton to see where the shoulder seam falls and whether the flower will still show when the sleeve is folded. Rehana helps her identify the parts of the cloth that can take the most strain.',
  price: 'The two also talk about price. Nira asks how long the order will take, how densely the design will be woven, and who will help make it. She pays a deposit and agrees on the extra time a change to the pattern would require. That gives Rehana room to finish the design as planned when a deadline gets close.',
  care: 'Later, Rehana unfolds the end of an old sari to show where she once repaired a loose thread beside a flower. The repair is almost impossible to spot. She remembers who wore the sari first and how many years it spent folded in a trunk. A care note tucked into the jacket could pass on some of that knowledge, including where to store it and who to ask for a repair.',
  evening: 'By late afternoon, a handful of flowers had appeared on the blue ground. The rest of the cloth would take several more days. Nobody had seen the finished jacket yet, but Rehana and Nira already knew what they wanted a customer to learn when it reached the shop: who wove the cloth and how long it took.',
  credits: 'Nira plans to include a small card with each jacket naming the workshop, the weavers and the cloth. A contact for repairs will go on the same card. The details give the buyer a way to trace the fabric and keep wearing it after the first seam needs attention.',
};

const paragraph = (id: string, text: string): TextSection => ({ id, kind: 'paragraph', text });
const heading = (id: string, text: string): TextSection => ({ id, kind: 'heading', text });

const samplePhotos: AdminImage[] = [
  { src: '/images/home/16b06.webp', name: 'WORLDLANE editorial portrait' },
  { src: '/images/home/e609b.webp', name: 'WORLDLANE portrait detail' },
  { src: '/images/home/19fb8.webp', name: 'WORLDLANE embroidered dress' },
];

export function articleSample(layout: ArticleLayout): HomeArticle {
  const sections = createArticleTemplate(layout).map(row => {
    switch (row.kind) {
      case 'intro': return { ...row, text: [paragraph('morning', story.morning), paragraph('pattern', story.pattern)] };
      case 'text': return { ...row, text: row.id === 'closing-section'
        ? [heading('credits', 'A Name to Keep With the Cloth'), paragraph('credits-copy', story.credits)]
        : [heading('studio', 'From the Loom to the City'), paragraph('studio-copy', story.studio)] };
      case 'gallery':
        row.images[0].image = samplePhotos[0];
        row.images[1].image = samplePhotos[1];
        return row;
      case 'split': return { ...row, photo: { ...row.photo, image: samplePhotos[2] }, text: [
        heading('care', 'The Next Life of a Garment'), paragraph('care-copy', story.care),
        ...(layout === 2 ? [] : [paragraph('evening', story.evening)]),
      ] };
      case 'paragraph': return { ...row, text: row.id === 'closing-copy' ? story.evening : story.price };
      default: return row;
    }
  });
  return {
    id: 'reading-layout-sample', slug: '', title: 'A New Chapter for Jamdani, From the Loom to a Dhaka Studio',
    excerpt: 'A weaver in Rupganj and a designer in Dhaka work out how to turn a handwoven cloth into a jacket while crediting the people who made it.',
    category: 'fashion', categoryLabel: 'Fashion', authorId: 'icona-editorial', byline: 'WORLDLANE Editorial',
    heroImage: '/images/home/d6210.webp', coverAlt: 'An editorial portrait of a woman wearing a gold cape',
    publishedAt: '2026-10-03', readTime: articleReadTime(articleWordCount(sections)), tags: [],
    managed: true, readingLayout: layout, readingSections: sections,
  };
}

import type { HomeArticle } from "./home";
import { ARTICLES } from "./articles";
import { editorialCrops, editorialImages } from "./editorialDesignAssets";

function weddingStory(section: keyof typeof editorialImages, index: number, title: string, extra: Partial<HomeArticle> = {}): HomeArticle {
  const image = editorialImages[section][index];
  const id = `weddings-${section}-${index}`;
  return {
    id, slug: id, title, excerpt: "", category: "weddings", categoryLabel: "Weddings",
    kicker: "Real Weddings", authorId: "icona-editorial", byline: "Zara Ahmed",
    publishedAt: "2026-06-28", displayDate: "Jun 28, 2026", readTime: "5 min read", tags: [],
    heroImage: `/images/home/${image}`, imageCrop: editorialCrops[`${section}/${image}`],
    ...extra,
  };
}
export const weddingCover = weddingStory("5653", 0,
  "Sara Tendulkar: “I’d like to believe that romantic soulmates exist”",
  { byline: "Sara Hussain" },
);
export const weddingLatest = [
  weddingStory("5694", 0, "A Vibrant St. Barths-Inspired Beach Club Wedding at Joia Beach in Miami"),
  weddingStory("5694", 1, "A Romantic Fairytale Lantern Wedding in Da Nang, Vietnam into clothes made for now."),
  weddingStory("5694", 2, "A Greenhouse Disco Dinner Party on the California Coast into clothes made for now.", {
    heroPosition: "center 30%",
  }),
];
export const weddingPlanning = [
  weddingStory("5768", 0, "Top 25 Wedding Hairstyles Every Bride Needs to See in 2024", { byline: "Sara Hussain", displayDate: "8 August 2026" }),
  weddingStory("5768", 1, "The Best Wedding Planning Podcasts You Should Be Listening To", { byline: "Sara Hussain", displayDate: "8 August 2026" }),
];
export const weddingMagazineCover = weddingStory("5793", 0,
  "Forget Paris—Buyers, Tastemakers, and Trend Forecasters Are Saying Spring 2027 Trends Start in This City",
  { byline: "Sara Hussain", displayDate: "8 August 2026" },
);
export const weddingMagazine = [
  weddingStory("5793", 1, "Just So You Know, the Most Stylish People Will Be Wearing These 5 Trends Come Fall", { kicker: "Runway" }),
  weddingStory("5793", 2, "These Are the 5 Biggest Bag Trends of 2026, Period", { kicker: "Style", byline: "Nabila Rahman" }),
  weddingStory("5793", 3, "Sheer, Slinky, and Barely There—Copenhagen's Chicest Runway Trend Is Coming for Bridal", { kicker: "Beauty", byline: "Tania Islam" }),
];
const moreTitles = [
  "Young Bangladeshi designers are looking beyond nostalgia in transforming familiar textiles and techniques into clothes made for now.",
  "Building your jewellery wardrobe? Here’s how to choose pieces that will take you from desk-to-dinner",
  "6 chic ways to style tennis sneakers with dresses and skirts",
];
export const weddingMore = editorialImages["5934"].map((_, index) =>
  weddingStory("5934", index, moreTitles[index % 3], {
    kicker: ["Runway", "Style", "Beauty"][index % 3],
    byline: ["Zara Ahmed", "Nabila Rahman", "Tania Islam"][index % 3],
  }),
);
const films = ARTICLES.filter(article => article.videoUrl);
export const weddingVideos = editorialImages["5866"].map((_, index) =>
  weddingStory("5866", index, [moreTitles[1], "Wedding jewellery up close", "Wedding day moments"][index], {
    category: "video", kicker: "Style", videoUrl: films[index % films.length]?.videoUrl,
  }),
);
export const weddingArticles = [weddingCover, ...weddingLatest, ...weddingPlanning,
  weddingMagazineCover, ...weddingMagazine, ...weddingMore, ...weddingVideos];

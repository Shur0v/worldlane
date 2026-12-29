import type { HomeArticle } from "./home";
import { ARTICLES } from "./articles";
import { editorialCrops, editorialImages } from "./editorialDesignAssets";

export type EditorialCategory = "beauty" | "culture" | "lifestyle";
const coverTitle = "How Henry Smith Became Fashion’s Most Underrated Bag Collector";
const hosting = "Beautiful tables, intimate guest lists and considered details. Entertaining at home is having a quieter renaissance.";
const social = "The restaurants, private gatherings, galleries and creative spaces shaping the city's new social rhythm,";
const trends = [
  "Just So You Know, the Most Stylish People Will Be Wearing These 5 Trends Come Fall",
  "These Are the 5 Biggest Bag Trends of 2026, Period",
  "Sheer, Slinky, and Barely There—Copenhagen's Chicest Runway Trend Is Coming for Bridal",
];
const moreTitles = [
  "Young Bangladeshi designers are looking beyond nostalgia in transforming familiar textiles and techniques into clothes made for now.",
  "Building your jewellery wardrobe? Here’s how to choose pieces that will take you from desk-to-dinner",
  "6 chic ways to style tennis sneakers with dresses and skirts",
];
function story(category: EditorialCategory, section: keyof typeof editorialImages, index: number, title: string, extra: Partial<HomeArticle> = {}): HomeArticle {
  const image = editorialImages[section][index];
  const id = `${category}-${section}-${index}`;
  return {
    id, slug: id, title, excerpt: "", category, categoryLabel: category, kicker: category,
    authorId: "icona-editorial", byline: "WORLDLANE Conversations",
    publishedAt: "2026-06-28", displayDate: "Jun 28, 2026", readTime: "5 min read", tags: [],
    heroImage: `/images/home/${image}`, imageCrop: editorialCrops[`${section}/${image}`], ...extra,
  };
}
function trendCards(category: EditorialCategory, section: keyof typeof editorialImages, start = 1) {
  return trends.map((title, index) => story(category, section, start + index, title, {
    kicker: ["Runway", "Style", "Beauty"][index], byline: ["Zara Ahmed", "Nabila Rahman", "Tania Islam"][index],
  }));
}
function more(category: EditorialCategory, section: keyof typeof editorialImages) {
  return editorialImages[section].map((_, index) => story(category, section, index, moreTitles[index % 3], {
    kicker: ["Runway", "Style", "Beauty"][index % 3], byline: ["Zara Ahmed", "Nabila Rahman", "Tania Islam"][index % 3],
  }));
}
function videos(category: EditorialCategory, section: keyof typeof editorialImages) {
  const films = ARTICLES.filter(article => article.videoUrl);
  return editorialImages[section].map((_, index) => story(category, section, index, index === 0 ? moreTitles[1] : ["", "Behind the scenes", "Creative conversations"][index], {
    category: "video", videoUrl: films[index % films.length]?.videoUrl,
  }));
}
export const editorialPages = {
  beauty: {
    title: "Beauty",
    activeTopic: "Beauty Trends",
    cover: story("beauty", "8618", 0, coverTitle, { byline: "Sara Hussain" }),
    latest: [story("beauty", "8655", 0, hosting), ...[1, 2, 3].map(index => story("beauty", "8655", index, social))],
    feature: story("beauty", "8747", 0, "Forget Paris—Buyers, Tastemakers, and Trend Forecasters Are Saying Spring 2027 Trends Start in This City", { byline: "Sara Hussain", displayDate: "8 August 2026" }),
    features: trendCards("beauty", "8747").map((article, index) => index === 2 ? { ...article, imageLayers: [{ src: "/images/home/1080d.webp" }] } : article),
    videos: videos("beauty", "8820"),
    more: more("beauty", "8882"),
  },
  culture: {
    title: "Culture",
    activeTopic: "Craftsmanship",
    cover: story("culture", "3244", 0, coverTitle, { byline: "Sara Hussain", kicker: "Beauty" }),
    latest: [0, 1].map(index => story("culture", "3286", index, hosting, { kicker: "Beauty" })),
    classic: story("culture", "3347", 0, "You can’t just buy your way into being ‘chic’ actually", { kicker: "Style", byline: "Nabila Rahman", excerpt: "Designers, stylists and image-makers creating a visual language that feels unmistakably local and entirely contemporary." }),
    classics: [
      story("culture", "3347", 1, "How a younger generation is bringing jamdani, handloom and artisanal techniques into contemporary wardrobes.", { kicker: "Design", displayDate: "Apr 20, 2026" }),
      story("culture", "3347", 2, "Sculptural gold, heirloom references and modern forms are changing how jewellery is worn in Dhaka.", { kicker: "Jewellery" }),
      story("culture", "3347", 3, "A considered edit of products, rituals and ideas finding their way into modern routines.", { kicker: "Beauty", displayDate: "Jun 1, 2026" }),
    ],
    feature: story("culture", "3429", 0, trends[0], { kicker: "Runway", byline: "Zara Ahmed" }),
    features: trendCards("culture", "3429"),
    videos: videos("culture", "3516"),
    more: more("culture", "3578"),
  },
  lifestyle: {
    title: "Lifestyle",
    activeTopic: "Travel",
    cover: story("lifestyle", "3978", 0, coverTitle, { byline: "Sara Hussain" }),
    latest: [
      story("lifestyle", "4020", 0, "Three Recipes for Peak Tomato Season", { kicker: "Food’s", byline: "Kelsey Miller" }),
      story("lifestyle", "4020", 1, "How to Make Time for Reading, No Matter How Busy You Are"),
      story("lifestyle", "4020", 2, "Take a Tour of the Midcentury Modern Home of Your Dreams", { kicker: "Interiors & Decor" }),
    ],
    feature: story("lifestyle", "4094", 0, "The Art of Having People Over", { byline: "Sara Hussain", displayDate: "8 August 2026" }),
    features: [
      story("lifestyle", "4103", 0, social, { kicker: "Culture" }),
      story("lifestyle", "4103", 1, "Meet the artisans and designers ensuring Bangladesh's extraordinary making traditions continue to evolve rather than simply survive.", { kicker: "Craft" }),
      story("lifestyle", "4103", 2, "My Favorite Neutral Paint Colors I’ve Used in Our Homes", { kicker: "Interiors & Decor", excerpt: hosting }),
      story("lifestyle", "4103", 3, "Why a younger generation of Bangladeshi collectors is turning its attention toward contemporary artists from the region.", { kicker: "Art" }),
      story("lifestyle", "4103", 4, "Designers are combining local materials, craftsmanship and restrained modernism to rethink sophisticated urban living.", { kicker: "Design" }),
    ],
    videos: videos("lifestyle", "4221"),
    more: more("lifestyle", "4289"),
  },
};
// Keep every card available to the existing article routes and search.
export const editorialArticles: HomeArticle[] = Object.values(editorialPages).flatMap(page =>
  Object.values(page).flatMap(value => Array.isArray(value) ? value.filter((item): item is HomeArticle => typeof item === "object" && "slug" in item) : typeof value === "object" && "slug" in value ? [value as HomeArticle] : []),
);

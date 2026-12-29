import type { HomeArticle } from "./home";
import { ARTICLES } from "./articles";
import { editorialImages, editorialCrops } from "./editorialDesignAssets";
import { editorialPages } from "./editorialPages";
import { videoRowDesign } from "./videoRowDesign";
const excerpt =
  "A new generation of designers, models and image-makers is redefining what contemporary Bangladeshi style looks like, balancing heritage, confidence and a distinctly modern point of view.";
const trends = editorialPages.beauty.features.map((a) => a.title);
const green =
  "A Greenhouse Disco Dinner Party on the California Coast into clothes made for now.";
function story(
  category: HomeArticle["category"],
  section: keyof typeof editorialImages,
  index: number,
  title: string,
  extra: Partial<HomeArticle> = {},
): HomeArticle {
  const image = editorialImages[section][index];
  const id = `${category}-${section}-${index}`;
  return {
    id,
    slug: id,
    title,
    excerpt: "",
    category,
    categoryLabel: category,
    kicker: "Real Weddings",
    authorId: "icona-editorial",
    byline: "Zara Ahmed",
    publishedAt: "2026-06-28",
    displayDate: "Jun 28, 2026",
    readTime: "5 min read",
    tags: [],
    heroImage: `/images/home/${image}`,
    imageCrop: editorialCrops[`${section}/${image}`],
    ...extra,
  };
}
function trendCards(
  category: HomeArticle["category"],
  section: keyof typeof editorialImages,
  start = 0,
) {
  return trends.map((title, i) =>
    story(category, section, start + i, title, {
      kicker: ["Runway", "Style", "Beauty"][i],
      byline: ["Zara Ahmed", "Nabila Rahman", "Tania Islam"][i],
    }),
  );
}
function more(
  category: HomeArticle["category"],
  section: keyof typeof editorialImages,
) {
  return editorialImages[section].map((_, i) =>
    story(category, section, i, editorialPages.beauty.more[i % 3].title, {
      kicker: ["Runway", "Style", "Beauty"][i % 3],
      byline: ["Zara Ahmed", "Nabila Rahman", "Tania Islam"][i % 3],
    }),
  );
}
function films(section: keyof typeof editorialImages, titles: string[] = []) {
  const sources = ARTICLES.filter((a) => a.videoUrl);
  return editorialImages[section].map((_, i) =>
    story(
      "video",
      section,
      i,
      titles[i] ||
        ["Behind the scenes", "Creative conversations", "Runway moments"][
          i % 3
        ],
      { kicker: "Style", videoUrl: sources[i % sources.length]?.videoUrl },
    ),
  );
}
export const magazineCover = story(
  "magazine",
  "6334",
  0,
  "Sara Tendulkar: “I’d like to believe that romantic soulmates exist”",
  { byline: "Sara Hussain", excerpt },
);
export const magazineCovers = editorialImages["6366"].map((_, i) =>
  story(
    "magazine",
    "6366",
    i,
    "America Is Finally Taking Extraterrestrials Seriously",
    { byline: "Sara Hussain", excerpt },
  ),
);
export const magazineLatest = editorialImages["6392"].map((_, i) =>
  story("magazine", "6392", i, green),
);
export const magazineLead = story("magazine", "6440", 0, trends[0], {
  kicker: "Runway",
});
export const magazineLeadCards = trendCards("magazine", "6440", 1);
export const magazineFeature = story(
  "magazine",
  "6532",
  0,
  editorialPages.beauty.feature.title,
  { byline: "Sara Hussain", displayDate: "8 August 2026" },
);
export const magazineFeatureCards = trendCards("magazine", "6532", 1);
export const magazineMore = more("magazine", "6611");
export const videoCover = films("7011", [
  "Style Elevated: Must-Have Jewelry for Every Event",
  "Behind the scenes: fashion in motion",
]);
export const videoRows = videoRowDesign.map((row) => ({
  ...row,
  id: row.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  articles: films(row.section as keyof typeof editorialImages, row.titles),
}));
export const videoGrid = films("7357", [
  "From Work to Wow: Build Your Perfect Jewelry Collection",
]);
export const storiesCover = story(
  "stories",
  "7692",
  0,
  "Your Road Running Gear Will Fail You on the Trail. Here's What to Replace First.",
  { byline: "Sara Hussain" },
);
export const storiesLatest = editorialImages["7733"].map((_, i) =>
  story(
    "stories",
    "7733",
    i,
    i === 3
      ? green
      : "The restaurants, private gatherings, galleries and creative spaces shaping the city's new social rhythm,",
    {
      kicker: i === 3 ? "Real Weddings" : "Beauty",
      byline: "WORLDLANE Conversations",
    },
  ),
);
export const storiesTrends = trendCards("stories", "7860").map((a, i) =>
  i === 2
    ? {
        ...a,
        heroImage: "/images/home/bf683.png",
        imageCrop: editorialCrops["7860/bf683.png"],
      }
    : i === 1
      ? {
          ...a,
          imageLayers: [
            {
              src: "/images/home/07987.webp",
              crop: editorialCrops["7860/07987.webp"],
            },
          ],
        }
      : a,
);
export const storiesClassic = story(
  "stories",
  "7939",
  0,
  editorialPages.culture.classic.title,
  {
    ...editorialPages.culture.classic,
    id: "stories-7939-0",
    slug: "stories-7939-0",
    category: "stories",
    heroImage: "/images/home/45211.png",
    imageCrop: editorialCrops["7939/45211.png"],
  },
);
export const storiesClassics = editorialPages.culture.classics.map((a, i) =>
  story("stories", "7939", i + 1, a.title, {
    kicker: a.kicker,
    displayDate: a.displayDate,
  }),
);
export const storiesFeature = story(
  "stories",
  "8011",
  0,
  editorialPages.beauty.feature.title,
  { byline: "Sara Hussain", displayDate: "8 August 2026" },
);
export const storiesVideos = films("8032", [
  editorialPages.beauty.more[1].title,
]);
const beautyTitles = [
  "Style Becomes Interesting When It Stops Asking for Permission",
  "A leading Bangladeshi model reflects on beauty standards, visibility and what she wants the next generation to inherit-",
  "Inside the world of a Dhaka creative whose work moves effortlessly between fashion, art and design,",
  "Mary Kate and Ashley Are Backing This Tasteful Shirt Trend for Fall generation to inherit-",
  "A leading Bangladeshi model reflects on beauty standards, visibility and what she wants the next generation to inherit-",
];
export const storiesBeauty = beautyTitles.map((title, i) =>
  story("stories", "8094", i, title, {
    byline: "WORLDLANE Conversations",
    kicker: [
      "The Interview",
      "In Her Words",
      "Profile",
      "In Her Words",
      "In Her Words",
    ][i],
  }),
);
export const storiesMore = more("stories", "8205");
export const mediaArticles = [
  magazineCover,
  ...magazineCovers,
  ...magazineLatest,
  magazineLead,
  ...magazineLeadCards,
  magazineFeature,
  ...magazineFeatureCards,
  ...magazineMore,
  ...videoCover,
  ...videoRows.flatMap((r) => r.articles),
  ...videoGrid,
  storiesCover,
  ...storiesLatest,
  ...storiesTrends,
  storiesClassic,
  ...storiesClassics,
  storiesFeature,
  ...storiesVideos,
  ...storiesBeauty,
  ...storiesMore,
];

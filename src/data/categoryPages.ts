import { homeImageFile } from '@/src/data/homeImageFile';
import type { HomeArticle } from "./home";
import { fashion, classics, magazine, heroStories, culture } from "./home";
import { categoryImageCrops } from "./categoryImageCrops";
import { ARTICLES } from "./articles";

function story(
  id: string,
  image: string,
  title: string,
  extra: Partial<HomeArticle> = {},
): HomeArticle {
  return {
    id,
    slug: id,
    title,
    excerpt: "",
    category: "fashion",
    categoryLabel: "Fashion",
    kicker: "Fashion",
    authorId: "icona-editorial",
    byline: "WORLDLANE Conversations",
    publishedAt: "2026-06-28",
    displayDate: "Jun 28, 2026",
    readTime: "5 min read",
    tags: [],
    heroImage: '/images/home/' + homeImageFile(image),
    imageCrop: categoryImageCrops[homeImageFile(image)],
    ...extra,
  };
}
function variation(
  base: HomeArticle,
  prefix: string,
  image: string,
  extra: Partial<HomeArticle> = {},
) {
  return story(`${prefix}-${image}`, image, base.title, {
    ...base,
    id: `${prefix}-${image}`,
    slug: `${prefix}-${image}`,
    heroImage: '/images/home/' + homeImageFile(image),
    imageCrop: categoryImageCrops[homeImageFile(image)],
    ...extra,
  });
}
const social =
  "The restaurants, private gatherings, galleries and creative spaces shaping the city's new social rhythm";
const craft =
  "Meet the artisans and designers ensuring Bangladesh's extraordinary making traditions continue to evolve, rather than simply survive.";
const hosting =
  "Beautiful tables, intimate guest lists and considered details. Entertaining at home is having a quieter renaissance.";
export const fashionCover = story(
  "henry-smith-bag-collector",
  "1299a",
  "How Henry Smith Became Fashion’s Most Underrated Bag Collector",
  {
    byline: "Sara Hussain",
    imageCrop: { height: "281.39%", top: "-115.51%", left: "0.02%" },
  },
);
export const fashionFeatures = [
  story("fashion-new-rules-hosting", "dbbe5", "The New Rules of Hosting", {
    excerpt: hosting,
  }),
  story("fashion-social-rhythm", "1779e", social, {
    imageLayers: [{ src: "/images/home/134b5.webp" }],
  }),
  story("fashion-artisans", "612b3", craft),
  story("fashion-making-traditions", "64ff6", craft),
  story("fashion-creative-spaces", "a022c", social),
];
export const fashionSpotlight = [
  story("fashion-city-style", "3c22d", social),
  story("fashion-contemporary-craft", "25e10", social),
  story("fashion-entertaining", "03f41", hosting),
];
export const fashionMore = [
  "8c3fc",
  "a02cf",
  "347ba",
  "079f9",
  "d4fa2",
  "e0fd1",
  "5f37c",
  "e1c11",
  "347ba",
  "9c21f",
  "5af44",
  "af35d",
].map((image, index) =>
  variation(fashion[index % 3], `fashion-${index}`, image),
);
fashionMore[2].imageLayers = [
  { src: "/images/home/9085c.webp", crop: { height: "208.94%", top: "-6.06%" } },
];
fashionMore[8].imageLayers = [
  { src: "/images/home/3ba01.png", crop: categoryImageCrops["3ba01.png"] },
];
export const peopleHero: HomeArticle = {
  ...heroStories[0],
  imageCrop: { height: "263.8%", top: "-24.89%", left: "0.01%" },
};
export const peopleLatest = ["aef02", "78136", "520e1"].map((image) =>
  story(`people-latest-${image}`, image, social, {
    category: "people",
    categoryLabel: "Worldlane People",
    kicker: "Beauty",
  }),
);
export const peopleLatestLead = story(
  "people-greenhouse-disco",
  "b827e",
  "A Greenhouse Disco Dinner Party on the California Coast",
  { category: "people", kicker: "Real Weddings" },
);
export const peopleVideoStories = [
  story(
    "people-tomato-season",
    "ee2ef",
    "Three Recipes for Peak Tomato Season",
    { kicker: "Food's", byline: "Kelsey Miller", category: "people" },
  ),
  story(
    "people-time-for-reading",
    "4d1ef",
    "How to Make Time for Reading, No Matter How Busy You Are",
    { kicker: "Lifestyle", category: "people" },
  ),
  story(
    "people-midcentury-home",
    "c1f44",
    "Take a Tour of the Midcentury Modern Home of Your Dreams",
    { kicker: "Interiors & Decor", category: "people" },
  ),
];
export const peopleClassics = ["6b5ed", "a12a8", "e13fd", "e4433"].map(
  (image, index) =>
    variation(classics[index], "people-classics", image, {
      category: "people",
    }),
);
export const peopleMagazineHero = variation(
  heroStories[1],
  "people-magazine",
  "ccf24",
  { category: "people" },
);
export const peopleMagazine = ["8a8b3", "e4b7f", "08182"].map((image, index) =>
  variation(magazine[index], "people-magazine", image, { category: "people" }),
);
export const peopleCulture = [
  story("people-culture-social", "01476", social, {
    kicker: "Culture",
    category: "people",
  }),
  story("people-culture-craft", "d9a70", craft, {
    kicker: "Craft",
    category: "people",
  }),
  story(
    "people-neutral-colours",
    "ec735",
    "My Favorite Neutral Paint Colors I’ve Used in Our Homes",
    { kicker: "Interiors & Decor", excerpt: hosting, category: "people" },
  ),
  story(
    "people-art-collectors",
    "87a03",
    "Why a younger generation of Bangladeshi collectors is turning its attention toward contemporary artists from the region.",
    { kicker: "Art", category: "people" },
  ),
  story(
    "people-urban-living",
    "472d0",
    "Designers are combining local materials, craftsmanship and restrained modernism to rethink sophisticated urban living.",
    { kicker: "Design", category: "people" },
  ),
];
export const peopleBlogHero = variation(
  heroStories[1],
  "people-blog",
  "3783f",
  { category: "people" },
);
export const peopleMore = [
  "81f07",
  "fa71b",
  "c3c8e",
  "25e3d",
  "9a267",
  "bdd86",
  "f3681",
  "9dd9d",
  "fb0cf",
  "9b1eb",
  "91ea9",
  "7c8eb",
].map((image, index) =>
  variation(fashion[index % 3], `people-${index}`, image, {
    category: "people",
  }),
);
export const aboutLatest = fashionMore.slice(6, 9);
const videoUrl = ARTICLES.find(
  (article) => article.id === "video-behind-the-seams",
)?.videoUrl;
export const fashionVideos = ["9fa5b", "1a2a8", "cdb8c"].map((image, index) =>
  story(
    `fashion-film-${index}`,
    image,
    index === 0
      ? fashion[1].title
      : ["", "Runway in Motion", "Behind the Style"][index],
    { category: "video", videoUrl },
  ),
);
export const peopleVideos = ["e50a6", "e1cb8", "ac532"].map((image, index) =>
  story(
    `people-film-${index}`,
    image,
    index === 0
      ? fashion[1].title
      : ["", "Inside the Celebration", "A Portrait of Tradition"][index],
    { category: "video", videoUrl },
  ),
);
export const aboutVideos = [
  story(
    "about-coastal-dinner",
    "45f10",
    "Starry Disco Nights: An Unforgettable Coastal Dinner Party",
    { category: "video", videoUrl },
  ),
  story(
    "about-greenhouse-dining",
    "1c865",
    "California Dreaming: Disco Dining in a Lush Greenhouse",
    { category: "video", videoUrl },
  ),
];
export const categoryArticles = [
  fashionCover,
  ...fashionFeatures,
  ...fashionSpotlight,
  ...fashionMore,
  ...peopleLatest,
  peopleLatestLead,
  ...peopleVideoStories,
  ...peopleClassics,
  peopleMagazineHero,
  ...peopleMagazine,
  ...peopleCulture,
  peopleBlogHero,
  ...peopleMore,
];
// Existing editorial stories are shown when readers request more than the designed first page.
export const additionalFashion = [...fashion, ...classics, ...magazine];
export const additionalPeople = [...heroStories, ...culture];

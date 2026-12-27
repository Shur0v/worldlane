import { articleCatalog } from "./articleCatalog";
import { ADMIN_PAGE_METADATA } from "./adminPageSnapshot";
import { CATEGORIES } from "./categories";
import { AUTHORS } from "./authors";
import { ISSUES } from "./issues";
import { CATEGORY_PAGE_ITEMS, COMPANY_NAV_ITEMS, magazineFirst } from "./menu";
import { HOME_CATEGORY, HOME_SECTION_ORDER } from "./homeSections";
import { articleBody, normalizedCategory, type AdminArticle } from "@/src/utils/adminArticles";
import type { ImageRules } from "./imagePositions";
import type { ArticleShare } from './articleSharing';

export const ADMIN_NAV = [
  ["Overview", "overview", "Studio"],
  ["All Articles", "articles", "Content"],
  ["Create Article", "create-article", ""],
  ["Drafts", "drafts", ""],
  ["Publishing Calendar", "calendar", ""],
  ["Homepage", "homepage", ""],
  ["Pages & Navigation", "pages", ""],
  ["Categories", "categories", ""],
  ["Magazine", "magazine", ""],
  ["Video", "video", ""],
  ["Story", "story", "Audience & Business"],
  ["Advertise request", "advertise", ""],
  ["Campaigns", "campaigns", ""],
  ["Ad Control", "ad-control", ""],
  ["Subscribe", "subscribers", ""],
  ["Career", "career", ""],
  ["Contact", "contact", ""],
  ["Media Library", "media", "Management"],
  ["Image Size", "image-size", ""],
  ["SEO", "seo", ""],
  ["Team", "team", ""],
  ["Settings", "settings", ""],
  ["Activity", "activity", ""],
  ["Documentation", "documentation", ""],
] as const;
export type AdminView = (typeof ADMIN_NAV)[number][0];
export const administratorView = (view: string) => view === 'Ad Control' || view === 'Image Size';
export function adminViewForSlug(slug: string): AdminView | undefined {
  return ADMIN_NAV.find((item) => item[1] === slug)?.[0];
}
export function adminPath(view: string) {
  return `/admin/${ADMIN_NAV.find((item) => item[0] === view)?.[1] || "overview"}`;
}
export type RecordKind =
  | "article"
  | "issue"
  | "category"
  | "story"
  | "advertise"
  | "campaign"
  | "subscriber"
  | "application"
  | "job"
  | "contact"
  | "media"
  | "team";
export type WorkspaceRecord = {
  id: string;
  kind: RecordKind;
  title: string;
  status: string;
  date: string;
  description: string;
  image?: string;
  sample?: boolean;
  source?: string;
  fields: Record<string, string>;
};
export type WorkspacePage = {
  id: string;
  title: string;
  path: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  visible: boolean;
  content?: Record<string, string>;
};
export type WorkspacePlacement = {
  id: string;
  title: string;
  articleId: string;
  enabled: boolean;
};
export type WorkspaceMenu = {
  id: string;
  label: string;
  href: string;
  group: string;
  visible: boolean;
};
export type WorkspaceActivity = {
  id: string;
  title: string;
  area: string;
  date: string;
};
export type AdminWorkspace = {
  revision?: number;
  version: 1;
  demoContentVersion?: 1;
  records: WorkspaceRecord[];
  pages: WorkspacePage[];
  placements: WorkspacePlacement[];
  menus: WorkspaceMenu[];
  settings: Record<string, string>;
  imageRules?: ImageRules;
  articleShares?: ArticleShare[];
  activity: WorkspaceActivity[];
};
const uniqueArticles = [
  ...new Map(articleCatalog.map((article) => [article.id, article])).values(),
];
const categoryLabel = (category: string) =>
  CATEGORIES.find((item) => item.id === category)?.name || category;
const date = "2026-10-03";
export function homeCategoryRecord(): WorkspaceRecord {
  const category = CATEGORIES.find(item => item.slug === HOME_CATEGORY)!;
  return {
    id: 'category-home', kind: 'category', title: category.name, status: 'Active', date,
    description: category.description, fields: { slug: HOME_CATEGORY, count: '0' },
  };
}
function sample(
  id: string,
  kind: RecordKind,
  title: string,
  status: string,
  description: string,
  fields: Record<string, string>,
): WorkspaceRecord {
  return { id, kind, title, status, description, fields, sample: true, date };
}
export function seedAdminWorkspace(): AdminWorkspace {
  const articles: WorkspaceRecord[] = uniqueArticles.map((article) => ({
    id: `catalog-${article.id}`,
    kind: "article",
    title: article.title,
    status: "Published",
    date: article.publishedAt?.slice(0, 10) || date,
    description: article.content || article.excerpt || "",
    image: article.heroImage,
    source: article.id,
    sample: article.isDemo || undefined,
    fields: {
      category: categoryLabel(article.category),
      author:
        article.byline || AUTHORS[article.authorId]?.name || "WORLDLANE Editorial",
      slug: article.slug,
      excerpt: article.excerpt,
      videoUrl: article.videoUrl || "",
      readTime: article.readTime,
      featured: article.isFeatured ? "Yes" : "No",
    },
  }));
  const assets = new Map<string, WorkspaceRecord>();
  for (const article of articles) {
    if (!article.image?.startsWith("/images/")) continue;
    const current = assets.get(article.image);
    if (current) {
      current.fields.uses = String(Number(current.fields.uses) + 1);
      continue;
    }
    assets.set(article.image, {
      id: `media-${assets.size}`,
      kind: "media",
      title: article.image.split("/").at(-1) || "Editorial image",
      status: "Available",
      date,
      description: article.title,
      image: article.image,
      fields: {
        alt: article.title,
        credit: "",
        folder: article.fields.category,
        uses: "1",
      },
    });
  }
  const pages = [
    { title: "Home", href: "/" },
    ...CATEGORY_PAGE_ITEMS.map((item) => ({
      title: categoryLabel(item.category || ""),
      href: item.href,
    })),
    { title: "About", href: "/about" },
    ...COMPANY_NAV_ITEMS.map((item) => ({
      title: item.label.charAt(0) + item.label.slice(1).toLowerCase(),
      href: item.href,
    })),
  ].map((item, i) => ({
    id: `page-${i}`,
    title: item.title,
    path: item.href,
    description: `WORLDLANE ${item.title.toLowerCase()} page`,
    seoTitle: ADMIN_PAGE_METADATA[item.href]?.title || `${item.title} | WORLDLANE`,
    seoDescription:
      ADMIN_PAGE_METADATA[item.href]?.description ||
      (item.href === "/"
        ? "Where fashion, culture and creativity meet."
        : CATEGORIES.find((category) => `/${category.slug}` === item.href)
            ?.description || ""),
    visible: true,
    content: {
      heading: item.title,
      intro: ADMIN_PAGE_METADATA[item.href]?.description || "",
      buttonLabel: "",
      buttonPath: "",
      sections:
        item.href === "/"
          ? HOME_SECTION_ORDER.join('\n')
          : "Cover\nLatest stories\nFeatured stories\nRelated content\nNewsletter",
    },
  }));
  return {
    version: 1,
    demoContentVersion: 1,
    records: [
      ...articles,
      ...assets.values(),
      homeCategoryRecord(),
      ...CATEGORIES.filter(item => item.slug !== HOME_CATEGORY).map((item) => ({
        id: `category-${item.id}`,
        kind: "category" as const,
        title: item.name,
        status: "Active",
        date,
        description: item.description,
        fields: {
          slug: item.slug,
          count: String(
            articles.filter((article) => article.fields.category === item.name)
              .length,
          ),
        },
      })),
      ...ISSUES.map((item) => ({
        id: item.id,
        kind: "issue" as const,
        title: item.title,
        status: item.isCurrent ? "Current" : "Archived",
        date,
        description: item.description,
        image: item.coverImage,
        fields: {
          number: String(item.issueNumber),
          season: item.seasonYear,
          pages: String(item.pageCount),
          featuredStory: item.featuredStory,
        },
      })),
      ...Object.values(AUTHORS).map((item) => ({
        id: item.id,
        kind: "team" as const,
        title: item.name,
        status: "Active",
        date,
        description: item.bio,
        fields: {
          role: item.role,
          email: "",
          access: item.id === "icona-editorial" ? "Administrator" : "Editor",
        },
      })),
      sample(
        "story-1",
        "story",
        "A new generation of textile makers",
        "New",
        "A personal perspective on the people keeping heritage craft relevant today.",
        {
          name: "Nadia Rahman",
          email: "nadia@sample.example",
          category: "Culture",
          city: "Dhaka",
          assigned: "Unassigned",
          notes: "",
        },
      ),
      sample(
        "story-2",
        "story",
        "The quiet rituals of a creative morning",
        "In review",
        "An original photo essay about routine, place and the value of slowing down.",
        {
          name: "Ari Sen",
          email: "ari@sample.example",
          category: "Lifestyle",
          city: "Sylhet",
          assigned: "WORLDLANE Editorial",
          notes: "Request high-resolution images before the next review.",
        },
      ),
      sample(
        "story-3",
        "story",
        "A wedding rooted in family history",
        "Shortlisted",
        "A celebration of intimate details and contemporary bridal craft.",
        {
          name: "Maya Islam",
          email: "maya@sample.example",
          category: "Weddings",
          city: "Chattogram",
          assigned: "WORLDLANE Editorial",
          notes: "",
        },
      ),
      sample(
        "ad-1",
        "advertise",
        "A considered beauty launch",
        "New",
        "A six-week campaign for a new skincare collection, with beauty placements and an editorial audience.",
        {
          name: "Aster Studio",
          email: "partnerships@sample.example",
          category: "Beauty",
          budget: "BDT 120,000",
          assigned: "Unassigned",
          notes: "",
        },
      ),
      sample(
        "ad-2",
        "advertise",
        "The autumn collection",
        "In review",
        "Homepage and fashion category placements for an independent fashion label.",
        {
          name: "Form Atelier",
          email: "form@sample.example",
          category: "Fashion",
          budget: "BDT 80,000",
          assigned: "WORLDLANE Editorial",
          notes: "Review creative dimensions.",
        },
      ),
      sample(
        "campaign-1",
        "campaign",
        "Autumn / Form Atelier",
        "Draft",
        "A staged fashion campaign.",
        {
          placement: "Fashion banner",
          start: "2026-10-12",
          end: "2026-11-12",
          destination: "https://example.com",
          budget: "BDT 80,000",
        },
      ),
      sample(
        "campaign-2",
        "campaign",
        "Aster / Beauty edit",
        "Scheduled",
        "Example campaign timing. No advertisements are delivered.",
        {
          placement: "Beauty in-content",
          start: "2026-10-20",
          end: "2026-11-30",
          destination: "https://example.com",
          budget: "BDT 120,000",
        },
      ),
      ...["Zara Khan", "Rafi Ahmed", "Mira Sen"].map((name, i) =>
        sample(
          `subscriber-${i}`,
          "subscriber",
          name,
          i === 2 ? "Unsubscribed" : "Subscribed",
          "Example audience preferences.",
          {
            email: `reader${i + 1}@sample.example`,
            interests: ["Fashion, Beauty", "Culture, Lifestyle", "Magazine"][i],
            frequency: "Weekly",
            consent: "Sample only",
          },
        ),
      ),
      sample(
        "job-1",
        "job",
        "Contributing Photographer",
        "Open",
        "Portfolio-led contributors working across fashion and culture.",
        {
          location: "Dhaka / Remote",
          type: "Freelance",
          deadline: "2026-11-01",
        },
      ),
      sample(
        "job-2",
        "job",
        "Culture Writer",
        "Draft",
        "Original reporting and considered cultural criticism.",
        { location: "Remote", type: "Contributor", deadline: "2026-11-15" },
      ),
      sample(
        "application-1",
        "application",
        "Samira Chowdhury",
        "New",
        "A photographer interested in portraits and craft-led storytelling.",
        {
          email: "samira@sample.example",
          role: "Contributing Photographer",
          portfolio: "https://example.com",
          assigned: "Unassigned",
          notes: "",
        },
      ),
      sample(
        "contact-1",
        "contact",
        "A conversation about contemporary craft",
        "New",
        "An invitation to collaborate on an upcoming creative event.",
        {
          name: "Craft Collective",
          email: "craft@sample.example",
          department: "Editorial",
          assigned: "Unassigned",
          notes: "",
        },
      ),
      sample(
        "contact-2",
        "contact",
        "Magazine stockist inquiry",
        "In progress",
        "A bookshop interested in carrying the next WORLDLANE issue.",
        {
          name: "The Reading Room",
          email: "books@sample.example",
          department: "Magazine",
          assigned: "WORLDLANE Editorial",
          notes: "Check distribution availability.",
        },
      ),
    ],
    pages,
    placements: [
      "Cover story",
      "Latest fashion",
      "Beauty edit",
      "Culture spotlight",
      "WORLDLANE People",
      "Wedding stories",
      "Magazine feature",
      "Video spotlight",
    ].map((title, i) => ({
      id: `placement-${i}`,
      title,
      articleId:
        articles.filter(
          (article) =>
            article.fields.category ===
            [
              "Worldlane People",
              "Fashion",
              "Beauty",
              "Culture",
              "Worldlane People",
              "Weddings",
              "Magazine",
              "Video",
            ][i],
        )[0]?.id ||
        articles[0]?.id ||
        "",
      enabled: true,
    })),
    menus: magazineFirst([
      ...CATEGORY_PAGE_ITEMS.map((item) => ({ ...item, group: "Main navigation" })),
      ...COMPANY_NAV_ITEMS.map((item) => ({ ...item, group: "Company" })),
    ].map((item, i) => ({
      id: `menu-${i}`,
      label: item.label,
      href: item.href,
      group: item.group,
      visible: true,
    }))),
    settings: {
      adsEnabled: "true",
      brand: "WORLDLANE",
      tagline: "Where fashion, culture and creativity meet.",
      email: "hello@worldlane.example",
      editorialEmail: "editorial@worldlane.example",
      timezone: "Asia/Dhaka",
      language: "English",
      instagram: "https://instagram.com",
      youtube: "https://youtube.com",
      newsletter: "Weekly / Thursday",
      review: "Manual editorial approval",
      notifications: "In-app activity only",
      footerDescription:
        "Inspiring stories. Timeless style. Fresh perspectives.",
      footerCopyright: "WORLDLANE Magazine",
      newsletterTitle: "The WORLDLANE Edit",
      articleLayout: "Layout 1 / editorial detail",
    },
    activity: [],
  };
}
export function recordFromEditor(article: AdminArticle): WorkspaceRecord {
  return {
    id: article.id,
    kind: "article",
    title: article.title || "Untitled article",
    status: article.status,
    date: article.publishDate.slice(0, 10),
    description: article.sections ? articleBody(article.sections) : article.description,
    image: article.cover?.src,
    source: "browser-editor",
    fields: {
      category: normalizedCategory(article.categories[0]) || "Uncategorized",
      ...(article.categoryId ? { categoryId: article.categoryId } : {}),
      ...(article.subcategories[0] ? { subcategory: article.subcategories[0] } : {}),
      author: article.writer || "Writer not set",
      ...(article.editorialDate ? { editorialDate: article.editorialDate } : {}),
      excerpt: article.subtitle || article.excerpt || '',
      readTime: article.readTime,
      slug: article.id,
      videoUrl: "",
      featured: article.features[0] ? "Yes" : "No",
      updatedAt: article.updatedAt || "",
    },
  };
}

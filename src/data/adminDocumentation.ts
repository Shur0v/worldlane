import { ADMIN_NAV } from "./adminWorkspace";
import { postingGuide } from "./adminPostingGuide";

export type DocumentationEntry = {
  id: string;
  title: string;
  summary: string;
  status: "Implemented" | "Browser demo" | "Planned" | "Reference";
  paragraphs: string[];
  steps?: string[];
  facts?: [string, string][];
  files?: string[];
  admin?: string;
  href?: string;
  markdown?: string;
};
export type DocumentationChapter = {
  id: string;
  title: string;
  description: string;
  entries: DocumentationEntry[];
};
const entry = (
  id: string,
  title: string,
  summary: string,
  paragraphs: string[],
  extra: Partial<DocumentationEntry> = {},
): DocumentationEntry => ({
  id,
  title,
  summary,
  status: "Implemented",
  paragraphs,
  ...extra,
});

const publicPages: [string, string, string, string, string, string][] = [
  [
    "home",
    "Home",
    "/",
    "The magazine’s editorial front door.",
    "The homepage combines editorial sections, advertisements and a newsletter. In Create Article, choose Home and an editorial subcategory to publish directly into that section. The Homepage dashboard manages section order, visibility and optional lead stories for /.",
    "src/app/page.tsx;src/data/home.ts",
  ],
  [
    "fashion",
    "Fashion",
    "/fashion",
    "A dedicated runway and style destination.",
    "Fashion uses a dedicated page composition with editorial imagery and article collections. Selecting an article opens a full article detail route. The shared website navigation marks the category and keeps search, subscription and mobile navigation available.",
    "src/sections/FashionPage.tsx;src/data/categoryPages.ts",
  ],
  [
    "beauty",
    "Beauty",
    "/beauty",
    "Beauty stories within the shared editorial category system.",
    "Beauty reuses EditorialCategoryPage and category section primitives, with its own story selection and images. Shared structure keeps spacing, typography and mobile behavior consistent while the page-specific data determines content.",
    "src/sections/EditorialCategoryPage.tsx;src/data/editorialPages.ts",
  ],
  [
    "culture",
    "Culture",
    "/culture",
    "Arts, culture and ideas in an editorial layout.",
    "Culture uses the common editorial category template with its own data, section selections and image crops. Article cards connect to the article catalog. Public content is still sourced from checked-in data files.",
    "src/sections/EditorialCategoryPage.tsx;src/data/editorialPages.ts",
  ],
  [
    "lifestyle",
    "Lifestyle",
    "/lifestyle",
    "A consistent home for contemporary lifestyle stories.",
    "Lifestyle shares the editorial category composition with Beauty and Culture. Its category data and imagery distinguish the page; responsive section rules are reused rather than independently duplicated.",
    "src/sections/EditorialCategoryPage.tsx;src/data/editorialPages.ts",
  ],
  [
    "people",
    "WORLDLANE People",
    "/icona-people",
    "Profiles, conversations and the people behind the stories.",
    "The People page has its own composition and editorial selections. The public category name is Worldlane People, while the article editor offers People & Voices. The admin inventory normalizes these labels when indexing an editor article.",
    "src/sections/PeoplePage.tsx;src/data/categoryPages.ts",
  ],
  [
    "weddings",
    "Weddings",
    "/weddings",
    "Wedding stories and bridal editorial features.",
    "Weddings has a dedicated page, wedding story dataset and scoped responsive stylesheet. Its content joins the article catalog so cards, detail pages and the admin inventory can refer to the same source stories.",
    "src/sections/WeddingsPage.tsx;src/data/weddingsPage.ts;src/styles/weddings-page.css",
  ],
  [
    "magazine",
    "Magazine",
    "/magazine",
    "The editorial magazine and issue archive.",
    "Magazine combines its dedicated page with media editorial sections and issue content. The dashboard issue inventory starts from issues.ts. Current-issue changes made in the dashboard are staged locally and do not replace the public cover or archive.",
    "src/sections/MagazinePage.tsx;src/data/mediaPages.ts;src/data/issues.ts",
  ],
  [
    "video",
    "Video",
    "/video",
    "Films and visual storytelling.",
    "Video collections share the media editorial system. MainLayout opens VideoModal for video selections. Playback depends on the source URL supplied by the story; the dashboard stores editable video source metadata but does not host or transcode media.",
    "src/sections/VideoPage.tsx;src/components/VideoModal.tsx;src/data/mediaPages.ts",
  ],
  [
    "stories",
    "Stories",
    "/stories",
    "A browsing destination for editorial stories.",
    "Stories uses its own media page composition with reusable editorial sections and article cards. This public reading page is separate from the admin Story inbox, which demonstrates contributor submission review.",
    "src/sections/StoriesPage.tsx;src/sections/MediaEditorialSections.tsx;src/data/mediaPages.ts",
  ],
  [
    "article",
    "Article details",
    "/articles/[slug]",
    "Three full reading layouts behind article cards.",
    "Article lookup matches a slug or ID in articleCatalog. Article clicks cycle through layouts 1, 2 and 3 using browser-persisted navigation state. Opening a detail URL itself does not advance the cycle. Header, body, galleries, sidebar and related content are composed from reusable article components. Unknown stories use the article not-found view.",
    "src/app/articles/[slug]/page.tsx;src/data/articleDetails.ts;src/utils/articleNavigation.ts",
  ],
  [
    "about",
    "About",
    "/about",
    "WORLDLANE’s editorial identity and publication story.",
    "About uses its own copy module and page composition to introduce the magazine. Shared website framing keeps the company pages visually connected to the editorial pages.",
    "src/sections/AboutPage.tsx;src/data/aboutCopy.ts",
  ],
  [
    "contact",
    "Contact",
    "/contact",
    "Department-based contact and an email handoff.",
    "Enter a sample inquiry to preview form validation and feedback.",
    "src/sections/ContactPage.tsx;src/components/CompanyForms.tsx",
  ],
  [
    "career",
    "Career",
    "/career",
    "Opportunities and contributor information.",
    "Career presents opportunities and directs applicants toward contact. The admin Career screen demonstrates applications and opportunity management using sample workspace records; it is not connected to a live recruitment service.",
    "src/sections/CareerPage.tsx;src/sections/CompanySections.tsx",
  ],
  [
    "subscription",
    "Subscription",
    "/subscription",
    "A free newsletter signup experience.",
    "Try the free newsletter signup, pick interests and preview the confirmation.",
    "src/sections/SubscriptionPage.tsx;src/components/CompanyForms.tsx",
  ],
  [
    "advertize",
    "Advertize",
    "/advertize",
    "A brand partnership brief and submission form.",
    "Complete a sample advertising request to preview the form and its confirmation.",
    "src/sections/AdvertizePage.tsx;src/components/SubmissionForm.tsx",
  ],
  [
    "submit-story",
    "Submit Story",
    "/submit-story",
    "A contributor form for original work.",
    "Write a sample story, choose cover images and preview submission feedback. Save As Draft keeps text on this device.",
    "src/sections/SubmitStoryPage.tsx;src/components/SubmissionForm.tsx",
  ],
];

export const documentationChapters: DocumentationChapter[] = [
  { id: "public", title: "Magazine pages", description: "Explore the public page designs and their interactions.",
    entries: publicPages.map(([id, title, href, summary, details, files]) => entry(id, title, summary, [details], { href, files: files.split(";") })) },
  { id: "studio", title: "Editorial studio", description: "Try the editorial tools with sample records.",
    entries: ADMIN_NAV.map(([title, id]) => entry("studio-" + id, title, "Open this screen in the editorial studio.",
      ["Studio changes are available for the current visit."], { admin: title, status: "Browser demo" })) },
  postingGuide,
];
export function documentationText(item: DocumentationEntry) {
  return [
    item.title,
    item.summary,
    item.status,
    ...item.paragraphs,
    ...(item.steps || []),
    ...(item.facts || []).flat(),
    ...(item.files || []),
    item.markdown || "",
  ].join(" ");
}
export function documentationMarkdown() {
  return [
    "# WORLDLANE / Complete project guide",
    "Guide to the static magazine and editorial studio preview.",
    ...documentationChapters.flatMap((chapter) => [
      `## ${chapter.title}`,
      chapter.description,
      ...chapter.entries.flatMap((item) => [
        `### ${item.title}`,
        `Status: ${item.status}`,
        item.summary,
        ...item.paragraphs,
        ...(item.steps || []).map((step, index) => `${index + 1}. ${step}`),
        ...(item.facts || []).map(([label, value]) => `- ${label}: ${value}`),
        ...(item.files || []).map((file) => `Source: ${file}`),
        item.markdown || "",
      ]),
    ]),
  ].join("\n\n");
}

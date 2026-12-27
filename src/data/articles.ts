export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  category: 'home' | 'fashion' | 'beauty' | 'culture' | 'lifestyle' | 'people' | 'weddings' | 'magazine' | 'video' | 'stories';
  categoryLabel: string;
  kicker?: string;
  authorId: string;
  publishedAt: string;
  editorialDate?: string;
  readTime: string;
  heroImage: string;
  thumbnail?: { src: string; alt?: string };
  isCoverStory?: boolean;
  isFeatured?: boolean;
  isEditorPick?: boolean;
  videoUrl?: string;
  videoFormat?: 'story' | 'content';
  videoDuration?: string;
  issueId?: string;
  tags: string[];
}

export const ARTICLES: Article[] = [
  // READ NOW: Hero Cover Story (Figma Main Cover)
  {
    id: 'cover-dhaka-style',
    slug: 'the-new-guard-of-dhaka-style',
    title: 'The New Guard of Dhaka Style',
    excerpt: 'A new generation of designers, models and image-makers is redefining what contemporary Bangladeshi style looks like, balancing heritage, confidence and a distinctly modern point of view.',
    content: `For decades, South Asian fashion was often viewed through the narrow prism of either ceremonial opulence or industrial production. Today, a fearless collective of young creators in Dhaka is dismantling that dichotomy.

From Gulshan to Dhanmondi, independent ateliers are marrying centuries-old handloom techniques like Jamdani, muslin, and Nakshi Kantha with clean architectural silhouettes, gender-fluid tailoring, and conscious zero-waste pattern-making.

"We no longer look to Paris or Milan to validate who we are," says textile innovator Ayesha Chowdhury. "Our heritage is thousands of years old. What we are doing now is translating our ancestral vocabulary into the global contemporary present."

The shift is evident not just in textiles, but in visual storytelling. Photographers, art directors, and stylists are capturing Dhaka's vivid textures—from monsoon rain-washed rooftops to brutalist concrete landmarks—creating an authentic visual archive that speaks fluently to the world.`,
    category: 'fashion',
    categoryLabel: 'Fashion',
    kicker: 'Cover Story',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-28',
    readTime: '12 min read',
    heroImage: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=85',
    isCoverStory: true,
    isFeatured: true,
    issueId: 'issue-14',
    tags: ['Cover Story', 'Dhaka Fashion', 'Contemporary Style', 'Heritage Looms'],
  },

  // READ NOW: Top Right Card
  {
    id: 'sander-lak-cfda',
    slug: 'sander-lak-joins-cfda-calendar-ahead-of-nyfw',
    title: 'Sander Lak Joins CFDA Calendar Ahead of NYFW',
    excerpt: 'The visionary designer returns to the American runway calendar with a capsule celebrating tactile silks, saturated jewel tones, and unexpected textile collisions.',
    content: `The Council of Fashion Designers of America has announced the addition of Sander Lak to the official calendar for New York Fashion Week Spring/Summer 2027. Lak, whose celebrated color theory and fluid silhouettes have long captivated international fashion critics, plans to showcase an intimate collection that bridges European minimalism with Asian craft traditions.`,
    category: 'fashion',
    categoryLabel: 'Fashion',
    kicker: 'Fashion',
    authorId: 'ari-stark',
    publishedAt: '2026-06-28',
    readTime: '4 min read',
    heroImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    isFeatured: true,
    tags: ['Runway', 'NYFW', 'CFDA', 'Designers'],
  },

  // READ NOW: Bottom Left Sub-Card
  {
    id: 'faces-defining-new-era',
    slug: 'the-faces-defining-a-new-era',
    title: 'The Faces Defining a New Era',
    excerpt: 'Meet five actors, cultural tastemakers, and visual artists who are championing authentic South Asian narratives on cinema screens and digital canvases worldwide.',
    content: `From independent cinema premieres to international digital showcases, the creative landscape of Bengal is flourishing. We profile the trailblazers whose unapologetic embrace of their roots is captivating audiences from Berlin to Toronto.`,
    category: 'people',
    categoryLabel: 'Worldlane People',
    kicker: 'People',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-28',
    readTime: '6 min read',
    heroImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
    isFeatured: true,
    tags: ['Pioneers', 'Cinema', 'Interviews', 'Culture Makers'],
  },

  // LATEST IN FASHION: Card 1 (Figma runway)
  {
    id: 'young-bangladeshi-designers',
    slug: 'young-bangladeshi-designers-are-redefining-traditional-craftsmanship',
    title: 'Young Bangladeshi designers are redefining traditional craftsmanship',
    excerpt: 'Reviving age-old zardozi needlework and natural indigo dyes, emergent labels are building sustainable luxury directly rooted in craft villages.',
    content: `In workshops outside Narayanganj and Tangail, young design school graduates are sitting alongside fourth-generation artisan families. The goal is not merely preservation, but evolution: creating garments that respect the maker's dignity while challenging modern international luxury aesthetics.`,
    category: 'fashion',
    categoryLabel: 'Fashion',
    kicker: 'Runway',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-28',
    readTime: '5 min read',
    heroImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    tags: ['Runway', 'Craftsmanship', 'Sustainable Fashion', 'Atelier'],
  },

  // LATEST IN FASHION: Card 2 (Figma jewellery)
  {
    id: 'building-jewellery-wardrobe',
    slug: 'building-your-jewellery-wardrobe-essential-pieces',
    title: 'Building your jewellery wardrobe? The essential pieces for every collection',
    excerpt: 'From hand-hammered gold chokers to delicate polki pendants, a masterclass on curating timeless heirloom jewellery that spans generations.',
    content: `Jewellery in South Asia has always been more than ornamentation; it is tangible history, familial love, and an emotional talisman. Stylists share the key investment pieces every contemporary wardrobe needs—from effortless everyday chains to statement bridal medallions.`,
    category: 'fashion',
    categoryLabel: 'Fashion',
    kicker: 'Style',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-27',
    readTime: '4 min read',
    heroImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    tags: ['Jewellery', 'Style Guide', 'Heirloom', 'Gold'],
  },

  // LATEST IN FASHION: Card 3 (Figma sneakers & skirts)
  {
    id: 'style-tennis-sneakers-dresses',
    slug: '6-chic-ways-to-style-tennis-sneakers-with-dresses-and-skirts',
    title: '6 chic ways to style tennis sneakers with dresses and skirts',
    excerpt: 'Subverting the strict boundaries of formalwear, street style enthusiasts pair architectural pleats and silk slips with retro court sneakers.',
    content: `The modern uniform is all about ease and contrast. Whether heading to an art opening in Banani or an afternoon coffee on the terrace, here is how fashion editors are effortlessly styling pristine athletic sneakers with flowing silhouettes.`,
    category: 'fashion',
    categoryLabel: 'Fashion',
    kicker: 'Beauty & Trends',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-28',
    readTime: '5 min read',
    heroImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
    tags: ['Street Style', 'Trends', 'Wardrobe', 'Sneakers'],
  },

  // BEAUTY SECTION STORIES
  {
    id: 'beauty-monsoon-rituals',
    slug: 'the-monsoon-ritual-hydrating-skincare-for-tropical-climates',
    title: 'The Monsoon Ritual: Hydrating Skincare for Tropical Climates',
    excerpt: 'Balancing intense humidity with luminous radiance: botanicals, rosewater distillations, and light gel hydrators that calm skin during wet seasons.',
    content: `Tropical monsoons present unique dermatological challenges. Beauty editors explore centuries-old cold-pressed sandalwood, vetiver hydrosols, and modern niacinamide serums designed specifically for humid South Asian weather.`,
    category: 'beauty',
    categoryLabel: 'Beauty',
    kicker: 'Wellness',
    authorId: 'noshin-rahman',
    publishedAt: '2026-06-25',
    readTime: '4 min read',
    heroImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    tags: ['Skincare', 'Monsoon Beauty', 'Botanicals', 'Radiance'],
  },
  {
    id: 'beauty-old-dhaka-attars',
    slug: 'handcrafted-attars-the-scent-history-of-old-dhaka',
    title: 'Handcrafted Attars & The Scent History of Old Dhaka',
    excerpt: 'Stepping into the historic lanes of Chawkbazar where distillers still extract pure oud, ruh gulab, and motia using copper degs and degchas.',
    content: `Perfume in Bengal is an olfactory poem. We visit fourth-generation perfumers whose rare hydro-distilled floral attars have perfumed royalty and continue to enchant modern fragrance connoisseurs worldwide.`,
    category: 'beauty',
    categoryLabel: 'Beauty',
    kicker: 'Fragrance',
    authorId: 'tariq-hasan',
    publishedAt: '2026-06-23',
    readTime: '7 min read',
    heroImage: 'https://images.unsplash.com/photo-1615397349754-cfa2066a298e?auto=format&fit=crop&w=800&q=80',
    tags: ['Fragrance', 'Attar', 'Old Dhaka', 'Artisans'],
  },

  // CULTURE SECTION STORIES
  {
    id: 'culture-dhaka-art-summit',
    slug: 'inside-the-architectural-provocations-of-dhaka-art-summit',
    title: 'Inside the Architectural Provocations of Dhaka Art Summit',
    excerpt: 'How the biannual gathering has transformed Bangladesh into one of the most critical epicenters for non-Western contemporary art dialogue.',
    content: `Rather than replicating the commercial art fairs of Basel or Miami, the Dhaka Art Summit operates as an intellectual sanctuary. Curators, thinkers, and indigenous artists gather in monumental spaces designed with bamboo and clay to discuss climate, memory, and sovereignty.`,
    category: 'culture',
    categoryLabel: 'Culture',
    kicker: 'Contemporary Art',
    authorId: 'noshin-rahman',
    publishedAt: '2026-06-21',
    readTime: '8 min read',
    heroImage: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=800&q=80',
    tags: ['Art Summit', 'Architecture', 'Contemporary Art', 'Exhibitions'],
  },
  {
    id: 'culture-classical-music-delta',
    slug: 'soundscapes-of-the-delta-bengal-classical-nightly-sessions',
    title: 'Soundscapes of the Delta: The All-Night Bengal Classical Sessions',
    excerpt: 'Under open winter skies, 50,000 listeners gather in collective silence until dawn, captivated by the sitar, sarod, and evocative khayal vocals.',
    content: `No festival on the planet resembles the Bengal Classical Music Festival. Across five uninterrupted dusk-to-dawn nights, music lovers transcend time, surrendering to the ancient improvisations of the subcontinent's greatest maestros.`,
    category: 'culture',
    categoryLabel: 'Culture',
    kicker: 'Music & Heritage',
    authorId: 'tariq-hasan',
    publishedAt: '2026-06-19',
    readTime: '6 min read',
    heroImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    tags: ['Classical Music', 'Heritage', 'Ragas', 'Bengal'],
  },

  // LIFESTYLE SECTION STORIES
  {
    id: 'lifestyle-sreemangal-tea-retreat',
    slug: 'a-sanctuary-in-sreemangal-misty-tea-gardens-and-slow-living',
    title: 'A Sanctuary in Sreemangal: Misty Tea Gardens & Slow Living',
    excerpt: 'Escaping the frenetic energy of the metropolis to find architectural stillness, rain-dappled verandahs, and heirloom estate teas.',
    content: `Nestled in the rolling green hillocks of Sylhet, heritage planters’ bungalows have been reimagined by thoughtful architects. Here, mornings begin with the song of seven-colored birds and steeping fresh white tips over open verandah tables.`,
    category: 'lifestyle',
    categoryLabel: 'Lifestyle',
    kicker: 'Travel & Retreat',
    authorId: 'tariq-hasan',
    publishedAt: '2026-06-17',
    readTime: '7 min read',
    heroImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
    tags: ['Travel', 'Tea Estates', 'Architecture', 'Slow Living'],
  },
  {
    id: 'lifestyle-culinary-renaissance',
    slug: 'dhaka-culinary-renaissance-indigenous-ingredients-fine-dining',
    title: 'The Dhaka Culinary Renaissance: Indigenous Ingredients Meet Fine Dining',
    excerpt: 'Chefs are looking beyond international imports to celebrate mustard oil, fermented shidol, kachur loti, and river hilsa in dazzling tasting menus.',
    content: `A quiet gastronomic revolution is taking place across Dhaka’s culinary scene. By elevating indigenous produce that has fed the delta for millennia, young chefs are demonstrating that the true definition of luxury is freshness, terroir, and cultural pride.`,
    category: 'lifestyle',
    categoryLabel: 'Lifestyle',
    kicker: 'Culinary Arts',
    authorId: 'ari-stark',
    publishedAt: '2026-06-15',
    readTime: '5 min read',
    heroImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    tags: ['Gastronomy', 'Dhaka Dining', 'Heritage Cuisine', 'Chefs'],
  },

  // WORLDLANE PEOPLE STORIES
  {
    id: 'people-sharmeen-sultana',
    slug: 'sharmeen-sultana-weaving-future-of-jamdani',
    title: 'Sharmeen Sultana: The Master Curator Weaving the Future of Jamdani',
    excerpt: 'Her preservation initiatives have brought forgotten floral motifs from the 18th century back into existence on contemporary handlooms.',
    content: `When Sharmeen Sultana first began documenting antique Jamdani saris preserved in private collections, she found that many complex floral jals had been lost to history. Over two decades, she has trained more than 300 master weavers to reclaim these legendary patterns.`,
    category: 'people',
    categoryLabel: 'Worldlane People',
    kicker: 'In Conversation',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-14',
    readTime: '9 min read',
    heroImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    tags: ['Master Artisans', 'Interviews', 'Jamdani', 'Cultural Preservation'],
  },

  // WEDDING SECTION STORIES
  {
    id: 'wedding-rajbari-celebration',
    slug: 'heirloom-elegance-a-monsoon-wedding-at-the-heritage-rajbari',
    title: 'Heirloom Elegance: A Grand Monsoon Wedding at the Heritage Rajbari',
    excerpt: 'Surrounded by rain-washed terracotta columns and thousands of fragrant white tuberose garlands, an intimate ode to regal Bengali matrimonial traditions.',
    content: `Set in a 200-year-old restored zamindar estate on the banks of the Padma, this wedding proved that true celebration lies in emotional authenticity and heirloom craftsmanship. The bride wore an antique crimson Benarasi hand-woven with real silver zari passed down from her great-grandmother.`,
    category: 'weddings',
    categoryLabel: 'Weddings',
    kicker: 'Real Weddings',
    authorId: 'noshin-rahman',
    publishedAt: '2026-06-12',
    readTime: '8 min read',
    heroImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
    tags: ['Weddings', 'Bridal Couture', 'Heritage Venues', 'Benarasi'],
  },
  {
    id: 'wedding-bridal-compendium',
    slug: 'the-definitive-south-asian-bridal-couture-compendium',
    title: 'The Definitive South Asian Bridal Couture Compendium',
    excerpt: 'An editorial guide to the leading designers, jewelers, and styling rituals defining weddings from Dhaka to London this season.',
    content: `From sculpted blouses to sweeping dupattas adorned with delicate French knots, we survey the season’s most exquisite couture collections, providing brides with an authoritative reference guide for their once-in-a-lifetime ensembles.`,
    category: 'weddings',
    categoryLabel: 'Weddings',
    kicker: 'Bridal Guide',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-10',
    readTime: '6 min read',
    heroImage: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    tags: ['Bridal', 'Couture', 'Jewelry', 'Wedding Guide'],
  },

  // VIDEO SECTION
  {
    id: 'video-behind-the-seams',
    slug: 'behind-the-seams-the-jute-and-silk-atelier',
    title: 'Behind the Seams: The Jute & Silk Atelier (Short Documentary)',
    excerpt: 'Follow master craftsmen as raw golden fiber and mulberry silks are transformed into high-fashion garments on international runways.',
    content: `An exclusive 8-minute cinematic journey through the sunlit looms of Bangladesh, exploring the delicate human hands behind sustainable luxury fashion.`,
    category: 'video',
    categoryLabel: 'Video',
    kicker: 'Short Film',
    authorId: 'icona-editorial',
    publishedAt: '2026-06-08',
    readTime: '8 min watch',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-in-front-of-a-beige-wall-39878-large.mp4',
    videoDuration: '08:24',
    heroImage: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=80',
    tags: ['Documentary', 'Video', 'Atelier', 'Craft'],
  },
  {
    id: 'video-runway-moments',
    slug: 'runway-moments-dhaka-fashion-week-ss27',
    title: 'Runway Highlights: Dhaka Fashion Week SS27 Front Row',
    excerpt: 'Catch the standout collections, dramatic drapery, and electric runway energy from the season’s most anticipated shows.',
    content: `Exclusive backstage and front-row footage capturing the crescendo of Dhaka Fashion Week SS27.`,
    category: 'video',
    categoryLabel: 'Video',
    kicker: 'Runway Video',
    authorId: 'ari-stark',
    publishedAt: '2026-06-05',
    readTime: '5 min watch',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-backstage-of-a-fashion-show-with-models-getting-ready-40914-large.mp4',
    videoDuration: '05:12',
    heroImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
    tags: ['Runway', 'Video', 'Fashion Week'],
  },
];

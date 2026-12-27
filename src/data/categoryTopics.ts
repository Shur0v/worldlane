import { HOME_CATEGORY, homeSectionTopics } from './homeSections';

const topics: Record<string, readonly (readonly [label: string, section: string])[]> = {
  fashion: [
    ['Latest Fashion', 'latest-fashion'], ['Designer Spotlight', 'designer-spotlight'], ['Runway', 'fashion-videos'],
    ['Haute Couture', 'designer-spotlight'], ['Luxury Style', 'more-fashion'], ['Bridal Fashion', 'more-fashion'],
    ['Traditional Heritage', 'more-fashion'], ['Street Style', 'more-fashion'], ['Accessories', 'more-fashion'], ['Fashion Trends', 'more-fashion'],
  ],
  'icona-people': [
    ['Designers', 'people-latest'], ['Entrepreneurs', 'people-classics'], ['Artists', 'people-culture'],
    ['Celebrities', 'people-magazine'], ['Creatives', 'people-latest-feature'], ['Influencers', 'people-videos'], ['Rising Icons', 'more-people'],
  ],
  beauty: [
    ['Makeup', 'latest-beauty'], ['Skincare', 'latest-beauty'], ['Hair', 'features-beauty'], ['Wellness', 'features-beauty'],
    ['Beauty Trends', 'more-beauty'], ['Expert Advice', 'more-beauty'], ['Product Reviews', 'more-beauty'],
  ],
  culture: [
    ['Bangladeshi Heritage', 'latest-culture'], ['Art & Design', 'latest-culture'], ['Craftsmanship', 'features-culture'],
    ['Architecture & Spaces', 'features-culture'], ['Heritage & Identity', 'more-culture'], ['Food & Entertaining', 'more-culture'],
    ['Festivals', 'more-culture'], ['Global Bangladesh', 'more-culture'],
  ],
  lifestyle: [
    ['Bangladeshi Heritage', 'latest-lifestyle'], ['Luxury Living', 'latest-lifestyle'], ['Travel', 'features-lifestyle'],
    ['Dining', 'features-lifestyle'], ['Homes', 'more-lifestyle'], ['Interior Design', 'more-lifestyle'],
    ['Cars', 'more-lifestyle'], ['Technology', 'more-lifestyle'], ['Wellness', 'more-lifestyle'],
  ],
  weddings: [
    ['Bridal Fashion', 'wedding-magazine'], ['Wedding Jewellery', 'wedding-magazine'], ['Wedding Designers', 'latest-weddings'],
    ['Real Weddings', 'latest-weddings'], ['Venues', 'more-weddings'], ['Decor', 'more-weddings'], ['Photography', 'video'], ['Wedding Planning', 'wedding-planning'],
  ],
  magazine: [
    ['Latest Issue', 'magazine-cover'], ['Cover Stories', 'magazine-covers'], ['Digital Edition', 'magazine-covers'],
    ['Archive', 'more-magazine'], ['Editorials', 'magazine-editorials'], ['Subscribe', ''],
  ],
  video: [
    ['Fashion Films', 'latest-videos'], ['Interviews', 'off-the-cuff'], ['Behind the Scenes', 'in-the-bag'],
    ['Designer Stories', 'icona-world'], ['Beauty Tutorials', 'life-in-looks'], ['Events', 'now-serving'],
  ],
};

export const categoryTopicSlug = (slug: string) => slug === 'people' ? 'icona-people' : slug;
export const subcategoryOptions = (value = '') => [...new Set(value.split(/\r?\n/).map(name => name.trim()).filter(Boolean))];
export function builtInCategoryTopics(slug: string) {
  const key = categoryTopicSlug(slug);
  return Object.hasOwn(topics, key) ? topics[key] : [];
}
export function categoryTopicNames(slug: string, custom?: string) {
  if (slug === HOME_CATEGORY) return homeSectionTopics();
  const builtIn = builtInCategoryTopics(slug).map(([label]) => label);
  const keys = new Set(builtIn.map(label => label.toLowerCase()));
  return [...builtIn, ...subcategoryOptions(custom).filter(label => {
    const key = label.toLowerCase();
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  })];
}

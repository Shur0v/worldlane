import schools from './japan-universities.json';

const levels: Record<string, string> = { B: 'Bachelor’s', M: 'Master’s', D: 'Doctoral', P: 'Professional' };
export const japanCampuses = schools.map(([name, prefecture, id, degrees]) => ({
  name,
  prefecture,
  id,
  degrees,
  label: Array.from(degrees, (c) => levels[c]).join(', '),
  href: 'https://www.nicjp.niad.ac.jp/en/institute/' + id + '.html',
}));
export const prefectures = [...new Set(japanCampuses.map((s) => s.prefecture))].sort().map((place) => {
  const list = japanCampuses.filter((s) => s.prefecture === place);
  const masters = list.filter((s) => s.degrees.includes('M'));
  const phd = list.filter((s) => s.degrees.includes('D'));
  const example = masters[0] || list[0];
  return {
    scope: 'study',
    topic: 'Campus directory',
    title: place + ' — university directory for international students',
    lead: `Explore ${list.length} university records for ${place}, including ${example.name}. Follow each school’s link to its entry in Japan’s official higher education directory.`,
    heading: `Which degrees can you pursue in ${place}?`,
    body: `Of the ${list.length} institutions listed here, ${masters.length} have a master’s degree entry and ${phd.length} have a doctoral entry. A single university may appear in both counts. Start with the degree labels below. If you’re finishing HSC in Bangladesh, look for a bachelor’s course and open the international undergraduate admissions page.`,
    action: `How to compare campuses in ${place}`,
    next: `Try this with ${example.name}. Find the address of the department that teaches your subject. Compare it with the address on the institution record. If they differ, use the teaching site to look for rooms. ${list.length > 1 ? 'Repeat the exercise for ' + list[list.length - 1].name + ' if it offers your field.' : ''} Check whether you’ll move between sites after the first year.`,
    url: 'https://www.nicjp.niad.ac.jp/en/search/index.php',
  };
});

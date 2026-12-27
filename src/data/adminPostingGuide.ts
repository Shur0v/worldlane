import type { DocumentationChapter, DocumentationEntry } from './adminDocumentation';

const topic = (id: string, title: string, summary: string, paragraphs: string[], extra: Partial<DocumentationEntry> = {}): DocumentationEntry => ({
  id, title, summary, paragraphs, status: 'Browser demo', ...extra,
});

export const postingGuide: DocumentationChapter = {
  id: 'posting',
  title: 'Create & arrange a post',
  description: 'A practical screen-by-screen handbook. Follow the checklists while creating a story, arranging its pictures and publishing it.',
  entries: [
    topic('posting-route', '01 / Where to write and upload', 'Create Article opens the reading canvas. Drafts reopens unfinished writing.', [
      'Open Create Article for a new story. To continue an existing one, use Review and Open Article Editor from All Articles, Drafts or the Publishing Calendar.',
      'Choose the main category and layout. The usual layout puts the cover below the headline, the split layout places them side by side on desktop, and the large-cover layout places the headline over the image.',
      'Open View Sample to explore a complete English article in the selected layout. The sample is separate from your draft.',
    ], { status: 'Implemented', admin: 'Create Article' }),
    topic('posting-fields', '02 / Fill the story information', 'Set the main category, headline, writer and optional short introduction.', [
      'Choose one active main category. The subcategory list matches the topics on that public page. Add more topics under Categories, one per line. Choosing another main category clears the previous subcategory.',
      'Write the headline, byline and optional short introduction on the reading canvas. Reading time is calculated from the main paragraphs.',
      'Publishing and scheduling require an active main category, headline, byline, cover and at least 50 words in the body paragraphs. Headings, the introduction under the headline and image descriptions are excluded.',
    ], { status: 'Implemented', admin: 'Create Article' }),
    topic('posting-pictures', '03 / Upload the cover and inline images', 'Upload where each image belongs and check its crop.', [
      'Use Upload Cover for the lead photograph. Upload the other pictures directly in the two gallery frames and the portrait frame beside its text. Open Add Content at any break between sections for extra images, image pairs or text with an image.',
      'Upload JPG, PNG or WebP up to 10 MB per image. Use the same frame to replace or remove an image and add an optional description. A failed upload shows a retry control and retains the previous image.',
      'Selected images are available for the current visit.',
    ], { status: 'Implemented', admin: 'Create Article' }),
    topic('posting-sequence', '04 / Arrange the reading sequence', 'Paragraphs, headings and images keep their order across layouts.', [
      'Paste text with blank lines to create separate paragraphs. Open Add Content at the insertion point you want. In a text group, use Add Paragraph or Add Heading to add text within the group.',
      'Use Drag Section to change the reading order. Use Drag Image to swap photos between frames or drop a photo between sections. On a phone or keyboard, use Move Up, Move Down, Swap Images, and the Left, Right or Full Width buttons where available.',
    ], { status: 'Implemented', admin: 'Create Article', steps: ['Enter the opening paragraphs.', 'Insert a photograph after the related paragraph.', 'Open mobile preview to check the order.'] }),
    topic('posting-preview-save', '05 / Preview, save and publish', 'Review both device widths before publishing or scheduling.', [
      'Preview opens the current writing with Desktop and Mobile buttons. It works before a save. The ? controls open Bengali help.',
      'Save Draft keeps unfinished writing in the studio for the current visit.',
      'Publish marks the sample article Published in the studio. To preview scheduling, open আরও সেটিংস, select a future date and time, then choose Schedule Publication.',
    ], { status: 'Implemented', admin: 'Create Article' }),
    topic('posting-placement', '06 / Place a story on the homepage', 'Set feature flags or assign a published story to a specific homepage position.', [
      'Find the five promotion settings under আরও সেটিংস. They take effect with the published version.',
      'To publish directly into a homepage section, choose Home and the matching subcategory in Create Article. To promote a story from any category, open Homepage and choose it as the section’s lead.',
      'Use Visible, Move Up and Move Down in Homepage to change the order and visibility of whole sections. Select View Homepage to check the result.',
    ], { status: 'Implemented', admin: 'Homepage' }),
    topic('posting-samples', '07 / Practice with an editorial sample', 'Explore the English layout sample or a fictional catalog story.', [
      'Use View Sample for the English story with its cover, paragraphs, headings, photo pair and portrait in each of the three layouts.',
      'All Articles also contains the existing fictional sample stories. Revisions saved as drafts stay in the studio until explicitly published.',
    ], { status: 'Implemented', admin: 'All Articles', href: '/articles/the-wardrobe-we-build-slowly' }),
    topic('posting-reader-behavior', '08 / Reader experience and final checks', 'Slideshow timing, category navigation and equal-size card grids.', [
      'Existing hero designs with navigation dots rotate automatically every four seconds. Selecting a dot chooses that story and restarts its four-second interval. The cycle wraps to the first story, and a hidden document does not advance. Dots remain the only manual controls for these hero slides. Sections designed with editorial arrows retain those controls.',
      'Public menu, mobile drawer and footer page links use Next.js client navigation so they keep the document loaded when changing routes. A first visit can still require route data or images; asset loading is separate from a full-page browser reload. Image cards no longer hide a loaded image behind an additional entrance animation.',
      'Equal three-column editorial rows use equal tracks and matching image ratios. Their title area accommodates two lines so the author and Read more positions stay aligned. Designed lead/sidebar layouts and advertisement columns retain their intentional proportions.',
      'The shared header uses the original Figma logo and icons, desktop dimensions, dividers and spacing. Category hover, keyboard focus and the active page use the red underline. Menu, both search controls, theme switching and Subscribe retain their existing behavior. On small screens, controls remain accessible and the category bar scrolls horizontally.',
    ], { status: 'Implemented', href: '/', steps: ['Read the sample on a desktop and a narrow phone screen.', 'Wait four seconds on a hero with dots, then select another dot.', 'Check that matching cards align and pictures do not stretch.', 'Navigate between categories and check the active red underline.', 'Check Menu, Search, theme switching and Subscribe after any header styling change.'], files: ['src/hooks/useAutoSlides.ts', 'src/components/Header.tsx', 'src/components/Navigation.tsx', 'src/data/demoArticles.ts', 'src/styles/navigation.css'] }),
  ],
};

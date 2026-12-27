# Worldlane implementation prompt

Work in E:\worldlane. Execute Phase 1 only. Stop after verification and report changed files, checks, screenshots and any missing data. The existing Worldlane frontend, based on Icona Magazine, is the visual source of truth. Keep it frontend-only.

## Hard limits

Only change the public navigation area and its state. This includes the ticker, masthead, primary country row and corresponding links in the menu drawer. Preserve each row's existing height at every breakpoint, typography, spacing outside the header, sticky behavior and content start position. Keep the current light and dark body themes untouched. Scope all new colors to navigation. Do not change global CSS variables, page templates, images, editorial text, article variants, in-page topic bars, search results, footer, newsletter, subscription page or admin UI. Preserve every ad component, slot, wrapper, label, close control, breakpoint, size and position. No backend, database or analytics integration.

## Phase 1 — Navigation

1. Before editing, capture the homepage, Culture page and one article at 390, 768, 1440 and 1920 CSS pixels in both themes. Record header and ad bounding rectangles, scroll positions and first content coordinates. Use identical viewport, data, fonts and carousel state for comparisons.

2. Retain the existing ticker animation and separators. Replace just the ticker text with these strings.

   - STUDY & WORK ABROAD
   - UNIVERSITY INTAKES
   - SCHOLARSHIPS & FUNDING
   - INTERNATIONAL JOBS
   - VISA & IMMIGRATION GUIDES

   In Study omit the jobs item. In Work omit intakes and scholarships. Use STUDY ABROAD or WORK ABROAD as the first item when filtered.

3. Move the existing Worldlane logo to the left, linked to home. Keep Menu and Search beside it. Keep the existing quick search and theme controls on the right. Replace only the masthead Subscribe button with one compact segmented control labelled All | Study | Work. Preserve subscription links elsewhere. On narrow screens use the existing rows, with logo and utilities in available space, icon-only Menu and Search, and the selector fully visible. Keep the country row horizontally scrollable. Prevent overlap and page-level horizontal overflow at 320px. Do not add a new row.

4. Use one accessible radio group named “Explore by audience”. First visit selects All. One click on Study or Work immediately selects that mode and reorders the country links without a reload, confirmation, redirect or scroll jump. All restores mixed mode. Support keyboard arrows, focus indication and a non-color selected indicator. Preserve the selected country and keyboard focus when items move. Share the same mode across desktop, mobile and drawer. Preserve mode across internal navigation and refresh via a validated mode query parameter and localStorage, with URL taking priority. Support Back and Forward, preserve unrelated query parameters including layout, and keep theme state independent. Do not show a claim that page content has been filtered in this phase.

5. Build a single frontend country configuration for the primary row and drawer. Check src/components/Navigation.tsx for both site.menus and MAIN_NAV_ITEMS. Do not rename shared catalog IDs or overwrite admin menu data. Replace editorial category links only in public navigation. Keep utility links. Use “Countries” as the navigation label. Proposed preview mapping follows. Reuse the existing destinations as template previews until country content exists. Do not publish them as real immigration pages.

   | Country | Existing layout route |
   | --- | --- |
   | Australia | /lifestyle |
   | Canada | /fashion |
   | Germany | /culture |
   | Italy | /weddings |
   | Japan | /beauty |
   | United Kingdom | /magazine |

   Keep all other existing pages and templates available at their current URLs. Determine the active item by destination, never array position. Place an “All countries” link in the drawer that reveals the full alphabetical list without adding a page.

6. Make country order a derived value of mode and available data. All ranks by the sum of distinct open university intake sessions and distinct open job postings. Study ranks by sessions only. Work ranks by postings only. Deduplicate programs in a single session and syndicated job postings. Ignore closed, expired and unverified records. Use supplied verified sector traffic over the last seven complete days to break ties if available, then country name. Without analytics use alphabetical ties. Keep countries with zero or unknown counts accessible. When reliable data is absent, use alphabetical order and show no counts. Never present test values as live data. Use a local test fixture to demonstrate instant reordering. No network requests or invented production statistics.

7. Apply this palette only inside navigation using scoped CSS variables and the existing theme switch.

   | Role | Light | Dark |
   | --- | --- | --- |
   | Masthead and country row | #F6F8FA | #0C1521 |
   | Ticker and selected dark surface | #102942 | #121F2E |
   | Ticker text | #F0F5FA | #F0F5FA |
   | Logo and navigation text | #102942 | #F0F5FA |
   | Secondary labels and control borders | #506478 | #A7BDD0 |
   | Decorative rules | #D6E0E8 | #30465A |
   | Selector track | #EAF0F5 | #1A2B3E |
   | Selected All or Work fill | #006B5C | #59DDC1 |
   | Selected Study fill | #2056AA | #91BAFF |
   | Selected text | #FFFFFF | #0C1521 |
   | Keyboard focus | #185ABC | #8DC9FF |

   Use the corresponding active accent and an underline for the current country. Keep the wordmark shape unchanged. Verify text contrast of at least 4.5 to 1 and essential control contrast of at least 3 to 1.

8. Start with src/components/Header.tsx, Navigation.tsx, TopBarTicker.tsx, MobileMenuDrawer.tsx, src/layouts/MainLayout.tsx and src/styles/navigation.css. Keep new state and ranking helpers isolated. Keep existing preview restrictions and subscription handlers used outside the header.

9. Verify using test-only counts of Canada 12 sessions and 2 jobs, Germany 6 and 18, Japan 2 and 11. Expect All to show Germany, Canada, Japan. Study shows Canada, Germany, Japan. Work shows Germany, Japan, Canada. Close eight German jobs and verify Japan leads Work, Germany still leads All and Study is unchanged. Test ties, unavailable data, duplicate records, rapid switching, theme, menu, search, reload, history and mobile scrolling. Run npm test, npm run lint and npm run build. Compare before and after screenshots below the navigation. At the supplied desktop reference size the Culture top ad is 1300 × 250 CSS pixels. Confirm exact baseline dimensions and coordinates at every viewport. Do not force that desktop size on mobile. Fix any displacement in the header itself.

## Later phases — do not execute now

2. Connect verified country and audience data to the existing content slots. Classify each record by country, Study, Work or shared applicability, source, unique ID and opening and closing dates with time zone. Preserve the existing layout assigned to each destination. Show only that country's data. Use stable country URLs once the content exists.

3. Apply the same audience selector across home sections, country pages, search, listings, related articles and View all links. All mixes both audiences and deduplicates shared records. Study excludes work-only content and Work excludes study-only content, including headings, counts and links. Keep relevant shared guides. Preserve ads independently of filtering. Use existing slots for empty states such as “No open intakes in Canada right now” or “No open jobs in Canada right now”. Never replace an empty slot with opposite-sector content.

4. Keep the three existing article detail layouts and their current selection logic. Verify all three with country and audience data, without changing page structure or ad geometry. Extend the palette to other surfaces only after separate approval.

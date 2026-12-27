# Worldlane editorial frontend

Run `npm run dev` for editing. Run `npm test`, `npm run lint` and `npm run build` before serving the generated `out` folder. Set `PUBLIC_SITE_URL` to the public origin before a production build.

## Editorial content

- The 10 destination routes in `src/utils/countryNavigation.ts` retain their original templates and paths. Change directory copy and official links in `src/editorial/destinations.json`. Check all external links before publication.
- Edit general guides in `src/editorial/guides.ts`. Study and Work each include shared guides tagged `both`. Comparison pieces tagged `mixed` only appear in All. A shared article URL still opens directly.
- The slot preferences in `src/editorial/catalog.ts` select stories for the existing homepage sections. Use the existing layout definitions for section order. Slots keep the template artwork, which is illustrative. Stories can repeat where there are more slots than relevant articles.
- Bookmarks and the audience preference stay in this browser. Search uses the local catalog. Contact, newsletter and correction forms are previews.

## Review an opening

1. Open `/admin/opportunities/`. This is a public, local editing tool without accounts. Never include private data. Add a draft or import an array of records. Use **Save locally** and **Restore draft** for work in progress.
2. Check the original notice, application destination, dates, eligibility and terms manually. Use the exact country label from the navigation. Enter ISO timestamps with time zones and a public reviewer credit. Use one stable canonicalId per job or intake session, and a unique lowercase hyphenated id per record. Include units, currency and period where applicable.
3. Choose approved, withdrawn or closed for reviewed entries. Validate the file and export the reviewed records. Validation checks structure and timing only. Keep unfinished drafts in separate local working files. Review the export before replacing `src/editorial/listings.json` and rebuilding. All data included in a static build is public, including future or closed records.
4. Check `/opportunities/`, the destination page and the article. The latest reviewed record for a destination, type and canonicalId controls visibility. The browser clock controls opening and expiry. Only distinct active jobs and intake sessions influence menu ranking. Without records the menu stays alphabetical. On localhost, `/?mode=study&navDemo=1` tests ranking using sample counts only.

No live publishing, scraping, automated verification, account sync, AI provider or database is connected.

# Documentation workflow design QA

Review date: 25 October 2026. Scope: ICONA documentation only.

## Reference and comparison

Source: the supplied `E:/jwelary` project's `/admin?tab=documentation` screen, now verified in its full running preview on port 3000. The earlier isolated render used the actual supplied Documentation component and stylesheet while its generated preview bundle was being restored. The full live reference is the authoritative final target.

Source screenshot: `.design/documentation-live-reference.png`. Initial ICONA screenshots: `.design/documentation-workflows-desktop-before.png`, `.design/documentation-workflow-panel.png`, `.design/documentation-tooltip-before.png`.

## Initial findings

- P2: Workflow panel headings and the documentation font did not match the full live reference's 16px Plus Jakarta Sans treatment. Use the supplied reference's actual locally built font asset, scoped to documentation.
- P2: Extra per-topic step counters made topic tiles denser than the reference. Keep counts in the selected workflow header and remove tile counters.
- P2: Long tooltip placement and dismissal needed viewport-aware behavior. Above/below placement, bounded scrolling and Escape dismissal have been implemented and browser-verified.

ICONA's black/red admin navigation, outer page heading and saved functional shell are intentionally retained. The added group filters, personal checklist, full-detail disclosure and retained library implement the requested complete operating guide; they are intentional additions to the reference's workflow structure.

## Final comparison

The focused source/implementation card comparison was opened together in `.design/documentation-card-comparison.png` (reference left, ICONA right). It uses actual screenshot crops at 760 CSS pixels wide with no rescaling. The source and implementation were captured in desktop browser contexts at device scale 1. The final live reference is also available in `.design/documentation-live-reference.png`; the final ICONA context is `.design/documentation-workflows-desktop-final.png`. Mobile guidance is `.design/documentation-workflows-mobile-final.png`.

All initial P2 findings have been addressed and rechecked:

- **Fonts/typography:** actual local Plus Jakarta Sans font assets from the supplied project are loaded, with their OFL license retained. Panel/card headings are 16px. Controls and instructional copy follow the reference hierarchy. ICONA's outer editorial heading remains intentionally unchanged.
- **Spacing/layout rhythm:** numbered cards retain the source's 760px maximum width, 26px padding, 20px gap, 42px number tile, 12px border radius and 80px arrow connector. Topic counters were removed, returning to the reference's compact four-column grid. The new inline details/review controls add a small intentional card-height difference; workflow content and line wrapping differ because this is ICONA's guide.
- **Colors/tokens:** cream panel, white cards, warm gold outlines, selected-topic fill and dark brown tooltip match the source values. Public website styling is unaffected. ICONA's existing red focus outline and black/red admin shell remain consistent with the project.
- **Images/assets:** this documentation flow contains no editorial raster imagery. BookOpen, ArrowDown, CheckCircle2 and related controls use the same Lucide icon library as the source. No screenshot is used as a replacement for functional content.
- **Copy/content:** 29 workflows and 116 steps describe ICONA's actual screens and current backend behavior. Each contains action/check/result guidance; relevant cautions are present. The original 100-topic library is preserved with explicit historical-context labeling. Full export contains both workflows and retained source reports.

## Production checks

- All 29 workflow destinations selected correctly; all 116 steps have their full details.
- Full-text search matches detailed instructions, including content absent from topic titles; zero results presents a useful reset state.
- Expand/collapse all, individual disclosure and personal checklist controls work. Reading progress restores after hydration/reload and was reset after testing.
- A copied step link restores the selected workflow and expanded step. Existing library links remain supported.
- A real Markdown download contains all workflows and the retained source library (173,298 characters at verification).
- The existing admin destination opens correctly and browser Back restores documentation.
- Keyboard focus reveals a bounded tooltip; Escape dismisses it while keeping focus. Tooltip placement stays within the tested viewport, and touch users can expand the full inline content.
- Production viewport checks at 320, 390, 768 and 1440 pixels report no horizontal overflow. The final phone screenshot was recaptured after viewport rendering settled.
- Scoped ESLint, TypeScript/production build and `git diff --check` passed. No browser JavaScript errors were observed. Backend/API tests were not repeated for this documentation-only change.
- The supplied reference project's generated preview was rebuilt and restored on port 3000; its source working tree remains clean. ICONA runs on port 3002.

## Remaining notes

No unresolved P0/P1/P2 design issues. The added group filters, reading checklist, full-detail disclosure and library switch are intentional functional additions requested for a complete, approachable guide. No external publishing or production-service configuration was performed.

final result: passed

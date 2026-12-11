# Ideoscope interface design

## Product scope
A browser-local political values questionnaire and reference reader. The main jobs are choosing a test, answering, reading a result, understanding evidence and saving a report. No marketing slogans or decorative landing-page hero.

## Sources for the review
- Anthropic Frontend Design: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- Impeccable: https://github.com/pbakaus/impeccable (design direction, critique, audit)
- Vercel Web Interface Guidelines: https://vercel.com/design/guidelines

These public guidelines are read and applied as design references; no external executable skill was installed in the runtime. Their content is not vendored.

## Design decisions
- Use a cool white reading surface, ink #1d2635, muted text #5e6978, border #d8dee7, action #234f88. Spectrum endpoints #3567a8 and #ad513f indicate opposing ends only, not political camps. Use the dark palette from CSS tokens.
- Native CJK typefaces for reliable local rendering; no external font calls. Clear hierarchy, tabular numbers, no all-caps eyebrows, generic slogan, ornamental arrows, hero graphic, fabricated portraits or newspaper imitation.
- Home (v0.25): compact product introduction and real bank counts alongside a five-row test selector; the standard mode is the default, not a claim of psychometric superiority. Use the existing logo’s deep green for home actions only, with dark-mode tokens. Show the eight-topic index below, then library and local archive. On phones stack the same content; do not add a decorative hero or synthetic scores. Topic colors locate categories, not political preferences.
- Quiz (v0.26): stable question reading area, neutral equal-weight answers, compact mobile rows, mode and topic context, exact response-count progress and local save status. Preserve immediate answer advance, separate unsure, keyboard shortcuts, previous/next review and paged question navigation. Explicit unsure counts as completed, not as a valid scored response. Future unanswered questions cannot be skipped.
- Results (v0.27): report scope and valid-response counts, primary sharing/archive actions with secondary exports, paired reference conclusions, compact topic overview and complete dimension detail. Overview uses individual signed axes with explicit missing states, never a fabricated aggregate political coordinate. Topic navigation resets filters and focuses detail. All exports retain the existing full report.
- Reference library: searchable index and reading pane. Do not replace data with visual filler.
- Responsive layout, native buttons and radios, focus indicator, no horizontal page overflow, no gratuitous animation. All data and computation stay local.

## Review gates
1. Compare screenshots at desktop, tablet, and phone sizes; check real text, no overflow, no inaccessible clipped controls, consistent color and type.
2. Complete a real test, review the result, verify missing data, historical evidence, download PNG and JSON, reload existing records, test dark mode and language.
3. Preserve every existing quiz mode, question ID, source, computation and deployment contract. Verify changes with the Chromium smoke test before release.
4. Do not claim a human visual review from a successful automated test alone. Aesthetic evaluation requires inspecting rendered screenshots.

## Prior issues addressed
Remove the cream/serif newspaper styling, decorative section numbering and fragmented top-level cards. Make the actual test-length choice prominent, shorten the result's first screen by collapsing historical evidence, keep comparison scope explicit. Further visual review and accessibility testing may identify additional changes.

## v0.43 interface refinement
Use stronger control borders separate from decorative dividers, slightly darker secondary text on light surfaces, and visible current-page navigation. Report overview precedes the optional detailed thinker catalog; narrow phones display full-width axis plots with at least 12px labels and values, and all three report metrics remain visible. Browser checks cover representative theme token combinations (4.5:1 text, 3:1 control edges), narrow viewport overflow and screenshots; they do not establish site-wide WCAG compliance. No external fonts, libraries or deployment assets are added.

## v0.45 product entry
A deep-green brand panel contrasts with the test selector. The radial diagram shows eight theme spokes and six dots per spoke, representing the structure of the questionnaire only, never a synthetic user result. A live selected-mode summary and mobile jump button make the starting action clearer. Topic cards and a two-by-two reference directory have real labels rather than decorative icons; no external artwork or font downloads. Keep previous functionality, theme controls, and explicit local storage/measurement caveats. Visual inspection on real devices remains necessary.

## v0.46 focused questionnaire
Use a green progress header consistent with the homepage, one question/answer workspace, and secondary utility controls. All seven scored responses use equal size and neutral color; uncertainty is visually separated but remains a full-size answer. The review instruction changes only for an answered item, and the local-save indicator uses text and a shape as well as color. Keep immediate advance, native focus, shortcuts and the entire review/navigation system. No sticky bars or animations that could obscure or delay responses. Compact mobile spacing; desktop uses a single calm reading surface. No changes to scoring or question data.

## v0.46.1 home correction
User screenshot showed an oversized promotional headline with awkward CJK wrapping and a decorative diagram occupying a large green panel. Remove both, use the product's functional name and plain description, and organize the five selectable modes in one compact workspace. Reserve green for meaningful selected states and actions. Avoid slogans, decorative pseudo-data and filler panels. The v0.45 home direction is superseded; questionnaire and report styles remain unchanged.

## v0.47 result report
Use actual calculated agreement values for comparison bars; show coverage beside the values and retain methodological limitations. Use section navigation instead of decorative summaries or identity slogans, preserve the distinct missing and neutral states, and keep every dimension and comparison accessible. The report navigation uses buttons rather than URL fragments containing private data. Homepage mode layout uses an inner grid within the semantic fieldset for consistent browser layout. A browser test checks real rendered coordinates.

## v0.48 share cards
Use plain white report paper with a green brand rule, no promotional slogan, no decorative data. Only explicitly selected result sections are rendered. A neutral empty selection does not disclose test scope, scores or comparisons. Two canvas sizes use the same preview and PNG renderer. For long tied lists, show three names plus the number of additional names; the full report remains authoritative. The export is entirely local and the dialog resets all consent toggles on every opening.

## v0.49 test-first workflow
Place the actual axis overview before secondary interpretation. Provide optional review and supplementary questions directly after the overview, and retain the full comparison and detailed report. Review can open any answered question, including unsure items; the user can return to the result without changing a response or traversing all later questions. Resume uses real completion counts. A completed review cursor can return to its report from home. No additional interpretation of uncertainty as error or pressure to change an unsure answer.

## v0.50 acceptance gates
Run npm test (including lifecycle tests), browser acceptance and release packaging. The lifecycle matrix uses deterministic synthetic sessions, not collected user responses, and checks all 13 test entry points. Review expansion is synchronous on user activation, with native toggle fallback. Browser coverage includes editing an unsure response and restoring a supplementary session. Passing synthetic checks is not evidence of psychometric validity or a human device usability audit.

## v0.53 specialist continuation
A real measurement workflow rather than an extra catalog feature. A completed 24-item specialist test covers the same four base items per axis as the 192-item deep general test. Carry over those base items and optional answered supplements, add 168 unused items from the other seven themes, preserve the base-length invariant and do not ask previously answered supplemental items again on the first pass. The continuation panel reports exact reused, added and total question counts. Explicit confirmation explains that the standalone report is replaced unless manually archived or backed up. No automatic archival, no inferred responses, no changes to scoring or active bank.

## v0.54 history comparisons
The archive summarizes actual score differences and response coverage separately; categories can overlap. Single-axis observations use a common signed scale and retain missing points without interpolation. The selected archive is marked, same-day entries have deterministic ordering, and incompatible mode/scope/base-length/bank/scoring records are excluded. Archive timestamps are save times, not independently verified test dates; repeated saves can appear separately. No inference of a true attitude change. All records remain on the device.

## v0.55 archive identity
Use a random per-attempt ID, not a hash of political responses. Preserve it during reload, backup, supplements and specialist continuation. Same attempt+bank+scoring+mode+group+base length can have one current score summary. Re-saving an identical summary is a no-op; explicit save after edits updates that summary and retains its first-save timestamp, with last-update metadata. Different attempts are distinct even when scores match. Older unidentified archives are untouched and older backups without an attempt ID cannot be reliably deduplicated against old records. Export summaries locally as JSON; no merge/import workflow yet. This is single-browser storage, not an atomic multi-tab database.

## v0.56 questionnaire navigation
Use actual response states for question filters and availability. Keep the original displayed question numbers after filtering. Direct jump cannot skip uncompleted questions. Provide a separate jump back to the first unanswered question while reviewing old answers. All controls are keyboard accessible, localized and have 44px targets. No mandatory timers, auto-generated personality commentary or scoring changes.

## v0.57 measurement edition boundary
Production delegates session restore, report scoring and archive operations to a version registry restricted to the approved bank. The offline suite demonstrates two independent editions with strict version dispatch, preserves old module snapshots and refuses cross-version comparisons. Browser rendering and other workflows still use v1; no visible experimental selector or candidate matching claims. Candidate activation is a separate release gate.

## v0.59 release acceptance
Browser smoke retains existing detailed workflows and adds all 13 entry points with actual initial answering and reload/resume; the layout matrix exercises three locales, light/dark themes and 320/390/768/1280px widths on home and quiz. Record any external or non-GET/HEAD request without allowing it, assert that private URLs/history state carry no answers, and verify exact session contents across language/theme switches. Capture selected screenshots; automated layout assertions are not a manual visual audit or a WCAG certification. The released ZIP must contain exactly the six expected files, match their checked-out bytes and match its published SHA-256. No new runtime dependency, data collection or experimental bank.

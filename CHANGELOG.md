# Changelog

## v0.59.0 — 2026-12-11
- Release acceptance: exercise all 13 test entry points in real Chromium sessions, including answering, pause/reload/resume, language switching and exact persisted-response checks. Add a 3-language × 2-theme × 4-viewport visual layout matrix, local-only request monitoring, private route-state checks, and six-file packaged-release checksum/content verification. Keep the approved v1 bank and scoring unchanged. Publish only after existing and new acceptance gates pass.

## v0.58.0 — 2026-12-11
- Review all 40 draft bilingual items, revise 16 with new IDs and documented reasons, retain the original candidate revision, and annotate editorial overlap groups across both scoring directions. Inventory all existing reference profiles against the four changed constructs; block affected profiles and leave the remainder pending review. No candidate activation, no changed production scores, no empirical validation claims.

## v0.57.0 — 2026-12-11
- Preserve the complete v1 data and scoring modules as immutable-version research snapshots; introduce an edition registry that dispatches validation, scoring, archive reads and comparisons by bank/scoring identifiers. Production registers only the approved v1 edition. Offline tests build a complete 48-axis candidate edition by replacing the four draft axes, exercise both editions and reject cross-version comparisons, unknown versions and mislabeled sessions. No candidate activation, reference-profile remapping or multi-edition browser UI yet.

## v0.56.0 — 2026-12-11
- Add question-map filtering for valid answers, unsure and unanswered items, direct question-number navigation with sequential-answer guards, and a shortcut from reviewed items to the first unanswered question. Preserve the actual question order, answers, scoring and existing 40-item pagination. Guard keyboard shortcuts during IME composition. Add navigation state and browser regression tests.

## v0.55.0 — 2026-12-11
- Add local random attempt IDs and idempotent archive saving. Re-saving the same attempt and report scope does not create a duplicate; changes to its score summary update the existing record while keeping its first-save time. A distinct attempt with identical scores is retained, and a specialist-to-general continuation may retain both scopes. Legacy unidentified archive entries are never silently merged. Add local JSON archive export and first-save/last-update labels. No new server storage or scoring changes.

## v0.54.0 — 2026-12-11
- Add descriptive history comparison counts, changed-score/coverage/missing filters, per-axis answer coverage before and after, and chronological single-axis observations of comparable archived tests. Keep the existing bank/mode/scope/base-length restrictions. No interpolation, trend forecast, significance claims or cross-mode comparison; no new stored personal data. Add regression tests for compatible cohorts, missingness and coverage.

## v0.53.0 — 2026-12-11
- Continue a completed specialist questionnaire into the four-item-per-axis deep general mode, retaining every response, including prior supplemental items, and adding 168 items from the other seven themes. Preserve the 192-item balanced base and place previously answered supplements after the new base items; skip them on first-pass completion without changing manual review. Explicit confirmation and archive/backup guidance before replacing the standalone specialist report. No bank or scoring changes. Add all-eight-theme continuation tests, including supplemented and legacy sessions, and browser checks for cancellation, resume and report completion.

## v0.52.0 — 2026-12-11
- Preserve a canonical v1 scoring-item snapshot; add an offline bilingual editorial draft for four problematic constructs (40 new candidate items with new IDs). Add structural, legacy fingerprint and synthetic direction checks. The candidate is not included in the browser, scoring, reference profiles or production bank. Independent semantic review, empirical validation, and multi-bank execution remain prerequisites to activation.

## v0.51.0 — 2026-12-11
- Add explicit bank and scoring identifiers to new sessions, archive summaries and JSON results, plus an item-definition fingerprint regression guard. Accept legacy unversioned sessions only if their existing item validation succeeds; reject explicitly unknown versions. Keep incompatible raw sessions intact until explicitly replaced and allow raw session/archive export. No item, scoring, storage key or schema change; no multi-bank interpreter or migration for future revised banks yet.

## v0.50.0 — 2026-12-11
- Product acceptance: fix lazy review expansion so the selected answer list is ready immediately after opening. Add reproducible lifecycle tests for all five general and eight specialist modes, covering resume serialization, valid/unsure counts, edits, endpoint direction, archive summaries, bounded unused supplementary questions and exhaustion. Add browser checks for reviewing and returning without changes, editing an unsure answer and resuming a supplementary test after reload. No questionnaire, scoring or storage schema changes.

## v0.49.0 — 2026-12-11
- Prioritize the questionnaire and its axis results ahead of historical comparisons. Add completed-test answer review with an unsure-only filter, direct question links, and a return-to-results action available whenever all answers exist. Move optional follow-up testing next to the review controls and add a genuine resume progress indicator. Preserve all answers, scoring, archive limits, privacy and export behavior; no expansion of the reference catalogs.

## v0.48.0 — 2026-12-11
- Redesign local share cards with a restrained brand header, real selected-result sections, square 1080×1080 and portrait 1080×1350 formats, responsive preview and dimensions. Hide unselected sections entirely; compute comparisons only when opted in, and show a neutral card when no result is selected. Preserve explicit opt-in defaults, complete report export, scoring and all records. Limit long co-leader lists to three names plus a visible additional count on the compact card; full report retains every name.

## v0.47.0 — 2026-12-11
- Refine result reports with direct section navigation, consistent comparison panels, proportional agreement bars for existing alternatives, improved dimension plots and responsive layouts. No new aggregate score, identity claim, ranking or changes to matching/scoring. Preserve exports, local archives and all evidence.
- Correct the homepage test selector using an explicit grid inside its fieldset, and verify the five desktop tiles using actual bounding boxes rather than CSS grid string serialization. Previous v0.46.1 browser release failed at the five-column assertion.

## v0.46.1 — 2026-12-11
- Remove the promotional headline, decorative questionnaire diagram and large dark homepage slab in response to user visual feedback. Restore the direct product title and concise functional introduction; compact the summary and present all five modes horizontally on wide screens and as rows on smaller screens. Keep the real start action, topic cards, bilingual text, privacy notices and all reference entries.

## v0.46.0 — 2026-12-11
- Refine the focused questionnaire with a compact branded progress header, distinct question/answer workspace, neutral equal-weight controls, a review-state instruction and honest local-save indicator. Preserve answer order, immediate advance, keyboard input, question map, editing, resume and scoring. Keep mobile layout compact and non-sticky.
- Add English and Traditional Chinese review text and browser checks for progress, review state, uniform option styling, mobile viewport and dark/English quiz screenshots.

## v0.45.0 — 2026-12-11
- Redesign the home entry with a branded dark-green editorial panel, a schematic eight-theme/48-dimension diagram (not a result), a prominent test selector, live selected-mode summary, mobile jump control and compact topic cards. Preserve all five test lengths, eight specialist tests, existing local records, bilingual references and privacy controls.
- Add bilingual labels and browser checks of topic-map geometry, selected-mode updates, mobile navigation and English display. Defer the planned versioned construct revision in favor of the product UI request; no bank or scoring changes.

## v0.44.0 — 2026-12-11
- Add reproducible bilingual item screening, normalized translation duplicate detection, lexical modality/negation flags, editorial wording flags and per-axis directional coverage. Review 80 items across eight previously identified high-risk constructs; correct four English translations for scope or wording fidelity. Keep Chinese source items, item IDs, directions, scoring, sampling and session format unchanged. Earlier English responses remain stored and cannot be retrospectively corrected; cross-language equivalence is unverified.

## v0.43.0 — 2026-12-11
- Improve selected navigation, report reading order, mobile score summaries, readable narrow-screen axis plots and form-control boundaries in light, dark and system themes. No score, questionnaire, source or export changes.
- Add Chromium checks of representative text and control-border contrast, 320/390px overflow, report order and theme appearance; capture mobile dark and English result screenshots. Automated checks do not constitute a full accessibility or manual visual audit.

## v0.42.0 — 2026-12-11
- Support browser Back/Forward for public pages and explicitly opened reference dossiers, with URL language restoration and no score or answer serialization. Restore private view markers only for existing local sessions; do not store answers in browser history. Language changes, quiz progress and live catalog filters replace rather than append entries. Atlas sub-tabs and search filters are not separately restored.
- Repair the obsolete share-shortcut assertion from v0.41.1; preserve the privacy preview and full report export regression checks. Add browser navigation checks.

## v0.41.1 — 2026-12-11
- Require a local share preview before every share-card download; remove the unreviewed full-disclosure shortcut. Default all political fields off and omit the specialist topic unless axis disclosure is enabled. Keep full personal report exports and scoring unchanged.
- Extend browser regression coverage for default disclosure, explicit opt-in, PNG download, cancellation and reopening with reset options.

## v0.41.0 — 2026-12-11
- Add language-aware, allowlisted public links for the homepage, traditions, thinkers, historical practice, methods and issue index. Open individual reference dossiers from direct URLs; never serialize answers or scores in URLs.
- Improve static bilingual discovery metadata, JavaScript-disabled content and dynamic page titles. Keep canonical root and six-file deployment contract; sitemap, robots.txt and distinct server-rendered metadata remain pending.

## v0.40.1 — 2026-12-11
- Fix bilingual browser acceptance for two simultaneously displayed historical dossiers. Search original, English and Traditional Chinese labels across references and results. Preserve selected dossier and both statesperson comparison selections when switching languages. Add localized JSON labels without changing canonical source fields or scores; localize skip link.

## v0.40.0 — 2026-12-11
- Complete English reference dossier bodies, historical practice records, model evidence, portrait notes and key methodology/privacy copy. Preserve Chinese originals and scoring. Add full catalog translation coverage tests and cross-language browser checks.

## v0.39.0 — 2026-12-11
- Add English translations for all 480 existing survey items; preserve Chinese source text, IDs, directions, response scale, scoring and local session format. English questionnaire coverage is complete; reference text localization and cross-language measurement validation remain pending.
- Add English bank and language-switch regression coverage.

## v0.38.0 — 2026-12-11
- Add independent historical practice archive with 17 statespeople, 34 documented events, source links, search/region/era/issue filters and side-by-side comparison. Link Wang Anshi's separate theory and practice dossiers. No scoring, portraits or inferred ideology in the practice archive.
- Add data and browser regressions; preserve existing 100-thinker catalog and quiz.

## v0.37.0 — 2026-12-11
- Add 27 sourced educational dossiers, 54 original literature summaries, 27 explicitly interpretive avatars and timeline entries. All 100 dossiers are available in the knowledge index and result comparisons. Preserve ranked and limited model counts (24 and 8); 68 contextual entries have no inferred direction.
- Update full-coverage browser and engine tests, source and portrait documentation.

## v0.36.0 — 2026-12-11
- Cover all 73 historical dossiers in a searchable literature comparison panel, including specialist tests. Keep 24 ranked three-anchor references, add eight limited directional references, and expose 41 contextual dossiers without assigned positions.
- Distinguish missing, neutral, opposing, aligned and descriptive evidence; add complete issue-level JSON export, tier filters and regression coverage. No rank, question or score changes.

## v0.35.0 — 2026-12-11
- Complete 73/73 illustrated thinker avatars with 21 new original interpretive designs; label contextual references separately from visual references. Correct malformed portrait documentation links. No changes to questionnaire or matching models.
- Test full portrait coverage, unique local assets and reference metadata.

## v0.34.0 — 2026-12-11
- Add 8 original illustrated avatars with located historical reference pages (52 total); art remains explicitly interpretive pending visual review.
- Add four limited three-anchor literature comparisons (24 total), preserve thresholds and original question scoring. Add synthetic reachability and browser coverage regressions.

## v0.33.0 — 2026-12-11
- Add 12 thinker dossiers (73 total) with researched reference links and contextual limitations; preserve 44 illustrations and 20 comparison models. Update historical period groups and tests.
- Consolidate README into current product documentation.

## v0.32.0 — 2026-12-11
- Fix share dialog dismissal race; expand to 61 thinker dossiers with SEP sources and 44 original illustrated avatars (new art marked as interpretation pending visual verification). Keep 20 comparison models. Refine Friedman and Kropotkin reference links.

## v0.31.0 — 2026-12-11
- Add 17 sourced educational thinker dossiers (53 total) and period-index coverage; preserve existing 20 comparison models and 36 original illustrations. New dossiers use explicit placeholder art pending sourced portrait work.
- Add local configurable sharing preview with political fields off by default, preserving original export. No upload, public result URL or third-party service.

## v0.30.0 — 2026-12-11
- Add independent knowledge index, broad historical-period browse, two-tradition comparison and reciprocal dossier links. Derive links exclusively from existing editorial issue references; no claimed genealogy or user identity inference.
- Add index regression and browser navigation coverage; retain all existing dossiers, quiz and result features.

## v0.29.0 — 2026-12-11
- Audit all 276 general-model pairs; add candidate anchor contrast, overlap warnings and explicit evidence-state counts. No new political identity inference, no changes to rank or thresholds.
- Distinguish unspecified from opposition, explain core gating and add engine/browser regressions.

## v0.28.0 — 2026-12-11
- Add 67 editorial overlap groups and minimize within-group repetition in balanced subsets and follow-up items. All 480 original items remain available; no changes to IDs, wording, scoring, legacy sessions or archive schema.
- Document remaining semantic and construct concerns; add sampling, metadata and compatibility regression tests. No empirical psychometric claims.

## v0.27.0 — 2026-12-11
- Fix quiz navigation toggle timing found by Chromium acceptance; wait for visible question chips in browser tests.
- Reorganize result header, primary share/archive actions and secondary exports; add descriptive topic overview with independent signed axes and missing states.
- Topic selection navigates to full filtered details. Preserve all matching evidence, answer records, scoring and full exports; add overview and browser regressions.

## v0.26.0 — 2026-12-11
- Refine quiz reading area, mobile answer controls, precise completion progress and local save status.
- Add answered-question forward review, keyboard arrows, lazy 40-item question navigation, distinct unsure status and accessible controls.
- Keep answer semantics, sampling, scoring, stored sessions and exports unchanged; add progress and browser regressions.

## v0.25.0 — 2026-12-11
- Rebuild the homepage around a compact product introduction, real bank counts, five accessible test modes, eight specialist topics and consolidated library/archive navigation.
- Align home actions with the existing brand mark; keep light/dark themes, mobile layout and all quiz, data, export and storage contracts.
- Add desktop, tablet and phone layout and navigation checks. No question or scoring changes.

## v0.24.0 — 2026-12-11
- Add explicitly saved local-only score archives, individual and complete deletion, comparable-mode historical reports and storage failure handling. No raw response duplication or new data collection.
- Add mobile archive UI, English interface labels, engine and browser regressions. Version the six-file static release.
- Add reproducible pilot-bank lexical screening, a baseline editorial review report and regression tests. No question wording, IDs, scoring or public UI changes.

## v0.23.0 — 2026-12-11
- Add eight scoped issue-reference profiles alongside 24 unchanged general models; individual issue comparison only, no aggregate ranking.
- Expose model type filters, all model anchors, scope and source notes in the reference library.
- Add collapsible issue comparisons to results, including missing and opposite directions; no forced match.
- Add regression coverage for all model types and issue states. Preserve quiz bank, scoring, portraits and static deployment.

## v0.22.0 — 2026-12-11
- Add six historical dossiers and original pixel illustrations (36 total).
- Expand historical comparison models from 15 to 20, keeping three-issue scope and catalog-only entries distinct.
- Update gallery and model regression tests; retain quiz bank and deployment contract.

## v0.21.0 — 2026-12-11
- Complete original pixel artwork for all 30 existing historical dossiers; no photo inputs or new network dependencies.
- Add a responsive portrait gallery with shared filters and direct dossier navigation.
- Refine pixel face-plane clipping and remove redundant background ornament.
- Extend automated portrait and gallery checks. Existing 15 comparison models and quiz records remain unchanged.

## v0.20.1 — 2026-12-10
- Replace the photo-resampling workflow with fifteen original 64×64 pixel illustrations, one for each current thinker comparison model.
- Independently design silhouettes, hairstyles, facial hair, glasses, clothes and colors; render discrete pixels locally from editable art specifications.
- Label ancient figures as artistic interpretations; retain appearance reference links and missing-image placeholders.
- Remove external image downloads and Pillow build dependency; test 15 distinct loaded portraits. Preserve six-file deployment and live verification.

## v0.20.0 — 2026-12-10
- Add source-derived pixel portraits to thinker results, catalog and detail; seven curated initial source records with explicit missing-state handling.
- Build 32x32 PNGs locally into data.js; preserve source/rights links and no visitor-side third-party downloads.
- Verify generated portraits in Chromium; extend live deployment retry window to 15 minutes and compare public files with verified release ZIP.
- Keep all 30 historical dossiers, 15 thinker models, 480 questions and six-file deployment format.

## v0.19.0 — 2026-12-10
- Expand documented thinker comparisons from 11 to 15: Mozi, Hobbes, Wollstonecraft, Arendt.
- Add a filter for comparable figures, clear comparison availability in the catalog, and issue-level evidence in each dossier.
- Expose all qualifying thinker candidates in expandable results; keep prior ranking and evidence limits.
- Add browser and synthetic-anchor regressions. No unverified portraits or new external runtime dependencies.

## v0.18.0 — 2026-12-10
- Add result topic, keyword and response-state filters with reset and empty state; keep full reports in PNG, JSON and print.
- Show endpoint values in catalog comparisons, and accurately explain unmet reference-model requirements.
- Add independent public deployment verification after a successful release; compare all six served assets with the target commit, report unverified or superseded targets without modifying the release.
- Extend browser acceptance to cover filtered reports, empty search, printing and unfiltered JSON export. Keep quiz bank, local storage, and matching models unchanged.

## v0.17.0 — 2026-12-10
- Add a compact 1080×1080 result share image, preserving full PNG/JSON/PDF exports.
- Add local questionnaire backup/restore with validation, storage failure notice and explicit replacement confirmation.
- Fix tied ideology scores to display a range and per-candidate values; link the leading entry to its dossier.
- Add versioned static assets, metadata, no-script explanation, keyboard skip link and focus management.
- Clarify local data handling and server access-log limitations; add browser regression tests for exports, backup restore and blocked storage.
- Existing question bank and model rules unchanged.

## v0.16.0 — 2026-12-10
- Expand to 54 catalog entries and 24 editorial ideology models with six new references.
- Require core-issue alignment, avoid rewarding missing non-core answers, retain close ties and expandable rankings.
- Preserve all question IDs, historical comparisons and existing report export. Add regression tests for missing and conflicting core issues.

## v0.15.0 — 2026-12-10
- Replace cream/serif and newspaper styling with a cool, practical questionnaire interface; remove ornamental section numbers.
- Prioritize a single general test selector; use a seven-point desktop answer scale and mobile vertical choices.
- Put ideological reference and historical comparison together; collapse source evidence by default and show aligned topics at a glance.
- Rewrite CSS as one coherent token system and document design constraints in DESIGN.md using public frontend design guidance.
- Extend Chromium acceptance with tablet layout and result first-screen screenshots. No new data or match rules; preserve six-file deployment.

## v0.14.0 — 2026-12-10
- Add documented historical thinker comparisons below ideological references; 11 figures, 33 issue anchors, explicit work/source context and caveats.
- Show aligned counts, individual disagreements and close ties instead of full-person similarity percentages. Abstain for specialist, missing or weak data.
- Link results to the selected historical profile; include comparison in JSON and PNG; add browser and unit regression coverage.

## v0.13.0 — 2026-12-10
- Add closest ideological reference and two alternative profiles to comprehensive reports, with explicit directional alignment and evidence.
- Add 18 editorial eight-anchor models, abstention for insufficient or neutral answers, and no overall result for specialist tests.
- Include reference match in JSON and PNG reports; test synthetic matches and missing responses in unit and browser checks.
- Preserve prior axes and scoring. Models are exploratory, not validated identity predictions.

## v0.12.0 — 2026-12-10
- Put all 48 spectra first, using paired endpoint values and full-width two-color bars, with compact group navigation and expandable answer details.
- Separate missing data from neutral scores; preserve signed scores in JSON.
- Rebuild share PNG as compact two-column report (single column for topic tests).
- Extend browser acceptance to full 48-axis report, skipped responses, mobile report and export. Reference 8values, 9Axes and CNValues presentation patterns without copying assets.

## v0.11.0 — 2026-12-10
- Replace generic homepage with an eight-topic atlas showing all 48 actual axis labels and direct specialist test links, plus a compact radio-based general test selector.
- Add searchable catalog index and dedicated dossier reader, topic color coding and restrained typography. No fabricated portraits or promotional slogans.
- Add real Chromium release smoke checks with desktop, dark, mobile, quiz, report and dossier screenshot artifacts; require browser check before release.
- Keep the six-file deployment package and all data and scoring behavior.

## v0.10.1 — 2026-12-10
- Remove promotional slogan, decorative hero graphic, numbered English section labels, and homepage metric cards.
- Replace landing page with direct test list, compact topic selector and reference sidebar; neutral colors, smaller type, flat library rows.
- Keep all survey modes, local records, language/theme controls, reports and deployment intact. Browser visual review pending.

## v0.10.0 — 2026-12-10
- Redesign home, test cards, quiz, reports and reference libraries with responsive editorial layout.
- Add persisted system/light/dark theme, keyboard focus and reduced-motion styles.
- Add question navigation for review and resume; confirm replacement and clearing of local records.
- Redesign PNG export with separate endpoint labels and score rows; preserve static six-file package.
- Add UI hook and localization regression checks. Full browser/device and screenshot review pending; English content remains preview.

## v0.9.0 — 2026-12-10
- Add locally persisted Simplified Chinese, Traditional Chinese and English interface preview.
- Translate presentation without modifying question IDs, source text, keys or stored answers; retain original English-preview source body text with visible disclosure.
- Add localized controls, axis labels, catalog search and image-report headings.
- Retain six-file static archive compatibility. Traditional wording and complete English content require further editorial review; browser acceptance pending.

## v0.8.0 — 2026-12-10
- Expand catalog to 48 political thought entries and 30 historical profiles (60 issue summaries).
- Add Chinese modern, South Asian, African, Latin American and ecological traditions.
- Add test-axis filters to both libraries, alongside search and category filters.
- Support multiple named research institutions and test catalog source metadata. Preserve 480-question bank and automatic deployment. Independent source/translation and browser review pending.

## v0.7.0 — 2026-12-10
- Add 192 original policy scenario statements, bringing the bank to 480 (10 per axis, 5 per direction).
- Add exhaustive 480-question mode; preserve 288-question long mode and legacy sessions.
- Extend optional followups to the enlarged bank and test specialist exhaustion.
- Retain source metadata and static deployment. Independent semantic and psychometric review pending.

## v0.6.0 — 2026-12-10
- Eight 24-question specialist tests with scoped reports and PNG export.
- Optional rule-based followups prioritizing incomplete or divergent answers, with balanced unused items and a maximum of six axes per round.
- Preserve prior answers and legacy sessions; regression tests for scopes, exhaustion and duplicate prevention.
- Existing automated release and server pull timer retained. Multilingual translation and external bank import remain pending.

## Automatic deployment — 2026-12-10
- Add optional server-side systemd pull timer, using local Mihomo proxy.
- Compare release checksum to current directory before downloading site; delegate installation to existing validated deploy helper.
- Publish installer asset with tested releases; preserve manual rollback and site configuration.

## v0.5.0 — 2026-12-10
- Redesign report with coverage overview and linked 48-axis detail panels.
- Add per-question review, explicit missingness and zero markers, local PNG long-image export, and expanded JSON summary.
- Add coverage and response-detail regression tests; maintain static six-file package and local session compatibility.
- No political identity scoring or synthetic figure similarity. Browser rendering and PNG acceptance pending.

## v0.4.0 — 2026-12-10
- Add 19 historical thinkers with 38 contextual issue summaries, representative works and research links.
- Add person search, historical group filtering and expandable evidence notes, with optional user-response display by related topic.
- Preserve v0.1–v0.3 questionnaire records and static six-file deployment package.
- Add profile integrity regression test. No fabricated historical questionnaire answers or numerical political similarity rankings.

## v0.3.0 — 2026-12-10
- Add 26 sourced political thought entries in seven categories, including Chinese traditions and modern branches.
- Search, category filtering, expandable notes, source links, and optional side-by-side display of related questionnaire topics.
- No ideology ranking, synthetic similarity percentages or inferred identities. Existing test sessions remain compatible.
- Add catalog integrity tests. Deployment package unchanged.

## v0.2.0 — 2026-12-10
- Expand original pilot bank from 144 to 288 distinct items, with three items per direction per axis.
- Four test lengths; randomized sampling with balanced directions in longer modes.
- Preserve valid v0.1 sessions; show descriptive response dispersion and missingness.
- Add item provenance and external source review notes. No third-party item imports yet.
- Expand regression coverage for data, selection, scoring, and resume validation.

## Release pipeline — 2026-12-10
- Publish tested static ZIP, SHA-256 and standalone installer on main pushes.
- Replace git clone with release download; support offline upload, atomic activation and first-time dedicated Nginx setup.

## v0.1.0 — 2026-12-10
- Initial dependency-free static site and original pilot bank.
- 48 dimensions, 144 items, three modes, direction-aware scoring and local progress.
- Automated test definitions, deployment script and Nginx template.
- External question bank and evidence-based figure comparisons are not yet implemented.

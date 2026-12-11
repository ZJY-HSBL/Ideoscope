# v0.59 release acceptance

| Gate | Method |
|---|---|
| Engine / lifecycle / bank | npm test (includes frozen v1 and candidate isolation) |
| Existing workflows | Chromium browser smoke: answer review, report filters, exports, archive, supplements, restore, language, contrast |
| Entry matrix | Actual start and first answer for five general and eight specialist entries |
| Resume | Home, reload, resume, exact session equality and language switch |
| Layout matrix | 3 locales × 2 themes × 4 widths on home and quiz |
| Privacy boundary | Monitor matrix browser requests, allow only six static assets and GET/HEAD; check quiz history state and query keys |
| Release | ZIP whitelist, source-byte equality, SHA-256 |
| Deployment helpers | bash -n for both scripts |

This is an automated Chromium gate, not a guarantee of human usability, independent translation quality, accessibility certification, psychometric validity or server security. Screenshots are generated as CI artifacts; human review and public server verification remain separate. The matrix uses synthetic local responses only. No real user data is collected. Production remains pilot-480-v1.

# Technical documentation

## Overview

The application is a static, single-page portfolio. The Assignment 2 HTML, design, descriptions, and two original project screenshots were used as the starting point. Assignment 3 adds a GitHub API integration, project sorting, saved project controls, and performance improvements.

No server, database, package manager, or production build is required. The page can be hosted by any static HTTP server. Tests need Node.js 18+ but are not loaded by the website.

## Files and responsibilities

| File | Responsibility |
| --- | --- |
| `index.html` | Semantic content, two featured projects, accessible controls, API section, local contact demo |
| `css/styles.css` | Shared theme tokens, responsive grids, control states, focus styles, reduced motion |
| `js/script.js` | Validated state restoration, theme changes, filtering/sorting, form checks, API lifecycle and rendering |
| `assets/images/*.webp` | Optimized versions of the supplied CPU and assignment tracker screenshots |
| `tests/script.test.cjs` | Dependency-free tests that execute the actual browser script against a minimal DOM adapter |

## API integration

The GitHub username comes from `data-username` on the GitHub section; it is currently `ibrahimTshad`.

```text
GET https://api.github.com/users/ibrahimTshad/repos?type=owner&sort=updated&direction=desc&per_page=6
```

This uses the [official GitHub endpoint for listing a user's repositories](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user). Requests use the `application/vnd.github+json` Accept header. No token is embedded. Only public data is requested; credentials and the page referrer are omitted.

The application requests one page of at most six repositories. It does not attempt to enumerate every repository or assert that the featured projects have corresponding public repositories.

### Lifecycle

1. Initialize the section and expose its refresh control.
2. An IntersectionObserver loads data when the section approaches the viewport. Without observer support, load immediately. The refresh button can also start the request.
3. On automatic loading, use validated session results younger than five minutes if available. Manual refresh bypasses the cache.
4. Mark the list busy, disable duplicate refreshes, and show a loading message.
5. Start a fetch with an AbortController and a ten-second timeout.
6. Check the HTTP status, parse JSON, and validate the array and fields used for rendering.
7. Build up to six repository cards with DOM methods and plain text. Cache successful results if storage is available.
8. Always clear the timeout, remove the busy state, and enable the control.

### Errors and fallback

| Condition | Visitor feedback |
| --- | --- |
| Empty array | No public repositories available; featured projects remain above |
| HTTP 403 or 429 | GitHub is limiting requests; wait and retry |
| HTTP 404 | Profile unavailable; use the profile link |
| Other non-success HTTP status | GitHub temporarily unavailable |
| Invalid JSON or unexpected fields | Error feedback and retry remain available |
| Network failure | Check the connection and retry |
| Ten-second timeout | GitHub took too long to respond; retry |
| Failed refresh after success | Preserve the previously loaded cards and explain that they are still shown |
| Blocked or corrupt session cache | Fetch normally; a cache failure does not disable the integration |

The API is subject to GitHub availability and unauthenticated rate limits. There is no automatic retry loop. The direct profile link remains usable when the API fails. Card text is assigned with `textContent`; link destinations are constructed from a fixed HTTPS GitHub origin, the configured username, and a validated repository name.

## Complex logic

Each featured project is represented by its existing card, original index, title, searchable text, and category. Rendering uses a copy of this list:

1. Sort by original index or by title using an English Intl.Collator.
2. Check whether the selected category matches.
3. Check whether the normalized query occurs in the project's text.
4. Show a card only when both checks pass, then append cards in the selected order.
5. Update the result count, empty state, and pressed-state category buttons.

The original index makes Featured order reversible. Search text is cached once instead of repeatedly reading card content. A document fragment groups card moves. Reset restores category, query, and sorting together and returns focus to search. Project dates were not supplied, so no invented dates are used for sorting.

The form trims values, rejects blanks, checks email syntax and the browser's email-validity flag, enforces a ten-character message minimum after trimming, and checks maximum lengths. Each error is associated with its field. The first invalid field receives focus. Submission is always prevented: this is a validation demo, not a delivery service. No contact data is stored or sent.

## State management

`localStorage['portfolio-v3']` stores a JSON object:

```json
{"theme":"dark","category":"hardware","query":"Verilog","sort":"title-asc"}
```

Every saved value is checked before use. The search string is capped at 100 characters. Unknown values fall back to defaults. The legacy `theme` key is read when no valid Assignment 3 theme exists. Browser/OS preference changes are followed only until the visitor explicitly chooses a theme. An automatic preference is not saved as an explicit choice.

`sessionStorage['portfolio-repos-ibrahimTshad']` contains a timestamp and successful repository results. It is independent of persistent preferences. Storage reads and writes are guarded, so storage restrictions do not stop the page.

## Performance

| Screenshot | Uploaded bytes | Optimized bytes | Dimensions |
| --- | ---: | ---: | --- |
| CPU | 320,504 | 208,968 | 1280 × 724 |
| Assignment tracker | 87,649 | 20,158 | 1280 × 866 |
| Total | 408,153 | 229,126 | 43.9% smaller |

Duplicate screenshots are excluded. Images declare intrinsic dimensions, use `loading="lazy"` and asynchronous decoding, and fit inside fixed-height frames without cropping. The script is deferred. There are no downloaded fonts, frameworks, icon packages, or other runtime dependencies. Repository loading is deferred and cached for five minutes during the session. Theme, project, and form logic are independent of API success.

### Verification recorded on 2026-11-21

- `node --check js/script.js`: passed.
- `node --test tests/script.test.cjs`: all 16 tests passed.
- Static HTML reference and image checks: local references resolve; both screenshot files have the declared dimensions.
- Chrome at a 1363 × 936 viewport: featured screenshots load; no horizontal document overflow; combined filtering/search, empty state, reset, title sorting, saved theme/sort after refresh, and both invalid and valid form checks work.
- Live GitHub integration: three actual public repositories rendered, including the Assignment 1, 2, and 3 repositories. A later load used the session cache. Repository contents and counts may change.
- Browser console review encountered extension metadata messages; no error in the portfolio's own script was observed during these checks.

The 16 automated tests cover combined filters/reset, both title sort directions, saved preferences, legacy theme migration, invalid/blocked storage, invalid state values, OS theme handling, invalid and valid form submissions, deferred API loading, safe six-card rendering, rate-limit retry, HTTP errors and invalid payloads, network failure and timeout, cache expiry, and failed-refresh preservation.

### Verification limits and student checks

The automated DOM adapter tests logic, not CSS layout or the browser's complete HTML validation implementation. Real mobile devices, Firefox, Safari, and Edge have not been tested here. Responsive CSS changes project cards to one column at 650px and repository cards to two columns at 800px and one column at 650px. Test narrow screens, keyboard-only use, zoom, and your actual devices before submitting.

A Lighthouse or PageSpeed score was not measured. To record one, run the site locally, open Chrome DevTools → Lighthouse, select Mobile and Performance/Accessibility/Best Practices, and analyze the page. Save the result and replace this paragraph with the measured results and any improvements you make. Do not report a guessed score.

## Concepts to be able to explain

- Why category and keyword conditions are combined before deciding visibility.
- Why sorting a copy preserves the original order metadata.
- How localStorage differs from the session API cache.
- Why a fetch response must be checked with `response.ok`.
- How AbortController and `finally` keep timeout/error handling reliable.
- Why external text is rendered with `textContent`.
- Why a locally validated form does not imply a message was delivered.

## Known scope

There is no real login, contact backend, message database, analytics, or private GitHub access. They are not required for this portfolio. Deployment is optional; the source package does not publish or change a GitHub repository.

# Ibrahim Alrashaid — Portfolio Assignment 4

A responsive HTML, CSS, and JavaScript portfolio extended from Assignment 3. The new Playground section contains an animated six-sided dice roller with a five-result history. The original projects, live GitHub repositories, combined project controls, saved preferences, and validated contact demo remain available.

**Author:** Ibrahim Alrashaid  
**Student ID:** 202357190  
**Repository name:** `202357190-IbrahimAlrashaid-assignment4`

## Run locally

Extract the project and run this command inside its folder:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. On Windows, `py -m http.server 8000` also works. Alternatively use VS Code Live Server. No installation, API key, or build step is required. Internet access is needed only for live GitHub data.

## Try the dice roller

1. Select **Playground** in the navigation.
2. Select **Roll dice**. A short animation plays and a result from 1 to 6 appears.
3. Select **Roll again** to repeat. The newest result is first in Recent rolls; only five results are retained.
4. Keyboard users can focus the button and press Enter or Space.
5. With reduced motion enabled in the operating system/browser, the result appears immediately without movement.

The history belongs to the current page visit and resets on reload. Additional clicks during a pending roll do not create overlapping rolls. The dice roller works without the GitHub API and follows the portfolio's light/dark theme.

## Existing features

- Category filters, text search, title sorting, result counts, and empty-state reset.
- Saved theme, search, category, and sorting preferences with storage-failure feedback.
- Live public GitHub repositories, error messages, retry, timeout, and session cache.
- Local contact form validation with associated errors and a clear demo confirmation. Messages are not sent or saved.
- Responsive layouts, optimized screenshots, lazy loading, focus styles, and reduced-motion support.

## Files changed for the dice feature

| File | Change |
| --- | --- |
| `index.html` | Playground navigation, dice markup, accessible result/history, deferred dice script |
| `css/styles.css` | Theme-aware die, six pip patterns, animation, history, mobile layout |
| `js/dice.js` | Random result, roll lifecycle, recent history, reduced-motion behavior |
| `tests/dice.test.cjs` | Five focused tests for boundaries, faces, overlapping clicks, history, and reduced motion |
| `docs/` and `README.md` | Feature instructions, technical notes, and AI disclosure |

`js/script.js` continues to handle the existing portfolio features. The original Assignment 3 technical documentation and AI report are retained under `docs/assignment3-*.md`.

## Verification

With Node.js 18 or later:

```sh
node --test tests/*.test.cjs
```

All 21 logic tests passed: 16 existing portfolio tests and 5 dice tests. The tests execute the actual scripts against small DOM adapters. They do not replace browser/layout testing. See `docs/technical-documentation.md` for verification scope.

## Upload to GitHub Pages

Upload this folder's contents to the public Assignment 4 repository, placing `index.html` at its root. In **Settings → Pages**, select **Deploy from a branch**, **main**, and **/(root)**, then Save. For an existing deployment, update the source files in the configured publishing branch. Live URL supplied by the student: <https://ibrahimtshad.github.io/202357190-IbrahimAlrashaid-assignment4/>. Check that the public site contains your latest files before recording.

## AI disclosure and presentation

ChatGPT/Codex assisted with the dice implementation, tests, documentation, and review. The student proposed the dice feature. Current assistance is recorded in `docs/ai-usage-report.md`; prior assistance is retained in the historical report.

The separate evidence ZIP is a starter with actual generated artifacts and the previously prepared partial transcript. It still needs complete unedited conversation exports. Review and adapt the code, add your own reflection and modifications, and personally confirm the declaration. The nine-slide presentation and timed speaker notes are now available through `presentation/README.md`. AI assistance with the slides, notes, and cover illustration is included in the report. The required 5–7 minute video still needs to be recorded.

# Ibrahim Alrashaid — Portfolio Assignment 3

A responsive portfolio built with HTML, CSS, and plain JavaScript. This version extends my Assignment 2 website, keeping the five-stage pipelined CPU and assignment tracker projects while adding live GitHub data, sorting, persistent project preferences, and smaller screenshots.

**Author:** Ibrahim Alrashaid  
**Student ID:** 202357190  
**Required repository:** `202357190-IbrahimAlrashaid-assignment3`

## Run locally

1. Extract the project ZIP and open its project folder.
2. Start a local HTTP server from that folder:

   ```sh
   python -m http.server 8000
   ```

   On Windows, `py -m http.server 8000` is another option. VS Code Live Server also works.
3. Open <http://localhost:8000> in your browser.

There are no runtime dependencies, build steps, API keys, or backend services to configure. Internet access is needed for the GitHub section. The featured projects and other interactions work without that API. Prefer an HTTP server to opening `index.html` directly because browser storage behavior can vary for local files.

## Features

- **Live repositories:** loads up to six of `ibrahimTshad`'s most recently updated public GitHub repositories. Displays repository links, descriptions, language, stars, and update dates.
- **API feedback:** loading, empty, unavailable-profile, rate-limit, malformed-response, network-error, and timeout messages; a retry button; previously loaded cards remain visible if a refresh fails.
- **Combined controls:** category filtering and case-insensitive search work with featured order, title A–Z, or title Z–A sorting. An empty state offers a complete reset.
- **Persistent state:** remembers an explicitly selected theme plus category, search, and sort in localStorage. An existing Assignment 2 theme is retained. If storage is blocked, the controls still work for the current visit.
- **Contact checks:** rejects blank or whitespace-only fields, malformed email addresses, and messages shorter than ten trimmed characters. Shows field-specific errors and focuses the first invalid field.
- **Performance:** resized WebP screenshots, native lazy image loading, deferred JavaScript, no third-party fonts or libraries, deferred API loading, and a five-minute session cache.
- **Accessibility:** semantic sections, skip link, keyboard controls, visible focus, form labels and error descriptions, pressed-state buttons, live status feedback, and reduced-motion support.

The contact form is a **local validation demo**. It does not send or save messages. Use the linked GitHub profile to connect.

## Folder structure

```text
202357190-IbrahimAlrashaid-assignment3/
├── index.html
├── css/styles.css
├── js/script.js
├── assets/images/
│   ├── cpu.webp
│   └── track.webp
├── docs/
│   ├── ai-usage-report.md
│   ├── technical-documentation.md
│   └── submission-checklist.md
├── tests/script.test.cjs
├── README.md
└── .gitignore
```

## Use and test

1. Select Hardware and search for `Figma`: no projects match both conditions. Reset to restore both.
2. Choose Title: A to Z: Assignment Tracker appears first. Reverse the order with Title: Z to A.
3. Change theme, category, query, or sort and reload to check persistence.
4. Scroll to Latest on GitHub. Refresh to bypass the recent session cache.
5. Check the contact form empty, then with valid details. The success message explicitly explains that nothing was sent.

With Node.js 18 or later installed, run the dependency-free logic tests:

```sh
node --test tests/script.test.cjs
```

The implementation was checked in Chrome and all 16 automated logic tests passed. These tests use a small DOM adapter and mocked API responses; they do not replace browser compatibility or layout testing. See [technical documentation](docs/technical-documentation.md) for the checks, limits, and remaining device checks.

## GitHub and submission

Upload the contents of this project folder to the public repository `202357190-IbrahimAlrashaid-assignment3`; `index.html` should be at its root. Keep real development and review commits rather than manufacturing a history. Optional GitHub Pages hosting can serve the `main` branch from its root.

Submit the public repository link and the separate `202357190-IbrahimAlrashaid-assignment3-ai-evidence.zip` through Blackboard. Do not put the evidence ZIP or conversation logs in the repository.

## AI disclosure

ChatGPT assisted with implementation, documentation, debugging, image optimization, and verification in this conversation. The uploaded Assignment 2 README also states that ChatGPT assisted with Assignments 1 and 2; their original reports and complete conversations were not provided here.

The [AI usage report](docs/ai-usage-report.md) records the current assistance and identifies the missing historical evidence. The evidence starter includes actual generated artifacts, but **it is not a complete conversation export**. Before submitting, add the complete unedited conversations, document your own review and meaningful changes, and personally confirm the declaration. See the [submission checklist](docs/submission-checklist.md).

# Assignment 4 technical documentation — dice feature

## Integration

The Assignment 3 portfolio is the baseline. `index.html` adds a Playground anchor/section and loads `js/dice.js` using `defer`, after the existing portfolio script. The dice script is a small independent IIFE using only browser APIs. No package or backend was added. `js/script.js` remains unchanged.

The die is a 3 × 3 CSS grid of nine pip positions. The `data-value` attribute selects the matching dots for each of the six standard faces. A short CSS animation uses transforms; result generation waits for a 650 ms timer. Motion is skipped entirely if `prefers-reduced-motion: reduce` is active.

## Roll lifecycle

1. A native button click starts a roll; Enter and Space receive the browser's standard button behavior.
2. A `rolling` flag rejects overlapping clicks. `aria-disabled` and button text announce the pending state while the button stays focusable for keyboard users.
3. With normal motion, add the animation class and schedule the result after 650 ms. With reduced motion, resolve synchronously.
4. Generate a result using `Math.floor(Math.random() * 6) + 1`. Since Math.random returns values from 0 inclusive to 1 exclusive, the output is an integer from 1 through 6.
5. Update the visual pip pattern, the die's accessible name, and the live result text.
6. Prepend the result to an in-memory history, trim it to five entries, and rebuild the ordered list with DOM methods and `textContent`.
7. Remove the rolling state and expose the Roll again label.

The initial visual face is 1, but it is not recorded as a roll. History starts empty and resets on reload; only completed rolls enter history. Consecutive identical results are allowed. This is a small interaction demo with ordinary pseudorandom results, suitable for the portfolio.

## Accessibility, themes, and responsiveness

- Native keyboard-operable button with visible inherited focus styling.
- `role="img"` and a changing accessible label on the die.
- A polite, atomic status announcement for the result.
- A labeled ordered history list, including a Latest roll accessible name.
- A disabled initial control and a noscript explanation when JavaScript is unavailable.
- Existing CSS theme variables color the die, dots, result, and history.
- Two columns on wider screens; a single column at 650px or narrower.
- Reduced-motion preference is checked on every roll, and the existing global reduced-motion CSS disables animation as a fallback.

## Testing

On 2026-11-28, both JavaScript syntax checks and all 21 automated logic tests passed. The five new tests cover:

1. Random boundaries produce 1 and 6, never 0 or 7.
2. Every result 1–6 matches the visual state and accessible result text.
3. Rapid repeated clicks leave only one pending roll, preserve a focusable button, and create one result.
4. History is limited to five actual results in newest-first order.
5. Reduced motion resolves immediately without a timer or animation.

The 16 existing filtering, persistence, form, API, and caching tests also passed. The DOM-adapter tests do not measure CSS layout. Browser checks are recorded in `docs/dice-browser-checks.md`. Historical Assignment 3 architecture and verification are retained in `assignment3-technical-documentation.md`.

## Performance and privacy

The feature uses CSS shapes and a short local script, with no additional images or network requests. One timer is created per animated roll; there is no polling or interval. History contains at most five integers and is not transmitted or persisted. Project screenshots and existing API caching/loading optimizations are retained.

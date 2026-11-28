# Dice browser checks

Date: 2026-11-28. Browser: Chrome. Viewport: 1363 × 936.

- Playground navigation reaches the new section.
- Initial state shows a die face of 1, a Roll dice button, and an empty history; the initial face is not counted as a roll.
- Selecting Roll dice changes the accessible state to Rolling, followed by a result and a Roll again control.
- The first observed result was 5; five pips were visible and the history contained 5.
- Five further rolls using Enter produced a total observed sequence of 5, 5, 1, 5, 4, 4. The history was limited to 4, 4, 5, 1, 5, newest first.
- Keyboard focus remained on the roll button after a completed roll.
- A displayed result of 4 had four visible pips in dark mode.
- Both light and dark layouts were inspected. No horizontal document overflow was observed at the recorded viewport.
- Reloading cleared the dice history and restored the Ready when you are state while preserving the selected theme.
- Space also triggered a completed roll, displaying a result of 5.
- The existing GitHub section rendered four actual public repositories, and a later reload used its recent session cache.

Reduced motion, all six values, numeric boundary behavior, and rapid overlapping clicks were verified by the deterministic logic tests. Reduced motion was not separately emulated in the browser. Other browsers and physical mobile devices were not tested during this update; those checks remain for final Assignment 4 review. No Lighthouse score is claimed.

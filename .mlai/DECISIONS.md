# Decisions

## Design system: Langkah Harian (Dec 2026)

- Palette and tokens live in `src/styles/tokens.css`: accent green `#58cc02`, ink `#2b2b2b`, blue `#1cb0f6`, white canvas, surface `#f7f7f7`; light and dark themes both defined there.
- Radius: 24px on cards/panels (`--shape-xl`), 16px on buttons, full on chips.
- `#58cc02` is only 2.1:1 on white, so accent text uses `--accent-ink` `#3f7300` (5.7:1) and dark ink `--on-accent` `#1f3305` on green fills (6.5:1). Secondary text uses `#6f6f6f`, not `#777` (4.48:1 fails AA). Focus rings use `--blue-solid` `#12719e` for 3:1+ indicator contrast.
- Disabled controls use `--d-disabled-ink` (`#5a5a5a` light, `#c7c7c7` dark) so labels stay readable on `--d-surface-2`.
- Top bar: sticky at the top. Below 1024px it retracts (`top-bar--sembunyi`, `visibility: hidden`) as soon as `scrollY > 8` and returns only at the top, so it never covers page text that has scrolled underneath.
- Favicon: `public/favicon.svg` (green rounded square with the dark `R`), linked from `index.html` along with light/dark `theme-color`.

## Verification expectation

Check UI at 1280 and 390 with the browser tool, including a real quiz answer, and require 0 overlaps, 0 clipped text, 0 low contrast and no horizontal overflow before calling design work done.

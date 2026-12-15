> Historical implementation notes. The current scroll architecture and transition configuration are documented in `SCROLL-ENGINE.md`; earlier design descriptions and test results below refer to prior versions.

# Footer integration — coordinated GSAP parallax

The supplied project now uses nine master transitions (ten stops). Trusted Clients remains stop 8; the Monumental Wordmark footer is stop 9. Its 1.8-second transition is driven by the existing master scroll controller, with a five-percent overlap and separate client-content and wordmark motion. No independent footer ScrollTrigger remains. Other section timing values and the continuously moving client carousel were not changed.

## Changed source files

- `src/app/page.tsx`: place Footer inside the shared sticky viewport.
- `src/scroll-engine/scroll-controller.ts`: integrate stop 9, preserve existing panel indexing, map contact navigation, hand off to internal footer scrolling at the final stop, and restore state on cleanup.
- `src/components/footer/footer-motion.ts`: reversible timeline renderer controlled by the master scroll progress.
- `src/components/footer/footer.tsx`: remove independent animation initialization; avoid distorting subtitle glyphs.
- `src/components/footer/footerStyle.css`: coordinated layer positioning, responsive height, and scrollable footer when content exceeds the viewport.

## Verification

TypeScript 5.8.3 (`tsc --noEmit`) passed in the available environment. The original archive contained Darwin ARM64 Vite/Rolldown and TypeScript binaries, so the native production Vite build could not run in the Linux test environment. A separate offline browser bundle of the modified source was smoke-tested in Chromium at 1440×900 and 390×844 with the supplied fonts and AP logo: client stop, mid-transition, complete footer, reverse, Back to top, and no uncaught JavaScript errors. Reduced-motion mode retained normal document flow. This was not a full production build or cross-browser regression suite.

## Run locally

Use Node.js supported by your Vite version, then run `npm ci`, `npx tsc --noEmit`, `npm run build`, and `npm run dev`. The archive excludes the old node_modules, dist, and Git history. Copy the five changed source files into your existing repository if you want to keep its history. The alternative motion concepts are previews only and were not applied.

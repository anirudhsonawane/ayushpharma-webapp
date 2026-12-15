> Historical implementation notes. The current scroll architecture and transition configuration are documented in `SCROLL-ENGINE.md`; earlier design descriptions and test results below refer to prior versions.

# Quiet Luxury motion direction

Baseline: corrected footer project. Only `src/scroll-engine/scroll-controller.ts` and `src/scroll-engine/quiet-luxury-motion.ts` have changed in the source. The existing master ScrollTrigger controls all nine segments; existing visual modules remain progress renderers. Home parallax is refined for Magnetic Canvas, About Us retains its typographic handoff, Services gains a six-column (three on mobile) Swiss Panel Grid, company entrance uses Depth Exchange, founder introduction uses a blue Chromatic Wash with a full canvas dissolve, shared portrait remains one portrait, founder exit uses Paper Unstack, existing clients layered motion is retained as Velocity Layers, and the coordinated footer is retained as Monumental Lock. No new dependencies or content changes.

All durations: 1.3, 1.2, 1.4, 1.5, 1.4, 1.4, 1.3, 1.4, 1.8 seconds. The forward and reverse timing table is centralized in quiet-luxury-motion.ts.

## Verification
TypeScript 5.8.3 `tsc --noEmit`: passed with the supplied dependency declarations. Offline Chromium bundle built with TypeScript and the original React/GSAP JS dependencies: all ten stops checked at 1440x900 and 390x844; intermediate Swiss mask, wash, paper exit, footer state checked; desktop wheel and mobile CDP touch forward/reverse between clients and footer passed; Back to top and reduced-motion flow passed; no uncaught JS errors in these tests. Production `npm run build` failed in Linux because the supplied archive does not contain a Linux-compatible Rolldown native binding. Full production build, Safari and broader regression testing are not verified. Preloader was skipped in smoke tests.

Copy both complete source files over the corrected footer project, or use this complete project ZIP (excluding node_modules, build artifacts and git history). Run npm ci, npx tsc --noEmit, npm run build, npm run dev locally.

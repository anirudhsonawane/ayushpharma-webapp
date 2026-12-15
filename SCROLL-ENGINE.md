# AYUSH global scroll engine

The cross-section scroll system now lives in `src/scroll-engine/`, with one GSAP master controller. The About Us component imports that controller and the shared segment count; it no longer owns the global implementation.

| File | Responsibility |
| --- | --- |
| `scroll-controller.ts` | Master scroll lifecycle, input, navigation, logical stops and visual coordination |
| `quiet-luxury-motion.ts` | Forward transition geometry and shared portrait / About-to-Services renderers |
| `reverse-depth-motion.ts` | Reverse Depth Exchange visual layer, snapshot handling and style restoration |
| `scroll-config.ts` | Forward and reverse timing, easing, reverse exceptions, thresholds and navigation stops |
| `scroll-utils.ts` | Progress interpolation and inline-style preservation |
| `scroll-types.ts` | Shared TypeScript interfaces and types |

Component-local motion files remain in their existing component directories. The earlier `about-motion.ts` and `quiet-luxury-motion.ts` files have been moved; the missing `reverse-depth-motion.ts` imported by the supplied controller was restored from the previous matching replacement package. No new dependencies were introduced. The nine existing forward durations, the 1.5-second reverse Depth Exchange, the About Us 02 → About Us 01 reverse exception, continuous logo rotation, and reduced-motion handling remain unchanged.

## Validation

- TypeScript 5.8.3 `tsc --noEmit`: passed using the uploaded project's dependency declarations.
- Offline Chromium bundle: desktop 1440×900 and mobile 390×844 viewport checks passed for forward founder aperture, desktop reverse footer/shared founder/home transitions, simulated mobile touch reverse footer and About Us exception, snapshot cleanup and reduced-motion document flow. No uncaught JavaScript errors during the desktop/mobile gesture tests.
- Production `npm run build`: blocked by absent Linux Rolldown binding in the supplied macOS dependencies. Safari and production Vite build have not been verified in this environment.
- All other existing source and public asset files were compared byte-for-byte against the uploaded archive.

## Local setup

Run `npm ci`, `npx tsc --noEmit`, `npm run build`, then `npm run dev`. The clean source archive deliberately excludes `.git`, `node_modules`, generated `dist` and offline test output. Reuse the original repository history or fetch it before staging any changes; never force push the refactor.

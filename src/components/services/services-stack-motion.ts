import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ARCHITECTURAL STICKY INDEX

   MASTER GSAP INTEGRATION
========================================= */

export const SERVICES_STACK_MOTION = {
  startStop: 3,

  endStop: 4,

  /* Scroll distance allocated to Services */

  segmentWeight: 5.5,

  /* Internal sequence / outgoing transition */

  stackShare: 0.86,

  /* Portrait reveal */

  portraitStart: 0.95,

  portraitDistance: 0.55,

  mobileBreakpoint: 800,

  minimumStickyHeight: 650,
} as const;

const clamp = gsap.utils.clamp(0, 1);

const revealEase = gsap.parseEase("power2.inOut");

/* =========================================
   WEIGHTED SCROLL DISTANCE
========================================= */

export function getWeightedSegmentCount(segmentCount: number) {
  return Array.from({ length: segmentCount }, (_, index) =>
    index === SERVICES_STACK_MOTION.startStop
      ? SERVICES_STACK_MOTION.segmentWeight
      : 1,
  ).reduce((total, weight) => total + weight, 0);
}

/* =========================================
   WEIGHTED NAVIGATION STOPS
========================================= */

export function getWeightedStops(
  start: number,
  end: number,
  segmentCount: number,
): number[] {
  const distance = Math.max(0, end - start);

  const totalWeight = Math.max(1, getWeightedSegmentCount(segmentCount));

  let accumulated = 0;

  const stops = [Math.round(start)];

  for (let index = 0; index < segmentCount; index++) {
    accumulated +=
      index === SERVICES_STACK_MOTION.startStop
        ? SERVICES_STACK_MOTION.segmentWeight
        : 1;

    stops.push(Math.round(start + distance * (accumulated / totalWeight)));
  }

  return stops;
}

/* =========================================
   LOGICAL PROGRESS
========================================= */

export function getWeightedLogicalProgress(
  position: number,
  stops: number[],
  tolerance = 2,
): number {
  if (stops.length < 2) {
    return 0;
  }

  const last = stops.length - 1;

  if (position <= stops[0] + tolerance) {
    return 0;
  }

  if (position >= stops[last] - tolerance) {
    return last;
  }

  for (let index = 0; index < last; index++) {
    const start = stops[index];
    const end = stops[index + 1];

    if (Math.abs(position - start) <= tolerance) {
      return index;
    }

    if (Math.abs(position - end) <= tolerance) {
      return index + 1;
    }

    if (position >= start && position <= end) {
      return index + clamp((position - start) / Math.max(1, end - start));
    }
  }

  return last;
}

/* =========================================
   INTERNAL SERVICES PROGRESS
========================================= */

export function getServicesStackProgress(logical: number) {
  const { startStop, stackShare } = SERVICES_STACK_MOTION;

  return clamp((logical - startStop) / stackShare);
}

/* =========================================
   MASTER SCENE PROGRESS

   Hold Services in the global sticky
   viewport until the internal sequence
   has completed.
========================================= */

export function getServicesSceneProgress(logical: number) {
  const { startStop, endStop, stackShare } = SERVICES_STACK_MOTION;

  if (logical <= startStop || logical >= endStop) {
    return logical;
  }

  const progress = logical - startStop;

  if (progress <= stackShare) {
    return startStop;
  }

  return startStop + clamp((progress - stackShare) / (1 - stackShare));
}

/* =========================================
   CONTINUOUS SCROLL RANGE
========================================= */

export function isServicesNativeRange(
  position: number,
  stops: number[],
  direction?: 1 | -1,
  tolerance = 2,
) {
  const { startStop, endStop } = SERVICES_STACK_MOTION;

  const start = stops[startStop];
  const end = stops[endStop];

  if (start === undefined || end === undefined) {
    return false;
  }

  if (position < start - tolerance || position > end + tolerance) {
    return false;
  }

  if (direction === 1) {
    return position < end - tolerance;
  }

  if (direction === -1) {
    return position > start + tolerance;
  }

  return true;
}

/* =========================================
   ARCHITECTURAL STICKY RENDERER
========================================= */

export function initializeServicesStack(section: HTMLElement) {
  const config = SERVICES_STACK_MOTION;

  const port = section.querySelector<HTMLElement>(".services-scrollport");

  const rows = Array.from(
    section.querySelectorAll<HTMLElement>("[data-service-row]"),
  );

  const founder = section.querySelector<HTMLElement>("[data-founder-bridge]");

  if (!port || rows.length === 0) {
    return {
      render: (_value: number) => {},

      destroy: () => {},
    };
  }

  const scrollport = port;

  const initialScrollTop = scrollport.scrollTop;

  const initialRows = rows.map((row) => ({
    value: row.style.getPropertyValue("--row-open"),

    priority: row.style.getPropertyPriority("--row-open"),
  }));

  const initialFounder = founder
    ? {
        value: founder.style.getPropertyValue("--founder-reveal"),

        priority: founder.style.getPropertyPriority("--founder-reveal"),
      }
    : null;

  let destroyed = false;

  /* =======================================
     UTILITY
  ======================================== */

  function setProperty(element: HTMLElement, property: string, value: string) {
    if (element.style.getPropertyValue(property) !== value) {
      element.style.setProperty(property, value);
    }
  }

  /* =======================================
     RENDER STICKY SERVICES
  ======================================== */

  function render(value: number) {
    if (destroyed) return;

    const progress = clamp(value);

    const height = Math.max(1, scrollport.clientHeight);

    const distance = Math.max(0, scrollport.scrollHeight - height);

    const target = distance * progress;

    /* Existing GSAP master progress */

    if (Math.abs(scrollport.scrollTop - target) > 0.5) {
      scrollport.scrollTop = target;
    }

    const stickyEnabled =
      section.clientWidth > config.mobileBreakpoint &&
      window.innerHeight >= config.minimumStickyHeight;

    /* =====================================
       STICKY ROW OVERLAP

       Keep numbers and titles visible.

       Conceal descriptions and capabilities
       as the next editorial row overlaps.
    ====================================== */

    if (stickyEnabled) {
      const bounds = rows.map((row) => row.getBoundingClientRect());

      rows.forEach((row, index) => {
        const current = bounds[index];
        const next = bounds[index + 1];

        let openness = 1;

        if (next) {
          const computed = window.getComputedStyle(row);

          const nextComputed = window.getComputedStyle(rows[index + 1]);

          const currentTop = parseFloat(computed.top);

          const nextTop = parseFloat(nextComputed.top);

          const peek =
            Number.isFinite(currentTop) && Number.isFinite(nextTop)
              ? Math.max(1, nextTop - currentTop)
              : 72;

          const visibleHeight = next.top - current.top;

          const availableHeight = Math.max(1, current.height - peek);

          openness = clamp((visibleHeight - peek) / availableHeight);
        }

        setProperty(row, "--row-open", revealEase(openness).toFixed(4));
      });
    } else {
      rows.forEach((row) => {
        setProperty(row, "--row-open", "1");
      });
    }

    /* =====================================
       FOUNDER PORTRAIT REVEAL

       Reveal the portrait from the lower
       right while the Services rows release.
    ====================================== */

    if (founder) {
      const viewport = scrollport.getBoundingClientRect();

      const portrait = founder.querySelector<HTMLElement>(
        ".services-portrait-mask",
      );

      if (portrait) {
        const bounds = portrait.getBoundingClientRect();

        const top = bounds.top - viewport.top;

        const reveal =
          progress >= 1
            ? 1
            : clamp(
                (height * config.portraitStart - top) /
                  (height * config.portraitDistance),
              );

        setProperty(founder, "--founder-reveal", revealEase(reveal).toFixed(4));
      }
    }
  }

  /* =======================================
     COMPLETE CLEANUP
  ======================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    scrollport.scrollTop = initialScrollTop;

    rows.forEach((row, index) => {
      const original = initialRows[index];

      if (original.value) {
        row.style.setProperty("--row-open", original.value, original.priority);
      } else {
        row.style.removeProperty("--row-open");
      }
    });

    if (founder && initialFounder) {
      if (initialFounder.value) {
        founder.style.setProperty(
          "--founder-reveal",
          initialFounder.value,
          initialFounder.priority,
        );
      } else {
        founder.style.removeProperty("--founder-reveal");
      }
    }
  }

  render(0);

  return {
    render,

    destroy,
  };
}

import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   EDITORIAL STICKY STACK

   CONTINUOUS GSAP SCROLL INTEGRATION
========================================= */

export const SERVICES_STACK_MOTION = {
  /* Existing logical section stops */

  startStop: 3,

  endStop: 4,

  /* =======================================
     SCROLL DISTANCE

     Services receives four times the
     distance of a normal segment.
  ======================================= */

  segmentWeight: 4,

  /* =======================================
     STACK / SECTION EXIT DISTRIBUTION

     First 80%:
     Introduction and sticky cards.

     Final 20%:
     Seamless handoff to Our Methodology.
  ======================================= */

  stackShare: 0.8,

  /* =======================================
     DESKTOP RECESSION
  ======================================= */

  desktopScale: 0.925,

  desktopBrightness: 0.965,

  /* =======================================
     MOBILE RECESSION
  ======================================= */

  mobileScale: 0.96,

  mobileBrightness: 1,

  mobileBreakpoint: 600,
} as const;

/* =========================================
   UTILITIES
========================================= */

const clamp = gsap.utils.clamp(0, 1);

const ease = gsap.parseEase("power1.inOut");

/* =========================================
   WEIGHTED SCROLL LENGTH

   Preserve nine logical section stops.

   Increase only the physical scroll
   distance allocated to Services.
========================================= */

export function getWeightedSegmentCount(segmentCount: number) {
  return segmentCount + SERVICES_STACK_MOTION.segmentWeight - 1;
}

/* =========================================
   MAP LOGICAL STOPS TO SCROLL PIXELS
========================================= */

export function getWeightedStops(
  start: number,

  end: number,

  segmentCount: number,
): number[] {
  const distance = Math.max(0, end - start);

  const weightedCount = getWeightedSegmentCount(segmentCount);

  let accumulatedWeight = 0;

  const stops: number[] = [Math.round(start)];

  for (let segment = 0; segment < segmentCount; segment++) {
    const weight =
      segment === SERVICES_STACK_MOTION.startStop
        ? SERVICES_STACK_MOTION.segmentWeight
        : 1;

    accumulatedWeight += weight;

    const position = start + distance * (accumulatedWeight / weightedCount);

    stops.push(Math.round(position));
  }

  return stops;
}

/* =========================================
   CONVERT SCROLL PIXELS TO LOGICAL PROGRESS

   Existing animation modules continue
   receiving their original logical
   segment numbers.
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
      const distance = Math.max(
        1,

        end - start,
      );

      return index + clamp((position - start) / distance);
    }
  }

  return last;
}

/* =========================================
   SERVICES STACK PROGRESS

   0 = Services opening

   1 = Final stacked card
========================================= */

export function getServicesStackProgress(logical: number) {
  const config = SERVICES_STACK_MOTION;

  return clamp((logical - config.startStop) / config.stackShare);
}

/* =========================================
   REMAP SERVICES SCENE

   Hold the physical Services section
   while its internal cards scroll.

   After the stack completes, restore
   the original Services -> Why Us
   transition.
========================================= */

export function getServicesSceneProgress(logical: number) {
  const config = SERVICES_STACK_MOTION;

  if (logical <= config.startStop || logical >= config.endStop) {
    return logical;
  }

  const progress = logical - config.startStop;

  if (progress <= config.stackShare) {
    return config.startStop;
  }

  const outgoingProgress = clamp(
    (progress - config.stackShare) / (1 - config.stackShare),
  );

  return config.startStop + outgoingProgress;
}

/* =========================================
   CONTINUOUS SERVICES RANGE

   Direction-aware boundary handling.

   Forward at stop 3:
   Native scrolling enters Services.

   Reverse at stop 4:
   Native scrolling returns through
   the stack.

   Outside Services:
   Existing controller remains active.
========================================= */

export function isServicesNativeRange(
  position: number,

  stops: number[],

  direction?: 1 | -1,

  tolerance = 2,
) {
  const config = SERVICES_STACK_MOTION;

  const start = stops[config.startStop];

  const end = stops[config.endStop];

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
   INITIALIZE SERVICE STACK RENDERER
========================================= */

export function initializeServicesStack(section: HTMLElement) {
  const config = SERVICES_STACK_MOTION;

  const scrollport = section.querySelector<HTMLElement>(".services-scrollport");

  const cards = Array.from(
    section.querySelectorAll<HTMLElement>(".services-stack-card"),
  );

  const surfaces = cards.map((card) =>
    card.querySelector<HTMLElement>(".services-stack-surface"),
  );

  if (!scrollport || cards.length === 0) {
    return {
      render: (_value: number) => {},

      destroy: () => {},
    };
  }

  const port: HTMLElement = scrollport;

  const originalScrollTop = port.scrollTop;

  const originalStyles = cards.map((card) => ({
    scale: card.style.getPropertyValue("--stack-scale"),

    brightness: card.style.getPropertyValue("--stack-brightness"),
  }));

  let destroyed = false;

  /* =======================================
     AVOID REPEATED STYLE WRITES
  ======================================= */

  function setProperty(
    element: HTMLElement,

    property: string,

    value: string,
  ) {
    if (element.style.getPropertyValue(property) !== value) {
      element.style.setProperty(
        property,

        value,
      );
    }
  }

  /* =======================================
     PROGRESS-DRIVEN RENDERING
  ======================================= */

  function render(value: number) {
    if (destroyed) {
      return;
    }

    const progress = clamp(value);

    const mobile = section.clientWidth <= config.mobileBreakpoint;

    const minimumScale = mobile ? config.mobileScale : config.desktopScale;

    const minimumBrightness = mobile
      ? config.mobileBrightness
      : config.desktopBrightness;

    /* ===================================
       SCROLL INTERNAL VIEWPORT

       No independent wheel listeners.

       No extra ScrollTrigger.

       Document scroll remains the
       single source of truth.
    =================================== */

    const availableScroll = Math.max(
      0,

      port.scrollHeight - port.clientHeight,
    );

    const targetScroll = availableScroll * progress;

    if (Math.abs(port.scrollTop - targetScroll) > 0.5) {
      port.scrollTop = targetScroll;
    }

    /* ===================================
       MEASURE STICKY CARD GEOMETRY

       Measure outer card wrappers.

       Do not measure scaled surfaces.
    =================================== */

    const bounds = cards.map((card) => card.getBoundingClientRect());

    const computedStyle = window.getComputedStyle(section);

    const stackingOffset =
      parseFloat(computedStyle.getPropertyValue("--stack-offset")) || 7;

    /* ===================================
       PREVIOUS CARD RECESSION
    =================================== */

    cards.forEach((card, index) => {
      if (!surfaces[index]) {
        return;
      }

      const current = bounds[index];

      const next = bounds[index + 1];

      let overlap = 0;

      if (next && current.height > 0) {
        overlap = clamp(
          (current.bottom - next.top) /
            Math.max(
              1,

              current.height - stackingOffset,
            ),
        );
      }

      const recessed = ease(overlap);

      const scale = 1 - (1 - minimumScale) * recessed;

      const brightness = 1 - (1 - minimumBrightness) * recessed;

      setProperty(
        card,

        "--stack-scale",

        scale.toFixed(5),
      );

      setProperty(
        card,

        "--stack-brightness",

        brightness.toFixed(5),
      );
    });
  }

  /* =======================================
     COMPLETE CLEANUP

     React HMR and media-query changes
     must restore the initial geometry.
  ======================================= */

  function destroy() {
    if (destroyed) {
      return;
    }

    destroyed = true;

    port.scrollTop = originalScrollTop;

    cards.forEach((card, index) => {
      const original = originalStyles[index];

      if (original.scale) {
        card.style.setProperty(
          "--stack-scale",

          original.scale,
        );
      } else {
        card.style.removeProperty("--stack-scale");
      }

      if (original.brightness) {
        card.style.setProperty(
          "--stack-brightness",

          original.brightness,
        );
      } else {
        card.style.removeProperty("--stack-brightness");
      }
    });
  }

  render(0);

  return {
    render,

    destroy,
  };
}

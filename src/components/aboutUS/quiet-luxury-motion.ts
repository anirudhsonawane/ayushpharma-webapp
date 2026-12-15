import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   QUIET LUXURY MOTION SYSTEM

   One synchronized GSAP master controller.

   UPDATED:
   About Us 02 -> Services:
   Depth Exchange

   Founder -> Founder Profile:
   Shared Portrait Split
========================================= */

export const QUIET_LUXURY_MOTION = [
  {
    name: "Magnetic Canvas",
    duration: 1.3,
    ease: "power2.inOut",
  },
  {
    name: "Typographic Handoff",
    duration: 1.2,
    ease: "none",
  },
  {
    name: "Depth Exchange",
    duration: 1.5,
    ease: "power2.inOut",
  },
  {
    name: "Depth Exchange",
    duration: 1.5,
    ease: "power2.inOut",
  },
  {
    name: "Chromatic Wash",
    duration: 1.4,
    ease: "power2.inOut",
  },
  {
    name: "Shared Portrait Split",
    duration: 1.4,
    ease: "power2.inOut",
  },
  {
    name: "Paper Unstack",
    duration: 1.3,
    ease: "power2.inOut",
  },
  {
    name: "Velocity Layers",
    duration: 1.4,
    ease: "none",
  },
  {
    name: "Monumental Lock",
    duration: 1.8,
    ease: "power3.inOut",
  },
] as const;

/* =========================================
   SHARED UTILITIES
========================================= */

const clamp = gsap.utils.clamp(0, 1);

/* =========================================
   DEPTH EXCHANGE

   Shared between:

   About Us 02 -> Services

   Services -> Why Choose Us
========================================= */

export function depthExchange(value: number) {
  const p = clamp(value);

  return {
    outgoing: `translate3d(0, ${-8 * p}%, 0) ` + `scale(${1 - 0.045 * p})`,

    incoming: `translate3d(0, ${100 * (1 - p)}%, 0)`,
  };
}

/* =========================================
   PAPER UNSTACK

   Founder Profile -> Our Methodology
========================================= */

export function paperUnstack(value: number) {
  const p = clamp(value);

  return `translate3d(0, ${-100 * p}%, 0)`;
}

/* =========================================
   CHROMATIC WASH

   Why Choose Us -> Founder Introduction

   Existing behaviour preserved.
========================================= */

export function initializeChromaticWash(section: HTMLElement) {
  const overlay = document.createElement("div");

  overlay.setAttribute("aria-hidden", "true");

  overlay.className = "quiet-luxury-wash";

  Object.assign(overlay.style, {
    position: "absolute",
    inset: "0",
    zIndex: "7",
    pointerEvents: "none",
    background: "#102f80",
    opacity: "0",
    visibility: "hidden",
  });

  section.appendChild(overlay);

  const setOpacity = gsap.quickSetter(overlay, "opacity");

  function render(value: number) {
    const p = clamp(value);

    const opacity = 0.46 * Math.sin(Math.PI * p) ** 2;

    overlay.style.visibility = p > 0 && p < 1 ? "visible" : "hidden";

    setOpacity(opacity);
  }

  return {
    render,

    destroy: () => {
      overlay.remove();
    },
  };
}

/* =========================================
   DEPTH EXCHANGE CONFIGURATION TYPES
========================================= */

type ExchangeConfig = {
  heading: {
    start: number;
    end: number;
    travel: number;
  };

  cards: {
    start: number;
    duration: number;
    stagger: number;
    travel: number;
  };
};

type SavedStyle = {
  value: string;
  priority: string;
};

/* =========================================
   INLINE STYLE SCOPE

   Saves and restores original styles.

   Prevents conflicts with existing GSAP
   timelines and CSS transforms.

   Supports React HMR and reduced motion.
========================================= */

function createStyleScope() {
  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  function set(element: HTMLElement, property: string, value: string) {
    let styles = originals.get(element);

    if (!styles) {
      styles = new Map();

      originals.set(element, styles);
    }

    if (!styles.has(property)) {
      styles.set(property, {
        value: element.style.getPropertyValue(property),

        priority: element.style.getPropertyPriority(property),
      });
    }

    element.style.setProperty(property, value);
  }

  function restore() {
    originals.forEach((styles, element) => {
      styles.forEach(({ value, priority }, property) => {
        if (value) {
          element.style.setProperty(property, value, priority);
        } else {
          element.style.removeProperty(property);
        }
      });
    });

    originals.clear();
  }

  return {
    set,
    restore,
  };
}

/* =========================================
   ABOUT US 02 -> OUR SERVICES

   DEPTH EXCHANGE

   01. About Us heading retracts.
   02. Manifesto lines leave in sequence.
   03. Right-side description retracts.
   04. Existing canvas scales slightly.
   05. Services rises into position.

   Uses the same stagger and travel values
   as Services -> Why Choose Us.

   No additional ScrollTrigger.
   No independent animation controller.
========================================= */

export function initializeAboutServicesExchange(
  stage: HTMLElement,
  heading: HTMLElement,
  config: ExchangeConfig,
) {
  const scope = createStyleScope();

  const layers = Array.from(
    stage.querySelectorAll<HTMLElement>(
      ".about-expansion-line, " + ".about-expansion-information",
    ),
  );

  /* =======================================
     NORMALIZED PROGRESS
  ======================================= */

  const phase = (p: number, start: number, end: number) => {
    const t = clamp((p - start) / Math.max(0.00001, end - start));

    return t * t * (3 - 2 * t);
  };

  /* =======================================
     INDEPENDENT CONTENT EXIT

     CSS translate is intentionally used
     instead of overriding transform.

     Existing About Us transforms remain
     fully intact.
  ======================================= */

  function exit(element: HTMLElement, p: number, travel: number) {
    scope.set(element, "translate", `0 ${-travel * p}%`);

    scope.set(element, "opacity", String(1 - p));

    scope.set(element, "will-change", "translate, opacity");
  }

  /* =======================================
     MASTER PROGRESS RENDERER
  ======================================= */

  function render(value: number) {
    const p = clamp(value);

    /* Restore complete original state
       at both scroll endpoints. */

    if (p <= 0.00001 || p >= 0.99999) {
      scope.restore();

      return;
    }

    /* ABOUT US HEADING EXIT */

    exit(
      heading,

      phase(p, config.heading.start, config.heading.end),

      config.heading.travel,
    );

    /* STAGGERED MANIFESTO EXIT */

    layers.forEach((layer, index) => {
      const start = config.cards.start + index * config.cards.stagger;

      const end = start + config.cards.duration;

      exit(
        layer,

        phase(p, start, end),

        config.cards.travel,
      );
    });
  }

  return {
    render,

    destroy: scope.restore,
  };
}

/* =========================================
   FOUNDER -> FOUNDER PROFILE

   SHARED PORTRAIT SPLIT

   The existing portrait movement remains.

   The white profile canvas now opens
   simultaneously towards the left
   and right sides of the viewport.

   The same mask also applies to the
   incoming profile content.

   No duplicated images.
   No separate scroll timeline.
========================================= */

export function initializeFounderSplit(section: HTMLElement) {
  const scope = createStyleScope();

  const targets = section.querySelectorAll<HTMLElement>(
    ".founder-white-canvas, " + ".founder-profile",
  );

  /* =======================================
     CENTRE-OUT SPLIT MASK

     Initial: 50% left / 50% right

     Final:   0% left / 0% right

     Existing --founder-wipe variable
     is controlled by the original GSAP
     shared portrait timeline.
  ======================================= */

  const split =
    "inset(" +
    "0% " +
    "calc((1 - var(--founder-wipe)) * 50%) " +
    "0% " +
    "calc((1 - var(--founder-wipe)) * 50%)" +
    ")";

  targets.forEach((element) => {
    scope.set(element, "clip-path", split);

    scope.set(element, "-webkit-clip-path", split);
  });

  /* =======================================
     PORTRAIT BACKDROP

     Coordinate backdrop opacity with
     the opening of the white canvas.
  ======================================= */

  const panel = section.querySelector<HTMLElement>(".founder-photo-panel");

  if (panel) {
    scope.set(
      panel,
      "opacity",
      "calc(var(--founder-panel) * var(--founder-wipe))",
    );
  }

  /* =======================================
     CLEANUP
  ======================================= */

  return {
    destroy: scope.restore,
  };
}

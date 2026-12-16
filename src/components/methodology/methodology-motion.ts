import gsap from "gsap";

import { SERVICES_STACK_MOTION } from "../services/services-stack-motion";

import { FOUNDER_EDITORIAL_MOTION } from "../aboutUS/aboutFOUNDER/founder-editorial-motion";

export const METHODOLOGY_MOTION = {
  startStop: 6,
  endStop: 7,

  segmentWeight: 5,
  routeShare: 0.84,
  drawLine: 0.58,

  mobileBreakpoint: 700,
} as const;

const clamp = gsap.utils.clamp(0, 1);

const ROUTE_HEIGHT = 2100;

function weight(index: number) {
  if (index === SERVICES_STACK_MOTION.startStop) {
    return SERVICES_STACK_MOTION.segmentWeight;
  }

  if (index === FOUNDER_EDITORIAL_MOTION.startStop) {
    return FOUNDER_EDITORIAL_MOTION.segmentWeight;
  }

  if (index === METHODOLOGY_MOTION.startStop) {
    return METHODOLOGY_MOTION.segmentWeight;
  }

  return 1;
}

export function getExperienceWeight(count: number) {
  return Array.from({ length: count }, (_, index) => weight(index)).reduce(
    (sum, value) => sum + value,
    0,
  );
}

export function getExperienceStops(start: number, end: number, count: number) {
  const total = Math.max(1, getExperienceWeight(count));

  const stops = [Math.round(start)];

  let sum = 0;

  for (let index = 0; index < count; index++) {
    sum += weight(index);

    stops.push(Math.round(start + ((end - start) * sum) / total));
  }

  return stops;
}

export function getMethodologyProgress(logical: number) {
  return clamp(
    (logical - METHODOLOGY_MOTION.startStop) / METHODOLOGY_MOTION.routeShare,
  );
}

export function getMethodologySceneProgress(logical: number) {
  const { startStop, endStop, routeShare } = METHODOLOGY_MOTION;

  if (logical <= startStop || logical >= endStop) {
    return logical;
  }

  return (
    startStop + clamp((logical - startStop - routeShare) / (1 - routeShare))
  );
}

export function isExperienceNativeRange(
  position: number,
  stops: number[],
  direction?: 1 | -1,
  tolerance = 2,
) {
  const start = stops[SERVICES_STACK_MOTION.startStop];

  const end = stops[METHODOLOGY_MOTION.endStop];

  if (
    start === undefined ||
    end === undefined ||
    position < start - tolerance ||
    position > end + tolerance
  ) {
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

export function initializeMethodologyMotion(section: HTMLElement) {
  const port = section.querySelector<HTMLElement>(".methodology-scrollport");

  const route = section.querySelector<HTMLElement>(".methodology-route");

  const traveller = section.querySelector<HTMLElement>(
    ".methodology-traveller",
  );

  const nodes = Array.from(
    section.querySelectorAll<HTMLElement>("[data-method-node]"),
  );

  if (!port || !route || !traveller) {
    return {
      render: (_progress: number) => {},
      destroy: () => {},
    };
  }

  const scrollport = port;
  const pathArea = route;
  const dot = traveller;

  const routes = Array.from(
    section.querySelectorAll<SVGSVGElement>("[data-method-route]"),
  ).map((svg) => ({
    svg,

    segments: Array.from(
      svg.querySelectorAll<SVGPathElement>("[data-method-ink]"),
    ).map((path) => ({
      path,

      start: Number(path.dataset.startY),

      end: Number(path.dataset.endY),

      length: 0,

      originalStyle: path.getAttribute("style"),
    })),
  }));

  const originalScroll = scrollport.scrollTop;

  const originalDot = dot.getAttribute("style");

  const initialClasses = nodes.map((node) =>
    node.classList.contains("is-reached"),
  );

  let destroyed = false;

  function render(value: number) {
    if (destroyed) return;

    const progress = clamp(value);

    const distance = Math.max(
      0,

      scrollport.scrollHeight - scrollport.clientHeight,
    );

    const target = distance * progress;

    if (Math.abs(scrollport.scrollTop - target) > 0.5) {
      scrollport.scrollTop = target;
    }

    const routeTop = pathArea.offsetTop;

    const height = Math.max(1, pathArea.offsetHeight);

    const drawStart = Math.max(
      0,

      routeTop - scrollport.clientHeight * METHODOLOGY_MOTION.drawLine,
    );

    const drawEnd = Math.max(
      drawStart + 1,

      Math.min(
        distance,

        routeTop +
          height -
          scrollport.clientHeight * METHODOLOGY_MOTION.drawLine,
      ),
    );

    const y =
      progress >= 1
        ? ROUTE_HEIGHT
        : clamp((target - drawStart) / (drawEnd - drawStart)) * ROUTE_HEIGHT;

    let point: DOMPoint | null = null;

    const mobile = section.clientWidth <= METHODOLOGY_MOTION.mobileBreakpoint;

    const selected = routes.find(
      ({ svg }) => svg.dataset.methodRoute === (mobile ? "mobile" : "desktop"),
    );

    for (const { svg, segments } of routes) {
      if (svg !== selected?.svg) continue;

      for (const segment of segments) {
        if (segment.length <= 0) {
          segment.length = segment.path.getTotalLength();
        }

        if (segment.length <= 0) continue;

        const local = clamp(
          (y - segment.start) / Math.max(1, segment.end - segment.start),
        );

        segment.path.style.strokeDasharray = `${segment.length} ${segment.length}`;

        segment.path.style.strokeDashoffset = String(
          segment.length * (1 - local),
        );

        if (y >= segment.start && y <= segment.end) {
          point = segment.path.getPointAtLength(segment.length * local);
        }
      }
    }

    nodes.forEach((node) => {
      node.classList.toggle(
        "is-reached",

        y >= Number(node.dataset.nodeY),
      );
    });

    if (point) {
      dot.style.left = `${point.x / 10}%`;

      dot.style.top = `${(point.y / ROUTE_HEIGHT) * 100}%`;

      dot.style.opacity = "1";
    } else {
      dot.style.opacity = "0";
    }
  }

  function restoreStyle(element: Element, value: string | null) {
    if (value === null) {
      element.removeAttribute("style");
    } else {
      element.setAttribute("style", value);
    }
  }

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    scrollport.scrollTop = originalScroll;

    routes.forEach(({ segments }) => {
      segments.forEach((segment) => {
        restoreStyle(segment.path, segment.originalStyle);
      });
    });

    restoreStyle(dot, originalDot);

    nodes.forEach((node, index) => {
      node.classList.toggle("is-reached", initialClasses[index]);
    });
  }

  render(0);

  return {
    render,
    destroy,
  };
}

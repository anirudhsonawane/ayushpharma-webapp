import gsap from "gsap";

export const SERVICES_STACK_MOTION = {
  startStop: 3,
  endStop: 4,

  segmentWeight: 4.5,
  stackShare: 0.86,

  mobileBreakpoint: 800,
  minimumStickyHeight: 650,
} as const;

const clamp = gsap.utils.clamp(0, 1);
const revealEase = gsap.parseEase("power2.inOut");

export function getWeightedSegmentCount(segmentCount: number) {
  return Array.from({ length: segmentCount }, (_, index) =>
    index === SERVICES_STACK_MOTION.startStop
      ? SERVICES_STACK_MOTION.segmentWeight
      : 1,
  ).reduce((sum, weight) => sum + weight, 0);
}

export function getWeightedStops(
  start: number,
  end: number,
  segmentCount: number,
): number[] {
  const distance = Math.max(0, end - start);

  const total = Math.max(1, getWeightedSegmentCount(segmentCount));

  let sum = 0;

  const stops = [Math.round(start)];

  for (let index = 0; index < segmentCount; index++) {
    sum +=
      index === SERVICES_STACK_MOTION.startStop
        ? SERVICES_STACK_MOTION.segmentWeight
        : 1;

    stops.push(Math.round(start + (distance * sum) / total));
  }

  return stops;
}

export function getWeightedLogicalProgress(
  position: number,
  stops: number[],
  tolerance = 2,
) {
  if (stops.length < 2) return 0;

  const last = stops.length - 1;

  if (position <= stops[0] + tolerance) return 0;

  if (position >= stops[last] - tolerance) return last;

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

export function getServicesStackProgress(logical: number) {
  const { startStop, stackShare } = SERVICES_STACK_MOTION;

  return clamp((logical - startStop) / stackShare);
}

export function getServicesSceneProgress(logical: number) {
  const { startStop, endStop, stackShare } = SERVICES_STACK_MOTION;

  if (logical <= startStop || logical >= endStop) {
    return logical;
  }

  return (
    startStop + clamp((logical - startStop - stackShare) / (1 - stackShare))
  );
}

export function isServicesNativeRange(
  position: number,
  stops: number[],
  direction?: 1 | -1,
  tolerance = 2,
) {
  const start = stops[SERVICES_STACK_MOTION.startStop];
  const end = stops[SERVICES_STACK_MOTION.endStop];

  if (
    start === undefined ||
    end === undefined ||
    position < start - tolerance ||
    position > end + tolerance
  ) {
    return false;
  }

  if (direction === 1) return position < end - tolerance;
  if (direction === -1) return position > start + tolerance;

  return true;
}

export function initializeServicesStack(section: HTMLElement) {
  const port = section.querySelector<HTMLElement>(".services-scrollport");

  const rows = Array.from(
    section.querySelectorAll<HTMLElement>("[data-service-row]"),
  );

  if (!port || rows.length === 0) {
    return {
      render: (_value: number) => {},
      destroy: () => {},
    };
  }

  const scrollport = port;
  const originalTop = scrollport.scrollTop;

  const originalRows = rows.map((row) => ({
    value: row.style.getPropertyValue("--row-open"),
    priority: row.style.getPropertyPriority("--row-open"),
  }));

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

    const stickyEnabled =
      section.clientWidth > SERVICES_STACK_MOTION.mobileBreakpoint &&
      window.innerHeight >= SERVICES_STACK_MOTION.minimumStickyHeight;

    if (!stickyEnabled) {
      rows.forEach((row) => {
        row.style.setProperty("--row-open", "1");
      });

      return;
    }

    const bounds = rows.map((row) => row.getBoundingClientRect());

    const offsets = rows.map((row) =>
      parseFloat(window.getComputedStyle(row).top),
    );

    rows.forEach((row, index) => {
      const current = bounds[index];
      const next = bounds[index + 1];

      let openness = 1;

      if (next) {
        const peek =
          Number.isFinite(offsets[index]) && Number.isFinite(offsets[index + 1])
            ? Math.max(1, offsets[index + 1] - offsets[index])
            : 72;

        openness = clamp(
          (next.top - current.top - peek) / Math.max(1, current.height - peek),
        );
      }

      row.style.setProperty("--row-open", revealEase(openness).toFixed(4));
    });
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;

    scrollport.scrollTop = originalTop;

    rows.forEach((row, index) => {
      const { value, priority } = originalRows[index];

      if (value) {
        row.style.setProperty("--row-open", value, priority);
      } else {
        row.style.removeProperty("--row-open");
      }
    });
  }

  render(0);

  return { render, destroy };
}

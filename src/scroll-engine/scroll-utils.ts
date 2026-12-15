import type { SavedProperty } from "./scroll-types";

/* =========================================
   UTILITIES
========================================= */

export function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function smooth(value: number) {
  const progress = clamp(value);

  return progress * progress * (3 - 2 * progress);
}

export function phase(progress: number, start: number, end: number) {
  return smooth((progress - start) / Math.max(0.00001, end - start));
}

export function remap(progress: number, start: number, end: number) {
  return clamp((progress - start) / Math.max(0.00001, end - start));
}

export function saveProperties(
  element: HTMLElement,
  properties: string[],
): SavedProperty[] {
  return properties.map((property) => ({
    property,

    value: element.style.getPropertyValue(property),

    priority: element.style.getPropertyPriority(property),
  }));
}

export function restoreProperties(element: HTMLElement, properties: SavedProperty[]) {
  properties.forEach(({ property, value, priority }) => {
    if (value) {
      element.style.setProperty(property, value, priority);
    } else {
      element.style.removeProperty(property);
    }
  });
}


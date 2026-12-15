/* =========================================
   TYPES
========================================= */

export type AboutMotionElements = {
  section: HTMLElement;
  stage: HTMLElement;
  background: HTMLElement;
  headingWords: HTMLElement[];
  signature: HTMLElement;
};

export type ScrollDirection = 1 | -1;

export type TouchGesture = {
  startX: number;
  startY: number;
  consumed: boolean;
};

export type SavedProperty = {
  property: string;
  value: string;
  priority: string;
};

export type ExchangeConfig = {
  heading: { start: number; end: number; travel: number };
  cards: { start: number; duration: number; stagger: number; travel: number };
};

export type SavedStyle = { value: string; priority: string };


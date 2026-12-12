import "@testing-library/jest-dom/vitest";

// jsdom has no running animations. Model only the API Base UI's scroll viewport
// reads, so overlay and tab tests can still provide their own animation timelines.
if (!Element.prototype.getAnimations) {
  const noAnimations = () => [];
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    get(this: Element) {
      return this instanceof HTMLElement && this.dataset.slot === "scroll-area-viewport"
        ? noAnimations : undefined;
    },
  });
}

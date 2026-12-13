// Scroll only the card's reading area, leaving the graph and page in place.
export function revealInCard(element) {
  const scroller = element?.closest(".details-content");
  if (!scroller) return;
  const viewport = scroller.getBoundingClientRect();
  const bounds = element.getBoundingClientRect();
  const top = Math.max(0, viewport.top) + 12;
  const bottom = Math.min(window.innerHeight, viewport.bottom) - 12;
  let delta = 0;
  if (bounds.height > bottom - top || bounds.top < top)
    delta = bounds.top - top;
  else if (bounds.bottom > bottom) delta = bounds.bottom - bottom;
  if (Math.abs(delta) < 1) return;
  scroller.scrollBy({
    top: delta,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

// Shared scroll state. The 3D scene reads this every frame, so it lives outside React state.
export const scrollState = {
  progress: 0, // 0 at the top of the page, 1 at the bottom
  lenis: null,
}

// Smooth-scroll to a section like "#work". Falls back to native scrolling.
export function goTo(selector) {
  const el = document.querySelector(selector)
  if (!el) return
  if (scrollState.lenis) {
    scrollState.lenis.scrollTo(el, { duration: 1.4 })
  } else {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

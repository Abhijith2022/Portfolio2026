// Shared scroll state. The 3D scene reads this every frame, so it lives outside React state.
export const scrollState = {
  progress: 0, // 0 at the top of the page, 1 at the bottom
  lenis: null,
}

// Smooth-scroll to a section like "#work". Falls back to native scrolling.
export function goTo(selector, options = {}) {
  const el = document.querySelector(selector)
  if (!el) return
  if (scrollState.lenis) {
    scrollState.lenis.scrollTo(el, { duration: 1.3, ...options })
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

// Scroll directly to the in-page Direct Mail Console and focus the form input
export function openMailSystem() {
  window.dispatchEvent(new CustomEvent('open-mail-system'))
  goTo('#contact-mailer', { offset: -95, duration: 1.2 })
  setTimeout(() => {
    const nameInput = document.getElementById('contact-name')
    if (nameInput) nameInput.focus({ preventScroll: true })
  }, 550)
}

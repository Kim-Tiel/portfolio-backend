// Login page behaviour. Kept out of the view because the CSP only allows
// scripts from our own origin (no inline scripts).

document.addEventListener('DOMContentLoaded', function () {
  const card = document.querySelector('.wrap')
  const form = card && card.querySelector('form')
  if (!card || !form) return

  // Pointer highlight: feeds the pointer position to CSS (--mx / --my), the
  // same technique as the dashboard stat cards.
  card.addEventListener('pointermove', function (e) {
    const r = card.getBoundingClientRect()
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px')
    card.style.setProperty('--my', (e.clientY - r.top) + 'px')
    card.style.setProperty('--glow-o', 1)
  })
  card.addEventListener('pointerleave', function () {
    card.style.setProperty('--glow-o', 0)
  })

  // Submitting: show that it is working and block a second press. A failed
  // login re-renders the page, so this resets itself; pageshow covers the
  // browser restoring this page from its back/forward cache mid-submit.
  const button = form.querySelector('button[type="submit"]')
  if (!button) return
  const idleText = button.textContent

  function setBusy(busy) {
    button.classList.toggle('is-loading', busy)
    button.setAttribute('aria-busy', busy ? 'true' : 'false')
    button.textContent = busy ? button.dataset.loadingText || idleText : idleText
  }

  form.addEventListener('submit', function (e) {
    if (button.classList.contains('is-loading')) {
      e.preventDefault()
      return
    }
    setBusy(true)
  })
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) setBusy(false)
  })
})

// Light/dark theme for the admin and the login pages.
//
// Loaded in <head> on purpose: it is tiny, and running before the page paints
// means a saved dark theme never flashes light first. It is a plain external
// file because the CSP does not allow inline scripts. The toggle is handled
// with one delegated click listener, so it works on pages that load no other
// JS (the password-reset pages).
//
// Light is the default. The choice is saved in localStorage; charts listen
// for the `themechange` event to redraw in the new colours.
(function () {
  var KEY = 'portfolio-admin-theme'
  var root = document.documentElement

  function saved() {
    try {
      var value = localStorage.getItem(KEY)
      return value === 'dark' || value === 'light' ? value : null
    } catch (e) {
      return null
    }
  }

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  }

  function labelToggles() {
    var text = current() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-label', text)
      button.setAttribute('title', text)
    })
  }

  root.setAttribute('data-theme', saved() || 'light')

  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-theme-toggle]')
    if (!button) return

    var next = current() === 'dark' ? 'light' : 'dark'
    root.setAttribute('data-theme', next)
    try { localStorage.setItem(KEY, next) } catch (e) { /* private mode: keep it for this page only */ }
    labelToggles()
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }))
  })

  document.addEventListener('DOMContentLoaded', labelToggles)
})()

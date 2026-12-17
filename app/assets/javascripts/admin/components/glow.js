// Cursor spotlight on dashboard stat cards: feeds the pointer position to CSS
// (--mx / --my) so the card's glow follows the cursor.
document.addEventListener('DOMContentLoaded', function(){
  document.querySelectorAll('.stat-card').forEach(function(card){
    card.addEventListener('pointermove', function(e){
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px')
      card.style.setProperty('--my', (e.clientY - r.top) + 'px')
    })
  })
})

// Dashboard hero: greeting and date follow the viewer's own clock, so they are
// right whatever timezone the server runs in. The markup keeps neutral text
// as a fallback.
document.addEventListener('DOMContentLoaded', function(){
  const greeting = document.querySelector('[data-greeting]')
  const today = document.querySelector('[data-today]')
  const now = new Date()
  if (greeting) {
    const h = now.getHours()
    greeting.textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  }
  if (today) {
    today.textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  }
})

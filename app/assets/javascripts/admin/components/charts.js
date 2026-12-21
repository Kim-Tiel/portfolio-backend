// Dashboard charts, drawn straight with Chart.js. The numbers come from the
// page as data-* attributes (see dashboards/index.html.erb); nothing is
// inlined because the CSP only allows scripts from our own origin.
(function () {
  const INK = '#0b1b3a'
  const MUTED = '#5c6b8a'
  const ACCENT = '#2f6bff'
  const FONT = 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif'
  // Dark to light, so the biggest slice reads first.
  const SLICES = ['#1d4fd8', '#2f6bff', '#5aa9ff', '#a9d1ff', '#7c8cff', '#c9d6ff']

  const tooltip = {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    titleColor: INK,
    bodyColor: MUTED,
    borderColor: 'rgba(47, 107, 255, 0.22)',
    borderWidth: 1,
    padding: { x: 12, y: 9 },
    cornerRadius: 12,
    displayColors: false,
    caretSize: 0,
    titleFont: { weight: '700', size: 13 },
    bodyFont: { size: 12 }
  }

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's') }

  // The skill total sits in the middle of the ring.
  const centerText = {
    id: 'centerText',
    afterDraw: function (chart) {
      const a = chart.chartArea
      const total = chart.data.datasets[0].data.reduce(function (x, y) { return x + y }, 0)
      const ctx = chart.ctx
      const x = (a.left + a.right) / 2
      const y = (a.top + a.bottom) / 2
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = INK
      ctx.font = '700 34px ' + FONT
      ctx.fillText(total, x, y - 8)
      ctx.fillStyle = MUTED
      ctx.font = '500 12px ' + FONT
      ctx.fillText(total === 1 ? 'skill' : 'skills', x, y + 16)
      ctx.restore()
    }
  }

  function drawSkills(root) {
    const entries = Object.entries(JSON.parse(root.dataset.skillsChart))
    const colors = entries.map(function (_, i) { return SLICES[i % SLICES.length] })
    const biggest = Math.max.apply(null, entries.map(function (e) { return e[1] }))

    const chart = new Chart(root.querySelector('canvas'), {
      type: 'doughnut',
      data: {
        labels: entries.map(function (e) { return e[0] }),
        datasets: [{
          data: entries.map(function (e) { return e[1] }),
          backgroundColor: colors,
          borderColor: 'rgba(255, 255, 255, 0.95)',
          borderWidth: 3,
          borderRadius: 8,
          hoverOffset: 6
        }]
      },
      options: {
        maintainAspectRatio: false,
        cutout: '74%',
        layout: { padding: 8 },
        plugins: {
          legend: { display: false },
          tooltip: Object.assign({}, tooltip, { callbacks: { label: function (c) { return plural(c.raw, 'skill') } } })
        }
      },
      plugins: [centerText]
    })

    // Legend: name, a small bar scaled to the biggest category, the count.
    // Hovering a row lifts its slice, so the two stay linked.
    const legend = root.querySelector('.chart-legend')
    entries.forEach(function (entry, i) {
      const li = document.createElement('li')
      const dot = document.createElement('i')
      dot.style.background = colors[i]
      const name = document.createElement('span')
      name.textContent = entry[0]
      const bar = document.createElement('span')
      bar.className = 'bar'
      const fill = document.createElement('span')
      fill.style.width = (entry[1] / biggest * 100) + '%'
      fill.style.background = colors[i]
      bar.appendChild(fill)
      const count = document.createElement('b')
      count.textContent = entry[1]
      li.append(dot, name, bar, count)
      li.addEventListener('mouseenter', function () {
        chart.setActiveElements([{ datasetIndex: 0, index: i }])
        chart.update()
      })
      li.addEventListener('mouseleave', function () {
        chart.setActiveElements([])
        chart.update()
      })
      legend.appendChild(li)
    })
  }

  function drawMessages(box) {
    const rows = JSON.parse(box.dataset.messagesChart)
    new Chart(box.querySelector('canvas'), {
      type: 'line',
      data: {
        labels: rows.map(function (r) { return r[0] }),
        datasets: [{
          data: rows.map(function (r) { return r[1] }),
          borderColor: ACCENT,
          borderWidth: 2.5,
          cubicInterpolationMode: 'monotone',
          fill: 'origin',
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: ACCENT,
          pointHoverBorderWidth: 3,
          // The fade runs from the highest point of the data down to zero, not
          // across the whole chart height. The y axis always leaves headroom
          // (suggestedMax), so a top-to-bottom fade was nearly transparent
          // right where the line is.
          backgroundColor: function (ctx) {
            const chart = ctx.chart
            const a = chart.chartArea
            const y = chart.scales && chart.scales.y
            if (!a || !y) return 'rgba(47, 107, 255, 0.15)'
            const peak = Math.max.apply(null, rows.map(function (r) { return r[1] }))
            const top = peak > 0 ? y.getPixelForValue(peak) : a.top
            const g = chart.ctx.createLinearGradient(0, top, 0, y.getPixelForValue(0))
            g.addColorStop(0, 'rgba(47, 107, 255, 0.34)')
            g.addColorStop(1, 'rgba(90, 169, 255, 0)')
            return g
          }
        }]
      },
      options: {
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        layout: { padding: { top: 6, right: 6 } },
        plugins: {
          legend: { display: false },
          tooltip: Object.assign({}, tooltip, { callbacks: { label: function (c) { return plural(c.raw, 'message') } } })
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 4, padding: 8 } },
          y: {
            beginAtZero: true,
            suggestedMax: 3,
            border: { display: false },
            grid: { color: 'rgba(47, 107, 255, 0.09)' },
            ticks: { precision: 0, stepSize: 1, padding: 10 }
          }
        }
      }
    })
  }

  document.addEventListener('DOMContentLoaded', function () {
    const skills = document.querySelector('[data-skills-chart]')
    const messages = document.querySelector('[data-messages-chart]')
    if (!skills && !messages) return

    Chart.defaults.font.family = FONT
    Chart.defaults.color = MUTED
    Chart.defaults.font.size = 12
    Chart.defaults.animation.duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900
    Chart.defaults.animation.easing = 'easeOutQuart'

    if (skills) drawSkills(skills)
    if (messages) drawMessages(messages)
  })
})()

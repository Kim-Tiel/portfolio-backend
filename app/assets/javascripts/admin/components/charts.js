// Dashboard charts, drawn straight with Chart.js. The numbers come from the
// page as data-* attributes (see dashboards/index.html.erb); nothing is
// inlined because the CSP only allows scripts from our own origin.
//
// Colours come from the --chart-* CSS tokens (see admin/_variables.scss), so
// the charts follow the light/dark theme; theme.js fires `themechange` and
// everything is redrawn.
(function () {
  const ACCENT = '#2f6bff'
  const FONT = 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif'
  // Biggest slice first. The light set runs dark to light; the dark set runs
  // bright to soft so every slice stays visible on navy.
  const SLICES = {
    light: ['#1d4fd8', '#2f6bff', '#5aa9ff', '#a9d1ff', '#7c8cff', '#c9d6ff'],
    dark: ['#5aa9ff', '#2f6bff', '#8fc4ff', '#3d5afe', '#b3d4ff', '#7c8cff']
  }

  function token(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  }

  function themeName() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  }

  function palette() {
    return {
      ink: token('--chart-ink'),
      muted: token('--chart-muted'),
      grid: token('--chart-grid'),
      sliceBorder: token('--chart-slice-border'),
      point: token('--chart-point'),
      slices: SLICES[themeName()],
      tooltip: {
        backgroundColor: token('--chart-tip-bg'),
        titleColor: token('--chart-ink'),
        bodyColor: token('--chart-muted'),
        borderColor: token('--chart-tip-border'),
        borderWidth: 1,
        padding: { x: 12, y: 9 },
        cornerRadius: 12,
        displayColors: false,
        caretSize: 0,
        titleFont: { weight: '700', size: 13 },
        bodyFont: { size: 12 }
      }
    }
  }

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's') }

  // The skill total sits in the middle of the ring.
  function centerTextPlugin(colors) {
    return {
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
      ctx.fillStyle = colors.ink
      ctx.font = '700 34px ' + FONT
      ctx.fillText(total, x, y - 8)
      ctx.fillStyle = colors.muted
      ctx.font = '500 12px ' + FONT
      ctx.fillText(total === 1 ? 'skill' : 'skills', x, y + 16)
      ctx.restore()
    }
    }
  }

  function drawSkills(root, p) {
    const entries = Object.entries(JSON.parse(root.dataset.skillsChart))
    const colors = entries.map(function (_, i) { return p.slices[i % p.slices.length] })
    const biggest = Math.max.apply(null, entries.map(function (e) { return e[1] }))

    const chart = new Chart(root.querySelector('canvas'), {
      type: 'doughnut',
      data: {
        labels: entries.map(function (e) { return e[0] }),
        datasets: [{
          data: entries.map(function (e) { return e[1] }),
          backgroundColor: colors,
          borderColor: p.sliceBorder,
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
          tooltip: Object.assign({}, p.tooltip, { callbacks: { label: function (c) { return plural(c.raw, 'skill') } } })
        }
      },
      plugins: [centerTextPlugin(p)]
    })

    // Legend: name, a small bar scaled to the biggest category, the count.
    // Hovering a row lifts its slice, so the two stay linked.
    const legend = root.querySelector('.chart-legend')
    legend.textContent = ''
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

  function drawMessages(box, p) {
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
          pointHoverBackgroundColor: p.point,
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
          tooltip: Object.assign({}, p.tooltip, { callbacks: { label: function (c) { return plural(c.raw, 'message') } } })
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 4, padding: 8 } },
          y: {
            beginAtZero: true,
            suggestedMax: 3,
            border: { display: false },
            grid: { color: p.grid },
            ticks: { precision: 0, stepSize: 1, padding: 10 }
          }
        }
      }
    })
  }

  function render(animate) {
    const skills = document.querySelector('[data-skills-chart]')
    const messages = document.querySelector('[data-messages-chart]')
    if (!skills && !messages) return

    const p = palette()
    Chart.defaults.font.family = FONT
    Chart.defaults.color = p.muted
    Chart.defaults.font.size = 12
    Chart.defaults.animation.duration = animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 0
    Chart.defaults.animation.easing = 'easeOutQuart'

    // Redrawing for a new theme: drop the old charts first.
    document.querySelectorAll('canvas').forEach(function (canvas) {
      const existing = Chart.getChart(canvas)
      if (existing) existing.destroy()
    })

    if (skills) drawSkills(skills, p)
    if (messages) drawMessages(messages, p)
  }

  document.addEventListener('DOMContentLoaded', function () { render(true) })
  document.addEventListener('themechange', function () { render(false) })
})()

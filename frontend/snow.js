(() => {
  const canvas = document.createElement('canvas')
  canvas.id = 'snow'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  document.body.append(canvas)

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let width, height, flakes, frame, last

  function resize() {
    width = innerWidth
    height = innerHeight
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const count = Math.min(120, Math.round(width * height / 7600))
    flakes = Array.from({length: count}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      depth: Math.random(),
      phase: Math.random() * Math.PI * 2
    }))
  }

  function draw(now) {
    const seconds = Math.min((now - last) / 1000, 0.08)
    last = now
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = document.documentElement.classList.contains('night') ? '#ffffff' : '#a6b6ca'
    for (const flake of flakes) {
      flake.y += (35 + 15 * flake.depth) * seconds
      if (flake.y > height + 3) {
        flake.y = -3
        flake.x = Math.random() * width
      }
      const sway = Math.sin(now / 1300 + flake.phase) * (6 + 7 * flake.depth)
      ctx.globalAlpha = 0.25 + 0.58 * flake.depth
      ctx.beginPath()
      ctx.arc(flake.x + sway, flake.y, 1 + 1.7 * flake.depth, 0, Math.PI * 2)
      ctx.fill()
    }
    frame = requestAnimationFrame(draw)
  }

  function update() {
    cancelAnimationFrame(frame)
    canvas.hidden = document.hidden || reduced.matches
    if (canvas.hidden) return
    resize()
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }
  window.addEventListener('resize', update)
  document.addEventListener('visibilitychange', update)
  reduced.addEventListener('change', update)
  update()
})()

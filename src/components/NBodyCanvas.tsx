import { useEffect, useRef } from 'react'

// hero backdrop: a tiny live N-body sim - the thesis, as a vibe.
// ported verbatim from the legacy page's inline script
export function NBodyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current
    if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const x = c.getContext('2d')
    if (!x) return
    let W: number, H: number, bs: { x: number; y: number; vx: number; vy: number; m: number; tr: number[][] }[] = []
    let raf = 0
    let visible = true
    const G = 170, DT = 1 / 120

    const reset = () => {
      W = c.width = c.offsetWidth * devicePixelRatio
      H = c.height = c.offsetHeight * devicePixelRatio
      const cx = W * 0.26, cy = H * 0.52 // orbit around the open left half
      bs = Array.from({ length: 14 }, () => {
        const r = Math.min(W, H) * (.12 + Math.random() * .3), a = Math.random() * 6.28
        const v = Math.sqrt(G * 260 / r)
        return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a),
                 vx: -Math.sin(a) * v, vy: Math.cos(a) * v,
                 m: 40 + Math.random() * 220, tr: [] }
      })
    }
    const step = () => {
      const cx = W * 0.26, cy = H * 0.52 // one soft attractor keeps it calm
      for (const b of bs) {
        const dx = cx - b.x, dy = cy - b.y, d2 = dx * dx + dy * dy + 4800
        const f = G * 260 / d2, d = Math.sqrt(d2)
        b.vx += f * dx / d * DT; b.vy += f * dy / d * DT
        b.vx *= .9997; b.vy *= .9997
      }
      for (const b of bs) { b.x += b.vx * DT * 60 / 2; b.y += b.vy * DT * 60 / 2 }
    }
    let acc = 0
    const frame = () => {
      // draw only while the hero is on screen; rAF keeps the loop alive
      if (visible) {
        acc += 2
        while (acc-- > 0) step()
        x.clearRect(0, 0, W, H)
        for (const b of bs) {
          b.tr.push([b.x, b.y])
          if (b.tr.length > 46) b.tr.shift()
          x.beginPath(); x.strokeStyle = 'rgba(110,231,183,.32)'; x.lineWidth = devicePixelRatio * .8
          x.moveTo(b.tr[0][0], b.tr[0][1])
          for (const p of b.tr) x.lineTo(p[0], p[1])
          x.stroke()
          x.beginPath(); x.fillStyle = b.m > 180 ? 'rgba(56,189,248,.8)' : 'rgba(110,231,183,.62)'
          x.arc(b.x, b.y, Math.max(1.6, 1.6 + devicePixelRatio * (1 + b.m / 160)), 0, 6.2832); x.fill()
        }
      }
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(es => { visible = es[0]?.isIntersecting ?? true }, { threshold: 0 })
    io.observe(c)
    reset()
    addEventListener('resize', reset)
    frame()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', reset); io.disconnect() }
  }, [])

  return <canvas className="backdrop" aria-hidden="true" ref={ref} />
}

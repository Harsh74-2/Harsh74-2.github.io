import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type Tag = 'div' | 'p' | 'h2' | 'span'

// IO-driven scroll reveal; CSS keeps the transition, reduced-motion stays a pure CSS gate
export function Reveal({
  as: Tag = 'div',
  delay,
  className = '',
  children,
}: {
  as?: Tag
  delay?: string
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // no IO support: leave the element visible instead of hiding it forever
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref as never} className={`${className} reveal`.trim()} style={delay ? ({ '--d': delay } as CSSProperties) : undefined}>
      {children}
    </Tag>
  )
}

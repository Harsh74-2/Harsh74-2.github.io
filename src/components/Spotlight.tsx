import { useCallback } from 'react'

// cursor-tracked spotlight on .media cards, CSS-var driven (legacy data-spot behaviour)
export function Spotlight({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const onMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%')
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%')
  }, [])
  return <div className={className} onPointerMove={onMove}>{children}</div>
}

import type { PointerEvent, ReactNode } from 'react'

/** Halo discret qui suit la souris ; ignoré au doigt. */
export const follow = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}
export const Card = ({ className = '', children }: { className?: string; children: ReactNode }) => (
  <section className={`card ${className}`} onPointerMove={follow}>{children}</section>
)

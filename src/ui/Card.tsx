import type { CSSProperties, PointerEvent, ReactNode } from 'react'

/** Halo discret qui suit la souris ; ignoré au doigt. */
export const follow = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType === 'mouse') place(e)
}
const place = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}
/** Au doigt, le halo part de l'endroit touché. */
const press = (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== 'mouse') place(e) }
export const Card = ({ className = '', tint, children }: { className?: string; tint?: string; children: ReactNode }) => (
  <section className={`card ${className}`} style={tint ? { '--domaine': tint } as CSSProperties : undefined} onPointerMove={follow} onPointerDown={press}>{children}</section>
)

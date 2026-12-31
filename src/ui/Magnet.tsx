import { motion, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'

const REACH = 56, SPRING = { stiffness: 260, damping: 17, mass: .6 }
const pull = (d: number) => Math.max(-12, Math.min(12, d * .28))

/** Attire son bouton vers la souris quand elle s'approche. Sans effet au doigt. */
export function Magnet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null), x = useSpring(0, SPRING), y = useSpring(0, SPRING), calm = useReducedMotion()
  useEffect(() => {
    if (calm) return
    const free = () => { x.set(0); y.set(0) }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = ref.current!.getBoundingClientRect()
      const dx = e.clientX - (r.left - x.get() + r.width / 2), dy = e.clientY - (r.top - y.get() + r.height / 2)
      const away = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2))
      if (away > REACH) free(); else { x.set(pull(dx)); y.set(pull(dy)) }
    }
    addEventListener('pointermove', move); document.documentElement.addEventListener('pointerleave', free)
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', free); free() }
  }, [calm, x, y])
  return <motion.span ref={ref} className="magnet" style={{ x, y }}>{children}</motion.span>
}

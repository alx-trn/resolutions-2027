import { animate, useMotionValue, useReducedMotionConfig, useTransform, motion } from 'motion/react'
import { useEffect } from 'react'

export function Counter({ value }: { value: number }) {
  const n = useMotionValue(0), text = useTransform(n, v => String(Math.round(v))), calm = useReducedMotionConfig()
  useEffect(() => {
    if (calm) { n.set(value); return }
    const a = animate(n, value, { type: 'spring', duration: 1.1, bounce: 0 })
    return () => a.stop()
  }, [value, calm, n])
  return <span className="num"><span className="sr">{value}</span><motion.span aria-hidden="true">{text}</motion.span></span>
}

import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'

const VARIANTS = {
  enter: (dir: number) => ({ x: dir * 48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -48, opacity: 0 }),
}
/** Le contenu arrive du côté vers lequel on se déplace : `index` donne sa place. */
export function Slide({ id, index, className, children }: { id: string; index: number; className?: string; children: ReactNode }) {
  const [at, setAt] = useState({ index, dir: 0 })
  if (at.index !== index) setAt({ index, dir: Math.sign(index - at.index) })
  return (
    <AnimatePresence mode="popLayout" initial={false} custom={at.dir}>
      <motion.div key={id} className={className} custom={at.dir} variants={VARIANTS} initial="enter" animate="center" exit="exit" transition={{ type: 'spring', duration: .4, bounce: 0 }}>{children}</motion.div>
    </AnimatePresence>
  )
}

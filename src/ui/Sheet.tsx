import { X } from 'lucide-react'
import { animate, motion, useMotionValue, type PanInfo } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'

export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), pressed = useRef(false), y = useMotionValue(0), base = useRef<number | null>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) { y.jump(0); d.showModal(); d.scrollTop = 0 }
    if (!open && d.open) d.close()
  }, [open, y])

  // Sur téléphone, la feuille suit le doigt. On peut la rattraper pendant qu'elle remonte.
  const start = () => { base.current = matchMedia('(max-width:719px)').matches ? y.get() : null; if (base.current !== null) y.stop() }
  const pan = (_: unknown, i: PanInfo) => { if (base.current !== null) y.set(Math.max(0, base.current + i.offset.y)) }
  const end = (_: unknown, i: PanInfo) => {
    if (base.current === null) return
    if (y.get() > 130 || i.velocity.y > 600) animate(y, ref.current!.offsetHeight, { type: 'spring', duration: .3, bounce: 0, velocity: i.velocity.y, onComplete: onClose })
    else animate(y, 0, { type: 'spring', duration: .45, bounce: .15, velocity: i.velocity.y })
  }
  return (
    <motion.dialog ref={ref} className="sheet" style={{ y }} aria-label={title} onClose={onClose}
      onPointerDown={e => { pressed.current = e.target === e.currentTarget }} onClick={e => { if (pressed.current && e.target === e.currentTarget) onClose() }}>
      <div className="sheet-in">
        <motion.header onPanStart={start} onPan={pan} onPanEnd={end}><h2>{title}</h2><button type="button" className="icon" onClick={onClose} aria-label="Fermer"><X /></button></motion.header>
        {children}
      </div>
    </motion.dialog>
  )
}

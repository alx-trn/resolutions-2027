import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), pressed = useRef(false)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) { d.showModal(); d.scrollTop = 0 }
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={onClose}
      onPointerDown={e => { pressed.current = e.target === e.currentTarget }} onClick={e => { if (pressed.current && e.target === e.currentTarget) onClose() }}>
      <div className="sheet-in">
        <header><h2>{title}</h2><button type="button" className="icon" onClick={onClose} aria-label="Fermer"><X /></button></header>
        {children}
      </div>
    </dialog>
  )
}

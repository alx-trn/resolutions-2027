import { Undo2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

const DELAY = 6000
/** `action` remplace « Annuler » : le message reste alors jusqu'à une réponse. `left` est le temps restant : il s'arrête quand on survole le message. */
interface Message { id: number; text: string; undo?: () => void; undone?: boolean; action?: string; left: number }
const Context = createContext<(text: string, undo?: () => void, action?: string) => void>(() => {})
export const useToast = () => useContext(Context)

export function Toasts({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null), [held, setHeld] = useState(false)
  const show = useCallback((text: string, undo?: () => void, action?: string) => { setHeld(false); setMessage({ id: Date.now(), text, undo, action, left: DELAY }) }, [])
  const undo = (m: Message) => { m.undo!(); if (m.action) return setMessage(null); setMessage({ ...m, undo: undefined, undone: true, text: 'C’est annulé.', left: 1500 }) }
  useEffect(() => {
    if (!message || message.action || (held && !message.undone)) return
    const from = Date.now(), t = setTimeout(() => setMessage(null), message.left)
    return () => { clearTimeout(t); message.left = Math.max(800, message.left - (Date.now() - from)) }
  }, [message, held])
  // Changer de page referme le message : « Annuler » viserait un geste qu'on ne voit plus.
  useEffect(() => {
    const f = () => setMessage(m => m?.action ? m : null)
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return (
    <Context.Provider value={show}>
      {children}
      <div className="toasts" role="status">
        <AnimatePresence mode="popLayout">
          {message && <motion.div key={message.id} layout className={`toast${held ? ' held' : ''}`} style={{ borderRadius: 26 }} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ type: 'spring', duration: .4, bounce: .1 }}
            onPointerEnter={e => { if (e.pointerType === 'mouse') setHeld(true) }} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
            {!message.action && (message.undo || message.undone) && <motion.i layout="position" animate={{ rotate: message.undone ? -360 : 0 }} transition={{ type: 'spring', duration: .8, bounce: .2 }}>
              {!message.undone && <svg className="delay" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" pathLength="1" style={{ animationDuration: `${DELAY}ms` }} /></svg>}<Undo2 /></motion.i>}
            <motion.span layout="position" key={message.text} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{message.text}</motion.span>
            {message.undo && <motion.button layout="position" onClick={() => undo(message)}>{message.action ?? 'Annuler'}</motion.button>}
            {message.action && <motion.button layout="position" className="later" aria-label="Plus tard" onClick={() => setMessage(null)}><X /></motion.button>}
          </motion.div>}
        </AnimatePresence>
      </div>
    </Context.Provider>
  )
}

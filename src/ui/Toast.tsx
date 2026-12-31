import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

interface Message { id: number; text: string; undo?: () => void }
const Context = createContext<(text: string, undo?: () => void) => void>(() => {})
export const useToast = () => useContext(Context)

export function Toasts({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null), [held, setHeld] = useState(false)
  const show = useCallback((text: string, undo?: () => void) => { setHeld(false); setMessage({ id: Date.now(), text, undo }) }, [])
  useEffect(() => {
    if (!message || held) return
    const t = setTimeout(() => setMessage(null), 6000)
    return () => clearTimeout(t)
  }, [message, held])
  // Changer de page referme le message : « Annuler » viserait un geste qu'on ne voit plus.
  useEffect(() => {
    const f = () => setMessage(null)
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return (
    <Context.Provider value={show}>
      {children}
      <div className="toasts" role="status">
        <AnimatePresence mode="popLayout">
          {message && <motion.div key={message.id} className="toast" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ type: 'spring', duration: .4, bounce: .1 }}
            onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
            <span>{message.text}</span>
            {message.undo && <button onClick={() => { message.undo!(); setMessage(null) }}>Annuler</button>}
          </motion.div>}
        </AnimatePresence>
      </div>
    </Context.Provider>
  )
}

import { useEffect } from 'react'
import { useToast } from './Toast'

const KEY = 'resolutions-2027:animations-proposees'
/** L'appareil réduit les animations : on propose une seule fois de les activer ici. */
export function MotionOffer({ asked, accept }: { asked: boolean; accept: () => void }) {
  const toast = useToast()
  useEffect(() => {
    if (!asked) return
    try { if (localStorage.getItem(KEY)) return; localStorage.setItem(KEY, '1') } catch { return }
    toast('Ton appareil réduit les animations.', accept, 'Les activer')
  }, [asked])
  return null
}

import { Download } from 'lucide-react'
import { useEffect } from 'react'
import { applyUpdate, install, IS_IOS, installSteps, useInstall } from '../install'
import { linkedTo } from '../store'
import { Sheet } from './Sheet'
import { useToast } from './Toast'

export function Install({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { prompt, ready } = useInstall()
  return (
    <Sheet open={open} title="Installer l’app" onClose={onClose}>
      <p>L’app s’ouvre alors comme les autres, depuis son icône, avec ou sans internet.</p>
      {prompt ? <button className="btn" onClick={() => { install(); onClose() }}><Download />Installer</button>
        : <ol className="steps">{installSteps().map(s => <li key={s}>{s}</li>)}</ol>}
      {IS_IOS && !linkedTo() && <p>Sur iPhone et iPad, l’app installée démarre vide. Connecte-toi à ton compte pour y retrouver tes résolutions.</p>}
      {ready && <small>Cette version fonctionne déjà hors-ligne dans ce navigateur.</small>}
    </Sheet>
  )
}

/** Prévient d'une nouvelle version, et de la perte du réseau. */
export function Notices() {
  const { update, ready } = useInstall(), toast = useToast()
  useEffect(() => { if (update) toast('Nouvelle version prête.', applyUpdate, 'Mettre à jour') }, [update, toast])
  useEffect(() => {
    if (!ready) return
    const f = () => toast('Tu es hors-ligne. Tout continue de fonctionner.')
    addEventListener('offline', f)
    return () => removeEventListener('offline', f)
  }, [ready, toast])
  return null
}

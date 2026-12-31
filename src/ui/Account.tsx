import { CloudCheck, CloudOff, CloudUpload, LogOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { loadCloud, useSync } from '../sync'
import { Sheet } from './Sheet'

type Cloud = Awaited<ReturnType<typeof loadCloud>>

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.700c2.200-2 3.400-5 3.400-8.5Z" /><path fill="#34a853" d="M12 23.5c3.100 0 5.700-1 7.600-2.800l-3.700-2.9a6.900 6.900 0 0 1-10.300-3.600H1.800v3A11.5 11.5 0 0 0 12 23.5Z" /><path fill="#fbbc05" d="M5.600 14.200a6.900 6.900 0 0 1 0-4.400v-3H1.800a11.5 11.5 0 0 0 0 10.400l3.800-3Z" /><path fill="#ea4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700L19.700 3.5A11.5 11.5 0 0 0 1.800 6.800l3.800 3A6.900 6.900 0 0 1 12 5.100Z" /></svg>
)

export function Account({ open, onClose }: { open: boolean; onClose: () => void }) {
  const sync = useSync()
  const [cloud, setCloud] = useState<Cloud | null>(null)
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('')
  // Chargé à l'ouverture : la fenêtre Google doit s'ouvrir directement au clic.
  useEffect(() => {
    if (!open) return
    setMessage('')
    loadCloud().then(c => setCloud(() => c), () => setMessage('Connecte-toi à internet pour activer la synchronisation.'))
  }, [open])

  const act = async (f: (c: Cloud) => Promise<unknown>) => {
    if (!cloud) return
    setBusy(true); setMessage('')
    try { await f(cloud) } catch (e) { setMessage(cloud.messageOf(e)) }
    setBusy(false)
  }
  const off = !cloud || busy

  const [Icon, text] = sync.status === 'a-jour' ? [CloudCheck, 'Tout est synchronisé.'] : sync.status === 'erreur' ? [CloudOff, sync.error] : [CloudUpload, navigator.onLine ? 'Synchronisation en cours.' : 'Hors-ligne : l’envoi reprendra au retour du réseau.']
  return (
    <Sheet open={open} title={sync.email ? 'Mon compte' : 'Synchroniser mes appareils'} onClose={onClose}>
      {sync.email ? <>
        <div className="level-head"><span className="drop"><Icon /></span><span><strong>{sync.email}</strong><p role="status">{text}</p></span></div>
        <p>Connecte-toi avec ce même compte Google sur tes autres appareils pour y retrouver tes résolutions.</p>
        <button className="btn soft" disabled={off} onClick={() => act(c => c.logout())}><LogOut />Me déconnecter de cet appareil</button>
        <small>Tes données restent dans ton compte, et sont retirées de cet appareil.</small>
      </> : <>
        <p>Avec ton compte Google, tu retrouves les mêmes résolutions sur ton téléphone, ta tablette et ton PC. Ce que tu as déjà coché ici est conservé.</p>
        <button className="btn google" disabled={off} onClick={() => act(c => c.google())}><GoogleMark />Continuer avec Google</button>
      </>}
      {message && <p className="notice" role="alert">{message}</p>}
    </Sheet>
  )
}

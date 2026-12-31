import { Check, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { SEASON_NAMES, THEMES, type SeasonChoice, type Settings } from '../theme'
import { seasonOf, type Season } from '../dates'
import { Scene } from '../scene/Scene'
import { Segmented } from './Segmented'

const SEASONS: { id: SeasonChoice; name: string }[] = [{ id: 'auto', name: 'Auto' }, ...(Object.keys(SEASON_NAMES) as Season[]).map(id => ({ id, name: SEASON_NAMES[id] }))]

export function Appearance({ open, onClose, settings, update, now }: { open: boolean; onClose: () => void; settings: Settings; update: (p: Partial<Settings>) => void; now: Date }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  const season = settings.season === 'auto' ? seasonOf(now) : settings.season
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="ambiance" onClose={onClose} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet-in">
        <header><h2 id="ambiance">Ambiance</h2><button className="icon" onClick={onClose} aria-label="Fermer"><X /></button></header>
        <div className="themes" role="radiogroup" aria-label="Thème">
          {THEMES.map(t => {
            const on = settings.theme === t.id
            return (
              <label key={t.id} className={`theme${on ? ' on' : ''}`} data-look={t.id === 'saisons' ? season : t.id}>
                <input type="radio" name="theme" checked={on} onChange={() => update({ theme: t.id })} />
                <Scene look={t.id === 'saisons' ? season : t.id} still compact />
                <span className="theme-text"><strong>{t.name}</strong><small>{t.note}</small></span>
                {on && <span className="tick"><Check /></span>}
              </label>)
          })}
        </div>
        {settings.theme === 'saisons' && <div className="field"><p>Saison affichée</p><Segmented label="Saison affichée" options={SEASONS} value={settings.season} onChange={season => update({ season })} /></div>}
        <label className="switch"><span><strong>Effets animés</strong><small>Neige, feuilles, pétales et lumière en mouvement</small></span>
          <input type="checkbox" role="switch" checked={settings.effects} onChange={e => update({ effects: e.target.checked })} /><i /></label>
      </div>
    </dialog>
  )
}

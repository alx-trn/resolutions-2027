import { Check } from 'lucide-react'
import { SEASON_NAMES, THEMES, type MotionChoice, type SeasonChoice, type Settings } from '../theme'
import { seasonOf, type Season } from '../dates'
import { Scene } from '../scene/Scene'
import { Segmented } from './Segmented'
import { Sheet } from './Sheet'

const SEASONS: { id: SeasonChoice; name: string }[] = [{ id: 'auto', name: 'Auto' }, ...(Object.keys(SEASON_NAMES) as Season[]).map(id => ({ id, name: SEASON_NAMES[id] }))]
const MOTIONS: { id: MotionChoice; name: string }[] = [{ id: 'auto', name: 'Auto' }, { id: 'oui', name: 'Toujours' }, { id: 'non', name: 'Jamais' }]

export function Appearance({ open, onClose, settings, update, now }: { open: boolean; onClose: () => void; settings: Settings; update: (p: Partial<Settings>) => void; now: Date }) {
  const season = settings.season === 'auto' ? seasonOf(now) : settings.season
  return (
    <Sheet open={open} title="Ambiance" onClose={onClose}>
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
      <div className="field"><p>Animations</p><Segmented label="Animations" options={MOTIONS} value={settings.motion} onChange={motion => update({ motion })} /><small>« Auto » suit le réglage de ton appareil.</small></div>
    </Sheet>
  )
}

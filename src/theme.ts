import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { seasonOf, type Season } from './dates'

export type Theme = 'melange' | 'lavande' | 'foret' | 'menthe' | 'saisons'
export type Look = Exclude<Theme, 'saisons'> | Season
export type SeasonChoice = 'auto' | Season

export const THEMES: { id: Theme; name: string; note: string }[] = [
  { id: 'saisons', name: 'Saisons', note: 'Change au fil de l’année' },
  { id: 'melange', name: 'Mélange', note: 'Lavande, soleil et vert' },
  { id: 'lavande', name: 'Lavande', note: 'Doux et lumineux' },
  { id: 'foret', name: 'Forêt', note: 'Sombre et calme' },
  { id: 'menthe', name: 'Menthe', note: 'Vif et sportif' },
]
export const SEASON_NAMES: Record<Season, string> = { printemps: 'Printemps', ete: 'Été', automne: 'Automne', hiver: 'Hiver' }

export interface Settings { theme: Theme; season: SeasonChoice; effects: boolean }
const KEY = 'resolutions-2027:apparence'
const DEFAULTS: Settings = { theme: 'saisons', season: 'auto', effects: true }

function load(): Settings {
  try {
    const s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    if (!THEMES.some(t => t.id === s.theme)) s.theme = DEFAULTS.theme
    if (s.season !== 'auto' && !(s.season in SEASON_NAMES)) s.season = 'auto'
    return s
  } catch { return DEFAULTS }
}

export const lookOf = (s: Settings, now: Date): Look =>
  s.theme !== 'saisons' ? s.theme : s.season === 'auto' ? seasonOf(now) : s.season

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function useSettings(now: Date) {
  const [settings, setSettings] = useState(load)
  const look = lookOf(settings, now)
  useEffect(() => { 
    document.documentElement.dataset.look = look
    // La barre du téléphone ou de la fenêtre prend la couleur du fond.
    let meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.append(meta) }
    meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
  }, [look])
  const update = useCallback((patch: Partial<Settings>) => {
    const apply = () => setSettings(s => {
      const next = { ...s, ...patch }
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* stockage indisponible */ }
      return next
    })
    const fade = 'theme' in patch || 'season' in patch
    // Fondu entre deux ambiances ; un nouveau choix interrompt le fondu en cours.
    if (fade && !calm() && document.startViewTransition) document.startViewTransition(() => flushSync(apply)).finished.catch(() => {})
    else apply()
  }, [])
  return { settings, look, update }
}

export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const id = setInterval(tick, 60_000)
    document.addEventListener('visibilitychange', tick)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick) }
  }, [])
  return now
}

export function useCalm() {
  const [v, set] = useState(calm)
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => set(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return v
}

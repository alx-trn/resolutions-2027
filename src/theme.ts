import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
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

/** `auto` suit le réglage de l'appareil. */
export type MotionChoice = 'auto' | 'oui' | 'non'
export interface Settings { theme: Theme; season: SeasonChoice; motion: MotionChoice }
const KEY = 'resolutions-2027:apparence'
const DEFAULTS: Settings = { theme: 'saisons', season: 'auto', motion: 'auto' }

function load(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const s = { ...DEFAULTS, ...(saved.effects === false && { motion: 'non' }), ...saved } // `effects` : ancien réglage
    if (!THEMES.some(t => t.id === s.theme)) s.theme = DEFAULTS.theme
    if (s.season !== 'auto' && !(s.season in SEASON_NAMES)) s.season = 'auto'
    return s
  } catch { return DEFAULTS }
}

export const lookOf = (s: Settings, now: Date): Look =>
  s.theme !== 'saisons' ? s.theme : s.season === 'auto' ? seasonOf(now) : s.season

const REDUCE = '(prefers-reduced-motion: reduce)'
const calm = () => 'calme' in document.documentElement.dataset

export function useSettings(now: Date) {
  const [settings, setSettings] = useState(load)
  const look = lookOf(settings, now)
  useEffect(() => { 
    document.documentElement.dataset.look = look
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

/** La barre du téléphone prend la couleur du haut de la page. */
export function useBarColor(name: '--bg' | '--sky-1', look: Look) {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.append(meta) }
    meta.content = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  }, [name, look])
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

export function useMedia(query: string) {
  const [v, set] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query), f = () => set(m.matches)
    f(); m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [query])
  return v
}
export const useMobile = () => useMedia('(max-width:719px)')

/** Vrai quand rien ne doit bouger. `asked` : l'appareil le demande et rien n'a été choisi dans l'app. */
export function useCalm(motion: MotionChoice) {
  const reduce = useMedia(REDUCE), still = motion === 'non' || (motion === 'auto' && reduce)
  useLayoutEffect(() => { document.documentElement.toggleAttribute('data-calme', still) }, [still])
  return { calm: still, asked: motion === 'auto' && reduce }
}

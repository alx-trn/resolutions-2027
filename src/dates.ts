export type Season = 'printemps' | 'ete' | 'automne' | 'hiver'

const DAY = 86_400_000
/** Numéro de jour local, sans effet des changements d'heure. */
const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)
export const daysBetween = (a: Date, b: Date) => dayNumber(b) - dayNumber(a)

export const YEAR = 2027
const START = new Date(YEAR, 0, 1)
const TOTAL = 365

export function yearProgress(now: Date) {
  const until = daysBetween(now, START)
  if (until > 0) return { phase: 'avant' as const, until, day: 0, left: TOTAL, ratio: 0 }
  const day = Math.min(1 - until, TOTAL)
  return { phase: 1 - until > TOTAL ? ('apres' as const) : ('pendant' as const), until: 0, day, left: TOTAL - day, ratio: day / TOTAL }
}

/** Débuts de saison dans l'hémisphère nord, au jour près. */
const STARTS: [Season, number, number][] = [['printemps', 2, 20], ['ete', 5, 21], ['automne', 8, 23], ['hiver', 11, 21]]

export function seasonOf(now: Date): Season {
  let current: Season = 'hiver'
  for (const [s, m, d] of STARTS) if (daysBetween(new Date(now.getFullYear(), m, d), now) >= 0) current = s
  return current
}

export function nextSeason(now: Date): { season: Season; days: number } {
  for (const y of [now.getFullYear(), now.getFullYear() + 1])
    for (const [season, m, d] of STARTS) {
      const days = daysBetween(now, new Date(y, m, d))
      if (days > 0) return { season, days }
    }
  throw new Error('saison introuvable')
}

export function weekOf(now: Date) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))
}

export const greeting = (now: Date) => {
  const h = now.getHours()
  return h < 5 || h >= 18 ? 'Bonsoir' : 'Bonjour'
}

/** Clé locale AAAA-MM-JJ. */
export const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
/** Lundi = 0, dimanche = 6. */
export const weekday = (d: Date) => (d.getDay() + 6) % 7

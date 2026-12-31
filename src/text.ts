import type { Frequency, Resolution } from './logic.ts'

export const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', o)
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`

const SHORT = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim']
export function rhythm(f: Frequency) {
  if (f.kind === 'semaine') return `${f.times} fois par semaine`
  if (f.days.length === 7) return 'Tous les jours'
  if (f.days.join() === '0,1,2,3,4') return 'Du lundi au vendredi'
  if (f.days.join() === '5,6') return 'Le week-end'
  return cap(f.days.map(d => SHORT[d]).join(', '))
}
export const streakText = (r: Resolution, n: number) =>
  !n ? '' : r.freq.kind === 'semaine' ? (n > 1 ? `${n} semaines d’affilée` : '1 semaine réussie') : n > 1 ? `${n} fois d’affilée` : 'c’est parti'

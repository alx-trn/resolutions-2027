import { useState, type FormEvent } from 'react'
import { DOMAINS } from '../catalogue'
import type { Frequency, Resolution } from '../logic'
import { Badge } from './Badge'
import { Segmented } from './Segmented'

export type Draft = Omit<Resolution, 'id' | 'since' | 'order'> & { id?: string }
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

/** À monter avec une clé différente pour chaque brouillon. */
export function Editor({ draft, onSave }: { draft: Draft; onSave: (d: Draft) => void }) {
  const [d, setD] = useState(draft), [error, setError] = useState('')
  const [days, setDays] = useState(draft.freq.kind === 'jours' ? draft.freq.days : [0, 1, 2, 3, 4, 5, 6])
  const [times, setTimes] = useState(draft.freq.kind === 'semaine' ? draft.freq.times : 3)
  const kind = d.freq.kind
  const freq = (k: Frequency['kind'], ds = days, n = times): Frequency => k === 'jours' ? { kind: k, days: ds } : { kind: k, times: n }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!d.name.trim()) return setError('Donne un nom à ta résolution.')
    if (kind === 'jours' && !days.length) return setError('Choisis au moins un jour.')
    onSave({ ...d, name: d.name.trim(), why: d.why.trim(), mini: d.mini.trim(), freq: freq(kind) })
  }
  return (
    <form className="editor" onSubmit={submit} noValidate>
      <div className="name-row"><Badge icon={d.icon} domain={d.domain} />
        <label htmlFor="nom">Ce que je vais faire<input id="nom" value={d.name} maxLength={60} placeholder="Par exemple : lire 20 pages" onChange={e => { setD({ ...d, name: e.target.value }); setError('') }} /></label></div>
      <fieldset><legend>À quel rythme</legend>
        <Segmented label="Type de rythme" options={[{ id: 'jours', name: 'Jours précis' }, { id: 'semaine', name: 'Fois par semaine' }]} value={kind} onChange={k => { setD({ ...d, freq: freq(k) }); setError('') }} />
        {kind === 'jours'
          ? <div className="picks">{DAYS.map((n, i) => <label key={n} className={days.includes(i) ? 'on' : ''}><input type="checkbox" checked={days.includes(i)} aria-label={n} onChange={() => { setDays(days.includes(i) ? days.filter(x => x !== i) : [...days, i].sort()); setError('') }} /><span>{n[0]}</span></label>)}</div>
          : <div className="picks" role="radiogroup" aria-label="Nombre de fois par semaine">{[1, 2, 3, 4, 5, 6, 7].map(n => <label key={n} className={n === times ? 'on' : ''}><input type="radio" name="fois" checked={n === times} onChange={() => setTimes(n)} /><span>{n}</span></label>)}</div>}
      </fieldset>
      <label htmlFor="mini">Ma version mini, pour les jours sans énergie<input id="mini" value={d.mini} maxLength={80} placeholder="Par exemple : lire une page" onChange={e => setD({ ...d, mini: e.target.value })} /></label>
      <label htmlFor="pourquoi">Pourquoi c’est important pour moi<textarea id="pourquoi" rows={2} value={d.why} maxLength={200} onChange={e => setD({ ...d, why: e.target.value })} /></label>
      {d.domain === 'perso' || draft.domain === 'perso'
        ? <label htmlFor="domaine">Domaine<select id="domaine" value={d.domain} onChange={e => setD({ ...d, domain: e.target.value })}>{Object.entries(DOMAINS).map(([id, x]) => <option key={id} value={id}>{x.name}</option>)}</select></label> : null}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn">{d.id ? 'Enregistrer' : 'Ajouter à mes résolutions'}</button>
    </form>
  )
}

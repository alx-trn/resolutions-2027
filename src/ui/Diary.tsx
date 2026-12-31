import { useEffect, useRef, useState } from 'react'
import type { Mood } from '../logic'
import { MOODS } from '../moods'
import { setDiary, useData } from '../store'

/** Humeur et quelques mots. À monter avec une clé différente pour chaque jour. */
export function Diary({ day, title }: { day: string; title: string }) {
  const log = useData().days[day], [draft, setDraft] = useState<string | null>(null)
  const note = draft ?? log?.note ?? '', latest = useRef({ draft, mood: log?.mood })
  latest.current = { draft, mood: log?.mood }
  const flush = () => {
    const { draft, mood } = latest.current
    if (draft !== null) { setDiary(day, mood, draft); latest.current.draft = null; setDraft(null) }
  }
  // Enregistre après une pause, en quittant le champ, ou en changeant de page.
  useEffect(() => { if (draft === null) return; const t = setTimeout(flush, 900); return () => clearTimeout(t) })
  useEffect(() => {
    addEventListener('pagehide', flush)
    return () => { removeEventListener('pagehide', flush); flush() }
  }, [])
  const pick = (m: Mood) => { setDiary(day, log?.mood === m ? undefined : m, note); latest.current.draft = null; setDraft(null) }
  return (
    <>
      <h2>{title}</h2>
      <div className="moods" role="group" aria-label="Humeur">{MOODS.map(({ id, name, color, Icon }) => (
        <button key={id} aria-pressed={log?.mood === id} onClick={() => pick(id)}><span style={log?.mood === id ? { background: color, color: id === 1 || id === 5 ? '#fff' : '#14202b' } : undefined}><Icon aria-hidden="true" /></span>{name}</button>))}</div>
      {(log?.mood || note) && <label className="note" htmlFor={`note-${day}`}><span className="sr">Quelques mots sur ta journée</span>
        <textarea id={`note-${day}`} rows={2} maxLength={500} placeholder="Quelques mots sur ta journée, si tu veux" value={note} onChange={e => setDraft(e.target.value)} onBlur={flush} /></label>}
    </>
  )
}

import { Check, Ticket } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { YEAR, daysBetween, keyOf } from '../dates'
import { listed, mark, planOf, progressOf, rateOf, totalsOf } from '../logic'
import { MOODS } from '../moods'
import { setMark, useData } from '../store'
import { cap, fmt } from '../text'
import { useMobile } from '../theme'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { Counter } from '../ui/Counter'
import { Diary } from '../ui/Diary'
import { Segmented } from '../ui/Segmented'
import { Sheet } from '../ui/Sheet'
import type { PageProps } from './types'

type View = 'actions' | 'humeur'
const LONG = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
const MONTH = fmt({ month: 'long' })
const step = (ratio: number) => ratio >= 1 ? 4 : ratio > .66 ? 3 : ratio > .33 ? 2 : ratio > 0 ? 1 : 0

export function Review({ now }: PageProps) {
  const data = useData(), mine = listed(data), totals = totalsOf(data)
  const [view, setView] = useState<View>('actions'), [picked, setPicked] = useState(now), [open, setOpen] = useState(false)
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const plan = planOf(data, picked), actions = [...plan.planned, ...plan.free]
  const rates = mine.map(r => ({ r, ...rateOf(data, r, now) })).sort((a, b) => b.ratio - a.ratio)
  const before = daysBetween(now, new Date(YEAR, 0, 1)) > 0

  // Sur téléphone, les mois défilent un par un et s'ouvrent sur le mois en cours.
  const mobile = useMobile(), months = useRef<HTMLDivElement>(null), [month, setMonth] = useState(now.getFullYear() === YEAR ? now.getMonth() : 0)
  const goTo = (m: number, smooth: boolean) => { const el = months.current; if (el) el.scrollTo({ left: m * (el.scrollWidth / 12), behavior: smooth && !('calme' in document.documentElement.dataset) ? 'smooth' : 'instant' }) }
  useLayoutEffect(() => { if (mobile) goTo(month, false) }, [mobile])

  const describe = (d: Date) => {
    const p = progressOf(data, d), mood = MOODS.find(m => m.id === data.days[keyOf(d)]?.mood)
    return `${cap(LONG.format(d))} : ${view === 'humeur' ? mood?.name ?? 'pas d’humeur notée' : p.total ? `${p.done} sur ${p.total}` : 'rien de prévu'}`
  }
  const hover = (e: PointerEvent<HTMLElement>) => {
    const b = e.pointerType === 'mouse' && (e.target as HTMLElement).closest('button')
    if (!b) return setTip(null)
    const r = b.getBoundingClientRect()
    setTip({ x: Math.min(Math.max(r.left + r.width / 2, 120), innerWidth - 120), y: r.top, text: b.getAttribute('aria-label')! })
  }
  return (
    <>
      <div className="page-head"><div><h1 className="page-title">Mon année en 365 cases</h1><p className="lead">{before ? 'La première case s’ouvre le 1er janvier.' : 'Touche un jour pour le relire ou le corriger.'}</p></div>
        <Segmented label="Couleur des cases" options={[{ id: 'actions', name: 'Actions' }, { id: 'humeur', name: 'Humeur' }]} value={view} onChange={setView} /></div>

      <dl className="totals">{([['Actions faites', totals.done], ['Jours actifs', totals.active], ['Journées complètes', totals.full], ['Jokers utilisés', totals.jokers]] as const).map(([n, v]) => <Card key={n}><dt>{n}</dt><dd><Counter value={v} /></dd></Card>)}</dl>

      <div className="legend">{view === 'humeur'
        ? MOODS.map(m => <span key={m.id}><i style={{ background: m.color }} />{m.name}</span>)
        : <><span>Rien</span>{[0, 1, 2, 3, 4].map(s => <i key={s} className={`s${s}`} />)}<span>Journée complète</span></>}</div>

      <div className="month-nav" role="group" aria-label="Aller au mois">{Array.from({ length: 12 }, (_, m) => <button key={m} aria-label={MONTH.format(new Date(YEAR, m, 1))} aria-current={m === month ? 'true' : undefined} onClick={() => goTo(m, true)}>{MONTH.format(new Date(YEAR, m, 1))[0].toUpperCase()}</button>)}</div>
      <div className="months" ref={months} onScroll={e => { const t = e.currentTarget; if (mobile) setMonth(Math.max(0, Math.min(11, Math.round(t.scrollLeft / (t.scrollWidth / 12))))) }} onPointerOver={hover} onPointerLeave={() => setTip(null)}>{Array.from({ length: 12 }, (_, m) => {
        const n = new Date(YEAR, m + 1, 0).getDate(), first = (new Date(YEAR, m, 1).getDay() + 6) % 7
        return (
          <Card key={m}><h2>{cap(MONTH.format(new Date(YEAR, m, 1)))}</h2>
            <div className="days">{Array.from({ length: n }, (_, i) => {
              const d = new Date(YEAR, m, i + 1), diff = daysBetween(now, d), at = i ? undefined : { gridColumnStart: first + 1 }
              if (diff > 0) return <i key={i} style={at}><span>{i + 1}</span></i>
              const mood = view === 'humeur' && MOODS.find(x => x.id === data.days[keyOf(d)]?.mood)
              return <button key={i} aria-label={describe(d)} className={`${view === 'actions' ? `s${step(progressOf(data, d).ratio)}` : ''}${diff === 0 ? ' now' : ''}`} style={{ ...at, ...(mood && { background: mood.color, color: mood.id === 1 || mood.id === 5 ? '#fff' : '#14202b' }) }} onClick={() => { setTip(null); setPicked(d); setOpen(true) }}><span>{i + 1}</span></button>
            })}</div>
          </Card>)
      })}</div>
      {tip && <div className="tip" style={{ left: tip.x, top: tip.y }} aria-hidden="true">{tip.text}</div>}

      {rates.length > 0 && <Card className="rates"><h2>Réussite par résolution</h2><p>Les jokers et le jour en cours ne comptent pas contre toi.</p>
        <ul>{rates.map(({ r, done, due, ratio }) => <li key={r.id}><Badge icon={r.icon} domain={r.domain} /><div><span><strong>{r.name}</strong><b>{due ? `${Math.round(ratio * 100)} %` : 'À venir'}</b></span><div className="bar"><i style={{ transform: `scaleX(${ratio})` }} /></div><small>{due ? `${done} sur ${due}` : 'Pas encore de jour prévu'}</small></div></li>)}</ul></Card>}

      <Sheet open={open} title={cap(LONG.format(picked))} onClose={() => setOpen(false)}>
        {actions.length ? <ul className="recap">{actions.map(r => { const m = mark(data, picked, r.id); return (
          <li key={r.id}><button role="checkbox" aria-checked={m === 'fait'} onClick={() => setMark(picked, r.id, m === 'fait' ? undefined : 'fait')}><Badge icon={r.icon} domain={r.domain} /><span>{r.name}{m === 'joker' && <small>Joker utilisé</small>}</span><i className={m ?? ''}>{m === 'fait' ? <Check /> : m === 'joker' ? <Ticket /> : null}</i></button></li>) })}</ul>
          : <p>Aucune résolution prévue ce jour-là.</p>}
        <div><Diary key={keyOf(picked)} day={keyOf(picked)} title="Ton humeur" /></div>
      </Sheet>
    </>
  )
}

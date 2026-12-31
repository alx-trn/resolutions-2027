import { ArrowRight, Check, ChevronDown, Cloud, Droplet, Ticket } from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { YEAR, daysBetween, greeting, keyOf, nextSeason, seasonOf, weekOf, yearProgress } from '../dates'
import { DROPS, doneInWeek, dropsOf, jokersLeft, levelOf, mark, planOf, progressOf, streakOf, type Data, type Resolution } from '../logic'
import { Scene } from '../scene/Scene'
import { setMark, useData } from '../store'
import { CAN_SYNC, useSync } from '../sync'
import { cap, fmt, plural, streakText } from '../text'
import { SEASON_NAMES } from '../theme'
import { Badge } from '../ui/Badge'
import { Diary } from '../ui/Diary'
import { Card } from '../ui/Card'
import { Counter } from '../ui/Counter'
import { useToast } from '../ui/Toast'
import type { PageProps } from './types'

const SOFT = { type: 'spring', duration: .4, bounce: 0 } as const

function Ring({ ratio, children }: { ratio: number; children: ReactNode }) {
  const calm = useReducedMotion(), L = 2 * Math.PI * 52 * .78
  return (
    <div className="ring">
      <svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(129.6 60 60)" fill="none" strokeWidth="10" strokeLinecap="round">
        <circle cx="60" cy="60" r="52" stroke="var(--track)" strokeDasharray={`${L} 999`} />
        <motion.circle cx="60" cy="60" r="52" stroke="var(--sun)" initial={calm ? false : { strokeDasharray: '0.01 999' }} animate={{ strokeDasharray: `${Math.max(.01, L * ratio)} 999` }} transition={{ type: 'spring', duration: 1.1, bounce: 0 }} />
      </g></svg>
      <div>{children}</div>
    </div>
  )
}

/** Petites feuilles qui s'envolent quand la journée est complète. */
function Burst() {
  if (useReducedMotion()) return null
  return <div className="burst" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2, r = 80 + (i % 3) * 34
    return <motion.i key={i} style={{ background: ['var(--sun)', 'var(--main)', '#5fae72'][i % 3] }} initial={{ x: 0, y: 0, scale: .4, opacity: 1 }} animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r + 30, rotate: 200 + i * 40, scale: 1, opacity: 0 }} transition={{ duration: 1.1, ease: [.1, .7, .3, 1] }} />
  })}</div>
}

function Action({ r, data, date, now, onFull }: { r: Resolution; data: Data; date: Date; now: Date; onFull: () => void }) {
  const [open, setOpen] = useState(false), [gain, setGain] = useState(0), toast = useToast()
  const m = mark(data, date, r.id), left = jokersLeft(data, r, date), streak = streakText(r, streakOf(data, r, now))
  const toggle = () => {
    const was = progressOf(data, date).full
    const log = setMark(date, r.id, m === 'fait' ? undefined : 'fait')
    if (m === 'fait') return setGain(0)
    setGain(g => g + 1)
    if (log.plein && !was) onFull()
  }
  const joker = () => {
    if (m === 'joker') return void setMark(date, r.id, undefined)
    setMark(date, r.id, 'joker'); setOpen(false)
    toast('Joker utilisé, ta série est protégée.', () => setMark(date, r.id, m))
  }
  const facts = [r.freq.kind === 'semaine' ? `${doneInWeek(data, r, date)} sur ${r.freq.times} cette semaine` : '', streak].filter(Boolean).join(', ')
  const status = m === 'joker' ? 'Joker utilisé' : facts ? cap(facts) : r.mini ? `Mini : ${r.mini}` : ''
  return (
    <motion.li layout="position" className={`action ${m ?? ''}`} transition={SOFT}>
      <div className="action-row">
        <button className="check" role="checkbox" aria-checked={m === 'fait'} aria-label={r.name} onClick={toggle}>
          <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" /><motion.path d="M9.5 16.5L14 21L22.5 11.5" initial={false} animate={{ pathLength: m === 'fait' ? 1 : 0, opacity: m === 'fait' ? 1 : 0 }} transition={{ type: 'spring', duration: .35, bounce: 0 }} /></svg>
          {gain > 0 && m === 'fait' && <motion.b key={gain} aria-hidden="true" initial={{ y: 0, opacity: 1 }} animate={{ y: -34, opacity: 0 }} transition={{ duration: .9, ease: 'easeOut' }}>+{DROPS.action}</motion.b>}
        </button>
        <button className="action-main" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Badge icon={r.icon} domain={r.domain} />
          <span><strong>{r.name}</strong>{status && <small>{status}</small>}</span>
          <motion.i animate={{ rotate: open ? 180 : 0 }} transition={SOFT}><ChevronDown /></motion.i>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && <motion.div className="fold" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SOFT}>
          <div className="details">
            {r.why && <p>{r.why}</p>}
            {r.mini && <p><strong>Version mini :</strong> {r.mini}. Elle compte autant.</p>}
            {m !== 'fait' && <button className="btn soft" disabled={!left && m !== 'joker'} onClick={joker}><Ticket />{m === 'joker' ? 'Reprendre mon joker' : left ? `Utiliser un joker (${left} ce mois-ci)` : 'Plus de joker ce mois-ci'}</button>}
          </div>
        </motion.div>}
      </AnimatePresence>
    </motion.li>
  )
}

const SEASON_HINT = {
  hiver: 'La saison pour poser des bases simples : une seule habitude bien installée vaut mieux que cinq commencées.',
  printemps: 'La saison pour relancer ce qui a ralenti, et sortir une habitude dehors.',
  ete: 'La saison où le rythme change : garde une version courte de chaque habitude pour les vacances.',
  automne: 'La saison de la reprise : c’est le bon moment pour ajuster tes objectifs avant la fin de l’année.',
}

export function Today({ now, look, still, showCatalogue, openLook, openAccount }: PageProps) {
  const data = useData(), sync = useSync()
  const [picked, setPicked] = useState<string | null>(null), [more, setMore] = useState(false), [burst, setBurst] = useState(0)
  const week = weekOf(now), date = week.find(d => keyOf(d) === picked && daysBetween(d, now) >= 0) ?? now
  const isToday = daysBetween(date, now) === 0
  const y = yearProgress(now), season = seasonOf(now), next = nextSeason(now)
  const { planned, free } = planOf(data, date), p = progressOf(data, date), started = Object.keys(data.resolutions).length > 0
  const drops = dropsOf(data), level = levelOf(drops)
  // Ce qui est fait descend en bas de la liste.
  const sort = (rs: Resolution[]) => [...rs].sort((a, b) => Number(!!mark(data, date, a.id)) - Number(!!mark(data, date, b.id)))
  const title = y.phase === 'avant' ? (y.until === 1 ? `${YEAR} commence demain` : `${YEAR} commence dans ${y.until} jours`) : y.phase === 'pendant' ? `Jour ${y.day} de ${YEAR}` : `${YEAR} est terminée, bravo`
  const mood = !p.total ? (free.length ? 'Rien d’imposé, avance à ton rythme.' : 'Rien de prévu, profite de ta journée.') : p.full ? 'Tout est fait. Tu peux être content de toi.' : p.done ? 'Bien parti, continue à ton rythme.' : 'Commence par la plus facile.'

  const row = (r: Resolution) => <Action key={r.id + keyOf(date)} r={r} data={data} date={date} now={now} onFull={() => setBurst(b => b + 1)} />
  return (
    <>
      <section className={`hero${started ? ' short' : ''}`}>
        <Scene look={look} still={still} />
        <div className="hero-text">
          <p>{greeting(now)}, on est {fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(now)}</p>
          <h1>{title}</h1>
          {started ? <p>{y.phase === 'avant' ? 'Tu peux déjà t’échauffer aujourd’hui.' : y.phase === 'pendant' ? `Encore ${plural(y.left, 'jour')} pour avancer.` : 'Relis ton année dans le bilan.'}</p>
            : <button className="btn" onClick={showCatalogue}>Choisir mes résolutions<ArrowRight /></button>}
        </div>
      </section>
      <div className={`grid${started ? ' started' : ''}`}>
        {started && <Card className="actions">
          <h2>{isToday ? 'À faire aujourd’hui' : cap(fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(date))}</h2>
          <LayoutGroup>
            {planned.length > 0 && <ul>{sort(planned).map(row)}</ul>}
            {free.length > 0 && <><h3>Quand tu veux cette semaine</h3><ul>{sort(free).map(row)}</ul></>}
          </LayoutGroup>
          {!planned.length && !free.length && <p className="none">{isToday ? 'Rien de prévu aujourd’hui. Le repos compte aussi.' : 'Aucune résolution prévue ce jour-là.'}</p>}
        </Card>}
        {started && <Card className="year">
          <Ring ratio={p.ratio}><strong><Counter value={p.done} /></strong><span>{p.total ? `sur ${p.total}` : 'fait'}</span></Ring>
          <div><h2>{p.full ? 'Journée complète' : isToday ? 'Ta journée' : 'Cette journée'}</h2><p>{mood}</p></div>
          {burst > 0 && <Burst key={burst} />}
        </Card>}
        {started && <Card className="level">
          <div className="level-head"><span className="drop"><Droplet /></span><span><h2>Niveau {level.level}, {level.name}</h2><p><Counter value={drops} /> gouttes récoltées</p></span></div>
          <div className="bar" role="progressbar" aria-label="Progression vers le niveau suivant" aria-valuenow={Math.round(level.ratio * 100)}><motion.i initial={false} animate={{ scaleX: level.ratio }} transition={{ type: 'spring', duration: .8, bounce: 0 }} /></div>
          <small>Encore {plural(level.left, 'goutte')} avant le niveau {level.level + 1}. Une action en donne {DROPS.action}, une journée complète {DROPS.day} de plus.</small>
        </Card>}
        {started && <Card className="diary"><Diary key={keyOf(date)} day={keyOf(date)} title={isToday ? 'Comment tu te sens ?' : 'Ton humeur ce jour-là'} /></Card>}
        {!started && <Card className="year">
          <Ring ratio={y.ratio}><strong><Counter value={y.phase === 'avant' ? y.until : y.day} /></strong><span>{y.phase === 'avant' ? (y.until > 1 ? 'jours avant' : 'jour avant') : 'sur 365'}</span></Ring>
          <div><h2>Ton année</h2><p>Deux ou trois résolutions suffisent pour bien commencer.</p></div>
        </Card>}
        <Card className="week">
          <h2>Cette semaine</h2>
          <ol>{week.map(d => {
            const diff = daysBetween(now, d), q = progressOf(data, d), on = keyOf(d) === keyOf(date)
            return <li key={+d} className={on ? 'now' : diff < 0 ? 'past' : ''}><span>{cap(fmt({ weekday: 'short' }).format(d).replace('.', ''))}</span>
              <button disabled={diff > 0 || !started} aria-pressed={on} aria-label={`${fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(d)}${q.total ? `, ${q.done} sur ${q.total}` : ''}`} onClick={() => setPicked(diff === 0 ? null : keyOf(d))}
                style={{ '--p': diff > 0 ? 0 : q.ratio } as React.CSSProperties}><b>{q.full && diff <= 0 ? <Check /> : d.getDate()}</b></button></li>
          })}</ol>
        </Card>
        <Card className="season">
          <button className="expand" aria-expanded={more} onClick={() => setMore(!more)}>
            <span><h2>{SEASON_NAMES[season]}</h2><p>{SEASON_NAMES[next.season]} dans {plural(next.days, 'jour')}</p></span>
            <motion.i animate={{ rotate: more ? 180 : 0 }} transition={SOFT}><ChevronDown /></motion.i>
          </button>
          <AnimatePresence initial={false}>
            {more && <motion.div className="fold" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SOFT}>
              <p>{SEASON_HINT[season]}</p><button className="btn soft" onClick={openLook}>Changer d’ambiance</button>
            </motion.div>}
          </AnimatePresence>
        </Card>
        {CAN_SYNC && sync.status === 'deconnecte' && <Card className="season"><button className="expand" onClick={openAccount}><span className="drop"><Cloud /></span><span><h2>Tes autres appareils</h2><p>Synchroniser avec un compte</p></span><i><ArrowRight /></i></button></Card>}
      </div>
    </>
  )
}

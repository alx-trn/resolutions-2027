import { ArrowRight, Check, Droplet, Ticket } from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useReducedMotionConfig, useTransform, type PanInfo } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
import { YEAR, daysBetween, greeting, keyOf, nextSeason, seasonOf, weekOf, yearProgress } from '../dates'
import { DROPS, doneInWeek, dropsOf, jokersLeft, levelOf, mark, planOf, progressOf, streakOf, type Data, type Resolution } from '../logic'
import { Scene } from '../scene/Scene'
import { setMark, useData } from '../store'
import { cap, fmt, plural, streakText } from '../text'
import { SEASON_NAMES, useMobile } from '../theme'
import { Badge } from '../ui/Badge'
import { Diary } from '../ui/Diary'
import { Card } from '../ui/Card'
import { Counter } from '../ui/Counter'
import { Morph } from '../ui/Morph'
import { Slide } from '../ui/Slide'
import { useToast } from '../ui/Toast'
import type { PageProps } from './types'

const SOFT = { type: 'spring', duration: .4, bounce: 0 } as const

function Ring({ ratio, children }: { ratio: number; children: ReactNode }) {
  const calm = useReducedMotionConfig(), L = 2 * Math.PI * 52 * .78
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
  if (useReducedMotionConfig()) return null
  return <div className="burst" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2, r = 80 + (i % 3) * 34
    return <motion.i key={i} style={{ background: ['var(--sun)', 'var(--main)', '#5fae72'][i % 3] }} initial={{ x: 0, y: 0, scale: .4, opacity: 1 }} animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r + 30, rotate: 200 + i * 40, scale: 1, opacity: 0 }} transition={{ duration: 1.1, ease: [.1, .7, .3, 1] }} />
  })}</div>
}

const SWIPE = 96, SWIPE_KEY = 'resolutions-2027:geste-appris'
const learnSwipe = () => { try { localStorage.setItem(SWIPE_KEY, '1') } catch { /* stockage indisponible */ } }
const swipeKnown = () => { try { return !!localStorage.getItem(SWIPE_KEY) } catch { return true } }

function Action({ r, data, date, now, onFull, mobile }: { r: Resolution; data: Data; date: Date; now: Date; onFull: () => void; mobile: boolean }) {
  const [open, setOpen] = useState(false), [gain, setGain] = useState(0), toast = useToast()
  const m = mark(data, date, r.id), left = jokersLeft(data, r, date), streak = streakText(r, streakOf(data, r, now))
  const toggle = () => {
    const was = progressOf(data, date).full
    const log = setMark(date, r.id, m === 'fait' ? undefined : 'fait')
    if (m === 'fait') return setGain(0)
    setGain(g => g + 1); navigator.vibrate?.(12)
    if (log.plein && !was) onFull()
  }
  const joker = () => {
    if (m === 'joker') return void setMark(date, r.id, undefined)
    setMark(date, r.id, 'joker'); setOpen(false)
    toast('Joker utilisé, ta série est protégée.', () => setMark(date, r.id, m))
  }
  // Sur téléphone : glisser à droite coche, glisser à gauche pose un joker.
  const x = useMotionValue(0), done = useTransform(x, [12, SWIPE], [0, 1]), skip = useTransform(x, [-SWIPE, -12], [1, 0]), dragged = useRef(false)
  const canSkip = m !== 'fait' && (left > 0 || m === 'joker')
  const release = (_: unknown, i: PanInfo) => {
    if (x.get() > SWIPE * .8 || (i.velocity.x > 500 && x.get() > 24)) { learnSwipe(); toggle() }
    else if (canSkip && (x.get() < -SWIPE * .8 || (i.velocity.x < -500 && x.get() < -24))) { learnSwipe(); joker() }
    setTimeout(() => { dragged.current = false })
  }
  const facts = [r.freq.kind === 'semaine' ? `${doneInWeek(data, r, date)} sur ${r.freq.times} cette semaine` : '', streak].filter(Boolean).join(', ')
  const status = m === 'joker' ? 'Joker utilisé' : facts ? cap(facts) : r.mini ? `Mini : ${r.mini}` : ''
  return (
    <motion.li layout="position" className={`action ${m ?? ''}`} transition={SOFT}>
      {mobile && <div className="swipe" aria-hidden="true"><motion.span style={{ opacity: done }}><Check />{m === 'fait' ? 'Décocher' : 'Fait'}</motion.span>{canSkip && <motion.span style={{ opacity: skip }}>{m === 'joker' ? 'Reprendre' : 'Joker'}<Ticket /></motion.span>}</div>}
      <motion.div className="action-row" style={{ x }} drag={mobile ? 'x' : false} dragDirectionLock dragSnapToOrigin dragConstraints={{ left: canSkip ? -SWIPE : 0, right: SWIPE }} dragElastic={{ left: canSkip ? .25 : .06, right: .25 }}
        onDragStart={() => { dragged.current = true }} onDragEnd={release} onClickCapture={e => { if (dragged.current) { e.stopPropagation(); e.preventDefault() } }}>
        <button className="check" role="checkbox" aria-checked={m === 'fait'} aria-label={r.name} onClick={toggle}>
          <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" /><motion.path d="M9.5 16.5L14 21L22.5 11.5" initial={false} animate={{ pathLength: m === 'fait' ? 1 : 0, opacity: m === 'fait' ? 1 : 0 }} transition={{ type: 'spring', duration: .35, bounce: 0 }} /></svg>
          {gain > 0 && m === 'fait' && <motion.b key={gain} aria-hidden="true" initial={{ y: 0, opacity: 1 }} animate={{ y: -34, opacity: 0 }} transition={{ duration: .9, ease: 'easeOut' }}>+{DROPS.action}</motion.b>}
        </button>
        <button className="action-main" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Badge icon={r.icon} domain={r.domain} />
          <span><strong>{r.name}</strong>{status && <small>{status}</small>}</span>
          <i><Morph shape={open ? 'haut' : 'bas'} /></i>
        </button>
      </motion.div>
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

export function Today({ now, look, still, showCatalogue, openLook }: PageProps) {
  const data = useData(), mobile = useMobile()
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

  const row = (r: Resolution) => <Action key={r.id + keyOf(date)} mobile={mobile} r={r} data={data} date={date} now={now} onFull={() => setBurst(b => b + 1)} />
  const strip = <Card className="week">
      <h2>Cette semaine</h2>
      <ol>{week.map(d => {
        const diff = daysBetween(now, d), q = progressOf(data, d), on = keyOf(d) === keyOf(date)
        return <li key={+d} className={on ? 'now' : diff < 0 ? 'past' : ''}><span>{cap(fmt({ weekday: 'short' }).format(d).replace('.', ''))}</span>
          <button disabled={diff > 0 || !started} aria-pressed={on} aria-label={`${fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(d)}${q.total ? `, ${q.done} sur ${q.total}` : ''}`} onClick={() => setPicked(diff === 0 ? null : keyOf(d))}
            style={{ '--p': diff > 0 ? 0 : q.ratio } as React.CSSProperties}><b>{q.full && diff <= 0 ? <Check /> : d.getDate()}</b></button></li>
      })}</ol>
    </Card>
  const actions = started && <Card className="actions"><Slide id={keyOf(date)} index={+keyOf(date).replaceAll('-', '')}>
          <h2>{isToday ? 'À faire aujourd’hui' : cap(fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(date))}</h2>
          <LayoutGroup>
            {planned.length > 0 && <ul>{sort(planned).map(row)}</ul>}
            {free.length > 0 && <><h3>Quand tu veux cette semaine</h3><ul>{sort(free).map(row)}</ul></>}
          </LayoutGroup>
          {!planned.length && !free.length && <p className="none">{isToday ? 'Rien de prévu aujourd’hui. Le repos compte aussi.' : 'Aucune résolution prévue ce jour-là.'}</p>}
          {mobile && !swipeKnown() && planned.length > 0 && <p className="hint">Glisse une action à droite pour la cocher, à gauche pour utiliser un joker.</p>}
        </Slide></Card>
  const diary = started && <Card className="diary"><Diary key={keyOf(date)} day={keyOf(date)} title={isToday ? 'Comment tu te sens ?' : 'Ton humeur ce jour-là'} /></Card>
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
      {mobile && started && <div className="day">
        {strip}
        <Card className="today">
          <Ring ratio={p.ratio}><strong><Counter value={p.done} /></strong><span>{p.total ? `sur ${p.total}` : 'fait'}</span></Ring>
          <div><h2>{p.full ? 'Journée complète' : isToday ? 'Ta journée' : 'Cette journée'}</h2><p>{mood}</p></div>
          <div className="today-level"><span>Niveau {level.level}, {level.name}</span><span><Counter value={drops} /> gouttes, encore {level.left}</span>
            <div className="bar" role="progressbar" aria-label="Progression vers le niveau suivant" aria-valuenow={Math.round(level.ratio * 100)}><motion.i initial={false} animate={{ scaleX: level.ratio }} transition={{ type: 'spring', duration: .8, bounce: 0 }} /></div></div>
          {burst > 0 && <Burst key={burst} />}
        </Card>
        {actions}
        {diary}
      </div>}
      {!(mobile && started) && <div className={`grid${started ? ' started' : ''}`}>
        {actions}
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
        {diary}
        {!started && <Card className="year">
          <Ring ratio={y.ratio}><strong><Counter value={y.phase === 'avant' ? y.until : y.day} /></strong><span>{y.phase === 'avant' ? (y.until > 1 ? 'jours avant' : 'jour avant') : 'sur 365'}</span></Ring>
          <div><h2>Ton année</h2><p>Deux ou trois résolutions suffisent pour bien commencer.</p></div>
        </Card>}
        {strip}
        <Card className="season">
          <button className="expand" aria-expanded={more} onClick={() => setMore(!more)}>
            <span><h2>{SEASON_NAMES[season]}</h2><p>{SEASON_NAMES[next.season]} dans {plural(next.days, 'jour')}</p></span>
            <i><Morph shape={more ? 'haut' : 'bas'} /></i>
          </button>
          <AnimatePresence initial={false}>
            {more && <motion.div className="fold" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SOFT}>
              <p>{SEASON_HINT[season]}</p><button className="btn soft" onClick={openLook}>Changer d’ambiance</button>
            </motion.div>}
          </AnimatePresence>
        </Card>
      </div>}
    </>
  )
}

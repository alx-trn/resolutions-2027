import { ArrowRight, ChevronDown } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { YEAR, daysBetween, greeting, nextSeason, seasonOf, weekOf, yearProgress } from '../dates'
import { Scene } from '../scene/Scene'
import { SEASON_NAMES, type Look } from '../theme'
import { Card } from '../ui/Card'
import { Counter } from '../ui/Counter'

export interface PageProps { now: Date; look: Look; still: boolean; go: (tab: 'resolutions') => void; openLook: () => void }
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', o)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`

function Ring({ ratio, children }: { ratio: number; children: React.ReactNode }) {
  const calm = useReducedMotion(), L = 2 * Math.PI * 52 * .78
  return (
    <div className="ring">
      <svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(129.6 60 60)" fill="none" strokeWidth="10" strokeLinecap="round">
        <circle cx="60" cy="60" r="52" stroke="var(--track)" strokeDasharray={`${L} 999`} />
        <motion.circle cx="60" cy="60" r="52" stroke="var(--sun)" initial={calm ? false : { strokeDasharray: '0.01 999' }} animate={{ strokeDasharray: `${Math.max(.01, L * ratio)} 999` }} transition={{ type: 'spring', duration: 1.2, bounce: 0 }} />
      </g></svg>
      <div>{children}</div>
    </div>
  )
}

const SEASON_HINT = {
  hiver: 'La saison pour poser des bases simples : une seule habitude bien installée vaut mieux que cinq commencées.',
  printemps: 'La saison pour relancer ce qui a ralenti, et sortir une habitude dehors.',
  ete: 'La saison où le rythme change : garde une version courte de chaque habitude pour les vacances.',
  automne: 'La saison de la reprise : c’est le bon moment pour ajuster tes objectifs avant la fin de l’année.',
}

export function Today({ now, look, still, go, openLook }: PageProps) {
  const [more, setMore] = useState(false)
  const y = yearProgress(now), season = seasonOf(now), next = nextSeason(now)
  const title = y.phase === 'avant' ? (y.until === 1 ? `${YEAR} commence demain` : `${YEAR} commence dans ${y.until} jours`) : y.phase === 'pendant' ? `Jour ${y.day} de ${YEAR}` : `${YEAR} est terminée, bravo`
  return (
    <>
      <section className="hero">
        <Scene look={look} still={still} />
        <div className="hero-text">
          <p>{greeting(now)}, on est {fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(now)}</p>
          <h1>{title}</h1>
          <button className="btn" onClick={() => go('resolutions')}>Préparer mes résolutions<ArrowRight /></button>
        </div>
      </section>
      <div className="grid">
        <Card className="year">
          <Ring ratio={y.ratio}>
            <strong><Counter value={y.phase === 'avant' ? y.until : y.day} /></strong>
            <span>{y.phase === 'avant' ? (y.until > 1 ? 'jours avant' : 'jour avant') : 'sur 365'}</span>
          </Ring>
          <div><h2>Ton année</h2><p>{y.phase === 'avant' ? 'Le compteur démarre le 1er janvier. Ce soir, il suffit de choisir par quoi commencer.' : y.phase === 'pendant' ? `Il reste ${plural(y.left, 'jour')} pour avancer, un petit pas à la fois.` : 'Tu peux relire ton année dans le bilan.'}</p></div>
        </Card>
        <Card className="week">
          <h2>Cette semaine</h2>
          <ol>{weekOf(now).map(d => {
            const diff = daysBetween(now, d)
            return <li key={+d} className={diff === 0 ? 'now' : diff < 0 ? 'past' : ''} aria-current={diff === 0 ? 'date' : undefined}><span>{cap(fmt({ weekday: 'short' }).format(d).replace('.', ''))}</span><b>{d.getDate()}</b></li>
          })}</ol>
        </Card>
        <Card className="season">
          <button className="expand" aria-expanded={more} onClick={() => setMore(!more)}>
            <span><h2>{SEASON_NAMES[season]}</h2><p>{SEASON_NAMES[next.season]} dans {plural(next.days, 'jour')}</p></span>
            <motion.i animate={{ rotate: more ? 180 : 0 }} transition={{ type: 'spring', duration: .4, bounce: 0 }}><ChevronDown /></motion.i>
          </button>
          <AnimatePresence initial={false}>
            {more && <motion.div className="fold" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', duration: .4, bounce: 0 }}>
              <p>{SEASON_HINT[season]}</p><button className="btn soft" onClick={openLook}>Changer d’ambiance</button>
            </motion.div>}
          </AnimatePresence>
        </Card>
      </div>
    </>
  )
}

const Panel = ({ look, still, title, children }: { look: Look; still: boolean; title: string; children: React.ReactNode }) => (
  <section className="hero tall"><Scene look={look} still={still} /><div className="hero-text"><h1>{title}</h1><p>{children}</p></div></section>
)
export const Resolutions = ({ look, still }: PageProps) => <Panel look={look} still={still} title="Aucune résolution pour l’instant">Le catalogue arrive dans la prochaine partie : tu pourras y choisir tes résolutions et les adapter à ton rythme.</Panel>
export const Garden = ({ look, still }: PageProps) => <Panel look={look} still={still} title="Ton jardin est prêt à planter">Chaque résolution y aura sa plante, qui grandira quand tu la tiendras.</Panel>

export function Review({ now }: PageProps) {
  return (
    <>
      <h1 className="page-title">Ton année en 365 cases</h1>
      <p className="lead">Chaque case prendra la couleur de ta journée.</p>
      <div className="months">{Array.from({ length: 12 }, (_, m) => {
        const n = new Date(YEAR, m + 1, 0).getDate(), first = (new Date(YEAR, m, 1).getDay() + 6) % 7
        return (
          <Card key={m}><h2>{cap(fmt({ month: 'long' }).format(new Date(YEAR, m, 1)))}</h2>
            <div className="days" role="img" aria-label={`${n} jours`}>{Array.from({ length: n }, (_, d) => <i key={d} className={daysBetween(now, new Date(YEAR, m, d + 1)) === 0 ? 'now' : ''} style={d ? undefined : { gridColumnStart: first + 1 }} />)}</div>
          </Card>)
      })}</div>
    </>
  )
}

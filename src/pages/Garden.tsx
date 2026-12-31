import { Droplets, Lock } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { DOMAINS } from '../catalogue'
import { STAGES, dropsOf, levelOf, listed, plantOf, streakOf } from '../logic'
import { REWARDS } from '../scene/Rewards'
import { Scene } from '../scene/Scene'
import { Sprout, speciesOf } from '../scene/Sprout'
import { useData } from '../store'
import { cap, plural, streakText } from '../text'
import { Card } from '../ui/Card'
import { Magnet } from '../ui/Magnet'
import { Sheet } from '../ui/Sheet'
import type { PageProps } from './types'

export function Garden({ now, look, still, showCatalogue }: PageProps) {
  const data = useData(), mine = listed(data), level = levelOf(dropsOf(data))
  const [picked, setPicked] = useState<string | null>(null), [open, setOpen] = useState(false)
  const r = mine.find(x => x.id === picked), p = r && plantOf(data, r, now)
  const plants = mine.map(x => ({ r: x, p: plantOf(data, x, now) })), dry = plants.filter(x => x.p.thirsty).length
  const next = REWARDS.find(x => x.level > level.level)

  return (
    <>
      <section className={`hero garden${still ? ' still' : ''}`}>
        <Scene look={look} still={still} bare />
        <div className="sky" aria-hidden="true">{[...REWARDS].reverse().filter(x => x.level <= level.level).map(x => <svg key={x.id} className={`reward ${x.id}`} viewBox={x.box}>{x.art}</svg>)}</div>
        <div className="hero-text"><h1>Mon jardin</h1>
          <p>{!mine.length ? 'Chaque résolution y fait pousser sa plante.' : dry ? `${plural(dry, 'plante')} ${dry > 1 ? 'ont' : 'a'} un peu soif. Un seul geste suffit.` : 'Chaque action fait grandir sa plante. Touche-les pour les voir de près.'}</p>
          {!mine.length && <Magnet><button className="btn" onClick={showCatalogue}>Planter ma première graine</button></Magnet>}</div>
        <ul className="plot">{plants.map(({ r, p }, i) => (
          <motion.li key={r.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', duration: .5, bounce: 0, delay: Math.min(i * .04, .3) }}>
            <button onClick={() => { setPicked(r.id); setOpen(true) }} aria-label={`${r.name} : ${speciesOf(r.domain)}, ${p.name}${p.thirsty ? ', a soif' : ''}`}>
              <Sprout domain={r.domain} stage={p.stage} thirsty={p.thirsty} still={still} />{p.thirsty && <i className="thirst"><Droplets /></i>}<span><span>{r.name}</span></span>
            </button>
          </motion.li>))}</ul>
      </section>

      <Card className="rewards">
        <h2>Décorations du jardin</h2>
        <p>{next ? `Niveau ${level.level}. Prochaine surprise au niveau ${next.level}.` : 'Tu as tout débloqué. Quel jardin !'}</p>
        <ul>{REWARDS.map(x => { const got = x.level <= level.level; return (
          <li key={x.id} className={got ? 'got' : ''}><span><svg viewBox={x.box} aria-hidden="true">{x.art}</svg></span><strong>{x.name}</strong><small>{got ? 'Débloqué' : <><Lock />Niveau {x.level}</>}</small></li>) })}</ul>
      </Card>

      <Sheet open={open && !!r} title={r?.name ?? ''} onClose={() => setOpen(false)}>
        {r && p && <div className="plant-sheet">
          <div className="portrait"><Sprout domain={r.domain} stage={p.stage} thirsty={p.thirsty} still={still} /></div>
          <div><p><strong>{speciesOf(r.domain)}</strong>, {(DOMAINS[r.domain] ?? DOMAINS.perso).name}</p>
            <ol className="stages" aria-label={`Étape ${p.stage + 1} sur ${STAGES.length}`}>{STAGES.map(([, n], i) => <li key={n} className={i <= p.stage ? 'on' : ''} />)}</ol>
            <h3>{p.name}</h3>
            <p>{p.next ? `Encore ${plural(p.next.left, 'action')} avant « ${p.next.name} ».` : 'Elle a atteint sa plus belle forme.'}</p>
            <p>{[`Arrosée ${p.times} fois`, streakText(r, streakOf(data, r, now))].filter(Boolean).map((t, i) => i ? t : cap(t)).join(', ')}.</p>
            {p.thirsty && <p className="notice">Elle a un peu soif, mais elle ne perd rien. Ta version mini suffit{r.mini ? ` : ${r.mini[0].toLowerCase()}${r.mini.slice(1)}` : ''}.</p>}</div>
        </div>}
      </Sheet>
    </>
  )
}

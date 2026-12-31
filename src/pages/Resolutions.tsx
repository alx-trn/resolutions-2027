import { Check, ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { CATALOGUE, DOMAINS, type Idea } from '../catalogue'
import { keyOf } from '../dates'
import { jokersLeft, listed, streakOf, type Resolution } from '../logic'
import { Scene } from '../scene/Scene'
import { removeResolution, saveResolution, useData } from '../store'
import { plural, rhythm, streakText } from '../text'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { Editor, type Draft } from '../ui/Editor'
import { Segmented } from '../ui/Segmented'
import { Sheet } from '../ui/Sheet'
import { useToast } from '../ui/Toast'
import type { PageProps } from './types'

const BLANK: Draft = { name: '', why: '', mini: '', icon: 'Star', domain: 'perso', freq: { kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] } }
const SOFT = { type: 'spring', duration: .4, bounce: 0 } as const

export function Resolutions({ now, look, still, view, setView }: PageProps) {
  const data = useData(), mine = listed(data), toast = useToast()
  const [domain, setDomain] = useState('tous'), [open, setOpen] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft>(BLANK), [editing, setEditing] = useState(false), [serial, setSerial] = useState(0)
  const edit = (d: Draft) => { setDraft(d); setSerial(s => s + 1); setEditing(true) }

  const save = (d: Draft) => {
    const old = d.id ? data.resolutions[d.id] : undefined
    const r: Resolution = { ...d, id: d.id ?? crypto.randomUUID(), since: old?.since ?? keyOf(now), order: old?.order ?? Math.max(0, ...mine.map(x => x.order)) + 1 }
    saveResolution(r); setEditing(false)
    toast(old ? 'Résolution modifiée.' : 'Résolution ajoutée.', () => old ? saveResolution(old) : removeResolution(r.id))
  }
  const remove = (r: Resolution) => { removeResolution(r.id); toast('Résolution supprimée.', () => saveResolution(r)) }
  const ideas = CATALOGUE.filter(i => domain === 'tous' || i.domain === domain)
  const taken = (i: Idea) => mine.some(r => r.name === i.name)

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Mes résolutions</h1>
          <p className="lead">{mine.length ? mine.length > 5 ? 'Tu en as beaucoup : garde surtout celles qui comptent.' : `${plural(mine.length, 'résolution')} en cours.` : 'Choisis-en deux ou trois pour commencer.'}</p></div>
        <Segmented label="Affichage" options={[{ id: 'miennes', name: 'En cours' }, { id: 'catalogue', name: 'Catalogue' }]} value={view} onChange={setView} />
      </div>

      {view === 'miennes' && (mine.length === 0
        ? <section className="hero mid"><Scene look={look} still={still} /><div className="hero-text"><h2 className="big">Rien de planté pour l’instant</h2><p>Pioche une idée dans le catalogue, ou écris la tienne.</p>
          <div className="row"><button className="btn" onClick={() => setView('catalogue')}>Voir le catalogue</button><button className="btn soft" onClick={() => edit(BLANK)}>Écrire la mienne</button></div></div></section>
        : <><ul className="mine">
          <AnimatePresence initial={false} mode="popLayout">{mine.map(r => {
            const on = open === r.id
            return (
              <motion.li key={r.id} layout="position" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }} transition={SOFT}>
                <Card>
                  <button className="expand" aria-expanded={on} onClick={() => setOpen(on ? null : r.id)}>
                    <Badge icon={r.icon} domain={r.domain} /><span><h2>{r.name}</h2><p>{[rhythm(r.freq), streakText(r, streakOf(data, r, now))].filter(Boolean).join(', ')}</p></span>
                    <motion.i animate={{ rotate: on ? 180 : 0 }} transition={SOFT}><ChevronDown /></motion.i>
                  </button>
                  <AnimatePresence initial={false}>{on && <motion.div className="fold" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SOFT}>
                    <dl><dt>Pourquoi</dt><dd>{r.why || 'À compléter : une bonne raison aide à tenir.'}</dd>{r.mini && <><dt>Version mini</dt><dd>{r.mini}</dd></>}<dt>Jokers</dt><dd>{plural(jokersLeft(data, r, now), 'restant')} ce mois-ci</dd></dl>
                    <div className="row"><button className="btn soft" onClick={() => edit(r)}><Pencil />Modifier</button><button className="btn soft" onClick={() => remove(r)}><Trash2 />Supprimer</button></div>
                  </motion.div>}</AnimatePresence>
                </Card>
              </motion.li>)
          })}</AnimatePresence>
        </ul><button className="btn soft add" onClick={() => setView('catalogue')}><Plus />Ajouter une résolution</button></>)}

      {view === 'catalogue' && <>
        <div className="chips" role="radiogroup" aria-label="Domaine">{[['tous', { name: 'Toutes' }] as const, ...Object.entries(DOMAINS).filter(([id]) => id !== 'perso')].map(([id, d]) => (
          <label key={id} className={domain === id ? 'on' : ''}><input type="radio" name="domaine-catalogue" checked={domain === id} onChange={() => setDomain(id)} /><span>{d.name}</span></label>))}</div>
        <ul className="ideas">
          <li><button className="idea own" onClick={() => edit(BLANK)}><span className="badge"><Plus /></span><span><strong>Écrire la mienne</strong><small>Avec tes mots et ton rythme</small></span></button></li>
          {ideas.map(i => {
            const has = taken(i)
            return <li key={i.name}><button className="idea" disabled={has} onClick={() => edit({ ...i, why: '' })}><Badge icon={i.icon} domain={i.domain} /><span><strong>{i.name}</strong><small>{has ? 'Déjà dans tes résolutions' : rhythm(i.freq)}</small></span>{has ? <Check /> : <Plus />}</button></li>
          })}
        </ul></>}

      <Sheet open={editing} title={draft.id ? 'Modifier' : 'Nouvelle résolution'} onClose={() => setEditing(false)}><Editor key={serial} draft={draft} onSave={save} /></Sheet>
    </>
  )
}

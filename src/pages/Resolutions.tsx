import { GripVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, Reorder, motion, useDragControls } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CATALOGUE, DOMAINS, type Idea } from '../catalogue'
import { addDays, keyOf } from '../dates'
import { jokersLeft, listed, mark, sorted, streakOf, type Mark, type Resolution, type Sort } from '../logic'
import { Scene } from '../scene/Scene'
import { removeResolution, saveOrder, saveResolution, useData } from '../store'
import { plural, rhythm, streakText } from '../text'
import { Badge } from '../ui/Badge'
import { Card, follow } from '../ui/Card'
import { Editor, type Draft } from '../ui/Editor'
import { Morph } from '../ui/Morph'
import { Segmented } from '../ui/Segmented'
import { Sheet } from '../ui/Sheet'
import { Slide } from '../ui/Slide'
import { useToast } from '../ui/Toast'
import type { PageProps } from './types'

const BLANK: Draft = { name: '', why: '', mini: '', icon: 'Star', domain: 'perso', freq: { kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] } }
const SOFT = { type: 'spring', duration: .4, bounce: 0 } as const
const LAST = [6, 5, 4, 3, 2, 1, 0] // les sept derniers jours
const SORTS: { id: Sort; name: string }[] = [{ id: 'ordre', name: 'Mon ordre' }, { id: 'serie', name: 'Série' }, { id: 'domaine', name: 'Domaine' }]
const SORT_KEY = 'resolutions-2027:tri'
const savedSort = (): Sort => { try { return SORTS.find(s => s.id === localStorage.getItem(SORT_KEY))?.id ?? 'ordre' } catch { return 'ordre' } }

interface MineProps { r: Resolution; manual: boolean; back: boolean; open: boolean; facts: string; jokers: number; last: (Mark | undefined)[]; toggle: () => void; edit: () => void; remove: () => void; onGrab: () => void; onDrop: () => void }
function Mine({ r, manual, back, open, facts, jokers, last, toggle, edit, remove, onGrab, onDrop }: MineProps) {
  const drag = useDragControls()
  return (
    <Reorder.Item value={r.id} layout="position" dragListener={false} dragControls={drag} onDragStart={onGrab} onDragEnd={onDrop} {...(!manual && { tabIndex: undefined })}
      className={back ? 'back' : ''} initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .92 }} whileDrag={{ scale: 1.03 }} transition={SOFT}>
      <Card tint={(DOMAINS[r.domain] ?? DOMAINS.perso).color}>
        <div className="mine-row">
          {manual && <span className="grip" aria-hidden="true" onPointerDown={e => { e.preventDefault(); drag.start(e) }}><GripVertical /></span>}
          <button className="expand" aria-expanded={open} onClick={toggle}>
            <Badge icon={r.icon} domain={r.domain} /><span><h2>{r.name}</h2><p>{facts}</p><span className="last" aria-hidden="true">{last.map((m, i) => <i key={i} className={m ?? ''} />)}</span></span><i><Morph shape={open ? 'haut' : 'bas'} /></i>
          </button>
        </div>
        <AnimatePresence initial={false}>{open && <motion.div className="fold" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SOFT}>
          <dl><dt>Pourquoi</dt><dd>{r.why || 'À compléter : une bonne raison aide à tenir.'}</dd>{r.mini && <><dt>Version mini</dt><dd>{r.mini}</dd></>}<dt>Jokers</dt><dd>{plural(jokers, 'restant')} ce mois-ci</dd></dl>
          <div className="row"><button className="btn soft" onClick={edit}><Pencil />Modifier</button><button className="btn soft" onClick={remove}><Trash2 />Supprimer</button></div>
        </motion.div>}</AnimatePresence>
      </Card>
    </Reorder.Item>
  )
}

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
  const [back, setBack] = useState('')
  const remove = (r: Resolution) => { setBack(''); removeResolution(r.id); toast('Résolution supprimée.', () => { setBack(r.id); saveResolution(r) }) }

  // Pendant un déplacement, l'ordre reste ici. Il est enregistré quand on lâche, ou après une pause au clavier.
  const [by, setBy] = useState(savedSort), [moving, setMoving] = useState<string[] | null>(null), held = useRef(false)
  const manual = by === 'ordre' && mine.length > 1
  const base = sorted(data, by, now).map(r => r.id)
  const ids = moving ? [...moving.filter(id => data.resolutions[id]), ...base.filter(id => !moving.includes(id))] : base
  const latest = useRef<string[] | null>(null)
  const move = (next: string[]) => { if (manual) { latest.current = next; setMoving(next) } }
  const drop = () => {
    const next = latest.current
    if (!next) return
    latest.current = null; setMoving(null)
    const before = saveOrder(next)
    if (before.join() !== next.join()) toast('Ordre enregistré.', () => { saveOrder(before) })
  }
  useEffect(() => { if (!moving || held.current) return; const t = setTimeout(drop, 900); return () => clearTimeout(t) }, [moving])
  useEffect(() => () => { if (latest.current) saveOrder(latest.current) }, [])
  const sort = (s: Sort) => { drop(); setBy(s); try { localStorage.setItem(SORT_KEY, s) } catch { /* stockage indisponible */ } }
  const ideas = CATALOGUE.filter(i => domain === 'tous' || i.domain === domain)
  const taken = (i: Idea) => mine.some(r => r.name === i.name)

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Mes résolutions</h1>
          <p className="lead">{mine.length ? mine.length > 5 ? 'Tu en as beaucoup : garde surtout celles qui comptent.' : `${plural(mine.length, 'résolution')} en cours.` : 'Choisis-en deux ou trois pour commencer.'}</p></div>
        <Segmented label="Affichage" options={[{ id: 'miennes', name: 'En cours' }, { id: 'catalogue', name: 'Catalogue' }]} value={view} onChange={setView} />
      </div>

      <Slide id={view} index={view === 'miennes' ? 0 : 1}>
      {view === 'miennes' && (mine.length === 0
        ? <section className="hero mid"><Scene look={look} still={still} /><div className="hero-text"><h2 className="big">Rien de planté pour l’instant</h2><p>Pioche une idée dans le catalogue, ou écris la tienne.</p>
          <div className="row"><button className="btn" onClick={() => setView('catalogue')}>Voir le catalogue</button><button className="btn soft" onClick={() => edit(BLANK)}>Écrire la mienne</button></div></div></section>
        : <>
          {mine.length > 1 && <div className="sorting"><Morph shape={by} /><Segmented label="Trier par" options={SORTS} value={by} onChange={sort} /></div>}
          <Reorder.Group as="ul" className="mine" values={ids} onReorder={move} aria-describedby={manual ? 'aide-tri' : undefined}>
            <AnimatePresence initial={false} mode="popLayout">{ids.map(id => { const r = data.resolutions[id]; return (
              <Mine key={id} r={r} manual={manual} back={back === id} open={open === id} toggle={() => setOpen(open === id ? null : id)} onGrab={() => { held.current = true }} onDrop={() => { held.current = false; drop() }}
                facts={[rhythm(r.freq), streakText(r, streakOf(data, r, now))].filter(Boolean).join(', ')} jokers={jokersLeft(data, r, now)} last={LAST.map(n => mark(data, addDays(now, -n), id))} edit={() => edit(r)} remove={() => remove(r)} />) })}</AnimatePresence>
          </Reorder.Group>
          {manual && <p id="aide-tri" className="sr">Au clavier : Espace pour saisir une résolution, les flèches pour la déplacer, Espace pour la poser.</p>}
          <button className="btn soft add" onClick={() => setView('catalogue')}><Plus />Ajouter une résolution</button></>)}

      {view === 'catalogue' && <>
        <div className="chips" role="radiogroup" aria-label="Domaine">{[['tous', { name: 'Toutes' }] as const, ...Object.entries(DOMAINS).filter(([id]) => id !== 'perso')].map(([id, d]) => (
          <label key={id} className={domain === id ? 'on' : ''}><input type="radio" name="domaine-catalogue" checked={domain === id} onChange={() => setDomain(id)} /><span>{d.name}</span></label>))}</div>
        <ul className="ideas">
          <li><button className="idea own" onPointerMove={follow} onClick={() => edit(BLANK)}><span className="badge"><Plus /></span><span><strong>Écrire la mienne</strong><small>Avec tes mots et ton rythme</small></span></button></li>
          {ideas.map(i => {
            const has = taken(i)
            return <li key={i.name}><button className="idea" onPointerMove={follow} disabled={has} onClick={() => edit({ ...i, why: '' })}><Badge icon={i.icon} domain={i.domain} /><span><strong>{i.name}</strong><small>{has ? 'Déjà dans tes résolutions' : rhythm(i.freq)}</small></span><Morph shape={has ? 'coche' : 'plus'} /></button></li>
          })}
        </ul></>}
      </Slide>

      <Sheet open={editing} title={draft.id ? 'Modifier' : 'Nouvelle résolution'} onClose={() => setEditing(false)}><Editor key={serial} draft={draft} onSave={save} /></Sheet>
    </>
  )
}

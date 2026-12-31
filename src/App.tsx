import { CalendarHeart, Cloud, Download, House, Palette, Sprout, Target } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Garden } from './pages/Garden'
import { Resolutions } from './pages/Resolutions'
import { Review } from './pages/Review'
import { Today } from './pages/Today'
import type { ResolutionsView } from './pages/types'
import { Backdrop } from './scene/Scene'
import { useBarColor, useCalm, useMobile, useNow, useSettings } from './theme'
import { CAN_SYNC, useSync } from './sync'
import { Install, Notices } from './ui/Install'
import { useMagnets } from './ui/magnet'
import { MotionOffer } from './ui/MotionOffer'
import { Morph } from './ui/Morph'
import { Account } from './ui/Account'
import { CAN_INSTALL, useInstall } from './install'
import { Appearance } from './ui/Appearance'
import { Toasts } from './ui/Toast'

const TABS = [
  { id: 'aujourdhui', name: 'Aujourd’hui', Icon: House, Page: Today },
  { id: 'resolutions', name: 'Résolutions', Icon: Target, Page: Resolutions },
  { id: 'jardin', name: 'Jardin', Icon: Sprout, Page: Garden },
  { id: 'bilan', name: 'Bilan', Icon: CalendarHeart, Page: Review },
] as const
type Tab = (typeof TABS)[number]['id']
const fromHash = (): Tab => TABS.find(t => t.id === location.hash.slice(1))?.id ?? 'aujourdhui'
const index = (t: Tab) => TABS.findIndex(x => x.id === t)

// La page arrive du côté vers lequel on se déplace.
const slide = {
  enter: (dir: number) => ({ x: dir * 48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -48, opacity: 0 }),
}

export function App() {
  const now = useNow(), mobile = useMobile()
  const { settings, look, update } = useSettings(now)
  const { calm: still, asked } = useCalm(settings.motion)
  const [[tab, dir], setNav] = useState<[Tab, number]>(() => [fromHash(), 0])
  const [sheet, setSheet] = useState(false), [menu, setMenu] = useState(false), [account, setAccount] = useState(false), [setup, setSetup] = useState(false)
  const { installed } = useInstall()
  const sync = useSync()
  const [view, setView] = useState<ResolutionsView>('miennes')
  const fab = useRef<HTMLDivElement>(null)
  useMagnets(still)
  useBarColor(mobile && (tab === 'aujourdhui' || tab === 'jardin') ? '--sky-1' : '--bg', look)

  useEffect(() => {
    const f = () => setNav(([old]) => { const t = fromHash(); return t === old ? [old, 0] : [t, Math.sign(index(t) - index(old))] })
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => { scrollTo({ top: 0 }) }, [tab])
  useEffect(() => {
    if (!menu) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); fab.current?.querySelector<HTMLElement>('.plus')?.focus() } }
    const out = (e: PointerEvent) => { if (!fab.current?.contains(e.target as Node)) setMenu(false) }
    addEventListener('keydown', key); addEventListener('pointerdown', out)
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out) }
  }, [menu])

  const go = (t: Tab) => { setMenu(false); location.hash = t }
  const showCatalogue = () => { setView('catalogue'); go('resolutions') }
  const openLook = () => { setMenu(false); setSheet(true) }
  const openAccount = () => { setMenu(false); setAccount(true) }
  const { Page } = TABS[index(tab)]
  const actions = [{ name: 'Nouvelle résolution', Icon: Target, run: showCatalogue }, { name: 'Changer d’ambiance', Icon: Palette, run: openLook },
    ...(CAN_SYNC ? [{ name: sync.email ? 'Mon compte' : 'Synchroniser mes appareils', Icon: Cloud, run: openAccount }] : []),
    ...(CAN_INSTALL && !installed ? [{ name: 'Installer l’app', Icon: Download, run: () => { setMenu(false); setSetup(true) } }] : [])]

  return (
    <MotionConfig reducedMotion={still ? 'always' : 'never'}><Toasts>
      <Backdrop look={look} still={still} />
      <div className="app">
        <nav aria-label="Navigation principale">
          <div className="brand"><Sprout /><span>Résolutions</span></div>
          <div className="tabs">
            {TABS.map(({ id, name, Icon }) => (
              <a key={id} href={`#${id}`} className={id === tab ? 'on' : ''} aria-current={id === tab ? 'page' : undefined}>
                {id === tab && <motion.i layoutId="onglet" transition={{ type: 'spring', duration: .45, bounce: .18 }} />}
                <Icon /><span>{name}</span>
              </a>))}
          </div>
          <div className="fab" ref={fab}>
            <AnimatePresence>
              {menu && <motion.ul id="actions" initial="off" animate="on" exit="off" transition={{ staggerChildren: .04 }}>
                {actions.map(({ name, Icon, run }) => (
                  <motion.li key={name} variants={{ off: { opacity: 0, y: 14, scale: .94 }, on: { opacity: 1, y: 0, scale: 1 } }} transition={{ type: 'spring', duration: .35, bounce: .15 }}>
                    <button onClick={run}><Icon />{name}</button>
                  </motion.li>))}
              </motion.ul>}
            </AnimatePresence>
            <button className="plus" aria-expanded={menu} aria-controls="actions" aria-label={menu ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setMenu(!menu)}>
              <Morph shape={menu ? 'croix' : 'plus'} />
            </button>
          </div>
        </nav>
        <main>
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div key={tab} className={`page page-${tab}`} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ type: 'spring', duration: .4, bounce: 0 }}>
              <Page now={now} look={look} still={still} openLook={openLook} view={view} setView={setView} showCatalogue={showCatalogue} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <MotionOffer asked={asked} accept={() => update({ motion: 'oui' })} />
      {CAN_INSTALL && <><Install open={setup} onClose={() => setSetup(false)} /><Notices /></>}
      {CAN_SYNC && <Account open={account} onClose={() => setAccount(false)} />}
      <Appearance open={sheet} onClose={() => setSheet(false)} settings={settings} update={update} now={now} />
    </Toasts></MotionConfig>
  )
}

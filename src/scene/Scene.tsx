import type { Look } from '../theme'
import type { Season } from '../dates'
import { Particles } from './Particles'
import { Plant, Tree } from './Tree'
import { seeded } from './random'

const isSeason = (l: Look): l is Season => ['printemps', 'ete', 'automne', 'hiver'].includes(l)

const rnd = seeded(41)
const PINES = Array.from({ length: 17 }, (_, i) => ({ x: 30 + i * 74 + rnd() * 34, s: .55 + rnd() * .6 }))
const ridge = (x: number) => 352 - 34 * Math.sin(x / 190 + .6) - 12 * Math.sin(x / 71)
const RIDGE = `M0 520V${ridge(0)}` + Array.from({ length: 61 }, (_, i) => `L${i * 20} ${ridge(i * 20).toFixed(1)}`).join('') + 'V520Z'

const FAR = 'M0 520V300C120 250 190 190 300 212C390 230 430 292 520 268C640 236 700 140 820 170C930 198 980 270 1080 244C1130 232 1170 214 1200 220V520Z'

function Landscape({ look }: { look: Look }) {
  return (
    <svg className="land" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={FAR} fill="var(--hill-1)" />
      {look === 'hiver' && <><clipPath id="crete"><path d={FAR} /></clipPath><path clipPath="url(#crete)" d="M640 100H990V200L962 214L936 236L908 206L880 228L850 200L818 222L790 200L764 222L738 204L712 226L692 206L655 170ZM150 150H390V205L360 222L336 240L310 224L284 242L256 228L228 240L196 222L170 195Z" fill="#fff" opacity=".92" /></>}
      <path d="M0 520V340C150 292 240 330 380 318C540 304 610 250 760 276C900 300 980 338 1200 290V520Z" fill="var(--hill-2)" />
      {(look === 'lavande' || look === 'melange' || look === 'ete') && <g><path d="M0 372H1200V470H0Z" fill="var(--water)" /><g fill="var(--glint)"><rect x="560" y="388" width="150" height="3" rx="2" /><rect x="600" y="400" width="210" height="3" rx="2" /><rect x="540" y="414" width="120" height="3" rx="2" /><rect x="640" y="428" width="180" height="3" rx="2" /></g></g>}
      {(look === 'hiver' || look === 'foret' || look === 'automne' || look === 'menthe' || look === 'printemps') && <>
        <g fill="var(--pine)">{PINES.map((p, i) => <path key={i} transform={`translate(${p.x.toFixed(0)} ${(ridge(p.x) + 6).toFixed(0)}) scale(${p.s.toFixed(2)})`} d="M0 -96C6 -78 14 -66 22 -58H12C18 -44 26 -34 34 -26H18C24 -14 34 -6 42 0H-42C-34 -6 -24 -14 -18 -26H-34C-26 -34 -18 -44 -12 -58H-22C-14 -66 -6 -78 0 -96Z" />)}</g>
        {look === 'hiver' && <g fill="#fff" opacity=".9">{PINES.map((p, i) => <path key={i} transform={`translate(${p.x.toFixed(0)} ${(ridge(p.x) + 6).toFixed(0)}) scale(${p.s.toFixed(2)})`} d="M0 -96C6 -78 14 -66 22 -58C12 -64 4 -60 -4 -66C-10 -60 -16 -60 -22 -58C-14 -66 -6 -78 0 -96ZM-34 -26C-26 -34 -20 -42 -14 -52C-8 -40 4 -44 12 -40C2 -30 -20 -34 -34 -26Z" />)}</g>}
        <path d={RIDGE} fill="var(--hill-3)" /></>}
      <path d="M0 520V424C200 380 420 452 640 436C860 420 1000 388 1200 420V520Z" fill="var(--ground)" />
      <path d="M0 520V470C260 440 520 492 760 472C940 458 1080 452 1200 466V520Z" fill="var(--ground-2)" />
    </svg>
  )
}

const FLOWERS = Array.from({ length: 22 }, (_, i) => ({ x: 14 + i * 27 + rnd() * 12, h: 24 + rnd() * 44, kind: i % 3, tilt: (rnd() - .5) * 14, delay: .15 + rnd() * 1.5 }))
const HUES = ['#fff', '#f2b5cb', '#ffd45e', '#a99be8', '#ff9a86']

/** Les fleurs sortent de terre : la tige monte, puis la fleur s'ouvre. */
function Flowers() {
  return (
    <svg className="flowers" viewBox="0 0 600 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {FLOWERS.map((f, i) => {
        const hue = HUES[i % HUES.length], d = { animationDelay: `${f.delay}s` }, open = { animationDelay: `${f.delay + .7}s` }
        return (
          <g key={i} transform={`translate(${f.x.toFixed(1)} 110) rotate(${f.tilt.toFixed(1)})`}>
            <g className="stem" style={d}>
              <path d={`M0 0V${-f.h}`} stroke="#3f7d46" strokeWidth="2.4" />
              <path d={`M0 -4C-14 -10 -14 ${-f.h * .5} -9 ${-f.h * .62}C-4 ${-f.h * .4} 0 -20 0 -4ZM0 -4C12 -8 13 ${-f.h * .4} 9 ${-f.h * .5}C4 ${-f.h * .35} 0 -18 0 -4Z`} fill="#569a55" />
            </g>
            <g transform={`translate(0 ${-f.h})`}><g className="bloom" style={open}>
              {f.kind === 0
                ? <><path d="M-8 -14C-10 -2 -6 3 0 3C6 3 10 -2 8 -14L4 -8L0 -16L-4 -8Z" fill={hue === '#fff' ? '#ff9a86' : hue} /><path d="M0 -16L4 -8L8 -14C10 -2 6 3 0 3Z" fill="#7a2140" opacity=".12" /></>
                : <>{Array.from({ length: f.kind === 1 ? 8 : 5 }, (_, k) => <ellipse key={k} cy={-6.5} rx={f.kind === 1 ? 2.7 : 4.4} ry="5.6" fill={hue} transform={`rotate(${k * (360 / (f.kind === 1 ? 8 : 5))})`} />)}<circle r="3.4" fill={hue === '#ffd45e' ? '#c77b1c' : '#f6bd32'} /></>}
            </g></g>
          </g>)
      })}
    </svg>
  )
}

const FALLEN = Array.from({ length: 30 }, () => ({ x: rnd() * 600, y: 26 + rnd() * 24, r: rnd() * 360, s: .7 + rnd() * .7, c: ['#c8501e', '#e08a2b', '#a8351c', '#e5b04a'][Math.floor(rnd() * 4)] }))
const Fallen = () => (
  <svg className="fallen" viewBox="0 0 600 56" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    {FALLEN.map((l, i) => <path key={i} d="M0 -9C6 -4 5 5 0 9C-5 5 -6 -4 0 -9Z" fill={l.c} transform={`translate(${l.x.toFixed(0)} ${l.y.toFixed(0)}) rotate(${l.r.toFixed(0)}) scale(${l.s.toFixed(2)})`} />)}
  </svg>
)

export function Scene({ look, still, compact, bare }: { look: Look; still: boolean; compact?: boolean; bare?: boolean }) {
  return (
    <div className={`scene${still ? ' still' : ''}`} aria-hidden="true">
      <div className="sun">{look === 'ete' && <i className="rays" />}<b /></div>
      <Landscape look={look} />
      {!compact && !bare && (isSeason(look) ? <Tree season={look} /> : <Plant />)}
      {look === 'printemps' && !bare && <Flowers />}
      {look === 'automne' && <Fallen />}
      {!compact && <Particles look={look} density={look === 'hiver' ? 2.4 : 2.2} still={still} />}
    </div>
  )
}

/** Décor de toute la page, derrière les cartes. */
export const Backdrop = ({ look, still }: { look: Look; still: boolean }) => (
  <div className={`backdrop${still ? ' still' : ''}`} aria-hidden="true">
    {look === 'ete' && <i className="beams" />}
    <Particles look={look} density={.75} still={still} />
  </div>
)

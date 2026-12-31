import type { ReactElement } from 'react'

const Butterfly = ({ c, d }: { c: string; d: string }) => (
  <><g className="wing" ><path d="M0 0C-4 -16 -22 -18 -22 -6C-22 2 -10 4 0 0C-10 4 -16 14 -8 16C-2 17 0 8 0 0Z" fill={c} /><path d="M0 0C4 -16 22 -18 22 -6C22 2 10 4 0 0C10 4 16 14 8 16C2 17 0 8 0 0Z" fill={d} /></g><path d="M0 -8V9" stroke="#38261f" strokeWidth="2.6" strokeLinecap="round" /></>
)
const Bird = () => <path d="M-16 -4C-10 -10 -4 -8 0 0C4 -8 10 -10 16 -4C10 -6 5 -3 0 5C-5 -3 -10 -6 -16 -4Z" fill="var(--hero-ink)" />

/** Décorations du ciel, gagnées avec les niveaux : jamais perdues, jamais au milieu des plantes. */
export const REWARDS: { level: number; id: string; name: string; box: string; art: ReactElement }[] = [
  { level: 2, id: 'papillons', name: 'Papillons', box: '-30 -30 90 70', art: <><Butterfly c="#f09a3e" d="#f7b867" /><g transform="translate(40 18) scale(.7) rotate(18)"><Butterfly c="#7c8fe0" d="#a4b3f2" /></g></> },
  { level: 4, id: 'oiseaux', name: 'Oiseaux', box: '-20 -16 90 44', art: <><Bird /><g transform="translate(30 12) scale(.8)"><Bird /></g><g transform="translate(54 -2) scale(.65)"><Bird /></g></> },
  { level: 6, id: 'fanions', name: 'Fanions', box: '0 0 200 46', art: <><path d="M0 4Q100 40 200 4" fill="none" stroke="var(--hero-ink)" strokeWidth="1.6" />{Array.from({ length: 9 }, (_, i) => { const x = 14 + i * 21.5, y = 4 + 36 * 2 * (x / 200) * (1 - x / 200); return <path key={i} d={`M${x - 7} ${y}H${x + 7}L${x} ${y + 17}Z`} fill={['#e0574b', '#f2be3e', '#4f9a55', '#4678c9'][i % 4]} /> })}</> },
  { level: 9, id: 'montgolfiere', name: 'Montgolfière', box: '-32 -42 64 100', art: <><path d="M-28 -10C-28 -46 28 -46 28 -10C28 10 10 22 7 30H-7C-10 22 -28 10 -28 -10Z" fill="#e0574b" /><path d="M-11 -10C-11 -46 11 -46 11 -10C11 10 5 22 3 30H-3C-5 22 -11 10 -11 -10Z" fill="#ffd66e" /><path d="M-7 30L-5 42M7 30L5 42" stroke="#5a3b28" strokeWidth="1.4" /><rect x="-7" y="42" width="14" height="10" rx="3" fill="#8a5a38" /></> },
  { level: 13, id: 'arc-en-ciel', name: 'Arc-en-ciel', box: '0 0 200 104', art: <g fill="none" strokeWidth="8" opacity=".85">{['#e0574b', '#f09a3e', '#f7d154', '#5fae72', '#4a8fd0', '#8d7fdc'].map((c, i) => <path key={c} d={`M${6 + i * 8} 104A${94 - i * 8} ${94 - i * 8} 0 0 1 ${194 - i * 8} 104`} stroke={c} />)}</g> },
  { level: 18, id: 'lanternes', name: 'Lanternes volantes', box: '-14 -20 110 80', art: <>{[[0, 0, 1], [44, 28, .8], [80, -2, .65]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><circle r="20" fill="#ffc95a" opacity=".3" /><path d="M-9 -12H9L12 8C8 13 -8 13 -12 8Z" fill="#ffb347" /><path d="M-4 -12H4L5 11H-5Z" fill="#ffe08a" /></g>)}</> },
]

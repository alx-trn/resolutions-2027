import type { ReactElement } from 'react'

const ring = (n: number, f: (a: number, i: number) => ReactElement) => Array.from({ length: n }, (_, i) => f((i * 360) / n, i))
const petals = (n: number, rx: number, ry: number, d: number, fill: string, from = 0) => ring(n, a => <ellipse key={`${d}${a}`} cy={-d} rx={rx} ry={ry} fill={fill} transform={`rotate(${a + from})`} />)

/** Une espèce par domaine. */
const BLOOMS: Record<string, { name: string; bud: string; bloom: ReactElement }> = {
  bouger: { name: 'Tournesol', bud: '#f0b429', bloom: <>{petals(14, 4, 9, 14, '#e79a14')}{petals(14, 3.6, 8, 12, '#ffc83a', 13)}<circle r="9" fill="#6b3f1f" /><circle r="5" fill="#4d2b14" /></> },
  dormir: { name: 'Lavande', bud: '#8d7fdc', bloom: <g transform="translate(0 6)">{Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(0 ${-i * 6})`}><ellipse cx={-4.5 + i * .4} rx="5" ry="3.8" fill="#6d5fc4" transform="rotate(24)" /><ellipse cx={4.5 - i * .4} rx="5" ry="3.8" fill="#9a8ce6" transform="rotate(-24)" /></g>)}<ellipse cy="-43" rx="3" ry="5" fill="#b3a7f2" /></g> },
  manger: { name: 'Tomate', bud: '#8fbf4d', bloom: <g transform="translate(0 6)"><circle cx="-8" cy="5" r="8.5" fill="#d63f2c" /><circle cx="8" cy="1" r="9.5" fill="#ef5a3f" /><ellipse cx="5" cy="-3" rx="2.6" ry="1.8" fill="#ffb09e" /><path d="M8 -9L3 -5L8 -6L13 -4ZM-8 -4L-13 0L-8 -1L-3 1Z" fill="#3f7d3a" /></g> },
  esprit: { name: 'Bleuet', bud: '#2f93a6', bloom: <>{ring(9, a => <path key={a} d="M0 0L-5 -15L-2 -13L0 -18L2 -13L5 -15Z" fill="#2b8fb0" transform={`rotate(${a})`} />)}{petals(8, 2, 5, 5, '#1c5f86')}<circle r="3" fill="#153f5e" /></> },
  apprendre: { name: 'Hortensia', bud: '#6d9be0', bloom: <>{[[0, -9], [-10, -4], [10, -4], [-6, 5], [6, 5], [0, -1], [-13, 4], [13, 4], [0, 10]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 20})`}>{petals(4, 3.2, 3.8, 3.6, ['#4678c9', '#6d9be0', '#93b9f0'][i % 3])}<circle r="1.4" fill="#fff3c4" /></g>)}</> },
  argent: { name: 'Tulipe dorée', bud: '#e0a92e', bloom: <><path d="M-12 -16C-16 4 -9 11 0 11C9 11 16 4 12 -16L6 -7L0 -19L-6 -7Z" fill="#f2be3e" /><path d="M0 -19L6 -7L12 -16C16 4 9 11 0 11Z" fill="#d2921b" opacity=".55" /></> },
  liens: { name: 'Coquelicot', bud: '#d9557f', bloom: <>{petals(5, 9.5, 9.5, 8, '#d94a78')}{petals(5, 7, 7, 6, '#f07ba0', 36)}<circle r="5" fill="#4a1a2c" />{petals(9, .8, 1.6, 6.5, '#ffe0a3')}</> },
  maison: { name: 'Dahlia', bud: '#d97a4a', bloom: <>{petals(12, 4.4, 7.5, 12, '#b85a33')}{petals(10, 4, 6.5, 8, '#d97a4a', 18)}{petals(7, 3.2, 5, 4, '#f3a878')}<circle r="2.4" fill="#ffd9ae" /></> },
  perso: { name: 'Marguerite', bud: '#fff', bloom: <>{petals(12, 3.4, 8, 11, '#dfe3ee')}{petals(12, 3.2, 7.5, 10, '#fff', 15)}<circle r="6" fill="#f3b52e" /></> },
}
export const speciesOf = (domain: string) => (BLOOMS[domain] ?? BLOOMS.perso).name

const Leaf = ({ y, side, s, r = 0 }: { y: number; side: 1 | -1; s: number; r?: number }) => (
  <g transform={`translate(60 ${y}) scale(${side * s} ${s}) rotate(${r})`}><path d="M0 0C8 -14 24 -17 36 -12C28 2 12 6 0 0Z" fill="#4f9a55" /><path d="M0 0C12 -3 24 -7 36 -12C28 2 12 6 0 0Z" fill="#3a7d45" /></g>
)
const HEIGHT = [0, 22, 48, 72, 88, 98]

export function Sprout({ domain, stage, thirsty, still }: { domain: string; stage: number; thirsty?: boolean; still?: boolean }) {
  const top = 150 - HEIGHT[stage], { bud, bloom } = BLOOMS[domain] ?? BLOOMS.perso
  return (
    <svg className={`sprout${thirsty ? ' thirsty' : ''}${still ? ' still' : ''}`} viewBox="0 0 120 164" aria-hidden="true">
      {stage > 0 && <g className="grow"><g className="sway-plant" style={{ animationDelay: `${-(domain.length * 1.3)}s` }}>
        <path d={`M60 152C${stage > 2 ? 56 : 60} ${(150 + top) / 2 + 12} 63 ${(150 + top) / 2 - 8} 60 ${top}`} fill="none" stroke="#3f8a4a" strokeWidth={stage > 3 ? 5 : 4} strokeLinecap="round" />
        {stage === 1 && <><Leaf y={top + 2} side={1} s={.62} r={-14} /><Leaf y={top + 2} side={-1} s={.62} r={-14} /></>}
        {stage >= 2 && <><Leaf y={138} side={1} s={.9} /><Leaf y={130} side={-1} s={.95} /></>}
        {stage >= 2 && <><Leaf y={stage === 2 ? top + 4 : 114} side={1} s={.74} r={-12} /><Leaf y={stage === 2 ? top + 4 : 104} side={-1} s={.7} r={-12} /></>}
        {stage === 3 && <g transform={`translate(60 ${top})`}><ellipse cy="-6" rx="7" ry="10" fill={bud} /><path d="M-7 -4C-8 6 8 6 7 -4C4 1 -4 1 -7 -4Z" fill="#3a7d45" /></g>}
        {stage === 5 && <><path d="M60 100Q42 92 34 78M60 92Q80 86 88 70" fill="none" stroke="#3f8a4a" strokeWidth="3.4" strokeLinecap="round" /><g transform="translate(33 74) scale(.74)">{bloom}</g><g transform="translate(89 66) scale(.8)">{bloom}</g></>}
        {stage >= 4 && <g transform={`translate(60 ${top}) scale(${stage === 5 ? 1.12 : 1})`}>{bloom}</g>}
      </g></g>}
      <path d="M22 158C30 146 46 144 60 144C74 144 90 146 98 158C88 163 32 163 22 158Z" fill="#6e4a35" /><path d="M34 153C42 147 52 147 60 147C68 147 74 148 80 151C66 151 48 151 34 153Z" fill="#8a6148" />
      {stage === 0 && <ellipse cx="60" cy="145" rx="6" ry="4.4" fill="#d9b27c" transform="rotate(-18 60 145)" />}
    </svg>
  )
}

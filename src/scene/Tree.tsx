import type { Season } from '../dates'
import { seeded } from './random'

interface Branch { d: string; w: number; snow: string }
interface Tip { x: number; y: number }

/** Un seul arbre, dessiné une fois : ce sont ses saisons qui changent. */
function grow() {
  const rnd = seeded(27), branches: Branch[] = [], tips: Tip[] = []
  const add = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len
    const k = (rnd() - .5) * len * .35, mx = (x + x2) / 2 - Math.sin(a) * k, my = (y + y2) / 2 + Math.cos(a) * k
    const f = (n: number) => n.toFixed(1), o = w * .32
    branches.push({ d: `M${f(x)} ${f(y)}Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}`, w, snow: `M${f(x)} ${f(y - o)}Q${f(mx)} ${f(my - o)} ${f(x2)} ${f(y2 - o)}` })
    if (depth <= 2) tips.push({ x: x2, y: y2 })
    if (!depth) return
    const n = depth > 3 ? 3 : 2
    for (let i = 0; i < n; i++) {
      const spread = (i / (n - 1) - .5) * (1.15 + rnd() * .35)
      add(x2, y2, a + spread + (rnd() - .5) * .2 + (a + Math.PI / 2) * -.12, len * (.7 + rnd() * .14), w * .62, depth - 1)
    }
  }
  add(200, 392, -Math.PI / 2 + .04, 104, 21, 5)
  return { branches, tips }
}
const { branches, tips } = grow()

const TONES: Record<Exclude<Season, 'hiver'>, string[]> = {
  printemps: ['#e892ae', '#f5b5c8', '#ffd9e3', '#fff1f4'],
  ete: ['#2f6b3a', '#458a45', '#66a850', '#94c562'],
  automne: ['#a3401c', '#cc6322', '#e58c2c', '#f2b445'],
}
const foliage = (season: Exclude<Season, 'hiver'>) => {
  const rnd = seeded(8), per = season === 'ete' ? 9 : season === 'printemps' ? 7 : 6, spread = season === 'ete' ? 21 : 17
  return tips.flatMap(t => Array.from({ length: per }, () => {
    const a = rnd() * 6.28, r = Math.sqrt(rnd()) * spread
    const x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r
    // Lumière venant du haut à gauche : tons clairs en haut, ombre en bas.
    const light = 1 - (y - 40) / 260 - (x - 200) / 700 + (rnd() - .5) * .7
    return { x, y, s: 5 + rnd() * 5, r: rnd() * 180, tone: Math.max(0, Math.min(3, Math.floor(light * 3.4))) }
  })).sort((a, b) => a.tone - b.tone)
}
const LEAVES = { printemps: foliage('printemps'), ete: foliage('ete'), automne: foliage('automne') }

export function Tree({ season }: { season: Season }) {
  return (
    <svg className="tree" viewBox="0 0 400 400" aria-hidden="true">
      <ellipse cx="212" cy="391" rx="120" ry="7" fill="var(--shade)" />
      <g fill="none" strokeLinecap="round" stroke="var(--bark)">
        <path d="M200 394Q192 372 176 392M200 394Q210 372 228 392" strokeWidth="9" />
        {branches.map((b, i) => <path key={i} d={b.d} strokeWidth={b.w} />)}
      </g>
      {season === 'hiver'
        ? <g fill="none" strokeLinecap="round" stroke="#fff">{branches.slice(1).map((b, i) => <path key={i} d={b.snow} strokeWidth={Math.max(1.1, b.w * .42)} />)}</g>
        : TONES[season].map((fill, tone) => (
          <g key={tone} fill={fill} className="foliage" style={{ animationDelay: `${tone * -1.7}s` }}>
            {LEAVES[season].filter(l => l.tone === tone).map((l, i) => <ellipse key={i} cx={l.x.toFixed(1)} cy={l.y.toFixed(1)} rx={l.s.toFixed(1)} ry={(l.s * .68).toFixed(1)} transform={`rotate(${l.r.toFixed(0)} ${l.x.toFixed(1)} ${l.y.toFixed(1)})`} />)}
          </g>))}
    </svg>
  )
}

const LEAF = 'M0 0C-26 -34 -30 -92 0 -150C30 -92 26 -34 0 0Z'
const PLANT = [[-58, .72, 0], [58, .74, 1], [-34, .98, 1], [36, .96, 0], [-12, 1.22, 0], [13, 1.12, 1], [-78, .5, 1], [78, .5, 0]]

export function Plant() {
  return (
    <svg className="tree plant" viewBox="0 0 400 400" aria-hidden="true">
      <ellipse cx="212" cy="390" rx="100" ry="8" fill="var(--shade)" />
      {PLANT.map(([r, s, dark], i) => (
        <g key={i} transform={`translate(200 290) rotate(${r}) scale(${s * 1.25})`}>
          <g className="sway" style={{ animationDelay: `${i * -.9}s` }}>
            <path d="M0 20L0 0" stroke="var(--leaf-2)" strokeWidth="5" />
            <path d={LEAF} fill={dark ? 'var(--leaf-2)' : 'var(--leaf-1)'} />
            <path d="M0 0C26 -34 30 -92 0 -150Z" fill="var(--leaf-3)" opacity=".4" />
            <path d="M0 0V-140" stroke="var(--leaf-3)" strokeWidth="1.6" />
          </g>
        </g>))}
      <path d="M130 288H270C278 330 262 390 236 390H164C138 390 122 330 130 288Z" fill="var(--pot)" />
      <path d="M222 288H270C278 330 262 390 236 390H206C232 370 232 320 222 288Z" fill="var(--pot-2)" />
      <ellipse cx="200" cy="288" rx="70" ry="11" fill="var(--pot-2)" /><ellipse cx="200" cy="289" rx="61" ry="7" fill="#4b3a33" />
    </svg>
  )
}

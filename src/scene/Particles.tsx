import { useEffect, useRef } from 'react'
import type { Look } from '../theme'

type Kind = 'neige' | 'petales' | 'feuilles' | 'lumiere'
const KINDS: Partial<Record<Look, Kind>> = { hiver: 'neige', printemps: 'petales', automne: 'feuilles', ete: 'lumiere' }
const COLORS: Record<Kind, string[]> = {
  neige: ['#ffffff'],
  petales: ['#ffd3df', '#ffe6ec', '#f7b3c8'],
  feuilles: ['#c8501e', '#e08a2b', '#a8351c', '#d9a53a', '#8a4a22'],
  lumiere: ['#fff3bf', '#ffe48a'],
}
/** Surface en px² par particule, à densité 1. */
const AREA: Record<Kind, number> = { neige: 9000, petales: 52000, feuilles: 38000, lumiere: 34000 }

interface P { x: number; y: number; z: number; phase: number; spin: number; angle: number; color: string; shape: number }

function leaf(c: CanvasRenderingContext2D, s: number, shape: number) {
  c.beginPath()
  if (shape < 0.55) { // feuille de hêtre
    c.moveTo(0, -s); c.bezierCurveTo(s * .75, -s * .5, s * .6, s * .5, 0, s); c.bezierCurveTo(-s * .6, s * .5, -s * .75, -s * .5, 0, -s)
  } else { // feuille d'érable, cinq lobes
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * .48 : s * (i === 4 || i === 6 ? .7 : 1.05)
      i ? c.quadraticCurveTo(Math.cos(a - .3) * r * .72, Math.sin(a - .3) * r * .72, Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    }
  }
  c.fill()
  c.strokeStyle = 'rgba(70,25,5,.35)'; c.lineWidth = Math.max(.6, s * .07); c.lineCap = 'round'
  c.beginPath(); c.moveTo(0, -s * .7); c.lineTo(0, s * 1.4); c.stroke()
}
function petal(c: CanvasRenderingContext2D, s: number) {
  c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(s * 1.1, s * .2, s * .7, -s, 0, -s * .72); c.bezierCurveTo(-s * .7, -s, -s * 1.1, s * .2, 0, s); c.fill()
}

export function Particles({ look, density = 1, still }: { look: Look; density?: number; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const kind = KINDS[look]
  useEffect(() => {
    const el = ref.current
    if (!el || !kind) return
    const c = el.getContext('2d')!
    let w = 0, h = 0, parts: P[] = [], frame = 0, last = 0, time = 0, visible = true
    const make = (): P => ({
      x: Math.random() * w, y: Math.random() * h, z: .35 + Math.random() ** 1.6 * .65, phase: Math.random() * 6.28,
      spin: (Math.random() - .5) * 1.6, angle: Math.random() * 6.28, color: COLORS[kind][Math.floor(Math.random() * COLORS[kind].length)], shape: Math.random(),
    })
    const draw = () => {
      c.clearRect(0, 0, w, h)
      for (const p of parts) {
        c.save(); c.translate(p.x, p.y); c.fillStyle = p.color
        if (kind === 'neige') {
          c.globalAlpha = .35 + p.z * .6
          c.beginPath(); c.arc(0, 0, .8 + p.z * 2.7, 0, 6.29); c.fill()
        } else if (kind === 'lumiere') {
          c.globalAlpha = .2 + .5 * (.5 + .5 * Math.sin(time * 1.1 + p.phase))
          c.beginPath(); c.arc(0, 0, 1 + p.z * 2, 0, 6.29); c.fill()
        } else {
          c.globalAlpha = .45 + p.z * .55
          c.rotate(p.angle); c.scale(.25 + .75 * Math.abs(Math.cos(time * .9 + p.phase)), 1)
          kind === 'feuilles' ? leaf(c, 5 + p.z * 7, p.shape) : petal(c, 3 + p.z * 4)
        }
        c.restore()
      }
    }
    const step = (t: number) => {
      frame = requestAnimationFrame(step)
      const dt = Math.min((t - last) / 1000, .05); last = t; time += dt
      // Rafales lentes : le vent varie au lieu de souffler droit.
      const wind = Math.sin(time * .23) * 10 + Math.sin(time * .61) * 6
      for (const p of parts) {
        if (kind === 'neige') { p.y += (14 + p.z * 34) * dt; p.x += (wind * p.z + Math.sin(time * .8 + p.phase) * 9) * dt }
        else if (kind === 'lumiere') { p.y -= (3 + p.z * 5) * dt; p.x += Math.sin(time * .5 + p.phase) * 6 * dt }
        else {
          const sway = Math.sin(time * 1.3 + p.phase)
          p.y += (18 + p.z * 26 + Math.abs(sway) * 12) * dt; p.x += (wind * 1.5 + sway * 26) * dt; p.angle += (p.spin * .5 + sway * .5) * dt
        }
        const m = 20
        if (p.y > h + m) { p.y = -m; p.x = Math.random() * w } else if (p.y < -m) { p.y = h + m; p.x = Math.random() * w }
        if (p.x > w + m) p.x = -m; else if (p.x < -m) p.x = w + m
      }
      draw()
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (still) return draw()
      if (visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(step) }
    }
    const size = new ResizeObserver(() => {
      const r = Math.min(devicePixelRatio, 2), ow = w, oh = h
      w = el.clientWidth; h = el.clientHeight
      el.width = w * r; el.height = h * r; c.setTransform(r, 0, 0, r, 0, 0)
      const n = Math.min(160, Math.round((w * h) / AREA[kind] * density))
      if (ow && oh) for (const p of parts) { p.x *= w / ow; p.y *= h / oh }
      parts.length = Math.min(parts.length, n)
      while (parts.length < n) parts.push(make())
      draw()
    })
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
    size.observe(el); seen.observe(el); document.addEventListener('visibilitychange', run); run()
    return () => { cancelAnimationFrame(frame); size.disconnect(); seen.disconnect(); document.removeEventListener('visibilitychange', run) }
  }, [kind, density, still])
  return kind ? <canvas ref={ref} className="particles" aria-hidden="true" /> : null
}

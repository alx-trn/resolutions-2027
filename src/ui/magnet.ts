import { useEffect } from 'react'

const SMALL = '.btn,.plus,.icon,.link,.check,.fab li button,.toast button,.moods button,.week button', SNUG = '.segmented label,.chips label,.tabs a,.idea,.expand,.action-main,.plot button'
const REACH = 44
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v))

/** Tous les boutons sont attirés par la souris. Un seul à la fois, et rien au doigt. */
export function useMagnets(calm: boolean) {
  useEffect(() => {
    if (calm) return
    let active: HTMLElement | null = null, frame = 0, x = 0, y = 0
    const free = () => { if (active) active.style.translate = ''; active = null }
    const pull = () => {
      frame = 0
      const root = document.querySelector('dialog[open]') ?? document
      let best: HTMLElement | null = null, near = Infinity, dx = 0, dy = 0, max = 0
      for (const el of root.querySelectorAll<HTMLElement>(`${SMALL},${SNUG}`)) {
        if (el.matches(':disabled')) continue
        const r = el.getBoundingClientRect(), snug = el.matches(SNUG)
        // Position au repos : on retire le déplacement en cours.
        const [tx = 0, ty = 0] = el === active ? getComputedStyle(el).translate.split(' ').map(v => parseFloat(v) || 0) : []
        const ex = x - (r.left - tx + r.width / 2), ey = y - (r.top - ty + r.height / 2)
        const away = Math.hypot(Math.max(0, Math.abs(ex) - r.width / 2), Math.max(0, Math.abs(ey) - r.height / 2))
        if (away < near && away <= (snug ? 0 : REACH)) { best = el; near = away; dx = ex; dy = ey; max = snug ? 4 : 11 }
      }
      if (best !== active) free()
      active = best
      if (best) best.style.translate = `${clamp(dx * .28, max).toFixed(1)}px ${clamp(dy * .28, max).toFixed(1)}px`
    }
    const move = (e: PointerEvent) => {
      // Pendant un glisser-déposer, rien d'autre ne bouge.
      if (e.pointerType !== 'mouse' || e.buttons) return
      x = e.clientX; y = e.clientY; frame ||= requestAnimationFrame(pull)
    }
    const page = document.documentElement
    addEventListener('pointermove', move); page.addEventListener('pointerleave', free)
    return () => { cancelAnimationFrame(frame); removeEventListener('pointermove', move); page.removeEventListener('pointerleave', free); free() }
  }, [calm])
}

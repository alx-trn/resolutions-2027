import { motion } from 'motion/react'

// Chaque icône est faite des mêmes traits : on passe de l'une à l'autre sans coupure, même en plein mouvement.
const SHAPES = {
  plus: ['M12 5L12 19', 'M5 12L19 12'], croix: ['M6.5 6.5L17.5 17.5', 'M6.5 17.5L17.5 6.5'], coche: ['M5 12.5L10 17.5', 'M10 17.5L19 7'],
  bas: ['M6 9L12 15', 'M12 15L18 9'], haut: ['M6 15L12 9', 'M12 9L18 15'],
  ordre: ['M5 7L19 7', 'M5 12L19 12', 'M5 17L19 17'], serie: ['M5 7L19 7', 'M5 12L14 12', 'M5 17L9 17'], domaine: ['M5 7L10 7', 'M5 12L19 12', 'M14 17L19 17'],
}
export type Shape = keyof typeof SHAPES
export const Morph = ({ shape }: { shape: Shape }) => (
  <svg className="morph" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {SHAPES[shape].map((d, i) => <motion.path key={i} initial={false} animate={{ d }} transition={{ type: 'spring', duration: .45, bounce: .15 }} />)}
  </svg>
)

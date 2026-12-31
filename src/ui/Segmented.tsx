import { motion } from 'motion/react'
import { useId } from 'react'

const SPRING = { type: 'spring', duration: .4, bounce: .16 } as const

export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; name: string }[]; value: T; onChange: (v: T) => void }) {
  const id = useId()
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map(o => (
        <label key={o.id} className={o.id === value ? 'on' : ''}>
          <input type="radio" name={id} checked={o.id === value} onChange={() => onChange(o.id)} />
          {o.id === value && <motion.i layoutId={id} transition={SPRING} />}
          <span>{o.name}</span>
        </label>))}
    </div>
  )
}

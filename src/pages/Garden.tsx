import { Scene } from '../scene/Scene'
import type { PageProps } from './types'

export const Garden = ({ look, still }: PageProps) => (
  <section className="hero tall"><Scene look={look} still={still} /><div className="hero-text"><h1>Ton jardin est prêt à planter</h1><p>Chaque résolution y aura sa plante, qui grandira quand tu la tiendras.</p></div></section>
)

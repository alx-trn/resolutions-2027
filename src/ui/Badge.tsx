import { DOMAINS, ICONS } from '../catalogue'

export function Badge({ icon, domain }: { icon: string; domain: string }) {
  const Icon = ICONS[icon] ?? ICONS.Star
  return <span className="badge" style={{ background: (DOMAINS[domain] ?? DOMAINS.perso).color }}><Icon aria-hidden="true" /></span>
}

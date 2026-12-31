import { YEAR, daysBetween } from '../dates'
import { cap, fmt } from '../text'
import { Card } from '../ui/Card'
import type { PageProps } from './types'

export function Review({ now }: PageProps) {
  return (
    <>
      <h1 className="page-title">Ton année en 365 cases</h1>
      <p className="lead">Chaque case prendra la couleur de ta journée.</p>
      <div className="months">{Array.from({ length: 12 }, (_, m) => {
        const n = new Date(YEAR, m + 1, 0).getDate(), first = (new Date(YEAR, m, 1).getDay() + 6) % 7
        return (
          <Card key={m}><h2>{cap(fmt({ month: 'long' }).format(new Date(YEAR, m, 1)))}</h2>
            <div className="days" role="img" aria-label={`${n} jours`}>{Array.from({ length: n }, (_, d) => <i key={d} className={daysBetween(now, new Date(YEAR, m, d + 1)) === 0 ? 'now' : ''} style={d ? undefined : { gridColumnStart: first + 1 }} />)}</div>
          </Card>)
      })}</div>
    </>
  )
}

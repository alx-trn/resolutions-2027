import type { Data, DayLog, Mark, Mood, Resolution } from './logic.ts'

/** Une modification, telle qu'elle part vers le nuage. */
export type Op =
  | { type: 'resolution'; value: Resolution }
  | { type: 'suppression'; id: string }
  | { type: 'jour'; key: string; id: string; mark: Mark | null; plein: boolean }
  | { type: 'carnet'; key: string; mood: Mood | null; note: string }

/**
 * Premier branchement d'un appareil : ce qu'il faut ajouter au compte pour ne rien perdre de l'appareil.
 * Le compte gagne en cas de désaccord, et une résolution de même nom n'est pas doublée.
 */
export function joinOps(local: Data, remote: Data): Op[] {
  const ops: Op[] = [], ids: Record<string, string> = {}
  for (const r of Object.values(local.resolutions)) {
    const twin = remote.resolutions[r.id] ?? Object.values(remote.resolutions).find(x => x.name.toLowerCase() === r.name.toLowerCase())
    ids[r.id] = twin?.id ?? r.id
    if (!twin) ops.push({ type: 'resolution', value: r })
    else if (r.since < twin.since) ops.push({ type: 'resolution', value: { ...twin, since: r.since } })
  }
  for (const [key, log] of Object.entries(local.days)) {
    const there = remote.days[key]
    for (const [id, mark] of Object.entries(log.marks)) {
      const target = ids[id] ?? id
      if (!there?.marks?.[target]) ops.push({ type: 'jour', key, id: target, mark, plein: !!there?.plein || log.plein })
    }
    if ((log.mood && !there?.mood) || (log.note && !there?.note)) ops.push({ type: 'carnet', key, mood: there?.mood ?? log.mood ?? null, note: there?.note || log.note || '' })
  }
  return ops
}

export function applyOps(data: Data, ops: Op[]): Data {
  const resolutions = { ...data.resolutions }, days: Record<string, DayLog> = { ...data.days }
  for (const op of ops) {
    if (op.type === 'resolution') resolutions[op.value.id] = op.value
    else if (op.type === 'suppression') delete resolutions[op.id]
    else if (op.type === 'carnet') {
      const { mood: _, note: __, ...rest } = days[op.key] ?? { marks: {}, plein: false }
      days[op.key] = { ...rest, ...(op.mood && { mood: op.mood }), ...(op.note && { note: op.note }) }
    } else {
      const marks = { ...days[op.key]?.marks }
      if (op.mark) marks[op.id] = op.mark; else delete marks[op.id]
      days[op.key] = { ...days[op.key], marks, plein: op.plein }
    }
  }
  return { resolutions, days }
}

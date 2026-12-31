import { Angry, Frown, Laugh, Meh, Smile, type LucideIcon } from 'lucide-react'
import type { Mood } from './logic'

/** Échelle divergente : orangé, gris neutre, bleu. Lisible aussi avec un daltonisme rouge-vert. */
export const MOODS: { id: Mood; name: string; color: string; Icon: LucideIcon }[] = [
  { id: 1, name: 'Difficile', color: '#b8501f', Icon: Angry },
  { id: 2, name: 'Bof', color: '#e6a37c', Icon: Frown },
  { id: 3, name: 'Correct', color: '#a9abb5', Icon: Meh },
  { id: 4, name: 'Bien', color: '#74b3d6', Icon: Smile },
  { id: 5, name: 'Super', color: '#1f6fa8', Icon: Laugh },
]

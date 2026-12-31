import type { Look } from '../theme'

export type ResolutionsView = 'miennes' | 'catalogue'
export interface PageProps {
  now: Date; look: Look; still: boolean; openLook: () => void;
  view: ResolutionsView; setView: (v: ResolutionsView) => void; showCatalogue: () => void
}

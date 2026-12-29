import { createContext } from 'react'
import type { GlossaryEntry } from '../data/glossary'

export interface GlossaryContextValue {
  openTerm: (entry: GlossaryEntry) => void
}

export const GlossaryContext = createContext<GlossaryContextValue | null>(null)

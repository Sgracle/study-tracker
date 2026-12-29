import { useContext, useEffect, useMemo, useState } from 'react'
import type { PointerEvent, ReactNode, SyntheticEvent } from 'react'
import { tokenizeGlossaryText } from '../data/glossary'
import type { GlossaryEntry } from '../data/glossary'
import { GlossaryContext } from './GlossaryContext'

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null)

  useEffect(() => {
    if (!activeEntry) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveEntry(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeEntry])

  const value = useMemo(
    () => ({
      openTerm: (entry: GlossaryEntry) => setActiveEntry(entry),
    }),
    [],
  )

  return (
    <GlossaryContext.Provider value={value}>
      {children}

      {activeEntry && (
        <div
          className="release-scrim term-scrim"
          role="dialog"
          aria-modal="true"
          aria-labelledby="term-sheet-title"
          onClick={() => setActiveEntry(null)}
        >
          <div
            className="card term-sheet"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="term-sheet-head">
              <div className="term-sheet-title-group">
                <span className="term-domain-tag">{activeEntry.domain}</span>
                <h3 id="term-sheet-title">{activeEntry.term}</h3>
              </div>
              <button
                type="button"
                className="term-close-btn"
                aria-label="关闭术语释义"
                onClick={() => setActiveEntry(null)}
              >
                ×
              </button>
            </div>

            <p className="term-fullname">{activeEntry.fullName}</p>

            <div className="term-block">
              <span className="term-label">核心含义</span>
              <p className="term-plain">{activeEntry.plain}</p>
            </div>

            <div className="term-block">
              <span className="term-label">为什么用 / 考点</span>
              <p className="term-role">{activeEntry.role}</p>
            </div>
          </div>
        </div>
      )}
    </GlossaryContext.Provider>
  )
}

interface TermTextProps {
  text: string
}

export function TermText({ text }: TermTextProps) {
  const ctx = useContext(GlossaryContext)
  const segments = useMemo(() => tokenizeGlossaryText(text), [text])

  if (!ctx || segments.length === 0) {
    return <>{text}</>
  }

  function stopGesture(event: PointerEvent<HTMLButtonElement> | SyntheticEvent) {
    event.stopPropagation()
  }

  return (
    <>
      {segments.map((seg, idx) =>
        seg.kind === 'text' ? (
          <span key={idx}>{seg.value}</span>
        ) : (
          <button
            key={`${seg.entry.id}-${idx}`}
            type="button"
            className="term-inline-btn"
            aria-label={`查看术语 ${seg.entry.term} 的释义`}
            onPointerDown={stopGesture}
            onPointerUp={stopGesture}
            onClick={(event) => {
              event.stopPropagation()
              ctx.openTerm(seg.entry)
            }}
          >
            {seg.value}
          </button>
        ),
      )}
    </>
  )
}

import { useMemo, useState } from 'react'
import { parseCodeForCloze } from '../utils/codeCloze'
import { playTickFeedback } from '../utils/feedback'

interface CodeViewerProps {
  code: string
  clozeMode: boolean
}

export function CodeViewer({ code, clozeMode }: CodeViewerProps) {
  const lines = useMemo(() => parseCodeForCloze(code), [code])
  const [revealedLines, setRevealedLines] = useState<Record<number, boolean>>({})

  if (!clozeMode) {
    return (
      <pre className="code-block">
        <code>{code}</code>
      </pre>
    )
  }

  const clozeIndices = lines.filter((l) => l.isCloze).map((l) => l.index)
  const revealedCount = clozeIndices.filter((idx) => revealedLines[idx]).length
  const allRevealed =
    clozeIndices.length > 0 && revealedCount === clozeIndices.length

  function toggleLine(idx: number) {
    setRevealedLines((prev) => {
      const next = { ...prev, [idx]: !prev[idx] }
      const nextCount = clozeIndices.filter((i) => next[i]).length
      if (!prev[idx] && nextCount === clozeIndices.length) {
        playTickFeedback()
      }
      return next
    })
  }

  function handleToggleAll() {
    if (allRevealed) {
      setRevealedLines({})
    } else {
      const next: Record<number, boolean> = {}
      for (const idx of clozeIndices) {
        next[idx] = true
      }
      setRevealedLines(next)
    }
  }

  return (
    <div className="cloze-wrap">
      <div className="cloze-bar">
        <span className="cloze-counter">
          {revealedCount}/{clozeIndices.length}
        </span>
        <button
          type="button"
          className="cloze-reset-btn"
          onClick={handleToggleAll}
        >
          {allRevealed ? '重新遮罩' : '全部揭示'}
        </button>
      </div>

      <pre className="code-block code-block-cloze">
        <code>
          {lines.map((line) => {
            if (!line.isCloze) {
              return (
                <span key={line.index} className="code-line">
                  {line.raw || ' '}
                </span>
              )
            }

            const isRevealed = Boolean(revealedLines[line.index])

            return (
              <span key={line.index} className="code-line code-line-interactive">
                <span>{line.indent}</span>
                {isRevealed ? (
                  <button
                    type="button"
                    className="cloze-revealed-btn"
                    onClick={() => toggleLine(line.index)}
                  >
                    {line.code}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="cloze-mask-btn"
                    onClick={() => toggleLine(line.index)}
                  >
                    ••••••
                  </button>
                )}
                {line.comment && (
                  <span className="cloze-comment"> {line.comment}</span>
                )}
              </span>
            )
          })}
        </code>
      </pre>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { CURRENT_RELEASE } from '../data/releaseNotes'

const SEEN_RELEASE_KEY = 'study-tracker:seen-release'

function hasSeenCurrentRelease(): boolean {
  try {
    return window.localStorage.getItem(SEEN_RELEASE_KEY) === CURRENT_RELEASE.version
  } catch {
    return true
  }
}

function markReleaseSeen(): void {
  try {
    window.localStorage.setItem(SEEN_RELEASE_KEY, CURRENT_RELEASE.version)
  } catch {
    // Ignore storage errors
  }
}

export function ReleaseNoticeModal() {
  const [open, setOpen] = useState<boolean>(() => !hasSeenCurrentRelease())

  function handleDismiss() {
    markReleaseSeen()
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        markReleaseSeen()
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  if (!open) return null

  return (
    <div
      className="release-scrim"
      role="dialog"
      aria-modal="true"
      aria-labelledby="release-modal-title"
      onClick={handleDismiss}
    >
      <div
        className="card release-modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="release-modal-head">
          <h2 id="release-modal-title">{CURRENT_RELEASE.title}</h2>
          <span className="badge badge-saved">{CURRENT_RELEASE.version}</span>
        </div>

        <ul className="release-modal-list">
          {CURRENT_RELEASE.items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>

        <button
          type="button"
          className="btn btn-primary release-modal-btn"
          onClick={handleDismiss}
        >
          知道了
        </button>
      </div>
    </div>
  )
}

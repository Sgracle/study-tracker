import { useState } from 'react'

interface ItemNoteInputProps {
  initialNote: string
  onSaveNote: (nextNote: string) => Promise<void>
}

export function ItemNoteInput({ initialNote, onSaveNote }: ItemNoteInputProps) {
  const [value, setValue] = useState(initialNote)
  const [saving, setSaving] = useState(false)
  const [savedFlag, setSavedFlag] = useState(false)

  const dirty = value.trim() !== initialNote.trim()

  async function commit() {
    const trimmed = value.trim()
    if (trimmed === initialNote.trim() || saving) return
    setSaving(true)
    try {
      await onSaveNote(trimmed)
      setSavedFlag(true)
      window.setTimeout(() => setSavedFlag(false), 1200)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="item-note-row">
      <input
        type="text"
        className="item-note-input"
        placeholder="一句话踩坑备忘..."
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => void commit()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            event.currentTarget.blur()
          }
        }}
      />
      {dirty && (
        <button
          type="button"
          className="item-note-save"
          disabled={saving}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => void commit()}
        >
          {saving ? '...' : '存'}
        </button>
      )}
      {!dirty && savedFlag && <span className="item-note-saved">✓</span>}
    </div>
  )
}

import { useState } from 'react'

export default function TagInput({
  label,
  values = [],
  onChange,
  placeholder = 'Type item and press Enter...',
  suggestions = [],
  multiline = false,
}) {
  const [draft, setDraft] = useState('')

  const addItems = (raw) => {
    const items = multiline
      ? [raw.trim()].filter(Boolean)
      : raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)

    if (!items.length) return
    const next = [...(values || [])]
    for (const item of items) {
      if (!next.includes(item)) next.push(item)
    }
    onChange(next)
    setDraft('')
  }

  const removeAt = (idx) => {
    onChange((values || []).filter((_, i) => i !== idx))
  }

  return (
    <div className="admin-field">
      {label && <label className="admin-label">{label}</label>}

      <div className="admin-inline-add">
        {multiline ? (
          <textarea
            className="admin-textarea"
            rows={2}
            placeholder={placeholder}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        ) : (
          <input
            type="text"
            className="admin-input"
            placeholder={placeholder}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addItems(draft)
              }
            }}
          />
        )}
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={() => addItems(draft)}
        >
          Add
        </button>
      </div>

      {suggestions.length > 0 && (
        <div className="admin-suggestions">
          {suggestions.map((s) => {
            const active = (values || []).includes(s)
            return (
              <button
                key={s}
                type="button"
                className={`admin-suggestion-chip ${active ? 'active' : ''}`}
                onClick={() => (active ? removeAt(values.indexOf(s)) : onChange([...(values || []), s]))}
              >
                {active ? '✓ ' : '+ '}
                {s}
              </button>
            )
          })}
        </div>
      )}

      {values?.length > 0 && (
        <div className={multiline ? 'admin-list-items' : 'admin-chip-list'}>
          {values.map((item, idx) => (
            <span key={`${item}-${idx}`} className={multiline ? 'admin-list-pill' : 'admin-chip'}>
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label={`Remove ${item}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

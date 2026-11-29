import { useRef, useState } from 'react'
import { uploadStorageFile, validateUploadFile } from '../../lib/storage'
import { resolveAssetUrl, getPlaceholderProjectImage } from '../../utils/assets'
import toast from 'react-hot-toast'

export default function MultiImageUpload({
  label = 'Screenshots',
  images = [],
  onChange,
  folder = 'projects/screenshots',
  onRemoveUrl,
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [urlInput, setUrlInput] = useState('')

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    for (const file of files) {
      try {
        validateUploadFile(file, 'image')
      } catch (err) {
        toast.error(`${file.name}: ${err.message}`)
        e.target.value = ''
        return
      }
    }

    setUploading(true)
    setProgress(0)
    const uploadedUrls = []

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i]
        const result = await uploadStorageFile(file, folder, {
          accept: 'image',
          onProgress: (pct) => {
            const overall = Math.round(((i + pct / 100) / files.length) * 100)
            setProgress(overall)
          },
        })
        uploadedUrls.push(result.url)
      }

      onChange([...(images || []), ...uploadedUrls])
      toast.success(`Uploaded ${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''}`)
    } catch (err) {
      toast.error(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
      setProgress(0)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const removeAt = (idx) => {
    const target = images[idx]
    const next = images.filter((_, i) => i !== idx)
    onChange(next)
    if (target && typeof onRemoveUrl === 'function') {
      onRemoveUrl(target)
    }
  }

  const moveItem = (idx, dir) => {
    const targetIdx = idx + dir
    if (targetIdx < 0 || targetIdx >= images.length) return
    const copy = [...images]
    const [moved] = copy.splice(idx, 1)
    copy.splice(targetIdx, 0, moved)
    onChange(copy)
  }

  const addUrl = () => {
    const trimmed = urlInput.trim()
    if (!trimmed) return
    if (images.includes(trimmed)) {
      toast.error('Image URL already added')
      return
    }
    onChange([...(images || []), trimmed])
    setUrlInput('')
  }

  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>

      {images?.length > 0 && (
        <div className="admin-multi-grid">
          {images.map((img, idx) => (
            <div key={`${img}-${idx}`} className="admin-multi-card">
              <img
                src={resolveAssetUrl(img)}
                alt={`Preview ${idx + 1}`}
                onError={(e) => {
                  e.currentTarget.src = getPlaceholderProjectImage()
                }}
              />
              <div className="admin-multi-actions">
                <button
                  type="button"
                  className="admin-icon-btn"
                  onClick={() => moveItem(idx, -1)}
                  disabled={idx === 0}
                  title="Move left"
                  aria-label="Move image left"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="admin-icon-btn"
                  onClick={() => moveItem(idx, 1)}
                  disabled={idx === images.length - 1}
                  title="Move right"
                  aria-label="Move image right"
                >
                  →
                </button>
                <button
                  type="button"
                  className="admin-icon-btn"
                  onClick={() => removeAt(idx)}
                  title="Remove image"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {uploading && (
        <div className="admin-progress-wrap" aria-live="polite">
          <div className="admin-progress-bar">
            <div className="admin-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="admin-progress-text">{progress}%</span>
        </div>
      )}

      <div className="admin-upload-actions">
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleFilesSelected}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="btn btn--outline btn--sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'Uploading...' : '+ Upload Images'}
        </button>

        <div className="admin-inline-add">
          <input
            type="url"
            className="admin-input admin-input--sm"
            placeholder="Or add image URL..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addUrl()
              }
            }}
          />
          <button type="button" className="btn btn--ghost btn--sm" onClick={addUrl}>
            Add
          </button>
        </div>
      </div>
    </div>
  )
}

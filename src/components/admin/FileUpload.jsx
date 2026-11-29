import { useRef, useState } from 'react'
import { uploadStorageFile, validateUploadFile } from '../../lib/storage'
import { resolveAssetUrl } from '../../utils/assets'
import toast from 'react-hot-toast'

export default function FileUpload({
  label,
  value = '',
  onChange,
  folder = 'uploads',
  accept = 'image', // 'image' | 'pdf' | 'document' | 'all'
  hint,
  onRemovePrevious,
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [previewError, setPreviewError] = useState(false)

  const acceptAttr =
    accept === 'image'
      ? '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'
      : accept === 'pdf'
      ? '.pdf,application/pdf'
      : accept === 'document'
      ? '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      : '.jpg,.jpeg,.png,.webp,.pdf,.doc,.docx'

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      validateUploadFile(file, accept)
    } catch (err) {
      toast.error(err.message)
      e.target.value = ''
      return
    }

    setUploading(true)
    setProgress(0)
    setPreviewError(false)

    try {
      const previousUrl = value
      const uploaded = await uploadStorageFile(file, folder, {
        accept,
        onProgress: setProgress,
      })
      onChange(uploaded.url)
      if (previousUrl && typeof onRemovePrevious === 'function') {
        onRemovePrevious(previousUrl)
      }
      toast.success('File uploaded')
    } catch (err) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      setProgress(0)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleRemove = () => {
    const prev = value
    onChange('')
    if (prev && typeof onRemovePrevious === 'function') {
      onRemovePrevious(prev)
    }
  }

  const isImage =
    accept === 'image' ||
    /\.(jpg|jpeg|png|webp|svg)(\?.*)?$/i.test(value || '')

  const resolvedUrl = resolveAssetUrl(value)

  return (
    <div className="admin-field">
      {label && <label className="admin-label">{label}</label>}

      <div className="admin-upload-box">
        {value && isImage && !previewError && (
          <div className="admin-upload-preview">
            <img
              src={resolvedUrl}
              alt={label || 'Uploaded preview'}
              onError={() => setPreviewError(true)}
            />
          </div>
        )}

        {value && (!isImage || previewError) && (
          <div className="admin-upload-filechip">
            <span className="admin-upload-filename" title={value}>
              {value.split('/').pop()?.split('?')[0] || value}
            </span>
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn--outline btn--sm"
            >
              View
            </a>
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
            accept={acceptAttr}
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn btn--outline btn--sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? 'Uploading...' : value ? 'Replace File' : 'Upload File'}
          </button>

          {value && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={uploading}
              onClick={handleRemove}
            >
              Remove
            </button>
          )}
        </div>

        <input
          type="url"
          className="admin-input admin-input--sm"
          placeholder="Or paste direct file/image URL..."
          value={value || ''}
          onChange={(e) => {
            setPreviewError(false)
            onChange(e.target.value)
          }}
        />
      </div>

      {hint && <p className="admin-hint">{hint}</p>}
    </div>
  )
}

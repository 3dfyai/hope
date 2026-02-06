import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import './ProfilePictureGenerator.css'

const MAX_SIZE = 5 * 1024 * 1024
const ACCEPT = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/)
      if (!match) return reject(new Error('Invalid data URL'))
      resolve({ base64: match[2], mimeType: match[1] })
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

const ProfilePictureGenerator = () => {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [xProfileUrl, setXProfileUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [resultUrl, setResultUrl] = useState(null)
  const [error, setError] = useState(null)
  const [overlayOpen, setOverlayOpen] = useState(false)

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length === 0) return
    const f = acceptedFiles[0]
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(f)
    setPreviewUrl(URL.createObjectURL(f))
    setError(null)
    setResultUrl(null)
  }, [previewUrl])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_SIZE,
    accept: ACCEPT,
    maxFiles: 1,
    disabled: loading,
  })

  const clearAll = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null)
    setPreviewUrl(null)
    setXProfileUrl('')
    setResultUrl(null)
    setError(null)
  }, [previewUrl])

  const callGenerateApi = useCallback(async (body) => {
    const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
    const res = await fetch(`${base}/api/generate-pfp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      if (res.status === 429) return { error: data.error || 'Quota limit reached. Please try again later.' }
      if (res.status === 502) return { error: data.error || 'Server error (502). Check the terminal for details.' }
      if (res.status === 404) return { error: data.error || 'API not found (404). Run with "vercel dev" so the generate-pfp API is available.' }
      const parts = [data.error || `Request failed (${res.status})`]
      if (data.detail) parts.push(data.detail)
      if (data.bucket) parts.push(`Bucket: ${data.bucket}`)
      if (data.path) parts.push(`Path: ${data.path}`)
      if (data.supabaseProject) parts.push(`Supabase project: ${data.supabaseProject}`)
      return { error: parts.join(' — ') }
    }
    if (!data.url) return { error: 'No image returned.' }
    return { url: data.url }
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!file || loading) return
    setLoading(true)
    setError(null)
    try {
      const { base64, mimeType } = await fileToBase64(file)
      const result = await callGenerateApi({ imageBase64: base64, mimeType })
      if (result.error) setError(result.error)
      else setResultUrl(result.url)
    } catch (err) {
      setError(err.message || 'Request failed.')
    } finally {
      setLoading(false)
    }
  }, [file, loading, callGenerateApi])

  const handleGenerateFromX = useCallback(async () => {
    const trimmed = xProfileUrl.trim()
    if (!trimmed || loading) return
    setLoading(true)
    setError(null)
    try {
      const result = await callGenerateApi({ profileUrl: trimmed })
      if (result.error) setError(result.error)
      else setResultUrl(result.url)
    } catch (err) {
      setError(err.message || 'Request failed.')
    } finally {
      setLoading(false)
    }
  }, [xProfileUrl, loading, callGenerateApi])

  const handleDownload = useCallback(async () => {
    if (!resultUrl) return
    try {
      const res = await fetch(resultUrl)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'hope-pfp.png'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.message || 'Download failed.')
    }
  }, [resultUrl])

  return (
    <section className="pfp-generator" id="pfp-generator">
      <div className="pfp-generator-inner">
        <div className="pfp-generator-title">05 // HOPE</div>
        <h2 className="pfp-generator-heading">Profile Picture Generator</h2>
        <p className="pfp-generator-desc">
          Support hope. If you have hope, change your profile picture on X and spread the word—so more people can see it and feel it too.
        </p>

        <div className="pfp-upload-area">
          <div
            {...getRootProps()}
            className={`pfp-dropzone ${isDragActive ? 'pfp-dropzone-active' : ''} ${file ? 'pfp-dropzone-has-file' : ''}`}
          >
            <input {...getInputProps()} />
            <span className="pfp-dropzone-text">
              {isDragActive ? 'Drop the image here' : 'Drag & drop a photo, or click to select'}
            </span>
          </div>

          <div className="pfp-actions">
            <button
              type="button"
              className="pfp-btn pfp-btn-generate"
              disabled={!file || loading}
              onClick={handleGenerate}
            >
              Generate
            </button>
            {file && !loading && (
              <button type="button" className="pfp-btn pfp-btn-clear" onClick={clearAll}>
                Clear
              </button>
            )}
          </div>

          <div className="pfp-x-divider">or</div>
          <div className="pfp-x-area">
            <input
              type="url"
              className="pfp-x-input"
              placeholder="Paste your X profile: https://x.com/username"
              value={xProfileUrl}
              onChange={(e) => setXProfileUrl(e.target.value)}
              disabled={loading}
            />
            <button
              type="button"
              className="pfp-btn pfp-btn-generate"
              disabled={!xProfileUrl.trim() || loading}
              onClick={handleGenerateFromX}
            >
              Generate from X profile
            </button>
          </div>
        </div>

        <div className="pfp-image-box">
          {loading && (
            <div className="pfp-generating">
              <div className="pfp-buffering">
                <span className="pfp-buffering-bar" />
                <span className="pfp-buffering-bar" />
                <span className="pfp-buffering-bar" />
                <span className="pfp-buffering-bar" />
                <span className="pfp-buffering-bar" />
              </div>
            </div>
          )}
          {!loading && resultUrl && (
            <div
              className="pfp-result-img-wrap"
              onClick={() => setOverlayOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setOverlayOpen(true)}
            >
              <img src={resultUrl} alt="Generated profile" className="pfp-result-img" />
            </div>
          )}
          {!loading && !resultUrl && previewUrl && (
            <img src={previewUrl} alt="Upload preview" className="pfp-uploaded-img" />
          )}
          {!loading && !resultUrl && !previewUrl && (
            <div className="pfp-placeholder">Your photo will appear here</div>
          )}
        </div>

        {!loading && resultUrl && (
          <div className="pfp-result-actions">
            <button type="button" className="pfp-btn pfp-btn-download" onClick={handleDownload}>
              Download
            </button>
          </div>
        )}

        {error && <div className="pfp-error">{error}</div>}
      </div>

      {overlayOpen && (
        <div
          className="pfp-overlay"
          onClick={() => setOverlayOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Full size result"
        >
          <button
            type="button"
            className="pfp-overlay-close"
            onClick={() => setOverlayOpen(false)}
            aria-label="Close"
          >
            ×
          </button>
          <div
            className="pfp-overlay-content"
            onClick={(e) => e.stopPropagation()}
            role="presentation"
          >
            <img src={resultUrl} alt="Generated profile full size" className="pfp-overlay-img" />
          </div>
        </div>
      )}
    </section>
  )
}

export default ProfilePictureGenerator

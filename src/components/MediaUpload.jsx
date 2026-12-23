import { useEffect, useRef, useState } from 'react'
import { Paperclip, Send, X } from 'lucide-react'
import { ACCEPT, validateFile } from '../services/storageService.js'

export default function MediaUpload({ onFile, progress }) {
  const input = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const pick = (e) => {
    const next = e.target.files[0]
    e.target.value = ''
    if (!next) return
    try {
      validateFile(next)
      setError('')
      setFile(next)
    } catch (err) {
      setError(err.message)
    }
  }

  const send = async () => {
    if (await onFile(file)) setFile(null)
  }

  return (
    <>
      <input ref={input} type="file" accept={ACCEPT} onChange={pick} hidden />
      <button type="button" className="icon-btn" onClick={() => input.current.click()} aria-label="Attach file">
        <Paperclip size={18} />
      </button>
      {error && <span className="error popover">{error}</span>}
      {file && (
        <div className="popover">
          {file.type.startsWith('image/') && preview && <img src={preview} alt="Preview" />}
          {file.type.startsWith('video/') && preview && <video src={preview} controls playsInline />}
          <p>{file.name}</p>
          {progress !== null && <progress value={progress} max="100" />}
          <div className="row">
            <button type="button" className="btn" onClick={() => setFile(null)} disabled={progress !== null}>
              <X size={16} /> Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={send} disabled={progress !== null}>
              <Send size={16} /> Send
            </button>
          </div>
        </div>
      )}
    </>
  )
}

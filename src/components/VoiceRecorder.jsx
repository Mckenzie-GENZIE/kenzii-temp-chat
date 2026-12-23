import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Send, Trash2 } from 'lucide-react'

export default function VoiceRecorder({ onSend, busy }) {
  const [recording, setRecording] = useState(false)
  const [clip, setClip] = useState(null)
  const [error, setError] = useState('')
  const recorder = useRef(null)

  useEffect(() => () => recorder.current?.state === 'recording' && recorder.current.stop(), [])
  useEffect(() => () => clip && URL.revokeObjectURL(clip.url), [clip])

  const start = async () => {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks = []
      const rec = new MediaRecorder(stream)
      rec.ondataavailable = (e) => chunks.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const type = rec.mimeType.split(';')[0]
        const file = new File(chunks, `voice-${Date.now()}.${type.split('/')[1]}`, { type })
        setClip({ file, url: URL.createObjectURL(file) })
        setRecording(false)
      }
      recorder.current = rec
      rec.start()
      setRecording(true)
    } catch {
      setError('Microphone unavailable.')
    }
  }

  const send = async () => {
    if (await onSend(clip.file)) setClip(null)
  }

  return (
    <>
      <button type="button" className={`icon-btn ${recording ? 'recording' : ''}`} onClick={recording ? () => recorder.current.stop() : start} aria-label={recording ? 'Stop recording' : 'Record voice note'}>
        {recording ? <Square size={18} /> : <Mic size={18} />}
      </button>
      {error && <span className="error popover">{error}</span>}
      {clip && (
        <div className="popover">
          <audio src={clip.url} controls />
          <div className="row">
            <button type="button" className="btn" onClick={() => setClip(null)} disabled={busy}>
              <Trash2 size={16} /> Discard
            </button>
            <button type="button" className="btn btn-primary" onClick={send} disabled={busy}>
              <Send size={16} /> Send
            </button>
          </div>
        </div>
      )}
    </>
  )
}

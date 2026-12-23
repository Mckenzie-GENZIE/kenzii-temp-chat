import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Send, Trash2 } from 'lucide-react'

export default function VoiceRecorder({ onSend, busy }) {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [clip, setClip] = useState(null)
  const [error, setError] = useState('')
  const recorder = useRef(null)
  const cancelled = useRef(false)

  const stop = () => recorder.current?.state === 'recording' && recorder.current.stop()

  useEffect(() => () => { cancelled.current = true; stop() }, [])
  useEffect(() => () => clip && URL.revokeObjectURL(clip.url), [clip])
  useEffect(() => {
    if (!recording) return
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [recording])
  useEffect(() => { if (seconds >= 120) stop() }, [seconds])

  const start = async () => {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks = []
      const rec = new MediaRecorder(stream)
      rec.ondataavailable = (e) => chunks.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        setRecording(false)
        if (cancelled.current) return
        const type = rec.mimeType.split(';')[0]
        const file = new File(chunks, `voice-${Date.now()}.${type.split('/')[1]}`, { type })
        setClip({ file, url: URL.createObjectURL(file) })
      }
      cancelled.current = false
      recorder.current = rec
      setSeconds(0)
      rec.start()
      setRecording(true)
    } catch {
      setError('Microphone unavailable.')
    }
  }

  return (
    <>
      <button type="button" className={`icon-btn ${recording ? 'recording' : ''}`} onClick={recording ? stop : start} aria-label="Voice note">
        {recording ? <Square size={18} /> : <Mic size={18} />}
      </button>
      {error && <span className="error popover">{error}</span>}
      {recording && (
        <div className="popover">
          <b>Recording {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} / 2:00</b>
          <button type="button" className="btn" onClick={() => { cancelled.current = true; stop() }}>Cancel recording</button>
        </div>
      )}
      {clip && (
        <div className="popover">
          <audio src={clip.url} controls />
          <div className="row">
            <button type="button" className="btn" onClick={() => setClip(null)} disabled={busy}><Trash2 size={16} /> Discard</button>
            <button type="button" className="btn btn-primary" onClick={async () => (await onSend(clip.file)) && setClip(null)} disabled={busy}><Send size={16} /> Send</button>
          </div>
        </div>
      )}
    </>
  )
}

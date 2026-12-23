import { useState } from 'react'
import { Send, Smile } from 'lucide-react'
import MediaUpload from './MediaUpload.jsx'
import VoiceRecorder from './VoiceRecorder.jsx'

const emojis = ['\u{1F600}', '\u{1F602}', '\u{1F60D}', '\u{1F60E}', '\u{1F622}', '\u{1F621}', '\u{1F44D}', '\u{1F64F}', '\u{1F525}', '\u{1F389}', '\u{2764}\u{FE0F}', '\u{1F4AF}']

export default function MessageInput({ onSend, onTyping, onFile, progress }) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    setText('')
    setOpen(false)
    if (!(await onSend(value))) setText(value)
  }

  return (
    <form className="message-input" onSubmit={submit}>
      <button type="button" className="icon-btn" onClick={() => setOpen(!open)} aria-label="Emojis"><Smile size={18} /></button>
      {open && (
        <div className="popover emojis">
          {emojis.map((e) => <button type="button" key={e} onClick={() => setText((t) => t + e)}>{e}</button>)}
        </div>
      )}
      <MediaUpload onFile={onFile} progress={progress} />
      <VoiceRecorder onSend={onFile} busy={progress !== null} />
      <input value={text} maxLength={2000} placeholder="Type a message" autoComplete="off" onChange={(e) => { setText(e.target.value); onTyping() }} />
      <button className="icon-btn send" disabled={!text.trim()} aria-label="Send"><Send size={18} /></button>
    </form>
  )
}

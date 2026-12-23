import { useEffect, useState } from 'react'
import { Send, Smile } from 'lucide-react'
import MediaUpload from './MediaUpload.jsx'
import VoiceRecorder from './VoiceRecorder.jsx'

const emojis = ['\u{1F600}', '\u{1F602}', '\u{1F60D}', '\u{1F60E}', '\u{1F622}', '\u{1F44D}', '\u{1F64F}', '\u{1F525}', '\u{1F389}', '\u{1F4AF}']

export default function MessageInput({ roomId, reply, onCancelReply, onSend, onTyping, onFile, progress }) {
  const [text, setText] = useState(() => sessionStorage.getItem(`draft:${roomId}`) || '')
  const [open, setOpen] = useState(false)
  useEffect(() => sessionStorage.setItem(`draft:${roomId}`, text), [text, roomId])

  const submit = async (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    setText('')
    setOpen(false)
    if (await onSend((reply ? `> ${reply}\n${value}` : value).slice(0, 2000))) onCancelReply()
    else setText(value)
  }

  const paste = (e) => {
    const file = e.clipboardData.files[0]
    if (!file) return
    e.preventDefault()
    if (window.confirm('Send the pasted file?')) onFile(file)
  }

  return (
    <>
      {reply && <div className="replying"><span>Replying to {reply}</span><button type="button" className="mini" onClick={onCancelReply}>Cancel</button></div>}
      <form className="message-input" onSubmit={submit}>
        <button type="button" className="icon-btn" onClick={() => setOpen(!open)} aria-label="Emojis"><Smile size={18} /></button>
        {open && <div className="popover emojis">{emojis.map((x) => <button type="button" key={x} onClick={() => setText((t) => t + x)}>{x}</button>)}</div>}
        <MediaUpload onFile={onFile} progress={progress} />
        <VoiceRecorder onSend={onFile} busy={progress !== null} />
        <input value={text} maxLength={1900} placeholder="Type a message" autoComplete="off" onPaste={paste} onChange={(e) => { setText(e.target.value); onTyping() }} />
        <button className="icon-btn send" disabled={!text.trim()} aria-label="Send"><Send size={18} /></button>
      </form>
    </>
  )
}

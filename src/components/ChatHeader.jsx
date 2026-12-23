import { useEffect, useState } from 'react'
import { Phone, Video, Link2, Check, Users } from 'lucide-react'

export default function ChatHeader({ room, count, copied, inCall, onShare, onCall, onToggleSide }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const left = Math.max(0, Math.floor((new Date(room.expires_at).getTime() - now) / 1000))
  const clock = [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) => String(n).padStart(2, '0')).join(':')

  return (
    <div className="chat-header">
      <div className="chat-title">
        <h2>{room.name}</h2>
        <small>{count} online | ends in {clock}</small>
      </div>
      <div className="chat-actions">
        <button className="icon-btn" onClick={onShare} aria-label="Copy invitation link">{copied ? <Check size={18} /> : <Link2 size={18} />}</button>
        <button className="icon-btn" onClick={() => onCall(false)} disabled={inCall} aria-label="Audio call"><Phone size={18} /></button>
        <button className="icon-btn" onClick={() => onCall(true)} disabled={inCall} aria-label="Video call"><Video size={18} /></button>
        <button className="icon-btn side-toggle" onClick={onToggleSide} aria-label="Participants"><Users size={18} /></button>
      </div>
    </div>
  )
}

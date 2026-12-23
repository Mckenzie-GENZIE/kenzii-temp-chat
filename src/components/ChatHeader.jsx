import { useEffect, useState } from 'react'

export default function ChatHeader({ room, count, inCall, onCall, children }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const left = Math.max(0, Math.floor((new Date(room.expires_at) - now) / 1000))
  const time = `${Math.floor(left / 86400)}d ${Math.floor(left / 3600) % 24}h ${Math.floor(left / 60) % 60}m ${left % 60}s`
  return (
    <div className="chat-header">
      <div className="chat-title">
        <h2>{room.name}</h2>
        <small className={left < 300 ? 'error' : ''}>{count} online | {left < 300 ? 'closing soon: ' : 'ends in '}{time}</small>
      </div>
      <div className="toolbar">
        <button className="btn" onClick={() => onCall(false)} disabled={inCall}>Voice call</button>
        <button className="btn" onClick={() => onCall(true)} disabled={inCall}>Video call</button>
        {children}
      </div>
    </div>
  )
}

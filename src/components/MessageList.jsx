import { Fragment, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import MessageBubble from './MessageBubble.jsx'
import { markReceipt, watchReceipts } from '../services/chatService.js'

const dayLabel = (value) => {
  const date = new Date(value)
  return date.toDateString() === new Date().toDateString() ? 'Today' : date.toLocaleDateString()
}

export default function MessageList({ messages, userId, typers, onReply, onJoin }) {
  const box = useRef(null)
  const [away, setAway] = useState(false)
  const [receipts, setReceipts] = useState({})
  const roomId = messages[0]?.room_id
  const latest = messages[messages.length - 1]?.created_at

  useEffect(() => {
    if (!roomId) return
    return watchReceipts(roomId, (row) => setReceipts((all) => ({ ...all, [row.user_id]: row })))
  }, [roomId])

  useEffect(() => {
    if (!roomId) return
    const mark = () => markReceipt(roomId, latest, document.visibilityState === 'visible' ? latest : null)
    mark()
    document.addEventListener('visibilitychange', mark)
    return () => document.removeEventListener('visibilitychange', mark)
  }, [roomId, latest])

  const statusOf = (message) => {
    const others = Object.values(receipts).filter((r) => r.user_id !== userId)
    const reached = (key) => others.length > 0 && others.every((r) => new Date(r[key]) >= new Date(message.created_at))
    return reached('read_at') ? 'read' : reached('delivered_at') ? 'delivered' : 'sent'
  }

  const toBottom = () => box.current.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })

  useEffect(() => {
    const last = messages[messages.length - 1]
    if (!away || last?.user_id === userId) toBottom()
  }, [messages.length])

  const onScroll = () => {
    const el = box.current
    setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 150)
  }

  return (
    <div className="list-wrap">
      <div className="message-list" ref={box} onScroll={onScroll}>
        {messages.map((m, i) => (
          <Fragment key={m.id}>
            {(i === 0 || dayLabel(m.created_at) !== dayLabel(messages[i - 1].created_at)) && <div className="notice">{dayLabel(m.created_at)}</div>}
            {m.content?.startsWith('__call__') ? (<button type="button" className="notice" onClick={() => onJoin(m.content.endsWith('video'))}>{m.username} started a {m.content.slice(8)} call. Tap to join</button>) : m.content === '__joined__' ? (
              <div className="notice">
                {m.user_id === userId ? 'You' : m.username} joined at {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            ) : (
              <MessageBubble message={m} own={m.user_id === userId} status={statusOf(m)} onReply={onReply} />
            )}
          </Fragment>
        ))}
        {typers.length > 0 && <p className="typing">{typers.join(', ')} typing...</p>}
      </div>
      {away && <button type="button" className="icon-btn jump" onClick={toBottom} aria-label="Latest messages"><ChevronDown size={20} /></button>}
    </div>
  )
}


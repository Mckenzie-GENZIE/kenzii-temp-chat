import { useEffect, useState } from 'react'
import { Check, CheckCheck } from 'lucide-react'
import { getFileUrl } from '../services/storageService.js'

const colors = ['#53bdeb', '#ff8a8c', '#a5b337', '#ffbc38', '#d88aff', '#06cf9c']

export default function MessageBubble({ message, own, status, onReply }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (message.file_path) getFileUrl(message.file_path).then(setUrl).catch(() => {})
  }, [message.file_path])
  const color = colors[[...message.user_id].reduce((n, c) => n + c.charCodeAt(0), 0) % colors.length]
  const match = (message.content || '').match(/^> (.*)\n([\s\S]*)$/)
  const text = match ? match[2] : message.content || ''
  const big = /^(\p{Extended_Pictographic}|\uFE0F|\u200D|\s){1,8}$/u.test(text)
  const linked = text.split(/(https?:\/\/\S+)/).map((part, i) => (i % 2 ? <a key={i} className="link" href={part} target="_blank" rel="noreferrer">{part}</a> : part))

  const media = () => {
    if (!url) return <p className="muted">Loading...</p>
    if (message.type === 'image') return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={message.file_name} /></a>
    if (message.type === 'video') return <video src={url} controls playsInline />
    if (message.type === 'audio') return <audio src={url} controls />
    return <a className="link" href={url} target="_blank" rel="noreferrer">{message.file_name}</a>
  }

  return (
    <div className={`msg ${own ? 'own' : ''}`}>
      {!own && <span className="avatar" style={{ background: color }}>{message.username[0].toUpperCase()}</span>}
      <div className="bubble">
        <strong style={{ color }}>{message.username}</strong>
        {match && <blockquote>{match[1]}</blockquote>}
        {message.type === 'text' ? <p className={big ? 'big' : ''}>{linked}</p> : media()}
        <time>
          <button type="button" className="mini" onClick={() => onReply(`${message.username}: ${(text || message.file_name || '').slice(0, 60).replace(/\n/g, ' ')}`)}>Reply</button>
          {message.type === 'text' && <button type="button" className="mini" onClick={() => navigator.clipboard.writeText(text)}>Copy</button>}
          {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {own && <span className={`tick ${status}`}>{status === 'sent' ? <Check size={15} /> : <CheckCheck size={15} />}</span>}
        </time>
      </div>
    </div>
  )
}

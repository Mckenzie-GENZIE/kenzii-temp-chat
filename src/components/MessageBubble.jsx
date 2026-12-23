import { useEffect, useState } from 'react'
import { Check, CheckCheck, FileText, Download } from 'lucide-react'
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
    if (!url) return <p className="muted">Loading file...</p>
    return (
      <div className="filecard">
        {message.type === 'image' && <img src={url} alt={message.file_name} />}
        {message.type === 'video' && <video src={url} controls playsInline />}
        {message.type === 'audio' && <audio src={url} controls />}
        <div className="filename">
          <FileText size={18} />
          <span>{message.file_name}</span>
        </div>
        <div className="row">
          <a className="btn" href={url} target="_blank" rel="noreferrer">Open</a>
          <a className="btn btn-primary" href={`${url}&download=${encodeURIComponent(message.file_name || 'file')}`}><Download size={16} /> Download</a>
        </div>
      </div>
    )
  }

  return (
    <div className={`msg ${own ? 'own' : ''}`}>
      {!own && <span className="avatar" style={{ background: color }}>{message.username[0].toUpperCase()}</span>}
      <div className="bubble">
        <strong style={{ color }}>{message.username}</strong>
        {match && <blockquote>{match[1]}</blockquote>}
        {message.type === 'text' ? <p className={big ? 'big' : ''}>{linked}</p> : media()}
        <time>
          <button type="button" className="mini-btn" onClick={() => onReply(`${message.username}: ${(text || message.file_name || '').slice(0, 60).replace(/\n/g, ' ')}`)}>Reply</button>
          {message.type === 'text' && <button type="button" className="mini-btn" onClick={() => navigator.clipboard.writeText(text)}>Copy</button>}
          {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {own && <span className={`tick ${status}`}>{status === 'sent' ? <Check size={15} /> : <CheckCheck size={15} />}</span>}
        </time>
      </div>
    </div>
  )
}

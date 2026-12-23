import { useEffect, useState } from 'react'
import { FileText, Copy, Check, CheckCheck } from 'lucide-react'
import { getFileUrl } from '../services/storageService.js'

const colors = ['#53bdeb', '#ff8a8c', '#a5b337', '#ffbc38', '#d88aff', '#06cf9c', '#ff72a1']
const colorFor = (id) => colors[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % colors.length]

export default function MessageBubble({ message, own, status }) {
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (message.file_path) getFileUrl(message.file_path).then(setUrl).catch(() => {})
  }, [message.file_path])

  const copy = () =>
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })

  const media = () => {
    if (!url) return <p className="muted">Loading...</p>
    if (message.type === 'image') return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={message.file_name} /></a>
    if (message.type === 'video') return <video src={url} controls playsInline />
    if (message.type === 'audio') return <audio src={url} controls />
    return <a className="file-link" href={url} target="_blank" rel="noreferrer"><FileText size={18} />{message.file_name}</a>
  }

  const color = colorFor(message.user_id)

  return (
    <div className={`msg ${own ? 'own' : ''}`}>
      {!own && <span className="avatar" style={{ background: color }}>{message.username[0].toUpperCase()}</span>}
      <div className="bubble">
        <strong style={{ color }}>{message.username}</strong>
        {message.type === 'text' ? <p>{message.content}</p> : media()}
        <time>
          {message.type === 'text' && (
            <button type="button" className="copy" onClick={copy} aria-label="Copy message">
              {copied ? <Check size={12} /> : <Copy size={12} />}
            </button>
          )}
          {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        {own && <span className={`tick ${status}`} title={status}>{status === 'sent' ? <Check size={15} /> : <CheckCheck size={15} />}</span>}</time>
      </div>
    </div>
  )
}


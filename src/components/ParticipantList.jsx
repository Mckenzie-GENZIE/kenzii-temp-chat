import { useState } from 'react'
import { Crown } from 'lucide-react'

export default function ParticipantList({ people, creatorId, userId }) {
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState(false)
  const list = people
    .filter((p) => p.username.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.id === creatorId) - (a.id === creatorId) || a.username.localeCompare(b.username))
  return (
    <section className="panel">
      <h3>Online ({people.length})</h3>
      <input placeholder="Find a person" value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul className="participants">
        {list.map((p) => (
          <li key={p.id}>
            <span className="avatar" style={{ background: '#53bdeb' }}>{p.username[0].toUpperCase()}</span>
            <div>
              <div>{p.username}{p.id === userId && ' (you)'} {p.id === creatorId && <Crown size={14} />}</div>
              {p.joinedAt && <small className="muted">in room for {Math.max(0, Math.floor((Date.now() - new Date(p.joinedAt)) / 60000))} min</small>}
            </div>
          </li>
        ))}
      </ul>
      <button className="btn" onClick={() => navigator.clipboard.writeText(people.map((p) => p.username).join(', ')).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy names'}</button>
    </section>
  )
}

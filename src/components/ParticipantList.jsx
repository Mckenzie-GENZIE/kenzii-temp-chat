import { Crown } from 'lucide-react'

export default function ParticipantList({ people, creatorId, userId }) {
  return (
    <section className="panel">
      <h3>Online ({people.length})</h3>
      <ul className="participants">
        {people.map((p) => (
          <li key={p.id}>
            <span className="dot" />
            <div>
              <div>{p.username}{p.id === userId && ' (you)'} {p.id === creatorId && <Crown size={14} />}</div>
              {p.joinedAt && <small className="muted">joined {new Date(p.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

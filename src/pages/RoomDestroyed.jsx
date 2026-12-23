import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'

export default function RoomDestroyed() {
  return (
    <div className="card">
      <Trash2 size={40} />
      <h2>This room is closed</h2>
      <p className="muted">It was destroyed or has expired. Files already downloaded and screenshots are not erased.</p>
      <Link className="btn btn-primary" to="/">Back home</Link>
    </div>
  )
}

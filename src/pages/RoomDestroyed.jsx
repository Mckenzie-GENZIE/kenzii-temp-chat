import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function RoomDestroyed() {
  const navigate = useNavigate()
  const [left, setLeft] = useState(15)
  useEffect(() => {
    if (left <= 0) return navigate('/')
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left, navigate])
  return (
    <div className="card">
      <h2>This room is closed</h2>
      <p className="muted">It was deleted or has expired. Downloaded files and screenshots are not erased.</p>
      <Link className="btn btn-primary" to="/create">Create another room</Link>
      <Link className="btn" to="/">Back home ({left})</Link>
    </div>
  )
}

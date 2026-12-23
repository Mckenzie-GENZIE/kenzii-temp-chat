import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const read = () => {
  try { return JSON.parse(localStorage.getItem('recent')) || [] } catch { return [] }
}

export default function Home() {
  const navigate = useNavigate()
  const [link, setLink] = useState('')
  const [recent, setRecent] = useState(read)
  const join = (e) => {
    e.preventDefault()
    const id = link.trim().split('/').filter(Boolean).pop()
    if (id) navigate(`/join/${id}`)
  }
  return (
    <div className="home">
      <h1>KENZII <span>TEMP CHAT</span></h1>
      <p className="muted">Create a private room, share the link and talk. No permanent account needed.</p>
      <div className="row center">
        <Link to="/create" className="btn btn-primary">Create Room</Link>
        <Link to="/join" className="btn">Join Room</Link>
      </div>
      <form className="row quick" onSubmit={join}>
        <input placeholder="Paste an invite link" value={link} onChange={(e) => setLink(e.target.value)} />
        <button className="btn">Go</button>
      </form>
      {recent.length > 0 && (
        <div className="card">
          <h3>Recent rooms</h3>
          {recent.map((r) => <Link key={r.id} className="btn" to={`/room/${r.id}`}>Room {r.id.slice(0, 6)} | {new Date(r.at).toLocaleString()}</Link>)}
          <button className="btn" onClick={() => { localStorage.removeItem('recent'); setRecent([]) }}>Clear history</button>
        </div>
      )}
      <div className="features">
        {['1. Create a room', '2. Share the invite link', '3. Chat and call', '4. Delete it when done'].map((step) => <article key={step} className="panel"><h3>{step}</h3></article>)}
      </div>
      <footer className="muted">Built by Mckenzie Genzie, 2nd year electrical engineering student at PNG University of Technology. Built in 2026.</footer>
    </div>
  )
}

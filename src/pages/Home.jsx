import { Link } from 'react-router-dom'
import { MessageCircle, Video, Mic, ShieldCheck } from 'lucide-react'

const features = [
  [MessageCircle, 'Live chat', 'Instant messages, media and documents.'],
  [Mic, 'Voice notes', 'Record, preview and send.'],
  [Video, 'Calls', 'Audio, video and screen sharing.'],
  [ShieldCheck, 'Temporary', 'Rooms expire or can be destroyed.']
]

export default function Home() {
  return (
    <div className="home">
      <h1>KENZII <span>TEMP CHAT</span></h1>
      <p className="muted">Create a private room, share the link and talk. No permanent account needed.</p>
      <div className="row center">
        <Link to="/create" className="btn btn-primary">Create Room</Link>
        <Link to="/join" className="btn">Join Room</Link>
      </div>
      <div className="features">
        {features.map(([Icon, title, text]) => (
          <article key={title} className="panel">
            <Icon />
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </article>
        ))}
      </div>
      <footer className="muted">Built by KENZII TECH</footer>
    </div>
  )
}

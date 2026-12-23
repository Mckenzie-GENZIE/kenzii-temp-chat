import { Link } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <MessagesSquare size={24} />
        <span>KENZII TEMP CHAT</span>
      </Link>
      <nav>
        <Link to="/join">Join</Link>
        <Link to="/create" className="btn btn-primary">Create Room</Link>
      </nav>
    </header>
  )
}

import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'

export default function Navbar() {
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const [help, setHelp] = useState(false)
  const [light, setLight] = useState(() => localStorage.getItem('light') === '1')
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    document.documentElement.classList.toggle('light', light)
    localStorage.setItem('light', light ? '1' : '0')
  }, [light])

  useEffect(() => {
    setMenu(false)
    const id = pathname.match(/^\/room\/(.+)/)?.[1]
    if (!id) return
    let list = []
    try { list = JSON.parse(localStorage.getItem('recent')) || [] } catch {}
    localStorage.setItem('recent', JSON.stringify([{ id, at: Date.now() }, ...list.filter((r) => r.id !== id)].slice(0, 5)))
  }, [pathname])

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 30000)
    const key = (e) => {
      if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault()
        document.querySelector('.message-input > input')?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => { clearInterval(timer); window.removeEventListener('keydown', key) }
  }, [])

  const shareApp = () => {
    const url = window.location.origin + window.location.pathname
    if (navigator.share) navigator.share({ title: 'KENZII TEMP CHAT', url }).catch(() => {})
    else navigator.clipboard.writeText(url)
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand"><MessagesSquare size={24} /><span>KENZII TEMP CHAT</span></Link>
      <nav>
        <small className="muted">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
        <Link to="/create" className="btn btn-primary">Create Room</Link>
        <button className="btn" onClick={() => setMenu(!menu)}>Menu</button>
      </nav>
      {menu && (
        <div className="menu panel">
          <Link className="btn" to="/join">Join a room</Link>
          <button className="btn" onClick={() => setLight(!light)}>{light ? 'Dark mode' : 'Light mode'}</button>
          {document.documentElement.requestFullscreen && <button className="btn" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}>Full screen</button>}
          <button className="btn" onClick={shareApp}>Share app</button>
          <button className="btn" onClick={() => setHelp(!help)}>Help</button>
          {help && <p className="muted">Press / to start typing. Use Copy invite to add people. Only the creator can delete a room.</p>}
        </div>
      )}
    </header>
  )
}

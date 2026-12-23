import { useEffect, useRef, useState } from 'react'

const toggles = [['blur', 'Privacy blur'], ['compact', 'Compact chat'], ['focus', 'Focus mode'], ['mine', 'Only my messages'], ['media', 'Only files and links'], ['nonotice', 'Hide join notices'], ['contrast', 'High contrast'], ['bigtap', 'Bigger buttons'], ['noavatar', 'Hide avatars'], ['square', 'Square bubbles'], ['autohide', 'Blur when I switch apps']]
const walls = [['', 'Default wallpaper'], ['#0f2a1d', 'Forest'], ['#1f1147', 'Violet'], ['#3b1d12', 'Brown']]
const bubbles = [['', 'Default bubble'], ['#1e3a8a', 'Blue'], ['#6b21a8', 'Purple'], ['#9f1239', 'Red']]

export default function ChatHeader({ room, count, inCall, onCall, children }) {
  const [now, setNow] = useState(Date.now())
  const [open, setOpen] = useState(false)
  const [on, setOn] = useState({})
  const [wall, setWall] = useState('')
  const [bubble, setBubble] = useState('')
  const [notes, setNotes] = useState(() => localStorage.getItem(`notes:${room.id}`) || '')
  const [info, setInfo] = useState('')
  const [speed, setSpeed] = useState(1)
  const lock = useRef(null)
  const invite = window.location.href.replace('/room/', '/join/')

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    toggles.forEach(([key]) => document.body.classList.toggle(key, Boolean(on[key])))
    return () => toggles.forEach(([key]) => document.body.classList.remove(key))
  }, [on])

  useEffect(() => {
    document.body.classList.toggle('wall', Boolean(wall))
    document.body.classList.toggle('minecolor', Boolean(bubble))
    document.body.style.setProperty('--wall', wall)
    document.body.style.setProperty('--mine', bubble)
  }, [wall, bubble])

  useEffect(() => localStorage.setItem(`notes:${room.id}`, notes), [notes, room.id])

  useEffect(() => {
    const zoom = (e) => {
      if (!e.target.matches('.bubble img')) return
      const view = document.createElement('div')
      view.className = 'lightbox'
      view.appendChild(e.target.cloneNode())
      view.onclick = () => view.remove()
      document.body.appendChild(view)
    }
    const hide = () => document.body.classList.toggle('away', document.hidden)
    document.addEventListener('click', zoom)
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('click', zoom)
      document.removeEventListener('visibilitychange', hide)
      lock.current?.release()
      window.speechSynthesis?.cancel()
    }
  }, [])

  useEffect(() => {
    const apply = (e) => { if (e.target.tagName === 'AUDIO') e.target.playbackRate = speed }
    document.querySelectorAll('audio').forEach((a) => (a.playbackRate = speed))
    document.addEventListener('play', apply, true)
    return () => document.removeEventListener('play', apply, true)
  }, [speed])

  const scroll = (top) => {
    const box = document.querySelector('.message-list')
    box?.scrollTo({ top: top ? 0 : box.scrollHeight, behavior: 'smooth' })
    setOpen(false)
  }
  const readLast = () => {
    const last = [...document.querySelectorAll('.bubble p')].pop()
    if (last && window.speechSynthesis) window.speechSynthesis.speak(new SpeechSynthesisUtterance(last.textContent))
  }
  const awake = async () => {
    try {
      lock.current = await navigator.wakeLock.request('screen')
      setInfo('Screen will stay on')
    } catch {
      setInfo('Not supported on this device')
    }
  }

  const left = Math.max(0, Math.floor((new Date(room.expires_at) - now) / 1000))
  const time = `${Math.floor(left / 86400)}d ${Math.floor(left / 3600) % 24}h ${Math.floor(left / 60) % 60}m ${left % 60}s`

  return (
    <div className="chat-header">
      <div className="head">
        <div className="chat-title">
          <h2>{room.name}</h2>
          <small className={left < 300 ? 'error' : ''}>{count} online | {time}</small>
        </div>
        <button className="btn" onClick={() => onCall(false)} disabled={inCall}>Voice</button>
        <button className="btn" onClick={() => onCall(true)} disabled={inCall}>Video</button>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>Menu</button>
      </div>
      {open && <div className="shade" onClick={() => setOpen(false)} />}
      <aside className={`drawer ${open ? 'open' : ''}`}>
        <button className="btn" onClick={() => setOpen(false)}>Close menu</button>
        <details open>
          <summary>Room</summary>
          <div className="group" onClick={(e) => !e.target.closest('.panel') && setOpen(false)}>{children}</div>
        </details>
        <details>
          <summary>Invite</summary>
          <div className="group">
            {navigator.share && <button className="btn" onClick={() => navigator.share({ title: room.name, url: invite }).catch(() => {})}>Share</button>}
            <a className="btn" href={`sms:?body=${encodeURIComponent(invite)}`}>SMS invite</a>
            <a className="btn" href={`mailto:?subject=Join my chat&body=${encodeURIComponent(invite)}`}>Email invite</a>
            <button className="btn" onClick={() => navigator.clipboard.writeText(room.id)}>Copy room ID</button>
          </div>
        </details>
        <details>
          <summary>Appearance</summary>
          <div className="group">
            {toggles.map(([key, label]) => <label key={key} className="check"><input type="checkbox" checked={Boolean(on[key])} onChange={() => setOn({ ...on, [key]: !on[key] })} />{label}</label>)}
            <select value={wall} onChange={(e) => setWall(e.target.value)}>{walls.map(([v, n]) => <option key={n} value={v}>{n}</option>)}</select>
            <select value={bubble} onChange={(e) => setBubble(e.target.value)}>{bubbles.map(([v, n]) => <option key={n} value={v}>{n}</option>)}</select>
          </div>
        </details>
        <details>
          <summary>Tools</summary>
          <div className="group">
            <button className="btn" onClick={() => scroll(true)}>First message</button>
            <button className="btn" onClick={() => scroll(false)}>Latest message</button>
            <button className="btn" onClick={readLast}>Read last message aloud</button>
            <button className="btn" onClick={awake}>Keep screen on</button>
            <button className="btn" onClick={() => setInfo(`${document.querySelectorAll('.msg').length} messages shown`)}>Count messages</button>
            <button className="btn" onClick={() => setInfo(`Closes ${new Date(room.expires_at).toLocaleString()}`)}>Closing time</button>
            <button className="btn" onClick={() => setSpeed(speed === 2 ? 1 : speed + 0.5)}>Voice note speed {speed}x</button>
            {info && <p className="muted">{info}</p>}
            <textarea placeholder="Private notes (only on this device)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </details>
      </aside>
    </div>
  )
}

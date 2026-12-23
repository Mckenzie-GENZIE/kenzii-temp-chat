import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getRoomInfo, joinRoom, getMembership, isRoomClosed } from '../services/roomService.js'
import { requestNotifications } from '../services/notificationService.js'

export default function JoinRoom() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const [link, setLink] = useState('')
  const [info, setInfo] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setInfo(null)
    setError('')
    if (!roomId) return
    getMembership(roomId)
      .then(async ({ room, username: existing }) => {
        if (!alive) return
        if (existing && !isRoomClosed(room)) return navigate(`/room/${roomId}`, { replace: true })
        const result = await getRoomInfo(roomId)
        if (alive) setInfo(result)
      })
      .catch((err) => alive && setError(err.message))
    return () => {
      alive = false
    }
  }, [roomId, navigate])

  const openLink = (e) => {
    e.preventDefault()
    const id = link.trim().split('/').filter(Boolean).pop()
    if (id) navigate(`/join/${id}`)
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    requestNotifications()
    try {
      await joinRoom(roomId, username, password)
      navigate(`/room/${roomId}`, { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  if (!roomId) {
    return (
      <form className="card" onSubmit={openLink}>
        <h2>Join a room</h2>
        <label>Invitation link or room ID<input value={link} onChange={(e) => setLink(e.target.value)} required /></label>
        <button className="btn btn-primary">Continue</button>
      </form>
    )
  }

  if (!info) return <div className="card">{error ? <p className="error">{error}</p> : <p className="muted">Checking room...</p>}</div>

  if (!info.active) {
    return (
      <div className="card">
        <h2>Room unavailable</h2>
        <p className="muted">This room does not exist, has expired or was destroyed.</p>
      </div>
    )
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Join {info.name}</h2>
      {info.locked && <p className="error">This room is locked to new participants.</p>}
      <label>Temporary username<input value={username} onChange={(e) => setUsername(e.target.value)} maxLength={24} required /></label>
      {info.has_password && (
        <label>Room password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      )}
      {error && <p className="error">{error}</p>}
      <button className="btn btn-primary" disabled={busy || info.locked}>{busy ? 'Joining...' : 'Join Room'}</button>
    </form>
  )
}

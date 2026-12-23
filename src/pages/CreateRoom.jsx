import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createRoom, inviteLink, copyText } from '../services/roomService.js'
import { requestNotifications } from '../services/notificationService.js'

export default function CreateRoom() {
  const [form, setForm] = useState({ name: '', username: '', minutes: 60, password: '' })
  const [roomId, setRoomId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    requestNotifications()
    try {
      setRoomId(await createRoom({ ...form, minutes: Number(form.minutes) }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const copy = () =>
    copyText(inviteLink(roomId))
      .then(() => setCopied(true))
      .catch(() => setError('Copy failed. Select the link and copy it manually.'))

  if (roomId) {
    return (
      <div className="card">
        <h2>Room ready</h2>
        <input readOnly value={inviteLink(roomId)} onFocus={(e) => e.target.select()} />
        <button className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy invitation link'}</button>
        <Link className="btn btn-primary" to={`/room/${roomId}`}>Enter room</Link>
        {error && <p className="error">{error}</p>}
      </div>
    )
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Create a room</h2>
      <label>Room name<input value={form.name} onChange={set('name')} maxLength={60} required /></label>
      <label>Your username<input value={form.username} onChange={set('username')} maxLength={24} required /></label>
      <p className="muted">Room lasts (5 minutes to 7 days)</p>
      <div className="row">
        {[['Days', 1440, 7], ['Hours', 60, 23], ['Minutes', 1, 59]].map(([name, size, max]) => (
          <label key={name}>{name}
            <input type="number" min="0" max={max} value={Math.floor(form.minutes / size) % (max + 1 + (size === 1440 ? 100 : 0))} onChange={(e) => {
              const old = Math.floor(form.minutes / size) % (size === 1440 ? 108 : max + 1)
              setForm({ ...form, minutes: Number(form.minutes) + (Math.min(max, Math.max(0, Number(e.target.value))) - old) * size })
            }} />
          </label>
        ))}
      </div>
      <label>Password (optional)<input type="password" value={form.password} onChange={set('password')} maxLength={72} /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating...' : 'Create Room'}</button>
    </form>
  )
}


import { useState } from 'react'

export default function RoomSettings({ room, onSave }) {
  const [name, setName] = useState(room.name)
  const [locked, setLocked] = useState(room.locked)
  const [status, setStatus] = useState('')

  const save = async (e) => {
    e.preventDefault()
    try {
      await onSave(name.trim(), locked)
      setStatus('Saved')
    } catch (err) {
      setStatus(err.message)
    }
  }

  return (
    <form className="panel" onSubmit={save}>
      <h3>Room settings</h3>
      <label>
        Room name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
      </label>
      <label className="check">
        <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
        Lock room to new participants
      </label>
      <button className="btn">Save</button>
      {status && <p className="muted">{status}</p>}
    </form>
  )
}

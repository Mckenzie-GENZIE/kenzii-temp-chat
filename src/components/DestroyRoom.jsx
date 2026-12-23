import { useState } from 'react'
import { Trash2 } from 'lucide-react'

export default function DestroyRoom({ onDestroy }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const destroy = async () => {
    setBusy(true)
    try {
      await onDestroy()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <section className="panel">
      <button className="btn btn-danger" onClick={() => setConfirming(true)}>
        <Trash2 size={16} /> DELETE ROOM
      </button>
      {confirming && (
        <div className="modal">
          <div className="card">
            <h3>Destroy this room?</h3>
            <p>Messages and stored media will be deleted. Screenshots and downloaded files cannot be erased.</p>
            {error && <p className="error">{error}</p>}
            <div className="row">
              <button className="btn" onClick={() => setConfirming(false)} disabled={busy}>Cancel</button>
              <button className="btn btn-danger" onClick={destroy} disabled={busy}>
                {busy ? 'Destroying...' : 'Destroy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}


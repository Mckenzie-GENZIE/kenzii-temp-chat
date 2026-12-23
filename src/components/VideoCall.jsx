import { useEffect, useRef } from 'react'
import CallControls from './CallControls.jsx'

function Tile({ stream, label, muted }) {
  const video = useRef(null)

  useEffect(() => {
    video.current.srcObject = stream
    video.current.play().catch(() => {})
  }, [stream])

  return (
    <div className="tile">
      <video ref={video} autoPlay playsInline muted={muted} />
      <span>{label}</span>
    </div>
  )
}

export default function VideoCall({ call }) {
  return (
    <section className="video-call">
      <div className="video-grid">
        <Tile stream={call.local} label="You" muted />
        {call.peers.map((p) => (
          <Tile key={p.id} stream={p.stream} label={p.username} />
        ))}
      </div>
      {call.peers.length === 0 && <p className="muted">Waiting for others to join the call...</p>}
      <CallControls call={call} />
    </section>
  )
}

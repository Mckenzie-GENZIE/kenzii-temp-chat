import { useEffect, useRef, useState } from 'react'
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
  const [seconds, setSeconds] = useState(0)
  const [small, setSmall] = useState(false)
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <section className={`video-call ${small ? 'small' : ''}`}>
      <div className="row">
        <b>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} | {call.peers.length + 1} in call</b>
        <button className="btn" onClick={() => setSmall(!small)}>{small ? 'Full screen' : 'Back to chat'}</button>
      </div>
      <div className="video-grid">
        <Tile stream={call.local} label="You" muted />
        {call.peers.map((p) => <Tile key={p.id} stream={p.stream} label={p.username} />)}
      </div>
      <CallControls call={call} />
    </section>
  )
}

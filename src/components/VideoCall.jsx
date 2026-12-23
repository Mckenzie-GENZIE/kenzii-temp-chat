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
  const [view, setView] = useState('window')
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <section className={`callwin ${view}`}>
      <div className="callbar">
        <b>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} | {call.peers.length + 1} in call</b>
        {view === 'mini' ? (
          <>
            <button className="btn btn-primary" onClick={() => setView('window')}>Return to call</button>
            <button className="btn btn-danger" onClick={call.end}>End</button>
          </>
        ) : (
          <>
            <button className="btn" onClick={() => setView('mini')}>Back to chat</button>
            <button className="btn" onClick={() => setView(view === 'max' ? 'window' : 'max')}>{view === 'max' ? 'Smaller' : 'Bigger'}</button>
          </>
        )}
      </div>
      <div className="video-grid">
        <Tile stream={call.local} label="You" muted />
        {call.peers.map((p) => <Tile key={p.id} stream={p.stream} label={p.username} />)}
      </div>
      <CallControls call={call} />
    </section>
  )
}

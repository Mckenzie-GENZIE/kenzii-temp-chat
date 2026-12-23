import { Mic, MicOff, Video, VideoOff, MonitorUp, PhoneOff } from 'lucide-react'

export default function CallControls({ call }) {
  const canShare = Boolean(navigator.mediaDevices?.getDisplayMedia)
  return (
    <div className="call-controls">
      <button className={`icon-btn ${call.micOn ? '' : 'off'}`} onClick={call.toggleMic} aria-label="Toggle microphone">
        {call.micOn ? <Mic size={20} /> : <MicOff size={20} />}
      </button>
      <button className={`icon-btn ${call.camOn ? '' : 'off'}`} onClick={call.toggleCam} aria-label="Toggle camera">
        {call.camOn ? <Video size={20} /> : <VideoOff size={20} />}
      </button>
      {canShare && (
        <button className={`icon-btn ${call.sharing ? 'on' : ''}`} onClick={call.toggleShare} aria-label="Share screen">
          <MonitorUp size={20} />
        </button>
      )}
      <button className="icon-btn end" onClick={call.end} aria-label="End call">
        <PhoneOff size={20} />
      </button>
    </div>
  )
}

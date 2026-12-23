export default function CallControls({ call }) {
  return (
    <div className="call-controls">
      <button className="btn" onClick={call.toggleMic}>{call.micOn ? 'Mute' : 'Unmute'}</button>
      <button className="btn" onClick={call.toggleCam}>{call.camOn ? 'Camera off' : 'Camera on'}</button>
      {navigator.mediaDevices?.getDisplayMedia && <button className="btn" onClick={call.toggleShare}>{call.sharing ? 'Stop sharing' : 'Share screen'}</button>}
      <button className="btn btn-danger end-big" onClick={call.end}>End call</button>
    </div>
  )
}

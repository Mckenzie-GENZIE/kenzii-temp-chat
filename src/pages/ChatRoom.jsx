import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom.js'
import { useChat } from '../hooks/useChat.js'
import { useVideoCall } from '../hooks/useVideoCall.js'
import { inviteLink, copyText } from '../services/roomService.js'
import ChatHeader from '../components/ChatHeader.jsx'
import MessageList from '../components/MessageList.jsx'
import MessageInput from '../components/MessageInput.jsx'
import ParticipantList from '../components/ParticipantList.jsx'
import RoomSettings from '../components/RoomSettings.jsx'
import DestroyRoom from '../components/DestroyRoom.jsx'
import VideoCall from '../components/VideoCall.jsx'

export default function ChatRoom() {
  const { roomId } = useParams()
  return <Room key={roomId} roomId={roomId} />
}

function Room({ roomId }) {
  const navigate = useNavigate()
  const { room, user, username, loading, error, closed, isCreator, destroy, update } = useRoom(roomId)
  const chat = useChat(roomId, user?.id, username)
  const call = useVideoCall(roomId, user?.id, username)
  const [side, setSide] = useState(false)
  const [tab, setTab] = useState('people')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (loading || error) return
    if (closed) navigate('/destroyed', { replace: true })
    else if (!username) navigate(`/join/${roomId}`, { replace: true })
  }, [loading, error, closed, username, roomId, navigate])

  if (error) return <div className="card"><p className="error">{error}</p></div>
  if (loading || !room || !username) return <div className="card"><p className="muted">Loading room...</p></div>

  const share = () =>
    copyText(inviteLink(roomId))
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {})

  return (
    <div className="chat-layout">
      <section className="chat-main">
        <ChatHeader room={room} count={chat.people.length} copied={copied} inCall={call.active} onShare={share} onCall={call.start} onToggleSide={() => setSide(!side)} />
        {call.error && <p className="error pad">{call.error}</p>}
        {call.active && <VideoCall call={call} />}
        <MessageList messages={chat.messages} userId={user.id} typers={chat.typers} />
        {chat.error && <p className="error pad">{chat.error}</p>}
        <MessageInput onSend={chat.send} onTyping={chat.notifyTyping} onFile={chat.sendMedia} progress={chat.progress} />
      </section>
      <aside className={`sidebar ${side ? 'open' : ''}`}>
        <button className="btn side-toggle" onClick={() => setSide(false)}>Close</button>
        {isCreator && (
          <div className="tabs">
            <button className={`btn ${tab === 'people' ? 'btn-primary' : ''}`} onClick={() => setTab('people')}>People</button>
            <button className={`btn ${tab === 'manage' ? 'btn-primary' : ''}`} onClick={() => setTab('manage')}>Manage</button>
          </div>
        )}
        {isCreator && tab === 'manage' ? (
          <>
            <RoomSettings room={room} onSave={update} />
            <DestroyRoom onDestroy={destroy} />
          </>
        ) : (
          <ParticipantList people={chat.people} creatorId={room.creator_id} userId={user.id} />
        )}
      </aside>
    </div>
  )
}

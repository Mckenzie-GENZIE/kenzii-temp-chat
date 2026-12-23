import { beep } from '../services/notificationService.js'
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

  const [reply, setReply] = useState('')
  const [query, setQuery] = useState('')
  const [dismissed, setDismissed] = useState('')
  const [online, setOnline] = useState(navigator.onLine)
  const [theme, setTheme] = useState(() => Number(localStorage.getItem('theme')) || 0)
  const [large, setLarge] = useState(false)
  const [muted, setMuted] = useState(() => Boolean(localStorage.getItem('muted')))
  const last = [...chat.messages].reverse().find((m) => m.content?.startsWith('__call__'))
  const incoming = last && !call.active && last.user_id !== user?.id && last.id !== dismissed && Math.abs(Date.now() - new Date(last.created_at)) < 60000 ? last : null

  useEffect(() => {
    if (!incoming) return
    const ring = setInterval(beep, 1200)
    const stop = setTimeout(() => setDismissed(incoming.id), 30000)
    return () => { clearInterval(ring); clearTimeout(stop) }
  }, [incoming?.id])

  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])

  useEffect(() => {
    let unread = 0
    const seen = chat.messages.length
    const reset = () => { if (!document.hidden) document.title = 'KENZII TEMP CHAT' }
    if (document.hidden && seen) { unread = 1; document.title = `(new) KENZII TEMP CHAT` }
    document.addEventListener('visibilitychange', reset)
    return () => document.removeEventListener('visibilitychange', reset)
  }, [chat.messages.length])

  const startCall = async (video) => {
    if (await call.start(video)) chat.send(`__call__${video ? 'video' : 'voice'}`)
  }

  const save = () => {
    const text = chat.messages.filter((m) => !m.content?.startsWith('__')).map((m) => `[${new Date(m.created_at).toLocaleString()}] ${m.username}: ${m.content || m.file_name}`).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    a.download = 'chat.txt'
    a.click()
    URL.revokeObjectURL(a.href)
  }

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
    <div className={`chat-layout theme${theme} ${large ? 'large' : ''}`}>
      <section className="chat-main">
        {!online && <p className="banner">You are offline</p>}
        <ChatHeader room={room} count={chat.people.length} inCall={call.active} onCall={startCall}>
          <button className="btn" onClick={share}>{copied ? 'Copied' : 'Copy invite'}</button>
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(inviteLink(roomId))}`} target="_blank" rel="noreferrer">WhatsApp invite</a>
          <button className="btn side-toggle" onClick={() => setSide(!side)}>People</button>
          <button className="btn" onClick={() => { localStorage.setItem('theme', (theme + 1) % 3); setTheme((theme + 1) % 3) }}>Theme</button>
          <button className="btn" onClick={() => setLarge(!large)}>Text size</button>
          <button className="btn" onClick={() => { localStorage.setItem('muted', muted ? '' : '1'); setMuted(!muted) }}>{muted ? 'Unmute sounds' : 'Mute sounds'}</button>
          <button className="btn" onClick={save}>Save chat</button>
          <button className="btn" onClick={() => navigate('/')}>Leave</button>
          {isCreator && <DestroyRoom onDestroy={destroy} />}
        </ChatHeader>
        <input className="search" placeholder="Search messages" value={query} onChange={(e) => setQuery(e.target.value)} />
        {incoming && (
          <div className="incoming">
            <b>{incoming.username} is calling</b>
            <button className="btn btn-primary" onClick={() => { setDismissed(incoming.id); call.start(incoming.content.endsWith('video')) }}>Join</button>
            <button className="btn btn-danger" onClick={() => setDismissed(incoming.id)}>Decline</button>
          </div>
        )}
        {call.error && <p className="error pad">{call.error}</p>}
        {call.active && <VideoCall call={call} />}
        <MessageList messages={query ? chat.messages.filter((m) => m.content?.toLowerCase().includes(query.toLowerCase())) : chat.messages} userId={user.id} typers={chat.typers} onReply={setReply} onJoin={call.start} />
        {chat.error && <p className="error pad">{chat.error}</p>}
        <MessageInput roomId={roomId} reply={reply} onCancelReply={() => setReply('')} onSend={chat.send} onTyping={chat.notifyTyping} onFile={chat.sendMedia} progress={chat.progress} />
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


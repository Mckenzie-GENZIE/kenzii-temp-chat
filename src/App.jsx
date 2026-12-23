import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import CreateRoom from './pages/CreateRoom.jsx'
import JoinRoom from './pages/JoinRoom.jsx'
import ChatRoom from './pages/ChatRoom.jsx'
import RoomDestroyed from './pages/RoomDestroyed.jsx'
import { isConfigured } from './services/supabase.js'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      {!isConfigured && (
        <div className="banner">Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</div>
      )}
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateRoom />} />
          <Route path="/join" element={<JoinRoom />} />
          <Route path="/join/:roomId" element={<JoinRoom />} />
          <Route path="/room/:roomId" element={<ChatRoom />} />
          <Route path="/destroyed" element={<RoomDestroyed />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
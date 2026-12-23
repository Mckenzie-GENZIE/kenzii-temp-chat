import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchMessages, sendMessage, subscribeMessages, createPresence } from '../services/chatService.js'
import { uploadFile } from '../services/storageService.js'
import { notify, beep } from '../services/notificationService.js'

const merge = (list, incoming) =>
  [...new Map([...list, ...incoming].map((m) => [m.id, m])).values()].sort(
    (a, b) => new Date(a.created_at) - new Date(b.created_at)
  )

export function useChat(roomId, userId, username) {
  const [messages, setMessages] = useState([])
  const [people, setPeople] = useState([])
  const [typers, setTypers] = useState({})
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const presence = useRef(null)
  const timers = useRef({})
  const lastTyping = useRef(0)

  useEffect(() => {
    if (!userId || !username) return
    const load = () =>
      fetchMessages(roomId)
        .then((data) => { setMessages((list) => merge(list, data)); if (!data.some((m) => m.user_id === userId && m.content === '__joined__')) return sendMessage(roomId, { content: '__joined__' }) })
        .catch((err) => setError(err.message))
    const stop = subscribeMessages(
      roomId,
      (message) => {
        setMessages((list) => merge(list, [message]))
        if (message.user_id !== userId) { beep(); notify(message.username, message.content === '__joined__' ? 'joined the chat' : message.content || 'Sent an attachment') }
      },
      load
    )
    load()
    presence.current = createPresence(roomId, userId, username, {
      onPeople: setPeople,
      onTyping: ({ id, username: name }) => {
        setTypers((t) => ({ ...t, [id]: name }))
        clearTimeout(timers.current[id])
        timers.current[id] = setTimeout(
          () => setTypers((t) => Object.fromEntries(Object.entries(t).filter(([key]) => key !== id))),
          2500
        )
      }
    })
    return () => {
      stop()
      presence.current.leave()
      presence.current = null
      Object.values(timers.current).forEach(clearTimeout)
    }
  }, [roomId, userId, username])

  const send = useCallback(
    async (content) => {
      setError('')
      try {
        const message = await sendMessage(roomId, { content })
        setMessages((list) => merge(list, [message]))
        return true
      } catch (err) {
        setError(err.message)
        return false
      }
    },
    [roomId]
  )

  const sendMedia = useCallback(
    async (file) => {
      setError('')
      setProgress(0)
      try {
        const { kind, path, name } = await uploadFile(roomId, file, setProgress)
        const message = await sendMessage(roomId, { type: kind, filePath: path, fileName: name })
        setMessages((list) => merge(list, [message]))
        return true
      } catch (err) {
        setError(err.message)
        return false
      } finally {
        setProgress(null)
      }
    },
    [roomId]
  )

  const notifyTyping = useCallback(() => {
    if (Date.now() - lastTyping.current < 1200) return
    lastTyping.current = Date.now()
    presence.current?.typing()
  }, [])

  return { messages, people: people.map((p) => ({ ...p, joinedAt: messages.find((m) => m.user_id === p.id && m.content === '__joined__')?.created_at })), typers: Object.values(typers), progress, error, send, sendMedia, notifyTyping }
}

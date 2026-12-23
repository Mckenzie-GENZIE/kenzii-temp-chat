import { useCallback, useEffect, useState } from 'react'
import { getMembership, subscribeRoom, isRoomClosed, destroyRoom, updateRoom } from '../services/roomService.js'

export function useRoom(roomId) {
  const [state, setState] = useState({ room: null, user: null, username: null, loading: true, error: '' })
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    let alive = true
    setClosed(false)
    setState({ room: null, user: null, username: null, loading: true, error: '' })
    getMembership(roomId)
      .then((result) => alive && setState({ ...result, loading: false, error: '' }))
      .catch((err) => alive && setState((s) => ({ ...s, loading: false, error: err.message })))
    const stop = subscribeRoom(roomId, (room) =>
      setState((s) => (s.room ? { ...s, room: { ...s.room, ...room } } : s))
    )
    return () => {
      alive = false
      stop()
    }
  }, [roomId])

  useEffect(() => {
    if (!state.room) return
    if (isRoomClosed(state.room)) {
      setClosed(true)
      return
    }
    const timer = setTimeout(() => setClosed(true), new Date(state.room.expires_at).getTime() - Date.now())
    return () => clearTimeout(timer)
  }, [state.room])

  const destroy = useCallback(async () => {
    await destroyRoom(roomId)
    setClosed(true)
  }, [roomId])

  const update = useCallback(
    async (name, locked) => {
      await updateRoom(roomId, name, locked)
      setState((s) => ({ ...s, room: { ...s.room, name, locked } }))
    },
    [roomId]
  )

  const isCreator = Boolean(state.room && state.user && state.room.creator_id === state.user.id)

  return { ...state, closed, isCreator, destroy, update }
}
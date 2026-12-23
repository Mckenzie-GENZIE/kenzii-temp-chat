import { supabase, ensureUser } from './supabase.js'

async function rpc(name, args) {
  await ensureUser()
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw new Error(error.message)
  return data
}

export const createRoom = ({ name, minutes, password, username }) =>
  rpc('create_room', { p_name: name, p_minutes: minutes, p_password: password || null, p_username: username })

export const getRoomInfo = (roomId) => rpc('room_info', { p_room_id: roomId })

export const joinRoom = (roomId, username, password) =>
  rpc('join_room', { p_room_id: roomId, p_username: username, p_password: password || null })

export const updateRoom = (roomId, name, locked) =>
  rpc('update_room', { p_room_id: roomId, p_name: name, p_locked: locked })

export async function destroyRoom(roomId) {
  await rpc('destroy_room', { p_room_id: roomId })
  await supabase.functions.invoke('cleanup-rooms', { body: { roomId } }).catch(() => {})
}

export async function getMembership(roomId) {
  const user = await ensureUser()
  const room = await supabase
    .from('rooms')
    .select('id,name,creator_id,expires_at,destroyed_at,locked')
    .eq('id', roomId)
    .maybeSingle()
  if (room.error) throw new Error(room.error.message)
  const member = await supabase
    .from('members')
    .select('username')
    .eq('room_id', roomId)
    .eq('user_id', user.id)
    .maybeSingle()
  if (member.error) throw new Error(member.error.message)
  return { user, room: room.data, username: member.data?.username || null }
}

export function subscribeRoom(roomId, onChange) {
  const channel = supabase
    .channel(`roomdb:${roomId}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, (p) => onChange(p.new))
    .subscribe()
  return () => supabase.removeChannel(channel)
}

export const isRoomClosed = (room) =>
  !room || Boolean(room.destroyed_at) || new Date(room.expires_at).getTime() <= Date.now()

export const inviteLink = (roomId) =>
  `${window.location.origin}${window.location.pathname}#/join/${roomId}`

export const copyText = (text) => navigator.clipboard.writeText(text)
import { supabase } from './supabase.js'

export async function fetchMessages(roomId) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })
    .limit(300)
  if (error) throw new Error(error.message)
  return data.reverse()
}

export async function sendMessage(roomId, { type = 'text', content = '', filePath = null, fileName = null }) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ room_id: roomId, type, content, file_path: filePath, file_name: fileName })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export function subscribeMessages(roomId, onMessage, onReady) {
  const channel = supabase
    .channel(`msgdb:${roomId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` }, (p) => onMessage(p.new))
    .subscribe((status) => status === 'SUBSCRIBED' && onReady?.())
  return () => supabase.removeChannel(channel)
}

export function createPresence(roomId, userId, username, { onPeople, onTyping }) {
  const channel = supabase.channel(`room:${roomId}`, {
    config: { private: true, presence: { key: userId } }
  })
  channel
    .on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState()
      onPeople(Object.entries(state).map(([id, metas]) => ({ id, username: metas[0].username })))
    })
    .on('broadcast', { event: 'typing' }, ({ payload }) => onTyping(payload))
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await channel.track({ username })
    })
  return {
    typing: () => channel.send({ type: 'broadcast', event: 'typing', payload: { id: userId, username } }),
    leave: () => supabase.removeChannel(channel)
  }
}
export const markReceipt = (roomId, delivered, read) =>
  supabase.rpc('mark_receipt', { p_room_id: roomId, p_delivered: delivered, p_read: read }).then(() => {})

export function watchReceipts(roomId, onRow) {
  const channel = supabase
    .channel(`receiptdb:${roomId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'receipts', filter: `room_id=eq.${roomId}` }, (p) => onRow(p.new))
    .subscribe(async (status) => {
      if (status !== 'SUBSCRIBED') return
      const { data } = await supabase.from('receipts').select('*').eq('room_id', roomId)
      data?.forEach(onRow)
    })
  return () => supabase.removeChannel(channel)
}

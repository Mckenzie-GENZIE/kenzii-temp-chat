import { supabase } from './supabase.js'

function iceServers() {
  const env = import.meta.env
  const list = [{ urls: env.VITE_STUN_URL || 'stun:stun.l.google.com:19302' }]
  if (env.VITE_TURN_URL) {
    list.push({ urls: env.VITE_TURN_URL, username: env.VITE_TURN_USERNAME, credential: env.VITE_TURN_CREDENTIAL })
  }
  return list
}

export function createCall({ roomId, userId, username, stream, onPeers }) {
  const peers = new Map()
  let videoTrack = stream.getVideoTracks()[0] || null
  const channel = supabase.channel(`call:${roomId}`, {
    config: { private: true, presence: { key: userId } }
  })

  const emit = () =>
    onPeers([...peers.entries()].map(([id, p]) => ({ id, username: p.username, stream: p.remote })))

  const signal = (to, data) =>
    channel.send({ type: 'broadcast', event: 'signal', payload: { to, from: userId, username, ...data } })

  function removePeer(id) {
    peers.get(id)?.pc.close()
    peers.delete(id)
    emit()
  }

  function getPeer(id, name) {
    if (peers.has(id)) return peers.get(id)
    const pc = new RTCPeerConnection({ iceServers: iceServers() })
    const peer = { pc, username: name, remote: new MediaStream(), makingOffer: false, ignore: false, sender: null }
    peers.set(id, peer)
    stream.getAudioTracks().forEach((t) => pc.addTrack(t, stream))
    if (videoTrack) peer.sender = pc.addTrack(videoTrack, stream)
    pc.ontrack = ({ track }) => {
      peer.remote.addTrack(track)
      peer.remote = new MediaStream(peer.remote.getTracks())
      emit()
    }
    pc.onicecandidate = ({ candidate }) => candidate && signal(id, { candidate })
    pc.onnegotiationneeded = async () => {
      try {
        peer.makingOffer = true
        await pc.setLocalDescription()
        signal(id, { description: pc.localDescription })
      } finally {
        peer.makingOffer = false
      }
    }
    pc.onconnectionstatechange = () => pc.connectionState === 'failed' && pc.restartIce()
    emit()
    return peer
  }

  channel
    .on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState()
      Object.entries(state).forEach(([id, metas]) => id !== userId && getPeer(id, metas[0].username))
      ;[...peers.keys()].filter((id) => !state[id]).forEach(removePeer)
    })
    .on('broadcast', { event: 'signal' }, async ({ payload }) => {
      const { to, from, description, candidate } = payload
      if (to !== userId) return
      const peer = getPeer(from, payload.username)
      const { pc } = peer
      try {
        if (description) {
          const collision = description.type === 'offer' && (peer.makingOffer || pc.signalingState !== 'stable')
          peer.ignore = userId < from && collision
          if (peer.ignore) return
          await pc.setRemoteDescription(description)
          if (description.type === 'offer') {
            await pc.setLocalDescription()
            signal(from, { description: pc.localDescription })
          }
        } else if (candidate) {
          await pc.addIceCandidate(candidate)
        }
      } catch (err) {
        if (!peer.ignore) console.error(err)
      }
    })
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await channel.track({ username })
    })

  return {
    async replaceVideo(track) {
      videoTrack = track
      for (const peer of peers.values()) {
        if (peer.sender) await peer.sender.replaceTrack(track)
        else if (track) peer.sender = peer.pc.addTrack(track, stream)
      }
    },
    leave() {
      peers.forEach((p) => p.pc.close())
      peers.clear()
      supabase.removeChannel(channel)
    }
  }
}
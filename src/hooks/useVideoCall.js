import { useCallback, useEffect, useRef, useState } from 'react'
import { createCall } from '../services/webrtcService.js'

export function useVideoCall(roomId, userId, username) {
  const [local, setLocal] = useState(null)
  const [peers, setPeers] = useState([])
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [error, setError] = useState('')
  const call = useRef(null)
  const stream = useRef(null)
  const screen = useRef(null)
  const busy = useRef(false)
  const mounted = useRef(true)

  const release = useCallback(() => {
    call.current?.leave()
    stream.current?.getTracks().forEach((t) => t.stop())
    screen.current?.stop()
    call.current = stream.current = screen.current = null
  }, [])

  const end = useCallback(() => {
    release()
    setLocal(null)
    setPeers([])
    setSharing(false)
  }, [release])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      release()
    }
  }, [roomId, release])

  const start = async (video) => {
    if (busy.current || call.current) return
    busy.current = true
    setError('')
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true, video })
      if (!mounted.current) {
        media.getTracks().forEach((t) => t.stop())
        return
      }
      stream.current = media
      setMicOn(true)
      setCamOn(video)
      setLocal(media)
      call.current = createCall({ roomId, userId, username, stream: media, onPeers: setPeers })
      return true
    } catch {
      setError('Could not access the camera or microphone. Check your browser permissions.')
    } finally {
      busy.current = false
    }
  }

  const toggleMic = () => {
    stream.current?.getAudioTracks().forEach((t) => (t.enabled = !micOn))
    setMicOn(!micOn)
  }

  const toggleCam = async () => {
    try {
      let track = stream.current.getVideoTracks()[0]
      if (track) {
        track.enabled = !camOn
      } else {
        const media = await navigator.mediaDevices.getUserMedia({ video: true })
        track = media.getVideoTracks()[0]
        stream.current.addTrack(track)
        if (!screen.current) await call.current.replaceVideo(track)
        setLocal(new MediaStream(stream.current.getTracks()))
      }
      setCamOn(!camOn)
    } catch {
      setError('Could not access the camera.')
    }
  }

  const stopShare = async () => {
    screen.current?.stop()
    screen.current = null
    setSharing(false)
    if (!stream.current) return
    await call.current?.replaceVideo(stream.current.getVideoTracks()[0] || null)
    setLocal(new MediaStream(stream.current.getTracks()))
  }

  const toggleShare = async () => {
    if (screen.current) return stopShare()
    try {
      const media = await navigator.mediaDevices.getDisplayMedia({ video: true })
      const track = media.getVideoTracks()[0]
      screen.current = track
      track.onended = stopShare
      await call.current.replaceVideo(track)
      setLocal(new MediaStream([track]))
      setSharing(true)
    } catch {
      setError('Screen sharing was cancelled or is unavailable.')
    }
  }

  return { active: Boolean(local), local, peers, micOn, camOn, sharing, error, start, end, toggleMic, toggleCam, toggleShare }
}

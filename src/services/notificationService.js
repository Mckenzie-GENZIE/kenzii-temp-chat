export async function requestNotifications() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'default') await Notification.requestPermission()
  return Notification.permission === 'granted'
}

export function notify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return
  try {
    new Notification(title, { body, icon: './logo.png' })
  } catch {
    navigator.vibrate?.(150)
  }
}
export function beep() {
  if (localStorage.getItem('muted')) return
  try {
    const audio = new AudioContext()
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    gain.gain.value = 0.08
    tone.frequency.value = 880
    tone.connect(gain).connect(audio.destination)
    tone.onended = () => audio.close()
    tone.start()
    tone.stop(audio.currentTime + 0.15)
  } catch {}
}


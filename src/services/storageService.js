import { supabase, supabaseUrl, supabaseAnonKey, ensureUser } from './supabase.js'

const BUCKET = 'room-media'
const MB = 1024 * 1024

const RULES = {
  image: { types: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'], max: 10 * MB },
  video: { types: ['video/mp4', 'video/webm', 'video/quicktime'], max: 50 * MB },
  audio: { types: ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg'], max: 10 * MB },
  file: {
    types: [
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/zip'
    ],
    max: 20 * MB
  }
}

export const ACCEPT = [...RULES.image.types, ...RULES.video.types, ...RULES.file.types].join(',')

export function validateFile(file) {
  const mime = file.type.split(';')[0]
  const kind = Object.keys(RULES).find((k) => RULES[k].types.includes(mime))
  if (!kind) throw new Error('This file type is not supported.')
  if (file.size > RULES[kind].max) throw new Error(`File is too large. Limit is ${RULES[kind].max / MB} MB.`)
  return { kind, mime }
}

export async function uploadFile(roomId, file, onProgress) {
  const { kind, mime } = validateFile(file)
  const user = await ensureUser()
  const { data } = await supabase.auth.getSession()
  const safeName = file.name.replace(/[^\w.-]/g, '_').slice(-80)
  const path = `${roomId}/${user.id}/${crypto.randomUUID()}-${safeName}`
  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${supabaseUrl}/storage/v1/object/${BUCKET}/${path}`)
    xhr.setRequestHeader('Authorization', `Bearer ${data.session.access_token}`)
    xhr.setRequestHeader('apikey', supabaseAnonKey)
    xhr.setRequestHeader('Content-Type', mime)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error('Upload failed.')))
    xhr.onerror = () => reject(new Error('Network error during upload.'))
    xhr.send(file)
  })
  return { kind, path, name: file.name }
}

export async function getFileUrl(path) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600)
  if (error) throw new Error(error.message)
  return data.signedUrl
}
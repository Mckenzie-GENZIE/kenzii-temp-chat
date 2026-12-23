import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isConfigured = Boolean(url && anonKey)
export const supabaseUrl = url
export const supabaseAnonKey = anonKey
export const supabase = isConfigured ? createClient(url, anonKey) : null

export async function ensureUser() {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data } = await supabase.auth.getSession()
  let session = data.session
  if (!session) {
    const result = await supabase.auth.signInAnonymously()
    if (result.error) throw result.error
    session = result.data.session
  }
  await supabase.realtime.setAuth(session.access_token)
  return session.user
}
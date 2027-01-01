import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

let validSupabaseUrl = false
if (supabaseUrl) {
  try {
    const parsedUrl = new URL(supabaseUrl)
    validSupabaseUrl = parsedUrl.protocol === 'https:' && Boolean(parsedUrl.hostname)
  } catch {
    validSupabaseUrl = false
  }
}

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && validSupabaseUrl)

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      global: {
        headers: {
          'x-application-name': 'abhipray',
        },
      },
    })
  : null

if (!supabaseConfigured) {
  console.error('Supabase configuration missing or invalid.')
  console.error('URL available:', Boolean(supabaseUrl))
  console.error('Key available:', Boolean(supabaseAnonKey))
}

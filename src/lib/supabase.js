import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const supabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  /^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/.test(supabaseUrl)
)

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

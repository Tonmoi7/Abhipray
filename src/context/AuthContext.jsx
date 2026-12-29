import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import AuthContext from './AuthContextObject'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('Unable to restore the Supabase session:', error.message)
      if (active) {
        setUser(data?.session?.user ?? null)
        setLoading(false)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const requireClient = () => {
    if (!supabase) throw new Error('Authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
    return supabase
  }
  const value = useMemo(() => ({
    user,
    loading,
    configured: Boolean(supabase),
    signIn: async (email, password) => requireClient().auth.signInWithPassword({ email, password }),
    signUp: async ({ email, password, fullName, phone }) => requireClient().auth.signUp({
      email, password, options: { data: { full_name: fullName, phone } },
    }),
    signOut: async () => requireClient().auth.signOut(),
    sendPasswordReset: async (email) => requireClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }),
    updatePassword: async (password) => requireClient().auth.updateUser({ password }),
    sendOtp: async (phone) => requireClient().auth.signInWithOtp({ phone }),
    verifyOtp: async (phone, token) => requireClient().auth.verifyOtp({ phone, token, type: 'sms' }),
    signInWithGoogle: async () => requireClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${window.location.pathname}${window.location.search}` },
    }),
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

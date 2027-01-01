import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { appUrl } from '../lib/navigation'
import { authService } from '../services/authService'
import AuthContext from './AuthContextObject'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [isAdmin, setIsAdmin] = useState(false)

  const syncProfileRole = async (sessionUser) => {
    if (!sessionUser) {
      setIsAdmin(false)
      return
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', sessionUser.id)
      .maybeSingle()
    if (error) {
      console.error('Unable to verify the account role:', error.message)
      setIsAdmin(false)
      return
    }
    setIsAdmin(data?.role === 'admin')
  }

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error) console.error('Unable to restore the Supabase session:', error.message)
      if (active) {
        setUser(data?.session?.user ?? null)
        await syncProfileRole(data?.session?.user ?? null)
        setLoading(false)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      setLoading(true)
      await syncProfileRole(session?.user ?? null)
      if (active) setLoading(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    isAdmin,
    configured: Boolean(supabase),
    signIn: async (email, password) => authService.signIn(email, password),
    signUp: async ({ email, password, fullName, phone }) => authService.signUp({
      email, password, options: { data: { full_name: fullName, phone } },
    }),
    signOut: async () => authService.signOut(),
    sendPasswordReset: async (email) => authService.resetPassword(email, appUrl('/reset-password')),
    updatePassword: async (password) => authService.updatePassword(password),
    sendOtp: async (phone) => authService.sendOtp(phone),
    verifyOtp: async (phone, token) => authService.verifyOtp(phone, token),
    signInWithGoogle: async () => authService.signInWithGoogle({
      redirectTo: appUrl(window.location.pathname),
    }),
  }), [user, loading, isAdmin])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

import { supabase } from '../lib/supabase'

export const authService = {
  signIn: (email, password) => supabase?.auth.signInWithPassword({ email, password }),
  signUp: (payload) => supabase?.auth.signUp(payload),
  signOut: () => supabase?.auth.signOut(),
  resetPassword: (email, redirectTo) => supabase?.auth.resetPasswordForEmail(email, { redirectTo }),
  updatePassword: (password) => supabase?.auth.updateUser({ password }),
  sendOtp: (phone) => supabase?.auth.signInWithOtp({ phone }),
  verifyOtp: (phone, token) => supabase?.auth.verifyOtp({ phone, token, type: 'sms' }),
  signInWithGoogle: (options) => supabase?.auth.signInWithOAuth({
    provider: 'google',
    options,
  }),
}

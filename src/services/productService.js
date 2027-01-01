import { supabase } from '../lib/supabase'

export async function listPublishedProducts() {
  if (!supabase) return []
  const { data, error } = await supabase.from('products').select('*').eq('published', true)
  if (error) throw error
  return data ?? []
}

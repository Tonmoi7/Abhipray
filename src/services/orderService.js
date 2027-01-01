import { supabase } from '../lib/supabase'

export async function placeCodOrder(payload) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const invokeNames = ['place-order', 'create-order']
  let lastError = null
  for (const functionName of invokeNames) {
    const { data, error } = await supabase.functions.invoke(functionName, { body: payload })
    if (!error && data?.order) return data.order
    if (!error && data?.error) lastError = new Error(data.error)
    else if (error) lastError = error
  }
  throw lastError || new Error('The backend did not confirm the order.')
}

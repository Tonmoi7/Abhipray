import { createClient } from 'npm:@supabase/supabase-js@2'

const allowedOrigin = Deno.env.get('STOREFRONT_ORIGIN') ?? 'https://tonmoi7.github.io'
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error('Order endpoint is missing Supabase server configuration.')
    return response({ error: 'Order service is not configured.' }, 503)
  }

  let payload: Record<string, unknown>
  try {
    payload = await request.json()
  } catch {
    return response({ error: 'Request must contain valid JSON.' }, 400)
  }

  const address = payload.address as Record<string, unknown> | undefined
  const lines = payload.items
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 30 || !address) {
    return response({ error: 'Order items and delivery details are required.' }, 400)
  }
  if (payload.payment_method !== 'cod') {
    return response({ error: 'Online payments are unavailable until a verified gateway is configured.' }, 400)
  }
  if (payload.shipping_method !== 'standard' && payload.shipping_method !== 'express') {
    return response({ error: 'Select a valid delivery method.' }, 400)
  }

  const fullName = String(address.fullName ?? '').trim()
  const email = String(address.email ?? '').trim().toLowerCase()
  const digits = String(address.phone ?? '').replace(/\D/g, '')
  const phone = digits.slice(-10)
  const pin = String(address.pin ?? '').trim()
  const state = String(address.state ?? '').trim()
  if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !/^[6-9]\d{9}$/.test(phone) || !/^\d{6}$/.test(pin)
    || String(address.street ?? '').trim().length < 4
    || String(address.city ?? '').trim().length < 2 || state.length < 2) {
    return response({ error: 'Delivery information is incomplete or invalid.' }, 400)
  }

  const codEnabled = Deno.env.get('COD_ENABLED') !== 'false'
  const codStates = (Deno.env.get('COD_ALLOWED_STATES') ?? 'Assam,Delhi,Karnataka,Maharashtra,West Bengal')
    .split(',').map((entry) => entry.trim().toLowerCase()).filter(Boolean)
  if (!codEnabled || !codStates.includes(state.toLowerCase())) {
    return response({ error: 'Cash on Delivery is not available for this delivery region.' }, 400)
  }

  const authorization = request.headers.get('Authorization')
  let userId: string | null = null
  if (authorization) {
    const bearer = authorization.replace(/^Bearer\s+/i, '').trim()
    if (bearer && bearer !== anonKey) {
      const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } })
      const { data: userData, error: userError } = await userClient.auth.getUser()
      if (userError || !userData.user) return response({ error: 'Your sign-in session is invalid. Sign in again or continue as guest.' }, 401)
      userId = userData.user.id
    }
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const idempotencyKey = typeof payload.idempotency_key === 'string'
    ? payload.idempotency_key.trim().slice(0, 128)
    : ''
  if (idempotencyKey) {
    const { data: existingRequest, error: lookupError } = await serviceClient
      .from('order_checkout_requests')
      .select('order_id')
      .eq('idempotency_key', idempotencyKey)
      .maybeSingle()
    if (!lookupError && existingRequest?.order_id) {
      const { data: existingOrder } = await serviceClient
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', existingRequest.order_id)
        .maybeSingle()
      if (existingOrder) return response({
        order: {
          id: existingOrder.id,
          order_number: existingOrder.order_number,
          status: existingOrder.status,
          payment_status: existingOrder.payment_status,
          total_amount: existingOrder.total_amount,
          shipping_method: existingOrder.shipping_method,
          created_at: existingOrder.created_at,
          items: existingOrder.order_items ?? [],
        },
      })
    }
    if (!lookupError && !existingRequest) {
      const { error: reservationError } = await serviceClient.from('order_checkout_requests').insert({
        idempotency_key: idempotencyKey,
        user_id: userId,
        guest_email: userId ? null : email,
      })
      if (reservationError) {
        const { data: concurrentRequest } = await serviceClient
          .from('order_checkout_requests')
          .select('order_id')
          .eq('idempotency_key', idempotencyKey)
          .maybeSingle()
        if (concurrentRequest?.order_id) {
          const { data: existingOrder } = await serviceClient
            .from('orders')
            .select('*, order_items(*)')
            .eq('id', concurrentRequest.order_id)
            .maybeSingle()
          if (existingOrder) return response({
            order: {
              id: existingOrder.id,
              order_number: existingOrder.order_number,
              status: existingOrder.status,
              payment_status: existingOrder.payment_status,
              total_amount: existingOrder.total_amount,
              shipping_method: existingOrder.shipping_method,
              created_at: existingOrder.created_at,
              items: existingOrder.order_items ?? [],
            },
          })
        }
        return response({ error: 'This order request is already being processed.' }, 409)
      }
    }
  }
  const normalizedAddress = {
    ...address,
    fullName,
    email,
    phone,
    pin,
    state,
  }
  const { data, error } = await serviceClient.rpc('place_cod_order', {
    p_user_id: userId,
    p_guest_email: userId ? null : email,
    p_lines: lines,
    p_address: normalizedAddress,
    p_shipping_method: payload.shipping_method,
    p_coupon_code: typeof payload.coupon_code === 'string' ? payload.coupon_code.trim().toUpperCase() : null,
  })
  if (error) {
    console.error('Secure order creation failed:', error.message)
    return response({ error: error.message }, 400)
  }
  if (idempotencyKey && data?.id) {
    await serviceClient
      .from('order_checkout_requests')
      .update({ order_id: data.id })
      .eq('idempotency_key', idempotencyKey)
  }
  return response({ order: data })
})

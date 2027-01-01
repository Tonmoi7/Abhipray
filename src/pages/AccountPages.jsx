import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Bell, BookOpen, Heart, MapPin, Package, Star, UserRound } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../hooks/useStore'
import { supabase } from '../lib/supabase'

const navigation = [
  ['/account', 'Overview', 'overview'],
  ['/account/profile', 'My Profile', 'profile'],
  ['/account/orders', 'My Orders', 'orders'],
  ['/account/tracking', 'Order Tracking', 'tracking'],
  ['/account/addresses', 'My Addresses', 'addresses'],
  ['/account/reviews', 'My Reviews', 'reviews'],
  ['/account/returns', 'Returns & Refunds', 'returns'],
  ['/account/notifications', 'Notifications', 'notifications'],
]

export function AuthPage({ mode }) {
  const { signIn, signUp, sendPasswordReset, updatePassword, sendOtp, verifyOtp, signInWithGoogle, configured, user } = useAuth()
  const [params] = useSearchParams()
  const [active, setActive] = useState(mode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const requestedRedirect = params.get('redirect')
  const redirect = requestedRedirect?.startsWith('/') && !requestedRedirect.startsWith('//') ? requestedRedirect : null
  useEffect(() => {
    if (user && active !== 'reset') navigate(redirect || '/account', { replace: true })
  }, [user, active, navigate, redirect])
  const run = async (action) => {
    setBusy(true); setError(''); setFeedback('')
    try {
      const { error: authError } = await action()
      if (authError) throw authError
      if (active === 'register') setFeedback('Account created. Check your email to confirm your address before signing in.')
      else if (active === 'reset') setFeedback(user ? 'Password updated securely.' : 'If this email belongs to an account, password reset instructions have been sent.')
      else if (active === 'otp') setFeedback('Verification complete.')
      else navigate(redirect || '/account', { replace: true })
    } catch (actionError) {
      setError(actionError.message || 'Authentication could not be completed.')
    } finally { setBusy(false) }
  }
  const submit = (event) => {
    event.preventDefault()
    if (active === 'login') return run(() => signIn(email, password))
    if (active === 'register') return run(() => signUp({ email, password, fullName, phone }))
    if (active === 'reset') return run(() => user ? updatePassword(password) : sendPasswordReset(email))
    return run(() => verifyOtp(phone, otp))
  }
  const sendCode = () => run(() => sendOtp(phone))
  return <main className="page-wrap auth-page"><section className="auth-card">
    <span className="eyebrow">ABHIPRAY Account</span><h1 className="page-title">{active === 'register' ? 'Create your account' : active === 'reset' ? 'Password assistance' : active === 'otp' ? 'Verify your phone' : 'Welcome back'}</h1>
    {!configured && <p className="notice">Supabase Auth is not configured in this environment. Add the public project URL and anon key to enable provider-backed account access.</p>}
    <div className="auth-tabs" role="tablist">{[['login', 'Login'], ['register', 'Register'], ['otp', 'OTP'], ['reset', 'Reset']].map(([key, title]) => <button key={key} className={active === key ? 'selected' : ''} onClick={() => { setActive(key); setError(''); setFeedback('') }}>{title}</button>)}</div>
    <form className="auth-form" onSubmit={submit}>
      {active === 'register' && <label className="form-label">Full Name<input className="form-control" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>}
      {active !== 'otp' && !(active === 'reset' && user) && <label className="form-label">Email Address<input className="form-control" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>}
      {active === 'register' && <label className="form-label">Mobile Number<input className="form-control" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>}
      {active === 'otp' && <><label className="form-label">Mobile Number<input className="form-control" type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91…" /></label><button className="button-secondary" type="button" disabled={busy || !configured} onClick={sendCode}>Send OTP</button><label className="form-label">6-digit verification code<input className="form-control otp-input" inputMode="numeric" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))} /></label></>}
      {(active === 'login' || active === 'register' || (active === 'reset' && user)) && <label className="form-label">{active === 'register' ? 'Create Password' : active === 'reset' ? 'New Password' : 'Password'}<input className="form-control" type="password" autoComplete={active === 'register' || active === 'reset' ? 'new-password' : 'current-password'} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} /></label>}
      {active === 'reset' && !user && <p className="muted">Reset your password via the registered email address. Use the secure recovery link to choose a new password.</p>}
      <button className="button-primary" disabled={busy || !configured}>{busy ? 'Please wait…' : active === 'login' ? 'Sign In' : active === 'register' ? 'Create Account' : active === 'reset' ? user ? 'Update Password' : 'Send Reset Link' : 'Verify & Proceed'}</button>
    </form>
    {active === 'login' && <button className="button-secondary auth-google" disabled={busy || !configured} onClick={() => run(signInWithGoogle)}>Continue with Google</button>}
    {feedback && <p className="notice" role="status">{feedback}</p>}{error && <p className="error-text" role="alert">{error}</p>}
    <Link className="text-link-dark" to="/shop">Continue shopping</Link>
  </section></main>
}

function useRemoteList(table, userId) {
  const [data, setData] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    if (!supabase || !userId) return
    let active = true
    supabase.from(table).select('*').order('created_at', { ascending: false }).then(({ data: rows, error: queryError }) => {
      if (!active) return
      if (queryError) setError(queryError.message)
      else setData(rows ?? [])
    })
    return () => { active = false }
  }, [table, userId])
  return [data, setData, error]
}

export function AccountPage() {
  const { user, signOut } = useAuth()
  const { orders: localOrders, wishlist, catalog, coupons } = useStore()
  const location = useLocation()
  const navigate = useNavigate()
  const segment = location.pathname.split('/')[2] || 'overview'
  const [profile, setProfile] = useState({ full_name: user.user_metadata?.full_name ?? '', phone: user.user_metadata?.phone ?? '', birthday: '' })
  const [remoteOrders, setRemoteOrders] = useState([])
  const [addresses, setAddresses, addressError] = useRemoteList('addresses', user.id)
  const [reviews, setReviews, reviewError] = useRemoteList('product_reviews', user.id)
  const [returns, setReturns, returnError] = useRemoteList('return_requests', user.id)
  const [notifications, setNotifications, notificationError] = useRemoteList('notifications', user.id)
  const [reviewProduct, setReviewProduct] = useState(catalog[0]?.id ?? '')
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [returnReason, setReturnReason] = useState('Size / Exchange Request')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [addressFormOpen, setAddressFormOpen] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState('')
  const [returnOrderId, setReturnOrderId] = useState('')
  const orders = supabase ? remoteOrders : localOrders
  const [addressForm, setAddressForm] = useState({ full_name: '', phone: '', street: '', city: '', district: '', state: '', postal_code: '', label: 'Home', is_default: false })
  const unread = notifications.filter((item) => !item.read_at).length
  const currentOrder = useMemo(() => {
    const trackingId = location.pathname.split('/').at(-1)
    return orders.find((order) => String(order.id) === trackingId) ?? orders[0]
  }, [location.pathname, orders])
  const eligibleReviewProducts = catalog.filter((product) => orders.some((order) =>
    order.status === 'delivered'
    && (order.order_items ?? order.items ?? []).some((item) => (item.product_id ?? item.id) === product.id)
  ))
  const activeReviewProduct = eligibleReviewProducts.some((product) => product.id === reviewProduct)
    ? reviewProduct
    : eligibleReviewProducts[0]?.id ?? ''
  const activeReturnOrderId = orders.some((order) => String(order.id) === returnOrderId) ? returnOrderId : String(orders[0]?.id ?? '')

  useEffect(() => {
    if (!supabase) return
    let active = true
    Promise.all([
      supabase.from('profiles').select('full_name, phone, birthday').eq('id', user.id).maybeSingle(),
      supabase.from('orders').select('*, order_items(*), shipments(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]).then(([profileResult, orderResult]) => {
      if (!active) return
      if (profileResult.error) setError(profileResult.error.message)
      else if (profileResult.data) setProfile((current) => ({ ...current, ...profileResult.data }))
      if (orderResult.error) setError((current) => current || orderResult.error.message)
      else setRemoteOrders(orderResult.data ?? [])
    })
    return () => { active = false }
  }, [user.id])

  async function saveProfile(event) {
    event.preventDefault(); setError(''); setMessage('')
    if (!supabase) { setError('Profile changes require Supabase configuration.'); return }
    const { error: saveError } = await supabase.from('profiles').upsert({ id: user.id, ...profile, email: user.email })
    if (saveError) setError(saveError.message)
    else setMessage('Profile saved.')
  }
  async function addAddress(event) {
    event.preventDefault(); setError(''); setMessage('')
    if (!supabase) { setError('Saving addresses requires Supabase configuration.'); return }
    const payload = { ...addressForm, user_id: user.id }
    if (addressForm.is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id)
    }
    const query = editingAddressId
      ? supabase.from('addresses').update(payload).eq('id', editingAddressId).select().single()
      : supabase.from('addresses').insert(payload).select().single()
    const { data, error: saveError } = await query
    if (saveError) setError(saveError.message)
    else {
      setAddresses((rows) => editingAddressId ? rows.map((row) => row.id === editingAddressId ? data : row) : [data, ...rows])
      setAddressFormOpen(false)
      setEditingAddressId('')
      setAddressForm({ full_name: '', phone: '', street: '', city: '', district: '', state: '', postal_code: '', label: 'Home', is_default: false })
      setMessage(editingAddressId ? 'Address updated.' : 'Address saved.')
    }
  }
  async function submitReview(event) {
    event.preventDefault(); setError(''); setMessage('')
    if (!supabase) { setError('Submitting reviews requires Supabase configuration.'); return }
    if (!activeReviewProduct) { setError('Only delivered purchases can be reviewed.'); return }
    const { data, error: saveError } = await supabase.from('product_reviews').insert({ user_id: user.id, product_id: activeReviewProduct, rating: reviewRating, body: reviewText.trim() }).select().single()
    if (saveError) setError(saveError.message)
    else { setReviews((rows) => [data, ...rows]); setReviewText(''); setMessage('Review submitted for moderation.') }
  }
  async function requestReturn(event) {
    event.preventDefault(); setError(''); setMessage('')
    const returnOrder = orders.find((order) => String(order.id) === activeReturnOrderId)
    if (!returnOrder || !supabase || !remoteOrders.some((order) => order.id === returnOrder.id)) { setError('Return requests need a recorded order in the configured Supabase backend.'); return }
    const { data, error: saveError } = await supabase.from('return_requests').insert({ user_id: user.id, order_id: returnOrder.id, reason: returnReason, status: 'requested' }).select().single()
    if (saveError) setError(saveError.message)
    else { setReturns((rows) => [data, ...rows]); setMessage('Return pickup request submitted.') }
  }
  async function removeAddress(addressId) {
    setError(''); setMessage('')
    const { error: deleteError } = await supabase.from('addresses').delete().eq('id', addressId)
    if (deleteError) setError(deleteError.message)
    else { setAddresses((rows) => rows.filter((address) => address.id !== addressId)); setMessage('Address removed.') }
  }
  function editAddress(address) {
    setEditingAddressId(address.id)
    setAddressForm({
      full_name: address.full_name,
      phone: address.phone,
      street: address.street,
      city: address.city,
      district: address.district,
      state: address.state,
      postal_code: address.postal_code,
      label: address.label,
      is_default: address.is_default,
    })
    setAddressFormOpen(true)
  }
  async function setDefaultAddress(addressId) {
    setError('')
    setMessage('')
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id)
    const { error: updateError } = await supabase.from('addresses').update({ is_default: true }).eq('id', addressId)
    if (updateError) setError(updateError.message)
    else {
      setAddresses((rows) => rows.map((address) => ({ ...address, is_default: address.id === addressId })))
      setMessage('Default address updated.')
    }
  }
  async function markNotificationRead(notificationId) {
    setError('')
    const readAt = new Date().toISOString()
    const { error: updateError } = await supabase.from('notifications').update({ read_at: readAt }).eq('id', notificationId)
    if (updateError) setError(updateError.message)
    else setNotifications((rows) => rows.map((item) => item.id === notificationId ? { ...item, read_at: readAt } : item))
  }
  async function markAllNotificationsRead() {
    setError('')
    setMessage('')
    const unreadIds = notifications.filter((item) => !item.read_at).map((item) => item.id)
    if (!unreadIds.length) return
    const readAt = new Date().toISOString()
    const { error: updateError } = await supabase
      .from('notifications')
      .update({ read_at: readAt })
      .in('id', unreadIds)
    if (updateError) setError(updateError.message)
    else {
      setNotifications((rows) => rows.map((item) => item.read_at ? item : { ...item, read_at: readAt }))
      setMessage('All notifications marked as read.')
    }
  }
  const change = (event) => setProfile((current) => ({ ...current, [event.target.name]: event.target.value }))

  return <main className="page-wrap account-layout">
    <aside className="account-sidebar"><div className="account-identity"><div className="account-avatar"><UserRound size={22} /></div><strong>{profile.full_name || user.email}</strong><span>{user.email}</span></div>
      {navigation.map(([to, label, key]) => <Link key={to} to={to} className={segment === key ? 'active' : ''}>{label}{key === 'notifications' && unread > 0 ? ` (${unread})` : ''}</Link>)}
      <Link to="/wishlist"><Heart size={16} />My Wishlist ({wishlist.length})</Link><button className="logout-button" onClick={async () => { const { error: signOutError } = await signOut(); if (signOutError) setError(signOutError.message); else navigate('/') }}>Sign Out</button>
    </aside>
    <div className="account-main">
      {segment === 'overview' && <><h1 className="page-title">Welcome back, {profile.full_name || 'to ABHIPRAY'}</h1><div className="account-stats"><article><span>Total Orders</span><strong>{orders.length}</strong></article><article><span>Active Shipment</span><strong>{orders.filter((order) => ['shipped', 'in_transit'].includes(order.status)).length}</strong></article><article><span>Wishlist</span><strong>{wishlist.length}</strong></article><article><span>Available Coupons</span><strong>{coupons.length}</strong></article></div><section className="account-panel"><h2>Recent Orders</h2>{orders.length ? orders.slice(0, 3).map((order) => <p key={order.id}><Link to={`/account/tracking/${order.id}`}>Order #{order.order_number ?? order.id}</Link> · {order.status || 'placed'}</p>) : <p className="muted">Your orders will appear here after checkout.</p>}</section></>}
      {segment === 'profile' && <section className="account-panel"><h1>My Profile</h1><form className="form-grid" onSubmit={saveProfile}><label className="form-label">Full Name<input className="form-control" name="full_name" value={profile.full_name} onChange={change} /></label><label className="form-label">Email Address<input className="form-control" type="email" value={user.email ?? ''} readOnly /></label><label className="form-label">Mobile Number<input className="form-control" name="phone" value={profile.phone} onChange={change} /></label><label className="form-label">Date of Birth<input className="form-control" type="date" name="birthday" value={profile.birthday ?? ''} onChange={change} /></label><button className="button-primary full-span">Save Changes</button></form></section>}
      {segment === 'orders' && <section><h1 className="page-title">My Orders</h1>{orders.length ? orders.map((order) => <article className="account-panel order-card" key={order.id}><header><div><strong>Order #{order.order_number ?? order.id}</strong><span>Placed on {new Date(order.created_at).toLocaleDateString('en-IN')} · {order.payment_status === 'due_on_delivery' ? 'Payment due on delivery' : order.payment_status || 'Payment pending'}</span></div><span className="order-status">{order.status || 'Placed'}</span></header>{(order.items ?? order.order_items ?? []).map((item, index) => <p key={item.id ?? index}>{item.name ?? item.product_name ?? 'Handwoven product'} × {item.quantity} <strong>₹{Number(item.unit_price ?? item.price ?? 0).toLocaleString('en-IN')}</strong></p>)}<Link className="button-outline" to={`/account/tracking/${order.id}`}>Track Shipment</Link></article>) : <div className="empty-state"><Package size={28} /><p>No orders yet.</p><Link className="button-primary" to="/shop">Explore Collection</Link></div>}</section>}
      {segment === 'tracking' && <section className="account-panel"><h1>Order Tracking {currentOrder ? `· #${currentOrder.order_number ?? currentOrder.id}` : ''}</h1>{currentOrder ? <><p className="muted">Track your latest order status. Carrier events will appear as the order is processed.</p><ol className="tracking-timeline">{['Order Placed', currentOrder.payment_status === 'paid' ? 'Payment Confirmed' : currentOrder.payment_status === 'due_on_delivery' ? 'Payment Due on Delivery' : 'Payment Pending', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'].map((status, index) => { const stage = ({ placed: 0, processing: 2, packed: 3, shipped: 4, in_transit: 4, out_for_delivery: 5, delivered: 6, cancelled: -1, returned: 6 })[currentOrder.status] ?? 0; const done = index === 0 || (index === 1 ? currentOrder.payment_status === 'paid' : stage >= 0 && index <= stage); return <li className={done ? 'done' : ''} key={status}>{index + 1}. {status}</li> })}</ol><p>Current status: <strong>{currentOrder.status || 'Order Placed'}</strong></p>{currentOrder.shipments?.map((shipment) => <p key={shipment.id}>Carrier: {shipment.carrier || 'Not assigned'} · Tracking number: {shipment.tracking_number || 'Pending'} · Shipment: {shipment.status}</p>)}</> : <p className="muted">You do not have an order to track yet.</p>}</section>}
      {segment === 'addresses' && <section>
        <div className="section-heading"><h1 className="page-title">Saved Addresses</h1><button className="button-primary" onClick={() => { setEditingAddressId(''); setAddressFormOpen((open) => !open) }}><MapPin size={16} />Add New Address</button></div>
        {addressError && <p className="error-text" role="alert">{addressError}</p>}
        {addresses.map((address) => <article className="account-panel saved-address" key={address.id}>
          <strong>{address.full_name} ({address.is_default ? 'Default · ' : ''}{address.label})</strong>
          <p>{address.street}, {address.city}, {address.state} — {address.postal_code}</p><span>{address.phone}</span>
          <div className="address-actions"><button className="text-button" onClick={() => editAddress(address)}>Edit</button>{!address.is_default && <button className="text-button" onClick={() => setDefaultAddress(address.id)}>Set default</button>}<button className="text-button" onClick={() => removeAddress(address.id)}>Remove</button></div>
        </article>)}
        {addressFormOpen && <form className="account-panel form-grid" onSubmit={addAddress}>
          {[['full_name','Full Name'],['phone','Phone'],['street','Street Address'],['city','City'],['district','District'],['state','State'],['postal_code','PIN Code'],['label','Address Label']].map(([name,label]) => <label className="form-label" key={name}>{label}<input className="form-control" required name={name} value={addressForm[name]} onChange={(event) => setAddressForm((current) => ({ ...current,[name]:event.target.value }))} /></label>)}
          <label className="form-label"><input type="checkbox" checked={addressForm.is_default} onChange={(event) => setAddressForm((current) => ({ ...current, is_default: event.target.checked }))} /> Set as default</label>
          <button className="button-primary">{editingAddressId ? 'Update Address' : 'Save Address'}</button>
        </form>}
      </section>}
      {segment === 'reviews' && <section className="account-panel"><h1>My Reviews</h1><p className="muted">Share your experience with a delivered handloom purchase.</p>{reviewError && <p className="error-text" role="alert">{reviewError}</p>}{
        eligibleReviewProducts.length ? <form className="form-grid" onSubmit={submitReview}><label className="form-label full-span">Product<select className="form-control" value={activeReviewProduct} onChange={(event) => setReviewProduct(event.target.value)}>{eligibleReviewProducts.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}</select></label><label className="form-label full-span">Rating<select className="form-control" value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))}>{[5,4,3,2,1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></label><label className="form-label full-span">Your review<textarea className="form-control" required rows={4} value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="Write your review…" /></label><button className="button-primary"><Star size={15} />Submit Review</button></form> : <p className="muted">Reviews become available after an order is marked delivered.</p>
      }{reviews.map((review) => <article className="account-panel" key={review.id}><strong>{catalog.find((product) => product.id === review.product_id)?.name ?? 'Handwoven product'}</strong><p>{review.body}</p><span>{review.rating}/5 · {review.status}</span></article>)}</section>}
      {segment === 'returns' && <section className="account-panel"><h1>Returns & Refunds</h1>{returnError && <p className="error-text" role="alert">{returnError}</p>}{orders.length ? <form className="form-grid" onSubmit={requestReturn}><label className="form-label full-span">Order<select className="form-control" value={activeReturnOrderId} onChange={(event) => setReturnOrderId(event.target.value)}>{orders.map((order) => <option value={order.id} key={order.id}>#{order.order_number ?? order.id}</option>)}</select></label><label className="form-label full-span">Reason<select className="form-control" value={returnReason} onChange={(event) => setReturnReason(event.target.value)}><option>Size / Exchange Request</option><option>Damaged in Transit</option><option>Other</option></select></label><button className="button-primary">Request Return Pickup</button></form> : <p className="muted">An order is required before requesting a return pickup.</p>}{returns.map((request) => <article className="account-panel" key={request.id}><strong>Return request · {request.status}</strong><p>{request.reason}</p><span>{new Date(request.created_at).toLocaleDateString('en-IN')}</span></article>)}</section>}
      {segment === 'notifications' && <section><div className="section-heading"><h1 className="page-title">Notifications</h1>{notifications.some((item) => !item.read_at) && <button className="button-outline" onClick={markAllNotificationsRead}>Mark all as read</button>}</div>{notificationError && <p className="error-text" role="alert">{notificationError}</p>}{notifications.length ? notifications.map((item) => <article className="account-panel notification-item" key={item.id}><Bell size={18} /><span>{item.body ?? item.message}</span><small>{item.read_at ? 'Read' : 'New'}</small>{!item.read_at && <button className="text-button" onClick={() => markNotificationRead(item.id)}>Mark as read</button>}</article>) : <div className="empty-state"><BookOpen size={27} /><p>No notifications yet.</p></div>}</section>}
      {message && <p className="notice" role="status">{message}</p>}{error && <p className="error-text" role="alert">{error}</p>}
    </div>
  </main>
}
